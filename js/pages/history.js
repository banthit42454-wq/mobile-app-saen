/* =========================================================
   pages/history.js — M04 ประวัติของฉัน (FR-06)
   • ตัวกรองช่วงเวลา (30 วัน, 60 วัน, ทั้งหมด)
   • สรุปสถิติผลการปฏิบัติงาน ✅ สำเร็จ ❌ ขาด (อัตรา %)
   • รายการประวัติย้อนหลัง
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateWithDay, thaiDateLong } = App.utils;

  App.pages = App.pages || {};

  let currentDays = 30; // 30, 60, 90, 0 (ทั้งหมด)

  App.pages.history = {
    title: 'ประวัติของฉัน',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const today = App.utils.todayISO();
      const allDuties = App.store.listDutiesForUser(user.id);

      // กรองเฉพาะเวรในอดีต (date < today หรือ status !== 'pending')
      const pastDuties = allDuties.filter((d) => d.date < today || d.status !== 'pending');
      pastDuties.sort((a, b) => b.date.localeCompare(a.date));

      // กรองตามช่วงเวลา
      const filtered = pastDuties.filter((d) => {
        if (!currentDays) return true;
        const diffMs = new Date(today) - new Date(d.date);
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        return diffDays <= currentDays;
      });

      const completedCount = filtered.filter((d) => d.status === 'completed').length;
      const missedCount = filtered.filter((d) => d.status === 'missed').length;
      const totalPast = completedCount + missedCount;
      const percent = totalPast > 0 ? Math.round((completedCount / totalPast) * 100) : 100;

      const listHtml = filtered.length > 0
        ? filtered.map((d) => {
            const isCompleted = d.status === 'completed';
            const badge = isCompleted
              ? '<span class="badge badge--completed">✅ ปฏิบัติแล้ว</span>'
              : '<span class="badge badge--missed">❌ ไม่ได้ปฏิบัติ</span>';

            return `
              <article class="card panel" style="gap:8px;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
                  <div>
                    <span style="font-weight:700;font-size:.92rem;color:var(--brand-800);">${thaiDateWithDay(d.date)}</span>
                    <span class="text-sm muted">· ${d.start} น.</span>
                  </div>
                  ${badge}
                </div>
                <div>
                  <p style="font-weight:700;font-size:.95rem;">${escapeHtml(d.area)}</p>
                  <p class="text-sm muted">หน้าที่: ${escapeHtml(d.task)}</p>
                  ${d.note ? `<p class="text-sm" style="margin-top:4px;color:var(--ink-700);background:var(--surface-2);padding:6px 10px;border-radius:8px;">💬 หมายเหตุ: ${escapeHtml(d.note)}</p>` : ''}
                </div>
              </article>`;
          }).join('')
        : App.layout.empty({
            icon: 'clock',
            title: 'ไม่มีประวัติในช่วงเวลานี้',
            text: 'ลองขยายช่วงเวลาในการค้นหา'
          });

      return `
        ${App.layout.header({ eyebrow: 'สมาชิก', title: 'ประวัติการปฏิบัติงาน', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- กล่องตัวกรองและสรุปสถิติ -->
          <section class="card panel">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <label class="field__label" for="history-period" style="margin:0;">ช่วงเวลา</label>
              <select class="input select" id="history-period" style="min-height:38px;padding:0 34px 0 12px;font-size:.85rem;width:auto;">
                <option value="30" ${currentDays === 30 ? 'selected' : ''}>30 วันล่าสุด</option>
                <option value="60" ${currentDays === 60 ? 'selected' : ''}>60 วันล่าสุด</option>
                <option value="90" ${currentDays === 90 ? 'selected' : ''}>90 วันล่าสุด</option>
                <option value="0"  ${currentDays === 0 ? 'selected' : ''}>ทั้งหมด</option>
              </select>
            </div>

            <!-- การ์ดสรุปผลงาน -->
            <div class="stat-grid" style="margin-top:8px;">
              <div class="stat-card stat-card--highlight">
                <span class="stat-card__num">${percent}%</span>
                <span class="stat-card__label">อัตราเข้าเวรสำเร็จ</span>
              </div>
              <div class="stat-card">
                <span class="stat-card__num" style="color:var(--ok-600);">✅ ${completedCount}</span>
                <span class="stat-card__label">ปฏิบัติแล้ว (ครั้ง)</span>
              </div>
              <div class="stat-card">
                <span class="stat-card__num" style="color:var(--danger-600);">❌ ${missedCount}</span>
                <span class="stat-card__label">ไม่ได้ปฏิบัติ (ครั้ง)</span>
              </div>
              <div class="stat-card">
                <span class="stat-card__num">${totalPast}</span>
                <span class="stat-card__label">รวมทั้งหมด (ครั้ง)</span>
              </div>
            </div>
          </section>

          <!-- รายการประวัติ -->
          <section aria-labelledby="history-list-heading">
            <h2 class="section-title" id="history-list-heading" style="margin-bottom:10px;">รายการเวรย้อนหลัง</h2>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${listHtml}
            </div>
          </section>
        </main>

        ${App.layout.nav('history')}`;
    },

    mount() {
      const select = document.getElementById('history-period');
      if (select) {
        select.addEventListener('change', (e) => {
          currentDays = Number(e.target.value);
          App.router.route();
        });
      }
    }
  };
})();
