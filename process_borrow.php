<?php
/**
 * =========================================================
 * process_borrow.php — PHP Form Handler สำหรับขอยืมอุปกรณ์ทำความสะอาด
 * ระบบจัดตารางเวรทำความสะอาด (Cleaning Duty Schedule System)
 * =========================================================
 * 
 * วัตถุประสงค์:
 * 1. รับข้อมูลการขอยืมอุปกรณ์ด้วยวิธี HTTP POST
 * 2. ตรวจสอบเงื่อนไขทางธุรกิจฝั่ง Server (Server-Side Validation) เช่น:
 *    - จำนวนต้องเป็นตัวเลขจำนวนเต็มบวก (1-10)
 *    - วันที่กำหนดคืนต้องไม่เป็นวันในอดีต
 *    - ต้องระบุเวรที่นำอุปกรณ์ไปใช้งาน
 * 3. ป้องกัน XSS ด้วย htmlspecialchars
 * 4. แสดงผลข้อมูลสรุปการยืม พร้อมป้ายเตือนการจำลองระบบ (No Database)
 */

// ฟังก์ชันแปลงอักขระพิเศษ ป้องกัน XSS
function safe($data) {
    if ($data === null) return '';
    return htmlspecialchars(trim((string)$data), ENT_QUOTES, 'UTF-8');
}

$errors = [];
$isValid = false;
$submittedData = [];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $errors[] = 'วิธีการเรียกใช้งานไม่ถูกต้อง (ต้องส่งข้อมูลผ่านแบบฟอร์ม HTTP POST เท่านั้น)';
} else {
    // รับค่าและตัดช่องว่าง
    $equipmentId   = isset($_POST['equipment_id']) ? trim($_POST['equipment_id']) : '';
    $equipmentName = isset($_POST['equipment_name']) ? trim($_POST['equipment_name']) : '';
    $borrowerName  = isset($_POST['borrower_name']) ? trim($_POST['borrower_name']) : '';
    $qtyRaw        = isset($_POST['qty']) ? trim($_POST['qty']) : '';
    $dutyRef       = isset($_POST['duty_ref']) ? trim($_POST['duty_ref']) : (isset($_POST['duty']) ? trim($_POST['duty']) : '');
    $dueDate       = isset($_POST['due_date']) ? trim($_POST['due_date']) : (isset($_POST['due']) ? trim($_POST['due']) : '');
    $borrowReason  = isset($_POST['borrow_reason']) ? trim($_POST['borrow_reason']) : (isset($_POST['reason']) ? trim($_POST['reason']) : '');

    // 1. ตรวจสอบอุปกรณ์ที่เลือก
    if (empty($equipmentId)) {
        $errors['equipment_id'] = 'กรุณาระบุรหัสอุปกรณ์ที่ต้องการยืม';
    }

    // 2. ตรวจสอบชื่อผู้ขอยืม
    if (empty($borrowerName)) {
        $errors['borrower_name'] = 'กรุณาระบุชื่อผู้ขอยืมอุปกรณ์';
    }

    // 3. ตรวจสอบจำนวนที่ยืม (Integer Validation)
    $qty = filter_var($qtyRaw, FILTER_VALIDATE_INT);
    if ($qty === false || $qty < 1) {
        $errors['qty'] = 'จำนวนที่ยืมต้องเป็นตัวเลขจำนวนเต็มตั้งแต่ 1 ขึ้นไป';
    } elseif ($qty > 10) {
        $errors['qty'] = 'จำนวนที่ยืมเกินขีดจำกัดสูงสุด (จำกัดไม่เกิน 10 ชิ้นต่อครั้ง)';
    }

    // 4. ตรวจสอบเวรที่นำไปใช้งาน
    if (empty($dutyRef)) {
        $errors['duty_ref'] = 'กรุณาเลือกตารางเวรที่ต้องนำอุปกรณ์นี้ไปใช้';
    }

    // 5. ตรวจสอบวันที่กำหนดคืน (Date Validation & Past Date Check)
    if (empty($dueDate)) {
        $errors['due_date'] = 'กรุณาระบุวันที่กำหนดคืนอุปกรณ์';
    } else {
        $d = DateTime::createFromFormat('Y-m-d', $dueDate);
        if (!$d || $d->format('Y-m-d') !== $dueDate) {
            $errors['due_date'] = 'รูปแบบวันที่กำหนดคืนไม่ถูกต้อง (ต้องเป็นปี-เดือน-วัน เช่น 2026-03-15)';
        } else {
            $today = date('Y-m-d');
            if ($dueDate < $today) {
                $errors['due_date'] = 'วันที่กำหนดคืนต้องไม่เป็นวันในอดีต (ต้องเป็นวันนี้หรือวันข้างหน้า)';
            }
        }
    }

    // 6. ตรวจสอบเหตุผล/หมายเหตุ (ความยาวไม่เกิน 300 ตัวอักษร)
    if (mb_strlen($borrowReason, 'UTF-8') > 300) {
        $errors['borrow_reason'] = 'หมายเหตุการยืมต้องมีความยาวไม่เกิน 300 ตัวอักษร';
    }

    // 7. สรุปผลการตรวจสอบ
    if (empty($errors)) {
        $isValid = true;
        $submittedData = [
            'equipment_id'   => $equipmentId,
            'equipment_name' => $equipmentName ?: 'อุปกรณ์ทำความสะอาด',
            'borrower_name'  => $borrowerName,
            'qty'            => $qty,
            'duty_ref'       => $dutyRef,
            'due_date'       => $dueDate,
            'borrow_reason'  => $borrowReason,
            'request_code'   => 'REQ-' . strtoupper(substr(md5(uniqid((string)mt_rand(), true)), 0, 8)),
            'processed_at'   => date('Y-m-d H:i:s')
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
  <title>ผลการขอยืมอุปกรณ์ (PHP Handler) 🧹✨</title>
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
      
      <!-- แถบจำลองสถานะ -->
      <aside class="sim-banner" role="region" aria-label="แถบสถานะจำลองระบบ">
        <span class="sim-banner__pulse" aria-hidden="true"></span>
        <span class="sim-banner__text">
          <strong>PHP Server Simulation</strong> — ตรวจสอบข้อมูลฝั่งเซิร์ฟเวอร์เรียบร้อย แต่ยังไม่มี Database จริง
        </span>
      </aside>

      <!-- ส่วนหัว Header -->
      <header class="app-header">
        <a class="btn-icon app-header__back" href="index.html#/equipment" aria-label="กลับหน้ารายการอุปกรณ์">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </a>
        <div class="app-header__titles">
          <span class="app-header__eyebrow">PHP Form Handler</span>
          <h1 class="app-header__title">ผลการขอยืมอุปกรณ์</h1>
        </div>
      </header>

      <main class="app-main" id="main">
        <?php if ($isValid): ?>
          <!-- กรณีตรวจสอบข้อมูลผ่าน -->
          <section class="card panel" style="border-top: 4px solid var(--ok-500);">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
              <div style="width:44px; height:44px; border-radius:50%; background:var(--ok-bg); color:var(--ok-600); display:grid; place-items:center; font-size:22px;">
                📦
              </div>
              <div>
                <h2 style="font-size:1.15rem; font-weight:700; color:var(--ink-900);">บันทึกคำขอยืมสำเร็จ (จำลอง)</h2>
                <p style="font-size:0.82rem; color:var(--ink-500);">Server-side validation สมบูรณ์ถูกต้อง</p>
              </div>
            </div>

            <!-- กล่องแจ้งเตือนความปลอดภัยตามข้อกำหนด "ห้ามอ้างว่าบันทึกจริง" -->
            <div class="notice" style="margin-bottom:16px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              <div>
                <strong>หมายเหตุจำลอง (Mock Server):</strong> คำขอยืมนี้ประมวลผลผ่าน PHP สำเร็จ แต่ยังไม่มีการตัดสต็อกในฐานข้อมูลจริงตามข้อกำหนดของการพัฒนาเฟสนี้
              </div>
            </div>

            <!-- สรุปข้อมูลที่ผู้ใช้ส่งมา เคลือบความปลอดภัยด้วย htmlspecialchars -->
            <h3 style="font-size:0.95rem; font-weight:700; margin-bottom:8px; color:var(--brown-800);">รายละเอียดการขอยืมอุปกรณ์ ($_POST):</h3>
            <div class="summary">
              <dt>รหัสอ้างอิงคำขอ</dt>
              <dd><code><?= safe($submittedData['request_code']) ?></code></dd>

              <dt>อุปกรณ์ที่ยืม</dt>
              <dd><strong><?= safe($submittedData['equipment_name']) ?></strong> (<code><?= safe($submittedData['equipment_id']) ?></code>)</dd>

              <dt>จำนวนที่ยืม</dt>
              <dd><span class="badge badge--ok"><?= safe($submittedData['qty']) ?> ชิ้น</span></dd>

              <dt>ผู้ขอยืม</dt>
              <dd><strong><?= safe($submittedData['borrower_name']) ?></strong></dd>

              <dt>เวรที่นำไปใช้งาน</dt>
              <dd><code><?= safe($submittedData['duty_ref']) ?></code></dd>

              <dt>กำหนดส่งคืน</dt>
              <dd><strong><?= safe($submittedData['due_date']) ?></strong></dd>

              <dt>หมายเหตุ/เหตุผล</dt>
              <dd>
                <?php if (!empty($submittedData['borrow_reason'])): ?>
                  <?= nl2br(safe($submittedData['borrow_reason'])) ?>
                <?php else: ?>
                  <span style="color:var(--ink-400);">- ไม่ได้ระบุ -</span>
                <?php endif; ?>
              </dd>

              <dt>เวลาประมวลผล</dt>
              <dd><code><?= safe($submittedData['processed_at']) ?></code></dd>
            </div>

            <div style="margin-top:20px; display:flex; flex-direction:column; gap:10px;">
              <a class="btn btn--primary btn--block" href="index.html#/equipment">
                กลับหน้ารายการอุปกรณ์ 🧹
              </a>
              <a class="btn btn--ghost btn--block" href="index.html#/my-borrows">
                ดูรายการอุปกรณ์ที่ฉันยืม
              </a>
            </div>
          </section>

        <?php else: ?>
          <!-- กรณีมีข้อผิดพลาด -->
          <section class="card panel" style="border-top: 4px solid var(--danger-500);">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
              <div style="width:44px; height:44px; border-radius:50%; background:var(--danger-bg); color:var(--danger-600); display:grid; place-items:center; font-size:22px;">
                ⚠️
              </div>
              <div>
                <h2 style="font-size:1.15rem; font-weight:700; color:var(--danger-600);">ไม่สามารถส่งคำขอยืมได้</h2>
                <p style="font-size:0.82rem; color:var(--ink-500);">ข้อมูลไม่ผ่านเกณฑ์การตรวจสอบ</p>
              </div>
            </div>

            <div class="notice" style="background:#fff3f3; border-color:#fad7d6; color:#9c2b2e; margin-bottom:16px;">
              <ul style="padding-left:18px; list-style:disc; font-size:0.88rem; line-height:1.6;">
                <?php foreach ($errors as $field => $errMsg): ?>
                  <li><strong><?= safe($field) ?>:</strong> <?= safe($errMsg) ?></li>
                <?php endforeach; ?>
              </ul>
            </div>

            <button class="btn btn--primary btn--block" onclick="window.history.back();">
              ย้อนกลับไปแก้ไขข้อมูล
            </button>
          </section>
        <?php endif; ?>
      </main>

    </div>
  </div>
</body>
</html>