/* ==========================================================
   navigation.js — sidebar, topbar, hash router, global search
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$, $$ = RF.$$;

  RF.NAV = {
    agency: [
      { key: 'dashboard', label: 'Dashboard', icon: 'grid' },
      { group: 'Recruitment', items: [
        { key: 'candidates', label: 'Candidates', icon: 'users' }, { key: 'applications', label: 'Job Applications', icon: 'kanban' },
        { key: 'matching', label: 'Job Matching', icon: 'target' }, { key: 'interviews', label: 'Interviews', icon: 'calendar' }] },
      { group: 'Jobs & Employers', items: [
        { key: 'vacancies', label: 'Job Vacancies', icon: 'briefcase' }, { key: 'employers', label: 'Employers', icon: 'building' }, { key: 'categories', label: 'Job Categories', icon: 'tag' }] },
      { group: 'Processing', items: [
        { key: 'documents', label: 'Documents', icon: 'file' }, { key: 'medical', label: 'Medical', icon: 'heart' },
        { key: 'visa', label: 'Visa Processing', icon: 'book' }, { key: 'deployments', label: 'Deployments', icon: 'plane' }] },
      { group: 'Operations', items: [
        { key: 'tasks', label: 'Tasks & Follow-ups', icon: 'check-square' }, { key: 'payments', label: 'Payments', icon: 'card' }, { key: 'receipts', label: 'Receipts', icon: 'receipt' }] },
      { group: 'Insights', items: [{ key: 'reports', label: 'Reports', icon: 'chart' }] },
      { group: 'Administration', items: [
        { key: 'staff', label: 'Staff Management', icon: 'user-plus' }, { key: 'roles', label: 'Roles & Permissions', icon: 'key' }, { key: 'branches', label: 'Branches', icon: 'pin' },
        { key: 'settings', label: 'Agency Settings', icon: 'settings' }, { key: 'subscription', label: 'Subscription', icon: 'award' }] }
    ],
    super: [
      { group: 'Platform', items: [
        { key: 'sa/dashboard', label: 'Platform Overview', icon: 'grid' }, { key: 'sa/agencies', label: 'Agencies', icon: 'building' },
        { key: 'sa/subscriptions', label: 'Subscriptions', icon: 'card' }, { key: 'sa/plans', label: 'Plan Management', icon: 'layers' }, { key: 'sa/analytics', label: 'Platform Analytics', icon: 'chart' }] }
    ]
  };
  const navList = () => RF.NAV[RF.role() === 'super' ? 'super' : 'agency'];
  const homeKey = () => (RF.role() === 'super' ? 'sa/dashboard' : 'dashboard');

  /* ---------- Router ---------- */
  const pages = {};
  let crumbDetail = '';
  RF.page = (key, def) => { pages[key] = def; };
  RF.setCrumb = text => { crumbDetail = text; paintCrumb(); };
  RF.go = path => { if (location.hash === '#/' + path) RF.render(); else location.hash = '#/' + path; };

  function parse() {
    const segs = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent);
    if (!segs.length) return { key: homeKey(), args: [] };
    if (segs[0] === 'sa') return { key: 'sa/' + (segs[1] || 'dashboard'), args: segs.slice(2) };
    return { key: segs[0], args: segs.slice(1) };
  }
  RF.query = () => { const q = location.hash.split('?')[1] || ''; return Object.fromEntries(new URLSearchParams(q)); };

  function findNav(key) {
    for (const g of navList()) { if (g.key === key) return { item: g }; for (const it of g.items || []) if (it.key === key) return { group: g.group, item: it }; }
    return {};
  }
  function paintCrumb() {
    const el = $('#crumb'); if (!el) return;
    const { key } = parse(), n = findNav(key), sep = I('right', 14);
    const parts = [`<a href="#/${homeKey()}" aria-label="Home">${I('home', 15)}</a>`];
    if (n.group) parts.push(`<span>${esc(n.group)}</span>`);
    if (n.item && key !== homeKey()) parts.push(crumbDetail ? `<a href="#/${key}">${esc(n.item.label)}</a>` : `<span class="cur">${esc(n.item.label)}</span>`);
    else if (n.item) parts.push(`<span class="cur">${esc(n.item.label)}</span>`);
    if (crumbDetail) parts.push(`<span class="cur">${esc(crumbDetail)}</span>`);
    el.innerHTML = parts.join(sep);
  }

  RF.render = () => {
    const view = $('#view'), { key, args } = parse();
    const isSA = key.startsWith('sa/');
    if (isSA !== (RF.role() === 'super')) { location.hash = '#/' + homeKey(); return; }
    RF.closeModals();
    crumbDetail = '';
    const def = pages[key];
    view.innerHTML = `<nav class="breadcrumb" id="crumb" aria-label="Breadcrumb"></nav><div id="page"></div>`;
    paintCrumb();
    if (!def) {
      $('#page').innerHTML = RF.empty('search', 'Page not found', `We couldn't find “${key}”.`, `<a class="btn btn-primary" href="#/${homeKey()}">Back to dashboard</a>`);
    } else {
      try { def.render($('#page'), args); } catch (err) { console.error(err); $('#page').innerHTML = RF.empty('alert', 'Something went wrong', String(err.message)); }
      document.title = `${def.title || 'Staffly'} · Staffly`;
    }
    paintSidebarActive(key);
    $('#app').classList.remove('nav-open');
    window.scrollTo(0, 0);
  };
  RF.refresh = () => { const y = window.scrollY; RF.render(); window.scrollTo(0, y); };
  window.addEventListener('hashchange', RF.render);

  /* ---------- Sidebar ---------- */
  RF.renderSidebar = () => {
    const counts = {
      candidates: Store.all('candidates').filter(c => c.status !== 'Archived').length,
      tasks: Store.all('tasks').filter(t => t.status !== 'Done').length
    };
    const sub = Store.get('subscription'), plan = (Store.get('plans', []).find(p => p.id === sub.planId) || {});
    const staffN = Store.all('staff').length;
    const isSA = RF.role() === 'super';
    $('#sidebar').innerHTML = `
      <div class="sb-head"><a class="logo" href="#/${homeKey()}" aria-label="Staffly home">
        <span class="logo-mark"><img src="assets/images/staffly-logo.png" alt="" width="30" height="30"></span>
        <span class="logo-text">Staff<span>ly</span></span></a></div>
      <nav class="sb-scroll">${navList().map(g => g.items ? `<div class="sb-group-label">${esc(g.group)}</div>` + g.items.map(navItem).join('') : navItem(g)).join('')}</nav>
      <div class="sb-foot">${isSA ? `<div class="sb-plan"><b>Platform Console</b>Demo Super Admin view</div>` :
        `<div class="sb-plan"><b>${esc(plan.name || 'Plan')} plan</b>${staffN} of ${plan.staff || '∞'} staff seats used<div class="progress-bar on-dark"><i style="width:${plan.staff ? Math.min(100, staffN / plan.staff * 100) : 10}%"></i></div></div>`}</div>`;
    function navItem(it) {
      const c = counts[it.key];
      return `<a class="nav-item" href="#/${it.key}" data-key="${it.key}" data-label="${esc(it.label)}">${I(it.icon, 19)}<span>${esc(it.label)}</span>${c ? `<span class="count">${c}</span>` : ''}</a>`;
    }
    paintSidebarActive(parse().key);
  };
  function paintSidebarActive(key) { $$('.nav-item').forEach(a => { const on = a.dataset.key === key; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }

  RF.act('nav.toggle', () => {
    const app = $('#app');
    if (window.innerWidth <= 1024) app.classList.toggle('nav-open');
    else { app.classList.toggle('collapsed'); Store.set('sidebar_collapsed', app.classList.contains('collapsed')); }
  });
  RF.act('nav.close', () => $('#app').classList.remove('nav-open'));

  /* ---------- Topbar ---------- */
  RF.renderTopbar = () => {
    const isSA = RF.role() === 'super', user = RF.user(), agency = Store.get('agency');
    const notes = isSA ? [] : Store.get('notifications', []), unread = notes.filter(n => !n.read).length;
    const theme = document.documentElement.getAttribute('data-theme');
    $('#topbar').innerHTML = `
      <div class="tb-left">
        <button class="icon-btn" data-act="nav.toggle" aria-label="Toggle navigation">${I('menu', 21)}</button>
        <div class="tb-search" id="gsearch">${I('search', 17)}<input id="gs-input" type="search" placeholder="${isSA ? 'Search agencies…' : 'Search anything…'}" autocomplete="off" aria-label="Global search"><span class="kbd tb-hide-sm">/</span><div class="search-results" id="gs-results"></div></div>
      </div>
      <div class="tb-right">
        <div class="agency-chip" title="Current agency">${I('building', 17)}<span>${isSA ? 'Staffly Platform' : esc(agency.name)}</span></div>
        <div class="dd tb-hide-sm"><button class="icon-btn" data-act="dd" aria-label="Help" title="Help">${I('help', 20)}</button>
          <div class="dd-menu"><button class="dd-item" data-act="help.guide">${I('sparkle', 17)} Getting started guide</button><button class="dd-item" data-act="help.keys">${I('zap', 17)} Keyboard shortcuts</button><button class="dd-item" data-act="help.support">${I('mail', 17)} Contact support</button></div></div>
        <button class="icon-btn" data-act="theme.toggle" aria-label="Toggle dark mode" title="Toggle dark mode">${I(theme === 'dark' ? 'sun' : 'moon', 20)}</button>
        <div class="dd"><button class="icon-btn" data-act="dd" aria-label="Notifications" title="Notifications">${I('bell', 20)}${unread ? `<span class="dot">${unread}</span>` : ''}</button>
          <div class="dd-menu dd-wide"><div class="dd-title"><span>Notifications</span><a href="#" data-act="notif.readall" style="font-weight:500;font-size:13px">Mark all as read</a></div>
          <div class="dd-scroll">${notes.length ? notes.map(n => `<a class="notif ${n.read ? '' : 'unread'}" href="${n.link}" data-act="notif.read" data-id="${n.id}"><span class="ni tone-${{ interview: 'info', doc: 'danger', task: 'warning', pay: 'success', visa: 'violet', sub: 'gray' }[n.type] || 'gray'}">${I({ interview: 'calendar', doc: 'file', task: 'check-square', pay: 'card', visa: 'book', sub: 'award' }[n.type] || 'bell', 17)}</span><span><div class="nt">${esc(n.text)}</div><div class="ntm">${RF.relTime(n.ts)}</div></span></a>`).join('') : RF.empty('bell', 'All caught up', 'No notifications.')}</div></div></div>
        <div class="dd"><button class="user-btn" data-act="dd" aria-label="User menu">${RF.avatar(user.name, 36)}<span class="u-meta tb-hide-sm"><div class="u-name">${esc(user.name)}</div><div class="u-role">${esc(user.roleLabel)}</div></span><span class="tb-hide-sm" style="color:var(--faint)">${I('down', 16)}</span></button>
          <div class="dd-menu"><div class="dd-head"><div class="strong">${esc(user.name)}</div><div class="muted" style="font-size:12px">${isSA ? 'platform@staffly.example' : 'dilani@ceylonhorizon.lk'}</div></div><div class="dd-sep"></div>
            <div class="dd-label">Demo role switcher</div>
            <button class="dd-item ${isSA ? '' : 'active'}" data-act="role.set" data-role="agency">${I(isSA ? 'user' : 'check', 17)} Agency Admin</button>
            <button class="dd-item ${isSA ? 'active' : ''}" data-act="role.set" data-role="super">${I(isSA ? 'check' : 'shield', 17)} Super Admin</button><div class="dd-sep"></div>
            ${isSA ? '' : `<a class="dd-item" href="#/settings">${I('settings', 17)} Agency settings</a><a class="dd-item" href="#/subscription">${I('award', 17)} Subscription</a>`}
            <button class="dd-item" data-act="demo.reset">${I('refresh', 17)} Reset demo data</button>
            <button class="dd-item danger" data-act="demo.signout">${I('logout', 17)} Sign out</button></div></div>
      </div>`;
    bindSearch();
  };

  RF.act('theme.toggle', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next); Store.set('theme', next); RF.renderTopbar();
  });
  RF.act('notif.read', (d) => { const n = Store.get('notifications', []); n.forEach(x => { if (x.id === d.id) x.read = true; }); Store.set('notifications', n); setTimeout(RF.renderTopbar, 50); });
  RF.act('notif.readall', (d, el, e) => { e.preventDefault(); e.stopPropagation(); Store.set('notifications', Store.get('notifications', []).map(n => Object.assign(n, { read: true }))); RF.renderTopbar(); RF.$('.dd:has(.dd-wide)').classList.add('open'); });
  RF.act('role.set', d => {
    Store.set('role', d.role); RF.renderSidebar(); RF.renderTopbar(); location.hash = '#/' + homeKey(); RF.toast(`Switched to ${d.role === 'super' ? 'Super Admin' : 'Agency Admin'} view`, 'info');
    if (location.hash === '#/' + homeKey()) RF.render();
  });
  RF.act('demo.reset', async () => {
    if (await RF.confirm({ title: 'Reset demo data?', message: 'All changes you made will be discarded and the original sample data restored.', confirmText: 'Reset data' })) {
      Store.reset(); RF.renderSidebar(); RF.renderTopbar(); RF.render(); RF.toast('Demo data restored');
    }
  });
  RF.act('demo.signout', () => RF.toast('This is a visual prototype — there is no sign-in.', 'info'));
  RF.act('help.guide', () => RF.modal({ title: 'Getting started with Staffly', size: 'md', footer: '<button class="btn btn-primary" data-close>Got it</button>',
    body: `<ol style="padding-left:18px;line-height:1.9;margin:0"><li><b>Register candidates</b> under Recruitment → Candidates.</li><li><b>Add employers and vacancies</b>, then use <b>Job Matching</b> to find the best fits.</li><li>Move applications across the <b>Kanban board</b> from Registered to Completed.</li><li>Track <b>documents, medical, visa</b> and <b>deployments</b> under Processing.</li><li>Record <b>payments</b> and print <b>receipts</b> under Operations.</li><li>Use the <b>user menu → Demo role switcher</b> to preview the Super Admin console.</li></ol>` }));
  RF.act('help.keys', () => RF.modal({ title: 'Keyboard shortcuts', size: 'sm', footer: '<button class="btn" data-close>Close</button>',
    body: `<dl class="kv" style="grid-template-columns:90px 1fr"><dt><span class="kbd" style="position:static">/</span></dt><dd>Focus global search</dd><dt><span class="kbd" style="position:static">Esc</span></dt><dd>Close dialogs and menus</dd><dt><span class="kbd" style="position:static">↑ ↓</span></dt><dd>Move through search results</dd><dt><span class="kbd" style="position:static">Enter</span></dt><dd>Open selected result</dd></dl>` }));
  RF.act('help.support', () => RF.modal({ title: 'Contact support', size: 'sm', footer: '<button class="btn" data-close>Close</button>',
    body: `<p class="muted" style="margin-bottom:14px">Our team is available Monday–Saturday, 8:30am–6:00pm (Sri Lanka time).</p><dl class="kv" style="grid-template-columns:90px 1fr"><dt>Email</dt><dd>support@staffly.example</dd><dt>Hotline</dt><dd>011 700 1234</dd><dt>WhatsApp</dt><dd>077 700 1234</dd></dl>` }));

  /* ---------- Global search ---------- */
  function searchAll(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    const has = (...v) => v.some(x => String(x || '').toLowerCase().includes(q));
    if (RF.role() === 'super') return [{ g: 'Agencies', items: Store.all('agencies').filter(a => has(a.name, a.owner, a.city, a.id)).slice(0, 6).map(a => ({ t: a.name, s: `${a.city} · ${a.id}`, href: '#/sa/agencies', ic: 'building' })) }].filter(x => x.items.length);
    const groups = [
      { g: 'Candidates', items: Store.all('candidates').filter(c => has(c.name, c.id, c.phone, c.passportNo, c.nic, c.category)).slice(0, 5).map(c => ({ t: c.name, s: `${c.id} · ${c.category} · ${c.country}`, href: '#/candidates/' + c.id, ic: 'user' })) },
      { g: 'Employers', items: Store.all('employers').filter(e => has(e.name, e.country, e.id)).slice(0, 4).map(e => ({ t: e.name, s: `${e.country} · ${e.industry}`, href: '#/employers/' + e.id, ic: 'building' })) },
      { g: 'Vacancies', items: Store.all('vacancies').filter(v => has(v.title, v.country, v.category, v.id)).slice(0, 4).map(v => ({ t: v.title, s: `${v.id} · ${v.country}`, href: '#/vacancies/' + v.id, ic: 'briefcase' })) },
      { g: 'Pages', items: RF.NAV.agency.reduce((a, g) => a.concat(g.items || [g]), []).filter(i => has(i.label)).slice(0, 4).map(i => ({ t: i.label, s: 'Go to page', href: '#/' + i.key, ic: i.icon })) }
    ];
    return groups.filter(g => g.items.length);
  }
  function bindSearch() {
    const input = $('#gs-input'), box = $('#gs-results'); let sel = -1;
    const paint = () => {
      const res = searchAll(input.value);
      if (!input.value.trim()) { box.classList.remove('open'); return; }
      box.innerHTML = res.length ? res.map(g => `<div class="sr-group">${g.g}</div>` + g.items.map(i => `<a class="sr-item" href="${i.href}">${I(i.ic, 17)}<span><div class="strong" style="font-size:13px">${esc(i.t)}</div><div class="muted" style="font-size:12px">${esc(i.s)}</div></span></a>`).join('')).join('') : `<div class="sr-empty">No results for “${esc(input.value)}”</div>`;
      box.classList.add('open'); sel = -1;
    };
    input.addEventListener('input', RF.debounce(paint, 120));
    input.addEventListener('focus', paint);
    input.addEventListener('keydown', e => {
      const items = $$('.sr-item', box);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(1, items.length); items.forEach((x, i) => x.classList.toggle('sel', i === sel)); }
      else if (e.key === 'Enter') { const t = items[Math.max(0, sel)]; if (t) { location.hash = t.getAttribute('href'); input.value = ''; box.classList.remove('open'); input.blur(); } }
      else if (e.key === 'Escape') { box.classList.remove('open'); input.blur(); }
    });
    box.addEventListener('click', e => { if (e.target.closest('.sr-item')) { input.value = ''; box.classList.remove('open'); } });
  }
  document.addEventListener('click', e => { const b = $('#gs-results'); if (b && !e.target.closest('#gsearch')) b.classList.remove('open'); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); const i = $('#gs-input'); if (i) i.focus(); }
  });
})();
