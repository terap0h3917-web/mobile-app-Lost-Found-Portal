<?php
/**
 * search.php
 * หน้าค้นหารายการสิ่งของจาก PHP Array โดยไม่ต้องใช้ฐานข้อมูล (Database-free Search)
 * 
 * คุณสมบัติ:
 * - ค้นหาจากชื่อสิ่งของ (Title) แบบไม่ต้องพิมพ์ครบทั้งคำ (Partial Substring Match)
 * - รองรับตัวอักษรภาษาไทยและภาษาอังกฤษ (Case-insensitive & UTF-8 Compatible)
 * - มีชุดข้อมูลจำลองในรูปแบบ PHP Array (Mock Data Array)
 * - ป้องกัน XSS ด้วย htmlspecialchars()
 * - รักษา Mobile-first Responsive UI เดิม 100%
 */

date_default_timezone_set('Asia/Bangkok');
if (!headers_sent()) {
    header('Content-Type: text/html; charset=utf-8');
}

/**
 * ฟังก์ชันช่วยแปลงอักขระพิเศษสำหรับแสดงผลใน HTML อย่างปลอดภัย (XSS Prevention)
 */
if (!function_exists('e')) {
    function e($data) {
        return htmlspecialchars($data ?? '', ENT_QUOTES, 'UTF-8');
    }
}

// ============================================================================
// 1. ข้อมูลจำลองในรูปแบบ PHP Array (In-Memory Mock Data) โดยไม่ต้องใช้ฐานข้อมูล
// ============================================================================
$items = [
    [
        'id' => 'ITEM-1001',
        'type' => 'found',
        'title' => 'กระเป๋าสตางค์หนังแท้',
        'category' => 'กระเป๋าสตางค์และเป้',
        'date' => '2026-11-24',
        'displayDate' => '24 พ.ย. 2569',
        'location' => 'อาคารเรียน 1',
        'locationDetail' => 'โต๊ะม้านั่งหินอ่อนชั้นล่าง ใกล้ห้องธุรการ',
        'description' => 'กระเป๋าสตางค์หนังแท้สีดำแบบพับสองตอน สภาพดี มีช่องใส่บัตรและธนบัตร',
        'status' => 'pending',
        'statusLabel' => 'รอตรวจสอบ',
        'image' => 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => 'ห้องประชาสัมพันธ์ อาคารเรียน 1'
    ],
    [
        'id' => 'ITEM-1002',
        'type' => 'lost',
        'title' => 'โทรศัพท์มือถือ iPhone 14',
        'category' => 'โทรศัพท์มือถือและไอที',
        'date' => '2026-11-23',
        'displayDate' => '23 พ.ย. 2569',
        'location' => 'โรงอาหาร',
        'locationDetail' => 'โต๊ะรับประทานอาหารแถวกลาง โซนร้านน้ำผลไม้ปั่น',
        'description' => 'สมาร์ตโฟนสีดำ ใส่เคสกันกระแทกสีเข้ม หน้าจอด้านล่างมีรอยสะกิดเล็กน้อย',
        'status' => 'coordinating',
        'statusLabel' => 'กำลังประสานงาน',
        'image' => 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => '-'
    ],
    [
        'id' => 'ITEM-1003',
        'type' => 'found',
        'title' => 'กุญแจรถจักรยานยนต์ Honda',
        'category' => 'กุญแจและคีย์การ์ด',
        'date' => '2026-11-22',
        'displayDate' => '22 พ.ย. 2569',
        'location' => 'ลานจอดรถจักรยานยนต์',
        'locationDetail' => 'ตกอยู่บนพื้นใกล้เสาไฟต้นที่ 3',
        'description' => 'กุญแจรถจักรยานยนต์ฮอนด้า พร้อมพวงกุญแจตุ๊กตาสีฟ้า',
        'status' => 'pending',
        'statusLabel' => 'รอตรวจสอบ',
        'image' => 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => 'ป้อม รปภ. ประตู 1'
    ],
    [
        'id' => 'ITEM-1004',
        'type' => 'found',
        'title' => 'บัตรประจำตัวนักศึกษา',
        'category' => 'เอกสารและบัตรสำคัญ',
        'date' => '2026-11-21',
        'displayDate' => '21 พ.ย. 2569',
        'location' => 'ห้องสมุดกลาง ชั้น 2',
        'locationDetail' => 'โต๊ะอ่านหนังสือเดี่ยว โซนหนังสือนวนิยาย',
        'description' => 'พบบัตรประจำตัวนักศึกษา คณะวิทยาการจัดการ ในซองพลาสติกใส',
        'status' => 'returned',
        'statusLabel' => 'ส่งคืนแล้ว',
        'image' => 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => 'เคาน์เตอร์บริการยืม-คืน ห้องสมุด ชั้น 1'
    ],
    [
        'id' => 'ITEM-1005',
        'type' => 'lost',
        'title' => 'กระเป๋าเป้สะพายหลัง Anello',
        'category' => 'กระเป๋าสตางค์และเป้',
        'date' => '2026-11-20',
        'displayDate' => '20 พ.ย. 2569',
        'location' => 'ศูนย์คอมพิวเตอร์',
        'locationDetail' => 'ลืมไว้ใต้โต๊ะเครื่องที่ 15 ห้องแล็บ 3',
        'description' => 'กระเป๋าเป้สีน้ำเงินกรมท่า ด้านในมีสมุดโน้ตและสายชาร์จแบตเตอรี่',
        'status' => 'pending',
        'statusLabel' => 'รอตรวจสอบ',
        'image' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => '-'
    ],
    [
        'id' => 'ITEM-1006',
        'type' => 'found',
        'title' => 'หูฟังไร้สาย AirPods Pro',
        'category' => 'โทรศัพท์มือถือและไอที',
        'date' => '2026-11-19',
        'displayDate' => '19 พ.ย. 2569',
        'location' => 'อาคารเรียนรวม 3',
        'locationDetail' => 'ตกอยู่บนม้านั่งหน้าห้องบรรยายรวม 301',
        'description' => 'เคสสีขาว มีสติกเกอร์รูปการ์ตูนแมวแปะอยู่ด้านหลัง',
        'status' => 'ready',
        'statusLabel' => 'รอรับคืน',
        'image' => 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => 'ห้องประชาสัมพันธ์ อาคาร 3'
    ],
    [
        'id' => 'ITEM-1007',
        'type' => 'lost',
        'title' => 'แว่นสายตากรอบสีดำ',
        'category' => 'เครื่องแต่งกายและเครื่องประดับ',
        'date' => '2026-11-18',
        'displayDate' => '18 พ.ย. 2569',
        'location' => 'โรงยิมเนเซียม',
        'locationDetail' => 'วางลืมไว้ที่อัฒจันทร์ฝั่งทิศตะวันออก',
        'description' => 'แว่นสายตากรอบพลาสติกสีดำ ขาแว่นด้านในมีแถบสีฟ้า อยู่ในกล่องใส่แว่นสีเทา',
        'status' => 'coordinating',
        'statusLabel' => 'กำลังประสานงาน',
        'image' => 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => '-'
    ],
    [
        'id' => 'ITEM-1008',
        'type' => 'found',
        'title' => 'สมุดโน้ตวิชาสถิติ',
        'category' => 'อุปกรณ์การเรียน',
        'date' => '2026-11-17',
        'displayDate' => '17 พ.ย. 2569',
        'location' => 'อาคารเรียน 2',
        'locationDetail' => 'ห้องเรียน 204 วางอยู่บนโต๊ะริมหน้าต่าง',
        'description' => 'สมุดสันห่วงปกสีเขียว มีจดสรุปสูตรสถิติและลายมือชื่อที่หน้าแรก',
        'status' => 'returned',
        'statusLabel' => 'ส่งคืนแล้ว',
        'image' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
        'storagePlace' => 'ห้องพักครู อาคาร 2'
    ]
];

// รายการหมวดหมู่ทั้งหมดสำหรับตัวกรอง
$categories = [
    'กระเป๋าสตางค์และเป้',
    'โทรศัพท์มือถือและไอที',
    'เอกสารและบัตรสำคัญ',
    'กุญแจและคีย์การ์ด',
    'อุปกรณ์การเรียน',
    'เครื่องแต่งกายและเครื่องประดับ',
    'ของใช้อื่นๆ'
];

// ============================================================================
// 2. การประมวลผลการค้นหาจากคำค้นหา (PHP Search Processing)
// ============================================================================
$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : (isset($_GET['q']) ? trim($_GET['q']) : '');
$typeFilter = isset($_GET['type']) ? trim($_GET['type']) : 'all';
$categoryFilter = isset($_GET['category']) ? trim($_GET['category']) : 'all';

// กรองข้อมูลใน PHP Array ด้วยฟังก์ชัน array_filter
$searchResults = array_filter($items, function($item) use ($keyword, $typeFilter, $categoryFilter) {
    // 1. ค้นหาจากชื่อสิ่งของ (Title) แบบไม่ต้องพิมพ์ครบทั้งคำ (Partial Substring Match)
    if ($keyword !== '') {
        // ใช้ mb_stripos เพื่อค้นหาตำแหน่งของคำ โดยไม่สนใจตัวพิมพ์เล็ก-ใหญ่ และรองรับภาษาไทย UTF-8
        $titleMatches = (mb_stripos($item['title'], $keyword, 0, 'UTF-8') !== false);
        
        // ค้นหาเผื่อในสถานที่หรือรายละเอียดด้วยเพื่อความยืดหยุ่น
        $locationMatches = (mb_stripos($item['location'], $keyword, 0, 'UTF-8') !== false);
        $descMatches = (mb_stripos($item['description'], $keyword, 0, 'UTF-8') !== false);
        
        if (!$titleMatches && !$locationMatches && !$descMatches) {
            return false;
        }
    }

    // 2. กรองตามประเภท (ของหาย / พบของ)
    if ($typeFilter !== 'all' && $typeFilter !== '') {
        if ($item['type'] !== $typeFilter) {
            return false;
        }
    }

    // 3. กรองตามหมวดหมู่
    if ($categoryFilter !== 'all' && $categoryFilter !== '') {
        if ($item['category'] !== $categoryFilter) {
            return false;
        }
    }

    return true;
});

$resultCount = count($searchResults);
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ค้นหาสิ่งของ (PHP Search) - Lost &amp; Found Portal</title>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Prompt:wght@400;500;600;700;800&family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <!-- Stylesheets -->
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body class="mobile-app-body">

  <div class="app-viewport-wrapper" id="viewportWrapper">

    <!-- แถบเครื่องมือช่วยพรีวิวสำหรับจอคอมพิวเตอร์ -->
    <div class="device-toolbar-desktop">
      <div class="tool-badge">PHP ARRAY SEARCH • PARTIAL MATCH DEMO</div>
      <div class="tool-actions">
        <button type="button" class="device-toolbar-btn toggle-status-bar-btn" title="ซ่อน/แสดง แถบสถานะโทรศัพท์ด้านบน">
          ✕ ซ่อนแถบสถานะ
        </button>
        <button type="button" class="device-toolbar-btn" id="toggleWideModeBtn" title="สลับขนาดจอพรีวิว">
          📱 / 💻 สลับมุมมอง
        </button>
      </div>
    </div>

    <!-- กล่องจำลองตัวเครื่องสมาร์ตโฟน -->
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

      <!-- ส่วนเนื้อหาค้นหา (Main Scrollable Content) -->
      <main class="app-main-content" style="padding-top: 10px;">

        <!-- การ์ดค้นหาและตัวกรอง -->
        <div class="welcome-card-floating" style="margin-top: 0; padding: 16px;">
          
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <h2 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin: 0;">
              ค้นหาสิ่งของ
            </h2>
            <span style="font-size: 0.725rem; font-weight: 700; color: #0060E6; background: #eff6ff; padding: 2px 8px; border-radius: 9999px; border: 1px solid #bfdbfe;">
              PHP Array Search
            </span>
          </div>
          <p style="font-size: 0.8rem; color: #64748b; margin-bottom: 12px;">
            ค้นหาจากชื่อสิ่งของแบบไม่ต้องพิมพ์ครบคำ (เช่น "เป๋า", "phone", "กุญ")
          </p>

          <!-- ฟอร์มค้นหาแบบส่งค่า GET -->
          <form method="GET" action="search.php" id="phpSearchForm">
            
            <!-- แถบค้นหาทรงมนพร้อมปุ่มค้นหา -->
            <div class="search-bar-rounded" style="margin-bottom: 10px; display: flex; align-items: center; padding: 4px 6px 4px 12px; background: #ffffff; border: 1.5px solid #0060E6; box-shadow: 0 2px 8px rgba(0, 96, 230, 0.12);">
              <svg class="search-bar-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#0060E6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0; margin-right: 6px;">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="text" name="keyword" class="search-bar-input" value="<?php echo e($keyword); ?>" placeholder="พิมพ์ชื่อ เช่น กระเป๋า, มือถือ, บัตร..." aria-label="ค้นหาชื่อสิ่งของ" style="flex: 1; border: none; outline: none; font-size: 0.9rem; padding: 6px 0;">
              
              <button type="submit" style="background: #0060E6; color: #ffffff; border: none; border-radius: 10px; padding: 7px 14px; font-size: 0.825rem; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 4px; box-shadow: 0 2px 6px rgba(0, 96, 230, 0.3);">
                ค้นหา
              </button>
            </div>

            <!-- ตัวกรองเสริม: ประเภท และ หมวดหมู่ -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
              <div>
                <label class="form-label" style="font-size: 0.75rem; margin-bottom: 2px;" for="typeSelect">ประเภทรายการ</label>
                <select id="typeSelect" name="type" class="form-control" onchange="document.getElementById('phpSearchForm').submit();" style="font-size: 0.8rem; padding: 6px 8px; border-radius: 10px;">
                  <option value="all" <?php echo ($typeFilter === 'all') ? 'selected' : ''; ?>>ทั้งหมด (ของหาย &amp; พบของ)</option>
                  <option value="lost" <?php echo ($typeFilter === 'lost') ? 'selected' : ''; ?>>เฉพาะของหาย (Lost)</option>
                  <option value="found" <?php echo ($typeFilter === 'found') ? 'selected' : ''; ?>>เฉพาะพบของ (Found)</option>
                </select>
              </div>

              <div>
                <label class="form-label" style="font-size: 0.75rem; margin-bottom: 2px;" for="catSelect">หมวดหมู่</label>
                <select id="catSelect" name="category" class="form-control" onchange="document.getElementById('phpSearchForm').submit();" style="font-size: 0.8rem; padding: 6px 8px; border-radius: 10px;">
                  <option value="all" <?php echo ($categoryFilter === 'all') ? 'selected' : ''; ?>>ทุกหมวดหมู่</option>
                  <?php foreach ($categories as $cat): ?>
                    <option value="<?php echo e($cat); ?>" <?php echo ($categoryFilter === $cat) ? 'selected' : ''; ?>>
                      <?php echo e($cat); ?>
                    </option>
                  <?php endforeach; ?>
                </select>
              </div>
            </div>

            <?php if ($keyword !== '' || $typeFilter !== 'all' || $categoryFilter !== 'all'): ?>
              <div style="text-align: right; margin-top: 4px;">
                <a href="search.php" style="color: #dc2626; font-size: 0.775rem; font-weight: 700; text-decoration: none; display: inline-flex; align-items: center; gap: 2px;">
                  ✕ ล้างตัวกรองและคำค้นหา
                </a>
              </div>
            <?php endif; ?>

          </form>

        </div>

        <!-- รายการผลการค้นหา -->
        <div class="recent-items-section">
          
          <div class="recent-header-flex" style="align-items: baseline; margin-bottom: 10px;">
            <h3 class="recent-heading" style="font-size: 1.05rem;">
              ผลการค้นหา (<?php echo $resultCount; ?> รายการ)
            </h3>
            <?php if ($keyword !== ''): ?>
              <span style="font-size: 0.75rem; color: #64748b;">
                คำค้น: <strong style="color:#0060E6;">"<?php echo e($keyword); ?>"</strong>
              </span>
            <?php endif; ?>
          </div>

          <?php if ($resultCount === 0): ?>
            <!-- กรณีค้นหาไม่พบรายการใดๆ -->
            <div style="background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 16px; padding: 28px 16px; text-align: center;">
              <div style="font-size: 2.2rem; margin-bottom: 6px;">🔍</div>
              <h4 style="font-size: 1rem; font-weight: 700; color: #1e293b; margin-bottom: 4px;">
                ไม่พบรายการที่ตรงกับ "<?php echo e($keyword); ?>"
              </h4>
              <p style="font-size: 0.8rem; color: #64748b; margin-bottom: 12px; line-height: 1.5;">
                ลองค้นหาด้วยคำสั้นๆ เช่น <strong>เป๋า</strong>, <strong>phone</strong>, <strong>กุญ</strong>, หรือเลือกหมวดหมู่อื่น
              </p>
              <a href="search.php" style="display: inline-block; background: #0060E6; color: #ffffff; font-size: 0.8rem; font-weight: 700; padding: 6px 14px; border-radius: 8px; text-decoration: none;">
                แสดงรายการทั้งหมด
              </a>
            </div>

          <?php else: ?>
            <!-- รายการสิ่งของที่ค้นพบจาก PHP Array -->
            <div class="recent-items-list">
              <?php foreach ($searchResults as $item): ?>
                <div class="item-card-clean" style="text-decoration: none; color: inherit; cursor: pointer;" onclick="alert('รหัสรายการ: <?php echo e($item['id']); ?>\nชื่อ: <?php echo e($item['title']); ?>\nสถานที่: <?php echo e($item['location']); ?>\nรายละเอียด: <?php echo e($item['description']); ?>');">
                  
                  <div class="item-thumb-clean">
                    <img src="<?php echo e($item['image']); ?>" alt="<?php echo e($item['title']); ?>" loading="lazy" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80';">
                  </div>

                  <div class="item-details-clean">
                    <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
                      <span class="item-type-tag <?php echo ($item['type'] === 'lost') ? 'tag-lost' : 'tag-found'; ?>" style="font-size: 0.675rem; padding: 1px 6px;">
                        <?php echo ($item['type'] === 'lost') ? 'ของหาย' : 'พบของ'; ?>
                      </span>
                      <span style="font-size: 0.7rem; color: #94a3b8; font-family: monospace;">
                        <?php echo e($item['id']); ?>
                      </span>
                    </div>

                    <h4 class="item-title-clean">
                      <?php 
                        // ทำการไฮไลต์คำที่ค้นหาถ้ามีการค้นหา
                        if ($keyword !== '') {
                            $highlightedTitle = preg_replace('/(' . preg_quote($keyword, '/') . ')/iu', '<mark style="background:#fef08a; color:#854d0e; padding:0 2px; border-radius:3px;">$1</mark>', e($item['title']));
                            echo $highlightedTitle;
                        } else {
                            echo e($item['title']);
                        }
                      ?>
                    </h4>

                    <div class="item-location-clean">
                      <svg viewBox="0 0 20 20" width="13" height="13" fill="currentColor" style="color: #64748b; flex-shrink: 0;">
                        <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
                      </svg>
                      <span><?php echo e($item['location']); ?></span>
                    </div>

                    <div class="item-status-wrap">
                      <span class="status-pill-clean status-<?php echo e($item['status']); ?>">
                        <?php echo e($item['statusLabel']); ?>
                      </span>
                    </div>
                  </div>

                  <div class="item-action-chevron">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </div>

                </div>
              <?php endforeach; ?>
            </div>
          <?php endif; ?>

        </div>

      </main>

      <!-- แถบเมนูด้านล่าง 3 แท็บ (Mobile-first Navigation) -->
      <nav class="app-bottom-nav" aria-label="เมนูหลักสำหรับอุปกรณ์พกพา">
        <a href="index.html" class="bottom-nav-item">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
          <span>หน้าแรก</span>
        </a>

        <a href="search.php" class="bottom-nav-item active">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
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
