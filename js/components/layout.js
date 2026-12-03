/* =========================================================
   layout.js — ชิ้นส่วนโครงหน้า (header / bottom nav / empty)
   รองรับทั้งบทบาทสมาชิก (Member) และผู้ดูแลระบบ (Admin) ตาม Design.md
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, initial } = App.utils;

  const MEMBER_NAV_ITEMS = [
    { key: 'home',      icon: 'home',      label: 'หน้าแรก',   href: '#/home' },
    { key: 'schedule',  icon: 'calendar',  label: 'ตารางเวร', href: '#/schedule' },
    { key: 'equipment', icon: 'sparkles',  label: 'อุปกรณ์',   href: '#/equipment' },
    { key: 'history',   icon: 'clock',     label: 'ประวัติ',   href: '#/history' }
  ];

  const ADMIN_NAV_ITEMS = [
    { key: 'overview',  icon: 'chart',     label: 'ภาพรวม',   href: '#/admin/overview' },
    { key: 'schedules', icon: 'calendar',  label: 'ตารางเวร', href: '#/admin/schedules' },
    { key: 'members',   icon: 'users',     label: 'สมาชิก',    href: '#/admin/members' },
    { key: 'history',   icon: 'clock',     label: 'ประวัติ',   href: '#/admin/history' },
    { key: 'equipment', icon: 'sparkles',  label: 'อุปกรณ์',   href: '#/admin/equipment' }
  ];

  App.layout = {
    /**
     * แถบหัวเรื่อง + กระดิ่งแจ้งเตือน + แถบข้อมูลจำลอง
     */
    header({ eyebrow = '', title, backHref = '', user = null }) {
      const backButton = backHref
        ? `<a class="icon-btn app-header__back" href="${backHref}" aria-label="ย้อนกลับ">${App.icon('back')}</a>`
        : '';

      const userChip = user
        ? `<span class="user-chip" title="${escapeHtml(user.name)} (${user.role === 'admin' ? 'ผู้ดูแล' : 'สมาชิก'})">
             <span class="user-chip__avatar" aria-hidden="true">${escapeHtml(initial(user.name))}</span>
             <span class="user-chip__name">${escapeHtml(user.name.split(' ')[0])}</span>
           </span>`
        : '';

      // กระดิ่งแจ้งเตือนพร้อมจำนวนตัวเลขที่ยังไม่อ่าน สำหรับสมาชิก (FR-07, Wireframe M01)
      let notiBtn = '';
      if (user && user.role !== 'admin') {
        const unreadCount = App.store.getUnreadNotificationCount(user.id);
        notiBtn = `
          <a class="icon-btn header-noti-btn" href="#/notifications" aria-label="การแจ้งเตือน ${unreadCount > 0 ? `(${unreadCount} รายการใหม่)` : ''}">
            ${App.icon('bell')}
            ${unreadCount > 0 ? `<span class="noti-badge" aria-hidden="true">${unreadCount > 9 ? '9+' : unreadCount}</span>` : ''}
          </a>`;
      }

      return `
        <header class="app-header">
          <div class="app-header__row">
            ${backButton}
            <div class="app-header__titles">
              ${eyebrow ? `<p class="app-header__eyebrow">${escapeHtml(eyebrow)}</p>` : ''}
              <h1 class="app-header__title" data-page-title tabindex="-1">${escapeHtml(title)}</h1>
            </div>
            <div class="app-header__aside">
              ${notiBtn}
              ${userChip}
              <button type="button" class="icon-btn" data-logout aria-label="ออกจากระบบ" title="ออกจากระบบ">
                ${App.icon('logout')}
              </button>
            </div>
          </div>
          <p class="sim-banner">
            ${App.icon('info')}
            <span><strong>ข้อมูลจำลอง (Frontend Mock)</strong> · บันทึกในเบราว์เซอร์ชั่วคราว ยังไม่มี Backend หรือฐานข้อมูลจริง</span>
          </p>
        </header>`;
    },

    /**
     * เมนูนำทางด้านล่าง (Bottom Navigation)
     * สมาชิก: 4 เมนู (หน้าแรก, ตารางเวร, อุปกรณ์, ประวัติ)
     * ผู้ดูแล: 5 เมนู (ภาพรวม, ตารางเวร, สมาชิก, ประวัติ, อุปกรณ์) ตาม Design.md
     */
    nav(active) {
      const user = App.store.getUser();
      const isAdmin = user && user.role === 'admin';
      const navItems = isAdmin ? ADMIN_NAV_ITEMS : MEMBER_NAV_ITEMS;

      const items = navItems.map((item) => {
        const isActive = item.key === active;
        return `
          <li>
            <a class="nav-item ${isActive ? 'is-active' : ''}" href="${item.href}"
               ${isActive ? 'aria-current="page"' : ''}>
              ${App.icon(item.icon)}
              <span class="nav-item__label">${item.label}</span>
            </a>
          </li>`;
      }).join('');

      return `
        <nav class="bottom-nav ${isAdmin ? 'bottom-nav--admin' : ''}" aria-label="เมนูหลัก">
          <ul>${items}</ul>
        </nav>`;
    },

    /** กล่องสถานะว่าง */
    empty({ icon = 'search', title, text = '', actionHtml = '' }) {
      return `
        <div class="empty">
          <div class="empty__icon" aria-hidden="true">${App.icon(icon)}</div>
          <p class="empty__title">${escapeHtml(title)}</p>
          ${text ? `<p class="empty__text">${escapeHtml(text)}</p>` : ''}
          ${actionHtml}
        </div>`;
    }
  };
})();
