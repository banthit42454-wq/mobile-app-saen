/* =========================================================
   app.js — Router + ตัวจัดการกลาง (SPA Hash Routing)
   รองรับเส้นทางทุกหน้าตาม Design.md (S01, M01–M08, A01–A07)
   ========================================================= */
(function () {
  'use strict';

  const App = window.App;
  const BASE_TITLE = 'ระบบจัดตารางเวรทำความสะอาด';

  /* ---------- หน้า 404 ---------- */
  const notFoundPage = {
    title: 'ไม่พบหน้า',
    render() {
      const user = App.store.getUser();
      const homeHref = user && user.role === 'admin' ? '#/admin/overview' : '#/home';
      return `
        ${App.layout.header({ title: 'ไม่พบหน้า', user })}
        <main class="app-main app-main--plain" id="main" tabindex="-1">
          ${App.layout.empty({
            icon: 'alert',
            title: 'ไม่พบหน้าที่ต้องการ',
            text: 'ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกนำออกจากระบบแล้ว',
            actionHtml: `<a class="btn btn--primary btn--sm" href="${homeHref}">กลับหน้าหลัก</a>`
          })}
        </main>
        ${user ? App.layout.nav(user.role === 'admin' ? 'overview' : 'home') : ''}`;
    }
  };

  /* ---------- แปลง hash เป็น route ---------- */
  function matchHash(hash) {
    const path = String(hash || '').replace(/^#/, '');
    if (path === '' || path === '/') return { page: 'login', params: {} };

    let segments;
    try {
      segments = path.split('/').filter(Boolean).map(decodeURIComponent);
    } catch (error) {
      return { page: 'notFound', params: {} };
    }

    const [first, second, third] = segments;

    // S01: เข้าสู่ระบบ
    if (first === 'login') return { page: 'login', params: {} };

    // M01: หน้าแรกสมาชิก
    if (first === 'home') return { page: 'home', params: {} };

    // M02: ตารางเวรของฉัน
    if (first === 'schedule') return { page: 'schedule', params: {} };

    // M03: รายละเอียดเวรและบันทึกผล
    if (first === 'duty' && second) {
      return { page: 'dutyDetail', params: { id: second } };
    }

    // M04: ประวัติของฉัน
    if (first === 'history') return { page: 'history', params: {} };

    // M05: การแจ้งเตือน
    if (first === 'notifications') return { page: 'notifications', params: {} };

    // M06 & M07: อุปกรณ์ & ฟอร์มยืม
    if (first === 'equipment') {
      if (segments.length === 1) return { page: 'equipment', params: {} };
      if (segments.length === 3 && third === 'borrow') {
        return { page: 'borrow', params: { id: second } };
      }
    }

    // M08: รายการที่ฉันยืม / แจ้งคืน
    if (first === 'my-borrows') return { page: 'myBorrows', params: {} };

    // ---------- ส่วนผู้ดูแลระบบ (Admin) ----------
    if (first === 'admin') {
      if (!second || second === 'overview') return { page: 'adminOverview', params: {} };
      if (second === 'members') return { page: 'adminMembers', params: {} };
      if (second === 'member-form') return { page: 'adminMemberForm', params: { id: third || null } };
      if (second === 'schedules') return { page: 'adminSchedules', params: {} };
      if (second === 'duty-form') return { page: 'adminDutyForm', params: { id: third || null } };
      if (second === 'history') return { page: 'adminHistory', params: {} };
      if (second === 'equipment') return { page: 'adminEquipment', params: {} };
    }

    return { page: 'notFound', params: {} };
  }

  function replaceHash(hash) {
    if (window.location.hash === hash) return;
    try {
      window.history.replaceState(null, '', hash);
    } catch (error) {
      window.location.hash = hash;
    }
  }

  function go(hash) {
    if (window.location.hash === hash) {
      route();
    } else {
      window.location.hash = hash;
    }
  }

  /* ---------- แมปชื่อหน้ากับ Object จัดการ ---------- */
  function getPage(pageName) {
    const pages = {
      login: App.pages.login,
      home: App.pages.home,
      schedule: App.pages.schedule,
      dutyDetail: App.pages.dutyDetail,
      history: App.pages.history,
      notifications: App.pages.notifications,
      equipment: App.pages.equipmentList,
      borrow: App.pages.borrowForm,
      myBorrows: App.pages.myBorrows,
      adminOverview: App.pages.adminOverview,
      adminMembers: App.pages.adminMembers,
      adminMemberForm: App.pages.adminMemberForm,
      adminSchedules: App.pages.adminSchedules,
      adminDutyForm: App.pages.adminDutyForm,
      adminHistory: App.pages.adminHistory,
      adminEquipment: App.pages.adminEquipment,
      notFound: notFoundPage
    };
    return pages[pageName] || notFoundPage;
  }

  /* ---------- วาดหน้า ---------- */
  function render(pageName, params) {
    const page = getPage(pageName);
    const appRoot = document.getElementById('app');

    appRoot.innerHTML = page.render(params || {});
    window.scrollTo(0, 0);
    document.title = `${page.title} · ${BASE_TITLE}`;

    if (typeof page.mount === 'function') {
      page.mount(params || {});
    }

    const heading = document.querySelector('[data-page-title]');
    if (heading) heading.focus({ preventScroll: true });
  }

  /* ---------- ตรวจสิทธิ์แล้วเลือกหน้า (Route Guard) ---------- */
  function route() {
    const parsed = matchHash(window.location.hash);
    const user = App.store.getUser();

    let page = parsed.page;
    let params = parsed.params;

    // ถ้ายังไม่ได้ล็อกอิน ให้บังคับไปที่หน้า Login
    if (!user) {
      if (page !== 'login') {
        page = 'login';
        params = {};
        replaceHash('#/login');
      }
    } else {
      // ถ้าล็อกอินแล้วแต่เปิดหน้า Login ให้เด้งไปหน้าแรกตามบทบาท
      if (page === 'login') {
        page = user.role === 'admin' ? 'adminOverview' : 'home';
        params = {};
        replaceHash(user.role === 'admin' ? '#/admin/overview' : '#/home');
      }
      // ป้องกันสิทธิ์: สมาชิกทั่วไปไม่สามารถเข้าถึงหน้า Admin
      else if (user.role !== 'admin' && page.startsWith('admin')) {
        App.toast.show('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น', 'error');
        page = 'home';
        params = {};
        replaceHash('#/home');
      }
      // ผู้ดูแลระบบเข้าหน้าของสมาชิก
      else if (user.role === 'admin' && (page === 'home' || page === 'myBorrows')) {
        page = 'adminOverview';
        params = {};
        replaceHash('#/admin/overview');
      }
    }

    render(page, params);
  }

  /* ---------- ตัวจัดการคลิกทั้งแอป (Global Event Delegation) ---------- */
  document.addEventListener('click', (event) => {
    // ปุ่มออกจากระบบ
    const logoutButton = event.target.closest('[data-logout]');
    if (logoutButton) {
      event.preventDefault();
      App.store.logout();
      App.toast.show('ออกจากระบบจำลองแล้ว', 'info');
      go('#/login');
      return;
    }
  });

  /* ---------- เริ่มทำงาน ---------- */
  window.addEventListener('hashchange', route);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', route);
  } else {
    route();
  }

  App.router = { route, go };
})();
