/* ==========================================================
   vacancies.js — vacancies, candidate matching, job categories
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;

  /* ---------- Vacancy form ---------- */
  function openVac(id, presetEmp) {
    const ex = id ? RF.q.vac(id) : null;
    const emps = Store.all('employers').filter(e => e.status !== 'Inactive');
    RF.openForm({
      title: ex ? `Edit vacancy — ${ex.title}` : 'Add job vacancy', size: 'lg', submitText: ex ? 'Save changes' : 'Publish vacancy',
      values: ex || { status: 'Open', employerId: presetEmp || '', positions: 5, experience: '1 year' },
      sections: [
        { title: 'Job details', fields: [
          { name: 'title', label: 'Job title', required: true, span: 2 },
          { name: 'employerId', label: 'Employer', type: 'select', required: true, options: emps.map(e => ({ value: e.id, label: `${e.name} (${e.country})` })) },
          { name: 'category', label: 'Category', type: 'select', required: true, options: Store.all('categories').map(c => c.name) },
          { name: 'salary', label: 'Monthly salary', type: 'number', required: true, min: 1, hint: 'In the destination country’s currency (auto-detected from employer)' },
          { name: 'positions', label: 'Available positions', type: 'number', required: true, min: 1 }] },
        { title: 'Requirements', fields: [
          { name: 'experience', label: 'Required experience', placeholder: 'e.g. 2 years' },
          { name: 'qualifications', label: 'Qualifications', placeholder: 'e.g. NVQ Level 3' },
          { name: 'skills', label: 'Skills', type: 'tags', span: 2, hint: 'Separate skills with commas' },
          { name: 'languages', label: 'Language requirements', span: 2, placeholder: 'e.g. English, Arabic (Basic)' }] },
        { title: 'Publishing', fields: [
          { name: 'deadline', label: 'Application deadline', type: 'date', required: true, validate: v => !ex && v < RF.today() ? 'Deadline cannot be in the past' : '' },
          { name: 'status', label: 'Status', type: 'select', options: ['Open', 'On Hold', 'Closed', 'Draft'], required: true }] }
      ],
      onSubmit: v => {
        const emp = RF.q.emp(v.employerId); v.country = emp.country; v.currency = RF.currency(emp.country);
        if (ex) Store.update('vacancies', ex.id, v); else Store.add('vacancies', Object.assign(v, { posted: RF.today() }));
        RF.log(`${ex ? 'updated' : 'created'} vacancy “${v.title}”`, '', 'vac'); RF.toast(ex ? 'Vacancy updated' : 'Vacancy published'); RF.renderSidebar(); RF.refresh();
      }
    });
  }
  RF.act('vac.add', d => openVac(null, d.emp)); RF.act('vac.edit', d => openVac(d.id));
  RF.act('vac.delete', async d => {
    const v = RF.q.vac(d.id);
    if (Store.all('applications').some(a => a.vacancyId === v.id)) { RF.toast('This vacancy has applications. Close it instead of deleting.', 'error'); return; }
    if (await RF.confirm({ title: 'Delete vacancy?', message: `<b>${esc(v.title)}</b> will be permanently removed.`, confirmText: 'Delete' })) { Store.remove('vacancies', v.id); RF.toast('Vacancy deleted'); location.hash.split('/').length > 2 ? (location.hash = '#/vacancies') : RF.refresh(); }
  });
  RF.act('vac.status', d => { Store.update('vacancies', d.id, { status: d.status }); RF.toast(`Vacancy marked ${d.status}`); RF.refresh(); });

  /* ---------- Vacancy list ---------- */
  function renderList(el) {
    const vs = Store.all('vacancies');
    el.innerHTML = RF.pageHeader('Job Vacancies', 'Demand from employers — publish, track and match candidates.', `<a class="btn" href="#/matching">${I('target', 17)} Job matching</a><button class="btn btn-primary" data-act="vac.add">${I('plus', 17)} Add vacancy</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Total vacancies', value: vs.length, icon: 'briefcase', tone: 'blue' })}${RF.kpi({ label: 'Open', value: vs.filter(v => v.status === 'Open').length, icon: 'check-circle', tone: 'green' })}
      ${RF.kpi({ label: 'Open positions', value: RF.num(RF.sum(vs.filter(v => v.status === 'Open'), v => v.positions)), icon: 'users', tone: 'violet' })}${RF.kpi({ label: 'Closing within 10 days', value: vs.filter(v => v.status === 'Open' && RF.daysFromNow(v.deadline) <= 10 && RF.daysFromNow(v.deadline) >= 0).length, icon: 'clock', tone: 'amber' })}</div><div id="vac-table"></div>`;
    RF.table({
      id: 'vac', el: $('#vac-table'), pageSize: 10, search: v => [v.id, v.title, RF.name.emp(v.employerId), v.country, v.category].join(' '), exportName: 'vacancies', rows: () => Store.all('vacancies'),
      filters: [{ key: 'country', label: 'Country', options: RF.COUNTRIES.map(c => c.name), test: (r, v) => r.country === v }, { key: 'cat', label: 'Category', options: Store.all('categories').map(c => c.name), test: (r, v) => r.category === v }, { key: 'status', label: 'Status', options: ['Open', 'On Hold', 'Closed', 'Draft'], test: (r, v) => r.status === v }],
      columns: [
        { key: 'title', label: 'Vacancy', sort: r => r.title, render: r => `<a class="strong" href="#/vacancies/${r.id}">${esc(r.title)}</a><div class="muted" style="font-size:12px">${r.id} · ${esc(r.category)}</div>`, csv: r => r.title },
        { key: 'emp', label: 'Employer', render: r => esc(RF.name.emp(r.employerId)), csv: r => RF.name.emp(r.employerId) },
        { key: 'country', label: 'Country', sort: r => r.country, render: r => RF.flag(r.country) + esc(r.country) },
        { key: 'salary', label: 'Salary', sort: r => r.salary, render: r => RF.money(r.salary, r.currency), csv: r => r.currency + ' ' + r.salary, cls: 'nowrap' },
        { key: 'positions', label: 'Positions', sort: r => r.positions },
        { key: 'deadline', label: 'Deadline', sort: r => r.deadline, render: r => { const n = RF.daysFromNow(r.deadline); return `${RF.fmtDate(r.deadline)}${r.status === 'Open' && n >= 0 && n <= 10 ? `<div style="font-size:12px;color:var(--warning-text)">${n === 0 ? 'Today' : n + ' days left'}</div>` : ''}`; }, cls: 'nowrap' },
        { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }
      ],
      actions: r => `<span class="act-group"><a class="act-btn" href="#/matching?vacancy=${r.id}" title="Match candidates" aria-label="Match candidates">${I('target', 17)}</a><a class="act-btn" href="#/vacancies/${r.id}" title="View" aria-label="View">${I('eye', 17)}</a><button class="act-btn" data-act="vac.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="vac.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button></span>`,
      empty: { icon: 'briefcase', title: 'No vacancies yet', text: 'Publish a vacancy to start matching candidates.', cta: `<button class="btn btn-primary" data-act="vac.add">${I('plus', 16)} Add vacancy</button>` }
    });
  }

  /* ---------- Vacancy details ---------- */
  function renderDetail(el, args) {
    const v = RF.q.vac(args[0]);
    if (!v) { el.innerHTML = RF.empty('briefcase', 'Vacancy not found', '', '<a class="btn btn-primary" href="#/vacancies">Back to vacancies</a>'); return; }
    RF.setCrumb(v.title);
    const e = RF.q.emp(v.employerId), apps = Store.all('applications').filter(a => a.vacancyId === v.id);
    const filled = apps.filter(a => RF.STAGES.indexOf(a.stage) >= 5).length, left = RF.daysFromNow(v.deadline);
    el.innerHTML = `<div class="card profile-head"><span class="kpi-ico tone-info" style="width:64px;height:64px;border-radius:16px">${I('briefcase', 30)}</span>
      <div class="info"><h2>${esc(v.title)} ${RF.badge(v.status)}</h2><div class="profile-meta"><span>${I('tag', 15)}${v.id}</span><span>${I('building', 15)}<a href="#/employers/${e.id}">${esc(e.name)}</a></span><span>${I('globe', 15)}${esc(v.country)}</span><span>${I('dollar', 15)}${RF.money(v.salary, v.currency)} / month</span><span>${I('clock', 15)}Deadline ${RF.fmtDate(v.deadline)}${v.status === 'Open' ? (left < 0 ? ' (passed)' : ` (${left} days left)`) : ''}</span></div>
        <div class="stepper-lb" style="margin-top:14px">${filled} of ${v.positions} positions progressing to “Selected” or beyond</div><div class="progress-bar" style="margin-top:6px;max-width:420px"><i style="width:${Math.min(100, filled / v.positions * 100)}%"></i></div></div>
      <div class="page-actions"><a class="btn btn-primary" href="#/matching?vacancy=${v.id}">${I('target', 16)} Match candidates</a><button class="btn" data-act="vac.edit" data-id="${v.id}">${I('edit', 16)} Edit</button>
        ${RF.dropdown(I('more', 18), (v.status !== 'Open' ? `<button class="dd-item" data-act="vac.status" data-id="${v.id}" data-status="Open">${I('check-circle', 17)} Mark as Open</button>` : '') + (v.status !== 'On Hold' ? `<button class="dd-item" data-act="vac.status" data-id="${v.id}" data-status="On Hold">${I('clock', 17)} Put on hold</button>` : '') + (v.status !== 'Closed' ? `<button class="dd-item" data-act="vac.status" data-id="${v.id}" data-status="Closed">${I('x-circle', 17)} Close vacancy</button>` : '') + `<div class="dd-sep"></div><button class="dd-item danger" data-act="vac.delete" data-id="${v.id}">${I('trash', 17)} Delete</button>`)}</div></div>
      <div class="grid g-2">
        ${RF.card('Vacancy details', RF.kvHTML([['Employer', `<a href="#/employers/${e.id}">${esc(e.name)}</a>`], ['Country', RF.flag(v.country) + esc(v.country)], ['Category', esc(v.category)], ['Salary', RF.money(v.salary, v.currency) + ' / month'], ['Positions', v.positions], ['Posted', RF.fmtDate(v.posted)], ['Deadline', RF.fmtDate(v.deadline)]]))}
        ${RF.card('Requirements', RF.kvHTML([['Experience', esc(v.experience)], ['Qualifications', esc(v.qualifications)], ['Skills', (v.skills || []).map(s => `<span class="chip">${esc(s)}</span>`).join('')], ['Languages', esc(v.languages)]]))}
      </div>
      <div class="mt">${RF.card('Applications for this vacancy', RF.miniTable(['Candidate', 'Application', 'Stage', 'Officer', 'Applied'], apps.map(a => [RF.person(RF.name.cand(a.candidateId), a.candidateId, '#/candidates/' + a.candidateId), `<a href="#" data-act="app.view" data-id="${a.id}">${a.id}</a>`, RF.badge(a.stage), esc(RF.name.staff(a.officerId)), RF.fmtDate(a.appliedDate)]), 'No applications yet — use “Match candidates” to find suitable people.'), { flush: true })}</div>`;
  }

  /* ---------- Matching ---------- */
  const yrs = s => { const m = /(\d+(?:\.\d+)?)\s*(year|yr)/i.exec(s || ''); return m ? +m[1] : /month/i.test(s || '') ? .5 : 0; };
  RF.matchScore = (c, v) => {
    const cat = c.category === v.category ? 40 : 0, ctry = c.country === v.country ? 25 : 0;
    const have = (c.skills || []).map(s => s.toLowerCase()), need = (v.skills || []).map(s => s.toLowerCase());
    const hit = need.filter(n => have.some(h => h.includes(n) || n.includes(h))).length, skills = need.length ? Math.round(25 * hit / need.length) : 0;
    const need_y = yrs(v.experience), have_y = yrs(c.experience), exp = need_y === 0 ? 10 : have_y >= need_y ? 10 : have_y > 0 ? 5 : 0;
    return { total: cat + ctry + skills + exp, parts: { 'Category': cat, 'Country': ctry, 'Skills': skills, 'Experience': exp } };
  };
  function renderMatching(el) {
    const vs = Store.all('vacancies').filter(v => v.status === 'Open' || v.status === 'On Hold');
    const sel = RF.query().vacancy || (vs[0] || {}).id;
    el.innerHTML = RF.pageHeader('Job Matching', 'Rank registered candidates against a vacancy using category, destination, skills and experience.') +
      `<div class="card" style="margin-bottom:20px"><div class="card-body row wrap"><label class="strong" for="mv">Vacancy</label><select id="mv" class="select" style="max-width:520px">${vs.map(v => `<option value="${v.id}" ${v.id === sel ? 'selected' : ''}>${esc(v.title)} — ${esc(RF.name.emp(v.employerId))} (${esc(v.country)})</option>`).join('')}</select></div></div><div id="match-out"></div>`;
    const paint = () => {
      const v = RF.q.vac($('#mv').value), out = $('#match-out');
      if (!v) { out.innerHTML = RF.empty('target', 'No open vacancies', 'Publish a vacancy to see candidate matches.'); return; }
      const applied = Store.all('applications').filter(a => a.vacancyId === v.id).map(a => a.candidateId);
      const list = Store.all('candidates').filter(c => !['Archived', 'Deployed'].includes(c.status)).map(c => ({ c, s: RF.matchScore(c, v) })).filter(x => x.s.total > 20).sort((a, b) => b.s.total - a.s.total).slice(0, 12);
      out.innerHTML = RF.card(`Top matches for ${esc(v.title)}`, list.length ? RF.miniTable(['Match', 'Candidate', 'Profile', 'Score breakdown', ''], list.map(({ c, s }) => {
        const tone = s.total >= 75 ? 'success' : s.total >= 50 ? 'warning' : 'gray';
        return [`<span class="match-score tone-${tone}">${s.total}%</span>`, RF.person(c.name, c.id, '#/candidates/' + c.id), `${esc(c.category)} · ${esc(c.country)}<div class="muted" style="font-size:12px">${esc(c.experience)}</div>`,
          Object.keys(s.parts).map(k => `<span class="chip" ${s.parts[k] ? '' : 'style="opacity:.5"'}>${k} ${s.parts[k]}</span>`).join(''),
          applied.includes(c.id) ? RF.badge('Applied', 'success') : `<button class="btn btn-sm btn-primary" data-act="match.apply" data-cand="${c.id}" data-vac="${v.id}">Create application</button>`];
      }), '') : RF.empty('users', 'No suitable candidates', 'No registered candidates match this vacancy well. Register more candidates or relax the requirements.'), { flush: true, sub: `${v.country} · ${esc(v.experience)} experience · ${v.positions} positions` });
    };
    $('#mv').addEventListener('change', e => { history.replaceState(null, '', '#/matching?vacancy=' + e.target.value); paint(); });
    paint();
  }
  RF.act('match.apply', d => { RF.applications.create(d.cand, d.vac); RF.refresh(); });

  /* ---------- Categories ---------- */
  function openCat(id) {
    const ex = id ? Store.find('categories', id) : null;
    RF.openForm({ title: ex ? 'Edit category' : 'Add job category', size: 'sm', values: ex || {}, submitText: ex ? 'Save' : 'Add category',
      fields: [{ name: 'name', label: 'Category name', required: true, span: 2, validate: v => Store.all('categories').some(c => c.name.toLowerCase() === v.toLowerCase() && c.id !== id) ? 'This category already exists' : '' }, { name: 'desc', label: 'Description', type: 'textarea', span: 2 }],
      onSubmit: v => { if (ex) { Store.update('categories', id, v); Store.save('vacancies', Store.all('vacancies').map(x => x.category === ex.name ? Object.assign(x, { category: v.name }) : x)); Store.save('candidates', Store.all('candidates').map(x => x.category === ex.name ? Object.assign(x, { category: v.name }) : x)); } else Store.add('categories', v); RF.toast(ex ? 'Category updated' : 'Category added'); RF.refresh(); } });
  }
  RF.act('cat.add', () => openCat()); RF.act('cat.edit', d => openCat(d.id));
  RF.act('cat.delete', async d => {
    const c = Store.find('categories', d.id), used = Store.all('vacancies').filter(v => v.category === c.name).length + Store.all('candidates').filter(x => x.category === c.name).length;
    if (used) { RF.toast(`“${c.name}” is used by ${used} records and cannot be deleted.`, 'error'); return; }
    if (await RF.confirm({ title: 'Delete category?', message: `<b>${esc(c.name)}</b> will be removed.`, confirmText: 'Delete' })) { Store.remove('categories', c.id); RF.toast('Category deleted'); RF.refresh(); }
  });
  function renderCategories(el) {
    el.innerHTML = RF.pageHeader('Job Categories', 'Classify vacancies and candidate professions.', `<button class="btn btn-primary" data-act="cat.add">${I('plus', 17)} Add category</button>`) + '<div id="cat-table"></div>';
    RF.table({
      id: 'cat', el: $('#cat-table'), pageSize: 10, search: c => c.name + ' ' + c.desc, exportName: 'job-categories', rows: () => Store.all('categories'),
      columns: [
        { key: 'name', label: 'Category', sort: r => r.name, render: r => `<span class="strong">${esc(r.name)}</span><div class="muted" style="font-size:12px">${esc(r.desc)}</div>`, csv: r => r.name },
        { key: 'desc', label: 'Description', csv: r => r.desc, render: r => '<span class="muted">' + esc(r.desc) + '</span>', cls: 'tb-hide-sm' },
        { key: 'v', label: 'Vacancies', sort: r => Store.all('vacancies').filter(v => v.category === r.name).length, render: r => Store.all('vacancies').filter(v => v.category === r.name).length, csv: r => Store.all('vacancies').filter(v => v.category === r.name).length },
        { key: 'c', label: 'Candidates', sort: r => Store.all('candidates').filter(v => v.category === r.name).length, render: r => Store.all('candidates').filter(v => v.category === r.name).length, csv: r => Store.all('candidates').filter(v => v.category === r.name).length }
      ],
      actions: r => `<span class="act-group"><button class="act-btn" data-act="cat.edit" data-id="${r.id}" aria-label="Edit" title="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="cat.delete" data-id="${r.id}" aria-label="Delete" title="Delete">${I('trash', 17)}</button></span>`
    });
  }

  RF.page('vacancies', { title: 'Job Vacancies', render: (el, args) => args.length ? renderDetail(el, args) : renderList(el) });
  RF.page('matching', { title: 'Job Matching', render: renderMatching });
  RF.page('categories', { title: 'Job Categories', render: renderCategories });
})();
