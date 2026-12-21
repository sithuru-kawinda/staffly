/* ==========================================================
   superadmin.js — demo Super Admin (platform owner) console
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const plans = () => Store.get('plans');
  const planOf = a => plans().find(p => p.id === a.planId) || {};
  const priceOf = a => a.planId === 'enterprise' ? (a.customPrice || 0) : (planOf(a).price || 0);
  const mrr = () => RF.sum(Store.all('agencies').filter(a => a.status === 'Active'), priceOf);
  const planOpts = () => plans().map(p => ({ value: p.id, label: p.name }));
  const delta = (a, b) => b ? Math.round((a - b) / b * 100) : 0;

  /* ---------- Dashboard ---------- */
  RF.page('sa/dashboard', { title: 'Platform Overview', render(el) {
    const ag = Store.all('agencies'), act = ag.filter(a => a.status === 'Active'), months = RF.monthRange(-11, 0);
    const recent = ag.filter(a => RF.daysFromNow(a.joined) >= -30);
    const mrrSeries = months.map(m => RF.sum(act.filter(a => RF.monthKey(a.joined) <= m.key), priceOf));
    const signups = months.map(m => ag.filter(a => RF.monthKey(a.joined) === m.key).length);
    const mix = plans().map(p => ({ label: p.name, value: ag.filter(a => a.planId === p.id).length })).filter(x => x.value);
    el.innerHTML = `<div class="demo-banner">${I('shield', 17)} Demo Super Admin console — a visual preview of the platform owner’s view. Use the user menu to switch back to the agency view.</div>` +
      RF.pageHeader('Platform Overview', 'Health of the Staffly SaaS platform across all agencies.', `<a class="btn btn-primary" href="#/sa/agencies">${I('building', 17)} Manage agencies</a>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Total agencies', value: ag.length, icon: 'building', tone: 'blue', foot: `${ag.filter(a => a.status === 'Trial').length} on trial · ${ag.filter(a => a.status === 'Suspended').length} suspended`, href: '#/sa/agencies' })}
      ${RF.kpi({ label: 'Active subscriptions', value: act.length, icon: 'check-circle', tone: 'green', foot: pct(act.length, ag.length) + ' of all agencies', href: '#/sa/subscriptions' })}
      ${RF.kpi({ label: 'Monthly recurring revenue', value: RF.money(mrr()), icon: 'dollar', tone: 'violet', small: true, delta: delta(mrrSeries[11], mrrSeries[10]) || undefined, foot: 'vs last month' })}
      ${RF.kpi({ label: 'New registrations (30 days)', value: recent.length, icon: 'user-plus', tone: 'amber', foot: 'new agencies' })}</div>
      <div class="grid g-21" style="margin-bottom:20px">${RF.card('MRR growth', RF.charts.line({ id: 'mrr', labels: months.map(m => m.label), series: [{ name: 'MRR (LKR)', values: mrrSeries }], tipFmt: v => RF.money(v), fmt: v => v >= 1000 ? Math.round(v / 1000) + 'k' : v }), { sub: 'Active subscriptions · last 12 months' })}
      ${RF.card('Agencies by plan', RF.charts.donut({ items: mix, centerLabel: 'Agencies' }))}</div>
      <div class="grid g-3">${RF.card('New agency sign-ups', RF.charts.bar({ labels: months.map(m => m.label), series: [{ name: 'Sign-ups', values: signups }], height: 220 }))}
      ${RF.card('Largest agencies', RF.charts.hbar({ items: ag.slice().sort((a, b) => b.candidates - a.candidates).slice(0, 6).map(a => ({ label: a.name, value: a.candidates })), color: 'var(--c3)' }), { sub: 'By candidate records' })}
      ${RF.card('Needs attention', `<ul class="list">${ag.filter(a => a.status !== 'Active').map(a => `<li><span class="kpi-ico tone-${a.status === 'Trial' ? 'warning' : 'danger'}" style="width:34px;height:34px">${I(a.status === 'Trial' ? 'clock' : 'alert', 16)}</span><div class="grow"><div class="t">${esc(a.name)}</div><div class="s">${a.status === 'Trial' ? 'Trial ends ' + RF.dueLabel(a.renewal).toLowerCase() : 'Subscription suspended'}</div></div>${RF.badge(a.status)}</li>`).join('') || '<li class="muted">All agencies are healthy.</li>'}</ul>`)}</div>`;
  } });
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';

  /* ---------- Agencies ---------- */
  function openAgency(id) {
    const ex = id ? Store.find('agencies', id) : null;
    RF.openForm({ title: ex ? `Edit agency — ${ex.name}` : 'Register agency', size: 'md', submitText: ex ? 'Save changes' : 'Create agency', values: ex || { planId: 'starter', status: 'Trial', staff: 1, candidates: 0 },
      fields: [{ name: 'name', label: 'Agency name', required: true, span: 2 }, { name: 'owner', label: 'Owner', required: true }, { name: 'city', label: 'City', required: true },
        { name: 'licence', label: 'SLBFE licence', placeholder: 'SLBFE/0000' }, { name: 'planId', label: 'Plan', type: 'select', required: true, options: planOpts() },
        { name: 'status', label: 'Status', type: 'select', required: true, options: ['Active', 'Trial', 'Suspended'] }, { name: 'staff', label: 'Staff users', type: 'number', min: 0 }, { name: 'candidates', label: 'Candidate records', type: 'number', min: 0 }],
      onSubmit: v => { if (ex) Store.update('agencies', ex.id, v); else Store.add('agencies', Object.assign(v, { joined: RF.today(), renewal: RF.dateOffset(v.status === 'Trial' ? 14 : 30), customPrice: null })); RF.toast(ex ? 'Agency updated' : 'Agency registered'); RF.refresh(); } });
  }
  RF.act('ag.add', () => openAgency()); RF.act('ag.edit', d => openAgency(d.id));
  RF.act('ag.status', async d => {
    const a = Store.find('agencies', d.id), to = d.to;
    if (to !== 'Suspended' || await RF.confirm({ title: 'Suspend agency?', message: `<b>${esc(a.name)}</b> will lose access until reactivated. Their data is retained.`, confirmText: 'Suspend' })) { Store.update('agencies', a.id, { status: to }); RF.toast(`${a.name} is now ${to}`); RF.refresh(); }
  });
  RF.act('ag.delete', async d => { const a = Store.find('agencies', d.id); if (await RF.confirm({ title: 'Delete agency?', message: `<b>${esc(a.name)}</b> and all of its data will be removed from the platform.`, confirmText: 'Delete agency' })) { Store.remove('agencies', a.id); RF.toast('Agency deleted'); RF.refresh(); } });
  RF.act('ag.view', d => {
    const a = Store.find('agencies', d.id);
    RF.modal({ title: a.name, subtitle: `${a.id} · ${a.city}`, size: 'md', body: RF.kvHTML([['Owner', esc(a.owner)], ['Licence', esc(a.licence)], ['Plan', RF.badge(planOf(a).name)], ['Monthly price', RF.money(priceOf(a))], ['Status', RF.badge(a.status)], ['Staff users', a.staff + (planOf(a).staff ? ' / ' + planOf(a).staff : '')], ['Candidate records', RF.num(a.candidates)], ['Joined', RF.fmtDate(a.joined)], ['Next renewal', RF.fmtDate(a.renewal)]]), footer: `<button class="btn" data-close>Close</button><button class="btn btn-primary" data-act="ag.edit" data-id="${a.id}" data-close>${I('edit', 16)} Edit</button>` });
  });
  RF.page('sa/agencies', { title: 'Agencies', render(el) {
    el.innerHTML = RF.pageHeader('Agencies', 'Every recruitment agency registered on the platform.', `<button class="btn btn-primary" data-act="ag.add">${I('plus', 17)} Register agency</button>`) + '<div id="ag-table"></div>';
    RF.table({ id: 'ag', el: $('#ag-table'), pageSize: 10, exportName: 'agencies', rows: () => Store.all('agencies'), search: a => [a.name, a.owner, a.city, a.licence].join(' '),
      filters: [{ key: 'plan', label: 'Plan', options: planOpts(), test: (r, v) => r.planId === v }, { key: 'status', label: 'Status', options: ['Active', 'Trial', 'Suspended'], test: (r, v) => r.status === v }],
      columns: [{ key: 'name', label: 'Agency', sort: r => r.name, render: r => RF.person(r.name, `${r.id} · ${r.city}`), csv: r => r.name }, { key: 'owner', label: 'Owner', sort: r => r.owner }, { key: 'plan', label: 'Plan', sort: r => r.planId, render: r => RF.badge(planOf(r).name), csv: r => planOf(r).name },
        { key: 'staff', label: 'Staff', sort: r => r.staff }, { key: 'candidates', label: 'Candidates', sort: r => r.candidates, render: r => RF.num(r.candidates), csv: r => r.candidates }, { key: 'joined', label: 'Joined', sort: r => r.joined, render: r => RF.fmtDate(r.joined), cls: 'nowrap' }, { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => `<span class="act-group"><button class="act-btn" data-act="ag.view" data-id="${r.id}" title="View" aria-label="View">${I('eye', 17)}</button><button class="act-btn" data-act="ag.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button>${r.status === 'Suspended' ? `<button class="act-btn" style="color:var(--success-text)" data-act="ag.status" data-id="${r.id}" data-to="Active" title="Reactivate" aria-label="Reactivate">${I('check-circle', 17)}</button>` : `<button class="act-btn danger" data-act="ag.status" data-id="${r.id}" data-to="Suspended" title="Suspend" aria-label="Suspend">${I('lock', 17)}</button>`}<button class="act-btn danger" data-act="ag.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button></span>` });
  } });

  /* ---------- Subscriptions ---------- */
  RF.act('sub2.change', d => {
    const a = Store.find('agencies', d.id);
    RF.openForm({ title: `Change plan — ${a.name}`, size: 'sm', submitText: 'Apply plan', values: { planId: a.planId }, fields: [{ name: 'planId', label: 'Plan', type: 'select', required: true, span: 2, options: planOpts() }],
      onSubmit: v => { Store.update('agencies', a.id, { planId: v.planId, customPrice: v.planId === 'enterprise' ? (a.customPrice || 39990) : null }); RF.toast('Plan updated'); RF.refresh(); } });
  });
  RF.act('sub2.convert', d => { Store.update('agencies', d.id, { status: 'Active', renewal: RF.dateOffset(30) }); RF.toast('Trial converted to paid subscription'); RF.refresh(); });
  RF.page('sa/subscriptions', { title: 'Subscriptions', render(el) {
    const ag = Store.all('agencies');
    el.innerHTML = RF.pageHeader('Subscriptions', 'Billing status and renewals for each agency.', '') +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'MRR', value: RF.money(mrr()), icon: 'dollar', tone: 'green', small: true })}${RF.kpi({ label: 'Annualised revenue (ARR)', value: RF.money(mrr() * 12), icon: 'trending', tone: 'blue', small: true })}${RF.kpi({ label: 'Trials running', value: ag.filter(a => a.status === 'Trial').length, icon: 'clock', tone: 'amber' })}${RF.kpi({ label: 'Renewing in 14 days', value: ag.filter(a => a.status === 'Active' && RF.daysFromNow(a.renewal) <= 14).length, icon: 'calendar', tone: 'violet' })}</div><div id="sub-table"></div>`;
    RF.table({ id: 'sub2', el: $('#sub-table'), pageSize: 10, exportName: 'subscriptions', rows: () => Store.all('agencies'), search: a => a.name + ' ' + a.owner,
      filters: [{ key: 'plan', label: 'Plan', options: planOpts(), test: (r, v) => r.planId === v }, { key: 'status', label: 'Status', options: ['Active', 'Trial', 'Suspended'], test: (r, v) => r.status === v }],
      columns: [{ key: 'name', label: 'Agency', sort: r => r.name, render: r => RF.person(r.name, r.owner), csv: r => r.name }, { key: 'plan', label: 'Plan', render: r => RF.badge(planOf(r).name), csv: r => planOf(r).name },
        { key: 'price', label: 'Monthly price', sort: priceOf, render: r => RF.money(priceOf(r)), csv: priceOf, cls: 'nowrap' }, { key: 'renewal', label: 'Renewal', sort: r => r.renewal, render: r => `${RF.fmtDate(r.renewal)}<div class="muted" style="font-size:12px">${RF.dueLabel(r.renewal)}</div>`, csv: r => r.renewal },
        { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => `<span class="act-group">${r.status === 'Trial' ? `<button class="btn btn-sm btn-primary" data-act="sub2.convert" data-id="${r.id}">Convert</button>` : ''}<button class="btn btn-sm" data-act="sub2.change" data-id="${r.id}">Change plan</button></span>` });
  } });

  /* ---------- Plans ---------- */
  function openPlan(id) {
    const p = plans().find(x => x.id === id);
    RF.openForm({ title: `Edit plan — ${p.name}`, size: 'md', submitText: 'Save plan', values: Object.assign({}, p, { featuresText: p.features.join('\n') }),
      fields: [{ name: 'name', label: 'Plan name', required: true }, { name: 'price', label: 'Monthly price (LKR)', type: 'number', min: 0, hint: id === 'enterprise' ? 'Leave empty for custom pricing' : '', required: id !== 'enterprise' },
        { name: 'staff', label: 'Staff limit', type: 'number', min: 1, hint: 'Empty = unlimited' }, { name: 'candidates', label: 'Candidate limit', type: 'number', min: 1, hint: 'Empty = unlimited' }, { name: 'storage', label: 'Storage (GB)', type: 'number', min: 1 },
        { name: 'blurb', label: 'Tagline' }, { name: 'featuresText', label: 'Features (one per line)', type: 'textarea', span: 2, rows: 6, required: true }],
      onSubmit: v => { const f = v.featuresText.split('\n').map(s => s.trim()).filter(Boolean); delete v.featuresText; Store.set('plans', plans().map(x => x.id === id ? Object.assign({}, x, v, { features: f, price: v.price === '' ? null : v.price, staff: v.staff === '' ? null : v.staff, candidates: v.candidates === '' ? null : v.candidates, storage: v.storage === '' ? null : v.storage }) : x)); RF.toast('Plan updated'); RF.renderSidebar(); RF.refresh(); } });
  }
  RF.act('plan.edit', d => openPlan(d.id));
  RF.page('sa/plans', { title: 'Plan Management', render(el) {
    const ag = Store.all('agencies');
    el.innerHTML = RF.pageHeader('Plan Management', 'Define pricing, limits and features for each subscription tier.', '') +
      `<div class="plans">${plans().map(p => `<div class="card plan">${p.popular ? '<span class="ribbon">Most popular</span>' : ''}<div class="pn">${p.name}</div><div class="muted">${esc(p.blurb)}</div><div class="pp">${p.price == null ? 'Custom' : RF.money(p.price)}${p.price == null ? '' : '<small> / month</small>'}</div>
        <div class="muted" style="font-size:13px">${ag.filter(a => a.planId === p.id).length} agencies · ${p.staff || '∞'} staff · ${p.candidates ? RF.num(p.candidates) : '∞'} candidates · ${p.storage ? p.storage + ' GB' : 'custom storage'}</div>
        <ul>${p.features.map(f => `<li>${I('check', 15)}<span>${esc(f)}</span></li>`).join('')}</ul><button class="btn btn-block" data-act="plan.edit" data-id="${p.id}">${I('edit', 16)} Edit plan</button></div>`).join('')}</div>`;
  } });

  /* ---------- Analytics ---------- */
  RF.page('sa/analytics', { title: 'Platform Analytics', render(el) {
    const ag = Store.all('agencies'), months = RF.monthRange(-11, 0), cities = {};
    ag.forEach(a => { cities[a.city] = (cities[a.city] || 0) + 1; });
    const cum = months.map(m => ag.filter(a => RF.monthKey(a.joined) <= m.key).length);
    const trial = ag.filter(a => a.status === 'Trial').length, paid = ag.filter(a => a.status === 'Active').length;
    el.innerHTML = RF.pageHeader('Platform Analytics', 'Growth, adoption and revenue mix across the platform.', '') +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Candidate records', value: RF.num(RF.sum(ag, a => a.candidates)), icon: 'users', tone: 'blue', foot: 'across all agencies' })}${RF.kpi({ label: 'Staff users', value: RF.num(RF.sum(ag, a => a.staff)), icon: 'user', tone: 'violet' })}
      ${RF.kpi({ label: 'Avg. revenue per agency', value: RF.money(paid ? Math.round(mrr() / paid) : 0), icon: 'dollar', tone: 'green', small: true })}${RF.kpi({ label: 'Trial → paid ratio', value: pct(paid, paid + trial), icon: 'trending', tone: 'amber', foot: `${trial} trials in progress` })}</div>
      <div class="grid g-2" style="margin-bottom:20px">${RF.card('Agencies over time', RF.charts.line({ id: 'agt', labels: months.map(m => m.label), series: [{ name: 'Total agencies', values: cum }] }), { sub: 'Cumulative registrations' })}
      ${RF.card('Revenue by plan (MRR)', RF.charts.hbar({ items: plans().map(p => ({ label: p.name, value: RF.sum(ag.filter(a => a.status === 'Active' && a.planId === p.id), priceOf) })).filter(x => x.value), valFmt: v => RF.num(Math.round(v / 1000)) + 'k', tipFmt: v => RF.money(v) }), { sub: 'LKR per month, active subscriptions only' })}</div>
      <div class="grid g-2">${RF.card('Agencies by city', RF.charts.hbar({ items: Object.keys(cities).map(c => ({ label: c, value: cities[c] })).sort((a, b) => b.value - a.value), color: 'var(--c2)' }))}
      ${RF.card('Subscription status', RF.charts.donut({ items: ['Active', 'Trial', 'Suspended'].map(s => ({ label: s, value: ag.filter(a => a.status === s).length })).filter(x => x.value), centerLabel: 'Agencies' }))}</div>`;
  } });
})();
