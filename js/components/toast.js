/* =========================================================
   toast.js — ข้อความแจ้งผลแบบชั่วคราว
   ใช้ aria-live="polite" ที่ #toast-root เพื่อให้ screen reader อ่าน
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const MAX_VISIBLE = 3;
  const ICONS = { success: 'check', error: 'alert', info: 'info' };

  App.toast = {
    /**
     * @param {string} message
     * @param {'success'|'error'|'info'} [type]
     * @param {number} [duration] หน่วยมิลลิวินาที
     */
    show(message, type = 'info', duration = 4200) {
      const root = document.getElementById('toast-root');
      if (!root) return;

      while (root.children.length >= MAX_VISIBLE) {
        root.firstElementChild.remove();
      }

      const toast = document.createElement('div');
      toast.className = `toast toast--${type}`;
      toast.innerHTML = `${App.icon(ICONS[type] || 'info')}<p>${App.utils.escapeHtml(message)}</p>`;
      root.appendChild(toast);

      let removed = false;
      const remove = () => {
        if (removed) return;
        removed = true;
        toast.classList.add('is-leaving');
        window.setTimeout(() => toast.remove(), 200);
      };

      toast.addEventListener('click', remove);
      window.setTimeout(remove, duration);
    }
  };
})();
