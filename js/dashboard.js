/* ==========================================================
   dashboard.js — executive dashboard
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon;

  /** Month buckets from `from` to `to` months relative to now (e.g. -11..0). */
  RF.monthRange = (from, to) => {
    const out = [], d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + from);
    for (let i = from; i <= to; i++) { out.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: RF.MONTHS[d.getMonth()] }); d.setMonth(d.getMonth() + 1); }
    return out;
  };
  const ACT_ICON = { move: 'kanban', doc: 'file', pay: 'card', vac: 'briefcase', int: 'calendar', emp: 'building', cand: 'user-plus', sub: 'award', edit: 'edit' };

  RF.upcomingInterviews = () => Store.all('interviews').filter(i => i.status === 'Scheduled' && RF.daysFromNow(i.date) >= 0)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  function render(el) {
    const cands = Store.all('candidates'), apps = Store.all('applications'), vacs = Store.all('vacancies'), docs = Store.all('documents');
    const deps = Store.all('deployments'), tasks = Store.all('tasks'), staff = Store.all('staff');
    const upcoming = RF.upcomingInterviews();
    const today = upcoming.filter(i => RF.daysFromNow(i.date) === 0).length;
    const dueTasks = tasks.filter(t => t.status !== 'Done' && RF.daysFromNow(t.dueDate) <= 0);
    const hour = new Date().getHours(), greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const monthKey = RF.monthKey(RF.today()), newThisMonth = cands.filter(c => RF.monthKey(c.regDate) === monthKey).length;
    const activeApps = apps.filter(a => a.stage !== 'Completed');
    const done = deps.filter(d => d.status === 'Departed' || d.status === 'Arrived');

    // charts
    const months = RF.monthRange(-11, 0);
    const regSeries = months.map(m => cands.filter(c => RF.monthKey(c.regDate) === m.key).length);
    const appSeries = months.map(m => apps.filter(a => RF.monthKey(a.appliedDate) === m.key).length);
    const stageItems = RF.STAGES.map((s, i) => ({ label: s, value: apps.filter(a => a.stage === s).length, color: RF.STAGE_COLORS[i] }));
    const byCountry = RF.COUNTRIES.map(c => ({ label: c.name, value: cands.filter(x => x.country === c.name).length })).filter(x => x.value).sort((a, b) => b.value - a.value);
    const depMonths = RF.monthRange(-7, 1);
    const depSeries = depMonths.map(m => deps.filter(d => RF.monthKey(d.travelDate) === m.key).length);
    const perf = staff.filter(s => ['manager', 'officer'].includes(s.role)).map(s => ({
      label: s.name, value: apps.filter(a => a.officerId === s.id && RF.STAGES.indexOf(a.stage) >= 5).length
    })).sort((a, b) => b.value - a.value);

    el.innerHTML = `
      <div class="welcome"><div><h2>${greet}, ${esc(RF.user().name.split(' ')[0])} 👋</h2>
        <p>You have <b>${today}</b> interview${today === 1 ? '' : 's'} today and <b>${dueTasks.length}</b> task${dueTasks.length === 1 ? '' : 's'} due or overdue.</p></div>
        <div class="row wrap"><button class="btn" data-act="cand.add">${I('user-plus', 17)} Add candidate</button><a class="btn solid" href="#/applications">${I('kanban', 17)} Open pipeline</a></div></div>

      <div class="kpi-grid">
        ${RF.kpi({ label: 'Total Candidates', value: RF.num(cands.length), icon: 'users', tone: 'blue', foot: `+${newThisMonth} this month`, href: '#/candidates' })}
        ${RF.kpi({ label: 'Active Applications', value: activeApps.length, icon: 'kanban', tone: 'violet', foot: `${apps.length} in total`, href: '#/applications' })}
        ${RF.kpi({ label: 'Open Vacancies', value: vacs.filter(v => v.status === 'Open').length, icon: 'briefcase', tone: 'teal', foot: `${RF.num(RF.sum(vacs.filter(v => v.status === 'Open'), v => v.positions))} positions available`, href: '#/vacancies' })}
        ${RF.kpi({ label: 'Upcoming Interviews', value: upcoming.length, icon: 'calendar', tone: 'amber', foot: `${today} today`, href: '#/interviews' })}
        ${RF.kpi({ label: 'Pending Documents', value: docs.filter(d => d.status === 'Pending').length, icon: 'file', tone: 'red', foot: `${docs.filter(d => d.status === 'Expired').length} expired`, href: '#/documents' })}
        ${RF.kpi({ label: 'Successful Deployments', value: done.length, icon: 'plane', tone: 'green', foot: `${deps.length - done.length} upcoming`, href: '#/deployments' })}
      </div>

      <div class="grid g-21" style="margin-bottom:20px">
        ${RF.card('Candidate registrations', RF.charts.line({ id: 'reg', labels: months.map(m => m.label), series: [{ name: 'New candidates', values: regSeries }, { name: 'Applications', values: appSeries }], title: 'Registrations over time' }), { sub: 'Last 12 months' })}
        ${RF.card('Applications by status', RF.charts.hbar({ items: stageItems }), { sub: 'Current pipeline stage' })}
      </div>

      <div class="grid g-3" style="margin-bottom:20px">
        ${RF.card('Recruitment by country', RF.charts.donut({ items: byCountry, centerLabel: 'Candidates', title: 'Candidates by country' }), { sub: 'Preferred destination' })}
        ${RF.card('Monthly deployments', RF.charts.bar({ labels: depMonths.map(m => m.label), series: [{ name: 'Deployments', values: depSeries }], title: 'Monthly deployments' }), { sub: 'By travel month' })}
        ${RF.card('Staff performance', RF.charts.hbar({ items: perf, color: 'var(--c3)' }), { sub: 'Applications reaching “Selected” or beyond' })}
      </div>

      <div class="grid g-3" style="margin-bottom:20px">
        ${RF.card('Recent activities', `<ul class="list">${Store.all('activities').sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 6).map(a => `
          <li><span class="kpi-ico tone-info" style="width:34px;height:34px;flex-shrink:0">${I(ACT_ICON[a.type] || 'activity', 16)}</span>
          <div class="grow"><div class="t" style="font-weight:400"><b class="strong">${esc(RF.name.staff(a.userId).split(' ')[0])}</b> ${esc(a.text)}</div><div class="s">${RF.relTime(a.ts)}</div></div></li>`).join('')}</ul>`)}
        ${RF.card('Upcoming interviews', upcoming.length ? `<ul class="list">${upcoming.slice(0, 5).map(i => `
          <li>${RF.avatar(RF.name.cand(i.candidateId), 36)}<div class="grow"><div class="t">${esc(RF.name.cand(i.candidateId))}</div><div class="s">${esc(RF.name.vac(i.vacancyId))} · ${esc(RF.name.emp(i.employerId).split(' ').slice(0, 2).join(' '))}</div></div>
          <div class="right nowrap"><div class="t" style="font-size:13px">${RF.daysFromNow(i.date) === 0 ? 'Today' : RF.fmtDate(i.date).slice(0, -5)}</div><div class="s">${i.time}</div></div></li>`).join('')}</ul>` : RF.empty('calendar', 'No interviews scheduled', 'Schedule one from the Interviews page.'),
          { action: '<a href="#/interviews" class="btn btn-ghost btn-sm">View all</a>' })}
        ${RF.card('Pending tasks', `<ul class="list">${tasks.filter(t => t.status !== 'Done').sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5).map(t => {
          const od = RF.daysFromNow(t.dueDate) < 0; return `<li><span style="color:var(--${od ? 'danger' : 'primary'})">${I(od ? 'alert' : 'check-square', 20)}</span><div class="grow"><div class="t">${esc(t.title)}</div><div class="s">${esc(RF.name.staff(t.assignedTo))}</div></div>${RF.badge(RF.dueLabel(t.dueDate), od ? 'danger' : RF.daysFromNow(t.dueDate) === 0 ? 'warning' : 'gray')}</li>`; }).join('')}</ul>`,
          { action: '<a href="#/tasks" class="btn btn-ghost btn-sm">View all</a>' })}
      </div>

      ${RF.card('Recent candidate registrations', `<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>Candidate</th><th>Country</th><th>Profession</th><th>Registered</th><th>Officer</th><th>Status</th></tr></thead><tbody>
        ${cands.slice().sort((a, b) => b.regDate.localeCompare(a.regDate)).slice(0, 5).map(c => `<tr>
          <td data-label="Candidate">${RF.person(c.name, c.id, '#/candidates/' + c.id)}</td><td data-label="Country">${RF.flag(c.country)}${esc(c.country)}</td><td data-label="Profession">${esc(c.category)}</td>
          <td data-label="Registered">${RF.fmtDate(c.regDate)}</td><td data-label="Officer">${esc(RF.name.staff(c.officerId))}</td><td data-label="Status">${RF.badge(c.status)}</td></tr>`).join('')}</tbody></table></div>`,
        { flush: true, action: '<a href="#/candidates" class="btn btn-sm">View all candidates</a>' })}`;
  }
  RF.page('dashboard', { title: 'Dashboard', render });
})();
