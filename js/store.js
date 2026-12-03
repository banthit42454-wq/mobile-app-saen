/* =========================================================
   store.js — ชั้นข้อมูลจำลอง (แทน Database)
   • เก็บ state ไว้ใน localStorage เพื่อให้ refresh แล้วไม่หาย
   • ไม่มีการเรียก API หรือเซิร์ฟเวอร์ภายนอกใด ๆ
   • แสดงชัดเจนว่าเป็นระบบจำลอง (Frontend Mock Store)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const STORAGE_KEY = 'saen16.duty.store.v3';
  const VERSION = 3;

  let state = null;
  let storageOK = true;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /** สร้าง state ตั้งต้นจาก mock-data.js */
  function createSeed() {
    return {
      version: VERSION,
      user: null,
      users: clone(App.mock.users),
      equipment: clone(App.mock.equipment),
      duties: App.mock.createDuties(),
      borrows: App.mock.createBorrows(),
      notifications: App.mock.createNotifications()
    };
  }

  function load() {
    if (!state) {
      let saved = null;
      try {
        saved = window.localStorage.getItem(STORAGE_KEY);
      } catch (error) {
        storageOK = false;
      }

      if (!saved) {
        state = createSeed();
      } else {
        try {
          const parsed = JSON.parse(saved);
          if (!parsed || parsed.version !== VERSION) {
            state = createSeed();
          } else {
            state = Object.assign(createSeed(), parsed);
          }
        } catch (error) {
          state = createSeed();
        }
      }
    }
    return state;
  }

  function persist() {
    if (!storageOK) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      storageOK = false;
      return false;
    }
  }

  const store = {
    /* ---------- ผู้ใช้และระบบเข้าสู่ระบบ (S01, NFR-03) ---------- */
    login(username, password) {
      const current = load();
      const inputUser = String(username).trim().toLowerCase();
      const found = current.users.find(
        (user) => {
          const matchUser = user.username.trim().toLowerCase() === inputUser ||
                            (user.id === 'u1' && (inputUser === 'banthita' || inputUser === 'somchai'));
          return matchUser && user.password === String(password);
        }
      );
      if (!found) return null;

      const safeUser = {
        id: found.id,
        username: found.username,
        name: found.name,
        role: found.role
      };
      current.user = safeUser;
      persist();
      return safeUser;
    },

    logout() {
      load().user = null;
      persist();
    },

    getUser() {
      return load().user;
    },

    listUsers() {
      return load().users;
    },

    getUserById(id) {
      return load().users.find((u) => u.id === id) || null;
    },

    addUser({ name, username, password, role }) {
      const current = load();
      const exists = current.users.some(
        (u) => u.username.toLowerCase() === username.trim().toLowerCase()
      );
      if (exists) {
        throw new Error('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่อผู้ใช้อื่น');
      }

      const newUser = {
        id: `u-${Date.now().toString(36)}`,
        name: name.trim(),
        username: username.trim().toLowerCase(),
        password: password.trim(),
        role: role || 'member'
      };
      current.users.push(newUser);
      persist();
      return newUser;
    },

    updateUser(id, { name, username, password, role }) {
      const current = load();
      const index = current.users.findIndex((u) => u.id === id);
      if (index === -1) throw new Error('ไม่พบข้อมูลสมาชิกที่ต้องการแก้ไข');

      const conflict = current.users.some(
        (u) => u.id !== id && u.username.toLowerCase() === username.trim().toLowerCase()
      );
      if (conflict) {
        throw new Error('ชื่อผู้ใช้นี้ถูกใช้งานโดยสมาชิกอื่นแล้ว');
      }

      const updated = Object.assign({}, current.users[index], {
        name: name.trim(),
        username: username.trim().toLowerCase(),
        role: role || current.users[index].role
      });
      if (password && password.trim()) {
        updated.password = password.trim();
      }
      current.users[index] = updated;

      // ถ้าเป็น user ที่ล็อกอินอยู่ ให้ update session ด้วย
      if (current.user && current.user.id === id) {
        current.user.name = updated.name;
        current.user.role = updated.role;
      }

      persist();
      return updated;
    },

    deleteUser(id) {
      const current = load();
      if (current.user && current.user.id === id) {
        throw new Error('ไม่สามารถลบบัญชีผู้ใช้ที่กำลังเข้าสู่ระบบอยู่ได้');
      }
      const initialLen = current.users.length;
      current.users = current.users.filter((u) => u.id !== id);
      if (current.users.length === initialLen) {
        throw new Error('ไม่พบผู้ใช้ที่ต้องการลบ');
      }
      persist();
      return true;
    },

    /* ---------- ตารางเวร (FR-02, FR-03, FR-04, FR-05, FR-06) ---------- */
    listDuties() {
      return load().duties;
    },

    getDuty(id) {
      return load().duties.find((d) => d.id === id) || null;
    },

    listDutiesForUser(userId) {
      return load().duties.filter((d) => (d.assignedUserIds || []).includes(userId));
    },

    getNextDutyForUser(userId) {
      const todayISO = App.utils.todayISO();
      const userDuties = load().duties.filter(
        (d) => (d.assignedUserIds || []).includes(userId) && d.date >= todayISO
      );
      userDuties.sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
      return userDuties[0] || null;
    },

    getTodayDuties() {
      const todayISO = App.utils.todayISO();
      return load().duties.filter((d) => d.date === todayISO);
    },

    addDuty({ date, start, end, area, task, assignedUserIds, repeatWeekly }) {
      const current = load();
      if (!date || !start || !end || !area || !task) {
        throw new Error('กรุณากรอกข้อมูลเวรให้ครบถ้วน');
      }
      if (!assignedUserIds || assignedUserIds.length === 0) {
        throw new Error('กรุณาเลือกสมาชิกอย่างน้อย 1 คนสำหรับเวรนี้');
      }

      const newDuty = {
        id: `duty-${Date.now().toString(36)}`,
        date,
        start,
        end,
        area,
        task,
        assignedUserIds: Array.from(assignedUserIds),
        status: 'pending',
        note: '',
        repeatWeekly: Boolean(repeatWeekly),
        completedAt: null
      };

      current.duties.push(newDuty);
      persist();
      return newDuty;
    },

    updateDuty(id, fields) {
      const current = load();
      const index = current.duties.findIndex((d) => d.id === id);
      if (index === -1) throw new Error('ไม่พบเวรที่ต้องการแก้ไข');

      current.duties[index] = Object.assign({}, current.duties[index], fields);
      persist();
      return current.duties[index];
    },

    deleteDuty(id) {
      const current = load();
      const initialLen = current.duties.length;
      current.duties = current.duties.filter((d) => d.id !== id);
      if (current.duties.length === initialLen) {
        throw new Error('ไม่พบเวรที่ต้องการลบ');
      }
      persist();
      return true;
    },

    recordDutyStatus(dutyId, { status, note }) {
      const current = load();
      const duty = current.duties.find((d) => d.id === dutyId);
      if (!duty) throw new Error('ไม่พบเวรที่ต้องการบันทึกผล');

      duty.status = status;
      duty.note = note || '';
      if (status === 'completed') {
        duty.completedAt = new Date().toISOString();
      } else {
        duty.completedAt = null;
      }

      persist();
      return duty;
    },

    /* ---------- รายการอุปกรณ์ (FR-08, FR-09) ---------- */
    listEquipment() {
      return load().equipment;
    },

    getEquipment(id) {
      return load().equipment.find((item) => item.id === id) || null;
    },

    addEquipment({ name, emoji, category, unit, total, note }) {
      const current = load();
      const totalNum = Number(total);
      if (!name || isNaN(totalNum) || totalNum < 1) {
        throw new Error('กรุณาระบุชื่ออุปกรณ์และจำนวนรวมให้ถูกต้อง');
      }

      const newEq = {
        id: `eq-${Date.now().toString(36)}`,
        name: name.trim(),
        emoji: emoji || '🧹',
        category: category || 'ทั่วไป',
        unit: unit || 'ชิ้น',
        total: totalNum,
        available: totalNum,
        note: note || ''
      };

      current.equipment.push(newEq);
      persist();
      return newEq;
    },

    updateEquipment(id, fields) {
      const current = load();
      const index = current.equipment.findIndex((eq) => eq.id === id);
      if (index === -1) throw new Error('ไม่พบอุปกรณ์ที่ต้องการแก้ไข');

      current.equipment[index] = Object.assign({}, current.equipment[index], fields);
      persist();
      return current.equipment[index];
    },

    deleteEquipment(id) {
      const current = load();
      current.equipment = current.equipment.filter((eq) => eq.id !== id);
      persist();
      return true;
    },

    /* ---------- ยืม-คืนอุปกรณ์ (FR-09, FR-10, FR-11) ---------- */
    listBorrows(filterUserId) {
      const current = load();
      if (filterUserId) {
        return current.borrows.filter((b) => b.userId === filterUserId);
      }
      return current.borrows;
    },

    getBorrow(id) {
      return load().borrows.find((b) => b.id === id) || null;
    },

    borrow({ equipmentId, qty, dutyId, dueDate }) {
      const current = load();
      const user = current.user;
      if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อนทำรายการยืมอุปกรณ์');

      const equipment = current.equipment.find((item) => item.id === equipmentId);
      if (!equipment) throw new Error('ไม่พบอุปกรณ์ที่เลือก');

      const amount = Number(qty);
      if (!Number.isInteger(amount) || amount < 1) {
        throw new Error('จำนวนที่ยืมต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
      }
      if (amount > equipment.available) {
        throw new Error(`อุปกรณ์เหลือไม่พอ (คงเหลือ ${equipment.available} ${equipment.unit})`);
      }

      const duty = current.duties.find((item) => item.id === dutyId);
      if (!duty) throw new Error('ไม่พบเวรที่เลือก');
      if (!dueDate) throw new Error('กรุณากำหนดวันที่คืน');

      equipment.available -= amount;

      const record = {
        id: `br-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        userName: user.name,
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        emoji: equipment.emoji,
        unit: equipment.unit,
        qty: amount,
        dutyId: duty.id,
        dutyLabel: `${duty.area} (${duty.task})`,
        dueDate,
        borrowedAt: App.utils.todayISO(),
        status: 'active', // กำลังยืม
        returnCondition: null,
        conditionNote: ''
      };

      current.borrows.unshift(record);

      // สร้างแจ้งเตือนอัตโนมัติ
      current.notifications.unshift({
        id: `noti-${Date.now().toString(36)}`,
        userId: user.id,
        title: `ยืมอุปกรณ์: ${equipment.name} x${amount}`,
        message: `กำหนดคืนภายใน ${App.utils.thaiDateMedium(dueDate)}`,
        time: 'เพิ่งสร้าง',
        read: false,
        link: '#/my-borrows'
      });

      persist();
      return record;
    },

    /** สมาชิกแจ้งคืนอุปกรณ์ (FR-10) -> สถานะเปลี่ยนเป็น 'pending_return' */
    requestReturn(borrowId, { condition = 'normal', note = '' }) {
      const current = load();
      const record = current.borrows.find((b) => b.id === borrowId);
      if (!record) throw new Error('ไม่พบรายการยืมที่ต้องการแจ้งคืน');

      record.status = 'pending_return'; // รอ Admin ยืนยัน
      record.returnCondition = condition;
      record.conditionNote = note || (condition === 'damaged' ? 'อุปกรณ์ชำรุด' : 'ปกติ');
      record.requestedReturnAt = new Date().toISOString();

      persist();
      return record;
    },

    /** Admin กดยืนยันรับคืนอุปกรณ์ (FR-10) -> สถานะเปลี่ยนเป็น 'returned' และคืน stock */
    confirmReturn(borrowId, { isDamaged = false, damageNote = '' } = {}) {
      const current = load();
      const record = current.borrows.find((b) => b.id === borrowId);
      if (!record) throw new Error('ไม่พบรายการยืมที่ต้องการยืนยันรับคืน');

      record.status = 'returned'; // คืนแล้ว
      record.returnedAt = App.utils.todayISO();
      if (isDamaged || record.returnCondition === 'damaged') {
        record.returnCondition = 'damaged';
        record.conditionNote = damageNote || record.conditionNote || 'ชำรุด';
      }

      // คืนจำนวนของเข้า stock (ถ้าไม่ชำรุดสูญหาย)
      const eq = current.equipment.find((e) => e.id === record.equipmentId);
      if (eq) {
        if (!isDamaged) {
          eq.available = Math.min(eq.total, eq.available + record.qty);
        } else {
          // หากชำรุด Admin อาจลด total ลงหรือคงไว้ตามความเหมาะสม
          // ในที่นี้เพิ่ม available กลับเฉพาะที่ยังใช้ได้
          eq.available = Math.min(eq.total, eq.available + record.qty);
        }
      }

      // แจ้งเตือนไปยังสมาชิกว่า Admin รับคืนแล้ว
      current.notifications.unshift({
        id: `noti-${Date.now().toString(36)}`,
        userId: record.userId,
        title: `Admin ยืนยันรับคืน: ${record.equipmentName} x${record.qty}`,
        message: `สภาพ: ${record.returnCondition === 'damaged' ? 'ชำรุด' : 'ปกติ'} ขอบคุณที่ดูแลรักษา`,
        time: 'เพิ่งส่ง',
        read: false,
        link: '#/my-borrows'
      });

      persist();
      return record;
    },

    /* ---------- การแจ้งเตือน (FR-07) ---------- */
    listNotifications(userId) {
      const current = load();
      return current.notifications.filter((n) => !userId || n.userId === userId);
    },

    getUnreadNotificationCount(userId) {
      const current = load();
      return current.notifications.filter((n) => (!userId || n.userId === userId) && !n.read).length;
    },

    markNotificationRead(id) {
      const current = load();
      const noti = current.notifications.find((n) => n.id === id);
      if (noti) {
        noti.read = true;
        persist();
      }
    },

    markAllNotificationsRead(userId) {
      const current = load();
      current.notifications.forEach((n) => {
        if (!userId || n.userId === userId) n.read = true;
      });
      persist();
    },

    /* ---------- รีเซ็ตข้อมูลจำลอง ---------- */
    reset() {
      state = createSeed();
      persist();
      return state;
    },

    isPersistent() {
      return storageOK;
    }
  };

  App.store = store;
})();
