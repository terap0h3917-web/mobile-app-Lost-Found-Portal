/**
 * store.js
 * จัดการข้อมูลจำลอง (Mock Storage Engine) ผ่าน LocalStorage ของเบราว์เซอร์
 * ข้อกำหนดสำคัญ: เป็นระบบจำลองเท่านั้น และแสดงคำเตือนเสมอว่าไม่มีการส่งข้อมูลไปยัง Backend จริง
 */

const STORAGE_KEY_ITEMS = 'lost_found_mock_items';
const STORAGE_KEY_CLAIMS = 'lost_found_mock_claims';
const STORAGE_VERSION_KEY = 'lost_found_version';
const CURRENT_VERSION = 'v3.0_mobile_ui';

const Store = {
  /**
   * ดึงรายการสิ่งของทั้งหมดจาก LocalStorage
   * หากเวอร์ชันเปลี่ยน หรือยังไม่มี จะโหลดจาก INITIAL_ITEMS ใน mock-data.js
   */
  getItems() {
    try {
      const ver = localStorage.getItem(STORAGE_VERSION_KEY);
      if (ver !== CURRENT_VERSION) {
        localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION);
        this.saveItems(INITIAL_ITEMS);
        return [...INITIAL_ITEMS];
      }

      const data = localStorage.getItem(STORAGE_KEY_ITEMS);
      if (!data) {
        this.saveItems(INITIAL_ITEMS);
        return [...INITIAL_ITEMS];
      }
      return JSON.parse(data);
    } catch (e) {
      console.warn('LocalStorage error, using INITIAL_ITEMS fallback', e);
      return [...INITIAL_ITEMS];
    }
  },

  /**
   * บันทึกรายการลง LocalStorage (โหมดจำลอง)
   */
  saveItems(items) {
    try {
      localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  },

  /**
   * ค้นหาสิ่งของด้วย ID
   */
  getItemById(id) {
    const items = this.getItems();
    return items.find(item => item.id === id) || null;
  },

  /**
   * เพิ่มรายการใหม่ (ของหาย / พบของ) ในโหมดจำลอง
   * จะไม่แสดงว่าบันทึกจริงไปยังฐานข้อมูล
   */
  addItem(itemData) {
    const items = this.getItems();
    const newId = 'ITEM-' + (1000 + items.length + 1);

    const now = new Date();
    const thaiMonths = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    const displayDate = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543}`;

    const newItem = {
      id: newId,
      type: itemData.type || 'lost',
      title: itemData.title,
      category: itemData.category,
      date: itemData.date || now.toISOString().split('T')[0],
      displayDate: displayDate,
      location: itemData.location,
      locationDetail: itemData.locationDetail || '',
      description: itemData.description,
      status: 'pending', // สถานะเริ่มต้นคือรอตรวจสอบ
      image: itemData.image || createCategorySVG(itemData.category),
      storagePlace: itemData.storagePlace || (itemData.type === 'found' ? 'กำลังส่งมอบให้เจ้าหน้าที่' : '-'),
      reporterName: itemData.reporterName || 'ผู้ใช้งานจำลอง',
      reporterContact: itemData.reporterContact || '08x-xxx-xxxx',
      isMyItem: true, // เพื่อให้แสดงในหน้า "รายการของฉัน"
      views: 1,
      createdAt: now.toISOString(),
      claims: []
    };

    items.unshift(newItem); // ใส่ไว้ด้านบนสุด
    this.saveItems(items);

    return {
      success: true,
      isMock: true,
      item: newItem,
      notice: '⚠️ ข้อมูลนี้เป็นการบันทึกจำลองบนเบราว์เซอร์ของคุณ (LocalStorage Mock Data) เท่านั้น ยังไม่ได้เชื่อมต่อกับระบบฐานข้อมูลหรือเซิร์ฟเวอร์ Backend จริง'
    };
  },

  /**
   * อัปเดตสถานะของรายการโดย Admin (โหมดจำลอง)
   */
  updateItemStatus(id, newStatus, reason = '') {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
      return { success: false, message: 'ไม่พบรายการที่ต้องการแก้ไข' };
    }

    items[index].status = newStatus;
    if (reason) {
      items[index].adminNote = reason;
    }

    this.saveItems(items);

    return {
      success: true,
      isMock: true,
      item: items[index],
      notice: `⚠️ อัปเดตสถานะเป็น "${STATUS_CONFIG[newStatus]?.label || newStatus}" ในโหมดจำลองเท่านั้น ยังไม่มีการอัปเดตลงฐานข้อมูลจริง`
    };
  },

  /**
   * บันทึกการส่งคืนสิ่งของ (FR-10 โดยผู้ดูแลระบบ)
   */
  recordReturn(id, returnData) {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === id);

    if (index === -1) {
      return { success: false, message: 'ไม่พบรายการ' };
    }

    items[index].status = 'returned';
    items[index].returnDetails = {
      returnDate: returnData.returnDate,
      returnDisplayDate: returnData.returnDisplayDate || returnData.returnDate,
      verifiedBy: returnData.verifiedBy || 'ผู้ดูแลระบบ (จำลอง)',
      recipientName: returnData.recipientName,
      recipientVerification: returnData.recipientVerification,
      notes: returnData.notes || 'ส่งมอบเสร็จสิ้น'
    };

    this.saveItems(items);

    return {
      success: true,
      isMock: true,
      item: items[index],
      notice: '⚠️ บันทึกข้อมูลการส่งคืนในระบบจำลองเรียบร้อยแล้ว (ยังไม่มีการบันทึกลง Backend ฐานข้อมูลจริง)'
    };
  },

  /**
   * ส่งคำขอรับคืนสิ่งของ (FR-05)
   */
  addClaimRequest(itemId, claimData) {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === itemId);

    if (index === -1) {
      return { success: false, message: 'ไม่พบรายการ' };
    }

    const now = new Date();
    const newClaim = {
      id: 'CLM-' + Math.floor(100 + Math.random() * 900),
      requesterName: claimData.requesterName,
      contact: claimData.contact,
      proofDetails: claimData.proofDetails,
      date: now.toLocaleString('th-TH'),
      status: 'pending'
    };

    if (!items[index].claims) {
      items[index].claims = [];
    }
    items[index].claims.push(newClaim);

    // ปรับสถานะเป็นกำลังประสานงานโดยอัตโนมัติหากอยู่ในสถานะรอตรวจสอบ
    if (items[index].status === 'pending') {
      items[index].status = 'coordinating';
    }

    this.saveItems(items);

    return {
      success: true,
      isMock: true,
      claim: newClaim,
      notice: '⚠️ ส่งคำขอติดต่อจำลองเรียบร้อยแล้ว! ในระบบจริง ข้อมูลนี้จะส่งถึงผู้ดูแลเพื่อตรวจสอบเอกสารหลักฐานต่อไป'
    };
  },

  /**
   * แนะนำรายการที่อาจตรงกัน (FR-09)
   * คำนวณจากหมวดหมู่ที่ตรงกัน หรือชื่อ/สถานที่ใกล้เคียงกัน แต่คนละประเภท (เช่น ของหาย จับคู่กับ พบของ)
   */
  getMatchingSuggestions(currentItem) {
    if (!currentItem) return [];
    const items = this.getItems().filter(it => it.status !== 'hidden');
    const oppositeType = currentItem.type === 'lost' ? 'found' : 'lost';

    return items.filter(it => {
      if (it.id === currentItem.id) return false;
      if (it.type !== oppositeType) return false;

      // ตรงหมวดหมู่เดียวกัน หรือมีคำสำคัญในชื่อเหมือนกัน หรือสถานที่ใกล้เคียง
      const sameCategory = it.category === currentItem.category;
      const sameLocation = it.location === currentItem.location;
      const titleMatch = currentItem.title.toLowerCase().split(' ').some(w => w.length > 2 && it.title.toLowerCase().includes(w));

      return sameCategory || sameLocation || titleMatch;
    }).slice(0, 3);
  },

  /**
   * กรองและค้นหารายการ
   */
  searchItems(filter = {}) {
    let items = this.getItems();

    // ซ่อนรายการที่สถานะเป็น hidden ยกเว้นดูในมุมมอง admin
    if (!filter.includeHidden) {
      items = items.filter(it => it.status !== 'hidden');
    }

    // กรองประเภท (ของหาย / พบของ)
    if (filter.type && filter.type !== 'all') {
      items = items.filter(it => it.type === filter.type);
    }

    // กรองหมวดหมู่
    if (filter.category && filter.category !== 'all') {
      items = items.filter(it => it.category === filter.category);
    }

    // กรองสถานที่
    if (filter.location && filter.location !== 'all') {
      items = items.filter(it => it.location === filter.location);
    }

    // กรองสถานะ
    if (filter.status && filter.status !== 'all') {
      items = items.filter(it => it.status === filter.status);
    }

    // กรองเฉพาะรายการของฉัน
    if (filter.onlyMyItems) {
      items = items.filter(it => it.isMyItem === true);
    }

    // ค้นหาตามคำค้นหา (keyword)
    if (filter.query && filter.query.trim() !== '') {
      const q = filter.query.toLowerCase().trim();
      items = items.filter(it =>
        it.title.toLowerCase().includes(q) ||
        it.description.toLowerCase().includes(q) ||
        it.location.toLowerCase().includes(q) ||
        (it.locationDetail && it.locationDetail.toLowerCase().includes(q)) ||
        it.category.toLowerCase().includes(q)
      );
    }

    return items;
  },

  /**
   * คำนวณสถิติภาพรวมสำหรับ Dashboard
   */
  getStats() {
    const items = this.getItems();
    return {
      total: items.length,
      lostCount: items.filter(it => it.type === 'lost').length,
      foundCount: items.filter(it => it.type === 'found').length,
      pendingCount: items.filter(it => it.status === 'pending').length,
      coordinatingCount: items.filter(it => it.status === 'coordinating').length,
      readyCount: items.filter(it => it.status === 'ready').length,
      returnedCount: items.filter(it => it.status === 'returned').length,
      closedCount: items.filter(it => it.status === 'closed').length
    };
  },

  /**
   * คืนค่าข้อมูลจำลองเริ่มต้น (Reset Mock Data)
   */
  resetToDefault() {
    localStorage.removeItem(STORAGE_KEY_ITEMS);
    this.saveItems(INITIAL_ITEMS);
    return {
      success: true,
      notice: 'คืนค่าข้อมูลจำลองเริ่มต้นเรียบร้อยแล้ว'
    };
  }
};
