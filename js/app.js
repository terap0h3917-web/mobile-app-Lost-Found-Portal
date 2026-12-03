/**
 * app.js
 * ปรับปรุงตรรกะการแสดงผล UI ให้สอดคล้องกับภาพต้นแบบ (Mockup) 100%
 * ระบบแจ้งของหายและพบของ (Lost & Found System)
 */

document.addEventListener('DOMContentLoaded', () => {
  initGlobalUI();
  setupDrawerMenu();
  dispatchPageLogic();
});

/**
 * กำหนดค่าและสร้างส่วนประกอบ UI ส่วนกลาง
 */
function initGlobalUI() {
  highlightCurrentNav();
  setupSimulationBanner();
  setupGlobalModal();
  initLiveStatusBar();
}

/**
 * จัดการเวลาแบบ Real-time ตามเวลาปัจจุบันสากล และระดับแบตเตอรี่ใน Status Bar
 * พร้อมรองรับการคลิกซ่อน/แสดงแถบสถานะตามที่ผู้ใช้ต้องการ
 */
function initLiveStatusBar() {
  const clockEls = document.querySelectorAll('.status-bar-time');
  const batteryLevelEls = document.querySelectorAll('.status-bar-battery-level');
  const batteryFillEls = document.querySelectorAll('.status-bar-battery-fill');
  const toggleBtns = document.querySelectorAll('.toggle-status-bar-btn');
  const statusBars = document.querySelectorAll('.mobile-status-bar');

  // ตรวจสอบการจำค่าซ่อนแถบสถานะ
  const isHidden = localStorage.getItem('lost_found_hide_status_bar') === 'true';
  if (isHidden) {
    document.body.classList.add('hide-status-bar');
    toggleBtns.forEach(btn => btn.textContent = '🕒 แสดงแถบสถานะ');
  }

  // อัปเดตเวลาปัจจุบันสากล (Real-time Clock แบบเดินต่อเนื่อง)
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    clockEls.forEach(el => {
      el.textContent = `${hours}:${minutes}`;
    });
  }

  updateClock();
  setInterval(updateClock, 1000);

  // อัปเดตระดับแบตเตอรี่จริงตามอุปกรณ์ (Battery Status API)
  if ('getBattery' in navigator) {
    navigator.getBattery().then(battery => {
      function updateBatteryInfo() {
        const level = Math.round(battery.level * 100);
        batteryLevelEls.forEach(el => el.textContent = `${level}%`);
        batteryFillEls.forEach(el => {
          el.setAttribute('width', Math.max(1, (level / 100) * 9.5));
        });
      }
      updateBatteryInfo();
      battery.addEventListener('levelchange', updateBatteryInfo);
      battery.addEventListener('chargingchange', updateBatteryInfo);
    }).catch(() => {});
  }

  // ปุ่มสลับ ซ่อน/แสดง แถบสถานะ
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const nowHidden = document.body.classList.toggle('hide-status-bar');
      localStorage.setItem('lost_found_hide_status_bar', nowHidden ? 'true' : 'false');
      btn.textContent = nowHidden ? '🕒 แสดงแถบสถานะ' : '✕ ซ่อนแถบสถานะ';
    });
  });

  // สามารถคลิกที่แถบสถานะเพื่อซ่อนได้โดยตรง
  statusBars.forEach(bar => {
    bar.style.cursor = 'pointer';
    bar.title = 'คลิกเพื่อซ่อนแถบสถานะ';
    bar.addEventListener('click', (e) => {
      // คลิกเพื่อซ่อน
      document.body.classList.add('hide-status-bar');
      localStorage.setItem('lost_found_hide_status_bar', 'true');
      toggleBtns.forEach(btn => btn.textContent = '🕒 แสดงแถบสถานะ');
      showToast('ซ่อนแถบสถานะแล้ว (สามารถกดปุ่ม "แสดงแถบสถานะ" เพื่อนำกลับมาได้)', 'info');
    });
  });
}

/**
 * เน้นเมนูที่กำลังเปิดอยู่ในปัจจุบัน
 */
function highlightCurrentNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.mockup-nav-item, .drawer-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/**
 * เมนูด้านข้าง Off-Canvas (Drawer Menu สำหรับปุ่ม ≡)
 */
function setupDrawerMenu() {
  const toggleBtn = document.getElementById('toggleDrawerBtn');
  const closeBtn = document.getElementById('closeDrawerBtn');
  const backdrop = document.getElementById('drawerBackdrop');

  if (!backdrop) return;

  const openDrawer = () => backdrop.classList.add('active');
  const closeDrawer = () => backdrop.classList.remove('active');

  if (toggleBtn) toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDrawer();
  });
}

/**
 * แถบแจ้งเตือนด้านบนสุดว่าระบบอยู่ใน "โหมดจำลอง (Frontend Mock Mode)"
 */
function setupSimulationBanner() {
  const resetBtn = document.getElementById('resetMockDataBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('ต้องการคืนค่าข้อมูลจำลองเริ่มต้นทั้งหมดใช่หรือไม่?')) {
        Store.resetToDefault();
        showToast('คืนค่าข้อมูลจำลองเริ่มต้นสำเร็จ', 'info');
        setTimeout(() => window.location.reload(), 600);
      }
    });
  }
}

/**
 * สร้างและจัดการหน้าต่างแจ้งเตือน (Modal) ส่วนกลาง
 */
function setupGlobalModal() {
  let modalContainer = document.getElementById('globalModalContainer');
  if (!modalContainer) {
    modalContainer = document.createElement('div');
    modalContainer.id = 'globalModalContainer';
    modalContainer.className = 'modal-backdrop';
    modalContainer.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3 class="modal-title" id="globalModalTitle">แจ้งเตือน</h3>
          <button type="button" class="modal-close-btn" id="globalModalCloseBtn" aria-label="ปิด">&times;</button>
        </div>
        <div class="modal-body" id="globalModalBody"></div>
        <div class="modal-footer" id="globalModalFooter">
          <button type="button" class="btn btn-primary" id="globalModalOkBtn">เข้าใจแล้ว</button>
        </div>
      </div>
    `;
    document.body.appendChild(modalContainer);

    const closeBtn = document.getElementById('globalModalCloseBtn');
    const okBtn = document.getElementById('globalModalOkBtn');
    const closeModal = () => modalContainer.classList.remove('active');

    closeBtn.addEventListener('click', closeModal);
    okBtn.addEventListener('click', closeModal);
    modalContainer.addEventListener('click', (e) => {
      if (e.target === modalContainer) closeModal();
    });
  }
}

/**
 * แสดง Modal พร้อมข้อความจำลอง
 */
function showModal({ title, bodyHtml, okText = 'ตกลง', onOk, cancelText, onCancel }) {
  const modal = document.getElementById('globalModalContainer');
  const titleEl = document.getElementById('globalModalTitle');
  const bodyEl = document.getElementById('globalModalBody');
  const footerEl = document.getElementById('globalModalFooter');

  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;

  footerEl.innerHTML = '';
  if (cancelText) {
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.style.cssText = 'background: var(--slate-100); border: 1px solid var(--slate-200); padding: 0.6rem 1.25rem; border-radius: var(--radius-md); font-family: var(--font-th-head); font-weight: 600; font-size: 0.9rem; color: var(--slate-700); cursor: pointer;';
    cancelBtn.textContent = cancelText;
    cancelBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      if (onCancel) onCancel();
    });
    footerEl.appendChild(cancelBtn);
  }

  const okBtn = document.createElement('button');
  okBtn.type = 'button';
  okBtn.className = 'btn-pro-primary';
  okBtn.style.cssText = 'width: auto; padding: 0.6rem 1.5rem; font-size: 0.9rem;';
  okBtn.textContent = okText;
  okBtn.addEventListener('click', () => {
    if (onOk) {
      const res = onOk();
      if (res === false) return; // คง Modal ไว้หากตรวจสอบไม่ผ่าน
    }
    modal.classList.remove('active');
  });
  footerEl.appendChild(okBtn);

  modal.classList.add('active');
}

/**
 * แสดง Toast Notification
 */
function showToast(message, type = 'info') {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

/**
 * สร้าง HTML สำหรับแถวรายการสิ่งของตามรูปภาพ Mockup
 */
function renderMockupItemRow(item) {
  const statusCfg = STATUS_CONFIG[item.status] || { label: item.status, color: '#475569', bgColor: '#f1f5f9' };

  return `
    <a href="item-detail.html?id=${item.id}" class="item-card-clean" data-id="${item.id}">
      <div class="item-thumb-clean">
        <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.onerror=null; this.src='${item.fallbackImage || ''}';">
      </div>
      <div class="item-details-clean">
        <h4 class="item-title-clean">${item.title}</h4>
        <div class="item-location-clean">
          <span>${item.location}</span>
        </div>
        <div class="item-status-wrap">
          <span class="status-pill-clean status-${item.status}">
            ${statusCfg.label}
          </span>
        </div>
      </div>
      <div class="item-action-chevron">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </div>
    </a>
  `;
}

/**
 * แยกการทำงานตามหน้า HTML ที่กำลังเปิด
 */
function dispatchPageLogic() {
  const path = window.location.pathname.split('/').pop() || 'index.html';

  if (path === 'index.html' || path === '') {
    setupHomePage();
  } else if (path === 'login.html') {
    setupLoginPage();
  } else if (path === 'search.html') {
    setupSearchPage();
  } else if (path === 'item-detail.html') {
    setupDetailPage();
  } else if (path === 'report-lost.html' || path === 'report-lost.php') {
    setupReportPage('lost');
  } else if (path === 'report-found.html' || path === 'report-found.php') {
    setupReportPage('found');
  } else if (path === 'my-items.html') {
    setupMyItemsPage();
  } else if (path === 'admin.html') {
    setupAdminPage();
  }
}

/* ==========================================================================
   1. หน้าหลัก (Home Page)
   ========================================================================== */
function setupHomePage() {
  const recentListContainer = document.getElementById('mockupRecentList');
  const quickSearchForm = document.getElementById('quickSearchForm');

  // โหลดรายการล่าสุดตามรูป Mockup
  if (recentListContainer) {
    const items = Store.getItems().filter(it => it.status !== 'hidden');
    if (items.length === 0) {
      recentListContainer.innerHTML = '<p class="text-center text-muted py-3" style="font-size:0.9rem;">ยังไม่มีรายการในระบบ</p>';
    } else {
      // แสดง 4 รายการแรก (กระเป๋าสตางค์, โทรศัพท์มือถือ ฯลฯ)
      recentListContainer.innerHTML = items.slice(0, 4).map(item => renderMockupItemRow(item)).join('');
    }
  }

  // ฟอร์มค้นหาด่วน
  if (quickSearchForm) {
    quickSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = quickSearchForm.querySelector('input[name="q"]').value.trim();
      window.location.href = `search.html?q=${encodeURIComponent(q)}`;
    });
  }
}

/* ==========================================================================
   2. หน้าเข้าสู่ระบบ (Login Page)
   ========================================================================== */
function setupLoginPage() {
  const form = document.getElementById('loginForm');
  const tabStudent = document.getElementById('tabStudent');
  const tabAdmin = document.getElementById('tabAdmin');
  const usernameLabel = document.getElementById('usernameLabel');
  const usernameInput = document.getElementById('loginUsername');
  const togglePassBtn = document.getElementById('togglePasswordBtn');
  const passwordInput = document.getElementById('loginPassword');

  let currentRole = 'student';

  if (tabStudent && tabAdmin) {
    tabStudent.addEventListener('click', () => {
      tabStudent.classList.add('active');
      tabAdmin.classList.remove('active');
      currentRole = 'student';
      if (usernameLabel) usernameLabel.textContent = 'รหัสนักศึกษา หรือ อีเมลสถานศึกษา';
      if (usernameInput) usernameInput.placeholder = 'เช่น 66010001 หรือ student@univ.ac.th';
    });

    tabAdmin.addEventListener('click', () => {
      tabAdmin.classList.add('active');
      tabStudent.classList.remove('active');
      currentRole = 'admin';
      if (usernameLabel) usernameLabel.textContent = 'ชื่อผู้ใช้ผู้ดูแลระบบ (Username)';
      if (usernameInput) usernameInput.placeholder = 'เช่น admin';
    });
  }

  if (togglePassBtn && passwordInput) {
    togglePassBtn.addEventListener('click', () => {
      if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        togglePassBtn.textContent = 'ซ่อน';
      } else {
        passwordInput.type = 'password';
        togglePassBtn.textContent = 'แสดง';
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = usernameInput ? usernameInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value.trim() : '';

      if (!username) {
        alert('กรุณากรอกชื่อผู้ใช้หรือรหัสนักศึกษา');
        return;
      }
      if (!password) {
        alert('กรุณากรอกรหัสผ่าน');
        return;
      }

      // แสดง Modal ชี้แจงว่าเป็นโหมดจำลอง
      showModal({
        title: 'เข้าสู่ระบบสำเร็จ (โหมดจำลอง)',
        bodyHtml: `
          <div class="text-center py-2">
            <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">🔑</div>
            <h4 style="font-weight:700;">ยินดีต้อนรับคุณ ${username}</h4>
            <p class="text-sm text-muted mt-2">
              ⚠️ <strong>[Frontend Prototype]</strong> จำลองการเข้าสู่ระบบในสิทธิ์ <strong>${currentRole === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา/บุคลากร'}</strong><br>
              ยังไม่มีการตรวจสอบกับฐานข้อมูลจริง
            </p>
          </div>
        `,
        okText: currentRole === 'admin' ? 'ไปยังหน้าผู้ดูแลระบบ' : 'ไปยังหน้าแรก',
        onOk: () => {
          if (currentRole === 'admin') {
            window.location.href = 'admin.html';
          } else {
            window.location.href = 'index.html';
          }
        }
      });
    });
  }
}

/* ==========================================================================
   3. หน้าค้นหาสิ่งของ (Search Page)
   ========================================================================== */
function setupSearchPage() {
  const searchInput = document.getElementById('searchInput');
  const typeFilter = document.getElementById('typeFilter');
  const categoryFilter = document.getElementById('categoryFilter');
  const locationFilter = document.getElementById('locationFilter');
  const statusFilter = document.getElementById('statusFilter');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const resultsContainer = document.getElementById('searchResultsList');
  const resultsCount = document.getElementById('resultsCount');

  if (categoryFilter && categoryFilter.children.length <= 1) {
    CATEGORIES.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  }

  if (locationFilter && locationFilter.children.length <= 1) {
    LOCATIONS.forEach(loc => {
      const opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      locationFilter.appendChild(opt);
    });
  }

  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get('q');
  if (qParam && searchInput) searchInput.value = qParam;

  function performSearch() {
    const filter = {
      query: searchInput ? searchInput.value : '',
      type: typeFilter ? typeFilter.value : 'all',
      category: categoryFilter ? categoryFilter.value : 'all',
      location: locationFilter ? locationFilter.value : 'all',
      status: statusFilter ? statusFilter.value : 'all'
    };

    const results = Store.searchItems(filter);

    if (resultsCount) {
      resultsCount.textContent = `พบ ${results.length} รายการ`;
    }

    if (resultsContainer) {
      if (results.length === 0) {
        resultsContainer.innerHTML = `
          <div style="text-align:center; padding: 2.5rem 1rem; color: #64748b; background: #fff; border-radius: 12px; border: 1px dashed #cbd5e1;">
            <p style="font-size: 1.05rem; font-weight: 700; margin-bottom: 0.25rem;">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
            <p style="font-size: 0.85rem;">ลองปรับคำค้นหา หมวดหมู่ หรือสถานที่ใหม่อีกครั้ง</p>
          </div>
        `;
      } else {
        resultsContainer.innerHTML = results.map(item => renderMockupItemRow(item)).join('');
      }
    }
  }

  if (searchInput) searchInput.addEventListener('input', debounce(performSearch, 300));
  if (typeFilter) typeFilter.addEventListener('change', performSearch);
  if (categoryFilter) categoryFilter.addEventListener('change', performSearch);
  if (locationFilter) locationFilter.addEventListener('change', performSearch);
  if (statusFilter) statusFilter.addEventListener('change', performSearch);

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (typeFilter) typeFilter.value = 'all';
      if (categoryFilter) categoryFilter.value = 'all';
      if (locationFilter) locationFilter.value = 'all';
      if (statusFilter) statusFilter.value = 'all';
      performSearch();
    });
  }

  performSearch();
}

/* ==========================================================================
   4. หน้ารายละเอียดสิ่งของ (Item Detail Page)
   ========================================================================== */
function setupDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const itemId = urlParams.get('id');
  const container = document.getElementById('itemDetailContainer');

  if (!container) return;

  if (!itemId) {
    container.innerHTML = `
      <div style="text-align:center; padding: 4rem 1.5rem; background: var(--white); border-radius: var(--radius-2xl); border: 1px solid var(--slate-200);">
        <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--slate-800); margin-bottom: 0.5rem;">ไม่พบรหัสสิ่งของ</h3>
        <p style="font-size: 0.9rem; color: var(--slate-500); margin-bottom: 1.5rem;">กรุณาเลือกรายการสิ่งของจากหน้าค้นหาหรือหน้ารายการของฉัน</p>
        <a href="search.html" class="btn-pro-primary" style="display:inline-flex; width:auto; padding: 0.65rem 1.5rem;">ไปยังหน้าค้นหา</a>
      </div>
    `;
    return;
  }

  const item = Store.getItemById(itemId);

  if (!item) {
    container.innerHTML = `
      <div style="text-align:center; padding: 4rem 1.5rem; background: var(--white); border-radius: var(--radius-2xl); border: 1px solid var(--slate-200);">
        <h3 style="font-size: 1.25rem; font-weight: 700; color: var(--slate-800); margin-bottom: 0.5rem;">ไม่พบข้อมูลสิ่งของรหัส ${itemId}</h3>
        <p style="font-size: 0.9rem; color: var(--slate-500); margin-bottom: 1.5rem;">รายการอาจถูกลบหรือไม่มีอยู่ในระบบจำลอง</p>
        <a href="search.html" class="btn-pro-primary" style="display:inline-flex; width:auto; padding: 0.65rem 1.5rem;">ค้นหารายการอื่น</a>
      </div>
    `;
    return;
  }

  const statusCfg = STATUS_CONFIG[item.status] || { label: item.status };
  const isReturnedOrClosed = item.status === 'returned' || item.status === 'closed';

  // ระบบติดตามสถานะ 4 ขั้นตอน (FR-07 Tracking Stepper)
  const steps = [
    { id: 'pending', num: '1', title: 'แจ้งเข้าระบบ' },
    { id: 'coordinating', num: '2', title: 'ประสานงาน' },
    { id: 'ready', num: '3', title: 'รอรับคืน' },
    { id: 'returned', num: '4', title: 'ส่งคืนสำเร็จ' }
  ];
  const statusIndexMap = { pending: 0, coordinating: 1, ready: 2, returned: 3, closed: 3 };
  const currentIdx = statusIndexMap[item.status] ?? 0;

  const stepperHtml = steps.map((s, idx) => {
    let stepClass = '';
    let nodeContent = s.num;

    if (item.status === 'returned' || idx < currentIdx) {
      stepClass = 'completed';
      nodeContent = `
        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
        </svg>
      `;
    } else if (idx === currentIdx) {
      stepClass = 'current';
    }

    return `
      <div class="tracking-step ${stepClass}">
        <div class="step-node">${nodeContent}</div>
        <div class="step-label">${s.title}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="detail-layout-grid">
      
      <!-- ภาพถ่ายสิ่งของ (Left Sticky Column) -->
      <div class="detail-photo-card">
        <div class="detail-photo-wrap">
          <img src="${item.image}" alt="${item.title}" onerror="this.onerror=null; this.src='${item.fallbackImage || ''}';">
          <div style="position: absolute; top: 14px; left: 14px;">
            <span class="item-type-tag ${item.type === 'lost' ? 'tag-lost' : 'tag-found'}" style="font-size: 0.8rem; padding: 0.3rem 0.75rem; box-shadow: var(--shadow-sm);">
              ${item.type === 'lost' ? 'รายการของหาย' : 'รายการพบของ'}
            </span>
          </div>
        </div>
        <div style="padding: 1rem 1.25rem; background: var(--slate-50); border-top: 1px solid var(--slate-200); display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 0.8rem; color: var(--slate-500); font-family: monospace;">ID: ${item.id}</span>
          <span class="status-pill-clean status-${item.status}">
            <span class="status-dot-pulse"></span>
            ${statusCfg.label}
          </span>
        </div>
      </div>

      <!-- ข้อมูลและขั้นตอนสถานะ (Right Column) -->
      <div class="detail-info-card">
        
        <div style="border-bottom: 1px solid var(--slate-100); padding-bottom: 1rem; margin-bottom: 1.25rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
            <span class="item-category-tag">${item.category}</span>
            <span style="font-size: 0.8rem; color: var(--slate-400);">•</span>
            <span style="font-size: 0.85rem; color: var(--slate-500);">${item.displayDate || item.date}</span>
          </div>
          <h2 style="font-size: 1.65rem; font-weight: 800; color: var(--slate-900);">${item.title}</h2>
        </div>

        <!-- ตัวติดตามขั้นตอนสถานะ (Tracking Stepper) -->
        <div class="tracking-stepper-wrap">
          <div class="tracking-stepper-title">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="var(--color-primary-600)">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
            </svg>
            <span>สถานะการดำเนินงาน (FR-07 Tracking)</span>
          </div>
          <div class="tracking-stepper">
            ${stepperHtml}
          </div>
        </div>

        <!-- ตารางข้อมูลสำคัญ (Key Specifications Grid) -->
        <div class="spec-table-grid">
          <div>
            <div class="spec-item-label">หมวดหมู่สิ่งของ</div>
            <div class="spec-item-value">${item.category}</div>
          </div>
          <div>
            <div class="spec-item-label">สถานที่</div>
            <div class="spec-item-value">${item.location}</div>
          </div>
          <div>
            <div class="spec-item-label">บริเวณเฉพาะ</div>
            <div class="spec-item-value">${item.locationDetail || 'ไม่ได้ระบุ'}</div>
          </div>
          <div>
            <div class="spec-item-label">วันที่แจ้งรายการ</div>
            <div class="spec-item-value">${item.displayDate || item.date}</div>
          </div>
          ${item.type === 'found' ? `
            <div style="grid-column: 1 / -1;">
              <div class="spec-item-label">จุดเก็บรักษาทรัพย์สินปัจจุบัน</div>
              <div class="spec-item-value" style="color: var(--color-primary-600);">${item.storagePlace || 'ห้องประชาสัมพันธ์กลาง'}</div>
            </div>
          ` : ''}
        </div>

        <!-- รายละเอียดลักษณะสิ่งของ -->
        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--slate-800); margin-bottom: 0.35rem;">
            รายละเอียดและลักษณะเด่น
          </h4>
          <p style="font-size: 0.95rem; color: var(--slate-600); line-height: 1.6; background: var(--slate-50); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--slate-200);">
            ${item.description || 'ไม่มีข้อมูลเพิ่มเติม'}
          </p>
        </div>

        <!-- มาตรการความปลอดภัย PDPA -->
        <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: var(--radius-md); padding: 0.85rem 1rem; font-size: 0.825rem; color: #92400e; margin-bottom: 1.5rem; display: flex; align-items: flex-start; gap: 0.5rem;">
          <span style="font-size: 1.1rem; line-height: 1;">🔒</span>
          <div>
            <strong>การปกป้องข้อมูลส่วนบุคคล:</strong> เพื่อความปลอดภัย ข้อมูลติดต่อของผู้แจ้งจะถูกเก็บเป็นความลับและเปิดเผยเฉพาะเจ้าหน้าที่เพื่อประสานงานส่งมอบคืนเท่านั้น
          </div>
        </div>

        <!-- ปุ่ม Action ติดต่อขอรับคืน -->
        ${!isReturnedOrClosed ? `
          <button type="button" class="btn-pro-primary" id="claimBtn">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
            </svg>
            ติดต่อขอรับคืนสิ่งของชิ้นนี้ (ส่งคำขอยืนยัน)
          </button>
        ` : `
          <div style="text-align: center; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 1rem; border-radius: var(--radius-md); font-size: 0.95rem; color: #047857; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
            <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
            <span>รายการนี้${item.status === 'returned' ? 'ได้ทำการส่งมอบคืนเจ้าของเรียบร้อยแล้ว' : 'ปิดรายการเรียบร้อยแล้ว'}</span>
          </div>
        `}

      </div>

    </div>
  `;

  const claimBtn = document.getElementById('claimBtn');
  if (claimBtn) {
    claimBtn.addEventListener('click', () => {
      openClaimModal(item);
    });
  }
}

/**
 * เปิด Modal ขอรับคืนสิ่งของ (FR-05)
 */
function openClaimModal(item) {
  const formHtml = `
    <form id="claimRequestForm">
      <div style="background:#e0f2fe; color:#0369a1; padding:0.65rem 0.85rem; border-radius:8px; font-size:0.85rem; margin-bottom:1rem;">
        <strong>คำชี้แจง:</strong> การส่งคำขอนี้เป็นการจำลอง (Prototype) ในระบบจริง เจ้าหน้าที่จะตรวจสอบข้อมูลเพื่อยืนยันตัวตน
      </div>
      <div class="form-group">
        <label class="form-label">ชื่อ-นามสกุลของคุณ <span style="color:#ef4444;">*</span></label>
        <input type="text" name="requesterName" class="form-control" placeholder="เช่น นายสมเกียรติ สว่างดี" required>
      </div>
      <div class="form-group">
        <label class="form-label">เบอร์โทรศัพท์ติดต่อ <span style="color:#ef4444;">*</span></label>
        <input type="text" name="contact" class="form-control" placeholder="เช่น 081-234-5678" required>
      </div>
      <div class="form-group">
        <label class="form-label">รายละเอียดเพื่อยืนยันความเป็นเจ้าของ <span style="color:#ef4444;">*</span></label>
        <textarea name="proofDetails" class="form-control" rows="3" placeholder="ระบุสิ่งที่อยู่ด้านใน รอยตำหนิ หรือหลักฐานที่ยืนยันได้" required></textarea>
      </div>
      <div class="simulation-tag" style="margin-top:0.5rem; text-align:center;">
        ⚠️ จำลองการส่งข้อมูล (Mock Submission) - ไม่มี Backend จริง
      </div>
    </form>
  `;

  showModal({
    title: `ติดต่อขอรับคืน: ${item.title}`,
    bodyHtml: formHtml,
    okText: 'ยืนยันส่งคำขอ (จำลอง)',
    cancelText: 'ยกเลิก',
    onOk: () => {
      const form = document.getElementById('claimRequestForm');
      if (form) {
        if (!Validator.validateClaimForm(form)) {
          return false;
        }

        const formData = {
          requesterName: form.querySelector('[name="requesterName"]').value,
          contact: form.querySelector('[name="contact"]').value,
          proofDetails: form.querySelector('[name="proofDetails"]').value
        };

        const result = Store.addClaimRequest(item.id, formData);

        setTimeout(() => {
          showModal({
            title: 'ส่งคำขอติดต่อสำเร็จ (โหมดจำลอง)',
            bodyHtml: `
              <div class="text-center py-2">
                <div style="font-size:2.2rem; margin-bottom:0.5rem;">✅</div>
                <h4>ส่งคำขอติดต่อเรียบร้อยแล้ว</h4>
                <p class="text-muted mt-2 text-sm">${result.notice}</p>
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:0.75rem; text-align:left; font-size:0.85rem; margin-top:0.75rem;">
                  - ผู้ขอรับคืน: ${formData.requesterName}<br>
                  - ติดต่อ: ${formData.contact}<br>
                  - ปรับสถานะเป็น: <strong>กำลังประสานงาน</strong>
                </div>
              </div>
            `,
            okText: 'รับทราบ',
            onOk: () => window.location.reload()
          });
        }, 200);
      }
    }
  });
}

/* ==========================================================================
   5. หน้าแบบฟอร์มแจ้งของหาย / แจ้งพบของ (Report Pages)
   ========================================================================== */
function setupReportPage(type) {
  const form = document.getElementById('reportItemForm');
  const categorySelect = document.getElementById('categorySelect');
  const locationSelect = document.getElementById('locationSelect');
  const imageInput = document.getElementById('imageInput');
  const imagePreview = document.getElementById('imagePreview');
  const imagePreviewContainer = document.getElementById('imagePreviewContainer');
  const removeImageBtn = document.getElementById('removeImageBtn');

  let currentImageDataUrl = '';

  if (categorySelect && categorySelect.children.length <= 1) {
    CATEGORIES.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categorySelect.appendChild(opt);
    });
  }

  if (locationSelect && locationSelect.children.length <= 1) {
    LOCATIONS.forEach(loc => {
      const opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      locationSelect.appendChild(opt);
    });
  }

  const dateInput = document.getElementById('dateInput');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.max = today;
  }

  if (imageInput) {
    imageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const validation = Validator.validateImageFile(file);
      if (!validation.valid) {
        Validator.showError(imageInput, validation.message);
        imageInput.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        currentImageDataUrl = loadEvent.target.result;
        if (imagePreview) imagePreview.src = currentImageDataUrl;
        if (imagePreviewContainer) imagePreviewContainer.style.display = 'block';
      };
      reader.readAsDataURL(file);
    });
  }

  if (removeImageBtn) {
    removeImageBtn.addEventListener('click', () => {
      currentImageDataUrl = '';
      if (imageInput) imageInput.value = '';
      if (imagePreviewContainer) imagePreviewContainer.style.display = 'none';
    });
  }

  if (form) {
    const isPhpAction = form.getAttribute('action') && form.getAttribute('action').includes('.php');
    const isHttpServer = window.location.protocol.startsWith('http');

    form.addEventListener('submit', (e) => {
      if (!Validator.validateReportForm(form)) {
        e.preventDefault();
        return;
      }

      // หากรันผ่าน Web Server (HTTP/HTTPS เช่น XAMPP) และมี action ชี้ไปที่ PHP ให้ส่ง POST ตามปกติ
      if (isPhpAction && isHttpServer) {
        return; // ส่งข้อมูลต่อไปยัง process-report.php
      }

      // โหมดออฟไลน์ (file:///) จำลองการทำงานด้วย LocalStorage
      e.preventDefault();

      const title = form.querySelector('[name="title"]').value.trim();
      const category = form.querySelector('[name="category"]').value;
      const date = form.querySelector('[name="date"]').value;
      const location = form.querySelector('[name="location"]').value;
      const locationDetail = form.querySelector('[name="locationDetail"]')?.value.trim() || '';
      const description = form.querySelector('[name="description"]').value.trim();
      const storagePlace = form.querySelector('[name="storagePlace"]')?.value.trim() || '';
      const reporterName = form.querySelector('[name="reporterName"]')?.value.trim() || 'ผู้แจ้งจำลอง';
      const reporterContact = form.querySelector('[name="reporterContact"]')?.value.trim() || '08x-xxx-xxxx';

      const newItemData = {
        type: type,
        title,
        category,
        date,
        location,
        locationDetail,
        description,
        storagePlace,
        reporterName,
        reporterContact,
        image: currentImageDataUrl || createCategorySVG(category)
      };

      const result = Store.addItem(newItemData);

      showModal({
        title: `บันทึกรายการจำลองสำเร็จ (${type === 'lost' ? 'แจ้งของหาย' : 'แจ้งพบของ'})`,
        bodyHtml: `
          <div class="text-center py-2">
            <div style="font-size:2.2rem; margin-bottom:0.5rem;">🧪</div>
            <h4 style="font-weight:700;">[โหมดจำลอง - Frontend Only]</h4>
            <p class="text-muted mt-2 text-sm">${result.notice}</p>
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:0.75rem; text-align:left; font-size:0.85rem; margin-top:0.75rem;">
              - รหัส: <strong>${result.item.id}</strong><br>
              - สิ่งของ: ${result.item.title}<br>
              - สถานะเริ่มต้น: <strong>รอตรวจสอบ</strong>
            </div>
          </div>
        `,
        okText: 'ไปยังหน้ารายการของฉัน',
        onOk: () => {
          window.location.href = 'my-items.html';
        }
      });
    });
  }
}

/* ==========================================================================
   6. หน้ารายการของฉัน (My Items Page)
   ========================================================================== */
function setupMyItemsPage() {
  const container = document.getElementById('myItemsList');
  const tabBtns = document.querySelectorAll('.my-items-tab');
  const countBadgeAll = document.getElementById('countAll');
  const countBadgeLost = document.getElementById('countLost');
  const countBadgeFound = document.getElementById('countFound');

  let currentTab = 'all';

  function renderList() {
    const filter = {
      onlyMyItems: true,
      includeHidden: true,
      type: currentTab === 'all' ? 'all' : currentTab
    };

    const myItems = Store.searchItems(filter);
    const allMyItems = Store.searchItems({ onlyMyItems: true, includeHidden: true });

    if (countBadgeAll) countBadgeAll.textContent = allMyItems.length;
    if (countBadgeLost) countBadgeLost.textContent = allMyItems.filter(i => i.type === 'lost').length;
    if (countBadgeFound) countBadgeFound.textContent = allMyItems.filter(i => i.type === 'found').length;

    if (!container) return;

    if (myItems.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding: 3.5rem 1.5rem; background: var(--white); border-radius: var(--radius-2xl); border: 1px dashed var(--slate-300);">
          <div style="font-size: 2.25rem; margin-bottom: 0.5rem;">📂</div>
          <p style="font-family: var(--font-th-head); font-weight: 700; font-size: 1.1rem; color: var(--slate-800); margin-bottom: 0.35rem;">
            ไม่พบรายการที่คุณลงทะเบียนไว้ในหมวดนี้
          </p>
          <p style="font-size: 0.9rem; color: var(--slate-500); margin-bottom: 1.5rem;">
            คุณสามารถแจ้งของหายหรือแจ้งพบของเพื่อเริ่มระบบติดตามความคืบหน้าได้ทันที
          </p>
          <div style="display:flex; gap:0.75rem; justify-content:center; flex-wrap:wrap;">
            <a href="report-lost.html" class="btn-pro-primary" style="width:auto; padding: 0.6rem 1.25rem; font-size: 0.875rem;">
              + ลงทะเบียนแจ้งของหาย
            </a>
            <a href="report-found.html" class="btn-pro-primary btn-pro-emerald" style="width:auto; padding: 0.6rem 1.25rem; font-size: 0.875rem;">
              + ลงทะเบียนแจ้งพบของ
            </a>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = myItems.map(item => {
      const statusCfg = STATUS_CONFIG[item.status] || { label: item.status };
      return `
        <div class="item-card-clean" data-id="${item.id}" style="cursor: default;">
          <div class="item-thumb-clean">
            <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.onerror=null; this.src='${item.fallbackImage || ''}';">
          </div>
          <div class="item-details-clean">
            <div class="item-meta-top">
              <span class="item-type-tag ${item.type === 'lost' ? 'tag-lost' : 'tag-found'}">
                ${item.type === 'lost' ? 'ของหาย' : 'พบของ'}
              </span>
              <span class="item-category-tag">${item.category}</span>
              <span style="font-family: monospace; font-size: 0.75rem; color: var(--slate-400);">#${item.id}</span>
            </div>
            <h4 class="item-title-clean">${item.title}</h4>
            <div class="item-location-clean">
              <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor">
                <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/>
              </svg>
              <span>${item.location}</span>
              <span style="color:var(--slate-300);">•</span>
              <span>${item.displayDate || item.date}</span>
            </div>
            <div>
              <span class="status-pill-clean status-${item.status}">
                <span class="status-dot-pulse"></span>
                ${statusCfg.label}
              </span>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <a href="item-detail.html?id=${item.id}" class="section-link-more" style="font-size: 0.85rem; padding: 0.45rem 0.95rem;">
              <span>ดูสถานะ</span>
              <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
              </svg>
            </a>
          </div>
        </div>
      `;
    }).join('');
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTab = btn.getAttribute('data-tab');
      renderList();
    });
  });

  renderList();
}

/* ==========================================================================
   7. หน้าผู้ดูแลระบบ (Admin Page)
   ========================================================================== */
function setupAdminPage() {
  const statsContainer = document.getElementById('adminStatsContainer');
  const itemsContainer = document.getElementById('adminItemsList');
  const statusFilter = document.getElementById('adminStatusFilter');
  const typeFilter = document.getElementById('adminTypeFilter');
  const searchInput = document.getElementById('adminSearchInput');

  function renderAdminView() {
    const stats = Store.getStats();
    if (statsContainer) {
      statsContainer.innerHTML = `
        <div class="admin-kpi-card">
          <span class="admin-kpi-num">${stats.total}</span>
          <span class="admin-kpi-title">รายการทั้งหมด</span>
        </div>
        <div class="admin-kpi-card kpi-pending">
          <span class="admin-kpi-num" style="color: #d97706;">${stats.pendingCount}</span>
          <span class="admin-kpi-title">รอตรวจสอบ</span>
        </div>
        <div class="admin-kpi-card kpi-coordinating">
          <span class="admin-kpi-num" style="color: #2563eb;">${stats.coordinatingCount}</span>
          <span class="admin-kpi-title">กำลังประสานงาน</span>
        </div>
        <div class="admin-kpi-card kpi-ready">
          <span class="admin-kpi-num" style="color: #9333ea;">${stats.readyCount}</span>
          <span class="admin-kpi-title">รอรับคืน</span>
        </div>
        <div class="admin-kpi-card kpi-returned">
          <span class="admin-kpi-num" style="color: #059669;">${stats.returnedCount}</span>
          <span class="admin-kpi-title">ส่งคืนสำเร็จ</span>
        </div>
      `;
    }

    const filter = {
      includeHidden: true,
      status: statusFilter ? statusFilter.value : 'all',
      type: typeFilter ? typeFilter.value : 'all',
      query: searchInput ? searchInput.value : ''
    };

    const items = Store.searchItems(filter);

    if (itemsContainer) {
      if (items.length === 0) {
        itemsContainer.innerHTML = `
          <div style="text-align:center; padding: 3rem 1rem; color: var(--slate-500); background: var(--white); border-radius: var(--radius-xl); border: 1px dashed var(--slate-300);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔍</div>
            <p style="font-weight: 700; color: var(--slate-800);">ไม่พบรายการที่ตรงกับเงื่อนไขการค้นหา</p>
            <p style="font-size: 0.85rem; color: var(--slate-500);">ลองเปลี่ยนสถานะหรือคำค้นหาใหม่อีกครั้ง</p>
          </div>
        `;
        return;
      }

      itemsContainer.innerHTML = items.map(item => `
        <div style="background: var(--white); border: 1px solid var(--slate-200); border-radius: var(--radius-xl); padding: 1.15rem; margin-bottom: 0.85rem; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 0.85rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span class="item-type-tag ${item.type === 'lost' ? 'tag-lost' : 'tag-found'}">
                ${item.type === 'lost' ? 'ของหาย' : 'พบของ'}
              </span>
              <span style="font-family: monospace; font-size: 0.85rem; font-weight: 700; color: var(--slate-700);">ID: ${item.id}</span>
              <span class="item-category-tag">${item.category}</span>
            </div>
            <span class="status-pill-clean status-${item.status}">
              <span class="status-dot-pulse"></span>
              ${STATUS_CONFIG[item.status]?.label || item.status}
            </span>
          </div>

          <div style="display: flex; gap: 1rem; align-items: center;">
            <div class="item-thumb-clean" style="width: 60px; height: 60px;">
              <img src="${item.image}" alt="${item.title}" onerror="this.onerror=null; this.src='${item.fallbackImage || ''}';">
            </div>
            <div style="flex: 1; min-width: 0;">
              <h4 style="font-family: var(--font-th-head); font-size: 1.05rem; font-weight: 700; color: var(--slate-900); margin-bottom: 0.2rem;">
                ${item.title}
              </h4>
              <div style="font-size: 0.85rem; color: var(--slate-500); display: flex; gap: 0.75rem; flex-wrap: wrap;">
                <span>📍 สถานที่: ${item.location}</span>
                <span>📅 วันที่: ${item.displayDate || item.date}</span>
                <span>👤 ผู้แจ้ง: ${item.reporterName} (${item.reporterContact})</span>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 0.5rem; justify-content: flex-end; border-top: 1px solid var(--slate-100); padding-top: 0.75rem; flex-wrap: wrap;">
            <a href="item-detail.html?id=${item.id}" class="section-link-more" style="font-size: 0.825rem; padding: 0.4rem 0.85rem;">
              ดูรายละเอียด
            </a>
            <button type="button" class="admin-inspect-btn" data-id="${item.id}" style="background: var(--slate-100); color: var(--slate-700); border: 1px solid var(--slate-200); padding: 0.4rem 0.85rem; border-radius: var(--radius-md); font-family: var(--font-th-head); font-size: 0.825rem; font-weight: 700; cursor: pointer;">
              ⚙️ จัดการสถานะ
            </button>
            ${item.status !== 'returned' ? `
              <button type="button" class="admin-return-btn" data-id="${item.id}" style="background: linear-gradient(135deg, var(--color-emerald-600), var(--color-emerald-700)); color: #fff; border: none; padding: 0.4rem 0.95rem; border-radius: var(--radius-md); font-family: var(--font-th-head); font-size: 0.825rem; font-weight: 700; cursor: pointer; box-shadow: var(--shadow-btn-emerald);">
                ✓ บันทึกส่งคืน (FR-10)
              </button>
            ` : ''}
          </div>
        </div>
      `).join('');

      itemsContainer.querySelectorAll('.admin-inspect-btn').forEach(btn => {
        btn.addEventListener('click', () => openAdminManageModal(btn.getAttribute('data-id')));
      });

      itemsContainer.querySelectorAll('.admin-return-btn').forEach(btn => {
        btn.addEventListener('click', () => openAdminReturnModal(btn.getAttribute('data-id')));
      });
    }
  }

  if (statusFilter) statusFilter.addEventListener('change', renderAdminView);
  if (typeFilter) typeFilter.addEventListener('change', renderAdminView);
  if (searchInput) searchInput.addEventListener('input', debounce(renderAdminView, 300));

  renderAdminView();
}

function openAdminManageModal(itemId) {
  const item = Store.getItemById(itemId);
  if (!item) return;

  const modalHtml = `
    <div>
      <div style="margin-bottom:0.85rem;">
        <h4 style="font-weight:700;">${item.title} (${item.type === 'lost' ? 'ของหาย' : 'พบของ'})</h4>
        <p style="font-size:0.85rem; color:#64748b;">รหัส: ${item.id} | สถานที่: ${item.location}</p>
      </div>

      <div class="form-group">
        <label class="form-label">เปลี่ยนสถานะ</label>
        <select class="form-control" id="adminStatusSelect">
          <option value="pending" ${item.status === 'pending' ? 'selected' : ''}>รอตรวจสอบ (Pending)</option>
          <option value="coordinating" ${item.status === 'coordinating' ? 'selected' : ''}>กำลังประสานงาน (Coordinating)</option>
          <option value="ready" ${item.status === 'ready' ? 'selected' : ''}>รอรับคืน (Ready)</option>
          <option value="returned" ${item.status === 'returned' ? 'selected' : ''}>ส่งคืนแล้ว (Returned)</option>
          <option value="closed" ${item.status === 'closed' ? 'selected' : ''}>ปิดรายการ (Closed)</option>
          <option value="hidden" ${item.status === 'hidden' ? 'selected' : ''}>ซ่อนรายการ (Hidden)</option>
        </select>
      </div>
      <div class="simulation-tag">⚠️ โหมดจำลอง - ไม่มีการส่งข้อมูลจริง</div>
    </div>
  `;

  showModal({
    title: `จัดการรายการ: ${item.id}`,
    bodyHtml: modalHtml,
    okText: 'บันทึกสถานะ',
    cancelText: 'ยกเลิก',
    onOk: () => {
      const select = document.getElementById('adminStatusSelect');
      if (select) {
        const res = Store.updateItemStatus(item.id, select.value);
        showToast(res.notice, 'success');
        setupAdminPage();
      }
    }
  });
}

function openAdminReturnModal(itemId) {
  const item = Store.getItemById(itemId);
  if (!item) return;

  const today = new Date().toISOString().split('T')[0];

  const modalHtml = `
    <div>
      <div class="form-group">
        <label class="form-label">วันที่ส่งมอบสิ่งของ <span style="color:#ef4444;">*</span></label>
        <input type="date" name="returnDate" class="form-control" value="${today}" required>
      </div>
      <div class="form-group">
        <label class="form-label">ชื่อผู้รับคืน (เจ้าของ) <span style="color:#ef4444;">*</span></label>
        <input type="text" name="recipientName" class="form-control" placeholder="เช่น นายสมเกียรติ สว่างดี" required>
      </div>
      <div class="form-group">
        <label class="form-label">หลักฐานยืนยันตัวตน <span style="color:#ef4444;">*</span></label>
        <textarea name="recipientVerification" class="form-control" rows="2" placeholder="เช่น ตรวจสอบรหัสปลดล็อกหน้าจอตรงกัน" required></textarea>
      </div>
      <div class="simulation-tag">⚠️ โหมดจำลอง - ไม่มีการบันทึกลงฐานข้อมูลจริง</div>
    </div>
  `;

  showModal({
    title: `บันทึกการส่งคืน: ${item.title}`,
    bodyHtml: modalHtml,
    okText: 'ยืนยันบันทึกส่งคืน',
    cancelText: 'ยกเลิก',
    onOk: () => {
      const nameInput = document.querySelector('[name="recipientName"]');
      const proofInput = document.querySelector('[name="recipientVerification"]');
      const dateInput = document.querySelector('[name="returnDate"]');

      if (!nameInput || !nameInput.value.trim() || !proofInput || !proofInput.value.trim()) {
        alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        return false;
      }

      const res = Store.recordReturn(item.id, {
        returnDate: dateInput.value,
        recipientName: nameInput.value.trim(),
        recipientVerification: proofInput.value.trim()
      });
      showToast(res.notice, 'success');
      setupAdminPage();
    }
  });
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
