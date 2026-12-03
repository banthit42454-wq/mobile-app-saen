<?php
/**
 * =========================================================
 * process_duty.php — PHP Form Handler สำหรับบันทึกผลการปฏิบัติเวร
 * ระบบจัดตารางเวรทำความสะอาด (Cleaning Duty Schedule System)
 * =========================================================
 * 
 * วัตถุประสงค์:
 * 1. รับข้อมูลจาก Form ด้วยวิธี HTTP POST (Vanilla PHP)
 * 2. ตรวจสอบความถูกต้องของข้อมูลฝั่งเซิร์ฟเวอร์ (Server-Side Validation)
 * 3. ป้องกันช่องโหว่ความปลอดภัยเบื้องต้น เช่น XSS (Cross-Site Scripting) ด้วย htmlspecialchars
 * 4. แสดงผลข้อมูลสรุปที่ผู้ใช้ส่งมา โดยแจ้งเตือนชัดเจนว่าเป็น "ข้อมูลจำลอง" (ยังไม่บันทึกลง Database จริง)
 */

// ฟังก์ชันสำหรับแปลงอักขระพิเศษเป็น HTML Entities เพื่อป้องกัน XSS
function safe($data) {
    if ($data === null) return '';
    return htmlspecialchars(trim((string)$data), ENT_QUOTES, 'UTF-8');
}

// กำหนดตัวแปรและอาเรย์เก็บข้อผิดพลาด
$errors = [];
$isValid = false;
$submittedData = [];

// 1. ตรวจสอบว่าเป็นการส่งข้อมูลด้วย HTTP POST หรือไม่
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $errors[] = 'วิธีการเรียกใช้งานไม่ถูกต้อง (ต้องส่งข้อมูลผ่านแบบฟอร์ม HTTP POST เท่านั้น)';
} else {
    // 2. รับค่าจาก $_POST และตัดช่องว่างส่วนเกินด้วย trim()
    $dutyId       = isset($_POST['duty_id']) ? trim($_POST['duty_id']) : '';
    $dutyDate     = isset($_POST['duty_date']) ? trim($_POST['duty_date']) : '';
    $dutyArea     = isset($_POST['duty_area']) ? trim($_POST['duty_area']) : '';
    $dutyTask     = isset($_POST['duty_task']) ? trim($_POST['duty_task']) : '';
    $reporterName = isset($_POST['reporter_name']) ? trim($_POST['reporter_name']) : '';
    $dutyStatus   = isset($_POST['duty_status']) ? trim($_POST['duty_status']) : '';
    $dutyNote     = isset($_POST['duty_note']) ? trim($_POST['duty_note']) : (isset($_POST['note']) ? trim($_POST['note']) : '');

    // 3. ตรวจสอบความถูกต้องของข้อมูลฝั่งเซิร์ฟเวอร์ (Server-Side Validation)
    // 3.1 ตรวจสอบว่ามีรหัสเวรหรือไม่
    if (empty($dutyId)) {
        $errors['duty_id'] = 'ไม่พบรหัสเวรทำความสะอาด (กรุณากลับไปเลือกเวรใหม่อีกครั้ง)';
    }

    // 3.2 ตรวจสอบชื่อผู้บันทึก
    if (empty($reporterName)) {
        $errors['reporter_name'] = 'กรุณาระบุชื่อผู้บันทึกผลการปฏิบัติงาน';
    } elseif (mb_strlen($reporterName, 'UTF-8') > 100) {
        $errors['reporter_name'] = 'ชื่อผู้บันทึกต้องมีความยาวไม่เกิน 100 ตัวอักษร';
    }

    // 3.3 ตรวจสอบสถานะการปฏิบัติงาน (Whitelist Validation)
    $allowedStatuses = ['completed', 'pending'];
    if (empty($dutyStatus)) {
        $errors['duty_status'] = 'กรุณาเลือกสถานะการปฏิบัติงาน';
    } elseif (!in_array($dutyStatus, $allowedStatuses, true)) {
        $errors['duty_status'] = 'สถานะการปฏิบัติงานไม่ถูกต้อง (อนุญาตเฉพาะ "completed" หรือ "pending")';
    }

    // 3.4 ตรวจสอบหมายเหตุ (ถ้ามี ไม่ควรยาวเกินไป)
    if (mb_strlen($dutyNote, 'UTF-8') > 500) {
        $errors['duty_note'] = 'หมายเหตุต้องมีความยาวไม่เกิน 500 ตัวอักษร';
    }

    // 4. สรุปผลการตรวจสอบ
    if (empty($errors)) {
        $isValid = true;
        $submittedData = [
            'duty_id'       => $dutyId,
            'duty_date'     => $dutyDate ?: date('Y-m-d'),
            'duty_area'     => $dutyArea ?: 'พื้นที่ทำความสะอาดทั่วไป',
            'duty_task'     => $dutyTask ?: 'ทำความสะอาดประจำวัน',
            'reporter_name' => $reporterName,
            'duty_status'   => $dutyStatus,
            'duty_note'     => $dutyNote,
            'processed_at'  => date('Y-m-d H:i:s')
        ];
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#417351">
  <title>ผลการรับข้อมูลเวรทำความสะอาด (PHP Handler) 🧹✨</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@300;400;500;600;700&family=Kanit:wght@400;500;600;700&family=Prompt:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/components.css">
</head>
<body>
  <div class="app-shell">
    <div class="app">
      
      <!-- แถบจำลองสถานะตามข้อกำหนด -->
      <aside class="sim-banner" role="region" aria-label="แถบสถานะจำลองระบบ">
        <span class="sim-banner__pulse" aria-hidden="true"></span>
        <span class="sim-banner__text">
          <strong>PHP Server Simulation</strong> — ประมวลผลฝั่ง Server แล้ว แต่ยังไม่มี Database จริง
        </span>
      </aside>

      <!-- ส่วนหัว Header -->
      <header class="app-header">
        <a class="btn-icon app-header__back" href="index.html#/schedule" aria-label="กลับหน้าตารางเวร">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </a>
        <div class="app-header__titles">
          <span class="app-header__eyebrow">PHP Form Handler</span>
          <h1 class="app-header__title">ผลการรับข้อมูลจากฟอร์ม</h1>
        </div>
      </header>

      <main class="app-main" id="main">
        <?php if ($isValid): ?>
          <!-- กรณีที่ 1: ตรวจสอบข้อมูลผ่านเรียบร้อย (Valid) -->
          <section class="card panel" style="border-top: 4px solid var(--ok-500);">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
              <div style="width:44px; height:44px; border-radius:50%; background:var(--ok-bg); color:var(--ok-600); display:grid; place-items:center; font-size:22px;">
                ✨
              </div>
              <div>
                <h2 style="font-size:1.15rem; font-weight:700; color:var(--ink-900);">เซิร์ฟเวอร์ PHP รับข้อมูลสำเร็จ</h2>
                <p style="font-size:0.82rem; color:var(--ink-500);">ตรวจสอบความถูกต้องฝั่ง Server ผ่านฉลุย</p>
              </div>
            </div>

            <!-- กล่องแจ้งเตือนความปลอดภัยและข้อกำหนด "ห้ามอ้างว่าบันทึกจริง" -->
            <div class="notice" style="margin-bottom:16px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              <div>
                <strong>หมายเหตุสำคัญ (Simulation):</strong> ข้อมูลนี้ได้รับการตรวจสอบและประมวลผลผ่าน PHP ฝั่งเซิร์ฟเวอร์เรียบร้อย แต่ยังไม่ได้เชื่อมต่อหรือบันทึกลงฐานข้อมูล MySQL จริงตามข้อกำหนด
              </div>
            </div>

            <!-- ตารางแสดงผลข้อมูลที่ผู้ใช้ส่งมา ป้องกัน XSS ด้วย htmlspecialchars -->
            <h3 style="font-size:0.95rem; font-weight:700; margin-bottom:8px; color:var(--brown-800);">รายละเอียดข้อมูลที่ได้รับ ($_POST):</h3>
            <div class="summary">
              <dt>รหัสเวร (duty_id)</dt>
              <dd><code><?= safe($submittedData['duty_id']) ?></code></dd>

              <dt>วันที่ปฏิบัติเวร</dt>
              <dd><?= safe($submittedData['duty_date']) ?></dd>

              <dt>พื้นที่รับผิดชอบ</dt>
              <dd><?= safe($submittedData['duty_area']) ?></dd>

              <dt>ภารกิจที่ทำ</dt>
              <dd><?= safe($submittedData['duty_task']) ?></dd>

              <dt>ผู้รายงานผล</dt>
              <dd><strong><?= safe($submittedData['reporter_name']) ?></strong></dd>

              <dt>สถานะที่บันทึก</dt>
              <dd>
                <?php if ($submittedData['duty_status'] === 'completed'): ?>
                  <span class="badge badge--completed">✨ ปฏิบัติแล้ว (completed)</span>
                <?php else: ?>
                  <span class="badge badge--pending">⏳ ยังไม่ปฏิบัติ (pending)</span>
                <?php endif; ?>
              </dd>

              <dt>หมายเหตุที่กรอก</dt>
              <dd>
                <?php if (!empty($submittedData['duty_note'])): ?>
                  <?= nl2br(safe($submittedData['duty_note'])) ?>
                <?php else: ?>
                  <span style="color:var(--ink-400);">- ไม่ได้ระบุหมายเหตุ -</span>
                <?php endif; ?>
              </dd>

              <dt>เวลาประมวลผลเซิร์ฟเวอร์</dt>
              <dd><code><?= safe($submittedData['processed_at']) ?></code></dd>
            </div>

            <div style="margin-top:20px; display:flex; flex-direction:column; gap:10px;">
              <a class="btn btn--primary btn--block" href="index.html#/schedule">
                กลับไปยังหน้าตารางเวร 🧹
              </a>
              <a class="btn btn--ghost btn--block" href="index.html#/home">
                กลับหน้าหลัก
              </a>
            </div>
          </section>

        <?php else: ?>
          <!-- กรณีที่ 2: มีข้อผิดพลาดจากการตรวจสอบ (Validation Errors) -->
          <section class="card panel" style="border-top: 4px solid var(--danger-500);">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
              <div style="width:44px; height:44px; border-radius:50%; background:var(--danger-bg); color:var(--danger-600); display:grid; place-items:center; font-size:22px;">
                ⚠️
              </div>
              <div>
                <h2 style="font-size:1.15rem; font-weight:700; color:var(--danger-600);">พบข้อผิดพลาดในการตรวจสอบข้อมูล</h2>
                <p style="font-size:0.82rem; color:var(--ink-500);">Server-side validation ไม่ผ่าน</p>
              </div>
            </div>

            <div class="notice" style="background:#fff3f3; border-color:#fad7d6; color:#9c2b2e; margin-bottom:16px;">
              <ul style="padding-left:18px; list-style:disc; font-size:0.88rem; line-height:1.6;">
                <?php foreach ($errors as $field => $errMsg): ?>
                  <li><strong><?= safe($field) ?>:</strong> <?= safe($errMsg) ?></li>
                <?php endforeach; ?>
              </ul>
            </div>

            <p style="font-size:0.88rem; color:var(--ink-600); margin-bottom:16px;">
              กรุณากดปุ่มด้านล่างเพื่อย้อนกลับไปแก้ไขข้อมูลในแบบฟอร์มอีกครั้ง
            </p>

            <button class="btn btn--primary btn--block" onclick="window.history.back();">
              ย้อนกลับไปแก้ไขฟอร์ม
            </button>
          </section>
        <?php endif; ?>
      </main>

    </div>
  </div>
</body>
</html>