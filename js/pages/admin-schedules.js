/* =========================================================
   pages/admin-schedules.js — A04 รายการตารางเวร & A05 ฟอร์มสร้าง/แก้ไขเวร
   (FR-02, FR-03, NFR-04, NFR-05)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateWithDay, todayISO } = App.utils;

  App.pages = App.pages || {};

  let currentAreaFilter = 'all';

  /* =========================================================
     A04 — รายการตารางเวรทั้งหมด
     ========================================================= */
  App.pages.adminSchedules = {
    title: 'จัดการตารางเวร',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const allDuties = App.store.listDuties();
      // เรียงลำดับจากวันที่ล่าสุด
      allDuties.sort((a, b) => b.date.localeCompare(a.date) || a.start.localeCompare(b.start));

      const filtered = allDuties.filter((d) => {
        if (currentAreaFilter !== 'all' && d.area !== currentAreaFilter) return false;
        return true;
      });

      const areaOptions = ['all', ...App.mock.areas].map((area) => `
        <option value="${escapeHtml(area)}" ${currentAreaFilter === area ? 'selected' : ''}>
          ${area === 'all' ? 'ทุกพื้นที่' : escapeHtml(area)}
        </option>`).join('');

      let dutyListHtml = '';
      if (filtered.length > 0) {
        dutyListHtml = filtered.map((d) => {
          const isDone = d.status === 'completed';
          const isMissed = d.status === 'missed';
          let statusBadge = '<span class="badge badge--pending">⏳ ยังไม่ปฏิบัติ</span>';
          if (isDone) statusBadge = '<span class="badge badge--completed">✅ ปฏิบัติแล้ว</span>';
          if (isMissed) statusBadge = '<span class="badge badge--missed">❌ ไม่ได้ปฏิบัติ</span>';

          const members = (d.assignedUserIds || []).map((id) => {
            const u = App.store.getUserById(id);
            return u ? u.name.split(' ')[0] : 'สมาชิก';
          }).join(', ');

          return `
            <article class="duty-card" data-duty-id="${escapeHtml(d.id)}">
              <div class="duty-card__header">
                <div>
                  <span class="duty-card__date">${thaiDateWithDay(d.date)}</span>
                  <span class="duty-card__time">· ${d.start} – ${d.end} น.</span>
                </div>
                ${statusBadge}
              </div>

              <div>
                <p class="duty-card__area">${escapeHtml(d.area)} • <span style="font-weight:normal;color:var(--ink-700);">${escapeHtml(d.task)}</span></p>
                <p class="duty-card__assigned">👥 สมาชิก: <strong>${escapeHtml(members || 'ไม่ได้ระบุ')}</strong></p>
                ${d.repeatWeekly ? '<span class="badge" style="background:#f1f5f9;color:var(--ink-700);margin-top:4px;">🔁 ทำซ้ำทุกสัปดาห์</span>' : ''}
              </div>

              <div class="duty-card__footer">
                <span class="text-sm muted">จัดการข้อมูลเวร</span>
                <div style="display:flex;gap:6px;">
                  <a class="icon-btn" href="#/admin/duty-form/${encodeURIComponent(d.id)}"
                     aria-label="แก้ไขเวร ${escapeHtml(d.area)}" title="แก้ไขเวร">
                    ${App.icon('edit')}
                  </a>
                  <button type="button" class="icon-btn" data-delete-duty="${escapeHtml(d.id)}"
                          data-duty-label="${escapeHtml(d.area)} (${thaiDateWithDay(d.date)})"
                          aria-label="ลบเวร" title="ลบเวร" style="color:var(--danger-600);">
                    ${App.icon('trash')}
                  </button>
                </div>
              </div>
            </article>`;
        }).join('');
      } else {
        dutyListHtml = App.layout.empty({
          icon: 'calendar',
          title: 'ไม่พบตารางเวร',
          text: 'ไม่มีเวรในพื้นที่ที่เลือก',
          actionHtml: '<a class="btn btn--primary btn--sm" href="#/admin/duty-form">+ สร้างเวรใหม่</a>'
        });
      }

      return `
        ${App.layout.header({ eyebrow: 'ผู้ดูแลระบบ', title: 'ตารางเวรทั้งหมด', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- แถบเครื่องมือและตัวกรอง -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="flex:1;">
              <select class="input select" id="duty-area-filter" style="min-height:42px;">
                ${areaOptions}
              </select>
            </div>
            <a class="btn btn--primary btn--sm" href="#/admin/duty-form" style="flex:none;">
              + สร้างเวร
            </a>
          </div>

          <p class="text-sm muted">พบเวรทั้งหมด <strong>${filtered.length}</strong> รายการ</p>

          <div style="display:flex;flex-direction:column;gap:12px;">
            ${dutyListHtml}
          </div>
        </main>

        ${App.layout.nav('schedules')}`;
    },

    mount() {
      const select = document.getElementById('duty-area-filter');
      if (select) {
        select.addEventListener('change', (e) => {
          currentAreaFilter = e.target.value;
          App.router.route();
        });
      }

      // ปุ่มลบเวร
      document.querySelectorAll('[data-delete-duty]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const dutyId = btn.dataset.deleteDuty;
          const label = btn.dataset.dutyLabel;

          const result = await App.modal.confirm({
            title: 'ยืนยันการลบเวร?',
            description: `ต้องการลบเวร "${label}" หรือไม่? ข้อมูลจะถูกลบออกจากข้อมูลจำลองในเบราว์เซอร์`,
            confirmLabel: 'ลบเวร',
            cancelLabel: 'ยกเลิก',
            tone: 'danger'
          });

          if (!result.confirmed) return;

          try {
            App.store.deleteDuty(dutyId);
            App.toast.show('จำลองการลบเวรทำความสะอาดเรียบร้อย (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)', 'info');
            App.router.route();
          } catch (err) {
            App.toast.show(err.message, 'error');
          }
        });
      });
    }
  };

  /* =========================================================
     A05 — ฟอร์มสร้าง/แก้ไขเวร
     ========================================================= */
  App.pages.adminDutyForm = {
    title: 'ฟอร์มกำหนดเวร',

    render(params) {
      const user = App.store.getUser();
      const isEdit = Boolean(params && params.id);
      const targetDuty = isEdit ? App.store.getDuty(params.id) : null;

      if (isEdit && !targetDuty) {
        return `
          ${App.layout.header({ eyebrow: 'ตารางเวร', title: 'ไม่พบเวร', backHref: '#/admin/schedules', user })}
          <main class="app-main app-main--plain" id="main" tabindex="-1">
            ${App.layout.empty({
              icon: 'alert',
              title: 'ไม่พบข้อมูลเวร',
              actionHtml: '<a class="btn btn--ghost btn--sm" href="#/admin/schedules">กลับหน้าตารางเวร</a>'
            })}
          </main>
          ${App.layout.nav('schedules')}`;
      }

      const defaultDate = targetDuty ? targetDuty.date : todayISO();
      const defaultStart = targetDuty ? targetDuty.start : '15:30';
      const defaultEnd = targetDuty ? targetDuty.end : '16:00';
      const defaultArea = targetDuty ? targetDuty.area : App.mock.areas[0];
      const defaultTask = targetDuty ? targetDuty.task : App.mock.tasks[0];
      const assignedIds = new Set(targetDuty ? targetDuty.assignedUserIds : []);

      const allMembers = App.store.listUsers().filter((u) => u.role === 'member');

      const areaOptions = App.mock.areas.map((a) => `
        <option value="${escapeHtml(a)}" ${defaultArea === a ? 'selected' : ''}>${escapeHtml(a)}</option>
      `).join('');

      const taskOptions = App.mock.tasks.map((t) => `
        <option value="${escapeHtml(t)}" ${defaultTask === t ? 'selected' : ''}>${escapeHtml(t)}</option>
      `).join('');

      const memberCheckboxes = allMembers.map((m) => `
        <label class="checkbox-card">
          <input type="checkbox" name="assigned_members" value="${escapeHtml(m.id)}"
                 ${assignedIds.has(m.id) ? 'checked' : ''}>
          <span>${escapeHtml(m.name)}</span>
        </label>
      `).join('');

      return `
        ${App.layout.header({
          eyebrow: 'จัดการตารางเวร',
          title: isEdit ? 'แก้ไขเวรทำความสะอาด' : 'สร้างเวรทำความสะอาด',
          backHref: '#/admin/schedules',
          user
        })}

        <main class="app-main" id="main" tabindex="-1">
          <form class="card form" id="duty-form" novalidate>
            <div class="field">
              <label class="field__label" for="duty-date">
                วันที่เข้าเวร <span class="req" aria-hidden="true">*</span>
              </label>
              <input class="input" id="duty-date" name="date" type="date"
                     value="${escapeHtml(defaultDate)}" required aria-describedby="date-error">
              <p class="field__error" id="date-error" hidden></p>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field">
                <label class="field__label" for="duty-start">
                  เวลาเริ่ม <span class="req" aria-hidden="true">*</span>
                </label>
                <input class="input" id="duty-start" name="start" type="time"
                       value="${escapeHtml(defaultStart)}" required>
              </div>
              <div class="field">
                <label class="field__label" for="duty-end">
                  เวลาสิ้นสุด <span class="req" aria-hidden="true">*</span>
                </label>
                <input class="input" id="duty-end" name="end" type="time"
                       value="${escapeHtml(defaultEnd)}" required>
              </div>
            </div>

            <div class="field">
              <label class="field__label" for="duty-area">
                พื้นที่รับผิดชอบ <span class="req" aria-hidden="true">*</span>
              </label>
              <select class="input select" id="duty-area" name="area" required>
                ${areaOptions}
              </select>
            </div>

            <div class="field">
              <label class="field__label" for="duty-task">
                หน้าที่รับผิดชอบ <span class="req" aria-hidden="true">*</span>
              </label>
              <select class="input select" id="duty-task" name="task" required>
                ${taskOptions}
              </select>
            </div>

            <div class="field">
              <label class="field__label">
                สมาชิกที่รับผิดชอบเวรนี้ <span class="req" aria-hidden="true">*</span>
              </label>
              <p class="field__help">เลือกสมาชิกอย่างน้อย 1 คน (เลือกหลายคนได้)</p>
              <div class="checkbox-grid" style="margin-top:6px;">
                ${memberCheckboxes}
              </div>
              <p class="field__error" id="members-error" hidden></p>
            </div>

            <div class="field" style="margin-top:4px;">
              <label class="checkbox-card" style="padding:12px;">
                <input type="checkbox" id="duty-repeat" name="repeat"
                       ${targetDuty && targetDuty.repeatWeekly ? 'checked' : ''}>
                <div>
                  <span style="font-weight:700;">ทำซ้ำทุกสัปดาห์</span>
                  <p class="text-sm muted">สร้างเวรซ้ำในวันเดียวกันของทุกสัปดาห์</p>
                </div>
              </label>
            </div>

            <!-- คำเตือนจำลอง -->
            <p class="notice">
              ${App.icon('info')}
              <span><strong>ระบบจำลอง (Frontend Mock)</strong>: เวรที่สร้างจะถูกบันทึกในหน่วยความจำของเบราว์เซอร์เครื่องนี้ สมาชิกจะสามารถมองเห็นเวรนี้ได้ทันทีเมื่อเข้าสู่ระบบ</span>
            </p>

            <div class="form__actions">
              <button class="btn btn--primary btn--block" type="submit">
                ${isEdit ? 'บันทึกการแก้ไขเวร' : 'บันทึกสร้างเวร'}
              </button>
              <a class="btn btn--ghost btn--block" href="#/admin/schedules">ยกเลิก</a>
            </div>
          </form>
        </main>

        ${App.layout.nav('schedules')}`;
    },

    mount(params) {
      const isEdit = Boolean(params && params.id);
      const form = document.getElementById('duty-form');
      if (!form) return;

      const dateInput = document.getElementById('duty-date');
      const startInput = document.getElementById('duty-start');
      const endInput = document.getElementById('duty-end');
      const areaSelect = document.getElementById('duty-area');
      const taskSelect = document.getElementById('duty-task');
      const repeatInput = document.getElementById('duty-repeat');
      const dateError = document.getElementById('date-error');
      const membersError = document.getElementById('members-error');

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        if (!dateInput.value) {
          dateInput.setAttribute('aria-invalid', 'true');
          dateError.textContent = 'กรุณาเลือกวันที่เข้าเวร';
          dateError.hidden = false;
          valid = false;
        } else {
          dateInput.removeAttribute('aria-invalid');
          dateError.hidden = true;
        }

        const checkedBoxes = Array.from(form.querySelectorAll('input[name="assigned_members"]:checked'));
        const assignedUserIds = checkedBoxes.map((cb) => cb.value);

        if (assignedUserIds.length === 0) {
          membersError.textContent = 'กรุณาเลือกสมาชิกอย่างน้อย 1 คนสำหรับเวรนี้';
          membersError.hidden = false;
          valid = false;
        } else {
          membersError.hidden = true;
        }

        if (!valid) return;

        try {
          if (isEdit) {
            App.store.updateDuty(params.id, {
              date: dateInput.value,
              start: startInput.value,
              end: endInput.value,
              area: areaSelect.value,
              task: taskSelect.value,
              assignedUserIds,
              repeatWeekly: repeatInput.checked
            });
            App.toast.show('จำลองการแก้ไขตารางเวรสำเร็จ (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)', 'success');
          } else {
            App.store.addDuty({
              date: dateInput.value,
              start: startInput.value,
              end: endInput.value,
              area: areaSelect.value,
              task: taskSelect.value,
              assignedUserIds,
              repeatWeekly: repeatInput.checked
            });
            App.toast.show('จำลองการสร้างเวรใหม่สำเร็จ (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)', 'success');
          }
          window.location.hash = '#/admin/schedules';
        } catch (err) {
          App.toast.show(err.message, 'error');
        }
      });
    }
  };
})();
