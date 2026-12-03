/* =========================================================
   pages/equipment-list.js — M06 รายการอุปกรณ์ (FR-09)
   • ค้นหา + ตัวกรอง + จำนวนคงเหลือ
   • แตะการ์ดหรือปุ่ม "ยืม" เพื่อไปฟอร์ม M07
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, debounce } = App.utils;

  App.pages = App.pages || {};

  /* สถานะตัวกรอง/คำค้น เก็บไว้ในหน่วยความจำ เพื่อคงค่าเมื่อกดย้อนกลับจาก M07 */
  let currentQuery = '';
  let currentFilter = 'all';

  const FILTERS = [
    { key: 'all', label: 'ทั้งหมด' },
    { key: 'available', label: 'พร้อมยืม' },
    { key: 'out', label: 'หมด' }
  ];

  function statusOf(equipment) {
    if (equipment.available <= 0) {
      return { key: 'out', label: '🍂 หมด', hint: 'ไม่สามารถยืมได้ในขณะนี้' };
    }
    if (equipment.available / equipment.total <= 0.4) {
      return { key: 'low', label: '🍯 เหลือน้อย', hint: `ยืมได้สูงสุด ${equipment.available} ${equipment.unit}` };
    }
    return { key: 'ok', label: '🌿 พร้อมยืม', hint: `ยืมได้สูงสุด ${equipment.available} ${equipment.unit}` };
  }

  function cardHtml(equipment) {
    const status = statusOf(equipment);
    const percent = Math.round((equipment.available / equipment.total) * 100);
    const isOut = equipment.available <= 0;

    return `
      <article class="eq-card ${isOut ? 'is-out' : ''}" data-equipment-id="${escapeHtml(equipment.id)}">
        <div class="eq-card__top">
          <div class="eq-card__media" aria-hidden="true">${escapeHtml(equipment.emoji)}</div>
          <div class="eq-card__info">
            <div class="eq-card__title-row">
              <h2 class="eq-card__title">
                <a href="#/equipment/${encodeURIComponent(equipment.id)}/borrow">${escapeHtml(equipment.name)}</a>
              </h2>
              <span class="badge badge--${status.key}">${status.label}</span>
            </div>
            <p class="eq-card__desc">${escapeHtml(equipment.note)}</p>
          </div>
        </div>

        <div class="eq-card__stock">
          <div class="stock__line">
            <span>คงเหลือ <strong>${equipment.available}</strong> / ${equipment.total} ${escapeHtml(equipment.unit)}</span>
            <span class="stock__pct">${percent}%</span>
          </div>
          <div class="meter" role="img"
               aria-label="คงเหลือ ${equipment.available} จาก ${equipment.total} ${escapeHtml(equipment.unit)}">
            <span class="meter__fill ${isOut ? 'is-out' : (status.key === 'low' ? 'is-low' : '')}"
                  style="width:${percent}%"></span>
          </div>
        </div>

        <div class="eq-card__actions">
          <span class="eq-card__hint">${escapeHtml(status.hint)}</span>
          ${isOut
            ? `<button class="btn btn--sm" type="button" disabled>หมดแล้ว</button>`
            : `<button class="btn btn--primary btn--sm" type="button"
                       data-borrow="${escapeHtml(equipment.id)}">ยืม 🧹</button>`}
        </div>
      </article>`;
  }

  function filteredList() {
    const query = currentQuery.toLowerCase();

    return App.store.listEquipment().filter((equipment) => {
      const haystack = `${equipment.name} ${equipment.category} ${equipment.note}`.toLowerCase();
      const matchQuery = !query || haystack.includes(query);
      const matchFilter =
        currentFilter === 'all' ||
        (currentFilter === 'available' && equipment.available > 0) ||
        (currentFilter === 'out' && equipment.available <= 0);

      return matchQuery && matchFilter;
    });
  }

  App.pages.equipmentList = {
    title: 'อุปกรณ์ทำความสะอาด',

    render() {
      const user = App.store.getUser();

      const chips = FILTERS.map((filter) => `
        <button type="button" class="chip ${currentFilter === filter.key ? 'is-active' : ''}"
                data-filter="${filter.key}" aria-pressed="${currentFilter === filter.key}">
          ${filter.label}
        </button>`).join('');

      return `
        ${App.layout.header({
          eyebrow: 'เมนูอุปกรณ์',
          title: 'อุปกรณ์ทำความสะอาด',
          user
        })}

        <main class="app-main" id="main" tabindex="-1">
          <div class="toolbar">
            <div class="search">
              ${App.icon('search', 'search__icon')}
              <input class="search__input" id="equipment-search" type="search"
                     placeholder="ค้นหาชื่ออุปกรณ์" aria-label="ค้นหาอุปกรณ์"
                     value="${escapeHtml(currentQuery)}" autocomplete="off">
            </div>
            <div class="chips" role="group" aria-label="ตัวกรองสถานะอุปกรณ์">
              ${chips}
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <p class="list-summary" id="list-summary" aria-live="polite" style="margin:0;"></p>
            <a class="btn btn--ghost btn--sm" href="#/my-borrows" style="flex:none;">
              📦 รายการที่ฉันยืม (${App.store.listBorrows(user ? user.id : null).filter((b) => b.status === 'active' || b.status === 'overdue' || b.status === 'pending_return').length})
            </a>
          </div>

          <div class="equipment-grid" id="equipment-grid"></div>
        </main>

        ${App.layout.nav('equipment')}`;
    },

    mount() {
      const search = document.getElementById('equipment-search');
      const grid = document.getElementById('equipment-grid');
      const summary = document.getElementById('list-summary');
      if (!search || !grid) return;

      const paint = () => {
        const items = filteredList();

        grid.innerHTML = items.length
          ? items.map(cardHtml).join('')
          : App.layout.empty({
              title: 'ไม่พบอุปกรณ์ที่ตรงกับการค้นหา',
              text: 'ลองเปลี่ยนคำค้นหรือล้างตัวกรองเพื่อดูรายการทั้งหมด',
              actionHtml: '<button type="button" class="btn btn--ghost btn--sm" data-clear>ล้างตัวกรอง</button>'
            });

        summary.textContent = items.length
          ? `พบ ${items.length} รายการ`
          : 'ไม่พบรายการที่ตรงกับการค้นหา';

        summary.dataset.count = String(items.length);
      };

      const syncChips = () => {
        document.querySelectorAll('[data-filter]').forEach((chip) => {
          const isActive = chip.dataset.filter === currentFilter;
          chip.classList.toggle('is-active', isActive);
          chip.setAttribute('aria-pressed', String(isActive));
        });
      };

      const clearAll = () => {
        currentQuery = '';
        currentFilter = 'all';
        search.value = '';
        syncChips();
        paint();
        search.focus();
      };

      /* อัปเดตคำค้นทันที แต่หน่วงการวาดรายการเพื่อลดงานระหว่างพิมพ์ */
      const paintDebounced = debounce(paint, 160);
      search.addEventListener('input', () => {
        currentQuery = search.value.trim();
        paintDebounced();
      });

      document.querySelectorAll('[data-filter]').forEach((chip) => {
        chip.addEventListener('click', () => {
          currentQuery = search.value.trim(); // กันค่า lag จาก debounce
          currentFilter = chip.dataset.filter;
          syncChips();
          paint();
        });
      });

      /* ใช้ event delegation เพราะการ์ดถูกวาดใหม่ทุกครั้งที่กรอง */
      grid.addEventListener('click', (event) => {
        if (event.target.closest('[data-clear]')) {
          clearAll();
          return;
        }

        const borrowButton = event.target.closest('[data-borrow]');
        if (borrowButton) {
          window.location.hash = `#/equipment/${encodeURIComponent(borrowButton.dataset.borrow)}/borrow`;
          return;
        }

        const card = event.target.closest('[data-equipment-id]');
        if (!card) return;

        if (card.classList.contains('is-out')) {
          App.toast.show('อุปกรณ์ชิ้นนี้หมด ไม่สามารถยืมได้ในขณะนี้', 'info');
          return;
        }
        if (event.target.closest('a')) return;

        window.location.hash = `#/equipment/${encodeURIComponent(card.dataset.equipmentId)}/borrow`;
      });

      paint();
    }
  };
})();
