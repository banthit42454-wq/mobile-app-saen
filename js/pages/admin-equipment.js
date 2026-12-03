/* =========================================================
   pages/admin-equipment.js — A07 จัดการอุปกรณ์และยืนยันการคืน (FR-08, FR-10, FR-11)
   • แท็บ: รอยืนยันคืน (พร้อมตัวเลข) / รายการอุปกรณ์ / ประวัติการยืม
   • Admin ตรวจสภาพและกดยืนยันรับคืน
   • เพิ่ม/แก้ไขรายการอุปกรณ์ทำความสะอาด
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateMedium } = App.utils;

  App.pages = App.pages || {};

  let currentTab = 'pending'; // 'pending' | 'inventory' | 'history'

  App.pages.adminEquipment = {
    title: 'จัดการอุปกรณ์และรับคืน',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const allBorrows = App.store.listBorrows();
      const pendingReturns = allBorrows.filter((b) => b.status === 'pending_return');
      const returnedHistory = allBorrows.filter((b) => b.status === 'returned');
      const allEquipment = App.store.listEquipment();

      let tabContentHtml = '';

      // ---------- แท็บ 1: รอยืนยันคืน ----------
      if (currentTab === 'pending') {
        if (pendingReturns.length > 0) {
          tabContentHtml = pendingReturns.map((item) => {
            const isDamaged = item.returnCondition === 'damaged';
            const condBadge = isDamaged
              ? '<span class="badge badge--missed">⚠️ สภาพ: ชำรุด</span>'
              : '<span class="badge badge--completed">✨ สภาพ: ปกติ</span>';

            return `
              <article class="borrow-card" data-borrow-id="${escapeHtml(item.id)}">
                <div class="borrow-card__head">
                  <div class="borrow-card__title">
                    <span style="font-size:1.4rem;">${escapeHtml(item.emoji || '🧹')}</span>
                    <span>${escapeHtml(item.equipmentName)} <strong style="color:var(--brand-700);">x${item.qty} ${escapeHtml(item.unit || 'ชิ้น')}</strong></span>
                  </div>
                  <span class="badge badge--pending">รอ Admin ยืนยัน</span>
                </div>

                <div class="borrow-card__meta">
                  <p>👤 ผู้ยืม: <strong>${escapeHtml(item.userName)}</strong></p>
                  <p>📍 เวรที่นำไปใช้: ${escapeHtml(item.dutyLabel)}</p>
                  <p style="margin-top:4px;">${condBadge} ${item.conditionNote ? `· 💬 ${escapeHtml(item.conditionNote)}` : ''}</p>
                </div>

                <div class="borrow-card__actions">
                  <button class="btn btn--primary btn--sm" type="button"
                          data-confirm-return="${escapeHtml(item.id)}"
                          data-item-name="${escapeHtml(item.equipmentName)}"
                          data-item-qty="${item.qty}"
                          data-item-unit="${escapeHtml(item.unit || 'ชิ้น')}">
                    ยืนยันการรับคืน
                  </button>
                </div>
              </article>`;
          }).join('');
        } else {
          tabContentHtml = App.layout.empty({
            icon: 'check',
            title: 'ไม่มีรายการรอยืนยันคืน',
            text: 'สมาชิกยังไม่มีการแจ้งคืนอุปกรณ์ที่รอตรวจสอบ'
          });
        }
      }

      // ---------- แท็บ 2: รายการอุปกรณ์ (Inventory) ----------
      else if (currentTab === 'inventory') {
        const eqCards = allEquipment.map((eq) => `
          <div class="card panel" style="gap:8px;padding:12px 14px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:1.8rem;">${escapeHtml(eq.emoji)}</span>
                <div>
                  <p style="font-weight:700;font-size:1rem;">${escapeHtml(eq.name)}</p>
                  <p class="text-sm muted">${escapeHtml(eq.category)} · ${escapeHtml(eq.note || '')}</p>
                </div>
              </div>
              <span class="badge ${eq.available > 0 ? 'badge--ok' : 'badge--out'}">
                ${eq.available > 0 ? `พร้อมยืม ${eq.available}/${eq.total}` : 'หมด'}
              </span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:8px;border-top:1px dashed var(--line);">
              <span class="text-sm muted">คงเหลือ <strong>${eq.available}</strong> จาก ${eq.total} ${escapeHtml(eq.unit)}</span>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn--ghost btn--sm" data-edit-eq="${escapeHtml(eq.id)}">แก้ไขสต็อก</button>
              </div>
            </div>
          </div>
        `).join('');

        tabContentHtml = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;">
            <p class="text-sm muted">มีอุปกรณ์ทั้งหมด <strong>${allEquipment.length}</strong> ชนิด</p>
            <button type="button" class="btn btn--primary btn--sm" id="btn-add-equipment">+ เพิ่มอุปกรณ์ใหม่</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${eqCards}
          </div>`;
      }

      // ---------- แท็บ 3: ประวัติการยืม-คืน ----------
      else if (currentTab === 'history') {
        if (returnedHistory.length > 0) {
          tabContentHtml = returnedHistory.map((item) => `
            <div class="card panel" style="gap:6px;padding:12px 14px;">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                <p style="font-weight:700;font-size:.95rem;">
                  ${escapeHtml(item.emoji || '🧹')} ${escapeHtml(item.equipmentName)} x${item.qty} ${escapeHtml(item.unit || 'ชิ้น')}
                </p>
                <span class="badge badge--returned">คืนแล้ว</span>
              </div>
              <p class="text-sm muted">👤 ผู้ยืม: <strong>${escapeHtml(item.userName)}</strong> · เวร: ${escapeHtml(item.dutyLabel)}</p>
              <p class="text-sm muted">📅 ยืม: ${thaiDateMedium(item.borrowedAt)} · คืนเมื่อ: ${thaiDateMedium(item.returnedAt || item.dueDate)}</p>
              ${item.conditionNote ? `<p class="text-sm" style="color:var(--ink-700);">สภาพ: ${escapeHtml(item.conditionNote)}</p>` : ''}
            </div>
          `).join('');
        } else {
          tabContentHtml = App.layout.empty({
            icon: 'clock',
            title: 'ยังไม่มีประวัติการคืนอุปกรณ์',
            text: 'เมื่อมีการยืนยันรับคืน ประวัติจะปรากฏที่นี่'
          });
        }
      }

      return `
        ${App.layout.header({ eyebrow: 'ผู้ดูแลระบบ', title: 'จัดการอุปกรณ์และรับคืน', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- แถบ 3 แท็บ -->
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn ${currentTab === 'pending' ? 'is-active' : ''}"
                    data-admin-tab="pending" role="tab">
              <span>รอยืนยันคืน</span>
              <span class="tab-badge">${pendingReturns.length}</span>
            </button>
            <button type="button" class="tab-btn ${currentTab === 'inventory' ? 'is-active' : ''}"
                    data-admin-tab="inventory" role="tab">
              <span>รายการอุปกรณ์</span>
            </button>
            <button type="button" class="tab-btn ${currentTab === 'history' ? 'is-active' : ''}"
                    data-admin-tab="history" role="tab">
              <span>ประวัติ</span>
            </button>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            ${tabContentHtml}
          </div>
        </main>

        ${App.layout.nav('equipment')}`;
    },

    mount() {
      // สลับแท็บ
      document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentTab = btn.dataset.adminTab;
          App.router.route();
        });
      });

      // ปุ่มยืนยันรับคืนอุปกรณ์ (FR-10)
      document.querySelectorAll('[data-confirm-return]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const borrowId = btn.dataset.confirmReturn;
          const name = btn.dataset.itemName;
          const qty = btn.dataset.itemQty;
          const unit = btn.dataset.itemUnit;

          const modalBody = `
            <div style="margin-top:10px;">
              <p class="text-sm">คุณกำลังยืนยันว่าได้รับอุปกรณ์ <strong>${escapeHtml(name)}</strong> จำนวน <strong>${qty} ${escapeHtml(unit)}</strong> กลับคืนแล้ว</p>
              <div class="field" style="margin-top:12px;">
                <label class="checkbox-card" style="padding:10px;">
                  <input type="checkbox" id="chk-is-damaged">
                  <span>พบอุปกรณ์ชำรุด หรือเสียหาย</span>
                </label>
              </div>
              <div class="field" style="margin-top:8px;">
                <label class="field__label" for="txt-damage-note">บันทึกเพิ่มเติมจาก Admin</label>
                <input class="input" id="txt-damage-note" type="text" placeholder="เช่น ตรวจสอบเรียบร้อย สภาพสมบูรณ์">
              </div>
              <p class="notice" style="margin-top:10px;">
                ${App.icon('info')}
                <span><strong>ระบบจำลอง (Frontend Mock)</strong>: เมื่อยืนยัน จำนวนคงเหลือของอุปกรณ์จะเพิ่มกลับเข้าสู่สต็อก และส่งแจ้งเตือนกลับไปยังสมาชิก</span>
              </p>
            </div>`;

          const result = await App.modal.confirm({
            title: `ยืนยันรับคืน: ${name}`,
            description: 'ตรวจสอบอุปกรณ์จริงแล้วกดปุ่มยืนยัน',
            bodyHtml: modalBody,
            confirmLabel: 'ยืนยันรับคืนสำเร็จ',
            cancelLabel: 'ยกเลิก'
          });

          if (!result.confirmed) return;

          const isDamaged = Boolean(document.getElementById('chk-is-damaged') && document.getElementById('chk-is-damaged').checked);
          const noteInput = document.getElementById('txt-damage-note');
          const damageNote = noteInput ? noteInput.value.trim() : '';

          try {
            App.store.confirmReturn(borrowId, { isDamaged, damageNote });
            App.toast.show(
              `จำลองการยืนยันรับคืน ${name} x${qty} สำเร็จ (บันทึกในเบราว์เซอร์ - เพิ่มสต็อกแล้ว)`,
              'success'
            );
            App.router.route();
          } catch (err) {
            App.toast.show(err.message, 'error');
          }
        });
      });

      // ปุ่มเพิ่มอุปกรณ์ใหม่ (FR-08)
      const addBtn = document.getElementById('btn-add-equipment');
      if (addBtn) {
        addBtn.addEventListener('click', async () => {
          const formBody = `
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
              <div class="field">
                <label class="field__label" for="new-eq-name">ชื่ออุปกรณ์ *</label>
                <input class="input" id="new-eq-name" type="text" placeholder="เช่น แปรงขัดห้องน้ำ" required>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field">
                  <label class="field__label" for="new-eq-emoji">ไอคอน/อิโมจิ</label>
                  <input class="input" id="new-eq-emoji" type="text" value="🧹" placeholder="🧹">
                </div>
                <div class="field">
                  <label class="field__label" for="new-eq-unit">หน่วยนับ</label>
                  <input class="input" id="new-eq-unit" type="text" value="ด้าม" placeholder="ด้าม / ใบ / ขวด">
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field">
                  <label class="field__label" for="new-eq-category">หมวดหมู่</label>
                  <input class="input" id="new-eq-category" type="text" value="ทำความสะอาด" placeholder="หมวดหมู่">
                </div>
                <div class="field">
                  <label class="field__label" for="new-eq-total">จำนวนทั้งหมด *</label>
                  <input class="input" id="new-eq-total" type="number" min="1" value="5" required>
                </div>
              </div>
              <div class="field">
                <label class="field__label" for="new-eq-note">คำอธิบาย</label>
                <input class="input" id="new-eq-note" type="text" placeholder="เช่น สำหรับขัดพื้นห้องน้ำ">
              </div>
              <p class="notice">
                ${App.icon('info')}
                <span><strong>ระบบจำลอง (Frontend Mock)</strong>: อุปกรณ์จะถูกเพิ่มในหน่วยความจำของเบราว์เซอร์เครื่องนี้</span>
              </p>
            </div>`;

          const result = await App.modal.confirm({
            title: '+ เพิ่มอุปกรณ์ทำความสะอาด',
            bodyHtml: formBody,
            confirmLabel: 'บันทึกอุปกรณ์',
            cancelLabel: 'ยกเลิก'
          });

          if (!result.confirmed) return;

          const name = (document.getElementById('new-eq-name') || {}).value || '';
          const emoji = (document.getElementById('new-eq-emoji') || {}).value || '🧹';
          const unit = (document.getElementById('new-eq-unit') || {}).value || 'ชิ้น';
          const category = (document.getElementById('new-eq-category') || {}).value || 'ทั่วไป';
          const total = Number((document.getElementById('new-eq-total') || {}).value || 1);
          const note = (document.getElementById('new-eq-note') || {}).value || '';

          if (!name.trim()) {
            App.toast.show('กรุณากรอกชื่ออุปกรณ์', 'error');
            return;
          }

          try {
            App.store.addEquipment({ name, emoji, unit, category, total, note });
            App.toast.show(`จำลองการเพิ่มอุปกรณ์ "${name}" เรียบร้อย (บันทึกในเบราว์เซอร์)`, 'success');
            App.router.route();
          } catch (err) {
            App.toast.show(err.message, 'error');
          }
        });
      }

      // ปุ่มแก้ไขสต็อกอุปกรณ์
      document.querySelectorAll('[data-edit-eq]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const eqId = btn.dataset.editEq;
          const eq = App.store.getEquipment(eqId);
          if (!eq) return;

          const formBody = `
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
              <p class="text-sm">อุปกรณ์: <strong>${escapeHtml(eq.emoji)} ${escapeHtml(eq.name)}</strong></p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field">
                  <label class="field__label" for="edit-eq-total">จำนวนทั้งหมด (${escapeHtml(eq.unit)})</label>
                  <input class="input" id="edit-eq-total" type="number" min="0" value="${eq.total}">
                </div>
                <div class="field">
                  <label class="field__label" for="edit-eq-available">พร้อมยืม (${escapeHtml(eq.unit)})</label>
                  <input class="input" id="edit-eq-available" type="number" min="0" max="${eq.total}" value="${eq.available}">
                </div>
              </div>
            </div>`;

          const result = await App.modal.confirm({
            title: `แก้ไขสต็อก: ${eq.name}`,
            bodyHtml: formBody,
            confirmLabel: 'บันทึกสต็อก',
            cancelLabel: 'ยกเลิก'
          });

          if (!result.confirmed) return;

          const total = Number((document.getElementById('edit-eq-total') || {}).value);
          const available = Number((document.getElementById('edit-eq-available') || {}).value);

          if (isNaN(total) || isNaN(available) || available > total) {
            App.toast.show('จำนวนพร้อมยืมต้องไม่เกินจำนวนทั้งหมด', 'error');
            return;
          }

          try {
            App.store.updateEquipment(eqId, { total, available });
            App.toast.show(`จำลองการอัปเดตสต็อก ${eq.name} เรียบร้อย (บันทึกในเบราว์เซอร์)`, 'success');
            App.router.route();
          } catch (err) {
            App.toast.show(err.message, 'error');
          }
        });
      });
    }
  };
})();
