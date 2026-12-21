/* ==========================================================
   app.js — bootstrap
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store;
  Store.init();
  if (Store.get('sidebar_collapsed')) document.getElementById('app').classList.add('collapsed');
  RF.renderSidebar();
  RF.renderTopbar();
  if (!location.hash || location.hash === '#' || location.hash === '#/') location.replace('#/' + (RF.role() === 'super' ? 'sa/dashboard' : 'dashboard'));
  else RF.render();
})();
