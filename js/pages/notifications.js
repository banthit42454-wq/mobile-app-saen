/* =========================================================
   pages/notifications.js — M05 การแจ้งเตือน (FR-07)
   • แจ้งเตือนเวรทำความสะอาดและการยืม-คืนอุปกรณ์
   • จุดสถานะ ● ยังไม่อ่าน, ○ อ่านแล้ว
   • ปุ่มทำเครื่องหมายอ่านทั้งหมด
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml } = App.utils;

  App.pages = App.pages || {};

  App.pages.notifications = {
    title: 'การแจ้งเตือน',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const notifications = App.store.listNotifications(user.id);
      const unreadCount = App.store.getUnreadNotificationCount(user.id);

      const itemsHtml = notifications.length > 0
        ? notifications.map((n) => `
            <li class="noti-card ${n.read ? '' : 'is-unread'}" data-noti-id="${escapeHtml(n.id)}"
                data-noti-link="${escapeHtml(n.link || '#/home')}">
              <div class="noti-dot ${n.read ? 'noti-dot--read' : ''}" aria-hidden="true"></div>
              <div class="noti-card__content">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <h2 class="noti-card__title" style="margin:0;">${escapeHtml(n.title)}</h2>
                  ${!n.read ? '<span class="badge badge--low" style="font-size:.65rem;">ใหม่</span>' : ''}
                </div>
                <p class="noti-card__msg">${escapeHtml(n.message)}</p>
                <p class="noti-card__time">🕒 ${escapeHtml(n.time)}</p>
              </div>
            </li>`).join('')
        : App.layout.empty({
            icon: 'bell',
            title: 'ไม่มีการแจ้งเตือน',
            text: 'คุณได้รับการแจ้งเตือนครบถ้วนแล้ว'
          });

      return `
        ${App.layout.header({ eyebrow: 'สมาชิก', title: 'การแจ้งเตือน', backHref: '#/home', user })}

        <main class="app-main" id="main" tabindex="-1">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <p class="text-sm muted">
              ยังไม่อ่าน <strong>${unreadCount}</strong> รายการ
            </p>
            ${unreadCount > 0 ? `
              <button type="button" class="btn btn--ghost btn--sm" id="btn-mark-all-read">
                อ่านทั้งหมดแล้ว
              </button>` : ''}
          </div>

          <ul class="noti-list">
            ${itemsHtml}
          </ul>
        </main>

        ${App.layout.nav('home')}`;
    },

    mount() {
      const user = App.store.getUser();
      if (!user) return;

      const markAllBtn = document.getElementById('btn-mark-all-read');
      if (markAllBtn) {
        markAllBtn.addEventListener('click', () => {
          App.store.markAllNotificationsRead(user.id);
          App.toast.show('ทำเครื่องหมายอ่านการแจ้งเตือนทั้งหมดแล้ว', 'info');
          App.router.route();
        });
      }

      document.querySelectorAll('[data-noti-id]').forEach((el) => {
        el.addEventListener('click', () => {
          const id = el.dataset.notiId;
          const link = el.dataset.notiLink;
          App.store.markNotificationRead(id);
          window.location.hash = link;
        });
      });
    }
  };
})();
