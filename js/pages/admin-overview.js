/* =========================================================
   pages/admin-overview.js — A01 ภาพรวมผู้ดูแล (FR-05, FR-06)
   • สรุปสถานการณ์วันนี้ (เวรวันนี้, ทำแล้ว, ยังไม่ทำ, รอคืนของ)
   • รายการเวรวันนี้พร้อมสถานะ
   • ทางลัดด่วนสำหรับผู้ดูแล (+ สร้างเวร, + สมาชิก, จัดการอุปกรณ์)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateWithDay, thaiDateMedium } = App.utils;

  App.pages = App.pages || {};

  App.pages.adminOverview = {
    title: 'ภาพรวมผู้ดูแล',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const today = App.utils.todayISO();
      const allDuties = App.store.listDuties();
      const todayDuties = allDuties.filter((d) => d.date === today);

      const completedToday = todayDuties.filter((d) => d.status === 'completed').length;
      const pendingToday = todayDuties.filter((d) => d.status === 'pending').length;

      // รายการอุปกรณ์รอยืนยันคืน (A07)
      const pendingReturns = App.store.listBorrows().filter((b) => b.status === 'pending_return');

      // แสดงรายการเวรวันนี้
      let todayDutiesHtml = '';
      if (todayDuties.length > 0) {
        todayDutiesHtml = todayDuties.map((d) => {
          const isDone = d.status === 'completed';
          const badge = isDone
            ? '<span class="badge badge--completed">✨ ทำแล้ว</span>'
            : '<span class="badge badge--pending">⏳ ยังไม่ทำ</span>';

          const memberNames = (d.assignedUserIds || [])
            .map((id) => {
              const u = App.store.getUserById(id);
              return u ? u.name : 'สมาชิก';
            })
            .join(', ');

          return `
            <div class="card panel" style="gap:6px;padding:12px 14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <p style="font-weight:700;font-size:.95rem;color:var(--ink-900);">${escapeHtml(d.area)}</p>
                ${badge}
              </div>
              <p class="text-sm muted">${escapeHtml(d.task)} · ${d.start} – ${d.end} น.</p>
              <p class="text-sm" style="color:var(--brand-800);font-weight:600;">👥 ผู้รับผิดชอบ: ${escapeHtml(memberNames)}</p>
            </div>`;
        }).join('');
      } else {
        todayDutiesHtml = `
          <div class="empty" style="padding:24px;">
            <p class="empty__title">ไม่มีเวรทำความสะอาดวันนี้</p>
            <p class="empty__text">วันนี้ไม่มีเวรที่กำหนดไว้ สามารถสร้างเวรใหม่ได้</p>
            <a class="btn btn--primary btn--sm" href="#/admin/duty-form">+ สร้างเวรสำหรับวันนี้</a>
          </div>`;
      }

      return `
        ${App.layout.header({ eyebrow: 'ผู้ดูแลระบบ', title: `ภาพรวม – ${thaiDateMedium(today)}`, user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- กล่องตัวเลขสรุป 4 กล่อง -->
          <section aria-labelledby="overview-stats-heading">
            <h2 class="visually-hidden" id="overview-stats-heading">ตัวเลขสรุปประจำวัน</h2>
            <div class="stat-grid">
              <div class="stat-card stat-card--highlight">
                <span class="stat-card__num">${todayDuties.length}</span>
                <span class="stat-card__label">เวรทั้งหมดวันนี้</span>
              </div>
              <div class="stat-card">
                <span class="stat-card__num" style="color:var(--ok-600);">✅ ${completedToday}</span>
                <span class="stat-card__label">ทำเวรเสร็จแล้ว</span>
              </div>
              <div class="stat-card">
                <span class="stat-card__num" style="color:var(--warn-700);">⏳ ${pendingToday}</span>
                <span class="stat-card__label">ยังไม่ได้ทำ</span>
              </div>
              <div class="stat-card ${pendingReturns.length > 0 ? 'stat-card--warning' : ''}">
                <span class="stat-card__num" style="color:var(--brand-700);">📦 ${pendingReturns.length}</span>
                <span class="stat-card__label">รอ Admin ยืนยันคืน</span>
              </div>
            </div>
          </section>

          <!-- ทางลัดด่วนของผู้ดูแล -->
          <section aria-labelledby="admin-actions-heading">
            <h2 class="section-title" id="admin-actions-heading">จัดการด่วน</h2>
            <div class="quick-grid" style="margin-top:10px;">
              <a class="quick-card" href="#/admin/duty-form">
                <span class="quick-card__icon">${App.icon('plus')}</span>
                <span>สร้างเวรใหม่</span>
              </a>
              <a class="quick-card" href="#/admin/member-form">
                <span class="quick-card__icon">${App.icon('user')}</span>
                <span>เพิ่มสมาชิก</span>
              </a>
              <a class="quick-card" href="#/admin/equipment">
                <span class="quick-card__icon">${App.icon('sparkles')}</span>
                <span>ยืนยันรับคืนของ ${pendingReturns.length > 0 ? `(${pendingReturns.length})` : ''}</span>
              </a>
              <a class="quick-card" href="#/admin/history">
                <span class="quick-card__icon">${App.icon('chart')}</span>
                <span>ประวัติทั้งหมด</span>
              </a>
            </div>
          </section>

          <!-- รายการเวรวันนี้ -->
          <section aria-labelledby="today-duties-heading">
            <div class="section-head">
              <h2 class="section-title" id="today-duties-heading">เวรทำความสะอาดวันนี้</h2>
              <a class="section-link" href="#/admin/schedules">ดูตารางทั้งหมด</a>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
              ${todayDutiesHtml}
            </div>
          </section>
        </main>

        ${App.layout.nav('overview')}`;
    },

    mount() {}
  };
})();
