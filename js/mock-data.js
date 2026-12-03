/**
 * mock-data.js
 * ชุดข้อมูลจำลองระบบ Lost & Found System
 * ใช้รูปภาพสินค้าจริงความละเอียดสูง (High-Resolution Product Photos)
 * พร้อมระบบ SVG Fallback สำหรับกรณี Offline
 */

// หมวดหมู่สิ่งของ
const CATEGORIES = [
  'กระเป๋าสตางค์และเป้',
  'โทรศัพท์มือถือและไอที',
  'เอกสารและบัตรสำคัญ',
  'กุญแจและคีย์การ์ด',
  'อุปกรณ์การเรียน',
  'เครื่องแต่งกายและเครื่องประดับ',
  'ของใช้อื่นๆ'
];

// สถานที่ภายในสถานศึกษา
const LOCATIONS = [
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

// การกำหนดค่าสถานะ (Semantic Status Configuration)
const STATUS_CONFIG = {
  pending: {
    key: 'pending',
    label: 'รอตรวจสอบ',
    color: '#854d0e',
    bgColor: '#fef08a',
    borderColor: '#fde047',
    description: 'รายการถูกส่งเข้าระบบแล้วและกำลังรอผู้ดูแลตรวจสอบ'
  },
  coordinating: {
    key: 'coordinating',
    label: 'กำลังประสานงาน',
    color: '#166534',
    bgColor: '#bbf7d0',
    borderColor: '#86efac',
    description: 'ผู้ดูแลกำลังติดต่อผู้เกี่ยวข้องเพื่อดำเนินการ'
  },
  ready: {
    key: 'ready',
    label: 'รอรับคืน',
    color: '#6b21a8',
    bgColor: '#f3e8ff',
    borderColor: '#d8b4fe',
    description: 'พบเจ้าของหรือมีผู้ส่งคำขอรับคืนแล้ว กำลังนัดหมาย'
  },
  returned: {
    key: 'returned',
    label: 'ส่งคืนแล้ว',
    color: '#047857',
    bgColor: '#d1fae5',
    borderColor: '#6ee7b7',
    description: 'สิ่งของถูกส่งมอบให้เจ้าของเรียบร้อยแล้ว'
  },
  closed: {
    key: 'closed',
    label: 'ปิดรายการ',
    color: '#475569',
    bgColor: '#f1f5f9',
    borderColor: '#cbd5e1',
    description: 'สิ้นสุดการดำเนินงานของรายการ'
  },
  hidden: {
    key: 'hidden',
    label: 'ซ่อนรายการ',
    color: '#991b1b',
    bgColor: '#fee2e2',
    borderColor: '#fca5a5',
    description: 'รายการถูกซ่อนจากผู้ใช้งานทั่วไปโดยผู้ดูแล'
  }
};

/**
 * รูปภาพจำลองสำหรับกรณีไม่มีอินเทอร์เน็ต (High-Quality Vector Fallbacks)
 */
function createFallbackSVG(type) {
  let inner = '';
  if (type === 'wallet') {
    inner = `
      <rect width="100" height="100" rx="14" fill="#f8fafc"/>
      <rect x="14" y="22" width="72" height="56" rx="8" fill="#1c1917" stroke="#292524" stroke-width="2"/>
      <path d="M14 26 C14 24 16 22 18 22 L82 22 C84 22 86 24 86 26 L86 36 L14 36 Z" fill="#292524"/>
      <rect x="62" y="42" width="24" height="16" rx="4" fill="#1c1917" stroke="#44403c" stroke-width="1.5"/>
      <circle cx="78" cy="50" r="3" fill="#d6d3d1"/>
      <path d="M16 26 L84 26" stroke="#44403c" stroke-width="1" stroke-dasharray="2,2"/>
    `;
  } else if (type === 'phone') {
    inner = `
      <rect width="100" height="100" rx="14" fill="#f8fafc"/>
      <rect x="26" y="10" width="48" height="80" rx="10" fill="#09090b" stroke="#27272a" stroke-width="2"/>
      <rect x="30" y="14" width="40" height="72" rx="6" fill="#18181b"/>
      <rect x="42" y="14" width="16" height="4" rx="2" fill="#000000"/>
      <circle cx="50" cy="16" r="1.5" fill="#27272a"/>
      <path d="M30 20 L70 80" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.15"/>
    `;
  } else {
    inner = `
      <rect width="100" height="100" rx="14" fill="#eff6ff"/>
      <circle cx="50" cy="50" r="22" fill="#0060E6"/>
      <path d="M40 50h20M50 40v20" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    `;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// รูปภาพสินค้าจริงความละเอียดสูง (Direct High-Res Images)
const ITEM_PHOTOS = {
  // กระเป๋าสตางค์หนังสีดำ เหมือนรูปต้นแบบ
  wallet: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=400&q=80',
  // โทรศัพท์มือถือสีดำ เหมือนรูปต้นแบบ
  phone: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=400&q=80',
  // กุญแจรถมอเตอร์ไซค์
  key: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=400&q=80',
  // บัตรและเอกสาร
  idcard: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
  // กระเป๋าเป้
  backpack: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80',
  // แว่นตา
  glasses: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80'
};

// ข้อมูลจำลองเริ่มต้น (Initial Mock Items)
const INITIAL_ITEMS = [
  {
    id: 'ITEM-1001',
    type: 'found',
    title: 'กระเป๋าสตางค์',
    category: 'กระเป๋าสตางค์และเป้',
    date: '2026-11-18',
    displayDate: '18 พ.ย. 2569',
    location: 'อาคารเรียน 1',
    locationDetail: 'โต๊ะม้านั่งหินอ่อนชั้นล่าง ใกล้ห้องธุรการ',
    description: 'กระเป๋าสตางค์หนังแท้สีดำแบบพับสองตอน สภาพดี มีช่องใส่บัตรและธนบัตร (ผู้ขอรับคืนต้องระบุรายละเอียดสิ่งของภายในให้ถูกต้องเพื่อยืนยันตัวตน)',
    status: 'pending', // รอตรวจสอบ (สีเหลืองอ่อน)
    image: ITEM_PHOTOS.wallet,
    fallbackImage: createFallbackSVG('wallet'),
    storagePlace: 'ห้องประชาสัมพันธ์ อาคารเรียน 1',
    reporterName: 'กิตติศักดิ์ เจริญดี',
    reporterContact: '089-123-xxxx',
    isMyItem: false,
    views: 45,
    createdAt: '2026-11-18T09:30:00.000Z',
    claims: []
  },
  {
    id: 'ITEM-1002',
    type: 'lost',
    title: 'โทรศัพท์มือถือ',
    category: 'โทรศัพท์มือถือและไอที',
    date: '2026-11-18',
    displayDate: '18 พ.ย. 2569',
    location: 'โรงอาหาร',
    locationDetail: 'โต๊ะรับประทานอาหารแถวกลาง โซนร้านน้ำผลไม้ปั่น',
    description: 'สมาร์ตโฟนสีดำ ใส่เคสกันกระแทกสีเข้ม หน้าจอด้านล่างมีรอยสะกิดเล็กน้อย ทำหล่นไว้ช่วงพักเที่ยง',
    status: 'coordinating', // กำลังประสานงาน (สีเขียวอ่อน)
    image: ITEM_PHOTOS.phone,
    fallbackImage: createFallbackSVG('phone'),
    storagePlace: '-',
    reporterName: 'ภานุพงศ์ รักสงบ',
    reporterContact: '082-555-xxxx',
    isMyItem: true,
    views: 89,
    createdAt: '2026-11-18T12:15:00.000Z',
    claims: []
  },
  {
    id: 'ITEM-1003',
    type: 'found',
    title: 'กุญแจรถจักรยานยนต์',
    category: 'กุญแจและคีย์การ์ด',
    date: '2026-11-17',
    displayDate: '17 พ.ย. 2569',
    location: 'ลานจอดรถจักรยานยนต์',
    locationDetail: 'ตกอยู่บนพื้นใกล้เสาไฟต้นที่ 3',
    description: 'กุญแจรถจักรยานยนต์ฮอนด้า พร้อมพวงกุญแจตุ๊กตาสีฟ้า',
    status: 'pending',
    image: ITEM_PHOTOS.key,
    fallbackImage: createFallbackSVG('key'),
    storagePlace: 'ป้อม รปภ. ประตู 1',
    reporterName: 'นที (เจ้าหน้าที่ รปภ.)',
    reporterContact: 'เบอร์ภายใน 104',
    isMyItem: false,
    views: 28,
    createdAt: '2026-11-17T16:00:00.000Z',
    claims: []
  },
  {
    id: 'ITEM-1004',
    type: 'found',
    title: 'บัตรประจำตัวนักศึกษา',
    category: 'เอกสารและบัตรสำคัญ',
    date: '2026-11-16',
    displayDate: '16 พ.ย. 2569',
    location: 'ห้องสมุดกลาง ชั้น 2',
    locationDetail: 'โต๊ะอ่านหนังสือเดี่ยว โซนหนังสือนวนิยาย',
    description: 'พบบัตรประจำตัวนักศึกษา คณะวิทยาการจัดการ ในซองพลาสติกใส',
    status: 'returned',
    image: ITEM_PHOTOS.idcard,
    fallbackImage: createFallbackSVG('idcard'),
    storagePlace: 'เคาน์เตอร์บริการยืม-คืน ห้องสมุด ชั้น 1',
    reporterName: 'บรรณารักษ์เวรประจำวัน',
    reporterContact: 'library@univ.ac.th',
    isMyItem: false,
    views: 64,
    createdAt: '2026-11-16T11:00:00.000Z',
    returnDetails: {
      returnDate: '2026-11-17',
      returnDisplayDate: '17 พ.ย. 2569',
      verifiedBy: 'เจ้าหน้าที่ห้องสมุด',
      recipientName: 'นายเอกภพ สมบูรณ์ (เจ้าของบัตร)',
      recipientVerification: 'ยืนยันรหัสนักศึกษาและบัตรประชาชนตรงกัน',
      notes: 'ส่งมอบเรียบร้อย'
    },
    claims: []
  }
];

function createCategorySVG(category) {
  if (category && category.includes('กระเป๋า')) return ITEM_PHOTOS.wallet;
  if (category && category.includes('โทรศัพท์')) return ITEM_PHOTOS.phone;
  if (category && category.includes('กุญแจ')) return ITEM_PHOTOS.key;
  if (category && category.includes('บัตร')) return ITEM_PHOTOS.idcard;
  return ITEM_PHOTOS.backpack;
}
