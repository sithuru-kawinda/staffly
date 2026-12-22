/* ==========================================================
   ui.js — reusable UI building blocks
   toast · modal · confirm · forms · data table · tabs · KPI
   ========================================================== */
(function () {
  const RF = window.RF, esc = RF.esc, I = RF.icon, $ = RF.$, $$ = RF.$$;

  /* ---------- Toast ---------- */
  RF.toast = (msg, type) => {
    const t = type || 'success', root = $('#toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + t; el.setAttribute('role', 'status');
    el.innerHTML = I(t === 'error' ? 'alert' : t === 'info' ? 'info' : 'check-circle', 20) + `<span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3200);
  };

  /* ---------- Modal ---------- */
  const stack = [];
  RF.modal = opts => {
    const back = document.createElement('div');
    back.className = 'modal-back';
    const inner = `
      <div class="modal-head"><div><h3>${esc(opts.title || '')}</h3>${opts.subtitle ? `<p>${esc(opts.subtitle)}</p>` : ''}</div>
        <button type="button" class="icon-btn" data-close aria-label="Close">${I('x', 20)}</button></div>
      <div class="modal-body">${opts.body || ''}</div>
      ${opts.footer ? `<div class="modal-foot">${opts.footer}</div>` : ''}`;
    back.innerHTML = `<${opts.form ? 'form novalidate' : 'div'} class="modal ${opts.size || ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.title || 'Dialog')}">${inner}</${opts.form ? 'form' : 'div'}>`;
    $('#modal-root').appendChild(back);
    const api = { el: back.firstElementChild, back, close() { const i = stack.indexOf(api); if (i >= 0) stack.splice(i, 1); back.remove(); if (opts.onClose) opts.onClose(); } };
    stack.push(api);
    back.addEventListener('mousedown', e => { if (e.target === back && !opts.sticky) api.close(); });
    back.addEventListener('click', e => { if (e.target.closest('[data-close]')) api.close(); });
    if (opts.onMount) opts.onMount(api.el, api);
    const first = api.el.querySelector('input:not([type=hidden]),select,textarea'); if (first && !opts.noFocus) setTimeout(() => first.focus(), 30);
    return api;
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close(); });
  RF.closeModals = () => { while (stack.length) stack[stack.length - 1].close(); };

  RF.confirm = o => new Promise(res => {
    const danger = o.tone !== 'primary';
    const m = RF.modal({
      size: 'sm', title: '', sticky: false,
      body: `<div class="confirm-ico tone-${danger ? 'danger' : 'info'}">${I(danger ? 'alert' : 'info', 22)}</div>
             <h3 style="margin-bottom:6px">${esc(o.title || 'Are you sure?')}</h3><p class="muted">${o.message || ''}</p>`,
      footer: `<button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${esc(o.confirmText || 'Confirm')}</button>`,
      onMount: el => { $('.modal-head', el).style.paddingBottom = '0'; $('[data-ok]', el).addEventListener('click', () => { res(true); done = true; m.close(); }); },
      onClose: () => { if (!done) res(false); }
    });
    let done = false;
  });

  /* ---------- Forms ---------- */
  const LK_PHONE = /^(?:\+94|0)?7\d{8}$/, NIC = /^(\d{9}[VvXx]|\d{12})$/, EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function fieldHTML(f, v) {
    const val = v == null ? '' : (Array.isArray(v) ? v.join(', ') : v);
    const id = 'f_' + f.name, ph = f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : '';
    let ctl;
    if (f.type === 'select') {
      ctl = `<select class="select" id="${id}" name="${f.name}"><option value="">${esc(f.empty || 'Select…')}</option>` +
        RF.opts(f.options || []).map(o => `<option value="${esc(o.value)}"${String(o.value) === String(val) ? ' selected' : ''}>${esc(o.label)}</option>`).join('') + '</select>';
    } else if (f.type === 'textarea') {
      ctl = `<textarea class="textarea" id="${id}" name="${f.name}" rows="${f.rows || 3}"${ph}>${esc(val)}</textarea>`;
    } else if (f.type === 'checkbox') {
      return `<div class="field ${f.span === 2 ? 'span-2' : ''}"><label class="check"><input type="checkbox" name="${f.name}" ${v ? 'checked' : ''}> ${esc(f.label)}</label></div>`;
    } else {
      const t = f.type === 'tags' ? 'text' : (f.type || 'text');
      const extra = (f.min != null ? ` min="${f.min}"` : '') + (f.max != null ? ` max="${f.max}"` : '') + (f.type === 'number' ? ' step="any"' : '');
      ctl = `<input class="input" id="${id}" name="${f.name}" type="${t}" value="${esc(val)}"${ph}${extra}${f.readonly ? ' readonly' : ''}>`;
    }
    return `<div class="field ${f.span === 2 ? 'span-2' : ''}" data-field="${f.name}">
      <label for="${id}">${esc(f.label)}${f.required ? '<span class="req">*</span>' : ''}</label>${ctl}
      ${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ''}<div class="err"></div></div>`;
  }
  RF.formHTML = (def, values) => {
    values = values || {};
    const sections = def.sections || [{ fields: def.fields }];
    return sections.map((s, i) => `<div class="form-section">${s.title ? `<h4><span class="num">${i + 1}</span>${esc(s.title)}</h4>` : ''}
      <div class="form-grid">${s.fields.map(f => fieldHTML(f, values[f.name])).join('')}</div></div>`).join('');
  };
  const allFields = def => (def.sections || [{ fields: def.fields }]).reduce((a, s) => a.concat(s.fields), []);
  function readForm(form, def) {
    const out = {};
    allFields(def).forEach(f => {
      const el = form.elements[f.name]; if (!el) return;
      if (f.type === 'checkbox') out[f.name] = el.checked;
      else if (f.type === 'tags') out[f.name] = el.value.split(',').map(s => s.trim()).filter(Boolean);
      else if (f.type === 'number') out[f.name] = el.value === '' ? '' : Number(el.value);
      else out[f.name] = el.value.trim();
    });
    return out;
  }
  function validateForm(form, def, vals) {
    let first = null;
    allFields(def).forEach(f => {
      const wrap = form.querySelector(`[data-field="${f.name}"]`); if (!wrap) return;
      const v = vals[f.name]; const empty = v === '' || v == null || (Array.isArray(v) && !v.length);
      let msg = '';
      if (f.required && empty) msg = `${f.label} is required`;
      else if (!empty) {
        if (f.type === 'email' && !EMAIL.test(v)) msg = 'Enter a valid email address';
        else if (f.format === 'lk-phone' && !LK_PHONE.test(String(v).replace(/[\s-]/g, ''))) msg = 'Enter a valid Sri Lankan mobile number (e.g. 077 123 4567)';
        else if (f.format === 'nic' && !NIC.test(v)) msg = 'NIC must be 9 digits + V/X, or 12 digits';
        else if (f.type === 'number' && f.min != null && v < f.min) msg = `Must be at least ${f.min}`;
        else if (f.type === 'number' && f.max != null && v > f.max) msg = `Must be at most ${f.max}`;
        else if (f.validate) msg = f.validate(v, vals) || '';
      }
      wrap.classList.toggle('invalid', !!msg);
      wrap.querySelector('.err').textContent = msg;
      if (msg && !first) first = wrap;
    });
    if (first) { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); const c = first.querySelector('input,select,textarea'); if (c) c.focus({ preventScroll: true }); }
    return !first;
  }
  /** Opens a modal form. onSubmit(values, modal) may return false to keep it open. */
  RF.openForm = o => {
    const m = RF.modal({
      title: o.title, subtitle: o.subtitle, size: o.size || 'md', form: true, sticky: true,
      body: RF.formHTML(o, o.values),
      footer: `<button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn btn-primary">${esc(o.submitText || 'Save')}</button>`,
      onMount: (el, api) => {
        el.addEventListener('submit', e => {
          e.preventDefault();
          const vals = readForm(el, o);
          if (!validateForm(el, o, vals)) return;
          if (o.onSubmit(vals, api) !== false) api.close();
        });
        el.addEventListener('input', e => { const w = e.target.closest('.field.invalid'); if (w) { w.classList.remove('invalid'); } });
        if (o.onMount) o.onMount(el, api);
      }
    });
    return m;
  };

  /** Wire validation + submit handling onto an inline (non-modal) form element. */
  RF.bindForm = (form, def, onSubmit) => {
    form.noValidate = true;
    form.addEventListener('submit', e => { e.preventDefault(); const vals = readForm(form, def); if (validateForm(form, def, vals)) onSubmit(vals); });
    form.addEventListener('input', e => { const w = e.target.closest('.field.invalid'); if (w) w.classList.remove('invalid'); });
  };

  /* ---------- Small components ---------- */
  RF.pageHeader = (title, subtitle, actions) => `<div class="page-head"><div><h1>${esc(title)}</h1>${subtitle ? `<p>${subtitle}</p>` : ''}</div><div class="page-actions">${actions || ''}</div></div>`;
  RF.empty = (icon, title, text, cta) => `<div class="empty"><div class="ei">${I(icon || 'inbox', 26)}</div><h4>${esc(title)}</h4><p>${esc(text || '')}</p>${cta ? `<div style="margin-top:16px">${cta}</div>` : ''}</div>`;
  const KPI_TONE = { blue: ['var(--primary-50)', 'var(--primary)'], green: ['var(--success-bg)', 'var(--success-text)'], amber: ['var(--warning-bg)', 'var(--warning-text)'], red: ['var(--danger-bg)', 'var(--danger-text)'], violet: ['var(--violet-bg)', 'var(--violet-text)'], teal: ['#E0F7F9', '#0E7C86'], gray: ['var(--gray-bg)', 'var(--gray-text)'] };
  RF.kpi = k => {
    const [bg, fg] = KPI_TONE[k.tone || 'blue'];
    const tag = k.href ? `a href="${k.href}"` : 'div';
    return `<${tag} class="card kpi kpi-${k.tone || 'blue'}"><div class="kpi-top"><span class="kpi-label">${esc(k.label)}</span><span class="kpi-ico" style="background:${bg};color:${fg}">${I(k.icon || 'activity', 19)}</span></div>
      <div class="kpi-value ${k.small ? 'sm' : ''}">${k.value}</div>
      <div class="kpi-foot">${k.delta != null ? `<span class="kpi-delta ${k.delta >= 0 ? 'up' : 'down'}">${I(k.delta >= 0 ? 'up' : 'dn', 11)}${Math.abs(k.delta)}%</span> ` : ''}${esc(k.foot || '')}</div></${k.href ? 'a' : 'div'}>`;
  };
  RF.card = (title, body, o) => { o = o || {}; return `<section class="card ${o.cls || ''}"><div class="card-head"><div><h3>${title}</h3>${o.sub ? `<div class="sub">${o.sub}</div>` : ''}</div>${o.action || ''}</div><div class="card-body ${o.flush ? 'flush' : ''}">${body}</div></section>`; };
  RF.dropdown = (triggerHTML, menuHTML, o) => `<div class="dd ${o && o.cls || ''}"><button class="${o && o.btnCls || 'btn'}" data-act="dd" aria-haspopup="true">${triggerHTML}</button><div class="dd-menu">${menuHTML}</div></div>`;
  RF.act('dd', (d, el, e) => { e.stopPropagation(); const dd = el.closest('.dd'); const was = dd.classList.contains('open'); $$('.dd.open').forEach(x => x.classList.remove('open')); if (!was) dd.classList.add('open'); });

  /** Tab bar: tabs=[{key,label,count}]; calls cb(key). Returns html; bind with RF.bindTabs. */
  RF.tabsHTML = (tabs, active) => `<div class="tabs" role="tablist">${tabs.map(t => `<button class="tab ${t.key === active ? 'active' : ''}" role="tab" data-tab="${t.key}">${esc(t.label)}${t.count != null ? `<span class="n">${t.count}</span>` : ''}</button>`).join('')}</div>`;
  RF.bindTabs = (root, cb) => root.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b || !root.contains(b)) return;
    $$('[data-tab]', b.parentElement).forEach(x => x.classList.toggle('active', x === b)); cb(b.dataset.tab);
  });

  /* ---------- Data table ---------- */
  const TS = (RF._tableState = RF._tableState || {});
  RF.table = o => {
    const st = (TS[o.id] = TS[o.id] || { q: '', f: {}, page: 1, sort: null, dir: 1 });
    const root = o.el, ps = o.pageSize || 10;
    root.innerHTML = `<div class="card"><div class="toolbar">
      ${o.search ? `<div class="search-box">${I('search', 16)}<input class="input" type="search" placeholder="${esc(o.searchPlaceholder || 'Search…')}" value="${esc(st.q)}" aria-label="Search"></div>` : ''}
      ${(o.filters || []).map(f => `<select class="select" data-filter="${f.key}" aria-label="${esc(f.label)}"><option value="">${esc(f.label)}: All</option>${RF.opts(f.options).map(x => `<option value="${esc(x.value)}"${st.f[f.key] === String(x.value) ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select>`).join('')}
      <span class="sp"></span>${o.extra || ''}
      ${o.exportName ? `<button class="btn btn-sm" data-export>${I('download', 15)} Export CSV</button>` : ''}</div>
      <div class="tbl-wrap"></div><div class="pager"></div></div>`;
    const wrap = $('.tbl-wrap', root), pager = $('.pager', root);
    const filtered = () => {
      let rows = o.rows();
      const q = st.q.trim().toLowerCase();
      if (q && o.search) rows = rows.filter(r => o.search(r).toLowerCase().includes(q));
      (o.filters || []).forEach(f => { const v = st.f[f.key]; if (v) rows = rows.filter(r => f.test(r, v)); });
      if (st.sort != null) {
        const c = o.columns[st.sort], g = c.sort || (r => r[c.key]);
        rows = rows.slice().sort((a, b) => { const x = g(a), y = g(b); return (x > y ? 1 : x < y ? -1 : 0) * st.dir; });
      }
      return rows;
    };
    function update() {
      const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / ps));
      if (st.page > pages) st.page = pages;
      const slice = rows.slice((st.page - 1) * ps, st.page * ps);
      if (!rows.length) {
        const e = o.empty || {};
        wrap.innerHTML = RF.empty(e.icon || 'search', st.q || Object.values(st.f).some(Boolean) ? 'No matching results' : (e.title || 'Nothing here yet'), st.q || Object.values(st.f).some(Boolean) ? 'Try adjusting your search or filters.' : (e.text || ''), e.cta);
        pager.innerHTML = ''; pager.style.display = 'none'; return;
      }
      pager.style.display = '';
      wrap.innerHTML = `<table class="tbl cards"><thead><tr>${o.columns.map((c, i) => `<th class="${c.sort || c.sortable ? 'sortable' : ''} ${c.cls || ''}" data-col="${i}">${esc(c.label)}${st.sort === i ? `<span class="arrow">${st.dir > 0 ? '▲' : '▼'}</span>` : ''}</th>`).join('')}${o.actions ? '<th class="acts">Actions</th>' : ''}</tr></thead>
        <tbody>${slice.map(r => `<tr>${o.columns.map(c => `<td data-label="${esc(c.label)}" class="${c.cls || ''}">${c.render ? c.render(r) : esc(r[c.key])}</td>`).join('')}${o.actions ? `<td class="acts">${o.actions(r)}</td>` : ''}</tr>`).join('')}</tbody></table>`;
      const from = (st.page - 1) * ps + 1, to = Math.min(rows.length, st.page * ps);
      let btns = '';
      const nums = []; for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - st.page) <= 1) nums.push(p);
      let prev = 0; nums.forEach(p => { if (p - prev > 1) btns += '<span style="padding:6px 4px">…</span>'; btns += `<button class="pg-btn ${p === st.page ? 'active' : ''}" data-page="${p}">${p}</button>`; prev = p; });
      pager.innerHTML = `<span>Showing <b class="strong">${from}–${to}</b> of <b class="strong">${rows.length}</b></span>
        <div class="pages"><button class="pg-btn" data-page="${st.page - 1}" ${st.page === 1 ? 'disabled' : ''} aria-label="Previous">${I('left', 14)}</button>${btns}<button class="pg-btn" data-page="${st.page + 1}" ${st.page === pages ? 'disabled' : ''} aria-label="Next">${I('right', 14)}</button></div>`;
      if (o.onRender) o.onRender(root);
    }
    root.addEventListener('input', e => { if (e.target.matches('.search-box input')) { st.q = e.target.value; st.page = 1; update(); } });
    root.addEventListener('change', e => { const s = e.target.closest('[data-filter]'); if (s) { st.f[s.dataset.filter] = s.value; st.page = 1; update(); } });
    root.addEventListener('click', e => {
      const p = e.target.closest('[data-page]'); if (p && !p.disabled) { st.page = +p.dataset.page; update(); return; }
      const th = e.target.closest('th.sortable'); if (th) { const i = +th.dataset.col; st.dir = st.sort === i ? -st.dir : 1; st.sort = i; update(); return; }
      if (e.target.closest('[data-export]')) {
        const cols = o.columns.filter(c => c.csv !== false);
        RF.csv(o.exportName, cols.map(c => c.label), filtered().map(r => cols.map(c => c.csv ? c.csv(r) : r[c.key])));
      }
    });
    update();
    return { update };
  };

  /* ---------- Chart tooltip (delegated) ---------- */
  const tip = $('#tooltip');
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('[data-tip]'); if (!t) return;
    tip.innerHTML = t.getAttribute('data-tip'); tip.classList.add('show');
  });
  document.addEventListener('mousemove', e => {
    if (!tip.classList.contains('show')) return;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.min(window.innerWidth - w - 8, e.clientX + 14) + 'px';
    tip.style.top = Math.max(8, e.clientY - h - 12) + 'px';
  });
  document.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-tip]'))) tip.classList.remove('show'); });
})();
