/* =========================================================
   pages/admin-members.js — A02 รายชื่อสมาชิก & A03 ฟอร์มสมาชิก
   (FR-01, NFR-03, NFR-04)
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml, initial, debounce } = App.utils;

  App.pages = App.pages || {};

  let memberSearchQuery = '';

  /* =========================================================
     A02 — รายชื่อสมาชิก
     ========================================================= */
  App.pages.adminMembers = {
    title: 'จัดการรายชื่อสมาชิก',

    render() {
      const user = App.store.getUser();
      if (!user) return '';

      const allUsers = App.store.listUsers();
      const q = memberSearchQuery.toLowerCase().trim();
      const filtered = allUsers.filter((u) => {
        if (!q) return true;
        return u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
      });

      const listHtml = filtered.length > 0
        ? filtered.map((u) => {
            const isMe = u.id === user.id;
            const roleBadge = u.role === 'admin'
              ? '<span class="badge badge--admin">Admin</span>'
              : '<span class="badge badge--member">สมาชิก</span>';

            return `
              <article class="member-card" data-member-id="${escapeHtml(u.id)}">
                <div class="member-card__main">
                  <div class="member-card__avatar">${escapeHtml(initial(u.name))}</div>
                  <div class="member-card__info">
                    <div style="display:flex;align-items:center;gap:6px;">
                      <p class="member-card__name">${escapeHtml(u.name)}</p>
                      ${roleBadge}
                    </div>
                    <p class="member-card__meta">@${escapeHtml(u.username)} ${isMe ? '(คุณ)' : ''}</p>
                  </div>
                </div>

                <div class="member-card__actions">
                  <a class="icon-btn" href="#/admin/member-form/${encodeURIComponent(u.id)}"
                     aria-label="แก้ไข ${escapeHtml(u.name)}" title="แก้ไขข้อมูล">
                    ${App.icon('edit')}
                  </a>
                  ${!isMe ? `
                    <button type="button" class="icon-btn" data-delete-user="${escapeHtml(u.id)}"
                            data-delete-name="${escapeHtml(u.name)}" aria-label="ลบ ${escapeHtml(u.name)}"
                            title="ลบสมาชิก" style="color:var(--danger-600);">
                      ${App.icon('trash')}
                    </button>` : ''}
                </div>
              </article>`;
          }).join('')
        : App.layout.empty({
            icon: 'users',
            title: 'ไม่พบสมาชิกตามคำค้นหา',
            text: 'ลองค้นหาด้วยชื่อหรือชื่อผู้ใช้อื่น'
          });

      return `
        ${App.layout.header({ eyebrow: 'ผู้ดูแลระบบ', title: 'สมาชิก', user })}

        <main class="app-main" id="main" tabindex="-1">
          <!-- แถบค้นหาและปุ่มเพิ่ม -->
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="search" style="flex:1;">
              ${App.icon('search', 'search__icon')}
              <input class="search__input" id="member-search" type="search"
                     placeholder="ค้นหาชื่อหรือชื่อผู้ใช้" aria-label="ค้นหาสมาชิก"
                     value="${escapeHtml(memberSearchQuery)}" autocomplete="off">
            </div>
            <a class="btn btn--primary btn--sm" href="#/admin/member-form" style="flex:none;">
              + เพิ่มสมาชิก
            </a>
          </div>

          <p class="text-sm muted">มีสมาชิกทั้งหมด <strong>${filtered.length}</strong> คน</p>

          <div class="member-list">
            ${listHtml}
          </div>
        </main>

        ${App.layout.nav('members')}`;
    },

    mount() {
      const search = document.getElementById('member-search');
      if (search) {
        search.addEventListener('input', debounce((e) => {
          memberSearchQuery = e.target.value;
          App.router.route();
        }, 200));
      }

      // ปุ่มลบสมาชิก (NFR-04: หน้ายืนยันก่อนลบ)
      document.querySelectorAll('[data-delete-user]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const userId = btn.dataset.deleteUser;
          const userName = btn.dataset.deleteName;

          const result = await App.modal.confirm({
            title: `ยืนยันการลบสมาชิก?`,
            description: `ต้องการลบ "${userName}" หรือไม่? ข้อมูลการปฏิบัติงานเดิมจะยังคงอยู่`,
            confirmLabel: 'ลบสมาชิก',
            cancelLabel: 'ยกเลิก',
            tone: 'danger'
          });

          if (!result.confirmed) return;

          try {
            App.store.deleteUser(userId);
            App.toast.show(`จำลองการลบสมาชิก "${userName}" เรียบร้อย (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)`, 'info');
            App.router.route();
          } catch (err) {
            App.toast.show(err.message, 'error');
          }
        });
      });
    }
  };

  /* =========================================================
     A03 — ฟอร์มเพิ่ม/แก้ไขสมาชิก
     ========================================================= */
  App.pages.adminMemberForm = {
    title: 'ฟอร์มสมาชิก',

    render(params) {
      const user = App.store.getUser();
      const isEdit = Boolean(params && params.id);
      const targetUser = isEdit ? App.store.getUserById(params.id) : null;

      if (isEdit && !targetUser) {
        return `
          ${App.layout.header({ eyebrow: 'สมาชิก', title: 'ไม่พบผู้ใช้', backHref: '#/admin/members', user })}
          <main class="app-main app-main--plain" id="main" tabindex="-1">
            ${App.layout.empty({
              icon: 'alert',
              title: 'ไม่พบข้อมูลสมาชิก',
              actionHtml: '<a class="btn btn--ghost btn--sm" href="#/admin/members">กลับหน้ารายชื่อสมาชิก</a>'
            })}
          </main>
          ${App.layout.nav('members')}`;
      }

      const role = targetUser ? targetUser.role : 'member';

      return `
        ${App.layout.header({
          eyebrow: 'จัดการสมาชิก',
          title: isEdit ? 'แก้ไขข้อมูลสมาชิก' : 'เพิ่มสมาชิกใหม่',
          backHref: '#/admin/members',
          user
        })}

        <main class="app-main" id="main" tabindex="-1">
          <form class="card form" id="member-form" novalidate>
            <div class="field">
              <label class="field__label" for="member-name">
                ชื่อ-นามสกุล <span class="req" aria-hidden="true">*</span>
              </label>
              <input class="input" id="member-name" name="name" type="text"
                     placeholder="เช่น บรรธิตา" value="${escapeHtml(targetUser ? targetUser.name : '')}"
                     required aria-describedby="name-error">
              <p class="field__error" id="name-error" hidden></p>
            </div>

            <div class="field">
              <label class="field__label" for="member-username">
                ชื่อผู้ใช้ (Username) <span class="req" aria-hidden="true">*</span>
              </label>
              <input class="input" id="member-username" name="username" type="text"
                     placeholder="เช่น banthita" autocomplete="off" autocapitalize="none"
                     value="${escapeHtml(targetUser ? targetUser.username : '')}"
                     required aria-describedby="username-error">
              <p class="field__error" id="username-error" hidden></p>
            </div>

            <div class="field">
              <label class="field__label" for="member-password">
                ${isEdit ? 'รหัสผ่านใหม่ (เว้นว่างหากไม่เปลี่ยน)' : 'รหัสผ่านเริ่มต้น <span class="req" aria-hidden="true">*</span>'}
              </label>
              <input class="input" id="member-password" name="password" type="text"
                     placeholder="${isEdit ? 'เว้นว่างไว้เพื่อใช้รหัสผ่านเดิม' : 'อย่างน้อย 6 ตัวอักษร'}"
                     ${!isEdit ? 'required' : ''} aria-describedby="password-error">
              <p class="field__error" id="password-error" hidden></p>
            </div>

            <div class="field">
              <label class="field__label">บทบาทในระบบ <span class="req" aria-hidden="true">*</span></label>
              <div class="radio-card-group">
                <label class="radio-card ${role === 'member' ? 'is-selected' : ''}" id="role-member-card">
                  <input type="radio" name="role" value="member" ${role === 'member' ? 'checked' : ''}>
                  <span>👤 สมาชิกทั่วไป</span>
                </label>
                <label class="radio-card ${role === 'admin' ? 'is-selected' : ''}" id="role-admin-card">
                  <input type="radio" name="role" value="admin" ${role === 'admin' ? 'checked' : ''}>
                  <span>🛡️ ผู้ดูแลระบบ</span>
                </label>
              </div>
            </div>

            <!-- คำเตือนจำลอง -->
            <p class="notice">
              ${App.icon('info')}
              <span><strong>ระบบจำลอง (Frontend Mock)</strong>: ข้อมูลสมาชิกจะถูกจัดเก็บในหน่วยความจำของเบราว์เซอร์เครื่องนี้ ยังไม่มีการเชื่อมต่อกับระบบฐานข้อมูลจริง</span>
            </p>

            <div class="form__actions">
              <button class="btn btn--primary btn--block" type="submit">
                ${isEdit ? 'บันทึกการแก้ไข' : 'บันทึกเพิ่มสมาชิก'}
              </button>
              <a class="btn btn--ghost btn--block" href="#/admin/members">ยกเลิก</a>
            </div>
          </form>
        </main>

        ${App.layout.nav('members')}`;
    },

    mount(params) {
      const isEdit = Boolean(params && params.id);
      const form = document.getElementById('member-form');
      if (!form) return;

      const nameInput = document.getElementById('member-name');
      const usernameInput = document.getElementById('member-username');
      const passwordInput = document.getElementById('member-password');
      const nameError = document.getElementById('name-error');
      const usernameError = document.getElementById('username-error');
      const passwordError = document.getElementById('password-error');

      const setError = (input, errorEl, msg) => {
        input.setAttribute('aria-invalid', 'true');
        errorEl.textContent = msg;
        errorEl.hidden = false;
      };

      const clearError = (input, errorEl) => {
        input.removeAttribute('aria-invalid');
        errorEl.hidden = true;
      };

      nameInput.addEventListener('input', () => clearError(nameInput, nameError));
      usernameInput.addEventListener('input', () => clearError(usernameInput, usernameError));
      passwordInput.addEventListener('input', () => clearError(passwordInput, passwordError));

      // จัดการ Radio การเลือกบทบาท
      form.querySelectorAll('input[name="role"]').forEach((r) => {
        r.addEventListener('change', () => {
          form.querySelectorAll('.radio-card').forEach((c) => c.classList.remove('is-selected'));
          r.closest('.radio-card').classList.add('is-selected');
        });
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        const nameVal = nameInput.value.trim();
        const usernameVal = usernameInput.value.trim();
        const passwordVal = passwordInput.value.trim();
        const roleVal = form.querySelector('input[name="role"]:checked').value;

        if (!nameVal) {
          setError(nameInput, nameError, 'กรุณากรอกชื่อ-นามสกุล');
          valid = false;
        }

        if (!usernameVal) {
          setError(usernameInput, usernameError, 'กรุณากรอกชื่อผู้ใช้');
          valid = false;
        } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(usernameVal)) {
          setError(usernameInput, usernameError, 'ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษหรือตัวเลข 3-20 ตัวอักษร');
          valid = false;
        }

        if (!isEdit && (!passwordVal || passwordVal.length < 6)) {
          setError(passwordInput, passwordError, 'รหัสผ่านเริ่มต้นต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
          valid = false;
        }

        if (!valid) return;

        try {
          if (isEdit) {
            App.store.updateUser(params.id, {
              name: nameVal,
              username: usernameVal,
              password: passwordVal || undefined,
              role: roleVal
            });
            App.toast.show('จำลองการแก้ไขข้อมูลสมาชิกสำเร็จ (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)', 'success');
          } else {
            App.store.addUser({
              name: nameVal,
              username: usernameVal,
              password: passwordVal,
              role: roleVal
            });
            App.toast.show('จำลองการเพิ่มสมาชิกใหม่สำเร็จ (บันทึกในเบราว์เซอร์ - ยังไม่มี Backend)', 'success');
          }
          window.location.hash = '#/admin/members';
        } catch (err) {
          setError(usernameInput, usernameError, err.message);
          usernameInput.focus();
        }
      });
    }
  };
})();
