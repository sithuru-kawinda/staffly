/* ==========================================================
   finance.js — payments, receipts (LKR)
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const TYPES = ['Registration Fee', 'Service Charge', 'Medical Fee', 'Visa Processing Fee', 'Training Fee', 'Other'];
  const nextReceipt = () => { const pre = Store.get('agency').receiptPrefix || 'RC-'; const max = Store.all('payments').reduce((m, p) => Math.max(m, parseInt((p.receiptNo || '').replace(pre, ''), 10) || 0), 0); return pre + String(max + 1).padStart(4, '0'); };

  function openPay(id) {
    const ex = id ? Store.find('payments', id) : null;
    RF.openForm({ title: ex ? 'Edit payment' : 'Record payment', size: 'md', submitText: ex ? 'Save changes' : 'Record payment', values: ex || { date: RF.today(), method: 'Cash', status: 'Paid', type: 'Service Charge' },
      fields: [
        { name: 'candidateId', label: 'Candidate', type: 'select', required: true, span: 2, options: RF.candOpts() },
        { name: 'type', label: 'Payment type', type: 'select', required: true, options: TYPES }, { name: 'amount', label: 'Amount (LKR)', type: 'number', required: true, min: 1 },
        { name: 'date', label: 'Payment / due date', type: 'date', required: true }, { name: 'method', label: 'Method', type: 'select', required: true, options: ['Cash', 'Bank Transfer', 'Card', 'Online'] },
        { name: 'status', label: 'Status', type: 'select', required: true, span: 2, options: ['Paid', 'Pending', 'Overdue'], hint: 'A receipt number is generated automatically for paid items.' }],
      onSubmit: v => {
        v.receiptNo = v.status === 'Paid' ? (ex && ex.receiptNo) || nextReceipt() : '';
        const rec = ex ? Store.update('payments', ex.id, v) : Store.add('payments', Object.assign(v, { receivedBy: 'S-07' }));
        RF.log(`${ex ? 'updated' : 'recorded'} a payment of ${RF.money(v.amount)} (${RF.name.cand(v.candidateId)})`, v.candidateId, 'pay'); RF.toast(v.status === 'Paid' ? `Payment recorded — receipt ${rec.receiptNo}` : 'Payment saved'); RF.refresh();
      } });
  }
  RF.act('pay.add', () => openPay()); RF.act('pay.edit', d => openPay(d.id));
  RF.act('pay.paid', d => { const p = Store.find('payments', d.id); Store.update('payments', p.id, { status: 'Paid', date: RF.today(), receiptNo: nextReceipt() }); RF.toast('Marked as paid — receipt generated'); RF.refresh(); });
  RF.act('pay.delete', async d => { const p = Store.find('payments', d.id); if (await RF.confirm({ title: 'Delete payment?', message: `${esc(p.id)} (${RF.money(p.amount)}) will be removed from the ledger.`, confirmText: 'Delete' })) { Store.remove('payments', p.id); RF.toast('Payment deleted'); RF.refresh(); } });

  function receiptHTML(p, standalone) {
    const ag = Store.get('agency'), c = RF.q.cand(p.candidateId);
    return `<div class="receipt"><div class="rh"><div><h2 style="font-size:20px">${esc(ag.name)}</h2><div class="small">${esc(ag.address)}<br>${esc(ag.phone)} · ${esc(ag.email)}<br>Licence ${esc(ag.licence)}</div></div>
      <div style="text-align:right"><div style="font-size:22px;font-weight:700;color:#155EEF">RECEIPT</div><div class="small">No. <b>${esc(p.receiptNo)}</b><br>Date: ${RF.fmtDate(p.date)}</div></div></div>
      <div><div class="small">Received from</div><div style="font-weight:600;color:#101828;font-size:16px">${esc(c.name)}</div><div class="small">${esc(c.id)} · NIC ${esc(c.nic)} · ${esc(c.phone)}</div></div>
      <table><thead><tr><th>Description</th><th>Method</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td>${esc(p.type)}<div class="small">Ref: ${esc(p.id)}</div></td><td>${esc(p.method)}</td><td style="text-align:right">${RF.money(p.amount)}</td></tr></tbody></table>
      <div class="total"><span>Total received</span><span>${RF.money(p.amount)}</span></div><div class="paid">PAID</div>
      <div class="row spread" style="margin-top:34px;align-items:flex-end"><div class="small">Received by: ${esc(RF.name.staff(p.receivedBy))}</div><div class="small" style="border-top:1px solid #D0D5DD;padding-top:6px;min-width:160px;text-align:center">Authorised signature</div></div>
      <p class="small" style="margin-top:22px">This is a computer-generated demo receipt. Fees are non-refundable unless stated in the service agreement.</p></div>`;
  }
  function openReceipt(id) {
    const p = Store.find('payments', id); if (!p || !p.receiptNo) { RF.toast('No receipt exists for unpaid items.', 'error'); return; }
    RF.modal({ title: 'Receipt preview', subtitle: p.receiptNo, size: 'md', body: receiptHTML(p), footer: `<button class="btn" data-close>Close</button><button class="btn" data-print>${I('printer', 16)} Print</button><button class="btn btn-primary" data-dl>${I('download', 16)} Download</button>`,
      onMount: el => {
        el.querySelector('[data-print]').addEventListener('click', () => window.print());
        el.querySelector('[data-dl]').addEventListener('click', () => {
          const css = 'body{font-family:Arial,sans-serif;background:#f2f4f7;padding:30px}.receipt{background:#fff;max-width:640px;margin:auto;padding:30px;border:1px solid #eaecf0;border-radius:12px;color:#344054}.rh{display:flex;justify-content:space-between;border-bottom:2px solid #155EEF;padding-bottom:16px;margin-bottom:18px}table{width:100%;border-collapse:collapse;margin:18px 0}th{text-align:left;font-size:12px;color:#667085;padding:8px 0;border-bottom:1px solid #eaecf0}td{padding:10px 0;border-bottom:1px solid #f2f4f7}.total{display:flex;justify-content:space-between;font-size:18px;font-weight:700}.paid{display:inline-block;border:3px solid #12B76A;color:#12B76A;font-weight:800;padding:2px 12px;border-radius:8px;transform:rotate(-6deg);margin-top:12px}.small{font-size:12px;color:#667085}.row{display:flex}.spread{justify-content:space-between}';
          RF.download(`${p.receiptNo}.html`, `<!doctype html><meta charset="utf-8"><title>${p.receiptNo}</title><style>${css}</style>${receiptHTML(p)}`, 'text/html'); RF.toast('Receipt downloaded');
        });
      } });
  }
  RF.act('rc.view', d => openReceipt(d.id));

  function payTable(el, o) {
    RF.table({ id: o.id, el, pageSize: 10, exportName: o.exportName, rows: o.rows, search: p => [p.id, p.receiptNo, p.type, RF.name.cand(p.candidateId)].join(' '),
      filters: o.filters,
      columns: [{ key: 'id', label: o.receipts ? 'Receipt no.' : 'Payment', sort: r => o.receipts ? r.receiptNo : r.id, render: r => o.receipts ? `<a class="strong" href="#" data-act="rc.view" data-id="${r.id}">${esc(r.receiptNo)}</a><div class="muted" style="font-size:12px">${r.id}</div>` : `<span class="strong">${r.id}</span>${r.receiptNo ? `<div class="muted" style="font-size:12px">${esc(r.receiptNo)}</div>` : ''}`, csv: r => r.id + (r.receiptNo ? ' / ' + r.receiptNo : '') },
        { key: 'c', label: 'Candidate', render: r => RF.person(RF.name.cand(r.candidateId), r.candidateId, '#/candidates/' + r.candidateId), sort: r => RF.name.cand(r.candidateId), csv: r => RF.name.cand(r.candidateId) },
        { key: 'type', label: 'Type', sort: r => r.type }, { key: 'amount', label: 'Amount', sort: r => r.amount, render: r => `<b class="strong">${RF.money(r.amount)}</b>`, csv: r => r.amount, cls: 'nowrap' },
        { key: 'date', label: 'Date', sort: r => r.date, render: r => RF.fmtDate(r.date), cls: 'nowrap' }, { key: 'method', label: 'Method' }, { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => `<span class="act-group">${r.receiptNo ? `<button class="act-btn" data-act="rc.view" data-id="${r.id}" title="View receipt" aria-label="View receipt">${I('receipt', 17)}</button>` : `<button class="act-btn" style="color:var(--success-text)" data-act="pay.paid" data-id="${r.id}" title="Mark as paid" aria-label="Mark as paid">${I('check-circle', 17)}</button>`}${o.receipts ? '' : `<button class="act-btn" data-act="pay.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="pay.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button>`}</span>`,
      empty: o.empty });
  }

  RF.page('payments', { title: 'Payments', render(el) {
    const ps = Store.all('payments'), paid = ps.filter(p => p.status === 'Paid'), pend = ps.filter(p => p.status !== 'Paid'), mk = RF.monthKey(RF.today());
    const months = RF.monthRange(-5, 0), byType = TYPES.map(t => ({ label: t, value: paid.filter(p => p.type === t).reduce((a, p) => a + p.amount, 0) })).filter(x => x.value);
    el.innerHTML = RF.pageHeader('Payments', 'Candidate fees and service charges. All amounts in Sri Lankan Rupees (LKR).', `<button class="btn btn-primary" data-act="pay.add">${I('plus', 17)} Record payment</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Total payments received', value: RF.money(RF.sum(paid, p => p.amount)), icon: 'dollar', tone: 'green', small: true, foot: `${paid.length} paid transactions` })}${RF.kpi({ label: 'Pending payments', value: RF.money(RF.sum(pend, p => p.amount)), icon: 'clock', tone: 'amber', small: true, foot: `${pend.length} awaiting payment` })}
      ${RF.kpi({ label: 'Collected this month', value: RF.money(RF.sum(paid.filter(p => RF.monthKey(p.date) === mk), p => p.amount)), icon: 'trending', tone: 'blue', small: true })}${RF.kpi({ label: 'Overdue', value: ps.filter(p => p.status === 'Overdue').length, icon: 'alert', tone: 'red', foot: RF.money(RF.sum(ps.filter(p => p.status === 'Overdue'), p => p.amount)) })}</div>
      <div class="grid g-21" style="margin-bottom:20px">${RF.card('Collections by month', RF.charts.bar({ labels: months.map(m => m.label), series: [{ name: 'Collected (LKR)', values: months.map(m => RF.sum(paid.filter(p => RF.monthKey(p.date) === m.key), p => p.amount)) }], height: 230, tipFmt: v => RF.money(v) }), { sub: 'Last 6 months · paid only' })}
      ${RF.card('Revenue by type', RF.charts.donut({ items: byType, center: RF.num(Math.round(RF.sum(paid, p => p.amount) / 1000)) + 'k', centerLabel: 'LKR' }))}</div><div id="pay-table"></div>`;
    payTable($('#pay-table'), { id: 'pay', exportName: 'payments', rows: () => Store.all('payments').sort((a, b) => b.date.localeCompare(a.date)),
      filters: [{ key: 'status', label: 'Status', options: ['Paid', 'Pending', 'Overdue'], test: (r, v) => r.status === v }, { key: 'type', label: 'Type', options: TYPES, test: (r, v) => r.type === v }, { key: 'method', label: 'Method', options: ['Cash', 'Bank Transfer', 'Card', 'Online'], test: (r, v) => r.method === v }],
      empty: { icon: 'card', title: 'No payments yet', text: 'Record the first payment.', cta: `<button class="btn btn-primary" data-act="pay.add">${I('plus', 16)} Record payment</button>` } });
  } });

  RF.page('receipts', { title: 'Receipts', render(el) {
    const rs = Store.all('payments').filter(p => p.receiptNo);
    el.innerHTML = RF.pageHeader('Receipts', 'Issued receipts for paid items. Preview, print or download a copy.', '') +
      `<div class="kpi-grid k3">${RF.kpi({ label: 'Receipts issued', value: rs.length, icon: 'receipt', tone: 'blue' })}${RF.kpi({ label: 'Total value', value: RF.money(RF.sum(rs, p => p.amount)), icon: 'dollar', tone: 'green', small: true })}${RF.kpi({ label: 'Latest receipt', value: rs.length ? esc(rs.slice().sort((a, b) => b.receiptNo.localeCompare(a.receiptNo))[0].receiptNo) : '—', icon: 'file', tone: 'violet', small: true })}</div><div id="rc-table"></div>`;
    payTable($('#rc-table'), { id: 'rc', receipts: true, exportName: 'receipts', rows: () => Store.all('payments').filter(p => p.receiptNo).sort((a, b) => b.receiptNo.localeCompare(a.receiptNo)),
      filters: [{ key: 'type', label: 'Type', options: TYPES, test: (r, v) => r.type === v }], empty: { icon: 'receipt', title: 'No receipts yet', text: 'Receipts are generated when a payment is marked as paid.' } });
  } });
})();
