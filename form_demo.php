<?php
/**
 * =========================================================
 * form_demo.php — หน้าจอสาธิตการเชื่อมต่อ HTML Form กับ PHP
 * ระบบจัดตารางเวรทำความสะอาด (Cleaning Duty Schedule System)
 * =========================================================
 * 
 * หน้าจอนี้สร้างขึ้นเพื่อให้ผู้เริ่มต้นเรียนรู้และทดสอบการส่งข้อมูล Form
 * จาก HTML ไปยัง PHP Form Handler (process_duty.php และ process_borrow.php)
 * สามารถทดสอบทั้งกรณีข้อมูลถูกต้อง และกรณีข้อมูลไม่ถูกต้องเพื่อดูการแจ้งเตือน
 */
$today = date('Y-m-d');
$defaultUser = 'บรรธิตา';
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#417351">
  <title>สาธิตฟอร์มรับข้อมูลด้วย PHP 🧹✨</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@300;400;500;600;700&family=Kanit:wght@400;500;600;700&family=Prompt:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
  <style>
    .tab-nav {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      background: var(--surface-2);
      padding: 6px;
      border-radius: var(--radius-sm);
    }
    .tab-btn {
      flex: 1;
      padding: 10px 14px;
      border-radius: var(--radius-xs);
      font-family: var(--font-heading);
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--ink-700);
      background: transparent;
      border: none;
      cursor: pointer;
      text-align: center;
      transition: all 0.2s ease;
    }
    .tab-btn.is-active {
      background: #ffffff;
      color: var(--brand-700);
      box-shadow: var(--shadow-sm);
    }
    .form-panel { display: none; }
    .form-panel.is-active { display: block; }
  </style>
</head>
<body>
  <div class="app-shell">
    <div class="app">
      
      <!-- แถบจำลองสถานะ -->
      <aside class="sim-banner" role="region" aria-label="แถบสถานะจำลองระบบ">
        <span class="sim-banner__pulse" aria-hidden="true"></span>
        <span class="sim-banner__text">
          <strong>PHP Form Demo</strong> — ทดสอบส่งค่าแบบฟอร์มไปยัง Vanilla PHP Handler
        </span>
      </aside>

      <!-- ส่วนหัว Header -->
      <header class="app-header">
        <a class="btn-icon app-header__back" href="index.html#/home" aria-label="กลับหน้าแอปหลัก">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </a>
        <div class="app-header__titles">
          <span class="app-header__eyebrow">PHP Form Integration</span>
          <h1 class="app-header__title">ทดสอบฟอร์มรับข้อมูล PHP</h1>
        </div>
      </header>

      <main class="app-main" id="main">
        
        <!-- แท็บสลับฟอร์ม -->
        <nav class="tab-nav" aria-label="เลือกฟอร์มทดสอบ">
          <button type="button" class="tab-btn is-active" onclick="switchTab('duty')">
            📋 บันทึกเวร (Duty)
          </button>
          <button type="button" class="tab-btn" onclick="switchTab('borrow')">
            📦 ยืมอุปกรณ์ (Borrow)
          </button>
        </nav>

        <!-- ========================================== -->
        <!-- ฟอร์มที่ 1: บันทึกผลการปฏิบัติเวร (Duty) -->
        <!-- ========================================== -->
        <section id="panel-duty" class="form-panel is-active">
          <div class="card panel">
            <h2 class="panel__title">ฟอร์มบันทึกผลการปฏิบัติเวร (M03)</h2>
            <p style="font-size:0.85rem; color:var(--ink-500); margin-bottom:14px;">
              ส่งข้อมูลแบบ <code>POST</code> ไปยัง <code>process_duty.php</code> เพื่อตรวจสอบความถูกต้องฝั่งเซิร์ฟเวอร์
            </p>

            <form action="process_duty.php" method="POST" class="form">
              <div class="field">
                <label class="field__label" for="duty_id">รหัสเวรทำความสะอาด <span class="req">*</span></label>
                <input class="input" type="text" id="duty_id" name="duty_id" value="duty-2026-03-01-morning" required>
              </div>

              <div class="field">
                <label class="field__label" for="reporter_name">ชื่อผู้รายงาน <span class="req">*</span></label>
                <input class="input" type="text" id="reporter_name" name="reporter_name" value="<?= htmlspecialchars($defaultUser) ?>" required>
              </div>

              <div class="field">
                <label class="field__label" for="duty_area">พื้นที่ทำความสะอาด</label>
                <input class="input" type="text" id="duty_area" name="duty_area" value="ห้องประชุมใหญ่ ชั้น 2">
              </div>

              <div class="field">
                <label class="field__label" for="duty_task">หน้าที่ความรับผิดชอบ</label>
                <input class="input" type="text" id="duty_task" name="duty_task" value="กวาดพื้นและทิ้งขยะ">
              </div>

              <div class="field">
                <label class="field__label">สถานะการปฏิบัติงาน <span class="req">*</span></label>
                <div class="radio-card-group">
                  <label class="radio-card is-selected">
                    <input type="radio" name="duty_status" value="completed" checked>
                    <span>✨ ปฏิบัติเรียบร้อย (completed)</span>
                  </label>
                  <label class="radio-card">
                    <input type="radio" name="duty_status" value="pending">
                    <span>⏳ ยังไม่ได้ปฏิบัติ (pending)</span>
                  </label>
                </div>
              </div>

              <div class="field">
                <label class="field__label" for="duty_note">หมายเหตุการปฏิบัติงาน</label>
                <textarea class="input textarea" id="duty_note" name="duty_note" placeholder="กรอกหมายเหตุ...">กวาดทำความสะอาดและนำขยะไปทิ้งที่จุดรวมเรียบร้อยแล้วค่ะ</textarea>
              </div>

              <div class="notice">
                <p>💡 <strong>เรียนรู้ PHP:</strong> เมื่อกดปุ่มส่ง ข้อมูลทั้งหมดจะถูกส่งผ่าน HTTP POST ไปยัง <code>process_duty.php</code> ซึ่งจะตรวจสอบว่าค่าว่างหรือไม่ และกรองด้วย <code>htmlspecialchars</code> เพื่อความปลอดภัย</p>
              </div>

              <button class="btn btn--primary btn--block" type="submit">
                ส่งข้อมูลไปยัง PHP Handler (process_duty.php) 🚀
              </button>
            </form>
          </div>
        </section>

        <!-- ========================================== -->
        <!-- ฟอร์มที่ 2: ขอยืมอุปกรณ์ทำความสะอาด (Borrow) -->
        <!-- ========================================== -->
        <section id="panel-borrow" class="form-panel">
          <div class="card panel">
            <h2 class="panel__title">ฟอร์มขอยืมอุปกรณ์ทำความสะอาด (M07)</h2>
            <p style="font-size:0.85rem; color:var(--ink-500); margin-bottom:14px;">
              ส่งข้อมูลแบบ <code>POST</code> ไปยัง <code>process_borrow.php</code> มีการตรวจสอบจำนวนและวันที่ย้อนหลัง
            </p>

            <form action="process_borrow.php" method="POST" class="form">
              <div class="field">
                <label class="field__label" for="equipment_id">รหัสอุปกรณ์ <span class="req">*</span></label>
                <input class="input" type="text" id="equipment_id" name="equipment_id" value="eq-1" required>
              </div>

              <div class="field">
                <label class="field__label" for="equipment_name">ชื่ออุปกรณ์ <span class="req">*</span></label>
                <input class="input" type="text" id="equipment_name" name="equipment_name" value="ไม้กวาดทางมะพร้าว" required>
              </div>

              <div class="field">
                <label class="field__label" for="borrower_name">ชื่อผู้ขอยืม <span class="req">*</span></label>
                <input class="input" type="text" id="borrower_name" name="borrower_name" value="<?= htmlspecialchars($defaultUser) ?>" required>
              </div>

              <div class="field">
                <label class="field__label" for="qty">จำนวนที่ต้องการยืม (1-10 ชิ้น) <span class="req">*</span></label>
                <input class="input" type="number" id="qty" name="qty" min="1" max="10" value="2" required>
              </div>

              <div class="field">
                <label class="field__label" for="duty_ref">เวรที่นำไปใช้งาน <span class="req">*</span></label>
                <input class="input" type="text" id="duty_ref" name="duty_ref" value="duty-2026-03-01-morning" required>
              </div>

              <div class="field">
                <label class="field__label" for="due_date">วันที่กำหนดคืน (ห้ามเป็นอดีต) <span class="req">*</span></label>
                <input class="input" type="date" id="due_date" name="due_date" value="<?= $today ?>" required>
              </div>

              <div class="field">
                <label class="field__label" for="borrow_reason">เหตุผลการขอยืม</label>
                <textarea class="input textarea" id="borrow_reason" name="borrow_reason" placeholder="เหตุผล...">ใช้กวาดบริเวณลานจอดรถและทางเดินส่วนกลาง</textarea>
              </div>

              <div class="notice">
                <p>💡 <strong>เรียนรู้ PHP:</strong> <code>process_borrow.php</code> จะใช้ <code>filter_var(..., FILTER_VALIDATE_INT)</code> ตรวจสอบจำนวนตัวเลข และเช็ควันที่ไม่ให้ย้อนหลัง</p>
              </div>

              <button class="btn btn--primary btn--block" type="submit">
                ส่งข้อมูลไปยัง PHP Handler (process_borrow.php) 🚀
              </button>
            </form>
          </div>
        </section>

      </main>

    </div>
  </div>

  <script>
    function switchTab(name) {
      document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
        btn.classList.toggle('is-active', (name === 'duty' && idx === 0) || (name === 'borrow' && idx === 1));
      });
      document.getElementById('panel-duty').classList.toggle('is-active', name === 'duty');
      document.getElementById('panel-borrow').classList.toggle('is-active', name === 'borrow');
    }
  </script>
</body>
</html>