/* =========================================================
   pages/login.js — S01 เข้าสู่ระบบ (จำลอง)
   ตรวจสอบกับข้อมูลผู้ใช้ใน mock-data.js เท่านั้น
   ========================================================= */
(function () {
  'use strict';

  const App = (window.App = window.App || {});
  const { escapeHtml } = App.utils;

  App.pages = App.pages || {};

  App.pages.login = {
    title: 'เข้าสู่ระบบ',

    render() {
      const demoAccounts = App.mock.users
        .map((user) => {
          const roleLabel = user.role === 'admin' ? 'ผู้ดูแล' : 'สมาชิก';
          return `
            <li>
              <button type="button" class="demo__item" data-demo-user="${escapeHtml(user.username)}"
                      data-demo-pass="${escapeHtml(user.password)}">
                <span>${roleLabel} · ${escapeHtml(user.name)}</span>
                <code>${escapeHtml(user.username)} / ${escapeHtml(user.password)}</code>
              </button>
            </li>`;
        })
        .join('');

      return `
        <div class="auth">
          <div class="auth__hero">
            <div class="auth__logo" aria-hidden="true">🧹✨</div>
            <span class="badge badge--ok" style="margin-top:6px;">🌿 ดูแลความสะอาดอย่างมีความสุข</span>
            <h1 class="auth__title" data-page-title tabindex="-1">
              ระบบจัดตารางเวร<br>ทำความสะอาด
            </h1>
            <p class="auth__subtitle">เข้าสู่ระบบเพื่อดูตารางเวรและยืมอุปกรณ์ทำความสะอาด ✨</p>
          </div>

          <form class="card auth__form" id="login-form" novalidate>
            <div class="field">
              <label class="field__label" for="username">ชื่อผู้ใช้</label>
              <input class="input" id="username" name="username" type="text"
                     autocomplete="username" autocapitalize="none" spellcheck="false"
                     placeholder="เช่น banthita" aria-describedby="username-error">
              <p class="field__error" id="username-error" hidden></p>
            </div>

            <div class="field">
              <label class="field__label" for="password">รหัสผ่าน</label>
              <div class="input-wrap">
                <input class="input input--with-action" id="password" name="password"
                       type="password" autocomplete="current-password"
                       placeholder="รหัสผ่าน" aria-describedby="password-error">
                <button type="button" class="input-action" id="toggle-password"
                        aria-label="แสดงรหัสผ่าน" aria-pressed="false">
                  ${App.icon('eye')}
                </button>
              </div>
              <p class="field__error" id="password-error" hidden></p>
            </div>

            <p class="form-error" id="login-error" role="alert" hidden></p>

            <button class="btn btn--primary btn--block" type="submit">เข้าสู่ระบบ 🍃</button>
          </form>

          <div class="demo">
            <p class="demo__title">✨ แตะเลือกบัญชีทดลอง (ข้อมูลจำลอง)</p>
            <ul class="demo__list">${demoAccounts}</ul>
            <p class="demo__hint">แตะรายชื่อเพื่อเติมชื่อผู้ใช้และรหัสผ่านอัตโนมัติ</p>
          </div>

          <p class="auth__note">
            ${App.icon('lock')}
            <span>การเข้าสู่ระบบนี้เป็นการจำลองในเบราว์เซอร์ ไม่เชื่อมต่อฐานข้อมูล
            และไม่มีความปลอดภัยระดับใช้งานจริง</span>
          </p>

          <button type="button" class="link-btn" id="reset-demo">🔄 ล้างข้อมูลจำลองและเริ่มใหม่</button>
        </div>`;
    },

    mount() {
      const form = document.getElementById('login-form');
      const username = document.getElementById('username');
      const password = document.getElementById('password');
      const toggle = document.getElementById('toggle-password');
      const usernameError = document.getElementById('username-error');
      const passwordError = document.getElementById('password-error');
      const formError = document.getElementById('login-error');

      const setError = (input, errorNode, message) => {
        input.setAttribute('aria-invalid', 'true');
        errorNode.textContent = message;
        errorNode.hidden = false;
      };

      const clearError = (input, errorNode) => {
        input.removeAttribute('aria-invalid');
        errorNode.textContent = '';
        errorNode.hidden = true;
      };

      username.addEventListener('input', () => {
        clearError(username, usernameError);
        formError.hidden = true;
      });

      password.addEventListener('input', () => {
        clearError(password, passwordError);
        formError.hidden = true;
      });

      /* ปุ่มแสดง/ซ่อนรหัสผ่าน */
      toggle.addEventListener('click', () => {
        const isVisible = password.type === 'text';
        password.type = isVisible ? 'password' : 'text';
        toggle.innerHTML = App.icon(isVisible ? 'eye' : 'eyeOff');
        toggle.setAttribute('aria-label', isVisible ? 'แสดงรหัสผ่าน' : 'ซ่อนรหัสผ่าน');
        toggle.setAttribute('aria-pressed', String(!isVisible));
        password.focus();
      });

      /* แตะบัญชีทดลองเพื่อเติมข้อมูล */
      form.parentElement.querySelectorAll('[data-demo-user]').forEach((button) => {
        button.addEventListener('click', () => {
          username.value = button.dataset.demoUser;
          password.value = button.dataset.demoPass;
          clearError(username, usernameError);
          clearError(password, passwordError);
          formError.hidden = true;
          username.focus();
        });
      });

      /* ล้างข้อมูลจำลอง */
      document.getElementById('reset-demo').addEventListener('click', () => {
        App.store.reset();
        username.value = '';
        password.value = '';
        clearError(username, usernameError);
        clearError(password, passwordError);
        App.toast.show('ล้างข้อมูลจำลองแล้ว เริ่มต้นจากข้อมูลตั้งต้น', 'info');
      });

      /* ตรวจสอบและเข้าสู่ระบบ */
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        formError.hidden = true;

        let firstInvalid = null;

        if (!username.value.trim()) {
          setError(username, usernameError, 'กรุณากรอกชื่อผู้ใช้');
          firstInvalid = firstInvalid || username;
        }
        if (!password.value) {
          setError(password, passwordError, 'กรุณากรอกรหัสผ่าน');
          firstInvalid = firstInvalid || password;
        }
        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        const user = App.store.login(username.value.trim(), password.value);
        if (!user) {
          setError(password, passwordError, 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
          password.focus();
          return;
        }

        App.toast.show(`ยินดีต้อนรับ ${user.name} (เข้าสู่ระบบจำลอง)`, 'success');
        window.location.hash = user.role === 'admin' ? '#/admin/overview' : '#/home';
      });
    }
  };
})();
