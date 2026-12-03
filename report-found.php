<?php
/**
 * report-found.php
 * แบบฟอร์มแจ้งพบของ (Report Found) เวอร์ชัน PHP
 * เชื่อมต่อไปยัง process-report.php ด้วย HTTP POST
 */

// ข้อมูลสำหรับสร้างตัวเลือกในแบบฟอร์มฝั่ง Server
$categories = [
    'กระเป๋าสตางค์และเป้',
    'โทรศัพท์มือถือและไอที',
    'เอกสารและบัตรสำคัญ',
    'กุญแจและคีย์การ์ด',
    'อุปกรณ์การเรียน',
    'เครื่องแต่งกายและเครื่องประดับ',
    'ของใช้อื่นๆ'
];

$locations = [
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

$today = date('Y-m-d');
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>แจ้งพบของ (Report Found - PHP) - Lost &amp; Found Portal</title>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Prompt:wght@400;500;600;700;800&family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body class="mobile-app-body">

  <div class="app-viewport-wrapper" id="viewportWrapper">

    <div class="device-toolbar-desktop">
      <div class="tool-badge">LOST &amp; FOUND • REPORT FOUND (PHP)</div>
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

      <!-- แถบเมนูด้านบนสีน้ำเงิน (Royal Blue App Header) -->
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
              <span class="brand-subtitle-th">แจ้งของหายและพบของ</span>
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

      <!-- ส่วนเนื้อหาฟอร์มแจ้งพบของ (Main Scrollable Content) -->
      <main class="app-main-content" style="padding-top: 10px;">

        <div class="welcome-card-floating" style="margin-top: 0; padding: 18px 16px;">
          
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            <div style="width: 38px; height: 38px; border-radius: 12px; background: #ecfdf5; color: #00a843; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <svg viewBox="0 0 36 36" width="24" height="24">
                <circle cx="18" cy="18" r="16" fill="#00a843"/>
                <polyline points="10 18 15 23 26 12" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div>
              <h2 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin-bottom: 2px;">แจ้งพบของ (Report Found)</h2>
              <p style="font-size: 0.8rem; color: #64748b; margin: 0;">ส่งข้อมูลไปยัง PHP Server Handler เพื่อตรวจสอบ</p>
            </div>
          </div>

          <!-- แบบฟอร์มส่งข้อมูลด้วย POST ไปยัง process-report.php -->
          <form id="reportItemForm" action="process-report.php" method="POST" enctype="multipart/form-data" novalidate>
            
            <!-- ซ่อนค่า type เป็น found -->
            <input type="hidden" name="type" value="found">

            <div class="form-group" style="margin-bottom: 0.85rem;">
              <label class="form-label" for="titleInput" style="font-size: 0.825rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                ชื่อสิ่งของที่พบ <span style="color:#ef4444;">*</span>
              </label>
              <input type="text" id="titleInput" name="title" class="form-control" placeholder="เช่น กระเป๋าสตางค์, บัตรนักศึกษา, กุญแจ" required style="border-radius: 12px; font-size: 0.9rem;">
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 0.85rem;">
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="categorySelect" style="font-size: 0.8rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                  หมวดหมู่ <span style="color:#ef4444;">*</span>
                </label>
                <select id="categorySelect" name="category" class="form-control" required style="border-radius: 12px; font-size: 0.825rem; padding: 8px;">
                  <option value="">-- เลือก --</option>
                  <?php foreach ($categories as $cat): ?>
                    <option value="<?php echo htmlspecialchars($cat, ENT_QUOTES, 'UTF-8'); ?>">
                      <?php echo htmlspecialchars($cat, ENT_QUOTES, 'UTF-8'); ?>
                    </option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="dateInput" style="font-size: 0.8rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                  วันที่พบ <span style="color:#ef4444;">*</span>
                </label>
                <input type="date" id="dateInput" name="date" class="form-control" value="<?php echo $today; ?>" max="<?php echo $today; ?>" required style="border-radius: 12px; font-size: 0.825rem; padding: 7px 8px;">
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 0.85rem;">
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="locationSelect" style="font-size: 0.8rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                  สถานที่พบ <span style="color:#ef4444;">*</span>
                </label>
                <select id="locationSelect" name="location" class="form-control" required style="border-radius: 12px; font-size: 0.825rem; padding: 8px;">
                  <option value="">-- เลือก --</option>
                  <?php foreach ($locations as $loc): ?>
                    <option value="<?php echo htmlspecialchars($loc, ENT_QUOTES, 'UTF-8'); ?>">
                      <?php echo htmlspecialchars($loc, ENT_QUOTES, 'UTF-8'); ?>
                    </option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label" for="locationDetailInput" style="font-size: 0.8rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                  บริเวณ/จุดที่พบ
                </label>
                <input type="text" id="locationDetailInput" name="locationDetail" class="form-control" placeholder="เช่น ใต้โต๊ะอาหาร, ม้านั่ง" style="border-radius: 12px; font-size: 0.825rem;">
              </div>
            </div>

            <div class="form-group" style="margin-bottom: 0.85rem;">
              <label class="form-label" for="storagePlaceInput" style="font-size: 0.825rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                จุดฝากสิ่งของ / ปัจจุบันอยู่ที่ใด
              </label>
              <input type="text" id="storagePlaceInput" name="storagePlace" class="form-control" placeholder="เช่น ป้อม รปภ., ห้องธุรการ, ติดตัวผู้แจ้ง" style="border-radius: 12px; font-size: 0.825rem;">
            </div>

            <div class="form-group" style="margin-bottom: 0.85rem;">
              <label class="form-label" for="descriptionInput" style="font-size: 0.825rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                รายละเอียดลักษณะภายนอก
              </label>
              <textarea id="descriptionInput" name="description" class="form-control" rows="2" placeholder="อธิบายลักษณะ สภาพ สัญลักษณ์ หรือสี เพื่อใช้ตรวจสอบ" style="border-radius: 12px; font-size: 0.85rem;"></textarea>
            </div>

            <div style="border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-bottom: 0.85rem;">
              <label class="form-label" style="font-size: 0.825rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                ข้อมูลผู้พบ
              </label>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                <input type="text" id="reporterName" name="reporterName" class="form-control" placeholder="ชื่อ-นามสกุล" style="border-radius: 12px; font-size: 0.825rem;">
                <input type="tel" id="reporterContact" name="reporterContact" class="form-control" placeholder="เบอร์โทรศัพท์" style="border-radius: 12px; font-size: 0.825rem;">
              </div>
            </div>

            <div style="border-top: 1px solid #f1f5f9; padding-top: 0.75rem; margin-bottom: 1.25rem;">
              <label class="form-label" style="font-size: 0.825rem; font-weight: 700; color: #334155; margin-bottom: 0.3rem;">
                รูปถ่ายสิ่งของ (ถ้ามี)
              </label>
              <input type="file" id="imageInput" name="image" accept="image/png, image/jpeg, image/webp" style="display: none;">
              <div style="border: 2px dashed #cbd5e1; border-radius: 14px; padding: 1rem; text-align: center; background: #f8fafc; cursor: pointer;" onclick="document.getElementById('imageInput').click()">
                <div style="font-size: 0.85rem; font-weight: 700; color: #00a843;">📷 คลิกเพื่อแนบรูปภาพ</div>
                <div style="font-size: 0.75rem; color: #94a3b8; margin-top: 2px;">รองรับ JPG, PNG, WebP สูงสุด 5MB</div>
              </div>
              <div id="imagePreviewContainer" style="display:none; text-align:center; margin-top: 0.5rem;">
                <img id="imagePreview" src="" alt="พรีวิวรูปภาพ" style="max-height: 120px; border-radius: 10px; border: 1px solid #e2e8f0;">
                <div>
                  <button type="button" id="removeImageBtn" style="background: none; border: none; color: #ef4444; font-size: 0.75rem; font-weight: 600; cursor: pointer; margin-top: 4px;">✕ ลบรูปภาพ</button>
                </div>
              </div>
            </div>

            <button type="submit" class="action-tile-btn tile-found" style="width: 100%; border: none; font-size: 1.05rem; padding: 14px; cursor: pointer;">
              ส่งข้อมูลไปยัง PHP Server
            </button>

          </form>

        </div>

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

  <script src="js/mock-data.js"></script>
  <script src="js/store.js"></script>
  <script src="js/validation.js"></script>
  <script src="js/app.js"></script>

  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const toggleWideBtn = document.getElementById('toggleWideModeBtn');
      const viewportWrapper = document.getElementById('viewportWrapper');
      if (toggleWideBtn && viewportWrapper) {
        toggleWideBtn.addEventListener('click', () => {
          viewportWrapper.classList.toggle('wide-mode');
        });
      }

      // ปิด/เปิดแถบสถานะ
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
