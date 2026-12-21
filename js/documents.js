/* ==========================================================
   documents.js — document dashboard, preview & verification
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const eff = d => (d.expiryDate && RF.daysFromNow(d.expiryDate) < 0 && d.status !== 'Rejected' ? 'Expired' : d.status);

  function openAdd(candId) {
    RF.openForm({
      title: 'Add document', subtitle: 'Demo mode — no file is actually uploaded.', size: 'sm', submitText: 'Add document',
      values: { candidateId: candId || '' },
      fields: [
        { name: 'candidateId', label: 'Candidate', type: 'select', required: true, span: 2, options: RF.candOpts() },
        { name: 'type', label: 'Document type', type: 'select', required: true, span: 2, options: RF.DOC_TYPES },
        { name: 'expiryDate', label: 'Expiry date (if any)', type: 'date', span: 2, validate: v => v < RF.today() ? 'Expiry date is in the past' : '' },
        { name: 'fileName', label: 'File name', span: 2, placeholder: 'Leave blank to auto-generate' }],
      onSubmit: v => {
        const c = RF.q.cand(v.candidateId);
        Store.add('documents', { candidateId: v.candidateId, type: v.type, status: 'Pending', uploadDate: RF.today(), expiryDate: v.expiryDate, fileName: v.fileName || `${c.name.split(' ')[0].toLowerCase()}_${v.type.toLowerCase().replace(/[^a-z]+/g, '_')}.pdf`, size: Math.floor(200 + Math.random() * 1800) + ' KB', remarks: '' });
        RF.log(`uploaded ${v.type} for ${c.name}`, c.id, 'doc'); RF.toast('Document added — awaiting verification'); RF.refresh();
      }
    });
  }
  RF.act('doc.add', d => openAdd(d.cand));

  function setStatus(id, status, remarks) {
    const d = Store.find('documents', id);
    Store.update('documents', id, { status, remarks: remarks || '' });
    RF.log(`${status === 'Verified' ? 'verified' : status === 'Rejected' ? 'rejected' : 'reset'} ${d.type} for ${RF.name.cand(d.candidateId)}`, d.candidateId, 'doc');
    RF.toast(`Document ${status.toLowerCase()}`, status === 'Rejected' ? 'info' : 'success');
  }

  function openPreview(id) {
    const d = Store.find('documents', id), c = RF.q.cand(d.candidateId), st = eff(d);
    const stamp = { Verified: ['#12B76A', 'VERIFIED'], Rejected: ['#F04438', 'REJECTED'], Expired: ['#F79009', 'EXPIRED'], Pending: ['#98A2B3', 'PENDING'] }[st];
    RF.modal({
      title: d.type, subtitle: `${c.name} · ${d.id}`, size: 'lg',
      body: `<div class="grid g-2" style="gap:24px">
        <div class="doc-preview"><div class="doc-paper"><h5>${esc(d.type)}</h5><div class="photo"></div><div style="font-weight:600;color:#101828">${esc(c.name.toUpperCase())}</div><div>NIC: ${esc(c.nic)}</div><div>Passport: ${esc(c.passportNo)}</div><div class="ln" style="width:70%"></div><div class="ln"></div><div class="ln" style="width:90%"></div><div class="ln" style="width:60%"></div><div class="ln"></div><div class="ln" style="width:80%"></div><div class="stamp" style="color:${stamp[0]};border-color:${stamp[0]}">${stamp[1]}</div></div></div>
        <div>${RF.kvHTML([['Candidate', RF.candLink(c.id)], ['Document', esc(d.type)], ['File', esc(d.fileName) + ` <span class="muted">(${d.size})</span>`], ['Uploaded', RF.fmtDate(d.uploadDate)], ['Expiry', d.expiryDate ? RF.fmtDate(d.expiryDate) : 'No expiry'], ['Status', RF.badge(st)], ['Remarks', esc(d.remarks)]]).replace('150px', '100px')}
          <div class="mt"><h4 style="margin-bottom:10px">Verification</h4>
          <div class="field"><label for="dv-rem">Remarks ${st === 'Pending' ? '<span class="muted">(required to reject)</span>' : ''}</label><textarea class="textarea" id="dv-rem" rows="3" placeholder="e.g. Image is blurred, please re-upload">${esc(d.remarks)}</textarea><div class="err" id="dv-err"></div></div>
          <div class="row wrap" style="margin-top:12px"><button class="btn btn-primary" data-v="Verified">${I('check', 16)} Verify</button><button class="btn btn-danger" data-v="Rejected">${I('x', 16)} Reject</button>${st !== 'Pending' ? `<button class="btn" data-v="Pending">${I('refresh', 16)} Reset to pending</button>` : ''}</div></div></div></div>`,
      footer: `<button class="btn" data-dl>${I('download', 16)} Download</button><button class="btn" data-close>Close</button>`,
      onMount: (el, api) => {
        el.addEventListener('click', e => {
          const b = e.target.closest('[data-v]'); if (b) {
            const rem = $('#dv-rem', el).value.trim();
            if (b.dataset.v === 'Rejected' && !rem) { const er = $('#dv-err', el); er.textContent = 'Please add a remark explaining the rejection'; er.style.display = 'block'; er.style.color = 'var(--danger-text)'; return; }
            setStatus(d.id, b.dataset.v, b.dataset.v === 'Verified' ? '' : rem); api.close(); RF.refresh();
          }
          if (e.target.closest('[data-dl]')) { RF.download(d.fileName.replace(/\.pdf$/, '') + '.txt', `Staffly demo document\n\nCandidate: ${c.name}\nType: ${d.type}\nStatus: ${st}\n\n(No real file is stored in this prototype.)`); RF.toast('Demo file downloaded', 'info'); }
        });
      }
    });
  }
  RF.act('doc.view', d => openPreview(d.id));
  RF.act('doc.quick', d => { setStatus(d.id, d.status); RF.refresh(); });
  RF.act('doc.delete', async d => { const x = Store.find('documents', d.id); if (await RF.confirm({ title: 'Delete document?', message: `${esc(x.type)} for ${esc(RF.name.cand(x.candidateId))} will be removed.`, confirmText: 'Delete' })) { Store.remove('documents', x.id); RF.toast('Document deleted'); RF.refresh(); } });

  function render(el) {
    const docs = Store.all('documents'), n = s => docs.filter(d => eff(d) === s).length;
    el.innerHTML = RF.pageHeader('Documents', 'Collect, verify and track candidate documents and their expiry dates.', `<button class="btn btn-primary" data-act="doc.add">${I('upload', 17)} Add document</button>`) +
      `<div class="kpi-grid k5">${RF.kpi({ label: 'Total documents', value: docs.length, icon: 'file', tone: 'blue' })}${RF.kpi({ label: 'Pending verification', value: n('Pending'), icon: 'clock', tone: 'amber' })}
      ${RF.kpi({ label: 'Verified', value: n('Verified'), icon: 'check-circle', tone: 'green' })}${RF.kpi({ label: 'Rejected', value: n('Rejected'), icon: 'x-circle', tone: 'red' })}${RF.kpi({ label: 'Expired', value: n('Expired'), icon: 'alert', tone: 'gray' })}</div><div id="doc-table"></div>`;
    RF.table({
      id: 'doc', el: $('#doc-table'), pageSize: 10, exportName: 'documents', rows: () => Store.all('documents'), search: d => [d.id, d.type, RF.name.cand(d.candidateId), d.fileName].join(' '),
      filters: [{ key: 'status', label: 'Status', options: ['Pending', 'Verified', 'Rejected', 'Expired'], test: (r, v) => eff(r) === v }, { key: 'type', label: 'Type', options: RF.DOC_TYPES, test: (r, v) => r.type === v }],
      columns: [
        { key: 'cand', label: 'Candidate', sort: r => RF.name.cand(r.candidateId), render: r => RF.person(RF.name.cand(r.candidateId), r.candidateId, '#/candidates/' + r.candidateId), csv: r => RF.name.cand(r.candidateId) },
        { key: 'type', label: 'Document type', sort: r => r.type, render: r => `<div class="row"><span class="doc-thumb" style="width:30px;height:36px">${I('file', 16)}</span><div><div class="strong">${esc(r.type)}</div><div class="muted" style="font-size:12px">${esc(r.fileName)}</div></div></div>`, csv: r => r.type },
        { key: 'uploadDate', label: 'Upload date', sort: r => r.uploadDate, render: r => RF.fmtDate(r.uploadDate), cls: 'nowrap' },
        { key: 'expiryDate', label: 'Expiry date', sort: r => r.expiryDate || '9999', render: r => { if (!r.expiryDate) return '<span class="muted">—</span>'; const n2 = RF.daysFromNow(r.expiryDate); return `${RF.fmtDate(r.expiryDate)}${n2 >= 0 && n2 <= 45 ? `<div style="font-size:12px;color:var(--warning-text)">${n2} days left</div>` : ''}`; }, cls: 'nowrap' },
        { key: 'status', label: 'Verification', sort: r => eff(r), render: r => RF.badge(eff(r)), csv: r => eff(r) }],
      actions: r => `<span class="act-group"><button class="act-btn" data-act="doc.view" data-id="${r.id}" title="Preview & verify" aria-label="Preview">${I('eye', 17)}</button>${eff(r) === 'Pending' ? `<button class="act-btn" style="color:var(--success-text)" data-act="doc.quick" data-id="${r.id}" data-status="Verified" title="Quick verify" aria-label="Quick verify">${I('check-circle', 17)}</button>` : ''}<button class="act-btn danger" data-act="doc.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button></span>`,
      empty: { icon: 'file', title: 'No documents', text: 'Add candidate documents to start verification.' }
    });
  }
  RF.page('documents', { title: 'Documents', render });
})();
