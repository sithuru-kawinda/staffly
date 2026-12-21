/* ==========================================================
   candidates.js — candidate list, registration form, profile
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const C = (RF.candidates = {});

  function formDef(existing) {
    const cats = Store.all('categories').map(c => c.name);
    return {
      sections: [
        { title: 'Personal Information', fields: [
          { name: 'name', label: 'Full Name', required: true, span: 2, placeholder: 'e.g. Sunil Bandara' },
          { name: 'dob', label: 'Date of Birth', type: 'date', required: true, validate: v => (v > RF.today() ? 'Date of birth cannot be in the future' : (new Date().getFullYear() - +v.slice(0, 4) < 18 ? 'Candidate must be at least 18 years old' : '')) },
          { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'], required: true },
          { name: 'nic', label: 'NIC Number', required: true, format: 'nic', placeholder: '199012345678', validate: v => Store.all('candidates').some(c => c.nic.toLowerCase() === v.toLowerCase() && (!existing || c.id !== existing.id)) ? 'A candidate with this NIC already exists' : '' },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, format: 'lk-phone', placeholder: '077 123 4567' },
          { name: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
          { name: 'address', label: 'Address', type: 'textarea', span: 2, rows: 2 }] },
        { title: 'Passport Information', fields: [
          { name: 'passportNo', label: 'Passport Number', required: true, placeholder: 'N1234567', validate: v => /^[A-Za-z]\d{7}$/.test(v) ? '' : 'Format: one letter followed by 7 digits (e.g. N1234567)' },
          { name: 'passIssue', label: 'Issue Date', type: 'date', required: true },
          { name: 'passExpiry', label: 'Expiry Date', type: 'date', required: true, validate: (v, a) => a.passIssue && v <= a.passIssue ? 'Expiry must be after the issue date' : '' }] },
        { title: 'Professional Information', fields: [
          { name: 'education', label: 'Education', type: 'select', options: RF.EDUCATION },
          { name: 'experience', label: 'Work Experience', placeholder: 'e.g. 3 years as a mason' },
          { name: 'skills', label: 'Skills', type: 'tags', span: 2, hint: 'Separate skills with commas', placeholder: 'Bricklaying, Plastering' },
          { name: 'languages', label: 'Languages', type: 'tags', span: 2, hint: 'Separate languages with commas', placeholder: 'Sinhala, English (Basic)' },
          { name: 'country', label: 'Preferred Country', type: 'select', options: RF.COUNTRIES.map(c => c.name), required: true },
          { name: 'category', label: 'Preferred Job Category', type: 'select', options: cats, required: true },
          { name: 'expectedSalary', label: 'Expected Salary (USD / month)', type: 'number', min: 0, placeholder: '600' }] },
        { title: 'Administrative Information', fields: [
          { name: 'officerId', label: 'Assigned Officer', type: 'select', options: RF.staffOpts().filter(o => ['officer', 'manager'].includes((RF.q.staff(o.value) || {}).role)), required: true },
          { name: 'source', label: 'Candidate Source', type: 'select', options: RF.SOURCES },
          { name: 'notes', label: 'Notes', type: 'textarea', span: 2 }] }
      ]
    };
  }

  C.openForm = (id) => {
    const ex = id ? RF.q.cand(id) : null, def = formDef(ex);
    RF.openForm(Object.assign({
      title: ex ? `Edit candidate — ${ex.name}` : 'Register new candidate', subtitle: ex ? ex.id : 'Complete all required sections (*) to register a candidate.',
      size: 'lg', values: ex || { officerId: 'S-04', source: 'Walk-in' }, submitText: ex ? 'Save changes' : 'Register candidate',
      onSubmit: v => {
        if (ex) { Store.update('candidates', ex.id, v); RF.log(`updated the profile of ${v.name}`, ex.id); RF.toast('Candidate updated'); }
        else { const rec = Store.add('candidates', Object.assign({}, v, { regDate: RF.today(), status: 'Registered' })); RF.log(`registered a new candidate ${v.name}`, rec.id, 'cand'); RF.toast(`${v.name} registered as ${rec.id}`); }
        RF.renderSidebar(); RF.refresh();
      }
    }, def));
  };
  RF.act('cand.add', () => C.openForm());
  RF.act('cand.edit', d => C.openForm(d.id));
  RF.act('cand.archive', async d => {
    const c = RF.q.cand(d.id), restoring = c.status === 'Archived';
    if (await RF.confirm({ title: restoring ? 'Restore candidate?' : 'Archive candidate?', tone: restoring ? 'primary' : 'danger', confirmText: restoring ? 'Restore' : 'Archive',
      message: restoring ? `${esc(c.name)} will become active again.` : `${esc(c.name)} will be hidden from active lists and pipelines. You can restore them later.` })) {
      Store.update('candidates', c.id, { status: restoring ? 'Active' : 'Archived' });
      RF.log(`${restoring ? 'restored' : 'archived'} candidate ${c.name}`, c.id); RF.toast(restoring ? 'Candidate restored' : 'Candidate archived'); RF.renderSidebar(); RF.refresh();
    }
  });
  RF.act('cand.delete', async d => {
    const c = RF.q.cand(d.id);
    if (await RF.confirm({ title: 'Delete permanently?', confirmText: 'Delete candidate', message: `This removes <b>${esc(c.name)}</b> and every related application, document, payment and record. This cannot be undone.` })) {
      Store.remove('candidates', c.id);
      ['applications', 'interviews', 'documents', 'medicals', 'visas', 'deployments', 'tasks', 'payments', 'notes'].forEach(k => Store.save(k, Store.all(k).filter(r => r.candidateId !== c.id)));
      RF.toast('Candidate deleted'); RF.renderSidebar(); location.hash = '#/candidates';
    }
  });

  /* ---------- List ---------- */
  function renderList(el) {
    el.innerHTML = RF.pageHeader('Candidates', 'Register, search and manage every candidate in your database.',
      `<button class="btn btn-primary" data-act="cand.add">${I('plus', 17)} Add candidate</button>`) + '<div id="cand-table"></div>';
    RF.table({
      id: 'cand', el: $('#cand-table'), pageSize: 10, search: c => [c.id, c.name, c.phone, c.nic, c.passportNo, c.category, c.country].join(' '),
      searchPlaceholder: 'Search by name, ID, phone, NIC…', exportName: 'candidates',
      rows: () => Store.all('candidates'),
      filters: [
        { key: 'country', label: 'Country', options: RF.COUNTRIES.map(c => c.name), test: (r, v) => r.country === v },
        { key: 'cat', label: 'Profession', options: Store.all('categories').map(c => c.name), test: (r, v) => r.category === v },
        { key: 'status', label: 'Status', options: ['Registered', 'Active', 'Selected', 'Deployed', 'On Hold', 'Archived'], test: (r, v) => r.status === v },
        { key: 'officer', label: 'Officer', options: RF.staffOpts().filter(o => ['S-03', 'S-04', 'S-05'].includes(o.value)), test: (r, v) => r.officerId === v }
      ],
      columns: [
        { key: 'id', label: 'Candidate ID', sort: r => r.id, render: r => `<a class="strong" href="#/candidates/${r.id}">${r.id}</a>` },
        { key: 'name', label: 'Full Name', sort: r => r.name, render: r => RF.person(r.name, r.gender + ' · ' + r.nic, '#/candidates/' + r.id) , csv: r => r.name },
        { key: 'phone', label: 'Phone', cls: 'nowrap' },
        { key: 'country', label: 'Country Preference', sort: r => r.country, render: r => RF.flag(r.country) + esc(r.country) },
        { key: 'category', label: 'Profession', sort: r => r.category },
        { key: 'regDate', label: 'Registration Date', sort: r => r.regDate, render: r => RF.fmtDate(r.regDate), cls: 'nowrap' },
        { key: 'officerId', label: 'Assigned Officer', render: r => esc(RF.name.staff(r.officerId)), csv: r => RF.name.staff(r.officerId) },
        { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }
      ],
      actions: r => `<span class="act-group"><a class="act-btn" href="#/candidates/${r.id}" title="View profile" aria-label="View profile">${I('eye', 17)}</a>
        <button class="act-btn" data-act="cand.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button>
        <button class="act-btn danger" data-act="cand.archive" data-id="${r.id}" title="${r.status === 'Archived' ? 'Restore' : 'Archive'}" aria-label="Archive">${I(r.status === 'Archived' ? 'refresh' : 'archive', 17)}</button></span>`,
      empty: { icon: 'users', title: 'No candidates yet', text: 'Register your first candidate to get started.', cta: `<button class="btn btn-primary" data-act="cand.add">${I('plus', 16)} Add candidate</button>` }
    });
  }

  /* ---------- Profile ---------- */
  const kv = rows => `<dl class="kv">${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1] == null || r[1] === '' ? '<span class="muted">—</span>' : r[1]}</dd>`).join('')}</dl>`;
  const mini = (cols, rows, emptyMsg) => rows.length ? `<div class="tbl-wrap"><table class="tbl cards"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td data-label="${cols[i]}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : RF.empty('inbox', emptyMsg);
  RF.kvHTML = kv; RF.miniTable = mini;

  function timeline(c) {
    const ev = [{ ts: RF.parseDate(c.regDate).toISOString(), text: 'Candidate registered', ic: 'user-plus' }];
    Store.all('activities').filter(a => a.candidateId === c.id).forEach(a => ev.push({ ts: a.ts, text: `${RF.name.staff(a.userId)} ${a.text}`, ic: 'activity' }));
    Store.all('applications').filter(a => a.candidateId === c.id).forEach(a => a.history.forEach(h => ev.push({ ts: h.ts, text: `${RF.name.vac(a.vacancyId)}: ${h.text}`, ic: 'kanban' })));
    Store.all('interviews').filter(i => i.candidateId === c.id).forEach(i => ev.push({ ts: RF.parseDate(i.date).toISOString(), text: `Interview ${i.status.toLowerCase()} with ${RF.name.emp(i.employerId)}${i.status === 'Completed' ? ' — ' + i.result : ''}`, ic: 'calendar' }));
    Store.all('payments').filter(p => p.candidateId === c.id).forEach(p => ev.push({ ts: RF.parseDate(p.date).toISOString(), text: `${p.type} ${p.status.toLowerCase()} — ${RF.money(p.amount)}`, ic: 'card' }));
    return ev.sort((a, b) => b.ts.localeCompare(a.ts));
  }

  const TABS = {
    overview(c) {
      const left = c.passExpiry ? RF.daysFromNow(c.passExpiry) : null;
      const pv = left == null ? '' : left < 0 ? RF.badge('Expired', 'danger') : left < 210 ? RF.badge(`Expires in ${left} days`, 'warning') : RF.badge('Valid', 'success');
      return `<div class="grid g-3">
        ${RF.card('Personal details', kv([['Full name', esc(c.name)], ['Date of birth', RF.fmtDate(c.dob)], ['Gender', c.gender], ['NIC', c.nic], ['Phone', c.phone], ['Email', esc(c.email)], ['Address', esc(c.address)]]))}
        ${RF.card('Passport details', kv([['Passport no.', c.passportNo], ['Issue date', RF.fmtDate(c.passIssue)], ['Expiry date', RF.fmtDate(c.passExpiry)], ['Validity', pv]]) +
          (left != null && left < 210 && left >= 0 ? `<div class="callout warn mt">${I('alert', 17)}<span>Most destinations require at least 6 months passport validity. Consider renewal.</span></div>` : ''))}
        ${RF.card('Skills & experience', kv([['Education', esc(c.education)], ['Experience', esc(c.experience)], ['Skills', (c.skills || []).map(s => `<span class="chip">${esc(s)}</span>`).join('')], ['Languages', (c.languages || []).map(s => `<span class="chip">${esc(s)}</span>`).join('')], ['Preferred country', RF.flag(c.country) + esc(c.country)], ['Job category', esc(c.category)], ['Expected salary', c.expectedSalary ? `USD ${RF.num(c.expectedSalary)} / month` : ''], ['Source', esc(c.source)]]))}</div>`;
    },
    documents(c) {
      const docs = Store.all('documents').filter(d => d.candidateId === c.id);
      return RF.card('Documents', mini(['Document', 'Uploaded', 'Expiry', 'Status', ''], docs.map(d => [`<b class="strong">${esc(d.type)}</b><div class="muted" style="font-size:12px">${esc(d.fileName)}</div>`, RF.fmtDate(d.uploadDate), RF.fmtDate(d.expiryDate), RF.badge(d.status), `<button class="btn btn-sm" data-act="doc.view" data-id="${d.id}">${I('eye', 15)} Preview</button>`]), 'No documents uploaded for this candidate yet.'),
        { flush: true, action: `<button class="btn btn-sm btn-primary" data-act="doc.add" data-cand="${c.id}">${I('upload', 15)} Add document</button>` });
    },
    applications(c) {
      const apps = Store.all('applications').filter(a => a.candidateId === c.id);
      return RF.card('Job applications', mini(['Application', 'Vacancy', 'Employer', 'Stage', 'Officer', ''], apps.map(a => { const v = RF.q.vac(a.vacancyId); return [a.id, `<a href="#/vacancies/${v.id}">${esc(v.title)}</a><div class="muted" style="font-size:12px">${esc(v.country)}</div>`, esc(RF.name.emp(v.employerId)), RF.badge(a.stage), esc(RF.name.staff(a.officerId)), `<button class="btn btn-sm" data-act="app.view" data-id="${a.id}">Open</button>`]; }), 'No applications yet — create one to start the process.'),
        { flush: true, action: `<button class="btn btn-sm btn-primary" data-act="app.add" data-cand="${c.id}">${I('plus', 15)} New application</button>` });
    },
    interviews(c) {
      const ints = Store.all('interviews').filter(i => i.candidateId === c.id);
      return RF.card('Interview history', mini(['Date', 'Employer', 'Position', 'Mode', 'Result', 'Feedback'], ints.map(i => [`${RF.fmtDate(i.date)}<div class="muted" style="font-size:12px">${i.time}</div>`, esc(RF.name.emp(i.employerId)), esc(RF.name.vac(i.vacancyId)), i.mode, RF.badge(i.status === 'Scheduled' ? 'Scheduled' : i.result), esc(i.feedback) || '<span class="muted">—</span>']), 'No interviews yet.'), { flush: true });
    },
    medical(c) {
      const m = Store.all('medicals').filter(x => x.candidateId === c.id);
      return RF.card('Medical status', mini(['Provider', 'Appointment', 'Status', 'Report'], m.map(x => [esc(x.provider), RF.fmtDate(x.date), RF.badge(x.status), RF.badge(x.report)]), 'No medical examination recorded yet. It starts after the candidate is selected.'), { flush: true });
    },
    visa(c) {
      const v = Store.all('visas').filter(x => x.candidateId === c.id);
      return RF.card('Visa status', mini(['Country', 'Type', 'Reference', 'Submitted', 'Approved', 'Status'], v.map(x => [RF.flag(x.country) + esc(x.country), x.type, x.ref, RF.fmtDate(x.submitted), RF.fmtDate(x.approved), RF.badge(x.status)]), 'No visa application yet.'), { flush: true });
    },
    deployment(c) {
      const d = Store.all('deployments').filter(x => x.candidateId === c.id);
      return RF.card('Deployment history', mini(['Employer', 'Country', 'Position', 'Travel date', 'Flight', 'Status'], d.map(x => [esc(RF.name.emp(x.employerId)), RF.flag(x.country) + esc(x.country), esc(x.position), RF.fmtDate(x.travelDate), x.flight, RF.badge(x.status)]), 'This candidate has not been deployed yet.'), { flush: true });
    },
    notes(c) {
      const notes = Store.all('notes').filter(n => n.candidateId === c.id).sort((a, b) => b.ts.localeCompare(a.ts));
      return RF.card('Internal notes', `<form id="note-form" class="stack" style="gap:10px;margin-bottom:18px"><textarea class="textarea" name="text" placeholder="Add an internal note — visible to staff only…" required></textarea><div><button class="btn btn-primary btn-sm" type="submit">${I('plus', 15)} Add note</button></div></form>
        ${c.notes ? `<div class="note">${esc(c.notes)}<div class="nm">Initial registration note</div></div>` : ''}
        ${notes.map(n => `<div class="note">${esc(n.text)}<div class="nm">${esc(RF.name.staff(n.userId))} · ${RF.relTime(n.ts)}</div></div>`).join('') || (c.notes ? '' : '<p class="muted">No notes yet.</p>')}`);
    },
    timeline(c) {
      return RF.card('Activity timeline', `<ul class="timeline">${timeline(c).map(e => `<li><span class="tdot">${I(e.ic, 11)}</span><div class="tt">${esc(e.text)}</div><div class="tm">${RF.fmtDate(new Date(e.ts))} · ${RF.relTime(e.ts)}</div></li>`).join('')}</ul>`);
    }
  };

  function renderProfile(el, args) {
    const c = RF.q.cand(args[0]);
    if (!c) { el.innerHTML = RF.empty('user', 'Candidate not found', 'The candidate may have been deleted.', '<a class="btn btn-primary" href="#/candidates">Back to candidates</a>'); return; }
    RF.setCrumb(c.name);
    const apps = Store.all('applications').filter(a => a.candidateId === c.id);
    const latest = apps.slice().sort((a, b) => RF.STAGES.indexOf(b.stage) - RF.STAGES.indexOf(a.stage))[0];
    const si = latest ? RF.STAGES.indexOf(latest.stage) : -1;
    const counts = { documents: Store.all('documents').filter(d => d.candidateId === c.id).length, applications: apps.length, interviews: Store.all('interviews').filter(i => i.candidateId === c.id).length, notes: Store.all('notes').filter(n => n.candidateId === c.id).length };
    const tabs = [['overview', 'Overview'], ['documents', 'Documents'], ['applications', 'Applications'], ['interviews', 'Interviews'], ['medical', 'Medical'], ['visa', 'Visa'], ['deployment', 'Deployment'], ['notes', 'Notes'], ['timeline', 'Timeline']].map(t => ({ key: t[0], label: t[1], count: counts[t[0]] }));
    let active = (RF.query().tab && TABS[RF.query().tab]) ? RF.query().tab : 'overview';
    el.innerHTML = `
      <div class="card profile-head">${RF.avatar(c.name, 76)}
        <div class="info"><h2>${esc(c.name)} ${RF.badge(c.status)}</h2>
          <div class="profile-meta"><span>${I('tag', 15)}${c.id}</span><span>${I('phone', 15)}${esc(c.phone)}</span><span>${I('mail', 15)}${esc(c.email || '—')}</span><span>${I('globe', 15)}${esc(c.country)} · ${esc(c.category)}</span><span>${I('user', 15)}Officer: ${esc(RF.name.staff(c.officerId))}</span></div>
          <div class="stepper" title="${latest ? esc(latest.stage) : 'No application'}">${RF.STAGES.map((s, i) => `<i class="${i <= si ? 'on' : ''}"></i>`).join('')}</div>
          <div class="stepper-lb">${latest ? `Pipeline stage: <b class="strong">${esc(latest.stage)}</b> (${si + 1}/10) — ${esc(RF.name.vac(latest.vacancyId))}` : 'Not in the recruitment pipeline yet'}</div></div>
        <div class="page-actions"><button class="btn" data-act="cand.edit" data-id="${c.id}">${I('edit', 16)} Edit</button><button class="btn btn-primary" data-act="app.add" data-cand="${c.id}">${I('plus', 16)} New application</button>
          ${RF.dropdown(I('more', 18), `<button class="dd-item" data-act="cand.archive" data-id="${c.id}">${I('archive', 17)} ${c.status === 'Archived' ? 'Restore' : 'Archive'} candidate</button><button class="dd-item danger" data-act="cand.delete" data-id="${c.id}">${I('trash', 17)} Delete permanently</button>`, { btnCls: 'btn' })}</div></div>
      <div id="ptabs">${RF.tabsHTML(tabs, active)}</div><div id="pbody"></div>`;
    const paint = () => {
      $('#pbody').innerHTML = TABS[active](RF.q.cand(c.id));
      const f = $('#note-form');
      if (f) f.addEventListener('submit', e => { e.preventDefault(); const t = f.text.value.trim(); if (!t) return; Store.add('notes', { candidateId: c.id, text: t, userId: 'S-02', ts: new Date().toISOString() }); RF.toast('Note added'); paint(); });
    };
    RF.bindTabs($('#ptabs'), k => { active = k; paint(); });
    paint();
  }

  RF.page('candidates', { title: 'Candidates', render: (el, args) => args.length ? renderProfile(el, args) : renderList(el) });
})();
