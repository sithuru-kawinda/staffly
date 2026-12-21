/* ==========================================================
   employers.js — employer list, form, profile, contacts
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const INFO = {
    'Saudi Arabia': ['Work Visa (Iqama)', '2 years, renewable', 'Medical via GAMCA-approved centres; Musaned/Enjaz attestation.'],
    UAE: ['Employment Visa', '2 years, renewable', 'Emirates ID and medical fitness test on arrival.'],
    Qatar: ['Work Visa', '2 years, renewable', 'Medical via approved centres; QVC process for Sri Lankan workers.'],
    Kuwait: ['Work Visa (Art. 18/20)', '2 years, renewable', 'Domestic and care roles follow a standard employment contract.'],
    Japan: ['Specified Skilled Worker (SSW)', '1–5 years', 'Requires Japanese language (JFT-Basic / N5+) and skills test.'],
    'South Korea': ['E-9 Work Permit (EPS)', '3 years (+ extension)', 'Government-to-government EPS programme; TOPIK exam required.'],
    Romania: ['Work Permit (Type D)', '2 years, renewable', 'Employer-sponsored; apostilled documents required.']
  };
  RF.countryInfo = c => INFO[c] || ['—', '—', '—'];

  const empForm = ex => ({
    sections: [
      { title: 'Company details', fields: [
        { name: 'name', label: 'Company name', required: true, span: 2 },
        { name: 'country', label: 'Country', type: 'select', options: RF.COUNTRIES.map(c => c.name), required: true },
        { name: 'city', label: 'City' },
        { name: 'industry', label: 'Industry', required: true, placeholder: 'e.g. Construction' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending Approval', 'On Hold', 'Inactive'], required: true },
        { name: 'licenseNo', label: 'Foreign employer licence no.', placeholder: 'FRN-0000' },
        { name: 'website', label: 'Website' }] },
      ex ? null : { title: 'Primary contact', fields: [
        { name: 'cName', label: 'Contact name', required: true },
        { name: 'cTitle', label: 'Job title', placeholder: 'HR Director' },
        { name: 'cEmail', label: 'Email', type: 'email', required: true },
        { name: 'cPhone', label: 'Phone', type: 'tel', placeholder: '+966 5x xxx xxxx' }] }
    ].filter(Boolean)
  });
  function openEmp(id) {
    const ex = id ? RF.q.emp(id) : null;
    RF.openForm(Object.assign({
      title: ex ? `Edit employer — ${ex.name}` : 'Add employer', size: 'md', values: ex || { status: 'Pending Approval' }, submitText: ex ? 'Save changes' : 'Add employer',
      onSubmit: v => {
        if (ex) Store.update('employers', ex.id, v);
        else {
          const { cName, cTitle, cEmail, cPhone } = v; ['cName', 'cTitle', 'cEmail', 'cPhone'].forEach(k => delete v[k]);
          Store.add('employers', Object.assign(v, { since: RF.today(), contacts: [{ id: 'ct' + Date.now(), name: cName, title: cTitle, email: cEmail, phone: cPhone }] }));
        }
        RF.log(`${ex ? 'updated' : 'added'} employer “${v.name}”`, '', 'emp'); RF.toast(ex ? 'Employer updated' : 'Employer added'); RF.refresh();
      }
    }, empForm(ex)));
  }
  RF.act('emp.add', () => openEmp()); RF.act('emp.edit', d => openEmp(d.id));
  RF.act('emp.delete', async d => {
    const e = RF.q.emp(d.id), vs = Store.all('vacancies').filter(v => v.employerId === e.id);
    if (vs.length) { RF.toast(`${e.name} still has ${vs.length} vacancies. Set the employer to Inactive instead.`, 'error'); return; }
    if (await RF.confirm({ title: 'Delete employer?', message: `<b>${esc(e.name)}</b> will be permanently removed.`, confirmText: 'Delete' })) { Store.remove('employers', e.id); RF.toast('Employer deleted'); location.hash.includes('/') && location.hash.split('/').length > 2 ? (location.hash = '#/employers') : RF.refresh(); }
  });
  RF.act('contact.add', d => {
    RF.openForm({ title: 'Add contact', size: 'sm', submitText: 'Add contact', fields: [{ name: 'name', label: 'Name', required: true, span: 2 }, { name: 'title', label: 'Job title', span: 2 }, { name: 'email', label: 'Email', type: 'email', required: true, span: 2 }, { name: 'phone', label: 'Phone', span: 2 }],
      onSubmit: v => { Store.update('employers', d.id, e => ({ contacts: e.contacts.concat([Object.assign({ id: 'ct' + Date.now() }, v)]) })); RF.toast('Contact added'); RF.refresh(); } });
  });
  RF.act('contact.delete', async d => {
    const e = RF.q.emp(d.id);
    if (e.contacts.length <= 1) { RF.toast('An employer needs at least one contact.', 'error'); return; }
    if (await RF.confirm({ title: 'Remove contact?', message: 'This contact will be removed from the employer.', confirmText: 'Remove' })) { Store.update('employers', e.id, { contacts: e.contacts.filter(c => c.id !== d.cid) }); RF.toast('Contact removed'); RF.refresh(); }
  });

  function renderList(el) {
    el.innerHTML = RF.pageHeader('Employers', 'Foreign employers and recruitment partners you supply manpower to.', `<button class="btn btn-primary" data-act="emp.add">${I('plus', 17)} Add employer</button>`) + '<div id="emp-table"></div>';
    RF.table({
      id: 'emp', el: $('#emp-table'), pageSize: 10, search: e => [e.id, e.name, e.country, e.industry, e.contacts.map(c => c.name).join(' ')].join(' '), exportName: 'employers',
      rows: () => Store.all('employers'),
      filters: [{ key: 'country', label: 'Country', options: RF.COUNTRIES.map(c => c.name), test: (r, v) => r.country === v }, { key: 'status', label: 'Status', options: ['Active', 'Pending Approval', 'On Hold', 'Inactive'], test: (r, v) => r.status === v }],
      columns: [
        { key: 'name', label: 'Employer', sort: r => r.name, render: r => RF.person(r.name, r.id + ' · ' + r.industry, '#/employers/' + r.id), csv: r => r.name },
        { key: 'country', label: 'Country', sort: r => r.country, render: r => RF.flag(r.country) + esc(r.country) },
        { key: 'contact', label: 'Primary contact', render: r => `${esc(r.contacts[0].name)}<div class="muted" style="font-size:12px">${esc(r.contacts[0].email)}</div>`, csv: r => r.contacts[0].name + ' <' + r.contacts[0].email + '>' },
        { key: 'vac', label: 'Open vacancies', sort: r => Store.all('vacancies').filter(v => v.employerId === r.id && v.status === 'Open').length, render: r => Store.all('vacancies').filter(v => v.employerId === r.id && v.status === 'Open').length, csv: r => Store.all('vacancies').filter(v => v.employerId === r.id && v.status === 'Open').length },
        { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }
      ],
      actions: r => `<span class="act-group"><a class="act-btn" href="#/employers/${r.id}" title="View" aria-label="View">${I('eye', 17)}</a><button class="act-btn" data-act="emp.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="emp.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button></span>`,
      empty: { icon: 'building', title: 'No employers yet', text: 'Add your first foreign employer.', cta: `<button class="btn btn-primary" data-act="emp.add">${I('plus', 16)} Add employer</button>` }
    });
  }

  function renderProfile(el, args) {
    const e = RF.q.emp(args[0]);
    if (!e) { el.innerHTML = RF.empty('building', 'Employer not found', '', '<a class="btn btn-primary" href="#/employers">Back to employers</a>'); return; }
    RF.setCrumb(e.name);
    const vacs = Store.all('vacancies').filter(v => v.employerId === e.id), vids = vacs.map(v => v.id);
    const apps = Store.all('applications').filter(a => vids.includes(a.vacancyId)), deps = Store.all('deployments').filter(d => d.employerId === e.id);
    const info = RF.countryInfo(e.country);
    const tabs = [{ key: 'overview', label: 'Overview' }, { key: 'contacts', label: 'Contacts', count: e.contacts.length }, { key: 'vacancies', label: 'Vacancies', count: vacs.length }, { key: 'history', label: 'Recruitment history', count: apps.length + deps.length }];
    const body = {
      overview: () => `<div class="grid g-2">${RF.card('Company information', RF.kvHTML([['Company', esc(e.name)], ['Employer ID', e.id], ['Industry', esc(e.industry)], ['Location', `${esc(e.city)}, ${esc(e.country)}`], ['Licence no.', e.licenseNo], ['Website', esc(e.website)], ['Partner since', RF.fmtDate(e.since)], ['Status', RF.badge(e.status)]]))}
        ${RF.card(`Country information — ${esc(e.country)}`, RF.kvHTML([['Currency', RF.currency(e.country)], ['Visa category', info[0]], ['Typical contract', info[1]], ['Notes', info[2]], ['Our candidates', Store.all('candidates').filter(c => c.country === e.country).length + ' preferring this destination']]))}</div>`,
      contacts: () => RF.card('Contacts', RF.miniTable(['Name', 'Title', 'Email', 'Phone', ''], e.contacts.map(c => [RF.person(c.name, '').replace('class="person"', 'class="person"'), esc(c.title), esc(c.email), esc(c.phone), `<button class="act-btn danger" data-act="contact.delete" data-id="${e.id}" data-cid="${c.id}" aria-label="Remove contact">${I('trash', 16)}</button>`]), 'No contacts.'), { flush: true, action: `<button class="btn btn-sm btn-primary" data-act="contact.add" data-id="${e.id}">${I('plus', 15)} Add contact</button>` }),
      vacancies: () => RF.card('Associated vacancies', RF.miniTable(['Vacancy', 'Salary', 'Positions', 'Deadline', 'Status'], vacs.map(v => [`<a class="strong" href="#/vacancies/${v.id}">${esc(v.title)}</a><div class="muted" style="font-size:12px">${v.id} · ${esc(v.category)}</div>`, RF.money(v.salary, v.currency), v.positions, RF.fmtDate(v.deadline), RF.badge(v.status)]), 'No vacancies for this employer.'), { flush: true, action: `<button class="btn btn-sm btn-primary" data-act="vac.add" data-emp="${e.id}">${I('plus', 15)} Add vacancy</button>` }),
      history: () => RF.card('Recruitment history', RF.miniTable(['Candidate', 'Position', 'Stage / outcome', 'Date'], apps.map(a => [RF.candLink(a.candidateId), esc(RF.name.vac(a.vacancyId)), RF.badge(a.stage), RF.fmtDate(a.appliedDate)]).concat(deps.filter(d => !d.applicationId).map(d => [RF.candLink(d.candidateId), esc(d.position), RF.badge(d.status), RF.fmtDate(d.travelDate)])), 'No candidates have been submitted to this employer yet.'), { flush: true })
    };
    el.innerHTML = `<div class="card profile-head"><span class="avatar" style="width:72px;height:72px;font-size:26px;background:var(--primary)">${RF.initials(e.name)}</span>
      <div class="info"><h2>${esc(e.name)} ${RF.badge(e.status)}</h2><div class="profile-meta"><span>${I('tag', 15)}${e.id}</span><span>${I('globe', 15)}${esc(e.country)}</span><span>${I('briefcase', 15)}${esc(e.industry)}</span><span>${I('user', 15)}${esc(e.contacts[0].name)}</span></div></div>
      <div class="page-actions"><button class="btn" data-act="emp.edit" data-id="${e.id}">${I('edit', 16)} Edit</button><button class="btn btn-primary" data-act="vac.add" data-emp="${e.id}">${I('plus', 16)} Add vacancy</button></div></div>
      <div id="etabs">${RF.tabsHTML(tabs, 'overview')}</div><div id="ebody"></div>`;
    const paint = k => { $('#ebody').innerHTML = body[k](); };
    RF.bindTabs($('#etabs'), paint); paint('overview');
  }
  RF.page('employers', { title: 'Employers', render: (el, args) => args.length ? renderProfile(el, args) : renderList(el) });
})();
