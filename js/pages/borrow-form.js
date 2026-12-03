/* =========================================================
   pages/borrow-form.js — M07 ฟอร์มยืมอุปกรณ์ (FR-09, NFR-04)
   ลำดับ: กรอกฟอร์ม → ตรวจสอบ → หน้ายืนยัน → บันทึก (จำลอง)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateLong, thaiDateMedium, thaiDateWithDay, todayISO } = App.utils;

  App.pages = App.pages || {};

  function messagePage({ title, eyebrow, empty }) {
    const user = App.store.getUser();
    return `
      ${App.layout.header({ eyebrow, title, backHref: '#/equipment', user })}
      <main class="app-main app-main--plain" id="main" tabindex="-1">
        ${empty}
      </main>
      ${App.layout.nav('equipment')}`;
  }

  App.pages.borrowForm = {
    title: 'ยืมอุปกรณ์',

    render(params) {
      const equipment = App.store.getEquipment(params.id);

      if (!equipment) {
        return messagePage({
          eyebrow: 'อุปกรณ์',
          title: 'ไม่พบอุปกรณ์',
          empty: App.layout.empty({
            icon: 'alert',
            title: 'ไม่พบอุปกรณ์ที่เลือก',
            text: 'รายการอาจถูกลบหรือลิงก์ไม่ถูกต้อง',
            actionHtml: '<a class="btn btn--ghost btn--sm" href="#/equipment">กลับไปหน้ารายการอุปกรณ์</a>'
          })
        });
      }

      if (equipment.available <= 0) {
        return messagePage({
          eyebrow: 'อุปกรณ์',
          title: 'ยืมอุปกรณ์',
          empty: App.layout.empty({
            icon: 'alert',
            title: `${equipment.name} ถูกยืมหมดแล้ว`,
            text: 'ขณะนี้ไม่มีอุปกรณ์คงเหลือ กรุณารอให้สมาชิกคนอื่นคืนก่อน',
            actionHtml: '<a class="btn btn--ghost btn--sm" href="#/equipment">กลับไปหน้ารายการอุปกรณ์</a>'
          })
        });
      }

      const statusKey = equipment.available / equipment.total <= 0.4 ? 'low' : 'ok';
      const statusLabel = statusKey === 'low' ? 'เหลือน้อย' : 'พร้อมยืม';
      const today = todayISO();

      const dutyOptions = App.store.listDuties().map((duty) => {
        const label = `${thaiDateWithDay(duty.date)} ${duty.start} · ${duty.area} (${duty.task})`;
        return `<option value="${escapeHtml(duty.id)}" data-date="${escapeHtml(duty.date)}">${escapeHtml(label)}</option>`;
      }).join('');

      return `
        ${App.layout.header({ eyebrow: 'อุปกรณ์', title: 'ยืมอุปกรณ์', backHref: '#/equipment', user: App.store.getUser() })}

        <main class="app-main" id="main" tabindex="-1">
          <section class="card eq-summary" aria-labelledby="equipment-name">
            <div class="eq-summary__media" aria-hidden="true">${escapeHtml(equipment.emoji)}</div>
            <div>
              <h2 class="eq-summary__name" id="equipment-name">${escapeHtml(equipment.name)}</h2>
              <p class="eq-summary__meta">${escapeHtml(equipment.category)} · ${escapeHtml(equipment.note)}</p>
              <p class="eq-summary__stock">
                คงเหลือ <strong>${equipment.available}</strong> จาก ${equipment.total} ${escapeHtml(equipment.unit)}
              </p>
            </div>
            <span class="badge badge--${statusKey}">${statusLabel}</span>
          </section>

          <form class="card form" id="borrow-form" action="process_borrow.php" method="POST" novalidate>
            <input type="hidden" name="equipment_id" value="${escapeHtml(equipment.id)}">
            <input type="hidden" name="equipment_name" value="${escapeHtml(equipment.name)}">
            <input type="hidden" name="borrower_name" value="${escapeHtml(App.store.getUser() ? App.store.getUser().name : 'บรรธิตา')}">
            <div class="field">
              <label class="field__label" for="qty">จำนวนที่ยืม</label>
              <div class="stepper">
                <button type="button" class="stepper__btn" data-step="-1" aria-label="ลดจำนวน">
                  ${App.icon('minus')}
                </button>
                <input class="stepper__input" id="qty" name="qty" type="number"
                       inputmode="numeric" min="1" max="${equipment.available}" step="1" value="1"
                       aria-describedby="qty-help qty-error">
                <button type="button" class="stepper__btn" data-step="1" aria-label="เพิ่มจำนวน">
                  ${App.icon('plus')}
                </button>
              </div>
              <p class="field__help" id="qty-help">ยืมได้สูงสุด ${equipment.available} ${escapeHtml(equipment.unit)}</p>
              <p class="field__error" id="qty-error" hidden></p>
            </div>

            <div class="field">
              <label class="field__label" for="duty">ใช้ในเวร <span class="req" aria-hidden="true">*</span></label>
              <select class="input select" id="duty" name="duty" required
                      aria-describedby="duty-help duty-error">
                <option value="">— เลือกเวรที่ใช้งาน —</option>
                ${dutyOptions}
              </select>
              <p class="field__help" id="duty-help">เลือกเวรทำความสะอาดที่ต้องใช้อุปกรณ์ชิ้นนี้</p>
              <p class="field__error" id="duty-error" hidden></p>
            </div>

            <div class="field">
              <label class="field__label" for="due">กำหนดคืน <span class="req" aria-hidden="true">*</span></label>
              <input class="input" id="due" name="due" type="date"
                     min="${today}" required aria-describedby="due-help due-error">
              <p class="field__help" id="due-help">ต้องไม่เป็นวันก่อนวันนี้ (${thaiDateLong(today)})</p>
              <p class="field__error" id="due-error" hidden></p>
            </div>

            <div class="notice">
              ${App.icon('info')}
              <p>การยืมนี้เป็น <strong>ข้อมูลจำลอง</strong> ระบบจะบันทึกไว้ในเบราว์เซอร์ของคุณเท่านั้น
              และยังไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์</p>
            </div>

            <div class="form__actions" style="display:flex; flex-direction:column; gap:8px;">
              <button class="btn btn--primary btn--block" type="submit">ขอยืมอุปกรณ์ (จำลองในเบราว์เซอร์) 🧹✨</button>
              <button class="btn btn--block" type="button" id="btn-borrow-php" style="background:#f4ebe2; color:var(--brown-800); border:1.5px solid var(--brown-300);">
                ส่งคำขอยืมไปยัง PHP Server (process_borrow.php) 🐘
              </button>
              <a class="btn btn--ghost btn--block" href="#/equipment">ยกเลิก</a>
            </div>
          </form>
        </main>

        ${App.layout.nav('equipment')}`;
    },

    mount(params) {
      const equipment = App.store.getEquipment(params.id);
      const form = document.getElementById('borrow-form');
      if (!equipment || !form) return; // หน้าแจ้งเตือนไม่มีฟอร์ม

      const today = todayISO();
      const qtyInput = document.getElementById('qty');
      const stepButtons = Array.from(document.querySelectorAll('[data-step]'));
      const minusButton = document.querySelector('[data-step="-1"]');
      const plusButton = document.querySelector('[data-step="1"]');
      const dutySelect = document.getElementById('duty');
      const dueInput = document.getElementById('due');
      const submitButton = form.querySelector('button[type="submit"]');

      const fieldMap = {
        qty: { input: qtyInput, error: document.getElementById('qty-error') },
        duty: { input: dutySelect, error: document.getElementById('duty-error') },
        due: { input: dueInput, error: document.getElementById('due-error') }
      };

      const btnBorrowPhp = document.getElementById('btn-borrow-php');
      if (btnBorrowPhp) {
        btnBorrowPhp.addEventListener('click', () => {
          form.submit();
        });
      }

      let dueWasAutoFilled = false;

      /* ---------- ตัวช่วยแสดง/ล้าง error ---------- */
      const setFieldError = (key, message) => {
        const field = fieldMap[key];
        if (!field) return;
        field.input.setAttribute('aria-invalid', 'true');
        field.error.textContent = message;
        field.error.hidden = false;
      };

      const clearFieldError = (key) => {
        const field = fieldMap[key];
        if (!field) return;
        field.input.removeAttribute('aria-invalid');
        field.error.textContent = '';
        field.error.hidden = true;
      };

      const clearAllErrors = () => Object.keys(fieldMap).forEach(clearFieldError);

      /* ---------- ตัวปรับจำนวน ---------- */
      const readQty = () => {
        const value = qtyInput.value.trim();
        return value === '' ? NaN : Number(value);
      };

      const syncStepper = () => {
        const value = readQty();
        minusButton.disabled = !Number.isFinite(value) || value <= 1;
        plusButton.disabled = !Number.isFinite(value) || value >= equipment.available;
      };

      const setQty = (value) => {
        qtyInput.value = String(value);
        syncStepper();
        clearFieldError('qty');
      };

      stepButtons.forEach((button) => {
        button.addEventListener('click', () => {
          const step = Number(button.dataset.step);
          const current = Number.isFinite(readQty()) ? readQty() : 1;
          const next = App.utils.clamp(current + step, 1, equipment.available);
          setQty(next);
        });
      });

      qtyInput.addEventListener('input', () => {
        clearFieldError('qty');
        syncStepper();
      });

      qtyInput.addEventListener('blur', () => {
        const value = readQty();
        if (!Number.isFinite(value)) {
          qtyInput.value = '1';
        } else {
          qtyInput.value = String(App.utils.clamp(Math.round(value), 1, equipment.available));
        }
        syncStepper();
      });

      /* ---------- เลือกเวร -> เติมวันที่คืนให้อัตโนมัติ ---------- */
      dutySelect.addEventListener('change', () => {
        clearFieldError('duty');

        const selected = dutySelect.selectedOptions[0];
        const dutyDate = selected ? selected.dataset.date : '';

        if (dutyDate && (!dueInput.value || dueWasAutoFilled)) {
          dueInput.value = dutyDate;
          dueWasAutoFilled = true;
          clearFieldError('due');
        }
      });

      dueInput.addEventListener('input', () => {
        dueWasAutoFilled = false;
        clearFieldError('due');
      });

      /* ---------- ตรวจสอบข้อมูล ---------- */
      const validate = () => {
        const errors = {};
        const amount = readQty();

        if (!Number.isFinite(amount)) {
          errors.qty = 'กรุณากรอกจำนวนที่ต้องการยืม';
        } else if (!Number.isInteger(amount)) {
          errors.qty = 'จำนวนต้องเป็นจำนวนเต็ม';
        } else if (amount < 1) {
          errors.qty = 'จำนวนต้องอย่างน้อย 1';
        } else if (amount > equipment.available) {
          errors.qty = `ยืมได้สูงสุด ${equipment.available} ${equipment.unit}`;
        }

        if (!dutySelect.value) {
          errors.duty = 'กรุณาเลือกเวรที่ใช้งาน';
        }

        if (!dueInput.value) {
          errors.due = 'กรุณาเลือกวันที่คืน';
        } else if (dueInput.value < today) {
          errors.due = 'วันที่คืนต้องไม่เป็นวันก่อนวันนี้';
        }

        return errors;
      };

      /* ---------- ส่งฟอร์ม ---------- */
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearAllErrors();

        const errors = validate();
        const errorKeys = Object.keys(errors);

        if (errorKeys.length > 0) {
          errorKeys.forEach((key) => setFieldError(key, errors[key]));
          fieldMap[errorKeys[0]].input.focus();
          return;
        }

        const amount = readQty();
        const duty = App.store.getDuty(dutySelect.value);
        const dutyLabel = duty
          ? `${thaiDateWithDay(duty.date)} ${duty.start} · ${duty.area} (${duty.task})`
          : '—';

        const result = await App.modal.confirm({
          title: 'ยืนยันการยืมอุปกรณ์?',
          bodyHtml: `
            <dl class="summary">
              <dt>อุปกรณ์</dt><dd>${escapeHtml(equipment.name)}</dd>
              <dt>จำนวน</dt><dd>${amount} ${escapeHtml(equipment.unit)}</dd>
              <dt>ใช้ในเวร</dt><dd>${escapeHtml(dutyLabel)}</dd>
              <dt>กำหนดคืน</dt><dd>${thaiDateMedium(dueInput.value)}</dd>
            </dl>`,
          description: 'ระบบจะบันทึกเป็นข้อมูลจำลองในเบราว์เซอร์นี้ ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์',
          confirmLabel: 'ยืนยันการยืม',
          cancelLabel: 'กลับไปแก้ไข'
        });

        if (!result.confirmed) return;

        submitButton.disabled = true;
        try {
          App.store.borrow({
            equipmentId: equipment.id,
            qty: amount,
            dutyId: dutySelect.value,
            dueDate: dueInput.value
          });

          App.toast.show(
            `จำลองการยืม ${equipment.name} ${amount} ${equipment.unit} เรียบร้อย (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)`,
            'success'
          );
          window.location.hash = '#/my-borrows';
        } catch (error) {
          submitButton.disabled = false;
          App.toast.show(error.message || 'บันทึกไม่สำเร็จ', 'error');
        }
      });

      syncStepper();
    }
  };
})();
