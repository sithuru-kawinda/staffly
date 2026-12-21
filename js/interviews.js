/* ==========================================================
   interviews.js — calendar, scheduling, results & feedback
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$, $$ = RF.$$;
  const cal = { y: new Date().getFullYear(), m: new Date().getMonth() };
  const ymd = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  function openSchedule(id, presetDate) {
    const ex = id ? Store.find('interviews', id) : null;
    RF.openForm({
      title: ex ? 'Reschedule interview' : 'Schedule interview', subtitle: 'Candidate and employer details are filled in from the vacancy.', size: 'md',
      submitText: ex ? 'Save changes' : 'Schedule interview', values: ex || { date: presetDate || '', time: '10:00', mode: 'Video Call' },
      fields: [
        { name: 'candidateId', label: 'Candidate', type: 'select', required: true, span: 2, options: RF.candOpts() },
        { name: 'vacancyId', label: 'Vacancy', type: 'select', required: true, span: 2, options: Store.all('vacancies').filter(v => v.status === 'Open' || (ex && v.id === ex.vacancyId)).map(v => ({ value: v.id, label: `${v.title} — ${RF.name.emp(v.employerId)}` })) },
        { name: 'date', label: 'Date', type: 'date', required: true, validate: v => !ex && v < RF.today() ? 'Choose today or a future date' : '' },
        { name: 'time', label: 'Time', type: 'time', required: true },
        { name: 'mode', label: 'Mode', type: 'select', options: ['Video Call', 'On-site', 'Phone'], required: true },
        { name: 'interviewer', label: 'Employer interviewer', placeholder: 'Name of the employer representative' }],
      onMount: el => {
        const cs = el.elements.candidateId, vs = el.elements.vacancyId;
        cs.addEventListener('change', () => { const a = Store.all('applications').filter(x => x.candidateId === cs.value && x.stage !== 'Completed')[0]; if (a && !vs.value) vs.value = a.vacancyId; });
        vs.addEventListener('change', () => { const v = RF.q.vac(vs.value); if (v && !el.elements.interviewer.value) el.elements.interviewer.value = RF.q.emp(v.employerId).contacts.slice(-1)[0].name; });
      },
      onSubmit: v => {
        const veh = RF.q.vac(v.vacancyId), app = Store.all('applications').find(a => a.candidateId === v.candidateId && a.vacancyId === v.vacancyId);
        const rec = Object.assign({}, v, { employerId: veh.employerId, applicationId: app ? app.id : null });
        if (ex) Store.update('interviews', ex.id, rec); else Store.add('interviews', Object.assign(rec, { status: 'Scheduled', result: 'Pending', feedback: '' }));
        if (app && RF.STAGES.indexOf(app.stage) < 4) RF.applications.move(app.id, 'Interview', true);
        RF.log(`${ex ? 'rescheduled' : 'scheduled'} an interview for ${RF.name.cand(v.candidateId)}`, v.candidateId, 'int'); RF.toast(ex ? 'Interview rescheduled' : 'Interview scheduled'); RF.refresh();
      }
    });
  }
  RF.act('int.add', (d) => openSchedule(null, d.date)); RF.act('int.edit', d => openSchedule(d.id));

  function openResult(id) {
    const i = Store.find('interviews', id);
    RF.openForm({
      title: 'Record interview result', subtitle: `${RF.name.cand(i.candidateId)} · ${RF.name.vac(i.vacancyId)}`, size: 'sm', submitText: 'Save result',
      values: { result: i.result === 'Pending' ? '' : i.result, feedback: i.feedback },
      fields: [{ name: 'result', label: 'Result', type: 'select', required: true, span: 2, options: ['Selected', 'Rejected', 'On Hold'] }, { name: 'feedback', label: 'Employer feedback', type: 'textarea', required: true, span: 2, rows: 4 }],
      onSubmit: v => {
        Store.update('interviews', id, { status: 'Completed', result: v.result, feedback: v.feedback });
        const app = i.applicationId ? RF.q.app(i.applicationId) : null;
        if (app && v.result === 'Selected' && RF.STAGES.indexOf(app.stage) < 5) RF.applications.move(app.id, 'Selected', true);
        RF.log(`recorded interview result “${v.result}” for ${RF.name.cand(i.candidateId)}`, i.candidateId, 'int'); RF.toast('Result saved'); RF.refresh();
      }
    });
  }
  RF.act('int.result', d => openResult(d.id));
  RF.act('int.cancel', async d => {
    const i = Store.find('interviews', d.id);
    if (await RF.confirm({ title: 'Cancel interview?', message: `The interview with <b>${esc(RF.name.cand(i.candidateId))}</b> on ${RF.fmtDate(i.date)} will be marked as cancelled.`, confirmText: 'Cancel interview' })) { Store.update('interviews', i.id, { status: 'Cancelled', result: 'Pending' }); RF.toast('Interview cancelled'); RF.refresh(); }
  });
  function openDetail(id) {
    const i = Store.find('interviews', id), c = RF.q.cand(i.candidateId), e = RF.q.emp(i.employerId), v = RF.q.vac(i.vacancyId);
    RF.modal({ title: 'Interview details', subtitle: `${i.id} · ${RF.fmtDate(i.date)} at ${i.time}`, size: 'md',
      body: `<div class="row spread" style="margin-bottom:14px">${RF.badge(i.status)}${i.status === 'Completed' ? RF.badge(i.result) : ''}</div>
        <div class="grid g-2" style="gap:24px"><div><h4 style="margin-bottom:10px">Candidate</h4>${RF.kvHTML([['Name', RF.candLink(c.id)], ['Phone', c.phone], ['Category', esc(c.category)], ['Passport', c.passportNo]]).replace(/150px/, '90px')}</div>
        <div><h4 style="margin-bottom:10px">Employer</h4>${RF.kvHTML([['Company', `<a href="#/employers/${e.id}">${esc(e.name)}</a>`], ['Country', esc(e.country)], ['Vacancy', esc(v.title)], ['Interviewer', esc(i.interviewer || '—')], ['Mode', i.mode]])}</div></div>
        <h4 style="margin:18px 0 8px">Feedback</h4><div class="note" style="background:var(--surface-2);border-color:var(--border)">${i.feedback ? esc(i.feedback) : '<span class="muted">No feedback recorded yet.</span>'}</div>`,
      footer: i.status === 'Scheduled' ? `<button class="btn btn-ghost" style="margin-right:auto;color:var(--danger-text)" data-act="int.cancel" data-id="${i.id}" data-close>${I('x-circle', 16)} Cancel interview</button><button class="btn" data-act="int.edit" data-id="${i.id}" data-close>${I('edit', 16)} Reschedule</button><button class="btn btn-primary" data-act="int.result" data-id="${i.id}" data-close>${I('check', 16)} Record result</button>` : `<button class="btn" data-close>Close</button>`
    });
  }
  RF.act('int.view', d => openDetail(d.id));

  function dayModal(date) {
    const list = Store.all('interviews').filter(i => i.date === date).sort((a, b) => a.time.localeCompare(b.time));
    RF.modal({ title: RF.fmtDate(date), subtitle: `${list.length} interview${list.length === 1 ? '' : 's'}`, size: 'sm',
      body: list.length ? `<ul class="list">${list.map(i => `<li><div class="grow"><div class="t">${i.time} · ${esc(RF.name.cand(i.candidateId))}</div><div class="s">${esc(RF.name.vac(i.vacancyId))} · ${esc(RF.name.emp(i.employerId))}</div></div>${RF.badge(i.status === 'Completed' ? i.result : i.status)}<button class="btn btn-sm" data-act="int.view" data-id="${i.id}" data-close>Open</button></li>`).join('')}</ul>` : RF.empty('calendar', 'Nothing scheduled', 'No interviews on this day.'),
      footer: `<button class="btn" data-close>Close</button><button class="btn btn-primary" data-act="int.add" data-date="${date}" data-close>${I('plus', 16)} Schedule here</button>` });
  }
  RF.act('cal.day', d => dayModal(d.date));
  RF.act('cal.nav', d => { if (d.dir === 'today') { cal.y = new Date().getFullYear(); cal.m = new Date().getMonth(); } else { cal.m += +d.dir; if (cal.m < 0) { cal.m = 11; cal.y--; } if (cal.m > 11) { cal.m = 0; cal.y++; } } $('#cal-box').innerHTML = calHTML(); });

  function calHTML() {
    const first = new Date(cal.y, cal.m, 1), start = new Date(cal.y, cal.m, 1 - first.getDay()), todayS = RF.today();
    const ints = Store.all('interviews'); let cells = '';
    for (let n = 0; n < 42; n++) {
      const d = new Date(start); d.setDate(start.getDate() + n);
      const ds = ymd(d.getFullYear(), d.getMonth(), d.getDate()), evs = ints.filter(i => i.date === ds && i.status !== 'Cancelled').sort((a, b) => a.time.localeCompare(b.time));
      cells += `<div class="cal-cell ${d.getMonth() !== cal.m ? 'out' : ''} ${ds === todayS ? 'today' : ''}" data-act="cal.day" data-date="${ds}" tabindex="0" role="button" aria-label="${RF.fmtDate(ds)}, ${evs.length} interviews"><span class="dn">${d.getDate()}</span>
        ${evs.slice(0, 2).map(i => `<span class="cal-ev ${i.status === 'Completed' ? (i.result === 'Rejected' ? 'bad' : 'done') : ''}">${i.time} ${esc(RF.name.cand(i.candidateId).split(' ')[0])}</span>`).join('')}${evs.length > 2 ? `<span class="cal-more">+${evs.length - 2} more</span>` : ''}</div>`;
    }
    return `<div class="cal-head"><h3>${RF.MONTHS[cal.m]} ${cal.y}</h3><div class="row"><button class="btn btn-sm" data-act="cal.nav" data-dir="today">Today</button><button class="act-btn" data-act="cal.nav" data-dir="-1" aria-label="Previous month">${I('left', 18)}</button><button class="act-btn" data-act="cal.nav" data-dir="1" aria-label="Next month">${I('right', 18)}</button></div></div>
      <div class="cal-grid">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => `<div class="cal-dow">${x}</div>`).join('')}${cells}</div>`;
  }

  function render(el) {
    const ints = Store.all('interviews'), up = RF.upcomingInterviews();
    const done = ints.filter(i => i.status === 'Completed'), sel = done.filter(i => i.result === 'Selected').length;
    el.innerHTML = RF.pageHeader('Interviews', 'Schedule employer interviews, track outcomes and capture feedback.', `<button class="btn btn-primary" data-act="int.add">${I('plus', 17)} Schedule interview</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Upcoming', value: up.length, icon: 'calendar', tone: 'blue' })}${RF.kpi({ label: 'Today', value: up.filter(i => RF.daysFromNow(i.date) === 0).length, icon: 'clock', tone: 'amber' })}
      ${RF.kpi({ label: 'Completed', value: done.length, icon: 'check-circle', tone: 'green' })}${RF.kpi({ label: 'Selection rate', value: done.length ? Math.round(sel / done.length * 100) + '%' : '—', icon: 'trending', tone: 'violet', foot: `${sel} of ${done.length} selected` })}</div>
      <div class="grid g-21" style="margin-bottom:20px"><section class="card"><div class="card-body" id="cal-box">${calHTML()}</div></section>
      ${RF.card('Upcoming interviews', up.length ? `<ul class="list">${up.slice(0, 7).map(i => `<li>${RF.avatar(RF.name.cand(i.candidateId), 38)}<div class="grow"><div class="t">${esc(RF.name.cand(i.candidateId))}</div><div class="s">${esc(RF.name.vac(i.vacancyId))} · ${esc(RF.name.emp(i.employerId))}</div><div class="s">${I('clock', 12)} ${RF.daysFromNow(i.date) === 0 ? 'Today' : RF.fmtDate(i.date)}, ${i.time} · ${i.mode}</div></div><button class="btn btn-sm" data-act="int.view" data-id="${i.id}">Open</button></li>`).join('')}</ul>` : RF.empty('calendar', 'No upcoming interviews', 'Schedule an interview to see it here.', `<button class="btn btn-primary btn-sm" data-act="int.add">Schedule interview</button>`))}</div>
      <div id="int-table"></div>`;
    RF.table({
      id: 'int', el: $('#int-table'), pageSize: 8, exportName: 'interviews', rows: () => Store.all('interviews').sort((a, b) => b.date.localeCompare(a.date)),
      search: i => [i.id, RF.name.cand(i.candidateId), RF.name.emp(i.employerId), RF.name.vac(i.vacancyId)].join(' '),
      filters: [{ key: 'status', label: 'Status', options: ['Scheduled', 'Completed', 'Cancelled'], test: (r, v) => r.status === v }, { key: 'result', label: 'Result', options: ['Pending', 'Selected', 'Rejected', 'On Hold'], test: (r, v) => r.result === v }],
      columns: [
        { key: 'id', label: 'ID', sort: r => r.id },
        { key: 'cand', label: 'Candidate', render: r => RF.person(RF.name.cand(r.candidateId), r.candidateId, '#/candidates/' + r.candidateId), csv: r => RF.name.cand(r.candidateId) },
        { key: 'emp', label: 'Employer / Vacancy', render: r => `${esc(RF.name.emp(r.employerId))}<div class="muted" style="font-size:12px">${esc(RF.name.vac(r.vacancyId))}</div>`, csv: r => RF.name.emp(r.employerId) + ' / ' + RF.name.vac(r.vacancyId) },
        { key: 'date', label: 'Date & time', sort: r => r.date + r.time, render: r => `${RF.fmtDate(r.date)}<div class="muted" style="font-size:12px">${r.time} · ${r.mode}</div>`, csv: r => r.date + ' ' + r.time },
        { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) },
        { key: 'result', label: 'Result', sort: r => r.result, render: r => r.status === 'Completed' ? RF.badge(r.result) : '<span class="muted">—</span>', csv: r => r.status === 'Completed' ? r.result : '' }],
      actions: r => `<span class="act-group"><button class="act-btn" data-act="int.view" data-id="${r.id}" title="Details" aria-label="Details">${I('eye', 17)}</button>${r.status === 'Scheduled' ? `<button class="act-btn" data-act="int.result" data-id="${r.id}" title="Record result" aria-label="Record result">${I('check-circle', 17)}</button><button class="act-btn danger" data-act="int.cancel" data-id="${r.id}" title="Cancel" aria-label="Cancel">${I('x-circle', 17)}</button>` : ''}</span>`,
      empty: { icon: 'calendar', title: 'No interviews', text: 'Schedule the first interview.' }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('cal-cell')) dayModal(e.target.dataset.date); });
  }
  RF.page('interviews', { title: 'Interviews', render });
})();
