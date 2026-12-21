/* ==========================================================
   applications.js — Kanban pipeline, list view, application details
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$, $$ = RF.$$;
  const A = (RF.applications = {});
  const recruiters = () => Store.all('staff').filter(s => ['manager', 'officer'].includes(s.role));

  /** Create an application (stage: Registered) */
  A.create = (candId, vacId, officerId) => {
    const c = RF.q.cand(candId), v = RF.q.vac(vacId);
    if (Store.all('applications').some(a => a.candidateId === candId && a.vacancyId === vacId)) { RF.toast('This candidate already applied for the vacancy.', 'error'); return null; }
    const off = officerId || c.officerId;
    const rec = Store.add('applications', { candidateId: candId, vacancyId: vacId, stage: 'Registered', officerId: off, appliedDate: RF.today(), history: [{ ts: new Date().toISOString(), text: 'Application created', by: 'S-02' }] });
    if (c.status === 'Registered') Store.update('candidates', c.id, { status: 'Active' });
    RF.log(`created application ${rec.id} for ${c.name} — ${v.title}`, c.id, 'move'); RF.toast(`Application ${rec.id} created`); RF.renderSidebar();
    return rec;
  };

  /** Move application to a stage and keep downstream records in sync */
  A.move = (id, stage, silent) => {
    const a = RF.q.app(id); if (!a || a.stage === stage) return;
    const idx = RF.STAGES.indexOf(stage), c = RF.q.cand(a.candidateId), v = RF.q.vac(a.vacancyId);
    Store.update('applications', id, x => ({ stage, history: [{ ts: new Date().toISOString(), text: `Moved from “${x.stage}” to “${stage}”`, by: 'S-02' }].concat(x.history) }));
    if (c.status !== 'Archived' && c.status !== 'On Hold') Store.update('candidates', c.id, { status: idx === 9 ? 'Deployed' : idx >= 5 ? 'Selected' : idx >= 1 ? 'Active' : 'Registered' });
    if (stage === 'Medical' && !Store.all('medicals').some(m => m.applicationId === id)) Store.add('medicals', { candidateId: c.id, applicationId: id, provider: 'Lanka Hospitals Diagnostics, Colombo', date: RF.dateOffset(5), status: 'Scheduled', report: 'Pending' });
    if (stage === 'Visa Processing' && !Store.all('visas').some(m => m.applicationId === id)) Store.add('visas', { candidateId: c.id, applicationId: id, country: v.country, type: (RF.countryInfo(v.country) || [])[0], ref: 'VR-' + v.country.slice(0, 2).toUpperCase() + '-' + (260000 + Math.floor(Math.random() * 9000)), submitted: RF.today(), approved: '', expiry: '', status: 'Submitted' });
    if (stage === 'Ready for Deployment' && !Store.all('deployments').some(m => m.applicationId === id)) Store.add('deployments', { candidateId: c.id, applicationId: id, employerId: v.employerId, country: v.country, position: v.title, travelDate: RF.dateOffset(21), flight: 'TBA', status: 'Ticket Pending' });
    if (stage === 'Completed') Store.save('deployments', Store.all('deployments').map(d => d.applicationId === id && ['Ticket Pending', 'Ticketed'].includes(d.status) ? Object.assign(d, { status: 'Departed' }) : d));
    RF.log(`moved ${c.name} to “${stage}”`, c.id, 'move');
    if (!silent) RF.toast(`${c.name} → ${stage}`);
    RF.renderSidebar();
  };

  A.openCreate = candId => {
    RF.openForm({
      title: 'New job application', subtitle: 'Link a candidate to a vacancy and start the recruitment workflow.', size: 'sm', submitText: 'Create application',
      values: { candidateId: candId || '', officerId: '' },
      fields: [
        { name: 'candidateId', label: 'Candidate', type: 'select', required: true, options: Store.all('candidates').filter(c => c.status !== 'Archived').map(c => ({ value: c.id, label: `${c.name} (${c.id})` })), span: 2 },
        { name: 'vacancyId', label: 'Vacancy', type: 'select', required: true, span: 2, options: Store.all('vacancies').filter(v => v.status === 'Open').map(v => ({ value: v.id, label: `${v.title} — ${RF.name.emp(v.employerId)} (${v.country})` })) },
        { name: 'officerId', label: 'Recruitment officer', type: 'select', span: 2, empty: 'Use candidate’s assigned officer', options: recruiters().map(s => ({ value: s.id, label: s.name })) }],
      onSubmit: v => { const r = A.create(v.candidateId, v.vacancyId, v.officerId); if (!r) return false; RF.refresh(); }
    });
  };
  RF.act('app.add', d => A.openCreate(d.cand));

  /* ---------- Details modal ---------- */
  A.openDetail = (id, onChange) => {
    const a = RF.q.app(id); if (!a) return;
    const c = RF.q.cand(a.candidateId), v = RF.q.vac(a.vacancyId), e = RF.q.emp(v.employerId), si = RF.STAGES.indexOf(a.stage);
    RF.modal({
      title: `Application ${a.id}`, subtitle: `${c.name} → ${v.title}`, size: 'lg',
      body: `<div class="stepper" style="margin:0 0 6px">${RF.STAGES.map((s, i) => `<i class="${i <= si ? 'on' : ''}" title="${esc(s)}"></i>`).join('')}</div><div class="stepper-lb" style="margin-bottom:18px">Stage ${si + 1} of ${RF.STAGES.length}: <b class="strong">${esc(a.stage)}</b></div>
        <div class="grid g-2" style="gap:24px">
          <div>${RF.kvHTML([['Candidate', RF.person(c.name, c.id + ' · ' + c.phone, '#/candidates/' + c.id)], ['Vacancy', `<a href="#/vacancies/${v.id}">${esc(v.title)}</a>`], ['Employer', `<a href="#/employers/${e.id}">${esc(e.name)}</a>`], ['Destination', RF.flag(v.country) + esc(v.country)], ['Salary offered', RF.money(v.salary, v.currency)], ['Applied on', RF.fmtDate(a.appliedDate)]])}
            <div class="form-grid mt" style="gap:12px"><div class="field span-2"><label for="ap-stage">Update status</label><select class="select" id="ap-stage">${RF.STAGES.map(s => `<option ${s === a.stage ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
            <div class="field span-2"><label for="ap-off">Recruitment officer</label><select class="select" id="ap-off">${recruiters().map(s => `<option value="${s.id}" ${s.id === a.officerId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div></div></div>
          <div><h4 style="margin-bottom:12px">Activity history</h4><ul class="timeline" style="max-height:340px;overflow:auto">${a.history.map(h => `<li><span class="tdot">${I('clock', 11)}</span><div class="tt">${esc(h.text)}</div><div class="tm">${esc(RF.name.staff(h.by))} · ${RF.fmtDateTime(h.ts)}</div></li>`).join('')}</ul></div></div>`,
      footer: `<button class="btn btn-ghost" style="margin-right:auto;color:var(--danger-text)" data-del>${I('trash', 16)} Withdraw application</button><button class="btn" data-close>Close</button><button class="btn btn-primary" data-save>Save changes</button>`,
      onMount: (el, api) => {
        $('[data-save]', el).addEventListener('click', () => {
          const st = $('#ap-stage', el).value, off = $('#ap-off', el).value; let changed = false;
          if (off !== a.officerId) { Store.update('applications', a.id, x => ({ officerId: off, history: [{ ts: new Date().toISOString(), text: `Assigned to ${RF.name.staff(off)}`, by: 'S-02' }].concat(x.history) })); changed = true; }
          if (st !== a.stage) { A.move(a.id, st); changed = true; }
          if (changed) { if (st === a.stage) RF.toast('Officer reassigned'); api.close(); onChange ? onChange() : RF.refresh(); } else RF.toast('No changes to save', 'info');
        });
        $('[data-del]', el).addEventListener('click', async () => {
          if (await RF.confirm({ title: 'Withdraw application?', message: `Application <b>${a.id}</b> for ${esc(c.name)} will be removed from the pipeline.`, confirmText: 'Withdraw' })) {
            Store.remove('applications', a.id); RF.log(`withdrew application ${a.id} (${c.name})`, c.id); RF.toast('Application withdrawn'); api.close(); onChange ? onChange() : RF.refresh();
          }
        });
      }
    });
  };
  RF.act('app.view', (d, el, e) => { if (e) e.preventDefault(); A.openDetail(d.id); });
  RF.act('app.next', (d, el, e) => { e.stopPropagation(); const a = RF.q.app(d.id), i = RF.STAGES.indexOf(a.stage); if (i < RF.STAGES.length - 1) { A.move(a.id, RF.STAGES[i + 1]); RF.actions['app.repaint'](); } });

  /* ---------- Page ---------- */
  const state = { view: 'board', q: '', officer: '', country: '' };
  function filteredApps() {
    const q = state.q.toLowerCase();
    return Store.all('applications').filter(a => {
      const c = RF.q.cand(a.candidateId), v = RF.q.vac(a.vacancyId); if (!c || !v) return false;
      if (state.officer && a.officerId !== state.officer) return false;
      if (state.country && v.country !== state.country) return false;
      return !q || [a.id, c.name, c.id, v.title, RF.name.emp(v.employerId)].join(' ').toLowerCase().includes(q);
    });
  }
  function boardHTML() {
    const apps = filteredApps();
    return `<div class="kanban">${RF.STAGES.map((s, i) => {
      const cards = apps.filter(a => a.stage === s);
      return `<div class="kcol" data-stage="${esc(s)}"><div class="kcol-head"><span class="sw" style="background:${RF.STAGE_COLORS[i]}"></span>${esc(s)}<span class="n">${cards.length}</span></div>
        <div class="kcol-body">${cards.map(a => { const c = RF.q.cand(a.candidateId), v = RF.q.vac(a.vacancyId);
          return `<div class="kcard" draggable="true" data-id="${a.id}" data-act="app.view" tabindex="0"><div class="kt">${esc(c.name)}</div><div class="ks">${esc(v.title)} · ${esc(RF.name.emp(v.employerId).split(' ').slice(0, 2).join(' '))}</div>
            <div class="kf"><span>${RF.flag(v.country)}${esc(v.country)}</span><span class="row" style="gap:6px">${RF.avatar(RF.name.staff(a.officerId), 22)}${i < 9 ? `<button class="act-btn" style="width:26px;height:26px" data-act="app.next" data-id="${a.id}" title="Move to ${esc(RF.STAGES[i + 1])}" aria-label="Move to next stage">${I('right', 15)}</button>` : ''}</span></div></div>`; }).join('') || '<div class="kempty">Drop applications here</div>'}</div></div>`;
    }).join('')}</div>`;
  }
  function listHTML() { return '<div id="app-list"></div>'; }

  function render(el) {
    const apps = Store.all('applications');
    el.innerHTML = RF.pageHeader('Job Applications', `${apps.length} applications across ${RF.STAGES.length} workflow stages. Drag cards between columns to update their status.`,
      `<div class="seg" role="tablist"><button data-view="board" class="${state.view === 'board' ? 'active' : ''}">${I('kanban', 15)} Board</button><button data-view="list" class="${state.view === 'list' ? 'active' : ''}">${I('list', 15)} List</button></div><button class="btn btn-primary" data-act="app.add">${I('plus', 17)} New application</button>`) +
      `<div class="card" style="margin-bottom:16px"><div class="toolbar" style="border:0"><div class="search-box">${I('search', 16)}<input id="ap-q" class="input" type="search" placeholder="Search candidate, vacancy, employer…" value="${esc(state.q)}"></div>
        <select class="select" id="ap-fo"><option value="">Officer: All</option>${recruiters().map(s => `<option value="${s.id}" ${state.officer === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
        <select class="select" id="ap-fc"><option value="">Country: All</option>${RF.COUNTRIES.map(c => `<option ${state.country === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div></div><div id="app-body"></div>`;
    const paint = () => {
      const body = $('#app-body'), sl = $('.kanban', body) ? $('.kanban', body).scrollLeft : 0;
      if (state.view === 'board') {
        body.innerHTML = boardHTML(); const k = $('.kanban', body); if (k) k.scrollLeft = sl; bindDnD(body);
      } else {
        body.innerHTML = listHTML();
        RF.table({ id: 'applist', el: $('#app-list'), pageSize: 10, rows: filteredApps, exportName: 'applications',
          columns: [
            { key: 'id', label: 'Application', sort: r => r.id, render: r => `<a class="strong" href="#" data-act="app.view" data-id="${r.id}">${r.id}</a>` },
            { key: 'cand', label: 'Candidate', sort: r => RF.name.cand(r.candidateId), render: r => RF.person(RF.name.cand(r.candidateId), r.candidateId, '#/candidates/' + r.candidateId), csv: r => RF.name.cand(r.candidateId) },
            { key: 'vac', label: 'Vacancy', render: r => `${esc(RF.name.vac(r.vacancyId))}<div class="muted" style="font-size:12px">${esc(RF.name.emp(RF.q.vac(r.vacancyId).employerId))}</div>`, csv: r => RF.name.vac(r.vacancyId) },
            { key: 'country', label: 'Country', render: r => RF.flag(RF.q.vac(r.vacancyId).country) + esc(RF.q.vac(r.vacancyId).country), csv: r => RF.q.vac(r.vacancyId).country },
            { key: 'stage', label: 'Stage', sort: r => RF.STAGES.indexOf(r.stage), render: r => RF.badge(r.stage) },
            { key: 'officer', label: 'Officer', render: r => esc(RF.name.staff(r.officerId)), csv: r => RF.name.staff(r.officerId) },
            { key: 'appliedDate', label: 'Applied', sort: r => r.appliedDate, render: r => RF.fmtDate(r.appliedDate), cls: 'nowrap' }],
          actions: r => `<button class="btn btn-sm" data-act="app.view" data-id="${r.id}">Details</button>`,
          empty: { icon: 'kanban', title: 'No applications', text: 'Create an application to start the workflow.' } });
      }
    };
    function bindDnD(body) {
      let dragId = null;
      body.addEventListener('dragstart', e => { const c = e.target.closest('.kcard'); if (!c) return; dragId = c.dataset.id; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); });
      body.addEventListener('dragend', e => { const c = e.target.closest('.kcard'); if (c) c.classList.remove('dragging'); $$('.kcol.over', body).forEach(x => x.classList.remove('over')); });
      body.addEventListener('dragover', e => { const col = e.target.closest('.kcol'); if (col) { e.preventDefault(); $$('.kcol.over', body).forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
      body.addEventListener('drop', e => { const col = e.target.closest('.kcol'); if (!col || !dragId) return; e.preventDefault(); col.classList.remove('over'); A.move(dragId, col.dataset.stage); dragId = null; paint(); });
      body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('kcard')) A.openDetail(e.target.dataset.id, paint); });
    }
    RF.actions['app.repaint'] = paint;
    // open detail from board/list should repaint without losing board scroll
    RF.actions['app.view'] = (d, el2, e) => { if (e && e.target.closest('[data-act="app.next"]')) return; if (e) e.preventDefault(); A.openDetail(d.id, $('#app-body') ? paint : null); };
    $('#ap-q').addEventListener('input', RF.debounce(e => { state.q = e.target.value; paint(); }, 120));
    $('#ap-fo').addEventListener('change', e => { state.officer = e.target.value; paint(); });
    $('#ap-fc').addEventListener('change', e => { state.country = e.target.value; paint(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b) return; state.view = b.dataset.view; $$('[data-view]', el).forEach(x => x.classList.toggle('active', x === b)); paint(); });
    paint();
  }
  RF.page('applications', { title: 'Job Applications', render });
})();
