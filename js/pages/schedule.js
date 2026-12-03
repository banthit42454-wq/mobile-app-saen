/* =========================================================
   pages/schedule.js — M02 ตารางเวรของฉัน & M03 รายละเอียดเวรและบันทึกผล
   (FR-03, FR-04, FR-05, NFR-04, NFR-05)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateLong, thaiDateWithDay, todayISO } = App.utils;

  App.pages = App.pages || {};

  /* สถานะตัวกรองใน M02 */
  let currentFilter = 'upcoming'; // 'upcoming' | 'all' | 'completed'

  /* =========================================================
     M02 — ตารางเวรของฉัน
     ========================================================= */
  App.pages.schedule = {
    title: 'ตารางเวรของฉัน',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const today = todayISO();
      const allUserDuties = App.store.listDutiesForUser(user.id);

      // เรียงลำดับตามวันที่
      allUserDuties.sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start));

      // กรองตามตัวกรอง
      const filtered = allUserDuties.filter((duty) => {
        if (currentFilter === 'upcoming') {
          return duty.date >= today;
        }
        if (currentFilter === 'completed') {
          return duty.status === 'completed';
        }
        return true;
      });

      const filterChips = [
        { key: 'upcoming', label: '🌱 ที่จะถึง' },
        { key: 'all', label: 'ทั้งหมด' },
        { key: 'completed', label: '✨ ปฏิบัติแล้ว' }
      ].map((f) => `
        <button type="button" class="chip ${currentFilter === f.key ? 'is-active' : ''}"
                data-schedule-filter="${f.key}">
          ${f.label}
        </button>`).join('');

      let dutyListHtml = '';
      if (filtered.length > 0) {
        dutyListHtml = filtered.map((duty) => {
          const isDone = duty.status === 'completed';
          const isMissed = duty.status === 'missed';
          let statusBadge = '<span class="badge badge--pending">⏳ ยังไม่ปฏิบัติ</span>';
          if (isDone) statusBadge = '<span class="badge badge--completed">✅ ปฏิบัติแล้ว</span>';
          if (isMissed) statusBadge = '<span class="badge badge--missed">❌ ไม่ได้ปฏิบัติ</span>';

          const coWorkers = (duty.assignedUserIds || [])
            .filter((id) => id !== user.id)
            .map((id) => {
              const u = App.store.getUserById(id);
              return u ? u.name.split(' ')[0] : '';
            })
            .filter(Boolean);

          return `
            <a class="duty-card" href="#/duty/${encodeURIComponent(duty.id)}" style="display:flex;">
              <div class="duty-card__header">
                <div>
                  <span class="duty-card__date">${thaiDateWithDay(duty.date)}</span>
                  <span class="duty-card__time">· ${duty.start} น.</span>
                </div>
                ${statusBadge}
              </div>
              <div>
                <p class="duty-card__area">${escapeHtml(duty.area)} • <span style="font-weight:normal;color:var(--ink-700);">${escapeHtml(duty.task)}</span></p>
                ${coWorkers.length > 0 ? `<p class="duty-card__assigned">ร่วมกับ: ${escapeHtml(coWorkers.join(', '))}</p>` : ''}
              </div>
              <div class="duty-card__footer">
                <span class="text-sm muted">แตะเพื่อดูรายละเอียด / บันทึกผล</span>
                <span style="color:var(--brand-700);font-weight:700;">&gt;</span>
              </div>
            </a>`;
        }).join('');
      } else {
        dutyListHtml = App.layout.empty({
          icon: 'calendar',
          title: 'ไม่พบรายการเวร',
          text: currentFilter === 'upcoming' ? 'ไม่มีเวรที่ต้องทำในอนาคต' : 'ไม่มีเวรในหมวดนี้'
        });
      }

      return `
        ${App.layout.header({ eyebrow: 'สมาชิก', title: 'ตารางเวรของฉัน', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- ตัวกรอง -->
          <div class="filter-chips" role="toolbar" aria-label="กรองรายการเวร">
            ${filterChips}
          </div>

          <!-- รายการเวร -->
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${dutyListHtml}
          </div>
        </main>

        ${App.layout.nav('schedule')}`;
    },

    mount() {
      document.querySelectorAll('[data-schedule-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentFilter = btn.dataset.scheduleFilter;
          App.router.route();
        });
      });
    }
  };

  /* =========================================================
     M03 — รายละเอียดเวรและบันทึกผล
     ========================================================= */
  App.pages.dutyDetail = {
    title: 'รายละเอียดเวรและบันทึกผล',

    render(params) {
      const user = App.store.getUser();
      const duty = App.store.getDuty(params.id);

      if (!duty) {
        return `
          ${App.layout.header({ eyebrow: 'ตารางเวร', title: 'ไม่พบเวร', backHref: '#/schedule', user })}
          <main class="app-main app-main--plain" id="main" tabindex="-1">
            ${App.layout.empty({
              icon: 'alert',
              title: 'ไม่พบข้อมูลเวร',
              text: 'เวรนี้อาจถูกลบหรือลิงก์ไม่ถูกต้อง',
              actionHtml: '<a class="btn btn--ghost btn--sm" href="#/schedule">กลับหน้าตารางเวร</a>'
            })}
          </main>
          ${App.layout.nav('schedule')}`;
      }

      const isDone = duty.status === 'completed';
      const coWorkers = (duty.assignedUserIds || [])
        .map((id) => {
          const u = App.store.getUserById(id);
          return u ? u.name : 'สมาชิก';
        })
        .join(', ');

      return `
        ${App.layout.header({ eyebrow: 'ตารางเวร', title: 'รายละเอียดเวร', backHref: '#/schedule', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- ข้อมูลเวร -->
          <section class="card panel">
            <h2 class="panel__title">ข้อมูลการเข้าเวร</h2>
            <div class="summary">
              <dt>วันที่</dt>
              <dd>${thaiDateLong(duty.date)}</dd>
              <dt>เวลา</dt>
              <dd>${duty.start} – ${duty.end} น.</dd>
              <dt>พื้นที่รับผิดชอบ</dt>
              <dd>${escapeHtml(duty.area)}</dd>
              <dt>หน้าที่</dt>
              <dd>${escapeHtml(duty.task)}</dd>
              <dt>ผู้รับผิดชอบ</dt>
              <dd>${escapeHtml(coWorkers || 'ตนเอง')}</dd>
            </div>
          </section>

          <!-- ฟอร์มบันทึกสถานะการปฏิบัติงาน (FR-05) พร้อมรองรับ PHP Form Handler -->
          <form class="card form" id="duty-record-form" action="process_duty.php" method="POST" novalidate>
            <input type="hidden" name="duty_id" value="${escapeHtml(duty.id)}">
            <input type="hidden" name="duty_date" value="${escapeHtml(duty.date)}">
            <input type="hidden" name="duty_area" value="${escapeHtml(duty.area)}">
            <input type="hidden" name="duty_task" value="${escapeHtml(duty.task)}">
            <input type="hidden" name="reporter_name" value="${escapeHtml(user ? user.name : 'บรรธิตา')}">
            <h2 class="panel__title">บันทึกผลการปฏิบัติงาน</h2>

            <div class="field">
              <label class="field__label">สถานะการปฏิบัติงาน</label>
              <div class="radio-card-group">
                <label class="radio-card ${!isDone ? 'is-selected' : ''}" id="lbl-status-pending">
                  <input type="radio" name="duty_status" value="pending" ${!isDone ? 'checked' : ''}>
                  <span>⏳ ยังไม่ได้ปฏิบัติ</span>
                </label>
                <label class="radio-card ${isDone ? 'is-selected' : ''}" id="lbl-status-completed">
                  <input type="radio" name="duty_status" value="completed" ${isDone ? 'checked' : ''}>
                  <span>✨ ปฏิบัติแล้ว</span>
                </label>
              </div>
            </div>

            <div class="field">
              <label class="field__label" for="duty-note">หมายเหตุการปฏิบัติงาน (ถ้ามี)</label>
              <textarea class="input textarea" id="duty-note" name="duty_note"
                        placeholder="เช่น กวาดและถูห้องเรียบร้อย, ทิ้งขยะในถังรวม">${escapeHtml(duty.note || '')}</textarea>
            </div>

            <!-- คำเตือนจำลองตามข้อกำหนด ห้ามอ้างว่าบันทึกลง Database จริง -->
            <p class="notice">
              ${App.icon('info')}
              <span><strong>ระบบจำลอง</strong>: การบันทึกในเบราว์เซอร์จะอัปเดตสถานะจำลอง หรือเลือกส่งข้อมูลไปยัง PHP Server Handler เพื่อทดสอบการรับค่าฝั่งเซิร์ฟเวอร์</span>
            </p>

            <div class="form__actions" style="display:flex; flex-direction:column; gap:8px;">
              <button class="btn btn--primary btn--block" type="submit" id="btn-save-mock">
                บันทึกผลการทำเวร (จำลองในเบราว์เซอร์) ✨
              </button>
              <button class="btn btn--block" type="button" id="btn-submit-php" style="background:#f4ebe2; color:var(--brown-800); border:1.5px solid var(--brown-300);">
                ส่งข้อมูลไปยังเซิร์ฟเวอร์ PHP (process_duty.php) 🐘
              </button>
            </div>
          </form>

          <!-- ทางลัดยืมอุปกรณ์ -->
          <section class="card panel" style="flex-direction:row;align-items:center;justify-content:space-between;">
            <div>
              <p style="font-weight:700;font-size:.9rem;">🧹 ต้องใช้อุปกรณ์ทำความสะอาด?</p>
              <p class="text-sm muted">ยืมไม้กวาด ไม้ถูพื้น หรือน้ำยาทำความสะอาด</p>
            </div>
            <a class="btn btn--ghost btn--sm" href="#/equipment">ยืมอุปกรณ์</a>
          </section>
        </main>

        ${App.layout.nav('schedule')}`;
    },

    mount(params) {
      const form = document.getElementById('duty-record-form');
      if (!form) return;

      const radios = form.querySelectorAll('input[name="duty_status"]');
      radios.forEach((r) => {
        r.addEventListener('change', () => {
          document.querySelectorAll('.radio-card').forEach((card) => card.classList.remove('is-selected'));
          r.closest('.radio-card').classList.add('is-selected');
        });
      });

      const btnPhp = document.getElementById('btn-submit-php');
      if (btnPhp) {
        btnPhp.addEventListener('click', () => {
          form.submit();
        });
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedRadio = form.querySelector('input[name="duty_status"]:checked');
        const status = selectedRadio ? selectedRadio.value : 'pending';
        const note = form.querySelector('#duty-note').value.trim();

        try {
          App.store.recordDutyStatus(params.id, { status, note });
          App.toast.show(
            status === 'completed'
              ? 'จำลองการบันทึก: ปฏิบัติงานแล้วเรียบร้อย (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)'
              : 'จำลองการบันทึก: ปรับสถานะเป็นยังไม่ได้ปฏิบัติ (บันทึกในเบราว์เซอร์)',
            'success'
          );
          window.location.hash = '#/schedule';
        } catch (error) {
          App.toast.show(error.message, 'error');
        }
      });
    }
  };
})();
