/* ==========================================================
   reports.js — 8 analytics reports with date filters & CSV export
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const range = { preset: '12m', from: '', to: '' };
  const PRESETS = { '30d': ['Last 30 days', 30], '90d': ['Last 90 days', 90], '6m': ['Last 6 months', 183], '12m': ['Last 12 months', 365], all: ['All time', 0], custom: ['Custom range', 0] };
  const applyPreset = p => { range.preset = p; if (p === 'all') { range.from = ''; range.to = ''; } else if (p !== 'custom') { range.from = RF.dateOffset(-PRESETS[p][1]); range.to = ''; } };
  applyPreset('12m');
  const inR = d => !!d && (!range.from || d >= range.from) && (!range.to || d <= range.to);
  const months = () => {
    const now = new Date(), mo = d => (d.getFullYear() - now.getFullYear()) * 12 + d.getMonth() - now.getMonth();
    if (!range.from) return RF.monthRange(-11, 0);
    const end = range.to ? mo(RF.parseDate(range.to)) : 1, n = Math.max(1, Math.min(12, end - mo(RF.parseDate(range.from)) + 1));
    return RF.monthRange(end - n + 1, end);
  };
  const cnt = (rows, f, key) => rows.filter(r => RF.monthKey(f(r)) === key).length;
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
  const K = (label, value, icon, tone, foot) => ({ label, value, icon, tone, foot });

  const REPORTS = [
    { key: 'candidates', label: 'Candidate Registration', icon: 'users', build() {
      const rows = Store.all('candidates').filter(c => inR(c.regDate)), ms = months();
      const bySrc = RF.SOURCES.map(s => ({ label: s, value: rows.filter(c => c.source === s).length })).filter(x => x.value);
      const top = bySrc.slice().sort((a, b) => b.value - a.value)[0];
      return { kpis: [K('Registrations', rows.length, 'users', 'blue'), K('Active in pipeline', rows.filter(c => ['Active', 'Selected'].includes(c.status)).length, 'activity', 'violet'), K('Deployed', rows.filter(c => c.status === 'Deployed').length, 'plane', 'green'), K('Top source', top ? esc(top.label) : '—', 'target', 'amber', top ? top.value + ' candidates' : '')],
        charts: [RF.card('Registrations by month', RF.charts.bar({ labels: ms.map(m => m.label), series: [{ name: 'Candidates', values: ms.map(m => cnt(rows, r => r.regDate, m.key)) }] })), RF.card('Candidate source', RF.charts.donut({ items: bySrc, centerLabel: 'Candidates' }))],
        headers: ['ID', 'Name', 'Country', 'Profession', 'Source', 'Registered', 'Officer', 'Status'], rows: rows.map(c => [c.id, c.name, c.country, c.category, c.source, c.regDate, RF.name.staff(c.officerId), c.status]) };
    } },
    { key: 'country', label: 'Country-wise Recruitment', icon: 'globe', build() {
      const cands = Store.all('candidates').filter(c => inR(c.regDate)), apps = Store.all('applications').filter(a => inR(a.appliedDate)), deps = Store.all('deployments').filter(d => inR(d.travelDate)), vacs = Store.all('vacancies');
      const data = RF.COUNTRIES.map(c => ({ c: c.name, cand: cands.filter(x => x.country === c.name).length, app: apps.filter(a => RF.q.vac(a.vacancyId).country === c.name).length, dep: deps.filter(d => d.country === c.name && d.status !== 'Cancelled').length, pos: RF.sum(vacs.filter(v => v.country === c.name && v.status === 'Open'), v => v.positions) }));
      const best = data.slice().sort((a, b) => b.app - a.app)[0];
      return { kpis: [K('Destinations active', data.filter(d => d.cand || d.app).length, 'globe', 'blue'), K('Applications', RF.sum(data, d => d.app), 'kanban', 'violet'), K('Deployments', RF.sum(data, d => d.dep), 'plane', 'green'), K('Busiest destination', best && best.app ? best.c : '—', 'trending', 'amber', best ? best.app + ' applications' : '')],
        charts: [RF.card('Candidates, applications & deployments by country', RF.charts.bar({ labels: data.map(d => d.c.replace('South Korea', 'S. Korea').replace('Saudi Arabia', 'Saudi')), series: [{ name: 'Candidates', values: data.map(d => d.cand) }, { name: 'Applications', values: data.map(d => d.app) }, { name: 'Deployments', values: data.map(d => d.dep) }] })),
          RF.card('Open positions by country', RF.charts.hbar({ items: data.map(d => ({ label: d.c, value: d.pos })).filter(x => x.value).sort((a, b) => b.value - a.value) }))],
        headers: ['Country', 'Candidates (preferred)', 'Applications', 'Deployments', 'Open positions'], rows: data.map(d => [d.c, d.cand, d.app, d.dep, d.pos]) };
    } },
    { key: 'vacancies', label: 'Job Vacancy', icon: 'briefcase', build() {
      const rows = Store.all('vacancies').filter(v => inR(v.posted)), apps = Store.all('applications');
      const byCat = Store.all('categories').map(c => ({ label: c.name, value: RF.sum(rows.filter(v => v.category === c.name), v => v.positions) })).filter(x => x.value).sort((a, b) => b.value - a.value);
      const st = ['Open', 'On Hold', 'Closed', 'Draft'].map(s => ({ label: s, value: rows.filter(v => v.status === s).length })).filter(x => x.value);
      return { kpis: [K('Vacancies posted', rows.length, 'briefcase', 'blue'), K('Open', rows.filter(v => v.status === 'Open').length, 'check-circle', 'green'), K('Total positions', RF.num(RF.sum(rows, v => v.positions)), 'users', 'violet'), K('Applications received', RF.sum(rows, v => apps.filter(a => a.vacancyId === v.id).length), 'kanban', 'amber')],
        charts: [RF.card('Positions by category', RF.charts.hbar({ items: byCat })), RF.card('Vacancy status', RF.charts.donut({ items: st, centerLabel: 'Vacancies' }))],
        headers: ['ID', 'Title', 'Employer', 'Country', 'Category', 'Positions', 'Applications', 'Deadline', 'Status'], rows: rows.map(v => [v.id, v.title, RF.name.emp(v.employerId), v.country, v.category, v.positions, apps.filter(a => a.vacancyId === v.id).length, v.deadline, v.status]) };
    } },
    { key: 'applications', label: 'Application Status', icon: 'kanban', build() {
      const rows = Store.all('applications').filter(a => inR(a.appliedDate));
      const stg = RF.STAGES.map((s, i) => ({ label: s, value: rows.filter(a => a.stage === s).length, color: RF.STAGE_COLORS[i] })), ms = months();
      return { kpis: [K('Applications', rows.length, 'kanban', 'blue'), K('In progress', rows.filter(a => a.stage !== 'Completed').length, 'activity', 'violet'), K('Selected or beyond', rows.filter(a => RF.STAGES.indexOf(a.stage) >= 5).length, 'check-circle', 'green'), K('Completed', rows.filter(a => a.stage === 'Completed').length, 'plane', 'teal', pct(rows.filter(a => a.stage === 'Completed').length, rows.length) + ' conversion')],
        charts: [RF.card('Applications by stage', RF.charts.hbar({ items: stg })), RF.card('Applications received by month', RF.charts.line({ id: 'rp', labels: ms.map(m => m.label), series: [{ name: 'Applications', values: ms.map(m => cnt(rows, r => r.appliedDate, m.key)) }] }))],
        headers: ['Application', 'Candidate', 'Vacancy', 'Employer', 'Stage', 'Officer', 'Applied'], rows: rows.map(a => [a.id, RF.name.cand(a.candidateId), RF.name.vac(a.vacancyId), RF.name.emp(RF.q.vac(a.vacancyId).employerId), a.stage, RF.name.staff(a.officerId), a.appliedDate]) };
    } },
    { key: 'interviews', label: 'Interview', icon: 'calendar', build() {
      const rows = Store.all('interviews').filter(i => inR(i.date)), done = rows.filter(i => i.status === 'Completed'), ms = months();
      const res = ['Selected', 'Rejected', 'On Hold'].map(r => ({ label: r, value: done.filter(i => i.result === r).length })).filter(x => x.value);
      return { kpis: [K('Interviews', rows.length, 'calendar', 'blue'), K('Completed', done.length, 'check-circle', 'green'), K('Selection rate', pct(done.filter(i => i.result === 'Selected').length, done.length), 'trending', 'violet'), K('Scheduled ahead', rows.filter(i => i.status === 'Scheduled').length, 'clock', 'amber')],
        charts: [RF.card('Interviews by month', RF.charts.bar({ labels: ms.map(m => m.label), series: [{ name: 'Interviews', values: ms.map(m => cnt(rows, r => r.date, m.key)) }] })), RF.card('Outcomes', RF.charts.donut({ items: res, centerLabel: 'Completed' }))],
        headers: ['ID', 'Candidate', 'Employer', 'Vacancy', 'Date', 'Time', 'Mode', 'Status', 'Result'], rows: rows.map(i => [i.id, RF.name.cand(i.candidateId), RF.name.emp(i.employerId), RF.name.vac(i.vacancyId), i.date, i.time, i.mode, i.status, i.status === 'Completed' ? i.result : '']) };
    } },
    { key: 'deployments', label: 'Deployment', icon: 'plane', build() {
      const rows = Store.all('deployments').filter(d => inR(d.travelDate)), ms = months();
      const byC = RF.COUNTRIES.map(c => ({ label: c.name, value: rows.filter(d => d.country === c.name).length })).filter(x => x.value).sort((a, b) => b.value - a.value);
      return { kpis: [K('Deployments', rows.length, 'plane', 'blue'), K('Departed / arrived', rows.filter(d => ['Departed', 'Arrived'].includes(d.status)).length, 'check-circle', 'green'), K('Upcoming', rows.filter(d => ['Ticket Pending', 'Ticketed'].includes(d.status)).length, 'clock', 'amber'), K('Destinations', byC.length, 'globe', 'violet')],
        charts: [RF.card('Deployments by travel month', RF.charts.bar({ labels: ms.map(m => m.label), series: [{ name: 'Deployments', values: ms.map(m => cnt(rows, r => r.travelDate, m.key)) }] })), RF.card('By destination', RF.charts.hbar({ items: byC }))],
        headers: ['ID', 'Candidate', 'Employer', 'Country', 'Position', 'Travel date', 'Flight', 'Status'], rows: rows.map(d => [d.id, RF.name.cand(d.candidateId), RF.name.emp(d.employerId), d.country, d.position, d.travelDate, d.flight, d.status]) };
    } },
    { key: 'staff', label: 'Staff Performance', icon: 'award', build() {
      const apps = Store.all('applications').filter(a => inR(a.appliedDate)), cands = Store.all('candidates').filter(c => inR(c.regDate)), ints = Store.all('interviews');
      const data = Store.all('staff').filter(s => ['manager', 'officer'].includes(s.role)).map(s => ({ s, reg: cands.filter(c => c.officerId === s.id).length, app: apps.filter(a => a.officerId === s.id).length, sel: apps.filter(a => a.officerId === s.id && RF.STAGES.indexOf(a.stage) >= 5).length, dep: apps.filter(a => a.officerId === s.id && a.stage === 'Completed').length, int: ints.filter(i => { const a = i.applicationId && RF.q.app(i.applicationId); return a && a.officerId === s.id; }).length }));
      const top = data.slice().sort((a, b) => b.sel - a.sel)[0];
      return { kpis: [K('Recruiters', data.length, 'users', 'blue'), K('Applications handled', RF.sum(data, d => d.app), 'kanban', 'violet'), K('Selections', RF.sum(data, d => d.sel), 'check-circle', 'green'), K('Top performer', top ? esc(top.s.name.split(' ')[0]) : '—', 'award', 'amber', top ? top.sel + ' selections' : '')],
        charts: [RF.card('Applications vs selections', RF.charts.bar({ labels: data.map(d => d.s.name.split(' ')[0]), series: [{ name: 'Applications', values: data.map(d => d.app) }, { name: 'Selected or beyond', values: data.map(d => d.sel) }, { name: 'Completed', values: data.map(d => d.dep) }] })), RF.card('Candidates registered', RF.charts.hbar({ items: data.map(d => ({ label: d.s.name, value: d.reg })), color: 'var(--c3)' }))],
        headers: ['Staff', 'Role', 'Candidates registered', 'Applications', 'Selected or beyond', 'Completed', 'Conversion'], rows: data.map(d => [d.s.name, RF.roleName(d.s.role), d.reg, d.app, d.sel, d.dep, pct(d.sel, d.app)]) };
    } },
    { key: 'financial', label: 'Financial', icon: 'dollar', build() {
      const rows = Store.all('payments').filter(p => inR(p.date)), paid = rows.filter(p => p.status === 'Paid'), ms = months();
      const types = [...new Set(paid.map(p => p.type))].map(t => ({ label: t, value: RF.sum(paid.filter(p => p.type === t), p => p.amount) }));
      return { kpis: [K('Collected', RF.money(RF.sum(paid, p => p.amount)), 'dollar', 'green', paid.length + ' receipts'), K('Pending', RF.money(RF.sum(rows.filter(p => p.status === 'Pending'), p => p.amount)), 'clock', 'amber'), K('Overdue', RF.money(RF.sum(rows.filter(p => p.status === 'Overdue'), p => p.amount)), 'alert', 'red'), K('Avg. payment', RF.money(paid.length ? Math.round(RF.sum(paid, p => p.amount) / paid.length) : 0), 'trending', 'blue')],
        charts: [RF.card('Collections by month', RF.charts.bar({ labels: ms.map(m => m.label), series: [{ name: 'Collected (LKR)', values: ms.map(m => RF.sum(paid.filter(p => RF.monthKey(p.date) === m.key), p => p.amount)) }], tipFmt: v => RF.money(v) })), RF.card('Revenue by type (LKR)', RF.charts.hbar({ items: types.sort((a, b) => b.value - a.value), valFmt: v => RF.num(Math.round(v / 1000)) + 'k', tipFmt: v => RF.money(v) }))],
        headers: ['Payment', 'Receipt', 'Candidate', 'Type', 'Amount (LKR)', 'Date', 'Method', 'Status'], rows: rows.map(p => [p.id, p.receiptNo, RF.name.cand(p.candidateId), p.type, p.amount, p.date, p.method, p.status]) };
    } }
  ];
  RF.reportList = REPORTS;

  RF.page('reports', { title: 'Reports', render(el, args) {
    const cur = REPORTS.find(r => r.key === args[0]) || REPORTS[0];
    RF.setCrumb(cur.label + ' Report');
    el.innerHTML = RF.pageHeader('Reports & Analytics', 'Operational and financial insight for your agency.', '') +
      `<div class="tabs">${REPORTS.map(r => `<a class="tab ${r.key === cur.key ? 'active' : ''}" href="#/reports/${r.key}" style="text-decoration:none">${I(r.icon, 16)} ${r.label}</a>`).join('')}</div>
      <div class="card" style="margin-bottom:20px"><div class="toolbar" style="border:0"><strong class="strong">${esc(cur.label)} report</strong><span class="sp"></span>
        <select class="select" id="rp-preset" aria-label="Date range">${Object.keys(PRESETS).map(k => `<option value="${k}" ${k === range.preset ? 'selected' : ''}>${PRESETS[k][0]}</option>`).join('')}</select>
        <input class="input" id="rp-from" type="date" style="width:auto;height:38px" value="${range.from}" aria-label="From date"><span class="muted">to</span><input class="input" id="rp-to" type="date" style="width:auto;height:38px" value="${range.to}" aria-label="To date">
        <button class="btn btn-sm" id="rp-csv">${I('download', 15)} Export CSV</button><button class="btn btn-sm" id="rp-print">${I('printer', 15)} Print</button></div></div><div id="rp-body"></div>`;
    let data;
    const paint = () => {
      data = cur.build();
      $('#rp-body').innerHTML = `<div class="kpi-grid k4">${data.kpis.map(k => RF.kpi(Object.assign({ small: String(k.value).length > 9 }, k))).join('')}</div><div class="grid g-2" style="margin-bottom:20px">${data.charts.join('')}</div>
        ${RF.card('Report data', data.rows.length ? `<div class="tbl-wrap"><table class="tbl cards"><thead><tr>${data.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${data.rows.map(r => `<tr>${r.map((v, i) => `<td data-label="${esc(data.headers[i])}">${esc(v === '' ? '—' : (typeof v === 'number' && /LKR/.test(data.headers[i]) ? RF.num(v) : v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : RF.empty('chart', 'No data for this period', 'Try widening the date range.'), { flush: true, sub: `${data.rows.length} rows` })}`;
    };
    $('#rp-preset').addEventListener('change', e => { applyPreset(e.target.value); $('#rp-from').value = range.from; $('#rp-to').value = range.to; paint(); });
    ['from', 'to'].forEach(k => $('#rp-' + k).addEventListener('change', e => { range[k] = e.target.value; range.preset = 'custom'; $('#rp-preset').value = 'custom'; if (range.from && range.to && range.from > range.to) { RF.toast('“From” date must be before “To” date', 'error'); return; } paint(); }));
    $('#rp-csv').addEventListener('click', () => RF.csv(`${cur.key}-report`, data.headers, data.rows));
    $('#rp-print').addEventListener('click', () => window.print());
    paint();
  } });
})();
