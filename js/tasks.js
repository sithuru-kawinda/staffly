/* ==========================================================
   tasks.js — tasks & follow-ups
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store, esc = RF.esc, I = RF.icon, $ = RF.$;
  const PRI = { High: 'danger', Medium: 'warning', Low: 'gray' };

  function openTask(id, preset) {
    const ex = id ? Store.find('tasks', id) : null;
    RF.openForm({
      title: ex ? 'Edit task' : 'New task', size: 'md', submitText: ex ? 'Save changes' : 'Create task',
      values: ex || Object.assign({ priority: 'Medium', status: 'To Do', assignedTo: 'S-04' }, preset || {}),
      fields: [
        { name: 'title', label: 'Task title', required: true, span: 2, placeholder: 'e.g. Follow up on police clearance' },
        { name: 'description', label: 'Description', type: 'textarea', span: 2, rows: 2 },
        { name: 'assignedTo', label: 'Assigned staff', type: 'select', required: true, options: RF.staffOpts() },
        { name: 'priority', label: 'Priority', type: 'select', required: true, options: ['High', 'Medium', 'Low'] },
        { name: 'dueDate', label: 'Due date', type: 'date', required: true },
        { name: 'status', label: 'Status', type: 'select', required: true, options: ['To Do', 'In Progress', 'Done'] },
        { name: 'candidateId', label: 'Related candidate', type: 'select', options: RF.candOpts(), empty: 'None' },
        { name: 'applicationId', label: 'Related application', type: 'select', empty: 'None', options: Store.all('applications').map(a => ({ value: a.id, label: `${a.id} · ${RF.name.cand(a.candidateId)}` })) }],
      onMount: el => { el.elements.applicationId.addEventListener('change', () => { const a = RF.q.app(el.elements.applicationId.value); if (a && !el.elements.candidateId.value) el.elements.candidateId.value = a.candidateId; }); },
      onSubmit: v => { if (ex) Store.update('tasks', ex.id, v); else Store.add('tasks', v); RF.log(`${ex ? 'updated' : 'created'} task “${v.title}”`, v.candidateId); RF.toast(ex ? 'Task updated' : 'Task created'); RF.renderSidebar(); RF.refresh(); }
    });
  }
  RF.act('task.add', d => openTask(null, d.cand ? { candidateId: d.cand } : null)); RF.act('task.edit', d => openTask(d.id));
  RF.act('task.toggle', d => { const t = Store.find('tasks', d.id), done = t.status === 'Done'; Store.update('tasks', t.id, { status: done ? 'To Do' : 'Done' }); RF.toast(done ? 'Task reopened' : 'Task completed ✓'); RF.renderSidebar(); RF.refresh(); });
  RF.act('task.delete', async d => { const t = Store.find('tasks', d.id); if (await RF.confirm({ title: 'Delete task?', message: `“${esc(t.title)}” will be removed.`, confirmText: 'Delete' })) { Store.remove('tasks', t.id); RF.toast('Task deleted'); RF.renderSidebar(); RF.refresh(); } });

  const row = t => { const od = t.status !== 'Done' && RF.daysFromNow(t.dueDate) < 0;
    return `<li><button class="act-btn" style="color:var(--${t.status === 'Done' ? 'success' : 'faint'})" data-act="task.toggle" data-id="${t.id}" aria-label="Toggle complete">${I('check-circle', 22)}</button><div class="grow"><div class="t">${esc(t.title)}</div><div class="s">${esc(RF.name.staff(t.assignedTo))}${t.candidateId ? ' · ' + esc(RF.name.cand(t.candidateId)) : ''}</div></div>${RF.badge(RF.dueLabel(t.dueDate), od ? 'danger' : RF.daysFromNow(t.dueDate) === 0 ? 'warning' : 'gray')}</li>`; };

  RF.page('tasks', { title: 'Tasks & Follow-ups', render(el) {
    const ts = Store.all('tasks'), open = ts.filter(t => t.status !== 'Done'), d = t => RF.daysFromNow(t.dueDate);
    const overdue = open.filter(t => d(t) < 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate)), soon = open.filter(t => d(t) >= 0 && d(t) <= 7).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    el.innerHTML = RF.pageHeader('Tasks & Follow-ups', 'Keep every call, document chase and employer follow-up on track.', `<button class="btn btn-primary" data-act="task.add">${I('plus', 17)} New task</button>`) +
      `<div class="kpi-grid k4">${RF.kpi({ label: 'Overdue', value: overdue.length, icon: 'alert', tone: 'red' })}${RF.kpi({ label: 'Due today', value: open.filter(t => d(t) === 0).length, icon: 'clock', tone: 'amber' })}${RF.kpi({ label: 'Due in next 7 days', value: soon.length, icon: 'calendar', tone: 'blue' })}${RF.kpi({ label: 'Completed', value: ts.filter(t => t.status === 'Done').length, icon: 'check-circle', tone: 'green' })}</div>
      <div class="grid g-2" style="margin-bottom:20px">${RF.card('Overdue', overdue.length ? `<ul class="list">${overdue.map(row).join('')}</ul>` : RF.empty('check-circle', 'Nothing overdue', 'Great work — you are all caught up.'))}${RF.card('Upcoming (next 7 days)', soon.length ? `<ul class="list">${soon.map(row).join('')}</ul>` : RF.empty('calendar', 'No upcoming tasks', 'Create a task to plan ahead.'))}</div><div id="task-table"></div>`;
    RF.table({ id: 'task', el: $('#task-table'), pageSize: 10, exportName: 'tasks', rows: () => Store.all('tasks').sort((a, b) => (a.status === 'Done') - (b.status === 'Done') || a.dueDate.localeCompare(b.dueDate)),
      search: t => [t.title, RF.name.staff(t.assignedTo), RF.name.cand(t.candidateId)].join(' '),
      filters: [{ key: 'status', label: 'Status', options: ['To Do', 'In Progress', 'Done'], test: (r, v) => r.status === v }, { key: 'pri', label: 'Priority', options: ['High', 'Medium', 'Low'], test: (r, v) => r.priority === v }, { key: 'who', label: 'Assignee', options: RF.staffOpts(), test: (r, v) => r.assignedTo === v }],
      columns: [{ key: 'title', label: 'Task', sort: r => r.title, render: r => `<span class="strong" ${r.status === 'Done' ? 'style="text-decoration:line-through;opacity:.6"' : ''}>${esc(r.title)}</span><div class="muted" style="font-size:12px">${r.id}</div>`, csv: r => r.title },
        { key: 'who', label: 'Assigned to', render: r => esc(RF.name.staff(r.assignedTo)), csv: r => RF.name.staff(r.assignedTo) }, { key: 'priority', label: 'Priority', sort: r => ({ High: 0, Medium: 1, Low: 2 })[r.priority], render: r => RF.badge(r.priority, PRI[r.priority]) },
        { key: 'dueDate', label: 'Due date', sort: r => r.dueDate, render: r => `${RF.fmtDate(r.dueDate)}${r.status !== 'Done' ? `<div style="font-size:12px;color:var(--${RF.daysFromNow(r.dueDate) < 0 ? 'danger-text' : 'muted'})">${RF.dueLabel(r.dueDate)}</div>` : ''}`, csv: r => r.dueDate, cls: 'nowrap' },
        { key: 'cand', label: 'Candidate', render: r => r.candidateId ? RF.candLink(r.candidateId) : '<span class="muted">—</span>', csv: r => RF.name.cand(r.candidateId) },
        { key: 'app', label: 'Application', render: r => r.applicationId ? `<a href="#" data-act="app.view" data-id="${r.applicationId}">${r.applicationId}</a>` : '<span class="muted">—</span>', csv: r => r.applicationId },
        { key: 'status', label: 'Status', sort: r => r.status, render: r => RF.badge(r.status) }],
      actions: r => `<span class="act-group"><button class="act-btn" style="color:var(--success-text)" data-act="task.toggle" data-id="${r.id}" title="${r.status === 'Done' ? 'Reopen' : 'Mark done'}" aria-label="Toggle done">${I(r.status === 'Done' ? 'refresh' : 'check-circle', 17)}</button><button class="act-btn" data-act="task.edit" data-id="${r.id}" title="Edit" aria-label="Edit">${I('edit', 17)}</button><button class="act-btn danger" data-act="task.delete" data-id="${r.id}" title="Delete" aria-label="Delete">${I('trash', 17)}</button></span>`,
      empty: { icon: 'check-square', title: 'No tasks', text: 'Create a task to get started.', cta: `<button class="btn btn-primary" data-act="task.add">${I('plus', 16)} New task</button>` } });
  } });
})();
