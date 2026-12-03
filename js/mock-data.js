/* =========================================================
   mock-data.js — ข้อมูลจำลอง (แทนฐานข้อมูล)
   ⚠️ ไฟล์นี้ไม่ใช่ฐานข้อมูลจริง ทุกอย่างอยู่ในเบราว์เซอร์เท่านั้น
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});

  App.mock = {
    /* ---------- บัญชีผู้ใช้จำลอง (S01, A02) ---------- */
    users: [
      { id: 'u1', username: 'banthita', password: '123456',   name: 'บรรธิตา',         role: 'member' },
      { id: 'u2', username: 'somying',  password: '123456',   name: 'สมหญิง รักสะอาด', role: 'member' },
      { id: 'u3', username: 'somsak',   password: '123456',   name: 'สมศักดิ์ ขยันงาน', role: 'member' },
      { id: 'u4', username: 'manee',    password: '123456',   name: 'มานี มีวินัย',     role: 'member' },
      { id: 'u9', username: 'admin',    password: 'admin123', name: 'ผู้ดูแลระบบ',      role: 'admin'  }
    ],

    /* ---------- พื้นที่และหน้าที่รับผิดชอบ (FR-03) ---------- */
    areas: ['ห้องเรียน 301', 'โรงอาหาร', 'ทางเดินอาคาร 2', 'ห้องน้ำชั้น 1', 'ห้องสมุด'],
    tasks: ['กวาด-ถูพื้น', 'เช็ดโต๊ะ', 'เก็บขยะและเทขยะ', 'ขัดพื้นและทำความสะอาดอ่าง', 'จัดโต๊ะและกวาดพื้น'],

    /* ---------- รายการอุปกรณ์ (M06, FR-08, FR-09) ---------- */
    equipment: [
      {
        id: 'eq-01',
        name: 'ไม้กวาด',
        emoji: '🧹',
        category: 'กวาดพื้น',
        unit: 'ด้าม',
        total: 5,
        available: 3,
        note: 'ไม้กวาดทางมะพร้าว สำหรับกวาดพื้นทั่วไป'
      },
      {
        id: 'eq-02',
        name: 'ไม้ถูพื้น',
        emoji: '🧽',
        category: 'ถูพื้น',
        unit: 'ด้าม',
        total: 4,
        available: 1,
        note: 'ไม้ถูพื้นพร้อมคันบิด ใช้กับถังน้ำ'
      },
      {
        id: 'eq-03',
        name: 'ถังน้ำ',
        emoji: '🪣',
        category: 'ถูพื้น',
        unit: 'ใบ',
        total: 3,
        available: 0,
        note: 'ถังน้ำขนาด 15 ลิตร พร้อมที่บิด'
      },
      {
        id: 'eq-04',
        name: 'ผ้าไมโครไฟเบอร์',
        emoji: '🧺',
        category: 'เช็ดทำความสะอาด',
        unit: 'ผืน',
        total: 10,
        available: 7,
        note: 'ผ้าเช็ดอเนกประสงค์ ซักทำความสะอาดได้'
      },
      {
        id: 'eq-05',
        name: 'น้ำยาเช็ดกระจก',
        emoji: '🧴',
        category: 'เช็ดทำความสะอาด',
        unit: 'ขวด',
        total: 6,
        available: 2,
        note: 'น้ำยาสำหรับกระจกและผิวอะลูมิเนียม'
      },
      {
        id: 'eq-06',
        name: 'ถังขยะ',
        emoji: '🗑️',
        category: 'เก็บขยะ',
        unit: 'ใบ',
        total: 8,
        available: 8,
        note: 'ถังขยะมีฝาปิด ขนาด 20 ลิตร'
      }
    ],

    /**
     * สร้างเวรทำความสะอาด (วันนี้, อนาคต และประวัติย้อนหลัง)
     * อ้างอิงตาม Design.md (FR-02, FR-04, FR-05, FR-06)
     */
    createDuties() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const offsetToWed = (3 - today.getDay() + 7) % 7;
      const targetWed = new Date(today);
      targetWed.setDate(today.getDate() + (offsetToWed === 0 ? 0 : offsetToWed));

      const duties = [
        // เวรวันนี้ / พุธที่ใกล้ที่สุด (ตรงกับ M01, M03 ใน Design.md)
        {
          id: 'duty-current-1',
          date: App.utils.toISODate(targetWed),
          start: '15:30',
          end: '16:00',
          area: 'ห้องเรียน 301',
          task: 'กวาด-ถูพื้น',
          assignedUserIds: ['u1', 'u2'],
          status: 'pending', // ⏳ ยังไม่ปฏิบัติ
          note: '',
          repeatWeekly: true,
          completedAt: null
        },
        {
          id: 'duty-current-2',
          date: App.utils.toISODate(targetWed),
          start: '15:30',
          end: '16:00',
          area: 'โรงอาหาร',
          task: 'เช็ดโต๊ะ',
          assignedUserIds: ['u3'],
          status: 'pending',
          note: '',
          repeatWeekly: true,
          completedAt: null
        },
        {
          id: 'duty-current-3',
          date: App.utils.toISODate(targetWed),
          start: '15:30',
          end: '16:00',
          area: 'ทางเดินอาคาร 2',
          task: 'เก็บขยะและเทขยะ',
          assignedUserIds: ['u4'],
          status: 'pending',
          note: '',
          repeatWeekly: false,
          completedAt: null
        }
      ];

      // เวรในอนาคต (สัปดาห์ที่ 2, 3, 4)
      const next1 = new Date(targetWed); next1.setDate(targetWed.getDate() + 7);
      const next2 = new Date(targetWed); next2.setDate(targetWed.getDate() + 14);
      const next3 = new Date(targetWed); next3.setDate(targetWed.getDate() + 21);

      duties.push(
        {
          id: 'duty-future-1',
          date: App.utils.toISODate(next1),
          start: '15:30',
          end: '16:00',
          area: 'โรงอาหาร',
          task: 'เช็ดโต๊ะ',
          assignedUserIds: ['u1', 'u3'],
          status: 'pending',
          note: '',
          repeatWeekly: true,
          completedAt: null
        },
        {
          id: 'duty-future-2',
          date: App.utils.toISODate(next2),
          start: '15:30',
          end: '16:00',
          area: 'ทางเดินอาคาร 2',
          task: 'เก็บขยะและเทขยะ',
          assignedUserIds: ['u1', 'u4'],
          status: 'pending',
          note: '',
          repeatWeekly: true,
          completedAt: null
        },
        {
          id: 'duty-future-3',
          date: App.utils.toISODate(next3),
          start: '15:30',
          end: '16:00',
          area: 'ห้องน้ำชั้น 1',
          task: 'ขัดพื้นและทำความสะอาดอ่าง',
          assignedUserIds: ['u2', 'u3'],
          status: 'pending',
          note: '',
          repeatWeekly: false,
          completedAt: null
        }
      );

      // เวรย้อนหลังสำหรับประวัติ (M04: บรรธิตา สรุป ✅ 8 ❌ 1, A06: สรุปทั้งหมด)
      const pastConfigs = [
        { daysAgo: 7,  area: 'ห้องเรียน 301', task: 'เทขยะ',           users: ['u1'],       status: 'completed', note: 'ทิ้งขยะและเปลี่ยนถุงดำเรียบร้อย' },
        { daysAgo: 14, area: 'โรงอาหาร',      task: 'เช็ดโต๊ะ',         users: ['u1', 'u2'], status: 'completed', note: 'เช็ดสะอาดทุกโต๊ะ' },
        { daysAgo: 21, area: 'ห้องเรียน 301', task: 'กวาด-ถูพื้น',      users: ['u1'],       status: 'missed',    note: 'ไม่ได้ปฏิบัติงาน (ติดกิจกรรมโรงเรียน)' },
        { daysAgo: 28, area: 'ทางเดินอาคาร 2', task: 'เก็บขยะและเทขยะ', users: ['u1'],       status: 'completed', note: 'เก็บขยะบริเวณทางเดินเรียบร้อย' },
        { daysAgo: 35, area: 'ห้องเรียน 301', task: 'กวาด-ถูพื้น',      users: ['u1', 'u3'], status: 'completed', note: 'เรียบร้อย' },
        { daysAgo: 42, area: 'ห้องสมุด',      task: 'จัดโต๊ะและกวาดพื้น', users: ['u1'],      status: 'completed', note: 'จัดเก้าอี้และกวาดฝุ่นเรียบร้อย' },
        { daysAgo: 49, area: 'โรงอาหาร',      task: 'เช็ดโต๊ะ',         users: ['u1'],       status: 'completed', note: 'สะอาดเรียบร้อย' },
        { daysAgo: 56, area: 'ห้องเรียน 301', task: 'กวาด-ถูพื้น',      users: ['u1', 'u4'], status: 'completed', note: 'กวาดและถูเสร็จตรงเวลา' },
        { daysAgo: 63, area: 'ทางเดินอาคาร 2', task: 'เก็บขยะและเทขยะ', users: ['u1'],       status: 'completed', note: 'เรียบร้อยดี' },
        // สมาชิกคนอื่น ๆ เพื่อให้ภาพรวม A06 มีสถิติสมบูรณ์
        { daysAgo: 7,  area: 'โรงอาหาร',      task: 'เช็ดโต๊ะ',         users: ['u2'],       status: 'completed', note: 'เช็ดโต๊ะอาหารสะอาด' },
        { daysAgo: 7,  area: 'ห้องน้ำชั้น 1', task: 'ขัดพื้น',          users: ['u3'],       status: 'missed',    note: 'ขาดการปฏิบัติหน้าที่' },
        { daysAgo: 14, area: 'ทางเดินอาคาร 2', task: 'เก็บขยะ',         users: ['u4'],       status: 'completed', note: 'เรียบร้อย' },
        { daysAgo: 21, area: 'โรงอาหาร',      task: 'เช็ดโต๊ะ',         users: ['u3'],       status: 'completed', note: 'เรียบร้อย' },
        { daysAgo: 28, area: 'ห้องน้ำชั้น 1', task: 'ขัดพื้น',          users: ['u2'],       status: 'completed', note: 'ขัดพื้นสะอาด' },
        { daysAgo: 35, area: 'โรงอาหาร',      task: 'เช็ดโต๊ะ',         users: ['u4'],       status: 'missed',    note: 'ลากิจ' }
      ];

      pastConfigs.forEach((cfg, idx) => {
        const d = new Date(targetWed);
        d.setDate(targetWed.getDate() - cfg.daysAgo);
        duties.push({
          id: `duty-past-${idx + 1}`,
          date: App.utils.toISODate(d),
          start: '15:30',
          end: '16:00',
          area: cfg.area,
          task: cfg.task,
          assignedUserIds: cfg.users,
          status: cfg.status,
          note: cfg.note,
          repeatWeekly: false,
          completedAt: cfg.status === 'completed' ? `${App.utils.toISODate(d)}T16:05:00` : null
        });
      });

      return duties;
    },

    /**
     * สร้างรายการแจ้งเตือนจำลอง (M05, FR-07)
     */
    createNotifications() {
      return [
        {
          id: 'noti-1',
          userId: 'u1',
          title: 'พรุ่งนี้ถึงเวรของคุณ',
          message: 'เวรทำความสะอาด: พุธ 15:30 ห้องเรียน 301 (กวาด-ถูพื้น)',
          time: 'เมื่อวานนี้ 18:00',
          read: false,
          link: '#/schedule'
        },
        {
          id: 'noti-2',
          userId: 'u1',
          title: 'ไม้ถูพื้นครบกำหนดคืนพรุ่งนี้',
          message: 'รายการยืมไม้ถูพื้น x1 กำหนดคืนภายในวันที่เข้าเวร',
          time: 'เมื่อวานนี้ 18:00',
          read: false,
          link: '#/my-borrows'
        },
        {
          id: 'noti-3',
          userId: 'u1',
          title: 'Admin ยืนยันรับคืนแล้ว',
          message: 'ยืนยันรับคืนผ้าไมโครไฟเบอร์ x2 สภาพปกติ เรียบร้อย',
          time: '5 พ.ย. 16:10',
          read: true,
          link: '#/my-borrows'
        },
        {
          id: 'noti-4',
          userId: 'u2',
          title: 'มีรายการอุปกรณ์รอยืนยันคืน',
          message: 'คุณแจ้งคืนถังน้ำ x1 กำลังรอให้ผู้ดูแลระบบตรวจสอบ',
          time: 'วันนี้ 10:00',
          read: false,
          link: '#/my-borrows'
        }
      ];
    },

    /**
     * สร้างรายการยืม-คืนจำลอง (M08, A07, FR-10, FR-11)
     */
    createBorrows() {
      const today = App.utils.todayISO();
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 7);
      const pastISO = App.utils.toISODate(pastDate);

      return [
        {
          id: 'br-demo-1',
          userId: 'u1',
          userName: 'บรรธิตา',
          equipmentId: 'eq-02',
          equipmentName: 'ไม้ถูพื้น',
          emoji: '🧽',
          unit: 'ด้าม',
          qty: 1,
          dutyId: 'duty-current-1',
          dutyLabel: 'ห้องเรียน 301 (กวาด-ถูพื้น)',
          borrowedAt: today,
          dueDate: today,
          status: 'active', // กำลังยืม
          returnCondition: null,
          conditionNote: ''
        },
        {
          id: 'br-demo-2',
          userId: 'u1',
          userName: 'บรรธิตา',
          equipmentId: 'eq-01',
          equipmentName: 'ไม้กวาด',
          emoji: '🧹',
          unit: 'ด้าม',
          qty: 2,
          dutyId: 'duty-past-1',
          dutyLabel: 'ห้องเรียน 301 (เทขยะ)',
          borrowedAt: pastISO,
          dueDate: pastISO,
          status: 'overdue', // เลยกำหนด
          returnCondition: null,
          conditionNote: ''
        },
        {
          id: 'br-demo-3',
          userId: 'u2',
          userName: 'สมหญิง รักสะอาด',
          equipmentId: 'eq-03',
          equipmentName: 'ถังน้ำ',
          emoji: '🪣',
          unit: 'ใบ',
          qty: 1,
          dutyId: 'duty-current-1',
          dutyLabel: 'ห้องเรียน 301 (กวาด-ถูพื้น)',
          borrowedAt: today,
          dueDate: today,
          status: 'pending_return', // รอยืนยันคืน
          returnCondition: 'normal',
          conditionNote: 'ล้างทำความสะอาดเรียบร้อย'
        },
        {
          id: 'br-demo-4',
          userId: 'u1',
          userName: 'บรรธิตา',
          equipmentId: 'eq-04',
          equipmentName: 'ผ้าไมโครไฟเบอร์',
          emoji: '🧺',
          unit: 'ผืน',
          qty: 2,
          dutyId: 'duty-past-2',
          dutyLabel: 'โรงอาหาร (เช็ดโต๊ะ)',
          borrowedAt: pastISO,
          dueDate: pastISO,
          status: 'returned', // คืนแล้ว
          returnCondition: 'normal',
          conditionNote: 'ซักตากแห้งแล้ว',
          returnedAt: today
        }
      ];
    }
  };
})();
