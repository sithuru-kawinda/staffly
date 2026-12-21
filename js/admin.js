/* ==========================================================
   admin.js — staff, roles & permissions, branches, settings, subscription
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$, $$ = RF.$$;
  const roleOpts = RF.ROLES.map(r => ({ value: r.id, label: r.name }));
  const branchOpts = () => Store.all('branches').map(b => ({ value: b.id, label: b.name }));
  const ROLE_TONE = { owner: 'violet', admin: 'info', manager: 'success', officer: 'gray', docs: 'warning', finance: 'info', viewer: 'gray' };

  /* ================= Staff ================= */
  function openStaff(id) {
    const ex = id ? RF.q.staff(id) : null;
    RF.openForm({
      title: ex ? `Edit staff — ${ex.name}` : 'Invite staff member', subtitle: ex ? '' : 'They will receive an email invitation to set up their account (demo).', size: 'md', submitText: ex ? 'Save changes' : 'Send invitation',
      values: ex || { role: 'officer', branchId: 'B-01' },
      fields: [
        { name: 'name', label: 'Full name', required: true, span: 2 },
        { name: 'email', label: 'Work email', type: 'email', required: true, validate: v => Store.all('staff').some(s => s.email.toLowerCase() === v.toLowerCase() && (!ex || s.id !== ex.id)) ? 'A staff member with this email already exists' : '' },
        { name: 'phone', label: 'Phone', type: 'tel', format: 'lk-phone' },
        { name: 'role', label: 'Role', type: 'select', required: true, options: roleOpts, hint: ex && ex.role === 'owner' ? 'The owner role cannot be changed.' : '' },
        { name: 'branchId', label: 'Branch', type: 'select', required: true, options: branchOpts() }],
      onSubmit: v => {
        if (ex) { if (ex.role === 'owner') v.role = 'owner'; Store.update('staff', ex.id, v); RF.toast('Staff member updated'); }
        else {
          const sub = Store.get('subscription'), plan = Store.get('plans').find(p => p.id === sub.planId);
          if (plan.staff && Store.all('staff').length >= plan.staff) { RF.toast(`Your ${plan.name} plan allows ${plan.staff} staff. Upgrade to invite more.`, 'error'); return false; }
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
    const st = Store.all('staff'), sub = Store.get('subscription'), plan = Store.get('plans').find(p => p.id === sub.planId);
    el.innerHTML = RF.pageHeader('Staff Management', `${st.length} of ${plan.staff || '∞'} seats used on the ${plan.name} plan.`, `<button class="btn btn-primary" data-act="staff.add">${I('user-plus', 17)} Invite staff</button>`) + '<div id="staff-table"></div>';
    RF.table({ id: 'staff', el: $('#staff-table'), pageSize: 10, exportName: 'staff', rows: () => Store.all('staff'), search: s => [s.name, s.email, RF.roleName(s.role), RF.name.branch(s.branchId)].join(' '),
      filters: [{ key: 'role', label: 'Role', options: roleOpts, test: (r, v) => r.role === v }, { key: 'branch', label: 'Branch', options: branchOpts(), test: (r, v) => r.branchId === v }, { key: 'status', label: 'Status', options: ['Active', 'Invited', 'Inactive'], test: (r, v) => r.status === v }],
      columns: [{ key: 'name', label: 'Staff member', sort: r => r.name, render: r => RF.person(r.name, r.email, '#/staff/' + r.id), csv: r => r.name }, { key: 'role', label: 'Role', sort: r => r.role, render: r => RF.badge(RF.roleName(r.role), ROLE_TONE[r.role]), csv: r => RF.roleName(r.role) },
        { key: 'branch', label: 'Branch', render: r => esc(RF.name.branch(r.branchId)), csv: r => RF.name.branch(r.branchId) }, { key: 'phone', label: 'Phone', cls: 'nowrap' },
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
      overview: () => `<div class="grid g-2">${RF.card('Profile', RF.kvHTML([['Full name', esc(s.name)], ['Email', esc(s.email)], ['Phone', esc(s.phone)], ['Role', RF.badge(role.name, ROLE_TONE[s.role])], ['Branch', esc(RF.name.branch(s.branchId))], ['Joined', RF.fmtDate(s.joined)], ['Last active', s.lastLogin ? RF.relTime(s.lastLogin) : 'Never'], ['Account status', RF.badge(s.status)]]))}
        ${RF.card('Permissions — ' + role.name, `<p class="muted" style="margin-bottom:14px">${esc(role.desc)}</p><div>${RF.PERM_MODULES.map(m => `<div class="row spread" style="padding:7px 0;border-bottom:1px solid var(--border)"><span>${m}</span><span class="perm-cell perm-${perms[m]}" style="cursor:default">${perms[m]}</span></div>`).join('')}</div>`)}</div>`,
      work: () => `<div class="kpi-grid k3">${RF.kpi({ label: 'Assigned candidates', value: cands.length, icon: 'users', tone: 'blue' })}${RF.kpi({ label: 'Active applications', value: apps.filter(a => a.stage !== 'Completed').length, icon: 'kanban', tone: 'violet' })}${RF.kpi({ label: 'Tasks open', value: Store.all('tasks').filter(t => t.assignedTo === s.id && t.status !== 'Done').length, icon: 'check-square', tone: 'amber' })}</div>
        ${RF.card('Assigned candidates', RF.miniTable(['Candidate', 'Country', 'Profession', 'Status'], cands.map(c => [RF.person(c.name, c.id, '#/candidates/' + c.id), esc(c.country), esc(c.category), RF.badge(c.status)]), 'No candidates are assigned to this staff member.'), { flush: true })}`,
      activity: () => RF.card('Activity history', acts.length ? `<ul class="timeline">${acts.map(a => `<li><span class="tdot">${I('activity', 11)}</span><div class="tt">${esc(s.name.split(' ')[0])} ${esc(a.text)}</div><div class="tm">${RF.fmtDateTime(a.ts)}</div></li>`).join('')}</ul>` : RF.empty('activity', 'No recorded activity', 'Actions performed by this staff member will appear here.'))
    };
    el.innerHTML = `<div class="card profile-head">${RF.avatar(s.name, 72)}<div class="info"><h2>${esc(s.name)} ${RF.badge(s.status)}</h2><div class="profile-meta"><span>${I('key', 15)}${esc(role.name)}</span><span>${I('pin', 15)}${esc(RF.name.branch(s.branchId))}</span><span>${I('mail', 15)}${esc(s.email)}</span><span>${I('phone', 15)}${esc(s.phone)}</span></div></div>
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

  /* ================= Branches ================= */
  function openBranch(id) {
    const ex = id ? RF.q.branch(id) : null;
    RF.openForm({ title: ex ? 'Edit branch' : 'Add branch', size: 'md', submitText: ex ? 'Save changes' : 'Add branch', values: ex || { status: 'Active' },
      fields: [{ name: 'name', label: 'Branch name', required: true, span: 2 }, { name: 'city', label: 'City', required: true }, { name: 'phone', label: 'Phone' }, { name: 'address', label: 'Address', span: 2 },
        { name: 'managerId', label: 'Branch manager', type: 'select', options: RF.staffOpts(), empty: 'Not assigned' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], required: true }],
      onSubmit: v => { if (ex) Store.update('branches', ex.id, v); else Store.add('branches', v); RF.toast(ex ? 'Branch updated' : 'Branch added'); RF.refresh(); } });
  }
  RF.act('branch.add', () => openBranch()); RF.act('branch.edit', d => openBranch(d.id));
  RF.act('branch.delete', async d => { const b = RF.q.branch(d.id), n = Store.all('staff').filter(s => s.branchId === b.id).length; if (n) { RF.toast(`${b.name} still has ${n} staff assigned. Reassign them first.`, 'error'); return; } if (await RF.confirm({ title: 'Delete branch?', message: `<b>${esc(b.name)}</b> will be removed.`, confirmText: 'Delete' })) { Store.remove('branches', b.id); RF.toast('Branch deleted'); RF.refresh(); } });
  RF.page('branches', { title: 'Branches', render(el) {
    const bs = Store.all('branches');
    el.innerHTML = RF.pageHeader('Branches', 'Head office and regional offices.', `<button class="btn btn-primary" data-act="branch.add">${I('plus', 17)} Add branch</button>`) +
      (bs.length ? `<div class="grid g-3">${bs.map(b => `<div class="card"><div class="card-body"><div class="row spread" style="margin-bottom:12px"><span class="kpi-ico tone-info" style="width:42px;height:42px">${I('pin', 20)}</span>${RF.badge(b.status)}</div><h3>${esc(b.name)}</h3><p class="muted" style="margin:2px 0 14px">${esc(b.address || b.city)}</p>
        ${RF.kvHTML([['Manager', esc(RF.name.staff(b.managerId))], ['Phone', esc(b.phone)], ['Staff', Store.all('staff').filter(s => s.branchId === b.id).length], ['Candidates', Store.all('candidates').filter(c => (RF.q.staff(c.officerId) || {}).branchId === b.id).length]]).replace('<dl class="kv">', '<dl class="kv" style="grid-template-columns:100px 1fr">')}
        <div class="row" style="margin-top:16px"><button class="btn btn-sm" data-act="branch.edit" data-id="${b.id}">${I('edit', 15)} Edit</button><button class="btn btn-sm btn-ghost" data-act="branch.delete" data-id="${b.id}">${I('trash', 15)} Delete</button></div></div></div>`).join('')}</div>` : RF.empty('pin', 'No branches', 'Add your head office to begin.'));
  } });

  /* ================= Agency settings ================= */
  RF.page('settings', { title: 'Agency Settings', render(el) {
    const ag = Store.get('agency');
    const def = { sections: [
      { title: 'Agency profile', fields: [{ name: 'name', label: 'Agency name', required: true, span: 2 }, { name: 'licence', label: 'SLBFE licence no.', required: true }, { name: 'reg', label: 'Business registration no.' },
        { name: 'email', label: 'Contact email', type: 'email', required: true }, { name: 'phone', label: 'Phone', required: true }, { name: 'website', label: 'Website' }, { name: 'address', label: 'Address', type: 'textarea', span: 2, rows: 2 }] },
      { title: 'Preferences', fields: [{ name: 'currency', label: 'Default currency', type: 'select', options: ['LKR'], required: true, hint: 'Additional currencies are available on the Enterprise plan.' }, { name: 'timezone', label: 'Timezone', type: 'select', options: ['Asia/Colombo (UTC+5:30)'], required: true },
        { name: 'fiscalStart', label: 'Financial year starts', type: 'select', options: ['January', 'April'] }, { name: 'receiptPrefix', label: 'Receipt number prefix', required: true, validate: v => /^[A-Za-z0-9-]{2,12}$/.test(v) ? '' : 'Use 2–12 letters, numbers or hyphens' }] }] };
    el.innerHTML = RF.pageHeader('Agency Settings', 'Your agency profile and preferences.', '') +
      `<div class="grid g-21"><form class="card" id="set-form"><div class="card-body">${RF.formHTML(def, ag)}</div><div class="card-foot row" style="justify-content:flex-end"><button type="button" class="btn" id="set-cancel">Discard changes</button><button type="submit" class="btn btn-primary">Save settings</button></div></form>
      <div class="stack">${RF.card('Appearance', `<p class="muted" style="margin-bottom:12px">Switch between light and dark interface themes.</p><button class="btn" data-act="theme.toggle">${I('moon', 16)} Toggle dark mode</button>`)}
      ${RF.card('Demo data', `<p class="muted" style="margin-bottom:12px">All changes are saved in your browser only. Restore the original sample data at any time.</p><button class="btn btn-danger" data-act="demo.reset">${I('refresh', 16)} Reset demo data</button>`)}</div></div>`;
    RF.bindForm($('#set-form'), def, v => { Store.set('agency', Object.assign({}, ag, v)); RF.renderTopbar(); RF.toast('Settings saved'); });
    $('#set-cancel').addEventListener('click', () => RF.refresh());
  } });

  /* ================= Subscription ================= */
  const price = p => p.price == null ? 'Custom' : RF.money(p.price);
  RF.act('sub.cycle', d => { const s = Store.get('subscription'); Store.set('subscription', Object.assign(s, { cycle: d.cycle })); RF.toast(`Billing cycle set to ${d.cycle}`); RF.refresh(); });
  RF.act('sub.change', d => {
    const plans = Store.get('plans'), sub = Store.get('subscription'), cur = plans.find(p => p.id === sub.planId), np = plans.find(p => p.id === d.plan);
    if (np.price == null) {
      RF.openForm({ title: 'Contact sales — Enterprise', subtitle: 'Tell us about your agency and we will prepare a custom quote.', size: 'sm', submitText: 'Request quote', values: { email: Store.get('agency').email },
        fields: [{ name: 'email', label: 'Contact email', type: 'email', required: true, span: 2 }, { name: 'staff', label: 'Expected staff users', type: 'number', min: 1, span: 2 }, { name: 'msg', label: 'Requirements', type: 'textarea', span: 2 }],
        onSubmit: () => RF.toast('Thanks! Our sales team will contact you within one business day.') }); return;
    }
    const staffN = Store.all('staff').length, candN = Store.all('candidates').length;
    if (np.staff && staffN > np.staff) { RF.toast(`You have ${staffN} staff — the ${np.name} plan allows ${np.staff}. Remove staff first.`, 'error'); return; }
    if (np.candidates && candN > np.candidates) { RF.toast(`You have ${candN} candidates — the ${np.name} plan allows ${np.candidates}.`, 'error'); return; }
    const up = (np.price || 0) > (cur.price || 0);
    RF.confirm({ title: `${up ? 'Upgrade' : 'Switch'} to ${np.name}?`, tone: 'primary', confirmText: up ? 'Upgrade now' : 'Switch plan',
      message: `Your plan will change from <b>${cur.name}</b> (${price(cur)}/mo) to <b>${np.name}</b> (${price(np)}/mo). ${up ? 'The new price applies from your next invoice with immediate access to new features.' : 'Changes apply at the next renewal.'}` }).then(ok => {
      if (!ok) return; Store.set('subscription', Object.assign(sub, { planId: np.id })); RF.log(`${up ? 'upgraded' : 'changed'} the subscription to ${np.name}`, '', 'sub'); RF.toast(`You are now on the ${np.name} plan`); RF.renderSidebar(); RF.refresh();
    });
  });
  RF.act('inv.dl', d => { const inv = Store.get('invoices').find(i => i.id === d.id), ag = Store.get('agency');
    RF.download(`${inv.id}.html`, `<!doctype html><meta charset="utf-8"><title>${inv.id}</title><body style="font-family:Arial;max-width:560px;margin:40px auto;color:#344054"><h2 style="color:#155EEF">Staffly — Invoice</h2><p><b>${inv.id}</b><br>${RF.fmtDate(inv.date)}</p><p>Billed to: <b>${esc(ag.name)}</b></p><table style="width:100%;border-collapse:collapse"><tr style="border-bottom:1px solid #ddd"><td style="padding:10px 0">${inv.plan} plan — monthly</td><td style="text-align:right">${RF.money(inv.amount)}</td></tr></table><h3 style="text-align:right">Total ${RF.money(inv.amount)} — ${inv.status}</h3><p style="font-size:12px;color:#667085">Demo invoice generated by the Staffly prototype.</p>`, 'text/html'); RF.toast('Invoice downloaded'); });

  RF.page('subscription', { title: 'Subscription', render(el) {
    const plans = Store.get('plans'), sub = Store.get('subscription'), cur = plans.find(p => p.id === sub.planId);
    const staffN = Store.all('staff').length, candN = Store.all('candidates').length, annual = sub.cycle === 'Annual';
    const use = (label, used, limit, unit) => { const pc = limit ? Math.min(100, used / limit * 100) : 0; return `<div class="usage-row"><div class="ur"><span>${label}</span><span class="muted">${RF.num(used)} ${unit || ''}/ ${limit ? RF.num(limit) + (unit ? ' ' + unit : '') : 'Unlimited'}</span></div><div class="progress-bar ${pc > 90 ? 'bad' : pc > 75 ? 'warn' : ''}"><i style="width:${Math.max(2, pc)}%"></i></div></div>`; };
    el.innerHTML = RF.pageHeader('Subscription', 'Manage your Staffly plan, usage and billing.', '') +
      `<div class="grid g-21" style="margin-bottom:20px"><section class="card"><div class="card-body"><div class="row spread wrap" style="margin-bottom:18px"><div><div class="muted">Current plan</div><div class="row" style="gap:12px"><h2 style="font-size:26px">${cur.name}</h2>${RF.badge(sub.status, 'success')}</div></div>
        <div class="seg"><button class="${!annual ? 'active' : ''}" data-act="sub.cycle" data-cycle="Monthly">Monthly</button><button class="${annual ? 'active' : ''}" data-act="sub.cycle" data-cycle="Annual">Annual <span class="badge plain tone-success" style="margin-left:4px">Save 17%</span></button></div></div>
        ${RF.kvHTML([['Price', `<b>${annual && cur.price ? RF.money(Math.round(cur.price * 10)) + ' / year' : price(cur) + ' / month'}</b>`], ['Billing cycle', sub.cycle], ['Renewal date', `${RF.fmtDate(sub.renewal)} <span class="muted">(${RF.dueLabel(sub.renewal).toLowerCase()})</span>`], ['Payment method', esc(sub.card)], ['Member since', RF.fmtDate(sub.startedOn)]])}</div></section>
      ${RF.card('Usage', use('Staff users', staffN, cur.staff) + use('Active candidates', candN, cur.candidates) + use('Document storage', sub.storageUsed, cur.storage, 'GB'))}</div>
      <h3 style="margin:8px 0 14px">Choose a plan</h3><div class="plans" style="margin-bottom:24px">${plans.map(p => `<div class="card plan ${p.id === cur.id ? 'current' : ''}">${p.popular ? '<span class="ribbon">Most popular</span>' : ''}<div class="pn">${p.name}</div><div class="muted">${esc(p.blurb)}</div>
        <div class="pp">${p.price == null ? 'Custom' : RF.money(annual ? Math.round(p.price * 10 / 12) : p.price)}${p.price == null ? '' : '<small> / month</small>'}</div>${annual && p.price ? '<div class="muted" style="font-size:12px">billed annually</div>' : ''}
        <ul>${p.features.map(f => `<li>${I('check', 15)}<span>${esc(f)}</span></li>`).join('')}</ul>
        ${p.id === cur.id ? '<button class="btn btn-block" disabled>Current plan</button>' : `<button class="btn btn-block ${(p.price || 1e9) > (cur.price || 1e9) || p.price == null ? 'btn-primary' : ''}" data-act="sub.change" data-plan="${p.id}">${p.price == null ? 'Contact sales' : (p.price > cur.price ? 'Upgrade plan' : 'Switch to ' + p.name)}</button>`}</div>`).join('')}</div>
      ${RF.card('Billing history', RF.miniTable(['Invoice', 'Date', 'Plan', 'Amount', 'Method', 'Status', ''], Store.get('invoices').map(i => [`<b class="strong">${i.id}</b>`, RF.fmtDate(i.date), i.plan, RF.money(i.amount), i.method, RF.badge(i.status), `<button class="btn btn-sm" data-act="inv.dl" data-id="${i.id}">${I('download', 14)} PDF</button>`]), 'No invoices yet.'), { flush: true })}`;
  } });
})();
