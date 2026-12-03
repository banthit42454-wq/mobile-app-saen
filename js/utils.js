/* =========================================================
   utils.js — ฟังก์ชันช่วยเหลือทั่วไป
   หมายเหตุ: ไม่ใช้ `this` ภายใน hàm เพื่อให้ destructure ไปใช้ได้
   ========================================================= */
(function () {
  'use strict';

  window.App = window.App || {};

  const DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const DAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
                        'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

  const ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  /** ป้องกัน XSS เวลานำข้อความไปต่อใน innerHTML */
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
  }

  /** 'YYYY-MM-DD' -> Date ตามเวลาท้องถิ่น (ไม่ให้ timezone เลื่อนวัน) */
  function parseISODate(iso) {
    const parts = String(iso).split('-').map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  /** Date -> 'YYYY-MM-DD' */
  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function todayISO() {
    return toISODate(new Date());
  }

  /** 'พฤหัสบดี 12 พ.ย. 2569' */
  function thaiDateLong(iso) {
    const d = parseISODate(iso);
    return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear() + 543}`;
  }

  /** 'พฤ. 12 พ.ย.' */
  function thaiDateWithDay(iso) {
    const d = parseISODate(iso);
    return `${DAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  }

  /** '12 พ.ย. 2569' */
  function thaiDateMedium(iso) {
    const d = parseISODate(iso);
    return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear() + 543}`;
  }

  /** จำกัดค่าให้อยู่ในช่วง [min, max] */
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /** หน่วงการเรียกฟังก์ชัน (ใช้กับช่องค้นหา) */
  function debounce(fn, wait = 150) {
    let timer = null;
    return function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  /** ตัวอักษรแรกของชื่อ ใช้ทำ avatar */
  function initial(name) {
    return String(name || '?').trim().charAt(0) || '?';
  }

  window.App.utils = {
    escapeHtml,
    parseISODate,
    toISODate,
    todayISO,
    thaiDateLong,
    thaiDateWithDay,
    thaiDateMedium,
    clamp,
    debounce,
    initial
  };
})();
