/* ==========================================================
   processing.js — medical, visa processing, deployments
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const appOpts = () => Store.all('applications').map(a => ({ value: a.id, label: `${a.id} · ${RF.name.cand(a.candidateId)} → ${RF.name.vac(a.vacancyId)}` }));
  const acts = (prefix, r, extra) => `<span class="act-group">${extra || ''}<button class="act-btn" data-act="${prefix}.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="${prefix}.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button></span>`;
  const candCell = r => RF.person(RF.name.cand(r.candidateId), r.candidateId, '#/candidates/' + r.candidateId);
  const del = (coll, label, prefix) => RF.act(prefix + '.delete', async d => { if (await RF.confirm({ title: `Delete ${label}?`, message: `This ${label} record will be permanently removed.`, confirmText: 'Delete' })) { Store.remove(coll, d.id); RF.toast(`${label[0].toUpperCase() + label.slice(1)} record deleted`); RF.refresh(); } });

  /* ---------- Medical ---------- */
  const PROVIDERS = ['Lanka Hospitals Diagnostics, Colombo', 'GAMCA Approved – Ceylon Medical Centre, Colombo', 'Central Medical Services, Kurunegala', 'Hill Country Health Lab, Kandy'];
  function openMedical(id) {
    const ex = id ? Store.find('medicals', id) : null;
    RF.openForm({ title: ex ? 'Update medical record' : 'Add medical appointment', size: 'md', submitText: ex ? 'Save changes' : 'Add appointment', values: ex || { status: 'Scheduled', report: 'Pending' },
      fields: [
        { name: 'applicationId', label: 'Application', type: 'select', required: true, span: 2, options: appOpts() },
        { name: 'provider', label: 'Medical provider', type: 'select', required: true, span: 2, options: PROVIDERS },
        { name: 'date', label: 'Appointment date', type: 'date', required: true },
        { name: 'status', label: 'Medical status', type: 'select', required: true, options: ['Scheduled', 'In Progress', 'Fit', 'Unfit', 'Re-test'] },
        { name: 'report', label: 'Report status', type: 'select', required: true, options: ['Pending', 'Received'] },
        { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 }],
      onSubmit: v => { v.candidateId = RF.q.app(v.applicationId).candidateId; if (ex) Store.update('medicals', ex.id, v); else Store.add('medicals', v); RF.log(`${ex ? 'updated' : 'booked'} a medical for ${RF.name.cand(v.candidateId)}`, v.candidateId); RF.toast('Medical record saved'); RF.refresh(); } });
  }
  RF.act('med.add', () => openMedical()); RF.act('med.edit', d => openMedical(d.id)); del('medicals', 'medical', 'med');
  RF.page('medical', { title: 'Medical', render(el) {
    const m = Store.all('medicals'), n = s => m.filter(x => x.status === s).length;
    el.innerHTML = RF.pageHeader('Medical', 'Track medical appointments and reports for selected candidates.', `<button class="btn btn-primary" data-act="med.add">${I('plus', 17)} Add appointment</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Total records', value: m.length, icon: 'heart', tone: 'blue' })}${RF.kpi({ label: 'Scheduled / in progress', value: n('Scheduled') + n('In Progress'), icon: 'clock', tone: 'amber' })}${RF.kpi({ label: 'Medically fit', value: n('Fit'), icon: 'check-circle', tone: 'green' })}${RF.kpi({ label: 'Unfit / re-test', value: n('Unfit') + n('Re-test'), icon: 'alert', tone: 'red' })}</div><div id="med-table"></div>`;
    RF.table({ id: 'med', el: $('#med-table'), pageSize: 10, exportName: 'medical', rows: () => Store.all('medicals'), search: r => [RF.name.cand(r.candidateId), r.provider, r.applicationId].join(' '),
      filters: [{ key: 'status', label: 'Status', options: ['Scheduled', 'In Progress', 'Fit', 'Unfit', 'Re-test'], test: (r, v) => r.status === v }, { key: 'report', label: 'Report', options: ['Pending', 'Received'], test: (r, v) => r.report === v }],
      columns: [{ key: 'c', label: 'Candidate', render: candCell, sort: r => RF.name.cand(r.candidateId), csv: r => RF.name.cand(r.candidateId) }, { key: 'applicationId', label: 'Application', render: r => `<a href="#" data-act="app.view" data-id="${r.applicationId}">${r.applicationId}</a>` },
        { key: 'provider', label: 'Medical provider' }, { key: 'date', label: 'Appointment', sort: r => r.date, render: r => RF.fmtDate(r.date), cls: 'nowrap' },
        { key: 'status', label: 'Medical status', sort: r => r.status, render: r => RF.badge(r.status) }, { key: 'report', label: 'Report', render: r => RF.badge(r.report) }],
      actions: r => acts('med', r), empty: { icon: 'heart', title: 'No medical records', text: 'Records are created automatically when an application reaches the Medical stage.' } });
  } });

  /* ---------- Visa ---------- */
  function openVisa(id) {
    const ex = id ? Store.find('visas', id) : null;
    RF.openForm({ title: ex ? 'Update visa record' : 'Add visa application', size: 'md', submitText: ex ? 'Save changes' : 'Add visa record', values: ex || { status: 'Submitted', submitted: RF.today() },
      fields: [
        { name: 'applicationId', label: 'Application', type: 'select', required: true, span: 2, options: appOpts() },
        { name: 'type', label: 'Visa type', required: true, placeholder: 'e.g. Work Visa' }, { name: 'ref', label: 'Reference number', required: true },
        { name: 'submitted', label: 'Submission date', type: 'date', required: true }, { name: 'status', label: 'Status', type: 'select', required: true, options: ['Submitted', 'In Review', 'Approved', 'Stamped', 'Rejected'] },
        { name: 'approved', label: 'Approval date', type: 'date', validate: (v, a) => a.submitted && v < a.submitted ? 'Approval cannot be before submission' : '' },
        { name: 'expiry', label: 'Expiry date', type: 'date', validate: (v, a) => a.approved && v <= a.approved ? 'Expiry must be after approval' : '' }],
      onMount: el => { el.elements.applicationId.addEventListener('change', () => { const a = RF.q.app(el.elements.applicationId.value); if (a && !el.elements.type.value) el.elements.type.value = RF.countryInfo(RF.q.vac(a.vacancyId).country)[0]; }); },
      onSubmit: v => { const a = RF.q.app(v.applicationId); v.candidateId = a.candidateId; v.country = RF.q.vac(a.vacancyId).country; if (ex) Store.update('visas', ex.id, v); else Store.add('visas', v); RF.log(`updated visa status (${v.status}) for ${RF.name.cand(v.candidateId)}`, v.candidateId); RF.toast('Visa record saved'); RF.refresh(); } });
  }
  RF.act('visa.add', () => openVisa()); RF.act('visa.edit', d => openVisa(d.id)); del('visas', 'visa', 'visa');
  RF.page('visa', { title: 'Visa Processing', render(el) {
    const v = Store.all('visas'), n = s => v.filter(x => x.status === s).length;
    el.innerHTML = RF.pageHeader('Visa Processing', 'Follow every visa application from submission to stamping.', `<button class="btn btn-primary" data-act="visa.add">${I('plus', 17)} Add visa record</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Total visa files', value: v.length, icon: 'book', tone: 'blue' })}${RF.kpi({ label: 'Submitted / in review', value: n('Submitted') + n('In Review'), icon: 'clock', tone: 'amber' })}${RF.kpi({ label: 'Approved / stamped', value: n('Approved') + n('Stamped'), icon: 'check-circle', tone: 'green' })}${RF.kpi({ label: 'Rejected', value: n('Rejected'), icon: 'x-circle', tone: 'red' })}</div><div id="visa-table"></div>`;
    RF.table({ id: 'visa', el: $('#visa-table'), pageSize: 10, exportName: 'visa-processing', rows: () => Store.all('visas'), search: r => [RF.name.cand(r.candidateId), r.country, r.ref, r.type].join(' '),
      filters: [{ key: 'status', label: 'Status', options: ['Submitted', 'In Review', 'Approved', 'Stamped', 'Rejected'], test: (r, x) => r.status === x }, { key: 'country', label: 'Country', options: RF.COUNTRIES.map(c => c.name), test: (r, x) => r.country === x }],
      columns: [{ key: 'c', label: 'Candidate', render: candCell, sort: r => RF.name.cand(r.candidateId), csv: r => RF.name.cand(r.candidateId) }, { key: 'country', label: 'Destination', sort: r => r.country, render: r => RF.flag(r.country) + esc(r.country) },
        { key: 'type', label: 'Visa type' }, { key: 'ref', label: 'Reference no.', cls: 'nowrap mono' }, { key: 'submitted', label: 'Submitted', sort: r => r.submitted, render: r => RF.fmtDate(r.submitted), cls: 'nowrap' },
        { key: 'approved', label: 'Approved', sort: r => r.approved || '', render: r => RF.fmtDate(r.approved), cls: 'nowrap' },
        { key: 'expiry', label: 'Expiry', sort: r => r.expiry || '', render: r => RF.fmtDate(r.expiry), cls: 'nowrap' }, { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => acts('visa', r), empty: { icon: 'book', title: 'No visa records', text: 'Visa files appear once applications reach Visa Processing.' } });
  } });

  /* ---------- Deployments ---------- */
  function openDep(id) {
    const ex = id ? Store.find('deployments', id) : null;
    RF.openForm({ title: ex ? 'Update deployment' : 'Add deployment', size: 'md', submitText: ex ? 'Save changes' : 'Add deployment', values: ex || { status: 'Ticket Pending' },
      fields: [
        { name: 'candidateId', label: 'Candidate', type: 'select', required: true, span: 2, options: RF.candOpts() },
        { name: 'vacancyId', label: 'Job position (vacancy)', type: 'select', required: true, span: 2, options: Store.all('vacancies').map(v => ({ value: v.id, label: `${v.title} — ${RF.name.emp(v.employerId)} (${v.country})` })) },
        { name: 'travelDate', label: 'Travel date', type: 'date', required: true }, { name: 'flight', label: 'Flight reference', placeholder: 'UL 265 CMB' },
        { name: 'status', label: 'Deployment status', type: 'select', required: true, span: 2, options: ['Ticket Pending', 'Ticketed', 'Departed', 'Arrived', 'Cancelled'] }],
      onMount: el => { if (ex) { const v = Store.all('vacancies').find(x => x.employerId === ex.employerId && x.title === ex.position); if (v) el.elements.vacancyId.value = v.id; } },
      onSubmit: v => { const vac = RF.q.vac(v.vacancyId); const rec = { candidateId: v.candidateId, employerId: vac.employerId, country: vac.country, position: vac.title, travelDate: v.travelDate, flight: v.flight || 'TBA', status: v.status };
        if (ex) Store.update('deployments', ex.id, rec); else Store.add('deployments', Object.assign(rec, { applicationId: null }));
        if (['Departed', 'Arrived'].includes(v.status)) Store.update('candidates', v.candidateId, { status: 'Deployed' });
        RF.log(`${ex ? 'updated' : 'added'} deployment for ${RF.name.cand(v.candidateId)} (${v.status})`, v.candidateId); RF.toast('Deployment saved'); RF.refresh(); } });
  }
  RF.act('dep.add', () => openDep()); RF.act('dep.edit', d => openDep(d.id)); del('deployments', 'deployment', 'dep');
  RF.page('deployments', { title: 'Deployments', render(el) {
    const d = Store.all('deployments'), up = d.filter(x => ['Ticket Pending', 'Ticketed'].includes(x.status)).sort((a, b) => a.travelDate.localeCompare(b.travelDate));
    const flown = d.filter(x => ['Departed', 'Arrived'].includes(x.status)), mk = RF.monthKey(RF.today());
    const byCountry = RF.COUNTRIES.map(c => ({ label: c.name, value: d.filter(x => x.country === c.name && x.status !== 'Cancelled').length })).filter(x => x.value);
    el.innerHTML = RF.pageHeader('Deployments', 'Final-mile tracking from ticketing to arrival.', `<button class="btn btn-primary" data-act="dep.add">${I('plus', 17)} Add deployment</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Total deployments', value: d.length, icon: 'plane', tone: 'blue' })}${RF.kpi({ label: 'Departed / arrived', value: flown.length, icon: 'check-circle', tone: 'green' })}${RF.kpi({ label: 'Upcoming departures', value: up.length, icon: 'clock', tone: 'amber' })}${RF.kpi({ label: 'Travelling this month', value: d.filter(x => RF.monthKey(x.travelDate) === mk).length, icon: 'calendar', tone: 'violet' })}</div>
      <div class="grid g-2" style="margin-bottom:20px">${RF.card('Upcoming departures', up.length ? `<ul class="list">${up.map(x => `<li>${RF.avatar(RF.name.cand(x.candidateId), 38)}<div class="grow"><div class="t">${RF.candLink(x.candidateId)}</div><div class="s">${esc(x.position)} · ${esc(x.country)}</div></div><div class="right"><div class="t" style="font-size:13px">${RF.fmtDate(x.travelDate)}</div><div class="s">${RF.dueLabel(x.travelDate)} · ${esc(x.flight)}</div></div>${RF.badge(x.status)}</li>`).join('')}</ul>` : RF.empty('plane', 'No upcoming departures', 'Candidates ready for deployment will appear here.'))}
      ${RF.card('Deployments by destination', RF.charts.donut({ items: byCountry, centerLabel: 'Deployments' }))}</div><div id="dep-table"></div>`;
    RF.table({ id: 'dep', el: $('#dep-table'), pageSize: 10, exportName: 'deployments', rows: () => Store.all('deployments'), search: r => [RF.name.cand(r.candidateId), RF.name.emp(r.employerId), r.country, r.position, r.flight].join(' '),
      filters: [{ key: 'status', label: 'Status', options: ['Ticket Pending', 'Ticketed', 'Departed', 'Arrived', 'Cancelled'], test: (r, x) => r.status === x }, { key: 'country', label: 'Country', options: RF.COUNTRIES.map(c => c.name), test: (r, x) => r.country === x }],
      columns: [{ key: 'c', label: 'Candidate', render: candCell, sort: r => RF.name.cand(r.candidateId), csv: r => RF.name.cand(r.candidateId) }, { key: 'e', label: 'Employer', render: r => esc(RF.name.emp(r.employerId)), csv: r => RF.name.emp(r.employerId) },
        { key: 'country', label: 'Destination', sort: r => r.country, render: r => RF.flag(r.country) + esc(r.country) }, { key: 'position', label: 'Job position' },
        { key: 'travelDate', label: 'Travel date', sort: r => r.travelDate, render: r => RF.fmtDate(r.travelDate), cls: 'nowrap' }, { key: 'flight', label: 'Flight ref.', cls: 'nowrap' }, { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => acts('dep', r), empty: { icon: 'plane', title: 'No deployments yet', text: 'Deployments appear when candidates reach “Ready for Deployment”.' } });
  } });
})();
