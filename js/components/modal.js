/* =========================================================
   modal.js — หน้าต่างยืนยัน (NFR-04: ยืนยันก่อนบันทึก)
   • focus trap + ปิดด้วย Esc + คืนโฟกัสเดิม
   • คืนค่าเป็น Promise<{confirmed:boolean}>
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});

  App.modal = {
    /**
     * @param {object} options
     * @param {string} options.title
     * @param {string} [options.description]
     * @param {string} [options.bodyHtml] เนื้อหาเพิ่มเติม (ต้อง escape เองก่อนส่ง)
     * @param {string} [options.confirmLabel]
     * @param {string} [options.cancelLabel]
     * @param {'primary'|'danger'} [options.tone]
     * @returns {Promise<{confirmed:boolean}>}
     */
    confirm({
      title,
      description = '',
      bodyHtml = '',
      confirmLabel = 'ยืนยัน',
      cancelLabel = 'ยกเลิก',
      tone = 'primary'
    }) {
      return new Promise((resolve) => {
        const root = document.getElementById('overlay-root');
        const previouslyFocused = document.activeElement;

        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        overlay.innerHTML = `
          <div class="dialog" role="dialog" aria-modal="true"
               aria-labelledby="dialog-title" tabindex="-1">
            <div class="dialog__head">
              <h2 class="dialog__title" id="dialog-title">${App.utils.escapeHtml(title)}</h2>
              <button type="button" class="icon-btn" data-cancel aria-label="ปิดหน้าต่าง">
                ${App.icon('close')}
              </button>
            </div>
            ${description ? `<p class="dialog__text">${App.utils.escapeHtml(description)}</p>` : ''}
            ${bodyHtml}
            <div class="dialog__actions">
              <button type="button" class="btn btn--ghost btn--block" data-cancel>
                ${App.utils.escapeHtml(cancelLabel)}
              </button>
              <button type="button" class="btn btn--${tone === 'danger' ? 'danger' : 'primary'} btn--block" data-confirm>
                ${App.utils.escapeHtml(confirmLabel)}
              </button>
            </div>
          </div>`;

        root.appendChild(overlay);
        document.body.style.overflow = 'hidden';

        const dialog = overlay.querySelector('.dialog');

        const close = (confirmed) => {
          document.removeEventListener('keydown', onKeydown, true);
          overlay.remove();
          document.body.style.overflow = '';
          if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
            previouslyFocused.focus({ preventScroll: true });
          }
          resolve({ confirmed });
        };

        function onKeydown(event) {
          if (event.key === 'Escape') {
            event.preventDefault();
            close(false);
            return;
          }
          if (event.key !== 'Tab') return;

          const focusables = Array.from(
            dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
          ).filter((el) => !el.disabled);

          if (focusables.length === 0) return;

          const first = focusables[0];
          const last = focusables[focusables.length - 1];

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }

        overlay.addEventListener('click', (event) => {
          if (event.target === overlay) close(false);
          if (event.target.closest('[data-cancel]')) close(false);
          if (event.target.closest('[data-confirm]')) close(true);
        });

        document.addEventListener('keydown', onKeydown, true);

        window.requestAnimationFrame(() => {
          const confirmButton = dialog.querySelector('[data-confirm]');
          (confirmButton || dialog).focus({ preventScroll: true });
        });
      });
    }
  };
})();
