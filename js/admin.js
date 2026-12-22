/* ==========================================================
   admin.js — staff, roles & permissions, company settings
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$, $$ = RF.$$;
  const roleOpts = RF.ROLES.map(r => ({ value: r.id, label: r.name }));
  const ROLE_TONE = { owner: 'violet', admin: 'info', manager: 'success', officer: 'gray', docs: 'warning', finance: 'info', viewer: 'gray' };

  /* ================= Staff ================= */
  function openStaff(id) {
    const ex = id ? RF.q.staff(id) : null;
    RF.openForm({
      title: ex ? `Edit staff — ${ex.name}` : 'Invite staff member', subtitle: ex ? '' : 'They will receive an email invitation to set up their account (demo).', size: 'md', submitText: ex ? 'Save changes' : 'Send invitation',
      values: ex || { role: 'officer' },
      fields: [
        { name: 'name', label: 'Full name', required: true, span: 2 },
        { name: 'email', label: 'Work email', type: 'email', required: true, validate: v => Store.all('staff').some(s => s.email.toLowerCase() === v.toLowerCase() && (!ex || s.id !== ex.id)) ? 'A staff member with this email already exists' : '' },
        { name: 'phone', label: 'Phone', type: 'tel', format: 'lk-phone' },
        { name: 'role', label: 'Role', type: 'select', required: true, options: roleOpts, hint: ex && ex.role === 'owner' ? 'The owner role cannot be changed.' : '' }],
      onSubmit: v => {
        if (ex) { if (ex.role === 'owner') v.role = 'owner'; Store.update('staff', ex.id, v); RF.toast('Staff member updated'); }
        else {
          Store.add('staff', Object.assign(v, { status: 'Invited', joined: RF.today(), lastLogin: '' })); RF.log(`invited ${v.name} as ${RF.roleName(v.role)}`); RF.toast(`Invitation sent to ${v.email}`);
        }
        RF.renderSidebar(); RF.refresh();
      }
    });
  }
  RF.act('staff.add', () => openStaff()); RF.act('staff.edit', d => openStaff(d.id));
  RF.act('staff.toggle', async d => {
    const s = RF.q.staff(d.id);
    if (s.role === 'owner') { RF.toast('The agency owner account cannot be deactivated.', 'error'); return; }
    const to = s.status === 'Active' ? 'Inactive' : 'Active';
    if (to === 'Active' || await RF.confirm({ title: 'Deactivate account?', message: `${esc(s.name)} will no longer be able to sign in. Their records are kept.`, confirmText: 'Deactivate' })) { Store.update('staff', s.id, { status: to }); RF.toast(`Account ${to === 'Active' ? 'activated' : 'deactivated'}`); RF.refresh(); }
  });
  RF.act('staff.resend', d => RF.toast('Invitation re-sent (demo)', 'info'));
  RF.act('staff.delete', async d => {
    const s = RF.q.staff(d.id); if (s.role === 'owner') { RF.toast('The agency owner cannot be removed.', 'error'); return; }
    if (await RF.confirm({ title: 'Remove staff member?', message: `${esc(s.name)} will be removed. Candidates assigned to them will need a new officer.`, confirmText: 'Remove' })) { Store.remove('staff', s.id); RF.toast('Staff member removed'); RF.renderSidebar(); location.hash.split('/').length > 2 ? (location.hash = '#/staff') : RF.refresh(); }
  });

  function staffList(el) {
    const st = Store.all('staff');
    el.innerHTML = RF.pageHeader('Staff Management', `${st.length} staff members.`, `<button class="btn btn-primary" data-act="staff.add">${I('user-plus', 17)} Invite staff</button>`) + '<div id="staff-table"></div>';
    RF.table({ id: 'staff', el: $('#staff-table'), pageSize: 10, exportName: 'staff', rows: () => Store.all('staff'), search: s => [s.name, s.email, RF.roleName(s.role)].join(' '),
      filters: [{ key: 'role', label: 'Role', options: roleOpts, test: (r, v) => r.role === v }, { key: 'status', label: 'Status', options: ['Active', 'Invited', 'Inactive'], test: (r, v) => r.status === v }],
      columns: [{ key: 'name', label: 'Staff member', sort: r => r.name, render: r => RF.person(r.name, r.email, '#/staff/' + r.id), csv: r => r.name }, { key: 'role', label: 'Role', sort: r => r.role, render: r => RF.badge(RF.roleName(r.role), ROLE_TONE[r.role]), csv: r => RF.roleName(r.role) },
        { key: 'phone', label: 'Phone', cls: 'nowrap' },
        { key: 'lastLogin', label: 'Last active', sort: r => r.lastLogin || '', render: r => r.lastLogin ? RF.relTime(r.lastLogin) : '<span class="muted">Never</span>', csv: r => r.lastLogin }, { key: 'status', label: 'Account', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => `<span class="act-group"><a class="act-btn" href="#/staff/${r.id}" title="View profile" aria-label="View profile">${I('eye', 17)}</a><button class="act-btn" data-act="staff.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="staff.delete" data-id="${r.id}" title="Remove" aria-label="Remove">${I('trash', 17)}</button></span>` });
  }
  function staffProfile(el, args) {
    const s = RF.q.staff(args[0]);
    if (!s) { el.innerHTML = RF.empty('user', 'Staff member not found', '', '<a class="btn btn-primary" href="#/staff">Back to staff</a>'); return; }
    RF.setCrumb(s.name);
    const role = RF.ROLES.find(r => r.id === s.role), perms = Store.get('perms')[s.role] || {};
    const cands = Store.all('candidates').filter(c => c.officerId === s.id), apps = Store.all('applications').filter(a => a.officerId === s.id);
    const acts = Store.all('activities').filter(a => a.userId === s.id).sort((a, b) => b.ts.localeCompare(a.ts));
    const tabs = [{ key: 'overview', label: 'Overview' }, { key: 'work', label: 'Assigned work', count: cands.length }, { key: 'activity', label: 'Activity history', count: acts.length }];
    const body = {
      overview: () => `<div class="grid g-2">${RF.card('Profile', RF.kvHTML([['Full name', esc(s.name)], ['Email', esc(s.email)], ['Phone', esc(s.phone)], ['Role', RF.badge(role.name, ROLE_TONE[s.role])], ['Joined', RF.fmtDate(s.joined)], ['Last active', s.lastLogin ? RF.relTime(s.lastLogin) : 'Never'], ['Account status', RF.badge(s.status)]]))}
        ${RF.card('Permissions — ' + role.name, `<p class="muted" style="margin-bottom:14px">${esc(role.desc)}</p><div>${RF.PERM_MODULES.map(m => `<div class="row spread" style="padding:7px 0;border-bottom:1px solid var(--border)"><span>${m}</span><span class="perm-cell perm-${perms[m]}" style="cursor:default">${perms[m]}</span></div>`).join('')}</div>`)}</div>`,
      work: () => `<div class="kpi-grid k3">${RF.kpi({ label: 'Assigned candidates', value: cands.length, icon: 'users', tone: 'blue' })}${RF.kpi({ label: 'Active applications', value: apps.filter(a => a.stage !== 'Completed').length, icon: 'kanban', tone: 'violet' })}${RF.kpi({ label: 'Tasks open', value: Store.all('tasks').filter(t => t.assignedTo === s.id && t.status !== 'Done').length, icon: 'check-square', tone: 'amber' })}</div>
        ${RF.card('Assigned candidates', RF.miniTable(['Candidate', 'Country', 'Profession', 'Status'], cands.map(c => [RF.person(c.name, c.id, '#/candidates/' + c.id), esc(c.country), esc(c.category), RF.badge(c.status)]), 'No candidates are assigned to this staff member.'), { flush: true })}`,
      activity: () => RF.card('Activity history', acts.length ? `<ul class="timeline">${acts.map(a => `<li><span class="tdot">${I('activity', 11)}</span><div class="tt">${esc(s.name.split(' ')[0])} ${esc(a.text)}</div><div class="tm">${RF.fmtDateTime(a.ts)}</div></li>`).join('')}</ul>` : RF.empty('activity', 'No recorded activity', 'Actions performed by this staff member will appear here.'))
    };
    el.innerHTML = `<div class="card profile-head">${RF.avatar(s.name, 72)}<div class="info"><h2>${esc(s.name)} ${RF.badge(s.status)}</h2><div class="profile-meta"><span>${I('key', 15)}${esc(role.name)}</span><span>${I('mail', 15)}${esc(s.email)}</span><span>${I('phone', 15)}${esc(s.phone)}</span></div></div>
      <div class="page-actions"><button class="btn" data-act="staff.edit" data-id="${s.id}">${I('edit', 16)} Edit</button>${s.status === 'Invited' ? `<button class="btn" data-act="staff.resend" data-id="${s.id}">${I('send', 16)} Resend invite</button>` : `<button class="btn" data-act="staff.toggle" data-id="${s.id}">${I(s.status === 'Active' ? 'lock' : 'check-circle', 16)} ${s.status === 'Active' ? 'Deactivate' : 'Activate'}</button>`}</div></div>
      <div id="stabs">${RF.tabsHTML(tabs, 'overview')}</div><div id="sbody"></div>`;
    const paint = k => { $('#sbody').innerHTML = body[k](); }; RF.bindTabs($('#stabs'), paint); paint('overview');
  }
  RF.page('staff', { title: 'Staff Management', render: (el, a) => a.length ? staffProfile(el, a) : staffList(el) });

  /* ================= Roles & permissions ================= */
  const LEVELS = ['Full', 'Edit', 'View', 'None'];
  RF.act('perm.cycle', d => {
    if (d.role === 'owner') { RF.toast('Owner permissions are fixed.', 'info'); return; }
    const p = Store.get('perms'), cur = p[d.role][d.mod], next = LEVELS[(LEVELS.indexOf(cur) + 1) % 4];
    p[d.role][d.mod] = next; Store.set('perms', p); const b = $(`[data-role="${d.role}"][data-mod="${CSS.escape(d.mod)}"]`); b.className = `perm-cell perm-${next}`; b.textContent = next;
  });
  RF.act('perm.reset', async () => { if (await RF.confirm({ title: 'Reset permissions?', message: 'All role permissions return to the recommended defaults.', confirmText: 'Reset', tone: 'primary' })) { Store.set('perms', RF.seed()['@perms']); RF.toast('Permissions reset'); RF.refresh(); } });
  RF.page('roles', { title: 'Roles & Permissions', render(el) {
    const perms = Store.get('perms'), staff = Store.all('staff');
    el.innerHTML = RF.pageHeader('Roles & Permissions', 'Control what each role can see and do. Click a cell to change its access level.', `<button class="btn" data-act="perm.reset">${I('refresh', 16)} Reset to defaults</button>`) +
      `<div class="grid g-4" style="margin-bottom:20px">${RF.ROLES.slice(0, 4).map(r => `<div class="card kpi"><div class="kpi-top"><b class="strong">${r.name}</b>${RF.badge(staff.filter(s => s.role === r.id).length + ' users', ROLE_TONE[r.id])}</div><div class="muted" style="font-size:13px">${esc(r.desc)}</div></div>`).join('')}</div>
      ${RF.card('Permission matrix', `<div class="tbl-wrap"><table class="tbl" style="min-width:900px"><thead><tr><th>Module</th>${RF.ROLES.map(r => `<th style="text-align:center">${r.name}</th>`).join('')}</tr></thead><tbody>${RF.PERM_MODULES.map(m => `<tr><td class="strong">${m}</td>${RF.ROLES.map(r => `<td style="text-align:center"><button class="perm-cell perm-${perms[r.id][m]}" data-act="perm.cycle" data-role="${r.id}" data-mod="${m}" ${r.id === 'owner' ? 'style="cursor:not-allowed;opacity:.8"' : ''}>${perms[r.id][m]}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>`, { flush: true, sub: 'Full = create, edit, delete · Edit = create & edit · View = read-only · None = hidden' })}`;
  } });

  /* ================= Subscription plans ================= */
  const PLANS = [
    { id: 'starter', name: 'Starter', price: 2999, blurb: 'For small agencies getting organised.', features: ['Up to 5 staff users', '500 candidate profiles', 'Applications pipeline & interviews', 'Document tracking', 'Email support'] },
    { id: 'professional', name: 'Professional', price: 7999, popular: true, blurb: 'For growing agencies running many placements.', features: ['Up to 20 staff users', 'Unlimited candidate profiles', 'Job matching & reports with CSV export', 'Medical, visa & deployment tracking', 'Payments & printable receipts', 'Priority support'] },
    { id: 'custom', name: 'Custom', price: null, blurb: 'Tailored to your agency’s size and workflow.', features: ['Unlimited staff users', 'Custom roles & permissions', 'Data import & onboarding help', 'Dedicated account manager', 'Pricing agreed with you'] }
  ];
  const plansHTML = () => {
    const cur = Store.get('plan', 'professional');
    return `<section class="mt" aria-labelledby="plans-h"><div class="page-head" style="margin-bottom:16px"><div><h2 id="plans-h" style="font-size:20px">Subscription plans</h2><p>Monthly billing in LKR. Change or cancel any time.</p></div></div>
      <div class="plans p3">${PLANS.map(p => `<div class="card plan ${p.id === cur ? 'current' : ''}">${p.popular ? '<span class="ribbon">Most popular</span>' : ''}
        <div class="pn">${p.name}</div><div class="muted" style="font-size:13px;margin-top:2px">${p.blurb}</div>
        <div class="pp">${p.price ? 'Rs. ' + p.price.toLocaleString('en-US') + '/=' + ' <small>/ month</small>' : 'Custom <small>pricing</small>'}</div>
        <ul>${p.features.map(f => `<li>${I('check', 15)}<span>${f}</span></li>`).join('')}</ul>
        ${p.id === cur ? `<button class="btn btn-block" disabled>${I('check', 16)} Current plan</button>`
          : p.price ? `<button class="btn btn-primary btn-block" data-act="plan.choose" data-id="${p.id}">Choose ${p.name}</button>`
          : `<button class="btn btn-block" data-act="plan.custom">Contact us for a quote</button>`}</div>`).join('')}</div></section>`;
  };
  RF.act('plan.choose', async d => {
    const p = PLANS.find(x => x.id === d.id);
    if (await RF.confirm({ title: 'Switch to ' + p.name + '?', message: 'You will be billed Rs. ' + p.price.toLocaleString('en-US') + '/= per month from the next cycle.', confirmText: 'Switch plan' })) {
      Store.set('plan', p.id); RF.refresh(); RF.toast(p.name + ' plan selected');
    }
  });
  RF.act('plan.custom', () => RF.modal({ title: 'Request a custom plan', size: 'sm',
    footer: '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" data-act="plan.quote">Send request</button>',
    body: '<p class="muted" style="margin-bottom:14px">Tell us about your agency and we will prepare a quote.</p><div class="field"><label for="q-need">What do you need?</label><textarea class="textarea" id="q-need" placeholder="Number of staff, special modules, integrations…"></textarea></div>' }));
  RF.act('plan.quote', () => { RF.closeModals(); RF.toast('Request sent — we will contact you soon'); });

  /* ================= Agency settings ================= */
  RF.page('settings', { title: 'Company Settings', render(el) {
    const ag = Store.get('agency');
    const def = { sections: [
      { title: 'Company profile', fields: [{ name: 'name', label: 'Company name', required: true, span: 2 }, { name: 'licence', label: 'SLBFE licence no.', required: true }, { name: 'reg', label: 'Business registration no.' },
        { name: 'email', label: 'Contact email', type: 'email', required: true }, { name: 'phone', label: 'Phone', required: true }, { name: 'website', label: 'Website' }, { name: 'address', label: 'Address', type: 'textarea', span: 2, rows: 2 }] },
      { title: 'Preferences', fields: [{ name: 'currency', label: 'Default currency', type: 'select', options: ['LKR'], required: true, }, { name: 'timezone', label: 'Timezone', type: 'select', options: ['Asia/Colombo (UTC+5:30)'], required: true },
        { name: 'fiscalStart', label: 'Financial year starts', type: 'select', options: ['January', 'April'] }, { name: 'receiptPrefix', label: 'Receipt number prefix', required: true, validate: v => /^[A-Za-z0-9-]{2,12}$/.test(v) ? '' : 'Use 2–12 letters, numbers or hyphens' }] }] };
    el.innerHTML = RF.pageHeader('Company Settings', 'Your company profile and preferences.', '') +
      `<div class="grid g-21"><form class="card" id="set-form"><div class="card-body">${RF.formHTML(def, ag)}</div><div class="card-foot row" style="justify-content:flex-end"><button type="button" class="btn" id="set-cancel">Discard changes</button><button type="submit" class="btn btn-primary">Save settings</button></div></form>
      <div class="stack">${RF.card('Appearance', `<p class="muted" style="margin-bottom:12px">Switch between light and dark interface themes.</p><button class="btn" data-act="theme.toggle">${I('moon', 16)} Toggle dark mode</button>`)}
      ${RF.card('Demo data', `<p class="muted" style="margin-bottom:12px">All changes are saved in your browser only. Restore the original sample data at any time.</p><button class="btn btn-danger" data-act="demo.reset">${I('refresh', 16)} Reset demo data</button>`)}</div></div>`;
    el.insertAdjacentHTML('beforeend', plansHTML());
    RF.bindForm($('#set-form'), def, v => { Store.set('agency', Object.assign({}, ag, v)); RF.renderTopbar(); RF.toast('Settings saved'); });
    $('#set-cancel').addEventListener('click', () => RF.refresh());
  } });

})();
