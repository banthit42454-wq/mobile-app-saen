/* =========================================================
   pages/admin-history.js — A06 ประวัติการปฏิบัติงานทั้งหมด (FR-06)
   • ตัวกรองสมาชิก / ช่วงเวลา / สถานะ
   • ตัวเลขสรุปภาพรวม ✅ ปฏิบัติแล้ว ❌ ไม่ได้ปฏิบัติ
   • รายการประวัติย้อนหลังของสมาชิกทุกคน
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateWithDay } = App.utils;

  App.pages = App.pages || {};

  let filterMemberId = 'all';
  let filterStatus = 'all';
  let filterPeriod = 'month';

  App.pages.adminHistory = {
    title: 'ประวัติการปฏิบัติงานทั้งหมด',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const allDuties = App.store.listDuties();
      const allMembers = App.store.listUsers().filter((u) => u.role === 'member');
      const today = App.utils.todayISO();

      // กรองประวัติย้อนหลัง
      const pastDuties = allDuties.filter((d) => d.date <= today || d.status !== 'pending');
      pastDuties.sort((a, b) => b.date.localeCompare(a.date));

      const filtered = pastDuties.filter((d) => {
        if (filterMemberId !== 'all' && !(d.assignedUserIds || []).includes(filterMemberId)) {
          return false;
        }
        if (filterStatus !== 'all' && d.status !== filterStatus) {
          return false;
        }
        if (filterPeriod === 'month') {
          const diffMs = new Date(today) - new Date(d.date);
          const diffDays = diffMs / (1000 * 60 * 60 * 24);
          if (diffDays > 30) return false;
        }
        return true;
      });

      const completedCount = filtered.filter((d) => d.status === 'completed').length;
      const missedCount = filtered.filter((d) => d.status === 'missed').length;

      const memberOptions = ['all', ...allMembers.map((m) => m.id)].map((id) => {
        const label = id === 'all' ? 'สมาชิกทุกคน' : (App.store.getUserById(id) || {}).name;
        return `<option value="${escapeHtml(id)}" ${filterMemberId === id ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      }).join('');

      const listHtml = filtered.length > 0
        ? filtered.map((d) => {
            const isCompleted = d.status === 'completed';
            const badge = isCompleted
              ? '<span class="badge badge--completed">✅ ทำแล้ว</span>'
              : '<span class="badge badge--missed">❌ ไม่ได้ทำ</span>';

            const members = (d.assignedUserIds || []).map((id) => {
              const u = App.store.getUserById(id);
              return u ? u.name.split(' ')[0] : 'สมาชิก';
            }).join(', ');

            return `
              <article class="card panel" style="gap:6px;padding:12px 14px;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                  <div>
                    <span style="font-weight:700;font-size:.92rem;color:var(--brand-800);">${thaiDateWithDay(d.date)}</span>
                    <span class="text-sm muted">· ${d.start} น.</span>
                  </div>
                  ${badge}
                </div>
                <div>
                  <p style="font-weight:700;font-size:.95rem;">${escapeHtml(d.area)} • <span style="font-weight:normal;color:var(--ink-700);">${escapeHtml(d.task)}</span></p>
                  <p class="text-sm" style="color:var(--brand-700);font-weight:600;">👥 สมาชิก: ${escapeHtml(members)}</p>
                  ${d.note ? `<p class="text-sm" style="margin-top:4px;color:var(--ink-700);background:var(--surface-2);padding:4px 8px;border-radius:6px;">💬 หมายเหตุ: ${escapeHtml(d.note)}</p>` : ''}
                </div>
              </article>`;
          }).join('')
        : App.layout.empty({
            icon: 'clock',
            title: 'ไม่พบรายการประวัติ',
            text: 'ไม่มีข้อมูลตามตัวกรองที่เลือก'
          });

      return `
        ${App.layout.header({ eyebrow: 'ผู้ดูแลระบบ', title: 'ประวัติทั้งหมด', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- ตัวกรอง 3 ส่วน -->
          <section class="card panel" style="gap:10px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="field">
                <label class="field__label" for="history-member-filter">สมาชิก</label>
                <select class="input select" id="history-member-filter" style="min-height:38px;padding:0 30px 0 10px;font-size:.84rem;">
                  ${memberOptions}
                </select>
              </div>
              <div class="field">
                <label class="field__label" for="history-status-filter">สถานะ</label>
                <select class="input select" id="history-status-filter" style="min-height:38px;padding:0 30px 0 10px;font-size:.84rem;">
                  <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>สถานะทั้งหมด</option>
                  <option value="completed" ${filterStatus === 'completed' ? 'selected' : ''}>✅ ปฏิบัติแล้ว</option>
                  <option value="missed" ${filterStatus === 'missed' ? 'selected' : ''}>❌ ไม่ได้ปฏิบัติ</option>
                </select>
              </div>
            </div>

            <!-- กล่องสรุปผล -->
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--surface-2);border-radius:10px;margin-top:2px;">
              <span class="text-sm" style="font-weight:700;">ผลสรุป:</span>
              <div style="display:flex;gap:12px;font-size:.85rem;font-weight:700;">
                <span style="color:var(--ok-600);">✅ ทำแล้ว ${completedCount}</span>
                <span style="color:var(--danger-600);">❌ ขาด ${missedCount}</span>
                <span class="muted">รวม ${filtered.length} รายการ</span>
              </div>
            </div>
          </section>

          <!-- รายการประวัติ -->
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${listHtml}
          </div>
        </main>

        ${App.layout.nav('history')}`;
    },

    mount() {
      const memberSel = document.getElementById('history-member-filter');
      const statusSel = document.getElementById('history-status-filter');

      if (memberSel) {
        memberSel.addEventListener('change', (e) => {
          filterMemberId = e.target.value;
          App.router.route();
        });
      }
      if (statusSel) {
        statusSel.addEventListener('change', (e) => {
          filterStatus = e.target.value;
          App.router.route();
        });
      }
    }
  };
})();
