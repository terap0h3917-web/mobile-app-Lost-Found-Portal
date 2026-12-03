<?php
/**
 * process-report.php
 * PHP Form Handler สำหรับรับและประมวลผลข้อมูลจากแบบฟอร์ม (Report Lost & Found)
 * 
 * ข้อกำหนด:
 * - ใช้ Vanilla PHP (ไม่ใช้ Framework)
 * - ยังไม่มีการเชื่อมต่อ MySQL หรือ Database (ทำงานในโหมดจำลอง / In-Memory Demo)
 * - ตรวจสอบข้อมูลฝั่ง Server (Server-side Validation)
 * - ป้องกัน XSS ด้วย htmlspecialchars()
 * - คง UI/UX ให้สอดคล้องกับ Mobile-first Responsive เดิม
 */

// ตั้งค่า Header และ Timezone ประเทศไทย
date_default_timezone_set('Asia/Bangkok');
if (!headers_sent()) {
    header('Content-Type: text/html; charset=utf-8');
}

/**
 * ฟังก์ชันทำความสะอาดข้อมูลเบื้องต้น (Sanitization)
 */
if (!function_exists('clean_input')) {
    function clean_input($data) {
        if ($data === null) {
            return '';
        }
        return trim($data);
    }
}

/**
 * ฟังก์ชันช่วยแปลงอักขระพิเศษสำหรับแสดงผลใน HTML อย่างปลอดภัย (XSS Prevention)
 */
if (!function_exists('e')) {
    function e($data) {
        return htmlspecialchars($data ?? '', ENT_QUOTES, 'UTF-8');
    }
}

// ตรวจสอบว่าเป็นการส่งข้อมูลด้วย HTTP POST หรือไม่
$isPost = (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'POST');
$errors = [];
$formData = [];
$uploadedImageBase64 = '';

// รายการ Whitelist สำหรับตรวจสอบความถูกต้องของข้อมูล (Server-side Whitelisting)
$allowedCategories = [
    'กระเป๋าสตางค์และเป้',
    'โทรศัพท์มือถือและไอที',
    'เอกสารและบัตรสำคัญ',
    'กุญแจและคีย์การ์ด',
    'อุปกรณ์การเรียน',
    'เครื่องแต่งกายและเครื่องประดับ',
    'ของใช้อื่นๆ'
];

$allowedLocations = [
    'อาคารเรียน 1',
    'โรงอาหาร',
    'อาคารเรียน 2',
    'อาคารเรียนรวม 3',
    'ห้องสมุดกลาง ชั้น 1',
    'ห้องสมุดกลาง ชั้น 2',
    'ศูนย์คอมพิวเตอร์',
    'ลานกิจกรรมนักศึกษา',
    'โรงยิมเนเซียม',
    'ลานจอดรถจักรยานยนต์'
];

if ($isPost) {
    // 1. รับค่าและทำความสะอาดข้อมูล (Input Collection)
    $formData['type']           = clean_input($_POST['type'] ?? 'lost');
    $formData['title']          = clean_input($_POST['title'] ?? '');
    $formData['category']       = clean_input($_POST['category'] ?? '');
    $formData['date']           = clean_input($_POST['date'] ?? '');
    $formData['location']       = clean_input($_POST['location'] ?? '');
    $formData['locationDetail'] = clean_input($_POST['locationDetail'] ?? '');
    $formData['storagePlace']   = clean_input($_POST['storagePlace'] ?? '');
    $formData['description']    = clean_input($_POST['description'] ?? '');
    $formData['reporterName']   = clean_input($_POST['reporterName'] ?? '');
    $formData['reporterContact']= clean_input($_POST['reporterContact'] ?? '');

    // 2. การตรวจสอบความถูกต้องฝั่งเซิร์ฟเวอร์ (Server-side Validation)

    // ตรวจสอบประเภทรายการ
    if (!in_array($formData['type'], ['lost', 'found'], true)) {
        $errors[] = 'ประเภทรายการไม่ถูกต้อง (ต้องระบุเป็น "lost" หรือ "found")';
    }

    // ตรวจสอบชื่อสิ่งของ (จำเป็น)
    if (empty($formData['title'])) {
        $errors[] = 'กรุณาระบุชื่อสิ่งของ';
    } elseif (mb_strlen($formData['title'], 'UTF-8') < 2) {
        $errors[] = 'ชื่อสิ่งของต้องมีความยาวอย่างน้อย 2 ตัวอักษร';
    } elseif (mb_strlen($formData['title'], 'UTF-8') > 100) {
        $errors[] = 'ชื่อสิ่งของต้องไม่เกิน 100 ตัวอักษร';
    }

    // ตรวจสอบหมวดหมู่ (จำเป็น + ต้องตรงกับ Whitelist)
    if (empty($formData['category'])) {
        $errors[] = 'กรุณาเลือกหมวดหมู่สิ่งของ';
    } elseif (!in_array($formData['category'], $allowedCategories, true)) {
        $errors[] = 'หมวดหมู่สิ่งของที่เลือกไม่ถูกต้องตามระบบที่กำหนด';
    }

    // ตรวจสอบวันที่ (จำเป็น + รูปแบบ YYYY-MM-DD + ไม่ใช่วันในอนาคต)
    if (empty($formData['date'])) {
        $errors[] = 'กรุณาระบุวันที่เกิดเหตุ';
    } else {
        $d = DateTime::createFromFormat('Y-m-d', $formData['date']);
        if (!$d || $d->format('Y-m-d') !== $formData['date']) {
            $errors[] = 'รูปแบบวันที่ไม่ถูกต้อง (ต้องอยู่ในรูปแบบ ปปปป-ดด-วว)';
        } elseif ($formData['date'] > date('Y-m-d')) {
            $errors[] = 'วันที่ไม่สามารถเป็นวันในอนาคตได้';
        }
    }

    // ตรวจสอบสถานที่ (จำเป็น + ต้องตรงกับ Whitelist)
    if (empty($formData['location'])) {
        $errors[] = 'กรุณาเลือกสถานที่';
    } elseif (!in_array($formData['location'], $allowedLocations, true)) {
        $errors[] = 'สถานที่ที่เลือกไม่ถูกต้องตามระบบที่กำหนด';
    }

    // ตรวจสอบความยาวของฟิลด์ข้อความทางเลือก
    if (mb_strlen($formData['locationDetail'], 'UTF-8') > 150) {
        $errors[] = 'บริเวณหรือจุดสังเกตต้องไม่เกิน 150 ตัวอักษร';
    }

    if ($formData['type'] === 'found' && mb_strlen($formData['storagePlace'], 'UTF-8') > 150) {
        $errors[] = 'จุดฝากสิ่งของต้องไม่เกิน 150 ตัวอักษร';
    }

    if (mb_strlen($formData['description'], 'UTF-8') > 1000) {
        $errors[] = 'รายละเอียดลักษณะเด่นต้องไม่เกิน 1,000 ตัวอักษร';
    }

    if (mb_strlen($formData['reporterName'], 'UTF-8') > 100) {
        $errors[] = 'ชื่อผู้แจ้งต้องไม่เกิน 100 ตัวอักษร';
    }

    if (!empty($formData['reporterContact']) && mb_strlen($formData['reporterContact'], 'UTF-8') > 50) {
        $errors[] = 'ข้อมูลติดต่อต้องไม่เกิน 50 ตัวอักษร';
    }

    // 3. ตรวจสอบไฟล์รูปภาพอัปโหลด (ถ้ามีการส่งไฟล์มา)
    if (isset($_FILES['image']) && $_FILES['image']['error'] !== UPLOAD_ERR_NO_FILE) {
        $fileError = $_FILES['image']['error'];

        if ($fileError === UPLOAD_ERR_OK) {
            $fileSize = $_FILES['image']['size'];
            $maxFileSize = 5 * 1024 * 1024; // 5 MB

            if ($fileSize > $maxFileSize) {
                $errors[] = 'ขนาดไฟล์รูปภาพเกินกำหนด (ต้องไม่เกิน 5 MB)';
            } else {
                $tmpPath = $_FILES['image']['tmp_name'];

                // ตรวจสอบ MIME type จริงของไฟล์
                $finfo = finfo_open(FILEINFO_MIME_TYPE);
                $mimeType = finfo_file($finfo, $tmpPath);
                finfo_close($finfo);

                $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
                if (!in_array($mimeType, $allowedMimes, true)) {
                    $errors[] = 'ประเภทไฟล์รูปภาพไม่ถูกต้อง รองรับเฉพาะไฟล์ JPG, PNG และ WebP เท่านั้น';
                } else {
                    // แปลงรูปเป็น Data URL แบบ Base64 เพื่อให้แสดงผลทันทีโดยไม่ต้องพึ่งพาโฟลเดอร์ uploads บนเซิร์ฟเวอร์
                    $fileData = file_get_contents($tmpPath);
                    $uploadedImageBase64 = 'data:' . $mimeType . ';base64,' . base64_encode($fileData);
                }
            }
        } elseif ($fileError === UPLOAD_ERR_INI_SIZE || $fileError === UPLOAD_ERR_FORM_SIZE) {
            $errors[] = 'ไฟล์รูปภาพมีขนาดใหญ่เกินกว่าที่เซิร์ฟเวอร์อนุญาต';
        } else {
            $errors[] = 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์ (รหัส: ' . $fileError . ')';
        }
    }

    // สร้างรหัสจำลองสำหรับรายงานนี้ (Mock Tracking ID)
    $mockTrackingId = 'LF-PHP-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid((string)mt_rand(), true)), 0, 4));
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ผลการรับข้อมูลผ่าน PHP - Lost &amp; Found Portal</title>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Prompt:wght@400;500;600;700;800&family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <!-- Stylesheets เดิมของระบบ -->
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body class="mobile-app-body">

  <div class="app-viewport-wrapper" id="viewportWrapper">

    <!-- Desktop Toolbar สำหรับปรับแต่งมุมมอง -->
    <div class="device-toolbar-desktop">
      <div class="tool-badge">PHP SERVER-SIDE HANDLER • DEMO</div>
      <div class="tool-actions">
        <button type="button" class="device-toolbar-btn toggle-status-bar-btn" title="ซ่อน/แสดง แถบสถานะโทรศัพท์ด้านบน">
          ✕ ซ่อนแถบสถานะ
        </button>
        <button type="button" class="device-toolbar-btn" id="toggleWideModeBtn" title="สลับขนาดจอพรีวิว">
          📱 / 💻 สลับมุมมอง
        </button>
      </div>
    </div>

    <div class="app-device-container">

      <!-- แถบสถานะโทรศัพท์ด้านบนสุด -->
      <div class="mobile-status-bar" id="mobileStatusBar" title="คลิกเพื่อซ่อนแถบสถานะ">
        <div class="status-bar-time" id="liveClock"><?php echo date('H:i'); ?></div>
        <div class="status-bar-icons">
          <svg viewBox="0 0 24 24" width="16" height="14" fill="currentColor">
            <path d="M2 18h2v-3H2v3zm4 0h2v-6H6v6zm4 0h2v-9h-2v9zm4 0h2V5h-2v13zm4 0h2V2h-2v16z"/>
          </svg>
          <svg viewBox="0 0 24 24" width="16" height="14" fill="currentColor">
            <path d="M12 4C7.31 4 3.07 5.9 0 8.98L12 21 24 8.98C20.93 5.9 16.69 4 12 4zm0 3.5c3.55 0 6.78 1.41 9.17 3.7L12 18.3 2.83 11.2C5.22 8.91 8.45 7.5 12 7.5z"/>
          </svg>
          <div style="display:flex; align-items:center; gap:3px;">
            <span class="status-bar-battery-level" style="font-size:0.7rem; font-weight:700;">100%</span>
            <svg viewBox="0 0 24 24" width="20" height="14" fill="currentColor">
              <path d="M17 6H4c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h13c1.1 0 2-.9 2-2v-1h1c.55 0 1-.45 1-1v-4c0-.55-.45-1-1-1h-1V8c0-1.1-.9-2-2-2zm0 10H4V8h13v8z"/>
              <rect class="status-bar-battery-fill" x="5.5" y="9.5" width="9.5" height="5" rx="1"/>
            </svg>
          </div>
        </div>
      </div>

      <!-- ส่วนหัวสีน้ำเงิน (Royal Blue App Header) -->
      <header class="app-header-royal">
        <div class="app-header-inner">
          <a href="index.html" class="app-brand-group">
            <div class="shield-logo-wrap">
              <svg viewBox="0 0 44 48" width="38" height="42" fill="none">
                <path d="M22 2L6 8v14c0 11.5 7 21 16 24 9-3 16-12.5 16-24V8L22 2z" fill="#0060E6" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round"/>
                <circle cx="20" cy="19" r="6.5" stroke="#ffffff" stroke-width="3" fill="none"/>
                <path d="M25 24l5.5 5.5" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="brand-text-block">
              <span class="brand-title-en">Lost &amp; Found</span>
              <span class="brand-subtitle-th">ระบบแจ้งของหายและพบของ</span>
            </div>
          </a>

          <a href="index.html" class="btn-header-back" aria-label="กลับหน้าหลัก">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
              <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd"/>
            </svg>
            หน้าหลัก
          </a>
        </div>

        <div class="header-wave-divider">
          <svg viewBox="0 0 375 28" fill="none" preserveAspectRatio="none">
            <path d="M0,0 L375,0 L375,12 C285,28 120,4 0,24 Z" fill="#0060E6"/>
          </svg>
        </div>
      </header>

      <!-- ส่วนเนื้อหาหลักแสดงผลข้อมูลจาก PHP (Main Scrollable Content) -->
      <main class="app-main-content" style="padding-top: 10px;">

        <?php if (!$isPost): ?>
          <!-- กรณีเข้าถึงไฟล์โดยตรงโดยไม่ได้ส่งผ่าน POST Form -->
          <div class="welcome-card-floating" style="margin-top: 0; padding: 24px 18px; text-align: center;">
            <div style="font-size: 2.5rem; margin-bottom: 8px;">ℹ️</div>
            <h3 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-bottom: 6px;">
              ไม่มีข้อมูลที่ส่งเข้ามา
            </h3>
            <p style="font-size: 0.85rem; color: #64748b; line-height: 1.5; margin-bottom: 18px;">
              ไฟล์นี้ทำหน้าที่เป็น PHP Form Handler สำหรับรับค่าจากแบบฟอร์มด้วยวิธี HTTP POST กรุณากรอกแบบฟอร์มเพื่อส่งข้อมูล
            </p>
            <div style="display: flex; gap: 8px; justify-content: center; flex-direction: column;">
              <a href="report-lost.php" class="action-tile-btn tile-lost" style="padding: 12px; font-size: 0.95rem; text-decoration: none; justify-content: center;">
                ไปยังฟอร์มแจ้งของหาย (PHP)
              </a>
              <a href="report-found.php" class="action-tile-btn tile-found" style="padding: 12px; font-size: 0.95rem; text-decoration: none; justify-content: center;">
                ไปยังฟอร์มแจ้งพบของ (PHP)
              </a>
            </div>
          </div>

        <?php elseif (!empty($errors)): ?>
          <!-- กรณีตรวจสอบข้อมูลฝั่ง Server แล้วพบข้อผิดพลาด (Validation Failed) -->
          <div class="welcome-card-floating" style="margin-top: 0; padding: 20px 18px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
              <div style="width: 40px; height: 40px; border-radius: 12px; background: #fef2f2; color: #ef4444; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 1.25rem;">
                ⚠️
              </div>
              <div>
                <h3 style="font-size: 1.15rem; font-weight: 800; color: #991b1b; margin-bottom: 2px;">
                  การตรวจสอบข้อมูลไม่ผ่าน
                </h3>
                <p style="font-size: 0.775rem; color: #b91c1c; margin: 0;">Server-side Validation Error</p>
              </div>
            </div>

            <div style="background: #fff5f5; border: 1px solid #fecaca; border-radius: 12px; padding: 12px 14px; margin-bottom: 16px;">
              <p style="font-size: 0.825rem; font-weight: 700; color: #991b1b; margin-bottom: 8px;">
                ระบบฝั่ง Server พบข้อผิดพลาดดังต่อไปนี้:
              </p>
              <ul style="font-size: 0.8rem; color: #b91c1c; padding-left: 18px; margin: 0; line-height: 1.6;">
                <?php foreach ($errors as $err): ?>
                  <li><?php echo e($err); ?></li>
                <?php endforeach; ?>
              </ul>
            </div>

            <button type="button" onclick="window.history.back()" class="action-tile-btn tile-lost" style="width: 100%; border: none; font-size: 1rem; padding: 12px; cursor: pointer;">
              ← กลับไปแก้ไขข้อมูลในแบบฟอร์ม
            </button>
          </div>

        <?php else: ?>
          <!-- กรณีการตรวจสอบข้อมูลผ่านสมบูรณ์ (Validation Successful) -->
          <div class="welcome-card-floating" style="margin-top: 0; padding: 20px 18px;">

            <!-- แถบแสดงสถานะสำเร็จ -->
            <div style="text-align: center; margin-bottom: 16px;">
              <div style="width: 48px; height: 48px; border-radius: 50%; background: #ecfdf5; color: #00a843; display: inline-flex; align-items: center; justify-content: center; font-size: 1.6rem; margin-bottom: 6px; box-shadow: 0 4px 12px rgba(0, 168, 67, 0.2);">
                ✓
              </div>
              <h2 style="font-size: 1.3rem; font-weight: 800; color: #0f172a; margin-bottom: 2px;">
                รับข้อมูลเรียบร้อยแล้ว
              </h2>
              <span style="display: inline-block; background: #e0f2fe; color: #0284c7; font-size: 0.725rem; font-weight: 700; padding: 2px 8px; border-radius: 9999px;">
                PHP Server-side Processed
              </span>
            </div>

            <!-- ข้อความประกาศโหมดจำลอง (ตามข้อกำหนด: ห้ามอ้างว่าบันทึกลงฐานข้อมูลจริง) -->
            <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 12px; margin-bottom: 16px; font-size: 0.8rem; color: #92400e; line-height: 1.5;">
              <strong>⚠️ [ข้อควรทราบ - โหมดจำลอง]:</strong> ข้อมูลนี้ได้รับการตรวจสอบความถูกต้องฝั่งเซิร์ฟเวอร์ (Server-side Validation) ในภาษา PHP เรียบร้อยแล้ว แต่ยังไม่ได้เชื่อมต่อหรือบันทึกลงฐานข้อมูล MySQL จริง (In-Memory Processing Only)
            </div>

            <!-- การ์ดแสดงสรุปข้อมูลที่ผู้ใช้ส่งมา (ปลอดภัยด้วย htmlspecialchars) -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; margin-bottom: 16px;">
              
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 10px;">
                <span style="font-size: 0.75rem; font-weight: 700; color: #64748b;">รหัสติดตามจำลอง:</span>
                <span style="font-family: monospace; font-size: 0.825rem; font-weight: 700; color: #0060E6;">
                  <?php echo e($mockTrackingId); ?>
                </span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">ประเภทรายการ:</span>
                <span style="font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; color: #ffffff; background: <?php echo $formData['type'] === 'lost' ? '#0060E6' : '#00a843'; ?>;">
                  <?php echo $formData['type'] === 'lost' ? 'แจ้งของหาย (Lost)' : 'แจ้งพบของ (Found)'; ?>
                </span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">ชื่อสิ่งของ:</span>
                <span style="font-size: 0.875rem; font-weight: 700; color: #0f172a; text-align: right; max-width: 60%;">
                  <?php echo e($formData['title']); ?>
                </span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">หมวดหมู่:</span>
                <span style="font-size: 0.825rem; font-weight: 600; color: #334155;">
                  <?php echo e($formData['category']); ?>
                </span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">วันที่เกิดเหตุ:</span>
                <span style="font-size: 0.825rem; font-weight: 600; color: #334155;">
                  <?php echo e($formData['date']); ?>
                </span>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">สถานที่:</span>
                <span style="font-size: 0.825rem; font-weight: 600; color: #334155;">
                  <?php echo e($formData['location']); ?>
                </span>
              </div>

              <?php if (!empty($formData['locationDetail'])): ?>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">บริเวณ/จุดสังเกต:</span>
                <span style="font-size: 0.825rem; color: #334155; text-align: right; max-width: 60%;">
                  <?php echo e($formData['locationDetail']); ?>
                </span>
              </div>
              <?php endif; ?>

              <?php if ($formData['type'] === 'found' && !empty($formData['storagePlace'])): ?>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <span style="font-size: 0.8rem; color: #64748b;">จุดฝากสิ่งของ:</span>
                <span style="font-size: 0.825rem; font-weight: 600; color: #00a843; text-align: right; max-width: 60%;">
                  <?php echo e($formData['storagePlace']); ?>
                </span>
              </div>
              <?php endif; ?>

              <?php if (!empty($formData['description'])): ?>
              <div style="margin-top: 8px; border-top: 1px dashed #e2e8f0; padding-top: 8px;">
                <span style="font-size: 0.8rem; color: #64748b; display: block; margin-bottom: 4px;">รายละเอียดเพิ่มเติม:</span>
                <p style="font-size: 0.825rem; color: #334155; background: #ffffff; padding: 8px 10px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 0; line-height: 1.5;">
                  <?php echo nl2br(e($formData['description'])); ?>
                </p>
              </div>
              <?php endif; ?>

              <div style="margin-top: 8px; border-top: 1px dashed #e2e8f0; padding-top: 8px;">
                <span style="font-size: 0.775rem; color: #64748b;">ข้อมูลผู้ส่งข้อมูล:</span>
                <div style="font-size: 0.825rem; font-weight: 600; color: #334155; margin-top: 2px;">
                  <?php echo e($formData['reporterName'] ?: 'ไม่ระบุชื่อ'); ?> 
                  <?php if (!empty($formData['reporterContact'])): ?>
                    <span style="color: #64748b; font-weight: 400;">(<?php echo e($formData['reporterContact']); ?>)</span>
                  <?php endif; ?>
                </div>
              </div>

              <?php if (!empty($uploadedImageBase64)): ?>
              <div style="margin-top: 10px; border-top: 1px dashed #e2e8f0; padding-top: 8px; text-align: center;">
                <span style="font-size: 0.775rem; color: #64748b; display: block; margin-bottom: 6px;">รูปภาพที่แนบมา:</span>
                <img src="<?php echo $uploadedImageBase64; ?>" alt="รูปภาพสิ่งของที่อัปโหลด" style="max-height: 140px; border-radius: 10px; border: 1px solid #cbd5e1; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
              </div>
              <?php endif; ?>

              <div style="margin-top: 10px; border-top: 1px solid #e2e8f0; padding-top: 8px; text-align: right; font-size: 0.725rem; color: #94a3b8;">
                ประมวลผลเมื่อ: <?php echo date('d/m/Y H:i:s'); ?>
              </div>

            </div>

            <!-- ปุ่มดำเนินการต่อไป -->
            <div style="display: flex; gap: 8px; flex-direction: column;">
              <a href="<?php echo $formData['type'] === 'lost' ? 'report-lost.php' : 'report-found.php'; ?>" class="action-tile-btn <?php echo $formData['type'] === 'lost' ? 'tile-lost' : 'tile-found'; ?>" style="width: 100%; padding: 12px; font-size: 0.95rem; text-decoration: none; justify-content: center; border: none;">
                + แจ้งรายการใหม่อีกครั้ง
              </a>
              <a href="index.html" style="display: block; width: 100%; text-align: center; background: #f1f5f9; color: #475569; font-size: 0.875rem; font-weight: 700; padding: 11px; border-radius: 14px; text-decoration: none; border: 1px solid #cbd5e1;">
                กลับไปยังหน้าหลัก
              </a>
            </div>

          </div>
        <?php endif; ?>

      </main>

      <!-- แถบเมนูด้านล่าง 3 แท็บ -->
      <nav class="app-bottom-nav" aria-label="เมนูหลักสำหรับอุปกรณ์พกพา">
        <a href="index.html" class="bottom-nav-item">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
          <span>หน้าแรก</span>
        </a>

        <a href="search.php" class="bottom-nav-item">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span>ค้นหา</span>
        </a>

        <a href="my-items.html" class="bottom-nav-item">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>รายการของฉัน</span>
        </a>
      </nav>

    </div>
  </div>

  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const toggleWideBtn = document.getElementById('toggleWideModeBtn');
      const viewportWrapper = document.getElementById('viewportWrapper');
      if (toggleWideBtn && viewportWrapper) {
        toggleWideBtn.addEventListener('click', () => {
          viewportWrapper.classList.toggle('wide-mode');
        });
      }

      // ซ่อน/แสดงแถบสถานะ
      const toggleStatusBarBtns = document.querySelectorAll('.toggle-status-bar-btn');
      const statusBar = document.getElementById('mobileStatusBar');
      toggleStatusBarBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (statusBar) {
            statusBar.classList.toggle('hidden');
          }
        });
      });
    });
  </script>
</body>
</html>
