/* =========================================================
   pages/my-borrows.js — M08 รายการที่ฉันยืม / แจ้งคืน (FR-10, FR-11)
   • แท็บ: กำลังยืม (กำลังยืม, เลยกำหนด, รอยืนยันคืน) / ประวัติการคืน
   • ปุ่มแจ้งคืนอุปกรณ์ พร้อม Modal เลือกสภาพ (ปกติ / ชำรุด)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, thaiDateMedium } = App.utils;

  App.pages = App.pages || {};

  let currentTab = 'active'; // 'active' | 'history'

  App.pages.myBorrows = {
    title: 'รายการที่ฉันยืม',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const allBorrows = App.store.listBorrows(user.id);
      const activeList = allBorrows.filter((b) => b.status === 'active' || b.status === 'overdue' || b.status === 'pending_return');
      const historyList = allBorrows.filter((b) => b.status === 'returned');

      const currentList = currentTab === 'active' ? activeList : historyList;

      let listHtml = '';
      if (currentList.length > 0) {
        listHtml = currentList.map((item) => {
          let badgeHtml = '';
          let actionHtml = '';

          if (item.status === 'active') {
            badgeHtml = '<span class="badge badge--active">🌿 กำลังยืม</span>';
            actionHtml = `<button class="btn btn--primary btn--sm" type="button" data-return-id="${escapeHtml(item.id)}">แจ้งคืนของ 📦</button>`;
          } else if (item.status === 'overdue') {
            badgeHtml = '<span class="badge badge--overdue">🍂 เลยกำหนด</span>';
            actionHtml = `<button class="btn btn--danger btn--sm" type="button" data-return-id="${escapeHtml(item.id)}">แจ้งคืนด่วน ⚠️</button>`;
          } else if (item.status === 'pending_return') {
            badgeHtml = '<span class="badge badge--pending">🍯 รอ Admin ยืนยัน</span>';
            actionHtml = `<button class="btn btn--ghost btn--sm" type="button" disabled>รอยืนยัน...</button>`;
          } else if (item.status === 'returned') {
            const conditionLabel = item.returnCondition === 'damaged' ? ' (ชำรุด)' : '';
            badgeHtml = `<span class="badge badge--returned">✨ คืนแล้ว${conditionLabel}</span>`;
          }

          return `
            <article class="borrow-card" data-card-id="${escapeHtml(item.id)}">
              <div class="borrow-card__head">
                <div class="borrow-card__title">
                  <span style="font-size:1.4rem;">${escapeHtml(item.emoji || '🧹')}</span>
                  <span>${escapeHtml(item.equipmentName)} <strong style="color:var(--brand-700);">x${item.qty} ${escapeHtml(item.unit || 'ชิ้น')}</strong></span>
                </div>
                ${badgeHtml}
              </div>

              <div class="borrow-card__meta">
                <p>📅 ยืมเมื่อ: <strong>${thaiDateMedium(item.borrowedAt)}</strong> · กำหนดคืน: <strong>${thaiDateMedium(item.dueDate)}</strong></p>
                <p>📍 เวรที่นำไปใช้: ${escapeHtml(item.dutyLabel)}</p>
                ${item.conditionNote ? `<p style="margin-top:4px;color:var(--ink-700);">💬 สภาพ/หมายเหตุ: ${escapeHtml(item.conditionNote)}</p>` : ''}
              </div>

              ${actionHtml ? `<div class="borrow-card__actions">${actionHtml}</div>` : ''}
            </article>`;
        }).join('');
      } else {
        listHtml = App.layout.empty({
          icon: 'sparkles',
          title: currentTab === 'active' ? 'ไม่มีอุปกรณ์ที่กำลังยืมอยู่' : 'ยังไม่มีประวัติการคืนอุปกรณ์',
          text: currentTab === 'active' ? 'คุณสามารถเลือกยืมอุปกรณ์ได้จากหน้ารายการอุปกรณ์' : '',
          actionHtml: currentTab === 'active' ? '<a class="btn btn--primary btn--sm" href="#/equipment">ไปที่รายการอุปกรณ์</a>' : ''
        });
      }

      return `
        ${App.layout.header({ eyebrow: 'อุปกรณ์', title: 'รายการที่ฉันยืม', backHref: '#/equipment', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- แท็บสลับหน้า -->
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn ${currentTab === 'active' ? 'is-active' : ''}"
                    role="tab" data-tab="active" aria-selected="${currentTab === 'active'}">
              <span>กำลังยืม</span>
              <span class="tab-badge">${activeList.length}</span>
            </button>
            <button type="button" class="tab-btn ${currentTab === 'history' ? 'is-active' : ''}"
                    role="tab" data-tab="history" aria-selected="${currentTab === 'history'}">
              <span>ประวัติการคืน</span>
              <span class="tab-badge">${historyList.length}</span>
            </button>
          </div>

          <!-- รายการยืม -->
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${listHtml}
          </div>
        </main>

        ${App.layout.nav('equipment')}`;
    },

    mount() {
      // สลับแท็บ
      document.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentTab = btn.dataset.tab;
          App.router.route();
        });
      });

      // ปุ่มแจ้งคืน
      document.querySelectorAll('[data-return-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const borrowId = btn.dataset.returnId;
          const borrowRecord = App.store.getBorrow(borrowId);
          if (!borrowRecord) return;

          const modalBody = `
            <div style="margin-top:10px;">
              <dl class="summary">
                <dt>อุปกรณ์</dt><dd>${escapeHtml(borrowRecord.equipmentName)} x${borrowRecord.qty} ${escapeHtml(borrowRecord.unit || 'ชิ้น')}</dd>
                <dt>เวรที่ใช้</dt><dd>${escapeHtml(borrowRecord.dutyLabel)}</dd>
              </dl>
              <div class="field" style="margin-top:14px;">
                <label class="field__label">สภาพอุปกรณ์ตอนแจ้งคืน</label>
                <div class="radio-card-group" id="return-condition-group">
                  <label class="radio-card is-selected" id="return-cond-normal">
                    <input type="radio" name="return_condition" value="normal" checked>
                    <span>ปกติ (ใช้งานได้ดี)</span>
                  </label>
                  <label class="radio-card" id="return-cond-damaged">
                    <input type="radio" name="return_condition" value="damaged">
                    <span>ชำรุด / เสียหาย</span>
                  </label>
                </div>
              </div>
              <div class="field" style="margin-top:10px;">
                <label class="field__label" for="return-note">หมายเหตุเพิ่มเติม (ถ้ามี)</label>
                <input class="input" id="return-note" type="text" placeholder="เช่น ทำความสะอาดแล้ว หรือด้ามหัก">
              </div>
              <p class="notice" style="margin-top:12px;">
                ${App.icon('info')}
                <span><strong>ระบบจำลอง (Frontend Mock)</strong>: เมื่อกดแจ้งคืน สถานะจะเปลี่ยนเป็น "รอ Admin ยืนยันคืน" สามารถใช้บัญชีผู้ดูแลระบบ (admin) เข้าไปกดยืนยันรับคืนที่หน้า A07 ได้</span>
              </p>
            </div>`;

          const result = await App.modal.confirm({
            title: `แจ้งคืน: ${borrowRecord.equipmentName}`,
            description: 'กรุณาตรวจสอบสภาพอุปกรณ์ก่อนส่งคืน',
            bodyHtml: modalBody,
            confirmLabel: 'ยืนยันแจ้งคืน',
            cancelLabel: 'ยกเลิก'
          });

          if (!result.confirmed) return;

          // อ่านค่าจาก modal (หากผู้ใช้เปลี่ยนสภาพ)
          const conditionInput = document.querySelector('input[name="return_condition"]:checked');
          const condition = conditionInput ? conditionInput.value : 'normal';
          const noteInput = document.getElementById('return-note');
          const note = noteInput ? noteInput.value.trim() : '';

          try {
            App.store.requestReturn(borrowId, { condition, note });
            App.toast.show(
              'จำลองการแจ้งคืนสำเร็จ: ส่งคำขอไปยัง Admin แล้ว (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)',
              'success'
            );
            App.router.route();
          } catch (err) {
            App.toast.show(err.message, 'error');
          }
        });
      });
    }
  };
})();
