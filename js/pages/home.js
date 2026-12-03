/* =========================================================
   pages/home.js — M01 หน้าแรกสมาชิก (FR-04, FR-07, NFR-02)
   • ทักทาย + แสดงเวรถัดไปทันที
   • ทางลัดไปตารางเวร / ยืมของ
   • แจ้งเตือนล่าสุด
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateWithDay, thaiDateMedium } = App.utils;

  App.pages = App.pages || {};

  App.pages.home = {
    title: 'หน้าแรก',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const nextDuty = App.store.getNextDutyForUser(user.id);
      const notifications = App.store.listNotifications(user.id).slice(0, 3);
      const activeBorrows = App.store.listBorrows(user.id).filter((b) => b.status === 'active' || b.status === 'overdue');

      // การ์ดเวรถัดไป
      let nextDutyHtml = '';
      if (nextDuty) {
        const isDone = nextDuty.status === 'completed';
        const statusBadge = isDone
          ? '<span class="badge badge--completed">✅ ปฏิบัติแล้ว</span>'
          : '<span class="badge badge--pending">⏳ ยังไม่ปฏิบัติ</span>';

        // รายชื่อผู้ร่วมเวร
        const coWorkers = (nextDuty.assignedUserIds || [])
          .filter((id) => id !== user.id)
          .map((id) => {
            const u = App.store.getUserById(id);
            return u ? u.name.split(' ')[0] : '';
          })
          .filter(Boolean);

        nextDutyHtml = `
          <div class="duty-card duty-card--hero">
            <div class="duty-card__header">
              <div>
                <span class="duty-card__date">📅 ${thaiDateWithDay(nextDuty.date)}</span>
                <span class="duty-card__time">· ${nextDuty.start} – ${nextDuty.end} น.</span>
              </div>
              ${statusBadge}
            </div>
            <div>
              <p class="duty-card__area">พื้นที่: <strong>${escapeHtml(nextDuty.area)}</strong></p>
              <p class="duty-card__task">หน้าที่: <strong>${escapeHtml(nextDuty.task)}</strong></p>
              ${coWorkers.length > 0 ? `<p class="duty-card__assigned">ร่วมกับ: ${escapeHtml(coWorkers.join(', '))}</p>` : ''}
            </div>
            <div class="duty-card__footer">
              <a class="btn btn--primary btn--sm btn--block" href="#/duty/${encodeURIComponent(nextDuty.id)}">
                ${isDone ? '✨ ดูผลการทำเวร' : 'บันทึกผลการทำเวร 📝'}
              </a>
            </div>
          </div>`;
      } else {
        nextDutyHtml = `
          <div class="empty">
            <div class="empty__icon" aria-hidden="true">${App.icon('calendar')}</div>
            <p class="empty__title">ไม่มีเวรที่ต้องทำในเร็วๆ นี้ 🍃</p>
            <p class="empty__text">คุณไม่มีตารางเวรที่ค้างอยู่ สามารถตรวจสอบตารางเวรทั้งหมดได้</p>
            <a class="btn btn--ghost btn--sm" href="#/schedule">ดูตารางเวรทั้งหมด</a>
          </div>`;
      }

      // แจ้งเตือนล่าสุด
      const notiItemsHtml = notifications.length > 0
        ? notifications.map((noti) => `
            <li class="noti-card ${noti.read ? '' : 'is-unread'}" data-noti-id="${escapeHtml(noti.id)}"
                onclick="window.location.hash='${noti.link || '#/notifications'}'">
              <div class="noti-dot ${noti.read ? 'noti-dot--read' : ''}" aria-hidden="true"></div>
              <div class="noti-card__content">
                <p class="noti-card__title">${escapeHtml(noti.title)}</p>
                <p class="noti-card__msg">${escapeHtml(noti.message)}</p>
                <p class="noti-card__time">🕒 ${escapeHtml(noti.time)}</p>
              </div>
            </li>`).join('')
        : '<p class="text-sm muted" style="padding: 10px 0;">ไม่มีการแจ้งเตือนใหม่</p>';

      return `
        ${App.layout.header({ eyebrow: '🌱 ระบบจัดตารางเวรทำความสะอาด', title: `สวัสดี, ${user.name.split(' ')[0]} ✨`, user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- กล่องเวรถัดไป -->
          <section aria-labelledby="next-duty-heading">
            <div class="section-head">
              <h2 class="section-title" id="next-duty-heading">เวรถัดไปของคุณ</h2>
              <a class="section-link" href="#/schedule">ดูทั้งหมด</a>
            </div>
            <div style="margin-top: 10px;">
              ${nextDutyHtml}
            </div>
          </section>

          <!-- ทางลัด -->
          <section aria-labelledby="shortcuts-heading">
            <h2 class="section-title" id="shortcuts-heading">ทางลัด</h2>
            <div class="quick-grid" style="margin-top: 10px;">
              <a class="quick-card" href="#/schedule">
                <span class="quick-card__icon">${App.icon('calendar')}</span>
                <span>ตารางเวร</span>
              </a>
              <a class="quick-card" href="#/equipment">
                <span class="quick-card__icon">${App.icon('sparkles')}</span>
                <span>ยืมอุปกรณ์</span>
              </a>
              <a class="quick-card" href="#/my-borrows">
                <span class="quick-card__icon">${App.icon('clock')}</span>
                <span>ของที่ยืม ${activeBorrows.length > 0 ? `(${activeBorrows.length})` : ''}</span>
              </a>
              <a class="quick-card" href="#/history">
                <span class="quick-card__icon">${App.icon('chart')}</span>
                <span>ประวัติของฉัน</span>
              </a>
            </div>
          </section>

          <!-- แจ้งเตือนล่าสุด -->
          <section aria-labelledby="recent-noti-heading">
            <div class="section-head">
              <h2 class="section-title" id="recent-noti-heading">แจ้งเตือนล่าสุด</h2>
              <a class="section-link" href="#/notifications">ดูทั้งหมด</a>
            </div>
            <ul class="noti-list" style="margin-top: 10px;">
              ${notiItemsHtml}
            </ul>
          </section>
        </main>

        ${App.layout.nav('home')}`;
    },

    mount() {
      // เมื่อคลิกการแจ้งเตือน ให้ทำเครื่องหมายว่าอ่านแล้วใน store
      document.querySelectorAll('[data-noti-id]').forEach((el) => {
        el.addEventListener('click', () => {
          App.store.markNotificationRead(el.dataset.notiId);
        });
      });
    }
  };
})();
