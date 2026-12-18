const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const TRUST_PROXY = process.env.SAYH_TRUST_PROXY === '1';
const COOKIE_SECURE = IS_PRODUCTION || process.env.SAYH_COOKIE_SECURE === '1';
const CSRF_COOKIE_NAME = 'sayh_csrf_token';
const ALLOWED_ORIGINS = new Set(
  (process.env.SAYH_ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
);

function atomicWriteJsonSync(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

const SALONS_FILE = path.join(__dirname, 'data', 'salons.json');

function loadSalonsFromDisk() {
  try {
    if (fs.existsSync(SALONS_FILE)) {
      const raw = fs.readFileSync(SALONS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load salons from disk:', err.message);
  }
  return null;
}

function saveSalonsToDisk() {
  try {
    if (!db || !db.salons) return;
    const dir = path.dirname(SALONS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    atomicWriteJsonSync(SALONS_FILE, db.salons);
  } catch (err) {
    console.error('Could not save salons to disk:', err.message);
  }
}

const CITIES_FILE = path.join(__dirname, 'data', 'cities.json');

function loadCitiesFromDisk() {
  try {
    if (fs.existsSync(CITIES_FILE)) {
      const raw = fs.readFileSync(CITIES_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load cities from disk:', err.message);
  }
  return null;
}

function saveCitiesToDisk() {
  try {
    if (!db || !db.cities) return;
    const dir = path.dirname(CITIES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CITIES_FILE, JSON.stringify(db.cities, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save cities to disk:', err.message);
  }
}

const PACKAGES_FILE = path.join(__dirname, 'data', 'packages.json');

function loadPackagesFromDisk() {
  try {
    if (fs.existsSync(PACKAGES_FILE)) {
      const raw = fs.readFileSync(PACKAGES_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') return data;
    }
  } catch (err) {
    console.warn('Could not load packages from disk:', err.message);
  }
  return null;
}

function savePackagesToDisk() {
  try {
    const dir = path.dirname(PACKAGES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const payload = {
      ...PACKAGE_CATALOG,
      __offerLimitPolicy: typeof GLOBAL_OFFER_LIMIT_POLICY !== 'undefined' ? GLOBAL_OFFER_LIMIT_POLICY : 'active_only',
      __customFeatures: typeof CUSTOM_FEATURES_CATALOG !== 'undefined' ? CUSTOM_FEATURES_CATALOG : []
    };
    fs.writeFileSync(PACKAGES_FILE, JSON.stringify(payload, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save packages to disk:', err.message);
  }
}

const SERVICES_FILE = path.join(__dirname, 'data', 'services.json');
const EMPLOYEES_FILE = path.join(__dirname, 'data', 'employees.json');

function loadServicesFromDisk() {
  try {
    if (fs.existsSync(SERVICES_FILE)) {
      const data = JSON.parse(fs.readFileSync(SERVICES_FILE, 'utf-8'));
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load services from disk:', err.message);
  }
  return null;
}

function saveServicesToDisk() {
  try {
    if (!db || !db.services) return;
    const dir = path.dirname(SERVICES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(SERVICES_FILE, JSON.stringify(db.services, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save services to disk:', err.message);
  }
}

function loadEmployeesFromDisk() {
  try {
    if (fs.existsSync(EMPLOYEES_FILE)) {
      const data = JSON.parse(fs.readFileSync(EMPLOYEES_FILE, 'utf-8'));
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load employees from disk:', err.message);
  }
  return null;
}

function saveEmployeesToDisk() {
  try {
    if (!db || !db.employees) return;
    const dir = path.dirname(EMPLOYEES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(EMPLOYEES_FILE, JSON.stringify(db.employees, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save employees to disk:', err.message);
  }
}

const PORTFOLIO_FILE = path.join(__dirname, 'data', 'portfolio.json');

function loadPortfolioFromDisk() {
  try {
    if (fs.existsSync(PORTFOLIO_FILE)) {
      const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load portfolio from disk:', err.message);
  }
  return null;
}

function savePortfolioToDisk() {
  try {
    if (!db || !db.portfolio) return;
    const dir = path.dirname(PORTFOLIO_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(db.portfolio, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save portfolio to disk:', err.message);
  }
}

const OFFERS_FILE = path.join(__dirname, 'data', 'offers.json');
const OWNER_SUBSCRIPTIONS_FILE = path.join(__dirname, 'data', 'owner_subscriptions.json');
const PLATFORM_BANK_FILE = path.join(__dirname, 'data', 'platform_bank_settings.json');

function loadOwnerSubscriptionsFromDisk() {
  try {
    if (fs.existsSync(OWNER_SUBSCRIPTIONS_FILE)) {
      const data = JSON.parse(fs.readFileSync(OWNER_SUBSCRIPTIONS_FILE, 'utf-8'));
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load owner subscriptions from disk:', err.message);
  }
  return null;
}

function saveOwnerSubscriptionsToDisk() {
  try {
    if (!db || !Array.isArray(db.ownerSubscriptions)) return;
    const dir = path.dirname(OWNER_SUBSCRIPTIONS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(OWNER_SUBSCRIPTIONS_FILE, JSON.stringify(db.ownerSubscriptions, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save owner subscriptions to disk:', err.message);
    throw err;
  }
}

function loadPlatformBankSettingsFromDisk() {
  try {
    if (fs.existsSync(PLATFORM_BANK_FILE)) {
      const data = JSON.parse(fs.readFileSync(PLATFORM_BANK_FILE, 'utf-8'));
      if (data && typeof data === 'object') return data;
    }
  } catch (err) {
    console.warn('Could not load platform bank settings:', err.message);
  }
  return null;
}

function savePlatformBankSettingsToDisk() {
  try {
    if (!db) return;
    const dir = path.dirname(PLATFORM_BANK_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(PLATFORM_BANK_FILE, JSON.stringify(db.platformBankSettings || {}, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save platform bank settings:', err.message);
    throw err;
  }
}

function loadOffersFromDisk() {
  try {
    if (fs.existsSync(OFFERS_FILE)) {
      const raw = fs.readFileSync(OFFERS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load offers from disk:', err.message);
  }
  return null;
}

function saveOffersToDisk() {
  try {
    if (!db || !db.offers) return;
    const dir = path.dirname(OFFERS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(OFFERS_FILE, JSON.stringify(db.offers, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save offers to disk:', err.message);
  }
}

const BOOKINGS_FILE = path.join(__dirname, 'data', 'bookings.json');

function loadBookingsFromDisk() {
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') return data;
    }
  } catch (err) {
    console.warn('Could not load bookings from disk:', err.message);
  }
  return null;
}

function saveBookingsToDisk() {
  try {
    if (!db) return;
    const dir = path.dirname(BOOKINGS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const payload = {
      activeBooking: db.activeBooking || null,
      myBookingsList: db.myBookingsList || [],
      pastBookingsList: db.pastBookingsList || [],
      receptionBookings: db.receptionBookings || [],
      giftsList: db.giftsList || [],
      salonQueueCounters: db.salonQueueCounters || {},
      queueSessions: db.queueSessions || [],
      queueResetLogs: db.queueResetLogs || [],
      nextBookingCodeNumber: db.nextBookingCodeNumber || 4587
    };
    atomicWriteJsonSync(BOOKINGS_FILE, payload);
  } catch (err) {
    console.error('Could not save bookings to disk:', err.message);
  }
}

const NOTIFICATIONS_FILE = path.join(__dirname, 'data', 'notifications.json');

function loadNotificationsFromDisk() {
  try {
    if (fs.existsSync(NOTIFICATIONS_FILE)) {
      const raw = fs.readFileSync(NOTIFICATIONS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load notifications from disk:', err.message);
  }
  return null;
}

function saveNotificationsToDisk() {
  try {
    if (!db || !db.notifications) return;
    const dir = path.dirname(NOTIFICATIONS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(NOTIFICATIONS_FILE, JSON.stringify(db.notifications, null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save notifications to disk:', err.message);
  }
}

function pushNotification(notif) {
  if (!db) return null;
  if (!db.notifications) db.notifications = [];
  const now = Date.now();
  const role = notif.recipientRole || 'customer';
  const salonId = notif.recipientSalonId || null;

  // Prevent duplicate notifications: permanent idempotency for queue stages (persistentDedupe / qnotif:*), 10s window for general dedupeKey
  if (notif.dedupeKey) {
    const isPermanent = !!notif.persistentDedupe || String(notif.dedupeKey).startsWith('qnotif:');
    const dup = db.notifications.find(n => n.dedupeKey === notif.dedupeKey && (isPermanent || (now - (n.timestamp || 0)) < 10000));
    if (dup) return dup;
  } else {
    const dupText = db.notifications.find(n =>
      n.recipientRole === role &&
      (n.recipientSalonId || null) === salonId &&
      n.text === notif.text &&
      (now - (n.timestamp || 0)) < 4000
    );
    if (dupText) return dupText;
  }

  const item = {
    id: notif.id || `n_${now}_${Math.floor(Math.random() * 1000)}`,
    time: notif.time || 'الآن',
    timestamp: notif.timestamp || now,
    createdAt: new Date(notif.timestamp || now).toISOString(),
    read: false,
    deliveryStatus: notif.deliveryStatus || 'sent',
    type: notif.type || 'chime',
    recipientRole: role,
    recipientId: notif.recipientId || salonId || role,
    ...notif
  };
  db.notifications.unshift(item);
  saveNotificationsToDisk();
  broadcastEvent('notification_created', { notification: item });
  return item;
}

// Real-Time Server-Sent Events (SSE) Hub
const sseClients = new Set();

function broadcastEvent(eventType, payload) {
  const ts = Date.now();
  const safePayload = payload || {};
  const eventSalonId = safePayload.salonId || safePayload.item?.salonId || safePayload.booking?.salonId || safePayload.sub?.salonId || safePayload.offer?.salonId || safePayload.notification?.recipientSalonId || null;
  const eventCustSessId = safePayload.booking?.customerSessionId || safePayload.item?.customerSessionId || safePayload.notification?.customerSessionId || null;
  const notifRole = safePayload.notification?.recipientRole || null;

  for (const client of sseClients) {
    try {
      const authReq = client._authReq || { headers: {} };
      const adminAuth = authenticateAdminRequest(authReq);
      const opAuth = authenticateOperatorRequest(authReq);
      const custId = client._custAuth ? client._custAuth.id : null;

      let outPayload = null;
      if (adminAuth) {
        outPayload = { ...safePayload };
        if (safePayload.state) outPayload.state = buildScopedStateForRequest(authReq, client._custAuth || null);
      } else if (opAuth) {
        if (eventSalonId && opAuth.salonId !== eventSalonId) continue;
        outPayload = { ...safePayload };
        if (notifRole && notifRole !== 'operator') delete outPayload.notification;
        if (safePayload.state) outPayload.state = buildScopedStateForRequest(authReq, client._custAuth || null);
      } else {
        // Customer / public SSE: never leak admin/operator/other-customer payloads
        const isPublicEvt = eventType === 'slots_updated' || (eventType === 'offer_updated' && safePayload.offer?.isLiveNow);
        const isOwnCustEvt = !!(custId && eventCustSessId && custId === eventCustSessId);
        if (!isPublicEvt && !isOwnCustEvt) continue;
        outPayload = { type: eventType };
        if (safePayload.salonId) outPayload.salonId = safePayload.salonId;
        if (isOwnCustEvt && safePayload.booking) outPayload.booking = safePayload.booking;
        if (isOwnCustEvt && safePayload.notification && notifRole === 'customer') outPayload.notification = safePayload.notification;
        if (safePayload.state) outPayload.state = buildScopedStateForRequest(authReq, client._custAuth || null);
      }

      const data = JSON.stringify({ type: eventType, payload: outPayload, timestamp: ts });
      client.write(`event: ${eventType}\ndata: ${data}\n\n`);
    } catch (err) {
      sseClients.delete(client);
    }
  }
}

setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': ping\n\n');
    } catch (e) {
      sseClients.delete(client);
    }
  }
}, 25000);

const PORT = Number(process.env.PORT) || 3000;
const publicDir = __dirname;
const UPLOADS_PORTFOLIO_DIR = path.join(__dirname, 'uploads', 'portfolio');
const UPLOADS_UPGRADE_RECEIPTS_DIR = path.join(__dirname, 'uploads', 'upgrade_receipts');
const UPLOADS_BOOKING_RECEIPTS_DIR = path.join(__dirname, 'uploads', 'booking_receipts');
try {
  if (!fs.existsSync(UPLOADS_PORTFOLIO_DIR)) {
    fs.mkdirSync(UPLOADS_PORTFOLIO_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_UPGRADE_RECEIPTS_DIR)) {
    fs.mkdirSync(UPLOADS_UPGRADE_RECEIPTS_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_BOOKING_RECEIPTS_DIR)) {
    fs.mkdirSync(UPLOADS_BOOKING_RECEIPTS_DIR, { recursive: true });
  }
} catch (e) {
  console.warn('Could not initialize uploads directory:', e.message);
}

function validateImageMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
  }
  if (ext === '.png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
  }
  if (ext === '.webp') {
    return buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ogg': 'video/ogg'
};

function createInitialState() {
  const savedCities = loadCitiesFromDisk();
  const savedBookings = loadBookingsFromDisk();
  const savedNotifs = loadNotificationsFromDisk();
  const savedSalons = loadSalonsFromDisk();
  return {
    selectedCity: 'الخرج',
    isTestingMode: !IS_PRODUCTION,
    activeOperatorSalonId: 'taj_al_aroos',
    cities: savedCities || [
      { name: 'الخرج', status: 'active', label: 'مفعلة ونشطة حالياً 🌸', salonsCount: 4 },
      { name: 'الرياض', status: 'inactive', label: 'مجهزة للتوسع المستقبلي 🚀', salonsCount: 0 },
      { name: 'جدة', status: 'inactive', label: 'مجهزة للتوسع المستقبلي 🚀', salonsCount: 0 },
      { name: 'الدمام', status: 'inactive', label: 'مجهزة للتوسع المستقبلي 🚀', salonsCount: 0 }
    ],
    salonQueueCounters: (savedBookings && savedBookings.salonQueueCounters) ? savedBookings.salonQueueCounters : {},
    queueSessions: (savedBookings && Array.isArray(savedBookings.queueSessions)) ? savedBookings.queueSessions : [],
    queueResetLogs: (savedBookings && Array.isArray(savedBookings.queueResetLogs)) ? savedBookings.queueResetLogs : [],
    nextBookingCodeNumber: (savedBookings && savedBookings.nextBookingCodeNumber) ? savedBookings.nextBookingCodeNumber : 4587,
    salons: savedSalons || [
      {
        id: 'taj_al_aroos',
        name: 'تاج العروس',
        type: 'صالون نسائي',
        city: 'الخرج',
        district: 'حي الخزامى',
        plan: 'pro',
        badge: '👑',
        hasEmbeddedBadge: true,
        image: 'assets/extracted/salon_taj_al_aroos.jpg',
        gallery: 'assets/extracted/salon_gallery_main.jpg',
        rating: 4.9,
        hours: '1:00 م - 10:00 م',
        phone: '0551100221',
        lat: 24.1485,
        lng: 47.3090,
        mapUrl: 'https://maps.google.com/?q=24.1485,47.3090',
        isOpen: true,
        giftsEnabled: true,
        bio: 'مشغل وسبا تاج العروس النسائي — خدمات تجميل، تصفيف شعر، بديكير ومنكير وعناية متكاملة.'
      },
      {
        id: 'qasr_zumurrud',
        name: 'قصر الزمرد',
        type: 'صالون نسائي',
        city: 'الخرج',
        district: 'حي الأندلس',
        plan: 'vip',
        badge: '💎',
        hasEmbeddedBadge: true,
        image: 'assets/extracted/salon_qasr_zumurrud.jpg',
        gallery: 'assets/extracted/salon_qasr_zumurrud.jpg',
        rating: 4.8,
        hours: '2:00 م - 10:30 م',
        phone: '0552200334',
        lat: 24.1520,
        lng: 47.3150,
        mapUrl: 'https://maps.google.com/?q=24.1520,47.3150',
        isOpen: true,
        giftsEnabled: true,
        bio: 'قصر الزمرد للتجميل والعناية بالبشرة والشعر — أحدث تجهيزات السبا والاسترخاء.'
      },
      {
        id: 'jamilati',
        name: 'جميلتي',
        type: 'صالون نسائي',
        city: 'الخرج',
        district: 'حي السلام',
        plan: 'plus',
        badge: '⭐',
        hasEmbeddedBadge: true,
        image: 'assets/extracted/salon_jamilati.jpg',
        gallery: 'assets/extracted/salon_jamilati.jpg',
        rating: 4.7,
        hours: '3:00 م - 9:30 م',
        phone: '0553300445',
        lat: 24.1580,
        lng: 47.3220,
        mapUrl: 'https://maps.google.com/?q=24.1580,47.3220',
        isOpen: true,
        giftsEnabled: true,
        bio: 'مشغل جميلتي النسائي — باقات يومية وعناية بالأظافر والشعر بأيدي أخصائيات.'
      },
      {
        id: 'mirat_sharq',
        name: 'مرآة الشرق',
        type: 'صالون نسائي',
        city: 'الخرج',
        district: 'حي اليرموك',
        plan: 'vip',
        badge: '🎁',
        hasEmbeddedBadge: true,
        image: 'assets/extracted/salon_mirat_sharq.jpg',
        gallery: 'assets/extracted/salon_mirat_sharq.jpg',
        rating: 4.9,
        hours: '1:00 م - 11:00 م',
        phone: '0554400556',
        lat: 24.1440,
        lng: 47.3020,
        mapUrl: 'https://maps.google.com/?q=24.1440,47.3020',
        isOpen: true,
        giftsEnabled: true,
        bio: 'مرآة الشرق للجمال — عروض باقات الهدايا الملكية والمكياج الاحترافي.'
      }
    ],
    favorites: ['taj_al_aroos', 'mirat_sharq'],
    services: loadServicesFromDisk() || [
      { id: 'srv_1', name: 'قص الشعر', price: 150, duration: 40, image: 'assets/extracted/service_haircut.jpg', checked: true, queueTurn: 12, waitingAhead: 3 },
      { id: 'srv_2', name: 'صبغ الشعر', price: 350, duration: 90, image: 'assets/extracted/service_dye.jpg', checked: false, queueTurn: 5, waitingAhead: 2 },
      { id: 'srv_3', name: 'منكير', price: 80, duration: 30, image: 'assets/extracted/service_manicure.jpg', checked: true, queueTurn: 6, waitingAhead: 1 },
      { id: 'srv_4', name: 'بديكير', price: 100, duration: 35, image: 'assets/extracted/service_pedicure.jpg', checked: false, queueTurn: 8, waitingAhead: 2 },
      { id: 'srv_5', name: 'سبا', price: 300, duration: 60, image: 'assets/extracted/service_spa.jpg', checked: false, queueTurn: 4, waitingAhead: 1 }
    ],
    employees: loadEmployeesFromDisk() || [
      { id: 'emp_1', name: 'سارة', role: 'أخصائية تجميل', fee: 20, available: true, shift: '1:00 م - 10:00 م' },
      { id: 'emp_2', name: 'نادية', role: 'خبيرة شعر', fee: 20, available: true, shift: '2:00 م - 10:00 م' },
      { id: 'emp_3', name: 'ريم', role: 'خبيرة مكياج', fee: 30, available: true, shift: '3:00 م - 11:00 م' }
    ],
    activeBooking: savedBookings ? (savedBookings.activeBooking || null) : null,
    myBookingsList: (savedBookings && Array.isArray(savedBookings.myBookingsList)) ? savedBookings.myBookingsList : [],
    pastBookingsList: (savedBookings && Array.isArray(savedBookings.pastBookingsList)) ? savedBookings.pastBookingsList : [],
    giftsList: (savedBookings && Array.isArray(savedBookings.giftsList)) ? savedBookings.giftsList : [],
    receptionBookings: (savedBookings && Array.isArray(savedBookings.receptionBookings)) ? savedBookings.receptionBookings : [],
    ownerSubscriptions: loadOwnerSubscriptionsFromDisk() || [
      { id: 1087, salonName: 'مشغل جميلتي', avatar: 'assets/extracted/salon_jamilati.jpg', plan: 'Plus', planLabel: 'Plus ✦', duration: 'شهري', amount: 149, date: '13 نوفمبر 2026 - 02:40 م', transferNote: 'أبلغ المشغل عن التحويل', status: 'pending', statusLabel: 'بانتظار المراجعة' },
      { id: 1086, salonName: 'مرآة الشرق', avatar: 'assets/extracted/salon_mirat_sharq.jpg', plan: 'VIP', planLabel: 'VIP 💎', duration: 'شهري', amount: 249, date: '13 نوفمبر 2026 - 11:55 ص', transferNote: 'أبلغ المشغل عن التحويل', status: 'pending', statusLabel: 'بانتظار المراجعة' },
      { id: 1085, salonName: 'قصر الزمرد', avatar: 'assets/extracted/salon_qasr_zumurrud.jpg', plan: 'PRO', planLabel: 'PRO 👑', duration: 'شهري', amount: 349, date: '12 نوفمبر 2026 - 09:32 م', transferNote: 'تحويل مؤكد', status: 'active', statusLabel: 'تم التفعيل' },
      { id: 1084, salonName: 'لمسة المخمل', avatar: 'assets/extracted/salon_gallery_main.jpg', plan: 'Plus', planLabel: 'Plus ✦', duration: 'شهري', amount: 149, date: '12 نوفمبر 2026 - 04:18 م', transferNote: 'أبلغ المشغل عن التحويل', status: 'pending', statusLabel: 'بانتظار المراجعة' },
      { id: 1083, salonName: 'تاج العروس', avatar: 'assets/extracted/salon_taj_al_aroos.jpg', plan: 'VIP', planLabel: 'VIP 💎', duration: 'شهري', amount: 249, date: '11 نوفمبر 2026 - 10:27 ص', transferNote: 'تحويل مؤكد', status: 'active', statusLabel: 'تم التفعيل' }
    ],
    platformBankSettings: loadPlatformBankSettingsFromDisk() || {
      bankName: '',
      accountHolder: '',
      iban: '',
      accountNumber: '',
      instructions: ''
    },
    ownerKpis: { totalSalons: 56, expired: 6, pending: 7, active: 42 },
    partnerRequests: [],
    notifications: Array.isArray(savedNotifs) ? savedNotifs : [],
    offers: loadOffersFromDisk() || [],
    soundSettings: {
      bookingChimeEnabled: true,
      offersAlertEnabled: true,
      weeklyOfferCount: 1,
      maxWeeklyOffers: 2
    },
    portfolio: loadPortfolioFromDisk() || [
      {
        id: 'pf_1',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        type: 'image',
        title: 'تصفيف وتسريحة شعر عروس كلاسيكية فاخرة',
        url: 'assets/extracted/salon_gallery_main.jpg',
        thumbnail: 'assets/extracted/salon_gallery_main.jpg',
        status: 'approved',
        rejectionReason: '',
        createdAt: '2026-11-20T10:00:00Z',
        reviewedAt: '2026-11-20T10:30:00Z',
        reviewedBy: 'أستاذ عبدالله (مالك التطبيق)'
      },
      {
        id: 'pf_2',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        type: 'image',
        title: 'جلسة منكير وبديكير سبا متكاملة',
        url: 'assets/extracted/salon_taj_al_aroos.jpg',
        thumbnail: 'assets/extracted/salon_taj_al_aroos.jpg',
        status: 'approved',
        rejectionReason: '',
        createdAt: '2026-11-21T11:00:00Z',
        reviewedAt: '2026-11-21T11:30:00Z',
        reviewedBy: 'أستاذ عبدالله (مالك التطبيق)'
      },
      {
        id: 'pf_3',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        type: 'video',
        title: 'جولة تعريفية داخل صالون وسبا تاج العروس',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'assets/extracted/salon_taj_al_aroos.jpg',
        videoPlatform: 'youtube',
        status: 'approved',
        rejectionReason: '',
        createdAt: '2026-11-22T14:00:00Z',
        reviewedAt: '2026-11-22T14:30:00Z',
        reviewedBy: 'أستاذ عبدالله (مالك التطبيق)'
      },
      {
        id: 'pf_4',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        type: 'image',
        title: 'مكياج سهرة فاخر بالدرجات المخملية',
        url: 'assets/extracted/service_card_spa.jpg',
        thumbnail: 'assets/extracted/service_card_spa.jpg',
        status: 'pending',
        rejectionReason: '',
        createdAt: '2026-11-28T09:30:00Z'
      },
      {
        id: 'pf_5',
        salonId: 'qasr_zumurrud',
        salonName: 'قصر الزمرد',
        type: 'image',
        title: 'صبغة وتفتيح شعر احترافي مع معالج فيتامين',
        url: 'assets/extracted/salon_qasr_zumurrud.jpg',
        thumbnail: 'assets/extracted/salon_qasr_zumurrud.jpg',
        status: 'pending',
        rejectionReason: '',
        createdAt: '2026-11-28T10:15:00Z'
      },
      {
        id: 'pf_6',
        salonId: 'jamilati',
        salonName: 'جميلتي',
        type: 'image',
        title: 'تصميم أظافر جل ارت عصري',
        url: 'assets/extracted/service_card_manicure.jpg',
        thumbnail: 'assets/extracted/service_card_manicure.jpg',
        status: 'rejected',
        rejectionReason: 'جودة الصورة غير واضحة بما يكفي لمعايير النشر في التطبيق',
        createdAt: '2026-11-27T16:00:00Z',
        reviewedAt: '2026-11-27T17:00:00Z',
        reviewedBy: 'أستاذ عبدالله (مالك التطبيق)'
      }
    ],
    cooldownUntil: null,
    giftsPaused: false,
    salonOpen: true,
    nextIdCounter: 1088,
    nextBookingNum: 19
  };
}

const PACKAGE_CATALOG = {
  free: {
    key: 'free',
    code: 'FREE',
    name: 'مجانية',
    label: 'مجانية',
    slogan: 'البداية الأساسية',
    description: 'باقة البداية الأساسية لتنظيم الحجوزات والأدوار والظهور في نتائج البحث.',
    price: 0,
    currency: 'ريال',
    durationDays: null,
    isActive: true,
    sortOrder: 1,
    color: '#64748B',
    badge: '',
    maxMonthlyBookings: 10,
    maxOffers: 0,
    maxPortfolioImages: 3,
    maxServices: null,
    maxEmployees: null,
    maxFeaturedOffers: 0,
    features: ['10 حجوزات شهرياً', 'بدون عروض ترويجية', '3 صور في معرض الأعمال']
  },
  plus: {
    key: 'plus',
    code: 'PLUS',
    name: 'Plus ✦',
    label: 'Plus ✦',
    slogan: 'وسّعي حضور مشغلك',
    description: 'باقة زيادة الحجوزات والظهور في القائمة العامة وشريط العروض مع شارة التميز.',
    price: 149,
    currency: 'ريال',
    durationDays: 30,
    isActive: true,
    sortOrder: 2,
    color: '#D81B60',
    badge: '✦',
    maxMonthlyBookings: null,
    maxOffers: 2,
    maxPortfolioImages: 6,
    maxServices: null,
    maxEmployees: null,
    maxFeaturedOffers: 0,
    features: ['حجوزات غير محدودة شهرياً', 'إضافة حتى 2 عروض', '6 صور في معرض الأعمال']
  },
  vip: {
    key: 'vip',
    code: 'VIP',
    name: 'VIP 💎',
    label: 'VIP 💎',
    slogan: 'اكتشفي قوة مشغلك',
    description: 'باقة نمو المشغل مع جدولة العروض والتقارير الإحصائية الشهرية الشاملة.',
    price: 249,
    currency: 'ريال',
    durationDays: 30,
    isActive: true,
    sortOrder: 3,
    color: '#72082B',
    badge: '💎',
    popularBadge: 'الخيار المميز',
    maxMonthlyBookings: null,
    maxOffers: 4,
    maxPortfolioImages: 12,
    maxServices: null,
    maxEmployees: null,
    maxFeaturedOffers: 0,
    features: ['حجوزات غير محدودة شهرياً', 'إضافة حتى 4 عروض', '12 صورة في معرض الأعمال']
  },
  pro: {
    key: 'pro',
    code: 'PRO',
    name: 'PRO 👑',
    label: 'PRO 👑',
    slogan: 'ارتقي بقراراتك',
    description: 'باقة الإدارة والاحتراف الكاملة مع التقارير المتقدمة وفرص سيح الحصرية.',
    price: 349,
    currency: 'ريال',
    durationDays: 30,
    isActive: true,
    sortOrder: 4,
    color: '#FF6400',
    badge: '👑',
    maxMonthlyBookings: null,
    maxOffers: 6,
    maxPortfolioImages: 20,
    maxServices: null,
    maxEmployees: null,
    maxFeaturedOffers: 1,
    features: ['حجوزات غير محدودة شهرياً', 'إضافة حتى 6 عروض', '20 صورة في معرض الأعمال']
  }
};

const PLAN_HIERARCHY = ['free', 'plus', 'vip', 'pro'];

const FEATURE_DEFINITIONS = [
  { key: 'monthly_bookings_10', label: 'استقبال 10 حجوزات شهرياً', minPlan: 'free', category: 'bookings' },
  { key: 'portfolio_images', label: 'إضافة صور في معرض الأعمال', minPlan: 'free', category: 'portfolio' },
  { key: 'search_only_visibility', label: 'الظهور في نتائج البحث', minPlan: 'free', category: 'visibility' },
  { key: 'queue_and_booking_management', label: 'تنظيم وإدارة الحجوزات والأدوار', minPlan: 'free', category: 'bookings' },

  { key: 'unlimited_bookings', label: 'حجوزات غير محدودة شهرياً', minPlan: 'plus', category: 'bookings' },
  { key: 'public_directory_visibility', label: 'الظهور في القائمة العامة للمشاغل', minPlan: 'plus', category: 'visibility' },
  { key: 'offers_bar_visibility', label: 'الظهور في شريط العروض', minPlan: 'plus', category: 'visibility' },
  { key: 'star_badge', label: 'شارة تميز (نجمة)', minPlan: 'plus', category: 'visibility' },
  { key: 'create_offers', label: 'إضافة العروض التسويقية', minPlan: 'plus', category: 'offers' },
  { key: 'publish_offer_now', label: 'نشر العروض فوراً', minPlan: 'plus', category: 'offers' },
  { key: 'offer_expiry_date', label: 'تحديد تاريخ انتهاء العرض', minPlan: 'plus', category: 'offers' },
  { key: 'offer_pause_reactivate', label: 'إيقاف العرض مؤقتاً وإعادة تفعيله', minPlan: 'plus', category: 'offers' },
  { key: 'offer_cancel_permanent', label: 'إلغاء العرض نهائياً', minPlan: 'plus', category: 'offers' },

  { key: 'offer_schedule', label: 'جدولة العروض مسبقاً', minPlan: 'vip', category: 'offers' },
  { key: 'offer_days_hours', label: 'تحديد أيام وساعات العروض', minPlan: 'vip', category: 'offers' },
  { key: 'offer_edit', label: 'تعديل العروض', minPlan: 'vip', category: 'offers' },
  { key: 'monthly_reports', label: 'تقرير إحصائي شهري شامل', minPlan: 'vip', category: 'reports' },
  { key: 'top_least_services', label: 'معرفة الخدمات الأكثر والأقل طلباً', minPlan: 'vip', category: 'reports' },
  { key: 'offer_bookings_revenue', label: 'عدد حجوزات العروض وقيمة خدمات العروض المكتملة', minPlan: 'vip', category: 'reports' },

  { key: 'offer_weekly_recurring', label: 'جدولة العروض بالتكرار الأسبوعي', minPlan: 'pro', category: 'offers' },
  { key: 'offer_featured_single', label: 'اختيار عرض مميز واحد', minPlan: 'pro', category: 'offers' },
  { key: 'mid_end_month_reports', label: 'تقارير متقدمة (منتصف ونهاية الشهر)', minPlan: 'pro', category: 'reports' },
  { key: 'month_comparison', label: 'مقارنة الأداء بين الشهور', minPlan: 'pro', category: 'reports' },
  { key: 'employee_performance_stats', label: 'إحصائيات أداء الموظفات وترتيبهن', minPlan: 'pro', category: 'reports' },
  { key: 'peak_offpeak_hours', label: 'معرفة أيام وساعات الذروة والانخفاض', minPlan: 'pro', category: 'reports' },
  { key: 'offer_success_comparison', label: 'قياس نجاح العروض ومقارنتها وتحديد الأنجح', minPlan: 'pro', category: 'reports' },
  { key: 'sayh_opportunities', label: 'ميزة فرص سيح الحصرية', minPlan: 'pro', category: 'reports' }
];

const CUSTOM_FEATURES_CATALOG = [];
let GLOBAL_OFFER_LIMIT_POLICY = 'active_only'; // 'active_only' | 'total_created'

const AUDIT_LOG_FILE = path.join(__dirname, 'data', 'audit_log.json');
function loadAuditLogFromDisk() {
  try {
    if (fs.existsSync(AUDIT_LOG_FILE)) {
      const data = JSON.parse(fs.readFileSync(AUDIT_LOG_FILE, 'utf-8'));
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.warn('Could not load audit log from disk:', err.message);
  }
  return [];
}
function saveAuditLogToDisk() {
  try {
    if (!db || !db.adminAuditLog) return;
    const dir = path.dirname(AUDIT_LOG_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(AUDIT_LOG_FILE, JSON.stringify(db.adminAuditLog.slice(0, 200), null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not save audit log to disk:', err.message);
  }
}
function recordAdminAudit(action, targetType, targetId, before, after, note = '') {
  if (!db) return null;
  if (!db.adminAuditLog) db.adminAuditLog = [];
  const entry = {
    id: `audit_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actor: 'app_owner',
    action,
    targetType,
    targetId,
    before,
    after,
    note
  };
  db.adminAuditLog.unshift(entry);
  saveAuditLogToDisk();
  return entry;
}

// Per-salon mutex to prevent concurrent requests from bypassing package limits
const salonLocks = new Map();
const processedQueueResetKeys = new Map();
function withSalonLock(salonId, taskFn) {
  const key = salonId || '__global__';
  const prev = salonLocks.get(key) || Promise.resolve();
  let release;
  const next = new Promise(res => { release = res; });
  const chained = prev.then(() => next);
  salonLocks.set(key, chained);
  return prev.then(async () => {
    try {
      return await taskFn();
    } finally {
      release();
      if (salonLocks.get(key) === chained) salonLocks.delete(key);
    }
  });
}

// Merge persisted Admin package settings & limits
(function hydratePackagesFromDisk() {
  const saved = loadPackagesFromDisk();
  if (!saved) return;
  if (saved.__offerLimitPolicy === 'total_created' || saved.__offerLimitPolicy === 'active_only') {
    GLOBAL_OFFER_LIMIT_POLICY = saved.__offerLimitPolicy;
  }
  if (Array.isArray(saved.__customFeatures)) {
    saved.__customFeatures.forEach(cf => {
      if (cf && cf.key && !FEATURE_DEFINITIONS.some(f => f.key === cf.key)) {
        CUSTOM_FEATURES_CATALOG.push(cf);
      }
    });
  }
  Object.keys(PACKAGE_CATALOG).forEach(k => {
    if (saved[k] && typeof saved[k] === 'object') {
      const s = saved[k];
      if (s.name) { PACKAGE_CATALOG[k].name = s.name; PACKAGE_CATALOG[k].label = s.label || s.name; }
      if (s.slogan !== undefined) PACKAGE_CATALOG[k].slogan = s.slogan;
      if (s.description !== undefined) PACKAGE_CATALOG[k].description = s.description;
      if (s.currency) PACKAGE_CATALOG[k].currency = s.currency;
      if (s.durationDays !== undefined) PACKAGE_CATALOG[k].durationDays = s.durationDays;
      if (s.isActive !== undefined) PACKAGE_CATALOG[k].isActive = !!s.isActive;
      if (s.sortOrder !== undefined && Number.isFinite(Number(s.sortOrder))) PACKAGE_CATALOG[k].sortOrder = Number(s.sortOrder);
      if (Array.isArray(s.features)) PACKAGE_CATALOG[k].features = s.features;
      if (s.price !== undefined && Number.isFinite(Number(s.price))) PACKAGE_CATALOG[k].price = Number(s.price);
      if (s.maxMonthlyBookings !== undefined) PACKAGE_CATALOG[k].maxMonthlyBookings = s.maxMonthlyBookings;
      if (s.maxOffers !== undefined) PACKAGE_CATALOG[k].maxOffers = s.maxOffers;
      if (s.maxPortfolioImages !== undefined) PACKAGE_CATALOG[k].maxPortfolioImages = s.maxPortfolioImages;
      if (s.maxServices !== undefined) PACKAGE_CATALOG[k].maxServices = s.maxServices;
      if (s.maxEmployees !== undefined) PACKAGE_CATALOG[k].maxEmployees = s.maxEmployees;
      if (s.maxFeaturedOffers !== undefined) PACKAGE_CATALOG[k].maxFeaturedOffers = s.maxFeaturedOffers;
      if (s.featureOverrides && typeof s.featureOverrides === 'object') {
        PACKAGE_CATALOG[k].featureOverrides = { ...s.featureOverrides };
      }
    }
  });
})();

function normalizePlanKey(plan) {
  const raw = String(plan || '').trim().toLowerCase();
  if (!raw || raw.includes('free') || raw.includes('مجان')) return 'free';
  if (raw.includes('pro')) return 'pro';
  if (raw.includes('vip')) return 'vip';
  if (raw.includes('plus')) return 'plus';
  return 'free';
}

function getAllFeatureDefinitions() {
  return [...FEATURE_DEFINITIONS, ...CUSTOM_FEATURES_CATALOG];
}

function getEffectivePlanFeatures(planKey) {
  const normalized = normalizePlanKey(planKey);
  const rank = PLAN_HIERARCHY.indexOf(normalized);
  const pkg = PACKAGE_CATALOG[normalized] || PACKAGE_CATALOG.free;
  const overrides = pkg.featureOverrides || {};
  const result = {};
  getAllFeatureDefinitions().forEach(def => {
    const minRank = PLAN_HIERARCHY.indexOf(normalizePlanKey(def.minPlan));
    let enabled = rank >= minRank;
    if (overrides[def.key] !== undefined) enabled = !!overrides[def.key];
    result[def.key] = enabled;
  });
  return result;
}

function hasPlanFeature(planKey, featureKey) {
  const map = getEffectivePlanFeatures(planKey);
  return !!map[featureKey];
}

function getRequiredPackageForFeature(featureKey) {
  const def = getAllFeatureDefinitions().find(f => f.key === featureKey);
  if (!def) return 'PRO';
  const pkg = PACKAGE_CATALOG[normalizePlanKey(def.minPlan)];
  return pkg ? pkg.code : 'PRO';
}

const DEFAULT_TIMEZONE = 'Asia/Riyadh';

function getSalonTimezone(salon) {
  return (salon && salon.timezone) || DEFAULT_TIMEZONE;
}

function parseSalonDateTime(raw, timeZone = DEFAULT_TIMEZONE) {
  if (!raw) return null;
  const str = String(raw).trim();
  if (!str) return null;
  // If string already includes explicit timezone (Z or +/-HH:MM), parse directly
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(str)) {
    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
  }
  // Offset-less datetime (e.g. "2026-12-10T22:15"): interpret in salon's IANA timezone (default Asia/Riyadh)
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) {
    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
  }
  const [, yy, mm, dd, hh, mi, ss = '00'] = m;
  const approxUtc = new Date(Date.UTC(Number(yy), Number(mm) - 1, Number(dd), Number(hh), Number(mi), Number(ss)));
  const tzPart = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset'
  }).formatToParts(approxUtc).find(p => p.type === 'timeZoneName')?.value || 'GMT+3';
  const offMatch = tzPart.match(/GMT([+-]\d{1,2})(?::?(\d{2}))?/i);
  const sign = offMatch && offMatch[1].startsWith('-') ? -1 : 1;
  const offHours = offMatch ? Math.abs(parseInt(offMatch[1], 10)) : 3;
  const offMins = offMatch && offMatch[2] ? parseInt(offMatch[2], 10) : 0;
  const totalOffsetMs = sign * (offHours * 60 + offMins) * 60000;
  return new Date(approxUtc.getTime() - totalOffsetMs);
}

function parseCairoDateTime(raw, timeZone = DEFAULT_TIMEZONE) {
  return parseSalonDateTime(raw, timeZone);
}

function getCurrentZonedMonth(timeZone = DEFAULT_TIMEZONE) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit' }).format(new Date());
}

function getCurrentCairoMonth(timeZone = DEFAULT_TIMEZONE) {
  return getCurrentZonedMonth(timeZone);
}

function getZonedDayAndTime(dateObj = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(dateObj);
  const map = {};
  parts.forEach(p => { map[p.type] = p.value; });
  const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const dayIndex = dayMap[map.weekday] !== undefined ? dayMap[map.weekday] : dateObj.getDay();
  const rawHr = map.hour === '24' ? '00' : (map.hour || '00');
  const hhmm = `${String(rawHr).padStart(2, '0')}:${String(map.minute || '00').padStart(2, '0')}`;
  return { dayIndex, hhmm };
}

function getCairoDayAndTime(dateObj = new Date(), timeZone = DEFAULT_TIMEZONE) {
  return getZonedDayAndTime(dateObj, timeZone);
}

function getZonedNowInfo(timeZone = DEFAULT_TIMEZONE, dateObj = new Date()) {
  const isoDate = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(dateObj);
  const { dayIndex, hhmm } = getZonedDayAndTime(dateObj, timeZone);
  const [year, month, day] = isoDate.split('-').map(Number);
  const [hour, minute] = hhmm.split(':').map(Number);
  return { isoDate, dayIndex, hhmm, year, month, day, hour, minute, timezone: timeZone };
}

function getCairoNowInfo(dateObj = new Date(), timeZone = DEFAULT_TIMEZONE) {
  return getZonedNowInfo(timeZone, dateObj);
}

function getOfferStatus(offer, now = new Date()) {
  if (!offer) return 'deleted';
  if (offer.status === 'deleted') return 'deleted';
  if (offer.status === 'cancelled_permanently') return 'cancelled_permanently';
  if (offer.status === 'rejected' || offer.approvalStatus === 'rejected') return 'rejected';
  if (offer.status === 'paused' || (offer.active === false && !offer.status)) return 'paused';
  const expDate = offer.expiresAt ? parseCairoDateTime(offer.expiresAt) : null;
  if (expDate && expDate.getTime() <= now.getTime()) return 'expired';
  const startDate = offer.startAt ? parseCairoDateTime(offer.startAt) : null;
  if (startDate && startDate.getTime() > now.getTime()) return 'scheduled';
  return 'active';
}

function isOfferLiveNow(offer, now = new Date()) {
  if (!offer) return false;
  if (offer.approvalStatus === 'pending' || offer.approvalStatus === 'rejected') return false;
  const st = getOfferStatus(offer, now);
  if (st !== 'active') return false;
  const salon = db && Array.isArray(db.salons) ? db.salons.find(s => s.id === offer.salonId) : null;
  if (!salon || salon.isTemporarilyClosed || salon.isOpen === false) return false;
  const salonUsage = db && db.salonSubscriptionsUsage ? db.salonSubscriptionsUsage[offer.salonId] : null;
  if (salonUsage && (salonUsage.isExpired || !salonUsage.effectiveFeatures?.offers_bar_visibility)) return false;

  const { dayIndex, hhmm } = getZonedDayAndTime(now, getSalonTimezone(salon));
  const days = (offer.weeklyRecurring && Array.isArray(offer.recurringDays) && offer.recurringDays.length)
    ? offer.recurringDays
    : (Array.isArray(offer.allowedDays) ? offer.allowedDays : []);
  if (days.length > 0 && !days.includes(dayIndex)) return false;
  if (offer.startHour && offer.endHour) {
    if (offer.startHour < offer.endHour) {
      if (hhmm < offer.startHour || hhmm > offer.endHour) return false;
    } else if (offer.startHour > offer.endHour) {
      // Overnight time window (e.g., 23:54 -> 15:52 next day)
      if (hhmm < offer.startHour && hhmm > offer.endHour) return false;
    }
  } else {
    if (offer.startHour && hhmm < offer.startHour) return false;
    if (offer.endHour && hhmm > offer.endHour) return false;
  }
  return true;
}

function getActiveQueueSession(salonId) {
  if (!db) return null;
  if (!Array.isArray(db.queueSessions)) db.queueSessions = [];
  let session = db.queueSessions.find(s => s.salonId === salonId && s.status === 'active');
  if (!session) {
    session = {
      id: `qs_${salonId}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      salonId,
      startNumber: 1,
      lastIssuedNumber: 0,
      startedAt: new Date().toISOString(),
      closedAt: null,
      status: 'active'
    };
    db.queueSessions.unshift(session);
  }
  return session;
}

function issueNextTurnForSalon(salonId, isoDate = null) {
  const session = getActiveQueueSession(salonId);
  const startNum = Number.isInteger(session.startNumber) && session.startNumber >= 1 ? session.startNumber : 1;
  const dateKey = isoDate || getCairoNowInfo().isoDate;
  if (!session.lastIssuedByDate) session.lastIssuedByDate = {};
  const prevForDate = Number(session.lastIssuedByDate[dateKey] || 0);
  const nextTurn = (prevForDate >= startNum) ? (prevForDate + 1) : startNum;
  session.lastIssuedByDate[dateKey] = nextTurn;
  if (dateKey === getCairoNowInfo().isoDate) {
    session.lastIssuedNumber = Math.max(Number(session.lastIssuedNumber || 0), nextTurn);
    if (!db.salonQueueCounters) db.salonQueueCounters = {};
    db.salonQueueCounters[salonId] = session.lastIssuedNumber;
  }
  return { turnNumber: nextTurn, session, dateKey };
}

function ensureSalonSubscription(salon) {
  if (!salon) return null;
  const planKey = normalizePlanKey(salon.subscription?.plan || salon.plan || 'free');
  const pkg = PACKAGE_CATALOG[planKey] || PACKAGE_CATALOG.free;
  const now = new Date();
  const defaultStart = salon.subscription?.startDate || now.toISOString();
  const defaultEnd = salon.subscription?.endDate !== undefined
    ? salon.subscription.endDate
    : (planKey === 'free' ? null : new Date(now.getTime() + 30 * 86400000).toISOString());
  const rawStatus = salon.subscription?.status || 'active';
  salon.plan = planKey;
  salon.badge = pkg.badge;
  const existingSnap = salon.subscription?.snapshotOverrides;
  salon.subscription = {
    accountType: 'workshop',
    plan: planKey,
    status: rawStatus,
    startDate: defaultStart,
    endDate: defaultEnd,
    updatedAt: salon.subscription?.updatedAt || defaultStart
  };
  if (existingSnap) {
    salon.subscription.snapshotOverrides = existingSnap;
  }
  return salon.subscription;
}

function getSalonSubscriptionUsage(salonId) {
  const salon = (db.salons || []).find(s => s.id === salonId);
  if (!salon) return null;
  const sub = ensureSalonSubscription(salon);
  const planKey = normalizePlanKey(sub.plan);
  const pkg = PACKAGE_CATALOG[planKey] || PACKAGE_CATALOG.free;

  const isDateExpired = !!(sub.endDate && new Date(sub.endDate).getTime() < Date.now());
  const isInactiveStatus = sub.status !== 'active';
  const isExpired = isInactiveStatus || isDateExpired;
  const effectiveStatus = isExpired ? (sub.status === 'expired' || isDateExpired ? 'expired' : sub.status) : 'active';
  const snap = (!isExpired && sub.snapshotOverrides && typeof sub.snapshotOverrides === 'object') ? sub.snapshotOverrides : null;
  const effectiveFeatures = isExpired ? getEffectivePlanFeatures('free') : getEffectivePlanFeatures(planKey);
  if (snap && snap.effectiveFeatures) {
    Object.assign(effectiveFeatures, snap.effectiveFeatures);
  }
  if (isExpired) {
    // Expired paid subscription loses paid-only privileges while preserving all saved records
    Object.keys(effectiveFeatures).forEach(k => {
      const def = getAllFeatureDefinitions().find(f => f.key === k);
      if (def && normalizePlanKey(def.minPlan) !== 'free') effectiveFeatures[k] = false;
    });
  }

  const effPkg = snap ? { ...pkg, ...snap } : pkg;

  const currentMonth = getCurrentCairoMonth();
  const bookingsUsed = (db.receptionBookings || []).filter(b => {
    if (b.isGift || b.isDemoSeed) return false;
    if ((b.salonId || 'taj_al_aroos') !== salonId) return false;
    if (b.status === 'cancelled' || b.status === 'rejected') return false;
    const bMonth = (b.isoDate || b.createdAt || '').slice(0, 7);
    return bMonth === currentMonth;
  }).length;

  const now = new Date();
  const salonOffers = (db.offers || []).filter(o => o.salonId === salonId && o.status !== 'deleted');
  const offersUsed = GLOBAL_OFFER_LIMIT_POLICY === 'total_created'
    ? salonOffers.length
    : salonOffers.filter(o => {
        const st = getOfferStatus(o, now);
        return st === 'active' || st === 'scheduled' || st === 'paused';
      }).length;

  const portfolioImagesUsed = (db.portfolio || []).filter(p =>
    p.salonId === salonId &&
    p.type === 'image' &&
    p.status !== 'rejected' &&
    p.status !== 'deleted'
  ).length;

  const servicesUsed = (db.services || []).filter(s =>
    s.salonId === salonId &&
    s.status !== 'deleted' &&
    s.available !== false
  ).length;
  const servicesLimit = effPkg.maxServices !== undefined && effPkg.maxServices !== null ? Number(effPkg.maxServices) : null;

  const employeesUsed = (db.employees || []).filter(e =>
    e.salonId === salonId &&
    e.status !== 'deleted' &&
    e.available !== false
  ).length;
  const employeesLimit = effPkg.maxEmployees !== undefined && effPkg.maxEmployees !== null ? Number(effPkg.maxEmployees) : null;

  const pendingUpgrade = (db.ownerSubscriptions || []).find(
    x => (x.salonId ? x.salonId === salonId : x.salonName === salon.name) && (x.status === 'pending' || x.status === 'pending_review')
  ) || null;

  const bookingsLimit = effectiveFeatures.unlimited_bookings ? null : effPkg.maxMonthlyBookings;
  const offersLimit = effectiveFeatures.create_offers ? effPkg.maxOffers : 0;
  const portfolioLimit = effPkg.maxPortfolioImages;

  return {
    salonId,
    accountType: 'workshop',
    plan: planKey,
    planCode: effPkg.code,
    planName: effPkg.name,
    planLabel: effPkg.label,
    price: effPkg.price,
    currency: effPkg.currency || 'ريال',
    color: effPkg.color,
    badge: effPkg.badge,
    features: effPkg.features,
    effectiveFeatures,
    unlockedFeatures: getAllFeatureDefinitions().filter(f => effectiveFeatures[f.key]).map(f => ({ key: f.key, label: f.label, minPlan: f.minPlan, category: f.category })),
    lockedFeatures: getAllFeatureDefinitions().filter(f => !effectiveFeatures[f.key]).map(f => ({ key: f.key, label: f.label, minPlan: f.minPlan, category: f.category })),
    status: effectiveStatus,
    isExpired,
    startDate: sub.startDate,
    endDate: sub.endDate,
    offerLimitPolicy: GLOBAL_OFFER_LIMIT_POLICY,
    bookingsUsed,
    bookingsLimit,
    bookingsRemaining: bookingsLimit === null ? null : Math.max(0, bookingsLimit - bookingsUsed),
    offersUsed,
    offersLimit,
    offersRemaining: Math.max(0, offersLimit - offersUsed),
    portfolioImagesUsed,
    portfolioImagesLimit: portfolioLimit,
    portfolioImagesRemaining: Math.max(0, portfolioLimit - portfolioImagesUsed),
    servicesUsed,
    servicesLimit,
    servicesRemaining: servicesLimit === null ? null : Math.max(0, servicesLimit - servicesUsed),
    employeesUsed,
    employeesLimit,
    employeesRemaining: employeesLimit === null ? null : Math.max(0, employeesLimit - employeesUsed),
    pendingUpgrade: pendingUpgrade ? { id: pendingUpgrade.id, plan: pendingUpgrade.plan, planLabel: pendingUpgrade.planLabel, amount: pendingUpgrade.amount, date: pendingUpgrade.date } : null
  };
}

function checkSalonFeature(salonId, featureKey) {
  const usage = getSalonSubscriptionUsage(salonId);
  if (!usage) {
    return { allowed: false, status: 404, code: 'salon_not_found', error: 'المشغل غير موجود', reason: 'salon_not_found' };
  }
  if (usage.isExpired) {
    return {
      allowed: false,
      status: 403,
      code: 'subscription_expired',
      reason: 'subscription_expired',
      error: 'اشتراك المشغل منتهي حالياً — يرجى تجديد الباقة لاستعادة الصلاحيات',
      requiredPackage: usage.planCode
    };
  }
  if (!usage.effectiveFeatures[featureKey]) {
    const reqPkg = getRequiredPackageForFeature(featureKey);
    const def = getAllFeatureDefinitions().find(f => f.key === featureKey);
    return {
      allowed: false,
      status: 403,
      code: 'feature_locked',
      reason: 'feature_locked',
      featureKey,
      requiredPackage: reqPkg,
      error: `ميزة "${def ? def.label : featureKey}" غير متاحة في باقة ${usage.planName} — يرجى الترقية إلى باقة ${reqPkg} أو أعلى`
    };
  }
  return { allowed: true, usage };
}

function getSmartUpgradeSuggestions(currentPlanKey, resourceType, currentUsed = 0) {
  const curNorm = normalizePlanKey(currentPlanKey);
  const curPkg = PACKAGE_CATALOG[curNorm] || PACKAGE_CATALOG.free;
  const curOrder = curPkg.sortOrder || 0;
  const curPrice = Number(curPkg.price) || 0;

  const higherPlans = Object.values(PACKAGE_CATALOG)
    .filter(p => p && p.isActive !== false && ((p.sortOrder || 0) > curOrder || Number(p.price) > curPrice))
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99) || Number(a.price) - Number(b.price))
    .map(p => {
      const eff = getEffectivePlanFeatures(p.key);
      const maxServices = p.maxServices !== undefined && p.maxServices !== null ? Number(p.maxServices) : null;
      const maxEmployees = p.maxEmployees !== undefined && p.maxEmployees !== null ? Number(p.maxEmployees) : null;
      const maxOffers = eff.create_offers ? Number(p.maxOffers || 0) : 0;
      const maxPortfolioImages = Number(p.maxPortfolioImages || 0);
      const maxMonthlyBookings = eff.unlimited_bookings ? null : (p.maxMonthlyBookings !== null && p.maxMonthlyBookings !== undefined ? Number(p.maxMonthlyBookings) : null);

      let targetLimit = null;
      if (resourceType === 'services') targetLimit = maxServices;
      else if (resourceType === 'employees') targetLimit = maxEmployees;
      else if (resourceType === 'offers') targetLimit = maxOffers;
      else if (resourceType === 'portfolio') targetLimit = maxPortfolioImages;
      else if (resourceType === 'bookings') targetLimit = maxMonthlyBookings;

      const canAccommodate = targetLimit === null || targetLimit > currentUsed;
      return {
        key: p.key,
        code: p.code,
        name: p.name,
        label: p.label,
        price: Number(p.price) || 0,
        currency: p.currency || 'ريال',
        badge: p.badge,
        maxServices,
        maxEmployees,
        maxOffers,
        maxPortfolioImages,
        maxMonthlyBookings,
        features: Array.isArray(p.features) ? p.features : [],
        canAccommodate
      };
    });

  const recommended = higherPlans.find(p => p.canAccommodate) || higherPlans[0] || null;
  return { higherPlans, recommended };
}

function checkSalonLimit(salonId, resourceType) {
  const usage = getSalonSubscriptionUsage(salonId);
  if (!usage) {
    return { allowed: false, status: 404, code: 'salon_not_found', error: 'المشغل غير موجود', reason: 'salon_not_found' };
  }
  if (usage.isExpired) {
    return {
      allowed: false,
      status: 403,
      code: 'subscription_expired',
      reason: 'subscription_expired',
      error: 'اشتراك المشغل منتهي حالياً — يرجى تجديد الباقة للمتابعة',
      requiredPackage: usage.planCode
    };
  }
  const map = {
    bookings: {
      used: usage.bookingsUsed,
      limit: usage.bookingsLimit,
      remaining: usage.bookingsRemaining,
      code: 'booking_limit_reached',
      msg: `لقد وصلت إلى الحد الأقصى المسموح به من الحجوزات (${usage.bookingsLimit}) في باقتك الحالية (${usage.planName}). يمكنك ترقية باقتك للحصول على حجوزات غير محدودة.`
    },
    offers: {
      used: usage.offersUsed,
      limit: usage.offersLimit,
      remaining: usage.offersRemaining,
      code: 'offers_limit_reached',
      msg: usage.offersLimit === 0
        ? `باقة "${usage.planName}" الحالية لا تدعم إضافة عروض ترويجية — يمكنك ترقية باقتك للاستفادة من ميزة العروض.`
        : `لقد وصلت إلى الحد الأقصى المسموح به من العروض (${usage.offersLimit}) في باقتك الحالية (${usage.planName}). يمكنك ترقية باقتك لإضافة المزيد.`
    },
    portfolio: {
      used: usage.portfolioImagesUsed,
      limit: usage.portfolioImagesLimit,
      remaining: usage.portfolioImagesRemaining,
      code: 'portfolio_limit_reached',
      msg: `لقد وصلت إلى الحد الأقصى المسموح به من صور معرض الأعمال (${usage.portfolioImagesLimit} صور) في باقتك الحالية (${usage.planName}). يمكنك ترقية باقتك لإضافة المزيد.`
    },
    services: {
      used: usage.servicesUsed,
      limit: usage.servicesLimit,
      remaining: usage.servicesRemaining,
      code: 'services_limit_reached',
      msg: `لقد وصلت إلى الحد الأقصى المسموح به (${usage.servicesLimit} خدمات) في باقتك الحالية (${usage.planName}). يمكنك ترقية باقتك للحصول على عدد أكبر من الخدمات والاستفادة من مميزات إضافية.`
    },
    employees: {
      used: usage.employeesUsed,
      limit: usage.employeesLimit,
      remaining: usage.employeesRemaining,
      code: 'employees_limit_reached',
      msg: `لقد وصلت إلى الحد الأقصى المسموح به (${usage.employeesLimit} موظفات) في باقتك الحالية (${usage.planName}). يمكنك ترقية باقتك للحصول على عدد أكبر من الموظفات والاستفادة من مميزات إضافية.`
    }
  };
  const cfg = map[resourceType];
  if (!cfg) return { allowed: true, usage };
  if (cfg.limit !== null && cfg.used >= cfg.limit) {
    const { higherPlans, recommended } = getSmartUpgradeSuggestions(usage.plan, resourceType, cfg.used);
    return {
      allowed: false,
      status: 403,
      code: cfg.code,
      reason: cfg.code,
      resourceType,
      error: cfg.msg,
      limit: cfg.limit,
      used: cfg.used,
      remaining: 0,
      currentPlan: usage.plan,
      currentPlanName: usage.planName,
      requiredPackage: recommended ? recommended.code : null,
      suggestedPlan: recommended ? recommended.key : null,
      suggestedPlanName: recommended ? recommended.name : null,
      suggestedPackage: recommended,
      higherPlans
    };
  }
  return { allowed: true, usage, limit: cfg.limit, used: cfg.used, remaining: cfg.remaining };
}

function syncAllSalonsSubscriptions() {
  if (!db) return;
  db.featureDefinitions = getAllFeatureDefinitions();
  db.offerLimitPolicy = GLOBAL_OFFER_LIMIT_POLICY;
  db.salonSubscriptionsUsage = {};
  (db.salons || []).forEach(s => {
    ensureSalonSubscription(s);
    getActiveQueueSession(s.id);
    db.salonSubscriptionsUsage[s.id] = getSalonSubscriptionUsage(s.id);
  });
  db.packages = Object.values(PACKAGE_CATALOG)
    .map(pkg => {
      const eff = getEffectivePlanFeatures(pkg.key);
      const subscribers = (db.salons || []).filter(s => normalizePlanKey(s.subscription?.plan || s.plan) === pkg.key);
      return {
        ...pkg,
        effectiveFeatures: eff,
        enabledFeaturesCount: Object.values(eff).filter(Boolean).length,
        subscribersCount: subscribers.length
      };
    })
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  const now = new Date();
  // Sync offer live status, auto-activate due scheduled offers, auto-expire ended offers, & downgrade overflow flags
  const activeCountBySalon = {};
  let offersMutated = false;
  const transitionedOffers = [];
  (db.offers || []).forEach(o => {
    if (!o || o.status === 'deleted') return;
    if (!o.status) o.status = o.active === false ? 'paused' : 'active';
    const st = getOfferStatus(o, now);
    const requiresAdminPending = o.approvalStatus === 'pending' || o.approvalStatus === 'rejected';
    if (st === 'expired' && o.status !== 'expired') {
      o.status = 'expired';
      o.isFeatured = false;
      o.expiredAt = o.expiredAt || now.toISOString();
      o.updatedAt = now.toISOString();
      offersMutated = true;
      transitionedOffers.push({ kind: 'expired', offer: o });
    } else if (o.status === 'scheduled' && st === 'active' && !requiresAdminPending) {
      // Idempotent auto-publish for scheduled offers whose startAt has arrived
      o.status = 'active';
      o.publishedAt = o.publishedAt || now.toISOString();
      o.updatedAt = now.toISOString();
      offersMutated = true;
      transitionedOffers.push({ kind: 'activated', offer: o });
    }
    const usage = db.salonSubscriptionsUsage[o.salonId];
    const limit = usage ? usage.offersLimit : 0;
    if (st === 'active' && !requiresAdminPending) {
      activeCountBySalon[o.salonId] = (activeCountBySalon[o.salonId] || 0) + 1;
      o.hiddenByDowngrade = activeCountBySalon[o.salonId] > limit;
    } else {
      o.hiddenByDowngrade = false;
    }
    o.computedStatus = requiresAdminPending && st === 'active' ? o.approvalStatus : st;
    o.isLiveNow = !o.hiddenByDowngrade && isOfferLiveNow(o, now);
    o.active = o.isLiveNow;
  });
  if (offersMutated) {
    saveOffersToDisk();
  }
  (db.ownerSubscriptions || []).forEach(sub => {
    if (!sub.accountType) sub.accountType = 'workshop';
    if (!sub.salonId && sub.salonName) {
      const matched = (db.salons || []).find(s => s.name === sub.salonName || s.name.includes(sub.salonName) || sub.salonName.includes(s.name));
      if (matched) sub.salonId = matched.id;
    }
  });
  if (!db.adminAuditLog) db.adminAuditLog = loadAuditLogFromDisk();
  return transitionedOffers;
}

let _offerSchedulerRunning = false;
function processScheduledOffersJob() {
  if (_offerSchedulerRunning || !db) return;
  _offerSchedulerRunning = true;
  try {
    const transitions = syncAllSalonsSubscriptions() || [];
    if (transitions.length > 0) {
      transitions.forEach(tr => {
        const o = tr.offer;
        if (tr.kind === 'activated' && !o.activationNotified) {
          o.activationNotified = true;
          saveOffersToDisk();
          pushNotification({
            recipientRole: 'operator',
            recipientSalonId: o.salonId,
            title: 'تم نشر العرض المجدول تلقائياً 🎉',
            text: `تم تفعيل ونشر عرض "${o.title}" تلقائياً للعملاء في موعده المحدد.`,
            targetTab: 'offers',
            type: 'offer_activated'
          });
        }
        broadcastEvent('offer_updated', {
          salonId: o.salonId,
          offer: o,
          transition: tr.kind,
          state: db
        });
      });
    }
  } finally {
    _offerSchedulerRunning = false;
  }
}

setInterval(processScheduledOffersJob, 5000);

let db = createInitialState();
if (IS_PRODUCTION) {
  db.isTestingMode = false;
  if (db.isTestingMode !== false) {
    throw new Error('SECURITY INVARIANT VIOLATION: isTestingMode must be false in production');
  }
}
syncAllSalonsSubscriptions();

function syncCitySalonsCount() {
  if (!db || !db.cities || !db.salons) return;
  db.cities.forEach(c => {
    c.salonsCount = db.salons.filter(s => s.city === c.name).length;
  });
}
syncCitySalonsCount();

function sortSalonsByPlan(salons) {
  const rank = { pro: 1, vip: 2, plus: 3, free: 4 };
  return salons.sort((a, b) => (rank[(a.plan || 'free').toLowerCase()] || 99) - (rank[(b.plan || 'free').toLowerCase()] || 99));
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

// =========================================================================
// Owner & Admin Authentication, RBAC & Security Audit Subsystem
// =========================================================================
const OWNER_AUTH_FILE = path.join(__dirname, 'data', 'owner_auth.json');
const OWNER_SESSION_COOKIE = 'sayh_admin_session';
const OWNER_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const LOGIN_RATE_LIMIT_MAX = 5;
const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const loginAttemptsByKey = new Map();

const OWNER_PERMISSION_CATALOG = [
  { key: 'salons.view', label: 'مشاهدة المشاغل والمنشآت', group: 'المشاغل' },
  { key: 'salons.create', label: 'تسجيل مشغل جديد', group: 'المشاغل' },
  { key: 'salons.edit', label: 'تعديل المشاغل وباقاتها', group: 'المشاغل' },
  { key: 'subscriptions.manage', label: 'إدارة واعتماد طلبات الاشتراك', group: 'الاشتراكات' },
  { key: 'bookings.view', label: 'مشاهدة الحجوزات', group: 'الحجوزات' },
  { key: 'bookings.cancel', label: 'إلغاء الحجوزات', group: 'الحجوزات' },
  { key: 'offers.manage', label: 'إدارة ومراجعة العروض', group: 'العروض' },
  { key: 'portfolio.moderate', label: 'مراجعة واعتماد معرض الأعمال', group: 'المعرض' },
  { key: 'cities.manage', label: 'إدارة المدن والمناطق', group: 'المدن' },
  { key: 'packages.manage', label: 'إدارة وتعديل الباقات', group: 'الباقات' },
  { key: 'reports.view', label: 'مشاهدة التقارير والإحصائيات وسجل التدقيق', group: 'التقارير' },
  { key: 'settings.manage', label: 'تعديل إعدادات التطبيق والتحويل البنكي', group: 'الإعدادات' }
];
const VALID_PERMISSION_KEYS = new Set(OWNER_PERMISSION_CATALOG.map(p => p.key));

function hashOwnerPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyOwnerPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 });
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch (_) {
    return false;
  }
}

function hashSessionToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  raw.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      if (k) out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function extractAdminToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    const t = auth.slice(7).trim();
    if (t) return t;
  }
  const cookies = parseCookies(req);
  return cookies[OWNER_SESSION_COOKIE] || '';
}

function isHttpsRequest(req) {
  if (COOKIE_SECURE) return true;
  if (TRUST_PROXY && req && String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https') return true;
  return !!(req && req.socket && req.socket.encrypted);
}

function getCookieSecurityFlags(req, { httpOnly = true } = {}) {
  const sec = isHttpsRequest(req) ? '; Secure' : '';
  const ho = httpOnly ? '; HttpOnly' : '';
  return `; Path=/${ho}; SameSite=Lax${sec}`;
}

function buildCsrfCookieHeader(token, req = null) {
  const flags = getCookieSecurityFlags(req, { httpOnly: false });
  if (!token) return `${CSRF_COOKIE_NAME}=${flags}; Max-Age=0`;
  return `${CSRF_COOKIE_NAME}=${encodeURIComponent(token)}${flags}; Max-Age=${Math.floor(OWNER_SESSION_TTL_MS / 1000)}`;
}

function ensureCsrfTokenCookie(req) {
  const cookies = parseCookies(req);
  const existing = cookies[CSRF_COOKIE_NAME] || '';
  if (existing && existing.length >= 16) return { token: existing, cookieHeader: null };
  const token = crypto.randomBytes(24).toString('hex');
  return { token, cookieHeader: buildCsrfCookieHeader(token, req) };
}

function buildSessionCookieHeader(token, maxAgeSec = Math.floor(OWNER_SESSION_TTL_MS / 1000), req = null) {
  const flags = getCookieSecurityFlags(req, { httpOnly: true });
  if (!token) {
    return `${OWNER_SESSION_COOKIE}=${flags}; Max-Age=0`;
  }
  return `${OWNER_SESSION_COOKIE}=${encodeURIComponent(token)}${flags}; Max-Age=${maxAgeSec}`;
}

const OPERATOR_SESSION_COOKIE = 'sayh_operator_session';
const CUSTOMER_SESSION_COOKIE = 'sayh_customer_session';
const operatorSessions = new Map();
const customerSessions = new Map();

function createOperatorSession(salonId) {
  const token = crypto.randomBytes(24).toString('hex');
  const now = Date.now();
  operatorSessions.set(token, {
    salonId,
    role: 'operator',
    createdAt: now,
    expiresAt: now + OWNER_SESSION_TTL_MS
  });
  return token;
}

function buildOperatorCookieHeader(token, req = null) {
  const flags = getCookieSecurityFlags(req, { httpOnly: true });
  if (!token) return `${OPERATOR_SESSION_COOKIE}=${flags}; Max-Age=0`;
  return `${OPERATOR_SESSION_COOKIE}=${encodeURIComponent(token)}${flags}; Max-Age=${Math.floor(OWNER_SESSION_TTL_MS / 1000)}`;
}

function isAllowedOriginValue(originStr, req) {
  if (!originStr) return false;
  if (ALLOWED_ORIGINS.has(originStr)) return true;
  if (!IS_PRODUCTION && req && req.headers && req.headers.host) {
    if (originStr === `http://${req.headers.host}` || originStr === `https://${req.headers.host}`) return true;
  }
  return false;
}

function validateOriginAndCsrf(req, res, pathname) {
  const method = req.method.toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return true;

  const origin = req.headers.origin ? String(req.headers.origin).trim() : '';
  const referer = req.headers.referer ? String(req.headers.referer).trim() : '';
  if (origin) {
    if (!isAllowedOriginValue(origin, req)) {
      sendJson(res, 403, { ok: false, code: 'invalid_origin', error: 'مصدر الطلب غير مصرح به (Origin)' });
      return false;
    }
  } else if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!isAllowedOriginValue(refOrigin, req)) {
        sendJson(res, 403, { ok: false, code: 'invalid_origin', error: 'مصدر الإحالة غير مصرح به (Referer)' });
        return false;
      }
    } catch (_) {
      sendJson(res, 403, { ok: false, code: 'invalid_origin', error: 'مصدر الإحالة غير صالح' });
      return false;
    }
  }

  // Bearer-token API clients bypass cookie CSRF (they are not ambiently attached by browsers)
  const authHdr = String(req.headers.authorization || '').toLowerCase();
  if (authHdr.startsWith('bearer ')) return true;

  const cookies = parseCookies(req);
  const hasSessionCookie = !!(cookies[OWNER_SESSION_COOKIE] || cookies[OPERATOR_SESSION_COOKIE] || cookies[CUSTOMER_SESSION_COOKIE]);
  if (!hasSessionCookie) return true;

  if (IS_PRODUCTION && !origin && !referer) {
    sendJson(res, 403, { ok: false, code: 'missing_origin', error: 'مطلوب تحديد مصدر الطلب في بيئة الإنتاج' });
    return false;
  }

  const csrfCookie = String(cookies[CSRF_COOKIE_NAME] || '');
  const csrfHeader = String(req.headers['x-csrf-token'] || '');
  if (!csrfCookie || !csrfHeader) {
    sendJson(res, 403, { ok: false, code: 'csrf_validation_failed', error: 'مطلوب رمز التحقق الأمني (CSRF Token)' });
    return false;
  }
  const b1 = Buffer.from(csrfCookie, 'utf8');
  const b2 = Buffer.from(csrfHeader, 'utf8');
  if (b1.length !== b2.length || !crypto.timingSafeEqual(b1, b2)) {
    sendJson(res, 403, { ok: false, code: 'csrf_validation_failed', error: 'رمز التحقق الأمني (CSRF Token) غير صالح' });
    return false;
  }
  return true;
}

function authenticateOperatorRequest(req) {
  const cookies = parseCookies(req);
  const token = cookies[OPERATOR_SESSION_COOKIE] || '';
  if (!token) return null;
  const sess = operatorSessions.get(token);
  if (!sess || sess.expiresAt <= Date.now()) {
    operatorSessions.delete(token);
    return null;
  }
  return { token, salonId: sess.salonId, role: 'operator' };
}

function ensureCustomerSession(req) {
  const cookies = parseCookies(req);
  const existing = cookies[CUSTOMER_SESSION_COOKIE] || '';
  if (existing && customerSessions.has(existing)) {
    const s = customerSessions.get(existing);
    if (s && s.expiresAt > Date.now()) return { id: s.id, cookieHeader: null };
  }
  const token = crypto.randomBytes(24).toString('hex');
  const now = Date.now();
  const id = `cust_sess_${now}_${crypto.randomBytes(4).toString('hex')}`;
  customerSessions.set(token, { id, createdAt: now, expiresAt: now + 7 * 24 * 60 * 60 * 1000 });
  return {
    id,
    cookieHeader: `${CUSTOMER_SESSION_COOKIE}=${encodeURIComponent(token)}${getCookieSecurityFlags(req, { httpOnly: true })}; Max-Age=${7 * 24 * 60 * 60}`
  };
}

function requireWorkshopAccess(req, res, targetSalonId) {
  const adminAuth = authenticateAdminRequest(req);
  if (adminAuth) {
    const acc = adminAuth.account;
    if (acc.role === 'super_owner' || (Array.isArray(acc.permissions) && (acc.permissions.includes('salons.edit') || acc.permissions.includes('salons.view') || acc.permissions.includes('bookings.view')))) {
      return { type: 'admin', account: acc };
    }
    sendJson(res, 403, { ok: false, error: 'ليس لديك صلاحية للوصول إلى عمليات هذا المشغل' });
    return null;
  }
  const opAuth = authenticateOperatorRequest(req);
  if (opAuth) {
    if (targetSalonId && opAuth.salonId !== targetSalonId) {
      sendJson(res, 403, { ok: false, code: 'cross_workshop_denied', error: 'غير مصرح لك بالوصول إلى بيانات أو عمليات مشغل آخر' });
      return null;
    }
    return { type: 'operator', salonId: opAuth.salonId };
  }
  if (db.isTestingMode === false) {
    sendJson(res, 401, { ok: false, code: 'operator_auth_required', error: 'يرجى تسجيل الدخول بحساب المشغل المصرح له في وضع الإنتاج' });
    return null;
  }
  if (targetSalonId && db.activeOperatorSalonId && targetSalonId !== db.activeOperatorSalonId) {
    sendJson(res, 403, { ok: false, code: 'cross_workshop_denied', error: 'غير مصرح بالوصول إلى مشغل غير المشغل النشط في الجلسة' });
    return null;
  }
  return { type: 'testing_simulator', salonId: targetSalonId || db.activeOperatorSalonId };
}

function buildScopedStateForRequest(req, custAuth = null) {
  const adminAuth = authenticateAdminRequest(req);
  const opAuth = authenticateOperatorRequest(req);
  const isOwner = !!(adminAuth && adminAuth.account.role === 'super_owner');
  const adminPerms = adminAuth && Array.isArray(adminAuth.account.permissions) ? adminAuth.account.permissions : [];
  const hasAdminPerm = (k) => isOwner || (!!adminAuth && adminPerms.includes(k));
  const opSalonId = opAuth ? opAuth.salonId : null;
  const custId = custAuth ? custAuth.id : null;

  const sanitizeSalon = (s) => {
    const copy = { ...s };
    if (!isOwner && !hasAdminPerm('salons.view') && !hasAdminPerm('salons.edit') && opSalonId !== s.id) {
      delete copy.ownerPhone;
      delete copy.internalNotes;
    }
    return copy;
  };
  const sanitizeEmployee = (e) => {
    const copy = { ...e };
    if (!isOwner && !hasAdminPerm('salons.view') && opSalonId !== (e.salonId || 'taj_al_aroos')) {
      delete copy.phone;
    }
    return copy;
  };

  const canSeeAllBookings = hasAdminPerm('bookings.view') || hasAdminPerm('salons.view');
  const scopedMyBookings = (db.myBookingsList || []).filter(b =>
    canSeeAllBookings ||
    (opSalonId && b.salonId === opSalonId) ||
    (custId && b.customerSessionId === custId)
  );
  const scopedPastBookings = (db.pastBookingsList || []).filter(b =>
    canSeeAllBookings ||
    (opSalonId && b.salonId === opSalonId) ||
    (custId && b.customerSessionId === custId)
  );
  const scopedGifts = (db.giftsList || []).filter(g =>
    canSeeAllBookings ||
    (opSalonId && g.salonId === opSalonId) ||
    (custId && g.customerSessionId === custId)
  );
  const scopedActiveBooking = (db.activeBooking && (
    canSeeAllBookings ||
    (opSalonId && db.activeBooking.salonId === opSalonId) ||
    (custId && db.activeBooking.customerSessionId === custId)
  )) ? db.activeBooking : null;

  const scopedReceptionBookings = canSeeAllBookings
    ? (db.receptionBookings || [])
    : opSalonId
    ? (db.receptionBookings || []).filter(b => (b.salonId || 'taj_al_aroos') === opSalonId)
    : [];

  const scopedOwnerSubscriptions = (hasAdminPerm('subscriptions.manage') || hasAdminPerm('salons.view'))
    ? (db.ownerSubscriptions || [])
    : opSalonId
    ? (db.ownerSubscriptions || []).filter(s => s.salonId === opSalonId)
    : [];

  const scopedOffers = (db.offers || []).filter(o =>
    hasAdminPerm('offers.manage') ||
    (opSalonId && o.salonId === opSalonId) ||
    (!o.hiddenByDowngrade && o.isLiveNow)
  );

  const scopedPortfolio = (db.portfolio || []).filter(p =>
    hasAdminPerm('portfolio.moderate') ||
    (opSalonId && p.salonId === opSalonId) ||
    p.status === 'approved'
  );

  const scopedNotifications = (db.notifications || []).filter(n => {
    if (n.recipientRole === 'admin') return !!adminAuth;
    if (n.recipientRole === 'operator') return canSeeAllBookings || (!!opSalonId && (!n.recipientSalonId || n.recipientSalonId === opSalonId));
    return (custId && n.customerSessionId === custId) || canSeeAllBookings;
  });

  return {
    selectedCity: db.selectedCity,
    cities: db.cities || [],
    salons: (db.salons || []).map(sanitizeSalon),
    favorites: db.favorites || [],
    services: db.services || [],
    employees: (db.employees || []).map(sanitizeEmployee),
    myBookingsList: scopedMyBookings,
    activeBooking: scopedActiveBooking,
    pastBookingsList: scopedPastBookings,
    giftsList: scopedGifts,
    receptionBookings: scopedReceptionBookings,
    ownerSubscriptions: scopedOwnerSubscriptions,
    ownerKpis: hasAdminPerm('reports.view') ? (db.ownerKpis || {}) : {},
    packages: db.packages || [],
    featureDefinitions: db.featureDefinitions || [],
    offerLimitPolicy: db.offerLimitPolicy || 'active_only',
    adminAuditLog: hasAdminPerm('reports.view') ? (db.adminAuditLog || []) : [],
    salonSubscriptionsUsage: db.salonSubscriptionsUsage || {},
    salonQueueSnapshots: db.salonQueueSnapshots || {},
    queueSessions: db.queueSessions || [],
    queueResetLogs: opSalonId ? (db.queueResetLogs || []).filter(l => l.salonId === opSalonId) : (hasAdminPerm('reports.view') ? (db.queueResetLogs || []) : []),
    notifications: scopedNotifications,
    offers: scopedOffers,
    portfolio: scopedPortfolio,
    platformBankSettings: (hasAdminPerm('settings.manage') || !!opSalonId) ? (db.platformBankSettings || {}) : {},
    soundSettings: db.soundSettings || {},
    cooldownUntil: db.cooldownUntil || null,
    giftsPaused: !!db.giftsPaused,
    salonOpen: db.salonOpen !== false,
    isTestingMode: db.isTestingMode !== false,
    activeOperatorSalonId: opSalonId || (adminAuth ? db.activeOperatorSalonId : null)
  };
}

function loadOwnerAuthDb() {
  try {
    if (fs.existsSync(OWNER_AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(OWNER_AUTH_FILE, 'utf-8'));
      return {
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        securityLogs: Array.isArray(parsed.securityLogs) ? parsed.securityLogs : []
      };
    }
  } catch (err) {
    console.warn('Could not load owner_auth.json:', err.message);
  }
  return { accounts: [], sessions: [], securityLogs: [] };
}

let ownerAuthDb = loadOwnerAuthDb();

function saveOwnerAuthDb() {
  try {
    atomicWriteJsonSync(OWNER_AUTH_FILE, ownerAuthDb);
  } catch (err) {
    console.error('Could not save owner_auth.json:', err.message);
  }
}

function sanitizeAccountForClient(acc) {
  if (!acc) return null;
  return {
    id: acc.id,
    username: acc.username,
    displayName: acc.displayName || acc.username,
    role: acc.role,
    permissions: acc.role === 'super_owner' ? ['*'] : (Array.isArray(acc.permissions) ? acc.permissions : []),
    active: acc.active !== false,
    createdAt: acc.createdAt,
    updatedAt: acc.updatedAt,
    lastLoginAt: acc.lastLoginAt || null
  };
}

function recordOwnerSecurityLog(actor, action, target = null, details = '') {
  if (!Array.isArray(ownerAuthDb.securityLogs)) ownerAuthDb.securityLogs = [];
  ownerAuthDb.securityLogs.unshift({
    id: `sec_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    actorId: actor ? actor.id : null,
    actorUsername: actor ? actor.username : 'system',
    actorRole: actor ? actor.role : 'system',
    action,
    targetId: target ? target.id : null,
    targetUsername: target ? target.username : null,
    details: String(details || ''),
    createdAt: new Date().toISOString()
  });
  if (ownerAuthDb.securityLogs.length > 500) {
    ownerAuthDb.securityLogs = ownerAuthDb.securityLogs.slice(0, 500);
  }
  saveOwnerAuthDb();
}

// Optional env-based initial super_owner bootstrap (no hardcoded credentials in code)
(function bootstrapOwnerFromEnvIfNeeded() {
  const hasOwner = ownerAuthDb.accounts.some(a => a.role === 'super_owner' && a.status !== 'deleted');
  if (hasOwner) return;
  const envUser = (process.env.SAYH_OWNER_USERNAME || '').trim();
  const envPass = process.env.SAYH_OWNER_PASSWORD || '';
  if (envUser.length >= 3 && envPass.length >= 6) {
    const nowIso = new Date().toISOString();
    const ownerAcc = {
      id: `usr_owner_${Date.now()}`,
      username: envUser,
      displayName: (process.env.SAYH_OWNER_DISPLAY_NAME || 'أستاذ عبدالله').trim(),
      role: 'super_owner',
      passwordHash: hashOwnerPassword(envPass),
      permissions: ['*'],
      active: true,
      tokenVersion: 1,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    ownerAuthDb.accounts.push(ownerAcc);
    recordOwnerSecurityLog(null, 'owner_bootstrapped', ownerAcc, 'إنشاء حساب المالك الأول من متغيرات البيئة');
  }
})();

function createAdminSession(account) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(token);
  const now = Date.now();
  ownerAuthDb.sessions = (ownerAuthDb.sessions || []).filter(s => new Date(s.expiresAt).getTime() > now);
  ownerAuthDb.sessions.push({
    tokenHash,
    userId: account.id,
    role: account.role,
    tokenVersion: Number(account.tokenVersion || 1),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + OWNER_SESSION_TTL_MS).toISOString()
  });
  saveOwnerAuthDb();
  return { token, tokenHash };
}

function revokeUserSessions(userId, exceptTokenHash = null) {
  ownerAuthDb.sessions = (ownerAuthDb.sessions || []).filter(s => {
    if (s.userId !== userId) return true;
    if (exceptTokenHash && s.tokenHash === exceptTokenHash) return true;
    return false;
  });
  saveOwnerAuthDb();
}

function authenticateAdminRequest(req) {
  const token = extractAdminToken(req);
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  const now = Date.now();
  const session = (ownerAuthDb.sessions || []).find(s => s.tokenHash === tokenHash);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= now) {
    ownerAuthDb.sessions = ownerAuthDb.sessions.filter(s => s.tokenHash !== tokenHash);
    saveOwnerAuthDb();
    return null;
  }
  const account = (ownerAuthDb.accounts || []).find(a => a.id === session.userId && a.status !== 'deleted');
  if (!account || account.active === false || Number(account.tokenVersion || 1) !== Number(session.tokenVersion || 1)) {
    ownerAuthDb.sessions = ownerAuthDb.sessions.filter(s => s.tokenHash !== tokenHash);
    saveOwnerAuthDb();
    return null;
  }
  return { account, tokenHash, session };
}

function requireAdminPermission(req, res, permKey) {
  const auth = authenticateAdminRequest(req);
  if (!auth) {
    sendJson(res, 401, { ok: false, code: 'auth_required', error: 'يرجى تسجيل الدخول للوصول إلى لوحة الإدارة ومالك التطبيق' });
    return null;
  }
  const { account } = auth;
  if (account.role === 'super_owner') return auth;
  if (permKey === 'super_owner_only' || permKey === '*') {
    sendJson(res, 403, { ok: false, code: 'super_owner_only', error: 'هذه العملية مخصصة لمالك التطبيق فقط' });
    return null;
  }
  if (permKey) {
    const perms = Array.isArray(account.permissions) ? account.permissions : [];
    if (!perms.includes(permKey)) {
      sendJson(res, 403, { ok: false, code: 'permission_denied', requiredPermission: permKey, error: 'ليس لديك صلاحية لتنفيذ هذه العملية' });
      return null;
    }
  }
  return auth;
}

function getClientLoginRateKey(req, username) {
  const ip = req.socket?.remoteAddress || 'unknown';
  return `${ip}::${String(username || '').toLowerCase()}`;
}

function checkLoginRateLimit(key) {
  const now = Date.now();
  const entry = loginAttemptsByKey.get(key);
  if (!entry) return { allowed: true };
  if (now - entry.windowStart > LOGIN_RATE_LIMIT_WINDOW_MS) {
    loginAttemptsByKey.delete(key);
    return { allowed: true };
  }
  if (entry.count >= LOGIN_RATE_LIMIT_MAX) {
    const mins = Math.max(1, Math.ceil((entry.windowStart + LOGIN_RATE_LIMIT_WINDOW_MS - now) / 60000));
    return { allowed: false, minutesLeft: mins };
  }
  return { allowed: true };
}

function recordFailedLoginAttempt(key) {
  const now = Date.now();
  const entry = loginAttemptsByKey.get(key);
  if (!entry || now - entry.windowStart > LOGIN_RATE_LIMIT_WINDOW_MS) {
    loginAttemptsByKey.set(key, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      // Allow up to 55MB for file uploads
      if (raw.length > 55 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large - الحد الأقصى للملف هو 50 ميجابايت'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

async function handleApi(req, res, pathname) {
  const method = req.method.toUpperCase();
  if (!validateOriginAndCsrf(req, res, pathname)) return;

  // --- Owner & Admin Auth & Management APIs ---
  if (method === 'GET' && pathname === '/api/owner/auth/status') {
    const hasOwner = (ownerAuthDb.accounts || []).some(a => a.role === 'super_owner' && a.status !== 'deleted');
    const auth = authenticateAdminRequest(req);
    const csrf = ensureCsrfTokenCookie(req);
    const headers = csrf.cookieHeader ? { 'Set-Cookie': csrf.cookieHeader } : {};
    return sendJson(res, 200, {
      ok: true,
      needsBootstrap: !hasOwner,
      authenticated: !!auth,
      user: auth ? sanitizeAccountForClient(auth.account) : null,
      permissionCatalog: OWNER_PERMISSION_CATALOG
    }, headers);
  }

  if (method === 'POST' && pathname === '/api/owner/auth/bootstrap') {
    const hasOwner = (ownerAuthDb.accounts || []).some(a => a.role === 'super_owner' && a.status !== 'deleted');
    if (hasOwner) {
      return sendJson(res, 403, { ok: false, code: 'owner_already_exists', error: 'حساب مالك التطبيق موجود بالفعل — لا يمكن إنشاء حساب مالك جديد عبر الإعداد الأولي' });
    }
    const body = await parseBody(req);
    const username = String(body.username || '').trim();
    const displayName = String(body.displayName || 'أستاذ عبدالله').trim();
    const password = String(body.password || '');
    if (username.length < 3 || /\s/.test(username)) {
      return sendJson(res, 400, { ok: false, error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل وبدون مسافات' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { ok: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
    }
    const nowIso = new Date().toISOString();
    const ownerAcc = {
      id: `usr_owner_${Date.now()}`,
      username,
      displayName: displayName || username,
      role: 'super_owner',
      passwordHash: hashOwnerPassword(password),
      permissions: ['*'],
      active: true,
      tokenVersion: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastLoginAt: nowIso
    };
    ownerAuthDb.accounts.push(ownerAcc);
    recordOwnerSecurityLog(ownerAcc, 'owner_bootstrapped', ownerAcc, 'إعداد حساب مالك التطبيق الأول');
    const { token } = createAdminSession(ownerAcc);
    const csrfTok = crypto.randomBytes(24).toString('hex');
    return sendJson(res, 201, {
      ok: true,
      token,
      csrfToken: csrfTok,
      user: sanitizeAccountForClient(ownerAcc),
      permissionCatalog: OWNER_PERMISSION_CATALOG
    }, { 'Set-Cookie': [buildSessionCookieHeader(token, undefined, req), buildCsrfCookieHeader(csrfTok, req)] });
  }

  if (method === 'POST' && pathname === '/api/owner/auth/login') {
    const hasOwner = (ownerAuthDb.accounts || []).some(a => a.role === 'super_owner' && a.status !== 'deleted');
    if (!hasOwner) {
      return sendJson(res, 400, { ok: false, code: 'needs_bootstrap', error: 'يرجى إتمام إعداد حساب مالك التطبيق الأول أولاً' });
    }
    const body = await parseBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const rateKey = getClientLoginRateKey(req, username);
    const rateCheck = checkLoginRateLimit(rateKey);
    if (!rateCheck.allowed) {
      return sendJson(res, 429, { ok: false, code: 'rate_limited', error: `تم تجاوز عدد المحاولات المسموح به — يرجى الانتظار ${rateCheck.minutesLeft} دقيقة` });
    }
    if (!username || !password) {
      return sendJson(res, 400, { ok: false, error: 'يرجى إدخال اسم المستخدم وكلمة المرور' });
    }
    const account = (ownerAuthDb.accounts || []).find(a => a.username.toLowerCase() === username.toLowerCase() && a.status !== 'deleted');
    if (!account || !verifyOwnerPassword(password, account.passwordHash)) {
      recordFailedLoginAttempt(rateKey);
      recordOwnerSecurityLog(null, 'login_failed', account || { id: null, username }, 'محاولة دخول ببيانات غير صحيحة');
      return sendJson(res, 401, { ok: false, code: 'invalid_credentials', error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }
    if (account.active === false) {
      recordOwnerSecurityLog(null, 'login_blocked_inactive', account, 'محاولة دخول لحساب معطل');
      return sendJson(res, 403, { ok: false, code: 'account_disabled', error: 'تم تعطيل هذا الحساب من قبل مالك التطبيق' });
    }
    loginAttemptsByKey.delete(rateKey);
    account.lastLoginAt = new Date().toISOString();
    saveOwnerAuthDb();
    recordOwnerSecurityLog(account, 'login_success', account, 'تسجيل دخول ناجح');
    const { token } = createAdminSession(account);
    const csrfTok = crypto.randomBytes(24).toString('hex');
    return sendJson(res, 200, {
      ok: true,
      token,
      csrfToken: csrfTok,
      user: sanitizeAccountForClient(account),
      permissionCatalog: OWNER_PERMISSION_CATALOG
    }, { 'Set-Cookie': [buildSessionCookieHeader(token, undefined, req), buildCsrfCookieHeader(csrfTok, req)] });
  }

  if (method === 'POST' && pathname === '/api/owner/auth/logout') {
    const auth = authenticateAdminRequest(req);
    if (auth) {
      ownerAuthDb.sessions = (ownerAuthDb.sessions || []).filter(s => s.tokenHash !== auth.tokenHash);
      recordOwnerSecurityLog(auth.account, 'logout', auth.account, 'تسجيل خروج');
    }
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildSessionCookieHeader('', 0, req) });
  }

  if (method === 'GET' && pathname === '/api/owner/account') {
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    return sendJson(res, 200, {
      ok: true,
      account: sanitizeAccountForClient(auth.account),
      securityLogs: ownerAuthDb.securityLogs || []
    });
  }

  if (method === 'POST' && pathname === '/api/owner/account/update') {
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    const owner = auth.account;
    const body = await parseBody(req);
    const currentPassword = String(body.currentPassword || '');
    const newUsername = body.username !== undefined ? String(body.username).trim() : owner.username;
    const newDisplayName = body.displayName !== undefined ? String(body.displayName).trim() : owner.displayName;
    const newPassword = body.newPassword !== undefined ? String(body.newPassword) : '';
    const confirmPassword = body.confirmPassword !== undefined ? String(body.confirmPassword) : '';

    if (!currentPassword || !verifyOwnerPassword(currentPassword, owner.passwordHash)) {
      return sendJson(res, 403, { ok: false, code: 'invalid_current_password', error: 'كلمة المرور الحالية غير صحيحة' });
    }
    if (!newUsername || newUsername.length < 3 || /\s/.test(newUsername)) {
      return sendJson(res, 400, { ok: false, error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل وبدون مسافات' });
    }
    const dupUser = (ownerAuthDb.accounts || []).find(a => a.id !== owner.id && a.status !== 'deleted' && a.username.toLowerCase() === newUsername.toLowerCase());
    if (dupUser) {
      return sendJson(res, 409, { ok: false, error: 'اسم المستخدم مستخدم بالفعل' });
    }
    const changes = [];
    if (newUsername !== owner.username) {
      owner.username = newUsername;
      changes.push('تغيير اسم المستخدم');
    }
    if (newDisplayName && newDisplayName !== owner.displayName) {
      owner.displayName = newDisplayName;
      changes.push('تحديث الاسم الظاهر');
    }
    let passwordChanged = false;
    if (newPassword) {
      if (newPassword.length < 6) {
        return sendJson(res, 400, { ok: false, error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' });
      }
      if (confirmPassword !== newPassword) {
        return sendJson(res, 400, { ok: false, error: 'تأكيد كلمة المرور الجديدة غير متطابق' });
      }
      owner.passwordHash = hashOwnerPassword(newPassword);
      owner.tokenVersion = Number(owner.tokenVersion || 1) + 1;
      passwordChanged = true;
      changes.push('تغيير كلمة المرور');
    }
    owner.updatedAt = new Date().toISOString();
    if (passwordChanged) {
      // Invalidate all other sessions, keep current session valid
      const curSess = (ownerAuthDb.sessions || []).find(s => s.tokenHash === auth.tokenHash);
      if (curSess) curSess.tokenVersion = owner.tokenVersion;
      revokeUserSessions(owner.id, auth.tokenHash);
    }
    saveOwnerAuthDb();
    recordOwnerSecurityLog(owner, passwordChanged ? 'owner_password_changed' : 'owner_account_updated', owner, changes.join(' و ') || 'تحديث بيانات المالك');
    return sendJson(res, 200, { ok: true, account: sanitizeAccountForClient(owner), passwordChanged });
  }

  if (method === 'GET' && pathname === '/api/owner/admins') {
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    const admins = (ownerAuthDb.accounts || [])
      .filter(a => a.role === 'admin' && a.status !== 'deleted')
      .map(sanitizeAccountForClient);
    return sendJson(res, 200, {
      ok: true,
      admins,
      permissionCatalog: OWNER_PERMISSION_CATALOG,
      securityLogs: ownerAuthDb.securityLogs || []
    });
  }

  if (method === 'POST' && pathname === '/api/owner/admins') {
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    const body = await parseBody(req);
    if (body.role && body.role !== 'admin') {
      return sendJson(res, 403, { ok: false, code: 'cannot_create_owner', error: 'لا يُسمح بإنشاء حساب برتبة مالك التطبيق — الرتبة المتاحة هي admin فقط' });
    }
    const username = String(body.username || '').trim();
    const displayName = String(body.displayName || username).trim();
    const password = String(body.password || '');
    const rawPerms = Array.isArray(body.permissions) ? body.permissions : [];
    const permissions = Array.from(new Set(rawPerms.filter(p => VALID_PERMISSION_KEYS.has(p))));
    const active = body.active !== false;

    if (username.length < 3 || /\s/.test(username)) {
      return sendJson(res, 400, { ok: false, error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل وبدون مسافات' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { ok: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
    }
    const dup = (ownerAuthDb.accounts || []).find(a => a.status !== 'deleted' && a.username.toLowerCase() === username.toLowerCase());
    if (dup) {
      return sendJson(res, 409, { ok: false, error: 'اسم المستخدم مستخدم بالفعل' });
    }
    const nowIso = new Date().toISOString();
    const newAdmin = {
      id: `usr_admin_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      username,
      displayName: displayName || username,
      role: 'admin',
      passwordHash: hashOwnerPassword(password),
      permissions,
      active,
      tokenVersion: 1,
      createdAt: nowIso,
      updatedAt: nowIso
    };
    ownerAuthDb.accounts.push(newAdmin);
    recordOwnerSecurityLog(auth.account, 'admin_created', newAdmin, `إنشاء أدمن (${username}) بصلاحيات: ${permissions.join(', ') || 'بدون'}`);
    return sendJson(res, 201, { ok: true, admin: sanitizeAccountForClient(newAdmin) });
  }

  if (method === 'POST' && pathname.match(/^\/api\/owner\/admins\/[^/]+\/update$/)) {
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    const adminId = decodeURIComponent(pathname.split('/')[4]);
    const target = (ownerAuthDb.accounts || []).find(a => a.id === adminId && a.role === 'admin' && a.status !== 'deleted');
    if (!target) {
      return sendJson(res, 404, { ok: false, error: 'حساب الأدمن غير موجود' });
    }
    const body = await parseBody(req);
    if (body.role && body.role !== 'admin') {
      return sendJson(res, 403, { ok: false, code: 'cannot_promote_owner', error: 'لا يُسمح بترقية أي أدمن إلى رتبة super_owner' });
    }

    let invalidateSessions = false;
    if (body.username !== undefined) {
      const nextU = String(body.username).trim();
      if (nextU.length < 3 || /\s/.test(nextU)) {
        return sendJson(res, 400, { ok: false, error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل وبدون مسافات' });
      }
      const dup = (ownerAuthDb.accounts || []).find(a => a.id !== target.id && a.status !== 'deleted' && a.username.toLowerCase() === nextU.toLowerCase());
      if (dup) return sendJson(res, 409, { ok: false, error: 'اسم المستخدم مستخدم بالفعل' });
      if (nextU !== target.username) {
        const oldU = target.username;
        target.username = nextU;
        recordOwnerSecurityLog(auth.account, 'admin_username_updated', target, `تغيير اسم المستخدم من ${oldU} إلى ${nextU}`);
      }
    }
    if (body.displayName !== undefined && String(body.displayName).trim()) {
      target.displayName = String(body.displayName).trim();
    }
    if (body.password !== undefined && String(body.password) !== '') {
      const nextP = String(body.password);
      if (nextP.length < 6) {
        return sendJson(res, 400, { ok: false, error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
      }
      target.passwordHash = hashOwnerPassword(nextP);
      invalidateSessions = true;
      recordOwnerSecurityLog(auth.account, 'admin_password_changed', target, `تغيير كلمة مرور الأدمن (${target.username})`);
    }
    if (Array.isArray(body.permissions)) {
      const nextPerms = Array.from(new Set(body.permissions.filter(p => VALID_PERMISSION_KEYS.has(p))));
      const prevPerms = Array.isArray(target.permissions) ? target.permissions : [];
      if (JSON.stringify([...prevPerms].sort()) !== JSON.stringify([...nextPerms].sort())) {
        target.permissions = nextPerms;
        invalidateSessions = true;
        recordOwnerSecurityLog(auth.account, 'admin_permissions_updated', target, `تحديث صلاحيات (${target.username}): ${nextPerms.join(', ') || 'بدون'}`);
      }
    }
    if (typeof body.active === 'boolean' && body.active !== (target.active !== false)) {
      target.active = body.active;
      if (!body.active) invalidateSessions = true;
      recordOwnerSecurityLog(auth.account, body.active ? 'admin_activated' : 'admin_deactivated', target, `${body.active ? 'تفعيل' : 'تعطيل'} حساب الأدمن (${target.username})`);
    }
    target.updatedAt = new Date().toISOString();
    if (invalidateSessions) {
      target.tokenVersion = Number(target.tokenVersion || 1) + 1;
      revokeUserSessions(target.id);
    }
    saveOwnerAuthDb();
    return sendJson(res, 200, { ok: true, admin: sanitizeAccountForClient(target) });
  }

  if (method === 'DELETE' && pathname.match(/^\/api\/owner\/admins\/[^/]+$/)) {
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    const adminId = decodeURIComponent(pathname.split('/')[4]);
    const target = (ownerAuthDb.accounts || []).find(a => a.id === adminId && a.role === 'admin' && a.status !== 'deleted');
    if (!target) {
      return sendJson(res, 404, { ok: false, error: 'حساب الأدمن غير موجود' });
    }
    target.status = 'deleted';
    target.active = false;
    target.tokenVersion = Number(target.tokenVersion || 1) + 1;
    target.updatedAt = new Date().toISOString();
    revokeUserSessions(target.id);
    recordOwnerSecurityLog(auth.account, 'admin_deleted', target, `حذف حساب الأدمن (${target.username})`);
    return sendJson(res, 200, { ok: true });
  }

  // Protected Owner Read Endpoints for RBAC verification
  if (method === 'GET' && pathname === '/api/owner/salons') {
    const auth = requireAdminPermission(req, res, 'salons.view');
    if (!auth) return;
    return sendJson(res, 200, { ok: true, salons: db.salons || [], ownerSubscriptions: db.ownerSubscriptions || [] });
  }

  if (method === 'GET' && pathname === '/api/owner/bookings') {
    const auth = requireAdminPermission(req, res, 'bookings.view');
    if (!auth) return;
    return sendJson(res, 200, { ok: true, bookings: db.receptionBookings || [] });
  }

  if (method === 'GET' && pathname === '/api/owner/reports') {
    const auth = requireAdminPermission(req, res, 'reports.view');
    if (!auth) return;
    return sendJson(res, 200, { ok: true, kpis: db.ownerKpis || {}, auditLog: db.adminAuditLog || [] });
  }

  if (method === 'GET' && pathname === '/api/state') {
    (db.salons || []).forEach(s => syncSalonQueueState(s.id, { notify: false }));
    syncAllSalonsSubscriptions();
    const custAuth = ensureCustomerSession(req);
    const csrf = ensureCsrfTokenCookie(req);
    const scoped = buildScopedStateForRequest(req, custAuth);
    const cookies = [];
    if (custAuth.cookieHeader) cookies.push(custAuth.cookieHeader);
    if (csrf.cookieHeader) cookies.push(csrf.cookieHeader);
    const headers = cookies.length ? { 'Set-Cookie': cookies } : {};
    return sendJson(res, 200, { ok: true, state: scoped }, headers);
  }

  if (method === 'POST' && pathname === '/api/reset') {
    if (process.env.NODE_ENV === 'production' || db.isTestingMode === false) {
      return sendJson(res, 403, { ok: false, code: 'reset_disabled_in_production', error: 'عملية إعادة التعيين معطلة في بيئة الإنتاج' });
    }
    const auth = requireAdminPermission(req, res, 'super_owner_only');
    if (!auth) return;
    const body = await parseBody(req).catch(() => ({}));
    if (body.confirmReset !== 'CONFIRM_RESET_ALL_DATA') {
      return sendJson(res, 400, { ok: false, code: 'confirmation_required', error: 'مطلوب تأكيد صريح لإعادة التعيين (confirmReset)' });
    }
    db = createInitialState();
    syncAllSalonsSubscriptions();
    recordOwnerSecurityLog(auth.account, 'system_data_reset', null, 'إعادة تعيين بيانات الاختبار المحلية بواسطة مالك التطبيق');
    return sendJson(res, 200, { ok: true, state: buildScopedStateForRequest(req) });
  }

  if (method === 'POST' && pathname === '/api/cooldown/skip') {
    if (process.env.NODE_ENV === 'production' || db.isTestingMode === false) {
      return sendJson(res, 403, { ok: false, error: 'غير متاح في وضع الإنتاج' });
    }
    db.cooldownUntil = null;
    return sendJson(res, 200, { ok: true, state: buildScopedStateForRequest(req) });
  }

  if (method === 'POST' && pathname === '/api/favorites/toggle') {
    const body = await parseBody(req);
    const id = body.salonId;
    if (!id) return sendJson(res, 400, { ok: false, error: 'معرف المشغل مطلوب' });
    const idx = db.favorites.indexOf(id);
    if (idx === -1) db.favorites.push(id);
    else db.favorites.splice(idx, 1);
    return sendJson(res, 200, { ok: true, favorites: db.favorites, isFavorite: idx === -1 });
  }

  // Real-Time Server-Sent Events (SSE) Stream
  if (method === 'GET' && pathname === '/api/realtime/stream') {
    const custAuth = ensureCustomerSession(req);
    res._authReq = { headers: { ...req.headers } };
    res._custAuth = custAuth;
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    });
    res.write(': connected\n\n');
    sseClients.add(res);

    req.on('close', () => {
      sseClients.delete(res);
    });
    return;
  }

  function getSalonPaymentConfig(salon) {
    const ps = (salon && salon.paymentSettings) || {};
    const dp = (salon && salon.depositPolicy) || { type: 'none', amount: 0, percentage: 0 };
    const accountHolder = String(ps.accountHolder || '').trim();
    const bankName = String(ps.bankName || '').trim();
    const iban = String(ps.iban || '').replace(/\s+/g, '').toUpperCase();
    const accountNumber = String(ps.accountNumber || '').trim();
    const otherMethodDetails = String(ps.otherMethodDetails || '').trim();
    const paymentMethod = ['bank_transfer', 'stc_pay', 'mada', 'other'].includes(ps.paymentMethod) ? ps.paymentMethod : 'bank_transfer';
    const instructions = String(ps.instructions || '').trim();
    const isConfigured = accountHolder.length >= 2 && (iban.length >= 10 || accountNumber.length >= 6 || otherMethodDetails.length >= 3);
    return {
      requireDeposit: dp.type !== 'none',
      paymentMethod,
      accountHolder,
      bankName,
      iban,
      accountNumber,
      otherMethodDetails,
      instructions,
      isConfigured
    };
  }

  function computeDepositDetails(totalAmount, policy, discountAmount = 0) {
    const netTotal = Math.max(0, Math.round((Number(totalAmount || 0) - (Number(discountAmount) || 0)) * 100) / 100);
    const p = policy || { type: 'none', amount: 0, percentage: 0 };
    const type = ['none', 'fixed', 'percentage', 'full'].includes(p.type) ? p.type : 'none';
    let requiredDeposit = 0;
    let depositPercentage = 0;
    if (type === 'fixed') {
      requiredDeposit = Math.min(netTotal, Math.max(0, Math.round((Number(p.amount) || 0) * 100) / 100));
    } else if (type === 'percentage') {
      depositPercentage = Math.min(100, Math.max(0, Number(p.percentage) || 0));
      requiredDeposit = Math.round((netTotal * depositPercentage / 100) * 100) / 100;
    } else if (type === 'full') {
      depositPercentage = 100;
      requiredDeposit = netTotal;
    }
    return {
      totalAmount: netTotal,
      requiredDeposit,
      depositType: type,
      depositPercentage,
      remainingAfterDeposit: Math.max(0, Math.round((netTotal - requiredDeposit) * 100) / 100)
    };
  }

  if (method === 'POST' && pathname === '/api/bookings') {
    const body = await parseBody(req);
    const isManualWorkshop = body.source === 'workshop_manual';
    if (!isManualWorkshop && db.cooldownUntil && Date.now() < db.cooldownUntil) {
      const minsLeft = Math.max(1, Math.ceil((db.cooldownUntil - Date.now()) / 60000));
      return sendJson(res, 429, {
        ok: false,
        code: 'cooldown_active',
        error: `الحجز مجمد مؤقتاً لمدة ${minsLeft} دقيقة لحماية الأدوار بعد الإلغاء المباشر 🛡️`
      });
    }
    let bookedOffer = null;
    if (body.offerId) {
      bookedOffer = (db.offers || []).find(o => o.id === body.offerId);
      if (!bookedOffer || bookedOffer.hiddenByDowngrade || !isOfferLiveNow(bookedOffer)) {
        return sendJson(res, 409, { ok: false, code: 'offer_unavailable', error: 'عذراً، هذا العرض غير متاح حالياً أو انتهت صلاحيته' });
      }
      if (body.salonId && body.salonId !== bookedOffer.salonId) {
        return sendJson(res, 403, { ok: false, code: 'offer_salon_mismatch', error: 'بيانات المشغل غير مطابقة لصاحب العرض' });
      }
    }
    // Always route offer bookings by the offer's true salonId in Backend (never trust client alone)
    const targetSalonId = bookedOffer ? bookedOffer.salonId : body.salonId;
    const salon = db.salons.find(s => s.id === targetSalonId) || (!bookedOffer ? db.salons[0] : null);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (salon.isTemporarilyClosed || salon.isOpen === false) {
      return sendJson(res, 409, { ok: false, code: 'salon_closed', error: 'نعتذر لك ❤️ المشغل مغلق حاليًا ولا يمكن استقبال حجوزات في الوقت الحالي.' });
    }
    return withSalonLock(salon.id, async () => {
      if (salon.isTemporarilyClosed || salon.isOpen === false) {
        return sendJson(res, 409, { ok: false, code: 'salon_closed', error: 'نعتذر لك ❤️ المشغل مغلق حاليًا ولا يمكن استقبال حجوزات في الوقت الحالي.' });
      }
      // Idempotency guard against rapid duplicate clicks (within 8 seconds)
      const reqPhone = (body.customerPhone || '0551234567').trim();
      const reqKind = body.kind === 'advance' ? 'advance' : 'live_turn';
      const dupBooking = (db.myBookingsList || []).find(b =>
        b.salonId === salon.id &&
        b.customerPhone === reqPhone &&
        b.kind === (reqKind === 'live_turn' ? 'turn' : 'advance') &&
        (bookedOffer ? b.offerId === bookedOffer.id : (!b.offerId && JSON.stringify(b.services?.map(x => x.id) || []) === JSON.stringify(body.serviceIds || []))) &&
        b.status === 'pending' &&
        (Date.now() - new Date(b.createdAt || 0).getTime()) < 8000
      );
      if (dupBooking) {
        const dupRec = (db.receptionBookings || []).find(r => r.linkedBookingId === dupBooking.id || r.code === dupBooking.code);
        return sendJson(res, 200, { ok: true, deduplicated: true, booking: dupBooking, receptionBooking: dupRec, state: db });
      }

      const limitCheck = checkSalonLimit(salon.id, 'bookings');
      if (!limitCheck.allowed) {
        return sendJson(res, limitCheck.status || 403, {
          ok: false,
          code: limitCheck.code,
          reason: limitCheck.reason,
          error: limitCheck.error,
          limit: limitCheck.limit,
          used: limitCheck.used,
          remaining: limitCheck.remaining,
          requiredPackage: limitCheck.requiredPackage
        });
      }
    const selectedIds = Array.isArray(body.serviceIds) ? body.serviceIds : [];
    const chosenServices = db.services.filter(s =>
      selectedIds.includes(s.id) &&
      (!s.salonId || s.salonId === salon.id) &&
      s.available !== false &&
      s.status !== 'deleted'
    );
    if (!bookedOffer && chosenServices.length === 0) {
      return sendJson(res, 400, { ok: false, error: 'يرجى اختيار خدمة متاحة واحدة على الأقل' });
    }

    const rawEmpName = (body.employeeName || '').trim();
    const reqEmpName = (rawEmpName === 'أي موظفة متاحة' || rawEmpName === 'بدون تفضيل' || rawEmpName === 'بدون تفضيل موظفة محددة') ? '' : rawEmpName;
    const reqEmpId = (body.employeeId || '').trim();
    const emp = (reqEmpId || reqEmpName) ? db.employees.find(e =>
      ((reqEmpId && e.id === reqEmpId) || (reqEmpName && e.name === reqEmpName)) &&
      (e.salonId || 'taj_al_aroos') === salon.id &&
      e.available !== false &&
      e.isActive !== false &&
      e.status !== 'deleted' &&
      e.status !== 'inactive'
    ) : null;
    if ((reqEmpId || reqEmpName) && !emp) {
      return sendJson(res, 409, { ok: false, code: 'employee_unavailable', error: 'الموظفة المختارة غير متاحة أو لا تنتمي لهذا المشغل' });
    }
    if (emp && !bookedOffer && selectedIds.length > 0 && Array.isArray(emp.serviceIds) && emp.serviceIds.length > 0) {
      const empSvcSet = new Set(emp.serviceIds.map(String));
      const providesAny = selectedIds.some(id => empSvcSet.has(String(id)));
      if (!providesAny) {
        return sendJson(res, 409, { ok: false, code: 'employee_service_mismatch', error: 'الموظفة المختارة لا تقدم الخدمات المطلوبة' });
      }
    }
    const effectiveServices = bookedOffer
      ? [{
          id: bookedOffer.id,
          name: bookedOffer.title,
          description: bookedOffer.description || '',
          price: Number(bookedOffer.price),
          duration: 45,
          image: bookedOffer.salonImage || salon.image || 'assets/extracted/salon_gallery_main.jpg',
          emoji: '🏷️'
        }]
      : chosenServices;
    const servicesSum = bookedOffer ? Number(bookedOffer.price) : chosenServices.reduce((s, x) => s + x.price, 0);
    const totalDuration = effectiveServices.reduce((s, x) => s + (Number(x.duration) || 30), 0);
    const discountAmount = bookedOffer ? 0 : Math.max(0, Number(body.discountAmount) || 0);
    const rawTotal = servicesSum + (emp ? emp.fee : 0);
    const salonPolicy = salon.depositPolicy || { type: 'none', amount: 0, percentage: 0 };
    if (body.depositAmount !== undefined && Number(body.depositAmount) > Math.max(0, rawTotal - discountAmount)) {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن أن يتجاوز مبلغ المقدم إجمالي قيمة الحجز' });
    }
    const dep = computeDepositDetails(rawTotal, salonPolicy, discountAmount);
    const totalPrice = dep.totalAmount;
    const salonPayCfg = getSalonPaymentConfig(salon);
    const policySnapshot = {
      type: dep.depositType,
      amount: Number(salonPolicy.amount) || 0,
      percentage: dep.depositPercentage,
      requiredDeposit: dep.requiredDeposit,
      remainingAmount: dep.remainingAfterDeposit,
      totalAmount: dep.totalAmount,
      paymentDetails: salonPayCfg,
      appliedAt: new Date().toISOString()
    };
    const kind = body.kind === 'advance' ? 'advance' : 'live_turn';
    const salonTodayIso = getZonedNowInfo(getSalonTimezone(salon)).isoDate;
    let advanceSlotStartMin = null;
    let advanceSlotEndMin = null;
    let appointmentIsoDate = salonTodayIso;
    let appointmentDateLabel = '';
    let appointmentTimeLabel = 'دور مباشر';
    if (kind === 'advance') {
      const avail = buildSalonAvailableSlots(salon, {
        serviceIds: selectedIds,
        employeeName: emp ? emp.name : '',
        employeeId: emp ? emp.id : ''
      });
      if (avail.employeeUnavailable) {
        return sendJson(res, 409, { ok: false, code: 'employee_unavailable', error: 'الموظفة المختارة غير متاحة حالياً — يرجى اختيار موظفة أخرى' });
      }
      if (body.isoDate && body.isoDate < avail.cairoNow.isoDate) {
        return sendJson(res, 400, { ok: false, code: 'past_date', error: 'لا يمكن الحجز في تاريخ سابق للتاريخ الحالي' });
      }
      const chosenIso = body.isoDate || '';
      const chosenDateLabel = body.date || '';
      const chosenTimeLabel = (body.time || '').trim();
      const dayObj = avail.dates.find(d => (chosenIso && d.isoDate === chosenIso) || (!chosenIso && d.label === chosenDateLabel));
      if (!dayObj || dayObj.isClosedDay || dayObj.isEmpOff) {
        return sendJson(res, 409, { ok: false, code: 'day_unavailable', error: 'المشغل لا يستقبل حجوزات في هذا اليوم (إجازة أو إغلاق)' });
      }
      const reqStartMin = parseTimeLabelToMinutes(chosenTimeLabel);
      const matchedSlot = dayObj.slots.find(sl =>
        sl.full === chosenTimeLabel || sl.shortTime === chosenTimeLabel || (reqStartMin !== null && sl.startMinute === reqStartMin)
      );
      if (!matchedSlot || !matchedSlot.available) {
        return sendJson(res, 409, {
          ok: false,
          code: 'slot_unavailable',
          error: 'عذراً، هذا الموعد لم يعد متاحاً (تم حجزه للتو أو يتعارض مع مدة الخدمة). يرجى اختيار موعد آخر.'
        });
      }
      advanceSlotStartMin = matchedSlot.startMinute;
      advanceSlotEndMin = matchedSlot.startMinute + totalDuration;
      appointmentIsoDate = dayObj.isoDate;
      appointmentDateLabel = dayObj.label;
      appointmentTimeLabel = matchedSlot.full;
    }

    // 1. Unified Sequential Queue Number per salon & date (Atomic Queue Session)
    const { turnNumber, session: activeQSession } = issueNextTurnForSalon(salon.id, appointmentIsoDate);

    // 2. Unified Booking Number (#SAYH4588...)
    db.nextBookingCodeNumber = (db.nextBookingCodeNumber || 4587) + 1;
    const bookingCode = `#SAYH${db.nextBookingCodeNumber}`;

    const initialBookingStatus = isManualWorkshop ? 'confirmed' : 'pending';
    const initialBookingLabel = isManualWorkshop ? 'مقبول • إضافة يدوية' : 'بانتظار قبول المشغل';
    const initialRecLabel = isManualWorkshop ? 'مقبول (إضافة يدوية)' : 'بانتظار القبول';

    const initQueue = (db.receptionBookings || [])
      .filter(b => !b.isGift && (b.salonId || 'taj_al_aroos') === salon.id && (b.isoDate || salonTodayIso) === appointmentIsoDate && (b.status === 'confirmed' || b.status === 'in_service'))
      .sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999));
    const initCurrentItem = initQueue.find(b => b.status === 'in_service') || initQueue[0] || null;
    const realCurrentServing = initCurrentItem ? initCurrentItem.turnNumber : turnNumber;

    // Link existing customer account by phone if present (without auto-creating accounts)
    const matchedCustomer = (db.myBookingsList || []).find(b => b.customerPhone && b.customerPhone === reqPhone && b.customerId);
    const linkedCustomerId = matchedCustomer ? matchedCustomer.customerId : null;
    const custAuth = ensureCustomerSession(req);

    const newBooking = {
      id: bookingCode,
      code: bookingCode,
      queueId: `q_${salon.id}_${activeQSession.id}_${appointmentIsoDate}_${turnNumber}`,
      queueSessionId: activeQSession.id,
      kind: kind === 'live_turn' ? 'turn' : 'advance',
      source: isManualWorkshop ? 'workshop_manual' : 'customer_app',
      sourceLabel: isManualWorkshop ? 'إضافة يدوية من المشغل' : 'تطبيق العميلة',
      title: isManualWorkshop ? 'حجز يدوي مسبق' : (kind === 'live_turn' ? 'حجز دور' : 'حجز مسبق'),
      salonId: salon.id,
      salonName: salon.name,
      customerId: linkedCustomerId,
      customerSessionId: custAuth.id,
      customerName: body.customerName || 'العميلة (سارة محمد)',
      customerPhone: reqPhone,
      serviceName: effectiveServices.map(s => s.name).join(' + '),
      services: effectiveServices.map(s => ({ id: s.id, name: s.name, description: s.description || '', price: s.price, duration: Number(s.duration) || 30, image: s.image, emoji: s.emoji || '✨' })),
      offerId: bookedOffer ? bookedOffer.id : null,
      offerTitle: bookedOffer ? bookedOffer.title : null,
      offerOldPrice: bookedOffer ? Number(bookedOffer.oldPrice) : null,
      totalDuration,
      turnNumber: turnNumber,
      currentServing: realCurrentServing,
      currentServingNumber: realCurrentServing,
      waitingAhead: isManualWorkshop ? initQueue.length : null,
      bookingStatus: initialBookingStatus,
      queueStatus: 'waiting',
      appointment: kind === 'advance' ? `${appointmentDateLabel} — ${appointmentTimeLabel}` : 'دور مباشر',
      date: appointmentDateLabel,
      isoDate: appointmentIsoDate,
      appointmentIsoDate,
      appointmentDateLabel,
      appointmentTime: appointmentTimeLabel,
      time: appointmentTimeLabel,
      status: initialBookingStatus,
      statusLabel: initialBookingLabel,
      notes: (body.notes || '').trim(),
      image: effectiveServices[0].image,
      employeeId: emp ? emp.id : null,
      employeeName: emp ? emp.name : null,
      totalPrice,
      totalAmount: dep.totalAmount,
      discountAmount,
      requiredDeposit: dep.requiredDeposit,
      depositType: dep.depositType,
      depositPercentage: dep.depositPercentage,
      amountPaid: 0,
      remainingAmount: dep.totalAmount,
      paymentStatus: dep.requiredDeposit > 0 ? 'awaiting_payment' : 'not_required',
      paymentMethod: body.paymentMethod || salonPayCfg.paymentMethod || 'bank_transfer',
      paymentTransactions: [],
      paymentPolicySnapshot: policySnapshot,
      startMinute: advanceSlotStartMin,
      endMinute: advanceSlotEndMin,
      durationMinutes: totalDuration,
      timezone: getSalonTimezone(salon),
      createdAt: new Date().toISOString()
    };

    if (!db.myBookingsList) db.myBookingsList = [];
    db.myBookingsList.unshift(newBooking);

    if (kind === 'live_turn') {
      db.activeBooking = {
        id: newBooking.id,
        code: bookingCode,
        salonId: salon.id,
        salonName: salon.name,
        customerSessionId: custAuth.id,
        turnNumber: turnNumber,
        currentServingNumber: newBooking.currentServing,
        waitingAhead: newBooking.waitingAhead,
        status: 'pending',
        statusLabel: 'بانتظار قبول المشغل',
        kind: 'live_turn',
        services: chosenServices.map(s => ({ name: s.name, price: s.price, emoji: '✨', state: 'pending' })),
        employeeId: emp ? emp.id : null,
      employeeName: emp ? emp.name : null,
        totalPrice,
        totalAmount: dep.totalAmount,
        requiredDeposit: dep.requiredDeposit,
        depositType: dep.depositType,
        depositPercentage: dep.depositPercentage,
        amountPaid: 0,
        remainingAmount: dep.totalAmount,
        paymentStatus: dep.requiredDeposit > 0 ? 'awaiting_payment' : 'not_required',
        paymentMethod: newBooking.paymentMethod,
        paymentTransactions: [],
        paymentPolicySnapshot: policySnapshot
      };
    }

    // 3. Reception Entry with identical Booking Number & Queue Number
    const newRecBooking = {
      id: bookingCode,
      code: bookingCode,
      turnNumber: turnNumber,
      salonId: salon.id,
      salonName: salon.name,
      linkedBookingId: newBooking.id,
      kind: 'booking',
      service: newBooking.serviceName,
      servicesList: chosenServices.map(s => ({ name: s.name, price: s.price })),
      date: appointmentDateLabel,
      isoDate: appointmentIsoDate,
      appointmentIsoDate,
      appointmentDateLabel,
      appointmentTime: appointmentTimeLabel,
      time: appointmentTimeLabel,
      bookingType: kind,
      source: isManualWorkshop ? 'workshop_manual' : 'customer_app',
      sourceLabel: isManualWorkshop ? 'إضافة يدوية من المشغل' : 'تطبيق العميلة',
      status: initialBookingStatus,
      statusLabel: initialRecLabel,
      isGift: false,
      queueSessionId: activeQSession.id,
      customerId: linkedCustomerId,
      customerName: newBooking.customerName,
      customerPhone: newBooking.customerPhone,
      totalPrice: totalPrice,
      totalAmount: dep.totalAmount,
      discountAmount,
      requiredDeposit: dep.requiredDeposit,
      depositType: dep.depositType,
      depositPercentage: dep.depositPercentage,
      amountPaid: 0,
      remainingAmount: dep.totalAmount,
      paymentStatus: dep.requiredDeposit > 0 ? 'awaiting_payment' : 'not_required',
      paymentMethod: newBooking.paymentMethod,
      paymentTransactions: [],
      paymentPolicySnapshot: policySnapshot,
      startMinute: advanceSlotStartMin,
      endMinute: advanceSlotEndMin,
      durationMinutes: totalDuration,
      timezone: getSalonTimezone(salon),
      offerId: bookedOffer ? bookedOffer.id : null,
      offerTitle: bookedOffer ? bookedOffer.title : null,
      offerOldPrice: bookedOffer ? Number(bookedOffer.oldPrice) : null,
      offerDiscountPercent: bookedOffer ? (bookedOffer.discountPercent || 0) : 0,
      offerServices: bookedOffer && Array.isArray(bookedOffer.services) ? bookedOffer.services : [],
      employeeId: emp ? emp.id : null,
      employeeName: emp ? emp.name : null,
      notes: (body.notes || '').trim() || (bookedOffer
        ? `حجز عرض: ${bookedOffer.title}${emp ? ' • الموظفة: ' + emp.name : ''}`
        : (emp ? `الموظفة: ${emp.name}` : 'بدون تفضيل موظفة')),
      createdAt: new Date().toISOString()
    };

    if (!db.receptionBookings) db.receptionBookings = [];
    db.receptionBookings.unshift(newRecBooking);

    if (!isManualWorkshop) {
      // 4. Operator Notification (Real in-app notification saved in DB, strictly targeted to bookedOffer.salonId / salon.id)
      const offerServicesText = bookedOffer && Array.isArray(bookedOffer.services) && bookedOffer.services.length
        ? bookedOffer.services.join('، ')
        : newBooking.serviceName;
      const offerOldP = bookedOffer ? Number(bookedOffer.oldPrice || 0) : 0;
      const offerDisc = bookedOffer ? Number(bookedOffer.discountPercent || (offerOldP > totalPrice ? Math.round(((offerOldP - totalPrice) / offerOldP) * 100) : 0)) : 0;
      const priceInfo = offerOldP > totalPrice
        ? `${totalPrice} ريال (بدلاً من ${offerOldP} ريال • خصم ${offerDisc}%)`
        : `${totalPrice} ريال`;

      const opNotif = {
        id: `n_op_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        recipientRole: 'operator',
        recipientSalonId: salon.id,
        bookingId: newBooking.id,
        bookingCode: bookingCode,
        turnNumber: turnNumber,
        salonName: salon.name,
        offerId: bookedOffer ? bookedOffer.id : null,
        offerTitle: bookedOffer ? bookedOffer.title : null,
        customerName: newBooking.customerName,
        bookingStatus: 'pending',
        targetTab: 'bookings',
        title: bookedOffer ? 'لديك حجز جديد على أحد عروضك! 🏷️' : (kind === 'advance' ? 'حجز مسبق جديد 📅' : 'حجز جديد وارد 🔔'),
        text: bookedOffer
          ? `العميلة: ${newBooking.customerName} | العرض: ${bookedOffer.title} | الخدمات: ${offerServicesText} | الموعد: ${newBooking.appointment} | رقم الحجز: ${bookingCode} | الدور: #${turnNumber} | الحالة: بانتظار قبول المشغل | السعر: ${priceInfo}`
          : (kind === 'advance'
            ? `لديك حجز مسبق من ${newBooking.customerName} ليوم ${appointmentDateLabel} الساعة ${appointmentTimeLabel}! رقم الحجز (${bookingCode}) • السعر: ${totalPrice} ريال.`
            : `لديك حجز جديد من ${newBooking.customerName}! رقم الحجز (${bookingCode})، رقم الدور (#${turnNumber}) • السعر: ${totalPrice} ريال.`),
        time: 'الآن',
        timestamp: Date.now(),
        read: false,
        type: 'booking_new'
      };

      if (!db.notifications) db.notifications = [];
      if (!db.notifications.some(n => n.bookingCode === bookingCode && n.type === 'booking_new' && n.recipientSalonId === salon.id)) {
        db.notifications.unshift(opNotif);
      }
    }

    syncSalonQueueState(salon.id);
    saveBookingsToDisk();
    saveNotificationsToDisk();
    syncAllSalonsSubscriptions();

    // 5. Real-Time Broadcast to Reception Dashboard
    broadcastEvent('booking_created', {
      booking: newBooking,
      receptionBooking: newRecBooking,
      salonId: salon.id,
      state: db
    });
    broadcastEvent('slots_updated', { salonId: salon.id });

    const extraHeaders = custAuth.cookieHeader ? { 'Set-Cookie': custAuth.cookieHeader } : {};
    return sendJson(res, 200, { ok: true, booking: newBooking, receptionBooking: newRecBooking, state: buildScopedStateForRequest(req, custAuth) }, extraHeaders);
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/bookings\/[^/]+\/cancel$/)) {
    const actorCtx = (req.headers['x-actor-context'] || '').toLowerCase();
    const adminAuth = authenticateAdminRequest(req);
    if (actorCtx === 'owner_dashboard' || (adminAuth && adminAuth.account.role === 'admin')) {
      if (!requireAdminPermission(req, res, 'bookings.cancel')) return;
    }
    const id = decodeURIComponent(pathname.split('/')[3]);
    const booking = (db.myBookingsList || []).find(b => b.id === id || b.code === id);
    if (!booking) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
    const custAuthCancel = ensureCustomerSession(req);
    const opAuthCancel = authenticateOperatorRequest(req);
    if (!adminAuth && !(opAuthCancel && opAuthCancel.salonId === booking.salonId)) {
      if (booking.customerSessionId && booking.customerSessionId !== custAuthCancel.id && db.isTestingMode === false) {
        return sendJson(res, 403, { ok: false, error: 'غير مصرح لك بإلغاء حجز عميل آخر' });
      }
    }
    if (booking.status === 'cancelled') {
      return sendJson(res, 409, { ok: false, error: 'تم إلغاء هذا الحجز مسبقاً' });
    }

    booking.status = 'cancelled';
    booking.statusLabel = 'ملغى مباشرة (V164)';
    if (db.activeBooking && (db.activeBooking.id === id || db.activeBooking.code === id)) {
      db.activeBooking.status = 'cancelled';
      db.activeBooking.statusLabel = 'ملغى';
    }
    const rec = (db.receptionBookings || []).find(r => r.linkedBookingId === id || r.code === id || r.id === id);
    if (rec) {
      rec.status = 'cancelled';
      rec.statusLabel = 'ملغى من العميلة';
    }
    syncSalonQueueState(booking.salonId);
    saveBookingsToDisk();
    // Activate 15-minute Anti-Spam Cooldown
    db.cooldownUntil = Date.now() + 15 * 60 * 1000;
    const cancelNotif = {
      id: `n_${Date.now()}`,
      recipientRole: 'customer',
      bookingCode: booking.code,
      title: 'إلغاء الحجز 🛡️',
      text: `تم إلغاء الحجز (${booking.code}) مباشرة دون موافقة المشغل وتفعيل التجميد (15 دقيقة) 🛡️`,
      time: 'الآن',
      timestamp: Date.now(),
      read: false,
      type: 'warning'
    };
    db.notifications.unshift(cancelNotif);
    if (booking.salonId) {
      db.notifications.unshift({
        id: `n_op_cancel_${Date.now()}`,
        recipientRole: 'operator',
        recipientSalonId: booking.salonId,
        bookingId: booking.id,
        bookingCode: booking.code,
        offerId: booking.offerId || null,
        offerTitle: booking.offerTitle || null,
        targetTab: 'bookings',
        title: booking.offerTitle ? 'تم إلغاء حجز على أحد عروضك ❌' : 'تم إلغاء حجز من العميلة ❌',
        text: `ألغت العميلة (${booking.customerName || 'العميلة'}) الحجز (${booking.code})${booking.offerTitle ? ` الخاص بعرض "${booking.offerTitle}"` : ''}.`,
        time: 'الآن',
        timestamp: Date.now(),
        read: false,
        type: 'booking_cancelled'
      });
    }
    syncSalonQueueState(booking.salonId);
    saveBookingsToDisk();
    saveNotificationsToDisk();

    broadcastEvent('booking_cancelled', { salonId: booking.salonId, bookingId: booking.id, bookingCode: booking.code, state: db });
    return sendJson(res, 200, { ok: true, cooldownUntil: db.cooldownUntil, state: db });
  }

  // Reception: Reschedule an existing booking (with real backend slot validation & edit history)
  if (method === 'POST' && pathname.match(/^\/api\/reception\/bookings\/[^/]+\/reschedule$/)) {
    const id = decodeURIComponent(pathname.split('/')[4]);
    const body = await parseBody(req);
    const rec = (db.receptionBookings || []).find(r => r.id === id || r.code === id);
    if (!rec) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
    const salon = db.salons.find(s => s.id === (rec.salonId || 'taj_al_aroos'));
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (body.salonId && salon.id !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بتعديل حجز مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    return withSalonLock(salon.id, async () => {
      const targetIso = (body.isoDate || '').trim();
      const targetTime = (body.time || '').trim();
      if (!targetIso || !targetTime) {
        return sendJson(res, 400, { ok: false, error: 'يرجى تحديد التاريخ والوقت الجديدين' });
      }
      const myBk = (db.myBookingsList || []).find(b => b.id === rec.linkedBookingId || b.code === rec.code);
      const serviceIds = myBk && Array.isArray(myBk.services) ? myBk.services.map(s => s.id) : [];

      // Temporarily ignore this booking's own old slot during overlap check
      const prevStatus = rec.status;
      rec.status = 'cancelled';
      const avail = buildSalonAvailableSlots(salon, { serviceIds, employeeName: body.employeeName !== undefined ? body.employeeName : (rec.employeeName || '') });
      rec.status = prevStatus;

      const dayObj = avail.dates.find(d => d.isoDate === targetIso);
      if (!dayObj || dayObj.isClosedDay || dayObj.isEmpOff) {
        return sendJson(res, 409, { ok: false, error: 'المشغل أو الموظفة غير متاحين في هذا اليوم' });
      }
      const reqStartMin = parseTimeLabelToMinutes(targetTime);
      const matchedSlot = dayObj.slots.find(sl => sl.full === targetTime || sl.shortTime === targetTime || (reqStartMin !== null && sl.startMinute === reqStartMin));
      if (!matchedSlot || !matchedSlot.available) {
        return sendJson(res, 409, { ok: false, error: 'عذراً، هذا الموعد لم يعد متاحاً أو يتعارض مع حجز آخر. يرجى اختيار موعد آخر.' });
      }

      const prevDate = rec.isoDate;
      const beforeSnapshot = { isoDate: rec.isoDate, date: rec.date, time: rec.time, turnNumber: rec.turnNumber };
      if (!Array.isArray(rec.editHistory)) rec.editHistory = [];
      rec.editHistory.push({ ...beforeSnapshot, editedAt: new Date().toISOString(), reason: body.reason || 'تعديل موعد من لوحة المشغل' });

      if (prevDate !== dayObj.isoDate) {
        const issued = issueNextTurnForSalon(salon.id, dayObj.isoDate);
        rec.turnNumber = issued.turnNumber;
        rec.originalTurnNumber = issued.turnNumber;
      }
      rec.isoDate = dayObj.isoDate;
      rec.appointmentIsoDate = dayObj.isoDate;
      rec.date = dayObj.label;
      rec.appointmentDateLabel = dayObj.label;
      rec.time = matchedSlot.full;
      rec.appointmentTime = matchedSlot.full;
      rec.startMinute = matchedSlot.startMinute;
      rec.endMinute = matchedSlot.endMinute;
      if (body.employeeName !== undefined) rec.employeeName = body.employeeName || null;

      if (myBk) {
        myBk.isoDate = rec.isoDate;
        myBk.appointmentIsoDate = rec.isoDate;
        myBk.date = rec.date;
        myBk.appointmentDateLabel = rec.date;
        myBk.time = rec.time;
        myBk.appointmentTime = rec.time;
        myBk.appointment = `${rec.date} — ${rec.time}`;
        myBk.startMinute = rec.startMinute;
        myBk.endMinute = rec.endMinute;
        myBk.turnNumber = rec.turnNumber;
        myBk.employeeName = rec.employeeName;
      }

      syncSalonQueueState(salon.id);
      saveBookingsToDisk();
      broadcastEvent('queue_updated', { salonId: salon.id, bookingCode: rec.code, state: db });
      broadcastEvent('slots_updated', { salonId: salon.id });
      return sendJson(res, 200, { ok: true, receptionBooking: rec, booking: myBk, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/bookings\/[^/]+\/amend$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const booking = (db.myBookingsList || []).find(b => b.id === id || b.code === id);
    if (!booking) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
    const salon = db.salons.find(s => s.id === (booking.salonId || 'taj_al_aroos'));
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    const adminAuthAmend = authenticateAdminRequest(req);
    const custAuthAmend = ensureCustomerSession(req);
    const opAuthAmend = authenticateOperatorRequest(req);
    if (!adminAuthAmend && !(opAuthAmend && opAuthAmend.salonId === salon.id)) {
      if (booking.customerSessionId && booking.customerSessionId !== custAuthAmend.id && db.isTestingMode === false) {
        return sendJson(res, 403, { ok: false, error: 'غير مصرح لك بتعديل حجز عميل آخر' });
      }
    }

    return withSalonLock(salon.id, async () => {
      if (salon.isTemporarilyClosed || salon.isOpen === false) {
        return sendJson(res, 409, { ok: false, code: 'salon_closed', error: 'نعتذر لك ❤️ المشغل مغلق حاليًا ولا يمكن تعديل الحجوزات في الوقت الحالي.' });
      }
      if (['cancelled', 'rejected', 'completed'].includes(booking.status)) {
        return sendJson(res, 409, { ok: false, error: 'لا يمكن تعديل حجز ملغى أو مرفوض أو مكتمل' });
      }

      const idempKey = body.idempotencyKey ? String(body.idempotencyKey).trim() : '';
      if (idempKey) {
        if (!db.processedAmendmentKeys) db.processedAmendmentKeys = {};
        if (db.processedAmendmentKeys[idempKey] && booking.pendingAmendment && booking.pendingAmendment.idempotencyKey === idempKey) {
          return sendJson(res, 200, { ok: true, deduplicated: true, booking, amendmentRequest: booking.pendingAmendment, state: db });
        }
      }

      // 1. Validate selected services (must be active & belong to this salon)
      const currentServices = Array.isArray(booking.services) && booking.services.length
        ? booking.services
        : [{ id: booking.serviceId || '', name: booking.serviceName || 'خدمة', price: Number(booking.totalPrice || 0), duration: Number(booking.durationMinutes || 30) }];
      const reqServiceIds = Array.isArray(body.serviceIds) ? body.serviceIds.map(x => String(x).trim()).filter(Boolean) : null;
      let newServices = currentServices;
      if (reqServiceIds !== null) {
        if (reqServiceIds.length === 0) {
          return sendJson(res, 400, { ok: false, error: 'يجب الإبقاء على خدمة واحدة على الأقل في الحجز' });
        }
        const resolved = [];
        for (const sid of reqServiceIds) {
          const found = (db.services || []).find(sv => String(sv.id) === sid && (!sv.salonId || sv.salonId === salon.id));
          if (!found) {
            return sendJson(res, 400, { ok: false, error: `الخدمة (${sid}) غير موجودة في هذا المشغل` });
          }
          if (found.isActive === false || found.status === 'inactive' || found.status === 'deleted' || found.available === false) {
            return sendJson(res, 400, { ok: false, error: `الخدمة (${found.name}) غير نشطة حاليًا` });
          }
          resolved.push({
            id: found.id,
            name: found.name,
            description: found.description || '',
            price: Number(found.price) || 0,
            duration: Number(found.duration) || 30,
            image: found.image,
            emoji: found.emoji || '✨'
          });
        }
        newServices = resolved;
      }

      const oldIdsSet = new Set(currentServices.map(s => String(s.id || s.name)));
      const newIdsSet = new Set(newServices.map(s => String(s.id || s.name)));
      const addedServices = newServices.filter(s => !oldIdsSet.has(String(s.id || s.name)));
      const removedServices = currentServices.filter(s => !newIdsSet.has(String(s.id || s.name)));

      if (removedServices.length > 0 && booking.status === 'in_service') {
        return sendJson(res, 409, { ok: false, error: 'لا يمكن حذف خدمة بعد بدء تنفيذ الخدمة' });
      }

      // 2. Validate employee
      const newEmployeeName = body.employeeName !== undefined
        ? (String(body.employeeName || '').trim() || null)
        : (booking.employeeName || null);
      let newEmpObj = null;
      if (newEmployeeName && newEmployeeName !== 'أي موظفة متاحة' && newEmployeeName !== 'بدون تفضيل') {
        newEmpObj = (db.employees || []).find(e => (!e.salonId || e.salonId === salon.id) && e.name === newEmployeeName && e.status !== 'deleted');
        if (!newEmpObj) {
          return sendJson(res, 400, { ok: false, error: `الموظفة (${newEmployeeName}) غير موجودة في هذا المشغل` });
        }
        if (newEmpObj.status === 'inactive' || newEmpObj.isActive === false || newEmpObj.available === false) {
          return sendJson(res, 409, { ok: false, error: `الموظفة (${newEmployeeName}) غير متاحة حاليًا` });
        }
        if (Array.isArray(newEmpObj.serviceIds) && newEmpObj.serviceIds.length > 0) {
          const empSvcSet = new Set(newEmpObj.serviceIds.map(String));
          const qualified = newServices.some(s => empSvcSet.has(String(s.id)));
          if (!qualified) {
            return sendJson(res, 400, { ok: false, error: `الموظفة (${newEmployeeName}) غير مؤهلة لتقديم الخدمات المختارة` });
          }
        }
      }
      const oldEmpObj = (booking.employeeName && booking.employeeName !== 'أي موظفة متاحة' && booking.employeeName !== 'بدون تفضيل')
        ? (db.employees || []).find(e => (!e.salonId || e.salonId === salon.id) && e.name === booking.employeeName && e.status !== 'deleted')
        : null;

      // 3. Validate schedule / slot availability (only for advance bookings or when explicitly rescheduling to an advance slot)
      const targetIsoDate = (body.isoDate || booking.appointmentIsoDate || booking.isoDate || getCairoNowInfo().isoDate).trim();
      const targetTime = (body.time !== undefined ? String(body.time || '').trim() : (booking.appointmentTime || booking.time || '')).trim();
      const targetDateLabel = (body.date || booking.appointmentDateLabel || booking.date || targetIsoDate).trim();
      const totalDuration = newServices.reduce((sum, s) => sum + (Number(s.duration) || 30), 0);

      let matchedStartMin = booking.startMinute ?? null;
      let matchedEndMin = booking.endMinute ?? null;
      let resolvedDateLabel = targetDateLabel;

      const isExplicitAdvanceSlot = !!(targetTime && targetTime !== 'دور مباشر' && parseTimeLabelToMinutes(targetTime) !== null);
      if (booking.kind === 'advance' || isExplicitAdvanceSlot) {
        const slotCheck = buildSalonAvailableSlots(salon, {
          serviceIds: newServices.map(s => s.id).filter(Boolean),
          employeeName: newEmployeeName || '',
          excludeBookingId: booking.id
        });
        if (slotCheck.employeeUnavailable) {
          return sendJson(res, 409, { ok: false, error: `الموظفة (${newEmployeeName}) في إجازة أو غير متاحة` });
        }
        const dayObj = (slotCheck.dates || []).find(d => d.isoDate === targetIsoDate);
        if (!dayObj || dayObj.isClosedDay || dayObj.isEmpOff) {
          const suggested = (slotCheck.dates || []).filter(d => !d.isClosedDay && !d.isEmpOff && d.availableCount > 0).slice(0, 3).map(d => d.label);
          return sendJson(res, 409, { ok: false, error: 'اليوم المختار غير متاح أو مغلق', suggestedDates: suggested });
        }
        const matchedSlot = (dayObj.slots || []).find(sl => sl.full === targetTime || sl.shortTime === targetTime);
        if (!matchedSlot || !matchedSlot.available) {
          const altSlots = (dayObj.slots || []).filter(sl => sl.available).slice(0, 4).map(sl => sl.full);
          return sendJson(res, 409, { ok: false, error: 'الموعد المطلوب غير متاح أو يتعارض مع حجز آخر. يرجى اختيار موعد آخر.', suggestedSlots: altSlots });
        }
        matchedStartMin = matchedSlot.startMinute;
        matchedEndMin = matchedSlot.endMinute;
        resolvedDateLabel = dayObj.label || targetDateLabel;
      }

      // 4. Recalculate prices & payment difference on Backend using preserved paymentPolicySnapshot
      const previousTotal = Number(booking.totalAmount ?? booking.totalPrice ?? 0);
      const servicesSum = newServices.reduce((sum, s) => sum + (Number(s.price) || 0), 0);
      const newEmpFee = Number(newEmpObj?.fee || 0);
      const oldEmpFee = Number(oldEmpObj?.fee || 0);
      const employeeFeeDiff = newEmpFee - oldEmpFee;
      const discountAmt = Number(booking.discountAmount || 0);
      const newTotal = Math.max(0, servicesSum + newEmpFee - discountAmt);
      const priceDifference = newTotal - previousTotal;
      const paidAmount = Number(booking.amountPaid || 0);
      const policy = booking.paymentPolicySnapshot || salon.depositPolicy || { type: 'none', amount: 0, percentage: 0 };
      let newRequiredDeposit = 0;
      if (policy.type === 'fixed') newRequiredDeposit = Math.min(newTotal, Math.max(0, Number(policy.amount) || 0));
      else if (policy.type === 'percentage') newRequiredDeposit = Math.round((newTotal * Math.min(100, Math.max(0, Number(policy.percentage) || 0)) / 100) * 100) / 100;
      else if (policy.type === 'full') newRequiredDeposit = newTotal;

      const amountDueNow = Math.max(0, Math.round((newRequiredDeposit - paidAmount) * 100) / 100);
      const remainingAfterMod = Math.max(0, Math.round((newTotal - paidAmount) * 100) / 100);
      const addedCost = addedServices.reduce((s, x) => s + (Number(x.price) || 0), 0);
      const removedValue = removedServices.reduce((s, x) => s + (Number(x.price) || 0), 0);

      const amendReq = {
        id: `amd_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        idempotencyKey: idempKey || null,
        requestedBy: 'customer',
        status: 'pending_approval',
        note: body.note || body.action || 'طلب تعديل الحجز من العميل',
        createdAt: new Date().toISOString(),
        oldSnapshot: {
          services: currentServices,
          servicesSummary: booking.serviceName,
          employeeName: booking.employeeName || null,
          isoDate: booking.appointmentIsoDate || booking.isoDate || '',
          date: booking.appointmentDateLabel || booking.date || '',
          time: booking.appointmentTime || booking.time || '',
          totalDuration: Number(booking.durationMinutes || booking.totalDuration || 30),
          totalAmount: previousTotal
        },
        newSnapshot: {
          services: newServices,
          servicesSummary: newServices.map(s => s.name).join(' + '),
          employeeName: newEmployeeName,
          isoDate: targetIsoDate,
          date: resolvedDateLabel,
          time: targetTime,
          appointment: targetTime ? `${resolvedDateLabel} — ${targetTime}` : (booking.appointment || 'دور مباشر'),
          startMinute: matchedStartMin,
          endMinute: matchedEndMin,
          totalDuration,
          totalAmount: newTotal,
          requiredDeposit: newRequiredDeposit
        },
        addedServices,
        removedServices,
        priceBreakdown: {
          previousTotal,
          addedCost,
          removedValue,
          employeeFeeDiff,
          newTotal,
          priceDifference,
          paidAmount,
          newRequiredDeposit,
          amountDueNow,
          remainingAfterMod,
          refundNote: priceDifference < 0 ? 'تطبق سياسة التسوية / الرصيد المعتمدة دون استرداد تلقائي' : ''
        },
        // Legacy flat fields for backward compatibility
        employeeName: newEmployeeName || 'سارة',
        isoDate: targetIsoDate,
        date: resolvedDateLabel,
        time: targetTime,
        appointment: targetTime ? `${resolvedDateLabel} — ${targetTime}` : (booking.appointment || 'دور مباشر'),
        servicesSummary: newServices.map(s => s.name).join(' + ')
      };

      booking.pendingAmendment = amendReq;
      booking.updatedAt = new Date().toISOString();
      const rec = (db.receptionBookings || []).find(r => r.linkedBookingId === booking.id || r.code === booking.code);
      if (rec) {
        rec.pendingAmendment = amendReq;
        rec.updatedAt = booking.updatedAt;
      }

      if (idempKey) {
        if (!db.processedAmendmentKeys) db.processedAmendmentKeys = {};
        db.processedAmendmentKeys[idempKey] = amendReq.id;
      }

      pushNotification({
        recipientRole: 'operator',
        recipientSalonId: salon.id,
        dedupeKey: `amend_req_${amendReq.id}`,
        bookingId: booking.id,
        bookingCode: booking.code,
        targetTab: 'bookings',
        title: 'طلب تعديل حجز من العميل 📝',
        text: `طلبت العميلة (${booking.customerName}) تعديل الحجز (${booking.code}) • السعر الجديد: ${newTotal} ر (الفرق: ${priceDifference >= 0 ? '+' : ''}${priceDifference} ر)`,
        type: 'info'
      });

      saveBookingsToDisk();
      saveNotificationsToDisk();
      broadcastEvent('booking_amend_requested', { salonId: salon.id, bookingId: booking.id, bookingCode: booking.code, state: db });
      return sendJson(res, 200, { ok: true, booking, amendmentRequest: amendReq, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/bookings\/[^/]+\/amend\/approve$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const booking = (db.myBookingsList || []).find(b => b.id === id || b.code === id);
    if (!booking) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
    if (body.salonId && (booking.salonId || 'taj_al_aroos') !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح باعتماد تعديل لمشغل آخر 🔒' });
    }
    const salon = db.salons.find(s => s.id === (booking.salonId || 'taj_al_aroos'));
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    return withSalonLock(salon.id, async () => {
      if (!booking.pendingAmendment) {
        return sendJson(res, 400, { ok: false, error: 'لا يوجد طلب تعديل معلق لهذا الحجز' });
      }
      if (salon.isTemporarilyClosed || salon.isOpen === false) {
        return sendJson(res, 409, { ok: false, code: 'salon_closed', error: 'المشغل مغلق حاليًا ولا يمكن اعتماد التعديل' });
      }

      const pa = booking.pendingAmendment;
      const ns = pa.newSnapshot || {};
      const os = pa.oldSnapshot || {};

      // Re-validate slot availability at approval time (only for advance bookings / explicit advance slots)
      const isAppAdvanceSlot = !!(ns.time && ns.time !== 'دور مباشر' && parseTimeLabelToMinutes(ns.time) !== null);
      if ((booking.kind === 'advance' || isAppAdvanceSlot) && ns.isoDate && ns.time) {
        const slotCheck = buildSalonAvailableSlots(salon, {
          serviceIds: (ns.services || []).map(s => s.id).filter(Boolean),
          employeeName: ns.employeeName || '',
          excludeBookingId: booking.id
        });
        const dayObj = (slotCheck.dates || []).find(d => d.isoDate === ns.isoDate);
        const matchedSlot = dayObj && (dayObj.slots || []).find(sl => sl.full === ns.time || sl.shortTime === ns.time);
        if (!dayObj || dayObj.isClosedDay || dayObj.isEmpOff || !matchedSlot || !matchedSlot.available) {
          return sendJson(res, 409, { ok: false, error: 'الموعد الجديد لم يعد متاحًا لحظة الاعتماد. يرجى اختيار موعد آخر.' });
        }
      }

      // Preserve the customer's turnNumber! Only issue a new turn if rescheduling an advance booking to a DIFFERENT date
      const prevIso = booking.appointmentIsoDate || booking.isoDate || '';
      const nextIso = ns.isoDate || prevIso;
      if ((booking.kind === 'advance' || isAppAdvanceSlot) && nextIso && prevIso && nextIso !== prevIso) {
        const turnInfo = issueNextTurnForSalon(salon.id, nextIso);
        booking.turnNumber = turnInfo.turnNumber;
        booking.originalTurnNumber = turnInfo.turnNumber;
      }

      booking.services = ns.services || booking.services;
      booking.serviceName = ns.servicesSummary || pa.servicesSummary || booking.serviceName;
      booking.employeeName = ns.employeeName !== undefined ? ns.employeeName : pa.employeeName;
      booking.appointment = ns.appointment || pa.appointment || booking.appointment;
      if (ns.isoDate) { booking.isoDate = ns.isoDate; booking.appointmentIsoDate = ns.isoDate; }
      if (ns.date) { booking.date = ns.date; booking.appointmentDateLabel = ns.date; }
      if (ns.time !== undefined) {
        booking.time = ns.time;
        booking.appointmentTime = ns.time;
        booking.startMinute = ns.startMinute ?? booking.startMinute;
        booking.endMinute = ns.endMinute ?? booking.endMinute;
      }
      booking.totalDuration = ns.totalDuration || booking.totalDuration;
      booking.durationMinutes = ns.totalDuration || booking.durationMinutes;
      booking.totalPrice = ns.totalAmount !== undefined ? ns.totalAmount : booking.totalPrice;
      booking.totalAmount = ns.totalAmount !== undefined ? ns.totalAmount : booking.totalAmount;
      booking.requiredDeposit = ns.requiredDeposit !== undefined ? ns.requiredDeposit : booking.requiredDeposit;
      const paid = Number(booking.amountPaid || 0);
      booking.remainingAmount = Math.max(0, Math.round((Number(booking.totalAmount || 0) - paid) * 100) / 100);
      booking.paymentStatus = paid >= Number(booking.totalAmount || 0) && Number(booking.totalAmount || 0) > 0
        ? 'paid'
        : (paid > 0 ? 'partially_paid' : (booking.paymentStatus === 'pending_verification' ? 'pending_verification' : 'unpaid'));
      booking.updatedAt = new Date().toISOString();

      const auditEntry = {
        id: pa.id || `amd_${Date.now()}`,
        bookingId: booking.id,
        userId: booking.customerId || booking.customerPhone || 'customer',
        workshopId: salon.id,
        type: 'customer_booking_modification',
        approvalStatus: 'approved',
        reviewedBy: body.reviewedBy || 'إدارة المشغل',
        reviewedAt: new Date().toISOString(),
        createdAt: pa.createdAt || new Date().toISOString(),
        oldValues: os,
        newValues: ns,
        addedServices: pa.addedServices || [],
        removedServices: pa.removedServices || [],
        priceBefore: pa.priceBreakdown?.previousTotal ?? os.totalAmount ?? 0,
        priceAfter: pa.priceBreakdown?.newTotal ?? ns.totalAmount ?? 0,
        priceDifference: pa.priceBreakdown?.priceDifference ?? 0,
        paymentStatus: booking.paymentStatus
      };
      if (!Array.isArray(booking.amendmentHistory)) booking.amendmentHistory = [];
      booking.amendmentHistory.unshift(auditEntry);

      const rec = (db.receptionBookings || []).find(r => r.linkedBookingId === booking.id || r.code === booking.code);
      if (rec) {
        rec.servicesList = (booking.services || []).map(s => ({ id: s.id, name: s.name, price: s.price, image: s.image }));
        rec.service = booking.serviceName;
        rec.employeeName = booking.employeeName;
        rec.appointment = booking.appointment;
        rec.isoDate = booking.isoDate;
        rec.appointmentIsoDate = booking.appointmentIsoDate;
        rec.date = booking.date;
        rec.appointmentDateLabel = booking.appointmentDateLabel;
        rec.time = booking.time;
        rec.appointmentTime = booking.appointmentTime;
        rec.startMinute = booking.startMinute;
        rec.endMinute = booking.endMinute;
        rec.durationMinutes = booking.durationMinutes;
        rec.turnNumber = booking.turnNumber;
        rec.originalTurnNumber = booking.turnNumber;
        rec.totalPrice = booking.totalPrice;
        rec.totalAmount = booking.totalAmount;
        rec.requiredDeposit = booking.requiredDeposit;
        rec.remainingAmount = booking.remainingAmount;
        rec.paymentStatus = booking.paymentStatus;
        rec.updatedAt = booking.updatedAt;
        if (!Array.isArray(rec.amendmentHistory)) rec.amendmentHistory = [];
        rec.amendmentHistory.unshift(auditEntry);
        delete rec.pendingAmendment;
      }
      if (db.activeBooking && (db.activeBooking.id === booking.id || db.activeBooking.code === booking.code)) {
        db.activeBooking.employeeName = booking.employeeName;
        db.activeBooking.services = booking.services;
        db.activeBooking.totalPrice = booking.totalPrice;
        db.activeBooking.totalAmount = booking.totalAmount;
        db.activeBooking.requiredDeposit = booking.requiredDeposit;
        db.activeBooking.remainingAmount = booking.remainingAmount;
        db.activeBooking.paymentStatus = booking.paymentStatus;
        db.activeBooking.turnNumber = booking.turnNumber;
      }

      delete booking.pendingAmendment;
      syncSalonQueueState(salon.id);
      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `amend_app_${auditEntry.id}`,
        bookingId: booking.id,
        bookingCode: booking.code,
        title: 'تمت الموافقة على تعديل حجزك ✅',
        text: `وافق مشغل (${salon.name}) على تعديل الحجز (${booking.code}). التكلفة الجديدة: ${booking.totalAmount} ر.`,
        type: 'success'
      });

      saveBookingsToDisk();
      saveNotificationsToDisk();
      broadcastEvent('booking_amend_updated', { salonId: salon.id, bookingId: booking.id, status: 'approved', state: db });
      broadcastEvent('slots_updated', { salonId: salon.id });
      broadcastEvent('queue_updated', { salonId: salon.id, state: db });
      return sendJson(res, 200, { ok: true, booking, receptionBooking: rec, auditEntry, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/bookings\/[^/]+\/amend\/reject$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const booking = (db.myBookingsList || []).find(b => b.id === id || b.code === id);
    if (!booking) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
    if (body.salonId && (booking.salonId || 'taj_al_aroos') !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح برفض تعديل لمشغل آخر 🔒' });
    }
    const salonId = booking.salonId || 'taj_al_aroos';
    if (!requireWorkshopAccess(req, res, salonId)) return;
    return withSalonLock(salonId, async () => {
      if (!booking.pendingAmendment) {
        return sendJson(res, 400, { ok: false, error: 'لا يوجد طلب تعديل معلق لهذا الحجز' });
      }
      const pa = booking.pendingAmendment;
      const reason = (body.reason || 'تعذر تنفيذ التعديل المطلوب، تم الإبقاء على الحجز الأصلي').trim();
      const auditEntry = {
        id: pa.id || `amd_${Date.now()}`,
        bookingId: booking.id,
        userId: booking.customerId || booking.customerPhone || 'customer',
        workshopId: salonId,
        type: 'customer_booking_modification',
        approvalStatus: 'rejected',
        rejectionReason: reason,
        reviewedBy: body.reviewedBy || 'إدارة المشغل',
        reviewedAt: new Date().toISOString(),
        createdAt: pa.createdAt || new Date().toISOString(),
        oldValues: pa.oldSnapshot || {},
        newValues: pa.newSnapshot || {},
        priceBefore: pa.priceBreakdown?.previousTotal ?? 0,
        priceAfter: pa.priceBreakdown?.newTotal ?? 0,
        priceDifference: pa.priceBreakdown?.priceDifference ?? 0,
        paymentStatus: booking.paymentStatus
      };
      if (!Array.isArray(booking.amendmentHistory)) booking.amendmentHistory = [];
      booking.amendmentHistory.unshift(auditEntry);
      delete booking.pendingAmendment;
      booking.updatedAt = new Date().toISOString();

      const rec = (db.receptionBookings || []).find(r => r.linkedBookingId === booking.id || r.code === booking.code);
      if (rec) {
        if (!Array.isArray(rec.amendmentHistory)) rec.amendmentHistory = [];
        rec.amendmentHistory.unshift(auditEntry);
        delete rec.pendingAmendment;
        rec.updatedAt = booking.updatedAt;
      }

      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `amend_rej_${auditEntry.id}`,
        bookingId: booking.id,
        bookingCode: booking.code,
        title: 'لم يتم قبول طلب التعديل ⚠️',
        text: `نأسف، تعذر تعديل الحجز (${booking.code}): ${reason}. حجزك الأصلي ما زال قائمًا كما هو.`,
        type: 'warning'
      });

      saveBookingsToDisk();
      saveNotificationsToDisk();
      broadcastEvent('booking_amend_updated', { salonId, bookingId: booking.id, status: 'rejected', reason, state: db });
      return sendJson(res, 200, { ok: true, booking, receptionBooking: rec, auditEntry, state: db });
    });
  }

  // Operator Accept Booking Endpoint
  if (method === 'POST' && pathname === '/api/reception/approve') {
    const body = await parseBody(req);
    const id = body.id;
    const item = (db.receptionBookings || []).find(x => x.code === id || x.id === id || x.id === Number(id));
    if (!item) return sendJson(res, 404, { ok: false, error: 'الطلب غير موجود' });

    if (!requireWorkshopAccess(req, res, item.salonId)) return;

    return withSalonLock(item.salonId || 'taj_al_aroos', async () => {
      if (item.status === 'confirmed' || item.status === 'in_service' || item.status === 'completed') {
        return sendJson(res, 400, { ok: false, error: 'تم قبول وتأكيد هذا الحجز مسبقاً' });
      }
      if (item.status === 'cancelled' || item.status === 'rejected') {
        return sendJson(res, 409, { ok: false, error: 'لا يمكن قبول حجز ملغي أو مرفوض' });
      }
      const reqDepAmt = Number(item.requiredDeposit || 0);
      const curPaidAmt = Number(item.amountPaid || 0);
      const isPayVerified = item.paymentStatus === 'paid_verified' || item.paymentStatus === 'paid' || (reqDepAmt > 0 && curPaidAmt >= reqDepAmt);
      if (reqDepAmt > 0 && !isPayVerified) {
        return sendJson(res, 400, {
          ok: false,
          code: 'deposit_not_verified',
          error: 'لا يمكن اعتماد الحجز قبل مراجعة وقبول إثبات دفع المقدم المطلوب'
        });
      }

      item.status = 'confirmed'; // Accepted
      item.statusLabel = 'مقبول';
      item.acceptedAt = new Date().toISOString();

      // Synchronize customer booking
      if (item.linkedBookingId || item.code) {
        const b = (db.myBookingsList || []).find(x => x.id === item.linkedBookingId || x.code === item.code);
        if (b) {
          b.status = 'confirmed';
          b.statusLabel = 'تم قبول الحجز';
          b.acceptedAt = item.acceptedAt;
        }
        if (db.activeBooking && (db.activeBooking.id === item.linkedBookingId || db.activeBooking.code === item.code)) {
          db.activeBooking.status = 'confirmed';
          db.activeBooking.statusLabel = 'تم قبول الحجز';
        }
      }
      syncSalonQueueState(item.salonId);

      // Customer Notification (Real in-app notification saved in DB with dedupe)
      const custNotif = pushNotification({
        id: `n_cust_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        dedupeKey: `approve_${item.id}`,
        recipientRole: 'customer',
        bookingId: item.linkedBookingId || item.id,
        bookingCode: item.code || item.id,
        turnNumber: item.turnNumber,
        salonName: item.salonName || 'تاج العروس',
        title: 'تم قبول حجزك بنجاح! 🎉',
        text: `تم قبول حجزك بنجاح! وافق المشغل على حجزك، رقم دورك هو (${item.turnNumber}).`,
        type: 'booking_accepted'
      });

      saveBookingsToDisk();

      // Real-Time Broadcast
      broadcastEvent('booking_accepted', {
        bookingId: item.linkedBookingId,
        bookingCode: item.code || item.id,
        turnNumber: item.turnNumber,
        salonId: item.salonId,
        salonName: item.salonName,
        item,
        notification: custNotif,
        state: db
      });

      return sendJson(res, 200, { ok: true, item, notification: custNotif, state: buildScopedStateForRequest(req) });
    });
  }

  // Operator Reject Booking Endpoint
  if (method === 'POST' && pathname === '/api/reception/reject') {
    const body = await parseBody(req);
    const id = body.id;
    const item = (db.receptionBookings || []).find(x => x.code === id || x.id === id || x.id === Number(id));
    if (!item) return sendJson(res, 404, { ok: false, error: 'الطلب غير موجود' });

    if (!requireWorkshopAccess(req, res, item.salonId)) return;

    const rejectionReason = (body.reason || 'نعتذر، المشغل مكتمل حالياً ولا يمكن استقبال حجوزات جديدة').trim();
    item.status = 'rejected';
    item.statusLabel = 'مرفوض';
    item.rejectionReason = rejectionReason;
    item.rejectedAt = new Date().toISOString();

    // Synchronize customer booking
    if (item.linkedBookingId || item.code || item.id) {
      const b = (db.myBookingsList || []).find(x => x.id === item.linkedBookingId || x.code === item.code || x.code === item.id || x.id === item.id);
      if (b) {
        b.status = 'rejected';
        b.statusLabel = 'تم رفض الحجز';
        b.rejectionReason = rejectionReason;
        b.rejectedAt = item.rejectedAt;
      }
      if (db.activeBooking && (db.activeBooking.id === item.linkedBookingId || db.activeBooking.code === item.code || db.activeBooking.code === item.id || db.activeBooking.id === item.id)) {
        db.activeBooking.status = 'rejected';
        db.activeBooking.statusLabel = 'تم رفض الحجز';
        db.activeBooking.rejectionReason = rejectionReason;
      }
    }

    // Customer Rejection Notification (Real in-app notification saved in DB)
    const custNotif = {
      id: `n_cust_rej_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      recipientRole: 'customer',
      bookingId: item.linkedBookingId || item.id,
      bookingCode: item.code || item.id,
      turnNumber: item.turnNumber,
      salonName: item.salonName || 'المشغل',
      title: 'تحديث بشأن حجزك ⚠️',
      text: `نأسف، لم تتم الموافقة على حجزك لدى (${item.salonName || 'المشغل'}). السبب: ${rejectionReason}`,
      time: 'الآن',
      timestamp: Date.now(),
      read: false,
      type: 'booking_rejected'
    };

    if (!db.notifications) db.notifications = [];
    db.notifications.unshift(custNotif);

    saveBookingsToDisk();
    saveNotificationsToDisk();

    // Real-Time Broadcast
    broadcastEvent('booking_rejected', {
      bookingId: item.linkedBookingId,
      bookingCode: item.code || item.id,
      turnNumber: item.turnNumber,
      salonId: item.salonId,
      salonName: item.salonName,
      reason: rejectionReason,
      item,
      notification: custNotif,
      state: db
    });

    return sendJson(res, 200, { ok: true, item, notification: custNotif, state: db });
  }

  // Role-isolated Notifications GET endpoint
  if (method === 'GET' && pathname === '/api/notifications') {
    const u = new URL(req.url, 'http://localhost');
    const role = u.searchParams.get('role') || 'customer';
    const salonId = u.searchParams.get('salonId') || '';
    const adminAuth = authenticateAdminRequest(req);
    const custAuth = ensureCustomerSession(req);
    if (role === 'admin' && !adminAuth) {
      return sendJson(res, 401, { ok: false, code: 'auth_required', error: 'يرجى تسجيل الدخول للوصول إلى إشعارات الإدارة' });
    }
    if (role === 'operator') {
      if (!requireWorkshopAccess(req, res, salonId)) return;
    }
    const filtered = (db.notifications || []).filter(n => {
      if (role === 'admin') return n.recipientRole === 'admin';
      if (role === 'operator') return n.recipientRole === 'operator' && (!n.recipientSalonId || !salonId || n.recipientSalonId === salonId);
      return (n.recipientRole === 'customer' || !n.recipientRole) && (!n.customerSessionId || n.customerSessionId === custAuth.id || !!adminAuth);
    });
    return sendJson(res, 200, { ok: true, notifications: filtered, unreadCount: filtered.filter(n => !n.read).length });
  }

  // Save Sound & Notification Settings
  if (method === 'POST' && pathname === '/api/sound-settings') {
    const body = await parseBody(req);
    db.soundSettings = {
      ...(db.soundSettings || {}),
      bookingChimeEnabled: typeof body.bookingChimeEnabled === 'boolean' ? body.bookingChimeEnabled : (db.soundSettings?.bookingChimeEnabled !== false),
      offersAlertEnabled: typeof body.offersAlertEnabled === 'boolean' ? body.offersAlertEnabled : (db.soundSettings?.offersAlertEnabled !== false),
      browserPushEnabled: typeof body.browserPushEnabled === 'boolean' ? body.browserPushEnabled : (db.soundSettings?.browserPushEnabled !== false),
      volume: typeof body.volume === 'number' ? Math.max(0, Math.min(1, body.volume)) : (db.soundSettings?.volume ?? 0.7)
    };
    return sendJson(res, 200, { ok: true, soundSettings: db.soundSettings, state: db });
  }

  // Mark notifications as read endpoint (with role & salon isolation)
  if (method === 'POST' && pathname === '/api/notifications/mark-read') {
    const body = await parseBody(req);
    if (!db.notifications) db.notifications = [];
    const role = body.role;
    const salonId = body.salonId;
    const canAccess = (n) => {
      if (!role) return true;
      if (role === 'admin') return n.recipientRole === 'admin';
      if (role === 'operator') return n.recipientRole === 'operator' && (!salonId || !n.recipientSalonId || n.recipientSalonId === salonId);
      return n.recipientRole === 'customer' || !n.recipientRole;
    };

    if (body.all) {
      db.notifications.forEach(n => {
        if (canAccess(n)) n.read = true;
      });
    } else if (body.id) {
      const target = db.notifications.find(n => n.id === body.id);
      if (target) {
        if (!canAccess(target)) {
          return sendJson(res, 403, { ok: false, error: 'غير مصرح بتعديل هذا الإشعار 🔒' });
        }
        target.read = true;
      }
    }
    saveNotificationsToDisk();
    return sendJson(res, 200, { ok: true, notifications: db.notifications, state: db });
  }

  // Helper: map internal status to separated Booking Status & Queue Status
  function deriveSeparatedStatuses(rawStatus) {
    if (rawStatus === 'pending' || rawStatus === 'pending_approval') {
      return { bookingStatus: 'pending', queueStatus: 'waiting' };
    }
    if (rawStatus === 'rejected') {
      return { bookingStatus: 'rejected', queueStatus: 'cancelled' };
    }
    if (rawStatus === 'cancelled') {
      return { bookingStatus: 'cancelled', queueStatus: 'cancelled' };
    }
    if (rawStatus === 'in_service') {
      return { bookingStatus: 'accepted', queueStatus: 'in_progress' };
    }
    if (rawStatus === 'skipped') {
      return { bookingStatus: 'accepted', queueStatus: 'skipped' };
    }
    if (rawStatus === 'completed') {
      return { bookingStatus: 'accepted', queueStatus: 'completed' };
    }
    return { bookingStatus: 'accepted', queueStatus: 'waiting' };
  }

  // Helper: Single Source of Truth for queue order, current serving turn, remaining customers, and stage notifications per salon/session/date
  function syncSalonQueueState(salonId, { notify = true } = {}) {
    const QUEUE_STAGE_MESSAGES = {
      queue_5: { title: 'اقترب دورك 🌸', text: '🌸 دورك قرب، باقي قبلك 5' },
      queue_4: { title: 'اقترب دورك 💕', text: '💕 قربنا أكثر، باقي قبلك 4' },
      queue_3: { title: 'استعدّي لدورك 🎀', text: '🎀 استعدّي، باقي قبلك 3' },
      queue_2: { title: 'اقتربتِ جداً 🌷', text: '🌷 شوي ويجي دورك، باقي 2' },
      queue_1: { title: 'أنتِ التالية 💗', text: '💗 أنتِ التالية، جهّزي نفسك' },
      queue_turn: { title: 'جاء دورك الآن! ✨', text: '✨ جاء دورك! ننتظرك 🎀' }
    };
    const sId = salonId || 'taj_al_aroos';
    const activeSession = getActiveQueueSession(sId);
    const defaultDateKey = getCairoNowInfo().isoDate;
    const allSalonBookings = (db.receptionBookings || []).filter(
      b => !b.isGift && (b.salonId || 'taj_al_aroos') === sId && (!b.queueSessionId || b.queueSessionId === activeSession.id)
    );

    // Group active queues by appointment date so different days/sessions never mix
    const queuesByDate = new Map();
    allSalonBookings.forEach(b => {
      const dk = b.isoDate || defaultDateKey;
      if (!queuesByDate.has(dk)) queuesByDate.set(dk, []);
      queuesByDate.get(dk).push(b);
    });

    const dateQueueMap = new Map();
    for (const [dk, list] of queuesByDate.entries()) {
      const inSrv = list.filter(b => b.status === 'in_service').sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999));
      const conf = list.filter(b => b.status === 'confirmed').sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999));
      dateQueueMap.set(dk, { inServiceItems: inSrv, confirmedItems: conf, queue: [...inSrv, ...conf] });
    }

    const todayEntry = dateQueueMap.get(defaultDateKey) || Array.from(dateQueueMap.values())[0] || { inServiceItems: [], confirmedItems: [], queue: [] };
    const salonQueue = todayEntry.queue;
    const inServiceItems = todayEntry.inServiceItems;
    const confirmedItems = todayEntry.confirmedItems;

    const currentItem = inServiceItems[0] || confirmedItems[0] || null;
    const lastCompleted = !currentItem
      ? allSalonBookings
          .filter(b => b.status === 'completed')
          .sort((a, b) => (b.turnNumber || 0) - (a.turnNumber || 0))[0]
      : null;
    const currentServing = currentItem
      ? currentItem.turnNumber
      : (lastCompleted ? lastCompleted.turnNumber : null);

    // Update each booking in receptionBookings, myBookingsList, and activeBooking
    const seenBookingKeys = new Set();
    (db.receptionBookings || []).forEach(rec => {
      if (rec.isGift || (rec.salonId || 'taj_al_aroos') !== sId) return;
      const bKey = String(rec.code || rec.id);
      if (seenBookingKeys.has(bKey)) return;
      seenBookingKeys.add(bKey);

      if (rec.turnNumber && !rec.originalTurnNumber) {
        rec.originalTurnNumber = rec.turnNumber;
      } else if (rec.originalTurnNumber && rec.turnNumber !== rec.originalTurnNumber) {
        rec.turnNumber = rec.originalTurnNumber;
      }
      if (!rec.queueId) {
        rec.queueId = `q_${sId}_${rec.code || rec.id}`;
      }

      const dk = rec.isoDate || defaultDateKey;
      const dq = dateQueueMap.get(dk)?.queue || [];
      const sep = deriveSeparatedStatuses(rec.status);
      rec.bookingStatus = sep.bookingStatus;
      rec.queueStatus = sep.queueStatus;
      rec.currentServing = currentServing;
      rec.currentServingNumber = currentServing;

      if (rec.status === 'in_service') {
        rec.queuePosition = 1;
        rec.waitingAhead = 0;
      } else if (rec.status === 'confirmed') {
        const idx = dq.findIndex(q => q.id === rec.id || (q.code && q.code === rec.code));
        rec.queuePosition = idx >= 0 ? idx + 1 : null;
        rec.waitingAhead = idx >= 0 ? idx : null;
      } else {
        // Skipped, pending, pending_approval, completed, cancelled, rejected do NOT get a misleading 0!
        rec.queuePosition = null;
        rec.waitingAhead = null;
      }

      // Smart Queue Stage Notifications (5 -> 4 -> 3 -> 2 -> 1 -> turn) with permanent per-booking/session/date idempotency
      if (notify && (!rec.queueSessionId || rec.queueSessionId === activeSession.id)) {
        let stage = null;
        if (rec.status === 'in_service') {
          stage = 'queue_turn';
        } else if (rec.status === 'confirmed' && rec.waitingAhead !== null && rec.waitingAhead >= 1 && rec.waitingAhead <= 5) {
          stage = `queue_${rec.waitingAhead}`;
        }
        if (stage && QUEUE_STAGE_MESSAGES[stage]) {
          if (!rec.sentQueueStages || typeof rec.sentQueueStages !== 'object') rec.sentQueueStages = {};
          const sessionKey = rec.queueSessionId || activeSession.id;
          const dedupeKey = `qnotif:${sId}:${sessionKey}:${dk}:${rec.code || rec.id}:${stage}`;
          if (!rec.sentQueueStages[stage]) {
            const msg = QUEUE_STAGE_MESSAGES[stage];
            const deliveryStatus = stage === 'queue_turn' ? 'delivered' : 'sent';
            pushNotification({
              recipientRole: 'customer',
              recipientId: rec.customerPhone || rec.phone || rec.linkedBookingId || rec.id,
              recipientSalonId: sId,
              salonId: sId,
              customerPhone: rec.customerPhone || rec.phone || '',
              bookingId: rec.linkedBookingId || rec.id,
              bookingCode: rec.code,
              turnNumber: rec.turnNumber,
              queueStage: stage,
              queueSessionId: sessionKey,
              isoDate: dk,
              waitingAhead: rec.waitingAhead,
              deliveryStatus,
              persistentDedupe: true,
              dedupeKey,
              title: msg.title,
              text: msg.text,
              type: 'chime'
            });
            rec.sentQueueStages[stage] = { dedupeKey, sentAt: new Date().toISOString(), status: deliveryStatus };
            rec.lastQueueStageNotified = stage;
          }
        }
      }
    });

    if (!db.salonQueueSnapshots) db.salonQueueSnapshots = {};
    db.salonQueueSnapshots[sId] = {
      salonId: sId,
      currentServing,
      currentBookingId: currentItem ? currentItem.id : null,
      currentBookingCode: currentItem ? (currentItem.code || currentItem.id) : null,
      totalWaiting: confirmedItems.length,
      activeQueueCodes: salonQueue.map(q => q.code || q.id),
      activeSession: activeSession ? { ...activeSession } : null,
      updatedAt: new Date().toISOString()
    };

    (db.myBookingsList || []).forEach(mb => {
      if ((mb.salonId || 'taj_al_aroos') !== sId) return;
      const rec = (db.receptionBookings || []).find(r => r.linkedBookingId === mb.id || (mb.code && r.code === mb.code) || String(r.id) === String(mb.id));
      if (rec) {
        mb.status = rec.status;
        mb.statusLabel = rec.statusLabel;
        mb.bookingStatus = rec.bookingStatus;
        mb.queueStatus = rec.queueStatus;
        mb.currentServing = currentServing;
        mb.currentServingNumber = currentServing;
        mb.waitingAhead = rec.waitingAhead;
        mb.queuePosition = rec.queuePosition;
        mb.queueId = rec.queueId;
      }
    });

    if (db.activeBooking && (db.activeBooking.salonId || 'taj_al_aroos') === sId) {
      db.activeBooking.currentServingNumber = currentServing;
      db.activeBooking.currentServing = currentServing;
      const rec = (db.receptionBookings || []).find(r => r.linkedBookingId === db.activeBooking.id || (db.activeBooking.code && r.code === db.activeBooking.code) || String(r.id) === String(db.activeBooking.id));
      if (rec) {
        db.activeBooking.status = rec.status;
        db.activeBooking.statusLabel = rec.statusLabel;
        db.activeBooking.bookingStatus = rec.bookingStatus;
        db.activeBooking.queueStatus = rec.queueStatus;
        db.activeBooking.waitingAhead = rec.waitingAhead;
        db.activeBooking.queuePosition = rec.queuePosition;
        db.activeBooking.queueId = rec.queueId;
      }
    }
    return { salonQueue, currentItem, currentServing };
  }

  function appendQueueAudit(item, action, details) {
    const entry = {
      action,
      actor: 'موظف الاستقبال',
      timestamp: new Date().toISOString(),
      details: details || ''
    };
    if (!Array.isArray(item.auditLog)) item.auditLog = [];
    item.auditLog.unshift(entry);
    if (!Array.isArray(db.queueAuditLog)) db.queueAuditLog = [];
    db.queueAuditLog.unshift({ bookingId: item.id, code: item.code, turnNumber: item.turnNumber, salonId: item.salonId, ...entry });
  }

  function syncCustomerBookingStatus(item, status, statusLabel) {
    const itemSalon = item.salonId || 'taj_al_aroos';
    if (
      db.activeBooking &&
      (db.activeBooking.salonId || 'taj_al_aroos') === itemSalon &&
      (
        (item.linkedBookingId && db.activeBooking.id === item.linkedBookingId) ||
        (item.code && db.activeBooking.code === item.code) ||
        String(db.activeBooking.id) === String(item.id)
      )
    ) {
      db.activeBooking.status = status;
      db.activeBooking.statusLabel = statusLabel;
    }
    const mb = (db.myBookingsList || []).find(b =>
      (b.salonId || 'taj_al_aroos') === itemSalon &&
      (
        (item.linkedBookingId && b.id === item.linkedBookingId) ||
        (item.code && b.code === item.code) ||
        String(b.id) === String(item.id)
      )
    );
    if (mb) {
      mb.status = status;
      mb.statusLabel = statusLabel;
    }
  }

  if (method === 'POST' && pathname === '/api/reception/queue/start') {
    const body = await parseBody(req);
    const salonId = body.salonId || 'taj_al_aroos';
    const item = db.receptionBookings.find(x => !x.isGift && (String(x.id) === String(body.id) || (x.code && x.code === String(body.id))));
    if (!item) return sendJson(res, 404, { ok: false, error: 'السجل غير موجود' });
    if ((item.salonId || 'taj_al_aroos') !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بإدارة أدوار مشغل آخر 🔒' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId || salonId)) return;
    if (!requireWorkshopAccess(req, res, item.salonId || salonId)) return;
    if (item.status === 'in_service') {
      return sendJson(res, 400, { ok: false, error: 'هذا العميل قيد الخدمة حالياً بالفعل' });
    }
    if (item.status !== 'confirmed') {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن بدء الخدمة إلا لدور مؤكد في قائمة الانتظار' });
    }
    const activeCurrent = db.receptionBookings.find(x => !x.isGift && (x.salonId || 'taj_al_aroos') === salonId && x.status === 'in_service' && x.id !== item.id);
    if (activeCurrent) {
      return sendJson(res, 400, { ok: false, error: `يوجد دور حالي قيد الخدمة (#${activeCurrent.turnNumber}) — يرجى إنهاؤه أو تخطيه مؤقتاً أولاً` });
    }

    item.status = 'in_service';
    item.statusLabel = 'جاري تقديم الخدمة ✨';
    item.startedAt = new Date().toISOString();
    appendQueueAudit(item, 'start_service', 'بدء تقديم الخدمة');
    syncCustomerBookingStatus(item, 'in_service', 'جاري تقديم الخدمة');
    syncSalonQueueState(salonId);
    saveBookingsToDisk();
    broadcastEvent('queue_updated', { salonId, action: 'start', bookingId: item.id, state: db });
    return sendJson(res, 200, { ok: true, item, state: db });
  }

  if (method === 'POST' && pathname === '/api/reception/skip') {
    const body = await parseBody(req);
    const salonId = body.salonId;
    const item = db.receptionBookings.find(x => String(x.id) === String(body.id) || (x.code && x.code === String(body.id)));
    if (!item) return sendJson(res, 404, { ok: false, error: 'السجل غير موجود' });
    if (salonId && (item.salonId || 'taj_al_aroos') !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بإدارة أدوار مشغل آخر 🔒' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId || 'taj_al_aroos')) return;
    if (item.status === 'skipped') {
      return sendJson(res, 200, { ok: true, idempotent: true, item, state: db });
    }
    if (item.status === 'completed' || item.status === 'cancelled' || item.status === 'rejected') {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن تخطي دور مكتمل أو ملغي' });
    }

    const sId = item.salonId || 'taj_al_aroos';
    const wasCurrent = item.status === 'in_service';
    const fixedTurn = item.originalTurnNumber || item.turnNumber;
    item.originalTurnNumber = fixedTurn;
    item.turnNumber = fixedTurn;
    item.skipCount = (item.skipCount || 0) + 1;
    item.status = 'skipped';
    item.statusLabel = 'تم تخطيه مؤقتاً ⏭️';
    item.skippedAt = new Date().toISOString();
    appendQueueAudit(item, 'skip_temporary', `تخطي مؤقت مع الاحتفاظ برقم الدور (#${fixedTurn})`);
    syncCustomerBookingStatus(item, 'skipped', 'تم تخطي دورك مؤقتاً');

    // If skipped item was current, promote next waiting item in same salon
    if (wasCurrent) {
      const nextWaiting = db.receptionBookings
        .filter(b => !b.isGift && (b.salonId || 'taj_al_aroos') === sId && b.status === 'confirmed')
        .sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999))[0];
      if (nextWaiting) {
        nextWaiting.status = 'in_service';
        nextWaiting.statusLabel = 'جاري تقديم الخدمة ✨';
        nextWaiting.startedAt = new Date().toISOString();
        syncCustomerBookingStatus(nextWaiting, 'in_service', 'جاري تقديم الخدمة');
      }
    }
    syncSalonQueueState(sId);

    pushNotification({
      recipientRole: 'customer',
      dedupeKey: `queue_skip_${item.id}_${item.skipCount}`,
      title: 'تم تخطي دورك مؤقتاً ⏭️',
      text: `تم تخطي دورك (#${item.turnNumber}) مؤقتاً، وسيتم استدعاؤك لاحقاً دون إلغاء حجزك.`,
      bookingId: item.linkedBookingId || item.id,
      bookingCode: item.code,
      turnNumber: item.turnNumber,
      type: 'chime'
    });
    saveBookingsToDisk();
    broadcastEvent('queue_updated', { salonId: sId, action: 'skip', bookingId: item.id, state: db });
    return sendJson(res, 200, { ok: true, item, state: db });
  }

  if (method === 'POST' && pathname === '/api/reception/restore') {
    const body = await parseBody(req);
    const salonId = body.salonId;
    const item = db.receptionBookings.find(x => String(x.id) === String(body.id) || (x.code && x.code === String(body.id)));
    if (!item) return sendJson(res, 404, { ok: false, error: 'السجل غير موجود' });
    if (salonId && (item.salonId || 'taj_al_aroos') !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بإدارة أدوار مشغل آخر 🔒' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId || 'taj_al_aroos')) return;
    if (!requireWorkshopAccess(req, res, item.salonId || 'taj_al_aroos')) return;
    if (item.status === 'confirmed') {
      return sendJson(res, 200, { ok: true, idempotent: true, item, state: db });
    }
    if (item.status !== 'skipped') {
      return sendJson(res, 400, { ok: false, error: 'هذا الدور ليس في قائمة التخطي المؤقت' });
    }

    const sId = item.salonId || 'taj_al_aroos';
    const fixedTurn = item.originalTurnNumber || item.turnNumber;
    item.originalTurnNumber = fixedTurn;
    item.turnNumber = fixedTurn;
    item.restoreCount = (item.restoreCount || 0) + 1;
    item.status = 'confirmed';
    item.statusLabel = 'في الانتظار (أعيد للدور)';
    item.restoredAt = new Date().toISOString();
    appendQueueAudit(item, 'restore_to_queue', `إعادة إلى قائمة الانتظار بنفس رقم الدور (#${fixedTurn})`);
    syncCustomerBookingStatus(item, 'confirmed', 'في قائمة الانتظار');
    syncSalonQueueState(sId);

    pushNotification({
      recipientRole: 'customer',
      dedupeKey: `queue_restore_${item.id}_${item.restoreCount}`,
      title: 'تمت إعادة دورك للانتظار ✅',
      text: `تمت إعادة دورك (#${item.turnNumber}) إلى قائمة الانتظار بنفس رقمك الأصلي.`,
      bookingId: item.linkedBookingId || item.id,
      bookingCode: item.code,
      turnNumber: item.turnNumber,
      type: 'chime'
    });
    saveBookingsToDisk();
    broadcastEvent('queue_updated', { salonId: sId, action: 'restore', bookingId: item.id, state: db });
    return sendJson(res, 200, { ok: true, item, state: db });
  }

  if (method === 'POST' && pathname === '/api/reception/queue/complete') {
    const body = await parseBody(req);
    const salonId = body.salonId || 'taj_al_aroos';
    const item = body.id
      ? db.receptionBookings.find(x => !x.isGift && (String(x.id) === String(body.id) || (x.code && x.code === String(body.id))))
      : db.receptionBookings.find(x => !x.isGift && (x.salonId || 'taj_al_aroos') === salonId && x.status === 'in_service');
    if (!item) return sendJson(res, 404, { ok: false, error: 'لا يوجد دور حالي لإنهائه' });
    if ((item.salonId || 'taj_al_aroos') !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بإدارة أدوار مشغل آخر 🔒' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId || salonId)) return;
    if (item.status === 'completed') {
      return sendJson(res, 400, { ok: false, error: 'تم إنهاء هذا الدور مسبقاً' });
    }

    item.status = 'completed';
    item.statusLabel = 'مكتمل ✅';
    item.completedAt = new Date().toISOString();
    appendQueueAudit(item, 'complete_service', 'إنهاء الخدمة');
    syncCustomerBookingStatus(item, 'completed', 'تم الانتهاء من الخدمة ✅');

    pushNotification({
      recipientRole: 'customer',
      dedupeKey: `queue_complete_${item.id}`,
      title: 'تم الانتهاء من الخدمة ✅',
      text: `تم الانتهاء من خدمتك (رقم الدور #${item.turnNumber}) بنجاح! نتمنى لكِ يوماً سعيداً 🌸`,
      bookingId: item.linkedBookingId || item.id,
      bookingCode: item.code,
      turnNumber: item.turnNumber,
      type: 'chime'
    });

    // Auto-advance to next waiting turn in same salon if requested
    let nextItem = null;
    if (body.autoNext !== false) {
      nextItem = db.receptionBookings
        .filter(b => !b.isGift && (b.salonId || 'taj_al_aroos') === salonId && b.status === 'confirmed')
        .sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999))[0] || null;
      if (nextItem) {
        nextItem.status = 'in_service';
        nextItem.statusLabel = 'جاري تقديم الخدمة ✨';
        nextItem.startedAt = new Date().toISOString();
        syncCustomerBookingStatus(nextItem, 'in_service', 'جاري تقديم الخدمة');
      }
    }
    syncSalonQueueState(salonId);
    saveBookingsToDisk();
    broadcastEvent('queue_updated', { salonId, action: 'complete', bookingId: item.id, nextId: nextItem ? nextItem.id : null, state: db });
    return sendJson(res, 200, { ok: true, item, nextItem, state: db });
  }

  // Workshop: Reset Queue & Start a New Queue Session (Atomic, Per-Salon, Preserves Bookings)
  if (method === 'POST' && pathname === '/api/reception/queue/reset') {
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    if (!salonId) return sendJson(res, 400, { ok: false, error: 'معرف المشغل مطلوب' });
    if (body.operatorSalonId && body.operatorSalonId !== salonId) {
      return sendJson(res, 403, { ok: false, code: 'forbidden_cross_workshop', error: 'غير مصرح بإعادة ضبط أدوار مشغل آخر 🔒' });
    }
    const salon = (db.salons || []).find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salonId)) return;

    const startNum = Number(body.startNumber);
    if (!Number.isInteger(startNum) || startNum < 1) {
      return sendJson(res, 400, {
        ok: false,
        code: 'invalid_start_number',
        error: 'يرجى إدخال رقم بداية صحيح موجب يبدأ من 1 فأعلى (لا يُسمح بالصفر أو الأرقام السالبة)'
      });
    }

    return withSalonLock(salonId, async () => {
      const idemKey = body.idempotencyKey ? `${salonId}_${body.idempotencyKey}` : null;
      if (idemKey && processedQueueResetKeys.has(idemKey)) {
        return sendJson(res, 409, { ok: false, code: 'duplicate_reset', error: 'تم تنفيذ عملية إعادة الضبط بالفعل — يرجى عدم التكرار' });
      }

      const oldSession = getActiveQueueSession(salonId);
      const activeTurns = (db.receptionBookings || []).filter(b =>
        !b.isGift &&
        (b.salonId || 'taj_al_aroos') === salonId &&
        (!b.queueSessionId || b.queueSessionId === oldSession.id) &&
        ['in_service', 'confirmed', 'pending', 'pending_approval', 'skipped'].includes(b.status)
      );

      if (activeTurns.length > 0 && !body.forceWithActiveQueue) {
        return sendJson(res, 409, {
          ok: false,
          code: 'active_queue_exists',
          activeCount: activeTurns.length,
          error: `يوجد حالياً ${activeTurns.length} أدوار نشطة أو قيد الانتظار في الدورة الحالية. يرجى معالجتها أو تأكيد فتح دورة جديدة مع الإبقاء على الحجوزات الحالية.`
        });
      }

      const nowIso = new Date().toISOString();
      const oldLastIssued = oldSession.lastIssuedNumber || 0;
      oldSession.status = 'closed';
      oldSession.closedAt = nowIso;

      const newSession = {
        id: `qs_${salonId}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        salonId,
        startNumber: startNum,
        lastIssuedNumber: 0,
        startedAt: nowIso,
        closedAt: null,
        status: 'active'
      };
      if (!Array.isArray(db.queueSessions)) db.queueSessions = [];
      db.queueSessions.unshift(newSession);

      if (!db.salonQueueCounters) db.salonQueueCounters = {};
      db.salonQueueCounters[salonId] = startNum - 1;

      if (!Array.isArray(db.queueResetLogs)) db.queueResetLogs = [];
      db.queueResetLogs.unshift({
        id: `qreset_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        salonId,
        salonName: salon.name,
        oldSessionId: oldSession.id,
        newSessionId: newSession.id,
        oldLastIssued,
        newStartNumber: startNum,
        activeTurnsAtReset: activeTurns.length,
        actorName: (body.actorName || salon.name || 'إدارة المشغل').trim(),
        timestamp: nowIso
      });

      if (idemKey) {
        processedQueueResetKeys.set(idemKey, Date.now());
        setTimeout(() => processedQueueResetKeys.delete(idemKey), 10000);
      }

      syncSalonQueueState(salonId);
      saveBookingsToDisk();
      broadcastEvent('queue_reset', { salonId, newSession, state: db });
      return sendJson(res, 200, { ok: true, session: newSession, oldSession, activeTurnsPreserved: activeTurns.length, state: db });
    });
  }

  if (method === 'POST' && pathname === '/api/reception/queue/cancel') {
    const body = await parseBody(req);
    const salonId = body.salonId || 'taj_al_aroos';
    const item = db.receptionBookings.find(x => !x.isGift && (String(x.id) === String(body.id) || (x.code && x.code === String(body.id))));
    if (!item) return sendJson(res, 404, { ok: false, error: 'السجل غير موجود' });
    if ((item.salonId || 'taj_al_aroos') !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بإلغاء أدوار مشغل آخر 🔒' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId || salonId)) return;
    if (item.status === 'cancelled' || item.status === 'completed') {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن إلغاء دور مكتمل أو ملغي مسبقاً' });
    }

    item.status = 'cancelled';
    item.statusLabel = 'ملغي ❌';
    item.cancelledAt = new Date().toISOString();
    appendQueueAudit(item, 'cancel_turn', 'إلغاء الدور من الاستقبال');
    syncCustomerBookingStatus(item, 'cancelled', 'تم إلغاء الدور');
    syncSalonQueueState(salonId);

    pushNotification({
      recipientRole: 'customer',
      dedupeKey: `queue_cancel_${item.id}`,
      title: 'تم إلغاء الدور ❌',
      text: `تم إلغاء دورك رقم (#${item.turnNumber}) لدى المشغل.`,
      bookingId: item.linkedBookingId || item.id,
      bookingCode: item.code,
      turnNumber: item.turnNumber,
      type: 'chime'
    });
    saveBookingsToDisk();
    broadcastEvent('queue_updated', { salonId, action: 'cancel', bookingId: item.id, state: db });
    return sendJson(res, 200, { ok: true, item, state: db });
  }

  if (method === 'POST' && pathname === '/api/reception/advance-queue') {
    const body = await parseBody(req);
    const salonId = body.salonId || 'taj_al_aroos';
    if (!requireWorkshopAccess(req, res, salonId)) return;
    const currentInService = db.receptionBookings.find(x => !x.isGift && (x.salonId || 'taj_al_aroos') === salonId && x.status === 'in_service');
    if (currentInService) {
      currentInService.status = 'completed';
      currentInService.statusLabel = 'مكتمل ✅';
      currentInService.completedAt = new Date().toISOString();
      appendQueueAudit(currentInService, 'complete_service', 'إنهاء الخدمة والانتقال للتالي');
      syncCustomerBookingStatus(currentInService, 'completed', 'تم الانتهاء من الخدمة ✅');
    }
    const nextWaiting = db.receptionBookings
      .filter(b => !b.isGift && (b.salonId || 'taj_al_aroos') === salonId && b.status === 'confirmed')
      .sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999))[0] || null;
    if (nextWaiting) {
      nextWaiting.status = 'in_service';
      nextWaiting.statusLabel = 'جاري تقديم الخدمة ✨';
      nextWaiting.startedAt = new Date().toISOString();
      syncCustomerBookingStatus(nextWaiting, 'in_service', 'جاري تقديم الخدمة');
    }
    const synced = syncSalonQueueState(salonId);
    saveBookingsToDisk();
    broadcastEvent('queue_updated', { salonId, action: 'advance', state: db });
    return sendJson(res, 200, { ok: true, chimeTriggered: false, currentServing: synced.currentServing, state: db });
  }

  if (method === 'POST' && pathname === '/api/reception/settings') {
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId || 'taj_al_aroos';
    if (!requireWorkshopAccess(req, res, salonId)) return;
    const targetSalon = db.salons.find(s => s.id === salonId);
    if (typeof body.giftsPaused === 'boolean') {
      db.giftsPaused = body.giftsPaused;
      if (targetSalon) targetSalon.giftsEnabled = !body.giftsPaused;
    }
    if (typeof body.salonOpen === 'boolean') {
      if (targetSalon) {
        targetSalon.isOpen = body.salonOpen;
        targetSalon.isTemporarilyClosed = !body.salonOpen;
        saveSalonsToDisk();
      }
      if (!targetSalon || salonId === db.activeOperatorSalonId) {
        db.salonOpen = body.salonOpen;
      }
    }
    if (body.depositPolicy && targetSalon) {
      const dp = body.depositPolicy;
      const type = ['none', 'fixed', 'percentage', 'full'].includes(dp.type) ? dp.type : 'none';
      const amount = Number(dp.amount) || 0;
      const percentage = Number(dp.percentage) || 0;
      if (type === 'fixed' && amount < 0) {
        return sendJson(res, 400, { ok: false, error: 'مبلغ المقدم الثابت يجب أن يكون صفراً أو أكبر' });
      }
      if (type === 'percentage' && (percentage <= 0 || percentage > 100)) {
        return sendJson(res, 400, { ok: false, error: 'نسبة المقدم يجب أن تكون بين 1% و 100%' });
      }
      targetSalon.depositPolicy = {
        type,
        amount: type === 'fixed' ? amount : 0,
        percentage: type === 'percentage' ? percentage : (type === 'full' ? 100 : 0),
        updatedAt: new Date().toISOString()
      };
      saveSalonsToDisk();
    }
    if (body.paymentSettings && targetSalon) {
      const ps = body.paymentSettings;
      const paymentMethod = ['bank_transfer', 'stc_pay', 'mada', 'other'].includes(ps.paymentMethod) ? ps.paymentMethod : 'bank_transfer';
      const accountHolder = String(ps.accountHolder || '').trim();
      const bankName = String(ps.bankName || '').trim();
      const iban = String(ps.iban || '').replace(/\s+/g, '').toUpperCase();
      const accountNumber = String(ps.accountNumber || '').trim();
      const otherMethodDetails = String(ps.otherMethodDetails || '').trim();
      const instructions = String(ps.instructions || '').trim();
      const requiresDep = (targetSalon.depositPolicy && targetSalon.depositPolicy.type !== 'none') || ps.requireDeposit === true;
      if (requiresDep) {
        if (accountHolder.length < 2) {
          return sendJson(res, 400, { ok: false, error: 'يرجى إدخال اسم صاحب الحساب البنكي' });
        }
        if (paymentMethod === 'bank_transfer' && !iban && !accountNumber) {
          return sendJson(res, 400, { ok: false, error: 'يرجى إدخال رقم الآيبان (IBAN) أو رقم الحساب البنكي' });
        }
        if (paymentMethod !== 'bank_transfer' && !iban && !accountNumber && !otherMethodDetails) {
          return sendJson(res, 400, { ok: false, error: 'يرجى إدخال بيانات وسيلة الدفع المختارة' });
        }
        if (iban && !/^[A-Z0-9]{10,34}$/.test(iban)) {
          return sendJson(res, 400, { ok: false, error: 'صيغة رقم الآيبان (IBAN) غير صحيحة' });
        }
      }
      targetSalon.paymentSettings = {
        requireDeposit: requiresDep,
        paymentMethod,
        accountHolder,
        bankName,
        iban,
        accountNumber,
        otherMethodDetails,
        instructions,
        updatedAt: new Date().toISOString()
      };
      saveSalonsToDisk();
    }
    if (body.toggleEmpId) {
      const emp = db.employees.find(e => e.id === body.toggleEmpId);
      if (emp) emp.available = !emp.available;
    }
    if (body.serviceId && typeof body.newPrice === 'number') {
      const srv = db.services.find(s => s.id === body.serviceId);
      if (srv && body.newPrice >= 10) srv.price = body.newPrice;
    }
    if (targetSalon) {
      if (Array.isArray(body.closedDays)) { targetSalon.closedDays = body.closedDays; saveSalonsToDisk(); }
      if (Array.isArray(body.holidays)) { targetSalon.holidays = body.holidays; saveSalonsToDisk(); }
      if (Number(body.advanceWindowDays) >= 1) { targetSalon.advanceWindowDays = Math.floor(Number(body.advanceWindowDays)); saveSalonsToDisk(); }
      if (body.hours) { targetSalon.hours = String(body.hours).trim(); saveSalonsToDisk(); }
      if (body.workingHours) { targetSalon.workingHours = body.workingHours; saveSalonsToDisk(); }
    }
    broadcastEvent('salon_updated', { salonId, salon: targetSalon, state: db });
    broadcastEvent('slots_updated', { salonId });
    return sendJson(res, 200, { ok: true, salon: targetSalon, state: db });
  }

  // Customer submits deposit/full payment receipt for a booking (sets payment_pending_review, NOT paid!)
  if (method === 'POST' && pathname.match(/^\/api\/bookings\/[^/]+\/payment-submit$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const rec = db.receptionBookings.find(r => !r.isGift && (String(r.id) === id || r.code === id || r.linkedBookingId === id));
    const mb = db.myBookingsList.find(b => String(b.id) === id || b.code === id);
    if (!rec && !mb) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });

    const bookingRef = rec || mb;
    // Ownership check: prevent uploading proof for another customer's booking
    const reqCustomerPhone = String(body.customerPhone || '').trim();
    if (reqCustomerPhone && bookingRef.customerPhone && reqCustomerPhone !== String(bookingRef.customerPhone).trim()) {
      return sendJson(res, 403, { ok: false, code: 'forbidden_booking_owner', error: 'غير مصرح برفع إثبات دفع لحجز لا تملكه' });
    }
    if (bookingRef.paymentStatus === 'paid_verified' || bookingRef.paymentStatus === 'paid') {
      return sendJson(res, 409, { ok: false, code: 'already_verified', error: 'تم التحقق من دفع هذا الحجز واعتماده مسبقاً' });
    }

    const salonObj = (db.salons || []).find(s => s.id === bookingRef.salonId);
    const snapPayDetails = bookingRef.paymentPolicySnapshot?.paymentDetails || (salonObj ? getSalonPaymentConfig(salonObj) : null);
    if (Number(bookingRef.requiredDeposit || 0) > 0 && (!snapPayDetails || !snapPayDetails.isConfigured)) {
      return sendJson(res, 400, {
        ok: false,
        code: 'payment_settings_incomplete',
        error: 'بيانات التحويل البنكي للمشغل غير مكتملة حالياً — يرجى التواصل مع المشغل قبل رفع الإثبات'
      });
    }

    // Strict receipt file validation: reject Base64 data URLs and arbitrary external URLs
    const rawReceiptUrl = String(body.receiptUrl || body.transferImage || '').trim();
    if (!rawReceiptUrl || rawReceiptUrl.startsWith('data:') || !rawReceiptUrl.startsWith('/api/booking-receipts/')) {
      return sendJson(res, 400, {
        ok: false,
        code: 'invalid_receipt_url',
        error: 'يرجى رفع صورة إثبات الدفع عبر أداة الرفع المعتمدة أولاً'
      });
    }
    const safeReceiptFile = path.basename(decodeURIComponent(rawReceiptUrl.replace('/api/booking-receipts/', '').split('?')[0]));
    const fullReceiptPath = path.join(UPLOADS_BOOKING_RECEIPTS_DIR, safeReceiptFile);
    if (!fs.existsSync(fullReceiptPath)) {
      return sendJson(res, 400, { ok: false, code: 'receipt_file_missing', error: 'ملف إثبات الدفع غير موجود على الخادم — يرجى إعادة الرفع' });
    }

    const total = Number(bookingRef.totalAmount ?? bookingRef.totalPrice ?? 0);
    const alreadyPaid = Number(bookingRef.amountPaid || 0);
    const submittedAmt = Number(body.amount || bookingRef.requiredDeposit || total);
    if (submittedAmt <= 0 || alreadyPaid + submittedAmt > total) {
      return sendJson(res, 400, { ok: false, error: 'المبلغ المدخل غير صالح أو يتجاوز إجمالي قيمة الحجز المتبقية' });
    }

    const submittedAt = new Date().toISOString();
    const methodVal = body.paymentMethod || bookingRef.paymentMethod || 'bank_transfer';
    const cleanReceiptUrl = `/api/booking-receipts/${safeReceiptFile}`;
    const applySubmit = (obj) => {
      if (!obj) return;
      obj.paymentStatus = 'payment_pending_review';
      obj.pendingPaymentAmount = submittedAmt;
      obj.paymentMethod = methodVal;
      obj.receiptUrl = cleanReceiptUrl;
      obj.receiptFileName = safeReceiptFile;
      obj.transferImage = cleanReceiptUrl;
      obj.paymentProofSubmittedAt = submittedAt;
      obj.paymentRejectionReason = '';
    };
    applySubmit(rec);
    applySubmit(mb);
    if (db.activeBooking && (db.activeBooking.id === (mb && mb.id) || db.activeBooking.code === (rec && rec.code))) {
      applySubmit(db.activeBooking);
    }

    const bCode = (rec && rec.code) || (mb && mb.code) || id;
    const targetSalonId = bookingRef.salonId || 'taj_al_aroos';
    pushNotification({
      recipientRole: 'operator',
      recipientSalonId: targetSalonId,
      dedupeKey: `bk_pay_sub_${bCode}_${safeReceiptFile}`,
      title: '💳 إثبات دفع جديد بانتظار المراجعة',
      text: `أرسلت ${bookingRef.customerName || 'العميلة'} إثبات دفع بمبلغ ${submittedAmt} ريال للحجز ${bCode} — بانتظار المراجعة.`,
      bookingId: (mb && mb.id) || id,
      bookingCode: bCode,
      type: 'payment_verification'
    });
    saveBookingsToDisk();
    broadcastEvent('booking_payment_updated', { bookingId: id, salonId: targetSalonId, state: db });
    return sendJson(res, 200, { ok: true, paymentStatus: 'payment_pending_review', receiptUrl: cleanReceiptUrl, state: db });
  }

  // Operator confirms or rejects/refunds booking payment (ONLY way paymentStatus becomes paid_verified)
  if (method === 'POST' && pathname.match(/^\/api\/bookings\/[^/]+\/payment-confirm$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const salonId = String(body.salonId || '').trim();
    const rec = db.receptionBookings.find(r => !r.isGift && (String(r.id) === id || r.code === id || r.linkedBookingId === id));
    const mb = db.myBookingsList.find(b => String(b.id) === id || b.code === id);
    if (!rec && !mb) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
    const bookingRef = rec || mb;
    const targetSalonId = bookingRef.salonId || 'taj_al_aroos';
    if (!salonId || targetSalonId !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بمراجعة إثبات دفع لحجز مشغل آخر 🔒' });
    }
    if (!requireWorkshopAccess(req, res, targetSalonId)) return;

    const total = Number(bookingRef.totalAmount ?? bookingRef.totalPrice ?? 0);
    const prevPaid = Number(bookingRef.amountPaid || 0);
    const reviewedAt = new Date().toISOString();
    const reviewedBy = String(body.reviewedBy || 'موظف الاستقبال').trim();

    if (body.refund === true) {
      const applyRefund = (obj) => {
        if (!obj) return;
        obj.paymentStatus = 'refund_pending';
        obj.amountPaid = 0;
        obj.remainingAmount = total;
        obj.paymentReviewedBy = reviewedBy;
        obj.paymentReviewedAt = reviewedAt;
        if (!Array.isArray(obj.paymentTransactions)) obj.paymentTransactions = [];
        obj.paymentTransactions.unshift({ id: `tx_${Date.now()}`, type: 'refund', amount: prevPaid, status: 'refund_pending', reviewedBy, timestamp: reviewedAt });
      };
      applyRefund(rec);
      applyRefund(mb);
      if (db.activeBooking && (db.activeBooking.id === (mb && mb.id) || db.activeBooking.code === (rec && rec.code))) applyRefund(db.activeBooking);
      saveBookingsToDisk();
      broadcastEvent('booking_payment_updated', { bookingId: id, salonId: targetSalonId, state: db });
      return sendJson(res, 200, { ok: true, state: db });
    }

    if (body.received === false || body.action === 'reject') {
      const reason = String(body.rejectionReason || '').trim();
      if (reason.length < 3) {
        return sendJson(res, 400, { ok: false, code: 'rejection_reason_required', error: 'يرجى كتابة سبب رفض إثبات الدفع (3 أحرف على الأقل)' });
      }
      const applyRejectPay = (obj) => {
        if (!obj) return;
        obj.paymentStatus = 'payment_rejected';
        obj.paymentRejectionReason = reason;
        obj.paymentReviewedBy = reviewedBy;
        obj.paymentReviewedAt = reviewedAt;
        obj.pendingPaymentAmount = 0;
      };
      applyRejectPay(rec);
      applyRejectPay(mb);
      if (db.activeBooking && (db.activeBooking.id === (mb && mb.id) || db.activeBooking.code === (rec && rec.code))) applyRejectPay(db.activeBooking);
      const bCode = (rec && rec.code) || (mb && mb.code) || id;
      pushNotification({
        recipientRole: 'customer',
        recipientSalonId: targetSalonId,
        salonId: targetSalonId,
        customerPhone: bookingRef.customerPhone || '',
        dedupeKey: `bk_pay_rej_${bCode}_${reviewedAt}`,
        title: '⚠️ لم يتم قبول إثبات الدفع',
        text: `⚠️ لم يتم قبول إثبات الدفع. السبب: ${reason}. يمكنك رفع إثبات جديد.`,
        bookingId: (mb && mb.id) || id,
        bookingCode: bCode,
        type: 'payment_rejected'
      });
      saveBookingsToDisk();
      broadcastEvent('booking_payment_updated', { bookingId: id, salonId: targetSalonId, state: db });
      return sendJson(res, 200, { ok: true, paymentStatus: 'payment_rejected', rejectionReason: reason, state: db });
    }

    // Approve & verify payment (idempotency guard against double-approval)
    const reqDep = Number(bookingRef.requiredDeposit || 0);
    if (bookingRef.paymentStatus === 'paid_verified' || (bookingRef.paymentStatus === 'paid' && prevPaid >= reqDep)) {
      return sendJson(res, 409, { ok: false, code: 'already_verified', error: 'تمت مراجعة وقبول إثبات الدفع مسبقاً' });
    }
    if (reqDep > 0 && !bookingRef.receiptUrl && body.manualCashOverride !== true) {
      return sendJson(res, 400, { ok: false, code: 'receipt_required', error: 'لا يوجد إثبات دفع مرفق لمراجعته واعتماده' });
    }

    const payAmt = Number(body.paidAmount !== undefined ? body.paidAmount : (bookingRef.pendingPaymentAmount || reqDep || (total - prevPaid)));
    if (isNaN(payAmt) || payAmt <= 0 || prevPaid + payAmt > total) {
      return sendJson(res, 400, { ok: false, error: 'مبلغ الدفع غير صالح أو يتجاوز المتبقي من إجمالي الحجز' });
    }
    const newPaid = Math.round((prevPaid + payAmt) * 100) / 100;
    const newRem = Math.max(0, Math.round((total - newPaid) * 100) / 100);
    const tx = {
      id: `tx_${Date.now()}`,
      amount: payAmt,
      method: bookingRef.paymentMethod || 'bank_transfer',
      type: newRem <= 0 ? 'full_or_final' : 'deposit',
      status: 'paid_verified',
      reviewedBy,
      timestamp: reviewedAt
    };

    const applyConfirm = (obj) => {
      if (!obj) return;
      obj.amountPaid = newPaid;
      obj.remainingAmount = newRem;
      obj.paymentStatus = 'paid_verified';
      obj.paymentRejectionReason = '';
      obj.paymentReviewedBy = reviewedBy;
      obj.paymentReviewedAt = reviewedAt;
      obj.pendingPaymentAmount = 0;
      if (!Array.isArray(obj.paymentTransactions)) obj.paymentTransactions = [];
      obj.paymentTransactions.unshift(tx);
    };
    applyConfirm(rec);
    applyConfirm(mb);
    if (db.activeBooking && (db.activeBooking.id === (mb && mb.id) || db.activeBooking.code === (rec && rec.code))) {
      applyConfirm(db.activeBooking);
    }

    // Activate booking & queue turn once deposit requirement is satisfied
    if (rec && (rec.status === 'pending' || rec.status === 'pending_approval')) {
      rec.status = 'confirmed';
      rec.statusLabel = 'مقبول';
      rec.acceptedAt = reviewedAt;
      if (mb) {
        mb.status = 'confirmed';
        mb.statusLabel = 'تم قبول الحجز';
        mb.acceptedAt = reviewedAt;
      }
      if (db.activeBooking && (db.activeBooking.id === (mb && mb.id) || db.activeBooking.code === rec.code)) {
        db.activeBooking.status = 'confirmed';
        db.activeBooking.statusLabel = 'تم قبول الحجز';
      }
      syncSalonQueueState(targetSalonId);
    }

    const bCode = (rec && rec.code) || (mb && mb.code) || id;
    pushNotification({
      recipientRole: 'customer',
      recipientSalonId: targetSalonId,
      salonId: targetSalonId,
      customerPhone: bookingRef.customerPhone || '',
      persistentDedupe: true,
      dedupeKey: `bk_pay_ok_${bCode}_${newPaid}`,
      title: '✅ تم تأكيد استلام المقدم بنجاح',
      text: `✅ تم تأكيد استلام المقدم بنجاح، وتم اعتماد حجزك. (${bCode} — ${payAmt} ريال)`,
      bookingId: (mb && mb.id) || id,
      bookingCode: bCode,
      type: 'payment_confirmed'
    });
    saveBookingsToDisk();
    broadcastEvent('booking_payment_updated', { bookingId: id, salonId: targetSalonId, state: db });
    return sendJson(res, 200, { ok: true, amountPaid: newPaid, remainingAmount: newRem, paymentStatus: 'paid_verified', state: db });
  }

  // Update Workshop Phone or Location (with validation & persistence)
  if (method === 'POST' && pathname === '/api/reception/profile') {
    const body = await parseBody(req);
    const salonId = body.salonId;
    if (!salonId) return sendJson(res, 400, { ok: false, error: 'معرف المشغل مطلوب' });
    if (!requireWorkshopAccess(req, res, salonId)) return;
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    if (body.name && String(body.name).trim().length >= 2) {
      const newName = String(body.name).trim();
      if (newName !== salon.name) {
        salon.name = newName;
        (db.myBookingsList || []).forEach(b => { if (b.salonId === salon.id) b.salonName = newName; });
        (db.receptionBookings || []).forEach(r => { if (r.salonId === salon.id) r.salonName = newName; });
        (db.offers || []).forEach(o => { if (o.salonId === salon.id) o.salonName = newName; });
        if (db.activeBooking && db.activeBooking.salonId === salon.id) db.activeBooking.salonName = newName;
        saveBookingsToDisk();
      }
    }
    if (body.bio !== undefined) salon.bio = String(body.bio || '').trim();
    if (body.hours && String(body.hours).trim()) salon.hours = String(body.hours).trim();
    if (body.district !== undefined && String(body.district).trim()) salon.district = String(body.district).trim();
    if (body.city && String(body.city).trim()) salon.city = String(body.city).trim();

    if (body.phone !== undefined) {
      const cleanPhone = String(body.phone).replace(/\s+/g, '').trim();
      if (!/^(05\d{8}|\+?\d{9,15})$/.test(cleanPhone)) {
        return sendJson(res, 400, { ok: false, error: 'رقم الهاتف غير صالح. يرجى إدخال رقم صحيح (مثل 05xxxxxxxx)' });
      }
      salon.phone = cleanPhone;
    }

    if (body.lat !== undefined || body.lng !== undefined || body.mapUrl !== undefined) {
      const lat = parseFloat(body.lat);
      const lng = parseFloat(body.lng);
      if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return sendJson(res, 400, { ok: false, error: 'إحداثيات الموقع (Latitude / Longitude) غير صالحة' });
      }
      salon.lat = lat;
      salon.lng = lng;
      salon.mapUrl = (body.mapUrl && String(body.mapUrl).trim().startsWith('http'))
        ? String(body.mapUrl).trim()
        : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      if (body.district && String(body.district).trim()) {
        salon.district = String(body.district).trim();
      }
    }

    saveSalonsToDisk();
    broadcastEvent('salon_updated', { salonId, salon, state: db });
    broadcastEvent('slots_updated', { salonId });
    return sendJson(res, 200, { ok: true, salon, state: db });
  }

  // Unified Availability Engine uses getZonedNowInfo(timezone) defined at module scope
  function parseTimeLabelToMinutes(str) {
    if (!str) return null;
    const raw = String(str).trim();
    const m = raw.match(/(\d{1,2}):(\d{2})/);
    if (!m) return null;
    let h = Number(m[1]);
    const min = Number(m[2]);
    if (!Number.isFinite(h) || !Number.isFinite(min)) return null;
    const isPM = raw.includes('م') || raw.includes('عصر') || raw.includes('مساء') || (raw.includes('ظهر') && h < 12);
    const isAM = raw.includes('ص');
    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;
    return h * 60 + min;
  }

  function formatMinutesToArabicSlot(totalMin) {
    const h24 = Math.floor(totalMin / 60) % 24;
    const m = totalMin % 60;
    const h12 = h24 === 0 ? 12 : (h24 > 12 ? h24 - 12 : h24);
    const minStr = String(m).padStart(2, '0');
    let period = 'صباحاً';
    let shortSuffix = 'ص';
    if (h24 >= 12 && h24 < 14) { period = 'ظهرًا'; shortSuffix = 'م'; }
    else if (h24 >= 14 && h24 < 17) { period = 'عصرًا'; shortSuffix = 'م'; }
    else if (h24 >= 17) { period = 'مساءً'; shortSuffix = 'م'; }
    return {
      time: `${h12}:${minStr}`,
      period,
      full: `${h12}:${minStr} ${period}`,
      shortTime: `${h12}:${minStr} ${shortSuffix}`,
      hour24: h24 + m / 60,
      startMinute: totalMin
    };
  }

  function parseSalonHoursToMinutes(salon) {
    if (salon && salon.workingHours && Number.isFinite(Number(salon.workingHours.startMinute)) && Number.isFinite(Number(salon.workingHours.endMinute))) {
      return { startMin: Number(salon.workingHours.startMinute), endMin: Number(salon.workingHours.endMinute) };
    }
    const raw = String((salon && salon.hours) || '1:00 م - 10:00 م');
    const parts = raw.split('-');
    if (parts.length >= 2) {
      const s = parseTimeLabelToMinutes(parts[0]);
      const e = parseTimeLabelToMinutes(parts[1]);
      if (s !== null && e !== null && e > s) return { startMin: s, endMin: e };
    }
    return { startMin: 13 * 60, endMin: 22 * 60 };
  }

  function buildSalonAvailableSlots(salon, opts = {}) {
    const daysAr = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const timezone = getSalonTimezone(salon);

    const serviceIds = Array.isArray(opts.serviceIds) ? opts.serviceIds.filter(Boolean) : [];
    let durationMinutes = 30;
    if (serviceIds.length > 0) {
      const matched = (db.services || []).filter(s => serviceIds.includes(s.id) && (!s.salonId || s.salonId === salon.id) && s.status !== 'deleted');
      if (matched.length > 0) {
        durationMinutes = Math.max(15, matched.reduce((sum, s) => sum + (Number(s.duration) || 30), 0));
      }
    }

    const rawEmp = (opts.employeeName || '').trim();
    const employeeName = (rawEmp === 'أي موظفة متاحة' || rawEmp === 'بدون تفضيل' || rawEmp === 'بدون تفضيل موظفة محددة') ? '' : rawEmp;
    const reqEmpId = (opts.employeeId || '').trim();
    const activeSalonEmps = (db.employees || []).filter(e =>
      (!e.salonId || e.salonId === salon.id) &&
      e.available !== false &&
      e.isActive !== false &&
      e.status !== 'deleted' &&
      e.status !== 'inactive'
    );
    const eligibleEmps = activeSalonEmps.filter(e => {
      if (serviceIds.length === 0) return true;
      if (!Array.isArray(e.serviceIds) || e.serviceIds.length === 0) return true;
      const empSvcSet = new Set(e.serviceIds.map(String));
      return serviceIds.some(id => empSvcSet.has(String(id)));
    });
    const selectedEmp = (reqEmpId || employeeName)
      ? activeSalonEmps.find(e => (reqEmpId && e.id === reqEmpId) || (employeeName && e.name === employeeName))
      : null;
    const empServiceMismatch = !!(selectedEmp && serviceIds.length > 0 && Array.isArray(selectedEmp.serviceIds) && selectedEmp.serviceIds.length > 0 && !serviceIds.some(id => selectedEmp.serviceIds.map(String).includes(String(id))));
    const empUnavailable = !!((reqEmpId || employeeName) && (!selectedEmp || empServiceMismatch));

    const { startMin: workStartMin, endMin: workEndMin } = parseSalonHoursToMinutes(salon);
    const stepMin = 30;
    const candidateSlots = [];
    for (let m = workStartMin; m + durationMinutes <= workEndMin; m += stepMin) {
      candidateSlots.push(formatMinutesToArabicSlot(m));
    }

    const cairoNow = getZonedNowInfo(timezone);
    const nowMinutes = cairoNow.hour * 60 + cairoNow.minute;
    const advanceWindowDays = Math.max(1, Math.min(60, Number(salon.advanceWindowDays || db.advanceBookingDays || 14)));
    const closedDays = Array.isArray(salon.closedDays) ? salon.closedDays : [];
    const holidays = Array.isArray(salon.holidays) ? salon.holidays : [];
    const empOffDays = (selectedEmp && Array.isArray(selectedEmp.offDays)) ? selectedEmp.offDays : [];

    // Build day-indexed occupied ranges [startMin, endMin] from ALL active blocking bookings & gifts
    const exclId = opts.excludeBookingId ? String(opts.excludeBookingId).trim() : '';
    const nonBlockingStatuses = new Set(['cancelled', 'rejected', 'completed', 'no_show', 'cancelled_permanently']);
    const salonBookings = (db.receptionBookings || []).filter(b =>
      !b.isGift &&
      (b.salonId || 'taj_al_aroos') === salon.id &&
      !nonBlockingStatuses.has(b.status) &&
      !nonBlockingStatuses.has(b.bookingStatus) &&
      (!exclId || (String(b.id) !== exclId && String(b.linkedBookingId || '') !== exclId && String(b.code || '') !== exclId))
    );
    const salonGifts = (db.giftsList || []).filter(g =>
      (g.salonId || 'taj_al_aroos') === salon.id &&
      g.recipientStatus !== 'rejected' &&
      g.recipientStatus !== 'declined' &&
      g.recipientStatus !== 'completed' &&
      g.paymentStatus !== 'cancelled' &&
      g.status !== 'cancelled' &&
      (!exclId || (String(g.id) !== exclId && String(g.code || '') !== exclId))
    );
    const salonCap = Math.max(1, eligibleEmps.length);
    const normEmpLabel = (v) => {
      const s = String(v || '').trim();
      return (s === 'أي موظفة متاحة' || s === 'بدون تفضيل' || s === 'بدون تفضيل موظفة محددة') ? '' : s;
    };

    const dates = [];
    for (let offset = 0; offset < advanceWindowDays; offset++) {
      const dt = new Date(Date.UTC(cairoNow.year, cairoNow.month - 1, cairoNow.day + offset, 12, 0, 0));
      const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(dt);
      const dayOfWeek = dt.getUTCDay();
      const dayName = daysAr[dayOfWeek];
      const dateShort = `${dt.getUTCDate()} ${monthsAr[dt.getUTCMonth()]}`;
      const label = `${dayName} ${dateShort}`;
      const isHoliday = holidays.includes(isoDate);
      const isClosedDay = closedDays.includes(dayOfWeek) || closedDays.includes(dayName) || isHoliday;
      const isEmpOff = empUnavailable || empOffDays.includes(dayOfWeek) || empOffDays.includes(isoDate);

      // Collect existing occupied intervals for this day
      const occupiedItems = [];
      salonBookings.forEach(b => {
        const bIso = b.appointmentIsoDate || b.isoDate;
        const sameDay = (bIso && bIso === isoDate) || (!bIso && b.date === label);
        if (!sameDay) return;
        const bStart = Number.isFinite(Number(b.startMinute)) ? Number(b.startMinute) : parseTimeLabelToMinutes(b.time);
        if (bStart === null) return;
        const bDur = Number(b.durationMinutes) > 0 ? Number(b.durationMinutes) : 30;
        occupiedItems.push({
          start: bStart,
          end: bStart + bDur,
          empId: String(b.employeeId || '').trim(),
          empName: normEmpLabel(b.employeeName)
        });
      });
      salonGifts.forEach(g => {
        const gIso = g.appointmentIsoDate || g.isoDate;
        const sameGiftDay = (gIso && gIso === isoDate) || (!gIso && g.date === label);
        if (!sameGiftDay) return;
        const gStart = Number.isFinite(Number(g.startMinute)) ? Number(g.startMinute) : parseTimeLabelToMinutes(g.time);
        if (gStart === null) return;
        const gDur = Number(g.durationMinutes) > 0 ? Number(g.durationMinutes) : 60;
        occupiedItems.push({
          start: gStart,
          end: gStart + gDur,
          empId: String(g.employeeId || '').trim(),
          empName: normEmpLabel(g.employeeName)
        });
      });

      const slots = (isClosedDay || isEmpOff) ? [] : candidateSlots
        .filter(sl => offset > 0 || sl.startMinute > nowMinutes)
        .map(sl => {
          const slStart = sl.startMinute;
          const slEnd = slStart + durationMinutes;
          const overlapping = occupiedItems.filter(o => slStart < o.end && o.start < slEnd);
          let overlaps = false;
          if (selectedEmp) {
            const directConflict = overlapping.some(o =>
              (o.empId && o.empId === selectedEmp.id) ||
              (o.empName && o.empName === selectedEmp.name)
            );
            const capacityFull = overlapping.length >= salonCap;
            overlaps = directConflict || capacityFull;
          } else {
            overlaps = overlapping.length >= salonCap;
          }
          return {
            ...sl,
            endMinute: slEnd,
            durationMinutes,
            available: !overlaps,
            status: overlaps ? 'booked' : 'available',
            locked: overlaps
          };
        });

      const availableCount = slots.filter(s => s.available).length;
      dates.push({
        isoDate,
        dayName,
        dateShort,
        label,
        isToday: offset === 0,
        isClosedDay,
        isHoliday,
        isEmpOff,
        availableCount,
        hasAvailableSlots: availableCount > 0,
        slots
      });
    }
    return { cairoNow, timezone, advanceWindowDays, durationMinutes, employeeUnavailable: empUnavailable, dates };
  }

  // Get real available dates & time slots for a salon (dynamic window, service duration, employee, holidays, and timezone)
  if (method === 'GET' && pathname.match(/^\/api\/salons\/[^/]+\/available-slots$/)) {
    const salonId = decodeURIComponent(pathname.split('/')[3]);
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;
    if (salon.isTemporarilyClosed || salon.isOpen === false) {
      return sendJson(res, 200, {
        ok: true,
        isClosed: true,
        reopenAt: salon.reopenAt || null,
        dates: [],
        error: 'نعتذر لك ❤️ المشغل مغلق حاليًا ولا يمكن استقبال حجوزات في الوقت الحالي.'
      });
    }
    const qUrl = new URL(req.url, 'http://localhost');
    const rawSrv = qUrl.searchParams.get('serviceIds') || '';
    const serviceIds = rawSrv ? rawSrv.split(',').map(x => x.trim()).filter(Boolean) : [];
    const employeeName = qUrl.searchParams.get('employeeName') || '';
    const employeeId = qUrl.searchParams.get('employeeId') || '';
    const excludeBookingId = qUrl.searchParams.get('excludeBookingId') || '';
    const result = buildSalonAvailableSlots(salon, { serviceIds, employeeName, employeeId, excludeBookingId });
    return sendJson(res, 200, {
      ok: true,
      isClosed: false,
      todayIso: result.cairoNow.isoDate,
      timezone: result.timezone,
      advanceWindowDays: result.advanceWindowDays,
      durationMinutes: result.durationMinutes,
      employeeUnavailable: result.employeeUnavailable,
      dates: result.dates
    });
  }

  if (method === 'GET' && pathname.match(/^\/api\/gifts\/\d+$/)) {
    const id = Number(pathname.split('/')[3]);
    const token = new URL(req.url, 'http://localhost').searchParams.get('token') || '';
    const gift = db.giftsList.find(g => g.id === id);
    if (!gift) return sendJson(res, 404, { ok: false, error: 'الهدية غير موجودة' });
    if (!gift.shareToken || token !== gift.shareToken) {
      return sendJson(res, 403, { ok: false, error: 'رابط الهدية غير صالح أو غير مصرح به 🔒' });
    }
    const salon = db.salons.find(s => s.id === gift.salonId);
    const rec = db.receptionBookings.find(r => r.id === id || r.linkedGiftId === id);
    const payNorm = (gift.paymentStatus === 'paid' || gift.paymentStatus === 'confirmed') ? 'paid' :
      ((gift.paymentStatus === 'payment_under_review' || gift.paymentStatus === 'pending_verification' || gift.transferReported) ? 'pending_verification' :
      (gift.paymentStatus === 'refunded' ? 'refunded' : 'unpaid'));
    const srvNorm = rec ? (rec.status === 'completed' ? 'completed' : (rec.status === 'in_service' ? 'in_progress' : (rec.status === 'cancelled' || rec.status === 'rejected' ? 'cancelled' : 'waiting'))) :
      (gift.recipientStatus === 'rejected' || gift.recipientStatus === 'declined' ? 'cancelled' : 'waiting');

    return sendJson(res, 200, {
      ok: true,
      gift: {
        id: gift.id,
        code: gift.code,
        salonId: gift.salonId,
        salonName: gift.salonName,
        salonCity: salon ? salon.city : '',
        salonImage: salon ? salon.image : 'assets/extracted/salon_gallery_main.jpg',
        salonClosed: !!(salon && (salon.isTemporarilyClosed || salon.isOpen === false)),
        services: gift.services,
        serviceLabel: gift.serviceLabel,
        date: gift.date,
        time: gift.time,
        originalDate: gift.originalDate || gift.date,
        originalTime: gift.originalTime || gift.time,
        requestedDate: gift.requestedDate || '',
        requestedTime: gift.requestedTime || '',
        senderName: gift.senderName,
        recipientName: gift.recipientName,
        notes: gift.notes,
        recipientStatus: gift.recipientStatus,
        rescheduleStatus: gift.rescheduleStatus || 'no_change_requested',
        paymentStatus: payNorm,
        serviceStatus: srvNorm,
        giftStatus: gift.giftStatus || gift.recipientStatus
      }
    });
  }

  if (method === 'POST' && pathname === '/api/gifts') {
    if (db.giftsPaused) {
      return sendJson(res, 409, { ok: false, error: 'عذراً، استقبال طلبات الهدايا الجديدة متوقف مؤقتاً من قبل المشغل. الهدايا القائمة مستمرة.' });
    }
    const body = await parseBody(req);
    const giftSalon = db.salons.find(s => s.id === (body.salonId || 'taj_al_aroos'));
    if (!giftSalon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (giftSalon.isTemporarilyClosed || giftSalon.isOpen === false) {
      return sendJson(res, 409, { ok: false, error: 'المشغل مغلق مؤقتًا ولا يستقبل طلبات الهدايا حاليًا' });
    }
    if (!body.senderName || !body.recipientName || !/^05\d{8}$/.test(body.recipientPhone || '')) {
      return sendJson(res, 400, { ok: false, error: 'يرجى التحقق من اسم المرسل والمستفيدة ورقم جوال يبدأ بـ 05 (10 أرقام).' });
    }

    return withSalonLock(giftSalon.id, async () => {
      const servicesList = Array.isArray(body.services) && body.services.length > 0 ? body.services : ['قص الشعر'];
      const serviceIds = Array.isArray(body.serviceIds) && body.serviceIds.length > 0
        ? body.serviceIds
        : (db.services || []).filter(s => servicesList.includes(s.name)).map(s => s.id);
      const avail = buildSalonAvailableSlots(giftSalon, { serviceIds });
      const chosenIso = (body.isoDate || '').trim();
      const chosenDate = (body.date || '').trim();
      const chosenTime = (body.time || '').trim();

      let matchedDay = null;
      let matchedSlot = null;
      if (chosenIso || chosenDate) {
        if (chosenIso && chosenIso < avail.cairoNow.isoDate) {
          return sendJson(res, 400, { ok: false, error: 'لا يمكن حجز موعد هدية في تاريخ ماضٍ' });
        }
        matchedDay = avail.dates.find(d => (chosenIso && d.isoDate === chosenIso) || (!chosenIso && d.label === chosenDate));
        if (matchedDay) {
          if (matchedDay.isClosedDay) {
            return sendJson(res, 409, { ok: false, error: 'المشغل مغلق أو في إجازة في هذا اليوم' });
          }
          const reqStartMin = parseTimeLabelToMinutes(chosenTime);
          matchedSlot = matchedDay.slots.find(sl => sl.full === chosenTime || sl.shortTime === chosenTime || (reqStartMin !== null && sl.startMinute === reqStartMin));
          if (!matchedSlot || !matchedSlot.available) {
            return sendJson(res, 409, { ok: false, code: 'slot_unavailable', error: 'الموعد المختار للهدية غير متاح أو محجوز مسبقاً — يرجى اختيار موعد آخر' });
          }
        }
      }

      let newId = db.nextIdCounter++;
      while (
        db.salons.some(s => s.id === `salon_${newId}`) ||
        (db.receptionBookings || []).some(b => b.salonId === `salon_${newId}`) ||
        (db.offers || []).some(o => o.salonId === `salon_${newId}`)
      ) {
        newId = db.nextIdCounter++;
      }
      const total = Number(body.totalPrice) || 150;
      const shareToken = crypto.randomBytes(8).toString('hex');
      const fallbackDay = avail.dates.find(d => d.hasAvailableSlots) || avail.dates[0];
      const finalIsoDate = matchedDay ? matchedDay.isoDate : (chosenIso || (fallbackDay && fallbackDay.isoDate) || avail.cairoNow.isoDate);
      const finalDateLabel = matchedDay ? matchedDay.label : (chosenDate || (fallbackDay && fallbackDay.label) || finalIsoDate);
      const finalTimeLabel = matchedSlot ? matchedSlot.full : (chosenTime || (fallbackDay && fallbackDay.slots.find(s => s.available)?.full) || '4:00 م');
      const finalStartMin = matchedSlot ? matchedSlot.startMinute : parseTimeLabelToMinutes(finalTimeLabel);
      const finalDuration = avail.durationMinutes || 60;

      const gift = {
        id: newId,
        code: `#GIFT${newId}`,
        shareToken,
        shareUrl: `/?gift=${newId}&token=${shareToken}`,
        salonId: giftSalon.id,
        salonName: body.salonName || giftSalon.name,
        services: servicesList.map(name => ({ name, done: false })),
        serviceIds,
        serviceLabel: servicesList.join(' + '),
        date: finalDateLabel,
        isoDate: finalIsoDate,
        appointmentIsoDate: finalIsoDate,
        time: finalTimeLabel,
        startMinute: finalStartMin,
        endMinute: finalStartMin !== null ? finalStartMin + finalDuration : null,
        durationMinutes: finalDuration,
        timezone: getSalonTimezone(giftSalon),
        totalPrice: total,
        senderName: body.senderName.trim(),
        recipientName: body.recipientName.trim(),
        recipientPhone: body.recipientPhone.trim(),
        notes: (body.message || 'هدية خاصة').slice(0, 150),
        salonApproved: true,
        recipientStatus: 'pending_recipient',
        giftStatus: 'awaiting_recipient',
        paymentStatus: 'pending_payment',
        transferReported: false,
        transferImage: '',
        iban: (giftSalon.paymentSettings && giftSalon.paymentSettings.iban) || 'SA4480000201608010000001',
        bankName: (giftSalon.paymentSettings && giftSalon.paymentSettings.bankName) || 'مصرف الراجحي',
        rescheduleHistory: [],
        createdAt: new Date().toISOString()
      };
      db.giftsList.unshift(gift);
      saveBookingsToDisk();
      pushNotification({
        recipientRole: 'customer',
        title: 'تم إنشاء الهدية بنجاح 🎁',
        text: `تم إنشاء هديتك (${gift.code}) إلى ${gift.recipientName} في ${gift.salonName} (${gift.date} — ${gift.time}). أرسل رابط الهدية عبر واتساب للحصول على موافقتها!`,
        bookingId: newId,
        bookingCode: gift.code,
        type: 'gift_created'
      });
      broadcastEvent('gift_created', { giftId: newId, state: db });
      return sendJson(res, 200, { ok: true, gift, shareUrl: gift.shareUrl, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/gifts\/\d+\/recipient-action$/)) {
    const id = Number(pathname.split('/')[3]);
    const body = await parseBody(req);
    const gift = db.giftsList.find(g => g.id === id);
    let rec = db.receptionBookings.find(r => r.id === id || r.linkedGiftId === id);
    if (!gift) return sendJson(res, 404, { ok: false, error: 'الهدية غير موجودة' });
    if (body.token !== undefined && body.token !== gift.shareToken) {
      return sendJson(res, 403, { ok: false, error: 'رابط الهدية غير مصرح به لتنفيذ هذا الإجراء 🔒' });
    }

    const appendGiftAudit = (actionName, details) => {
      if (!Array.isArray(gift.auditLog)) gift.auditLog = [];
      gift.auditLog.unshift({ action: actionName, details, timestamp: new Date().toISOString() });
    };

    if (body.action === 'accept') {
      if (gift.recipientStatus === 'accepted' || gift.recipientStatus === 'declined' || gift.recipientStatus === 'rejected') {
        return sendJson(res, 400, { ok: false, error: 'تم تسجيل رد المستفيدة على هذه الهدية مسبقاً' });
      }
      const gSalon = db.salons.find(s => s.id === gift.salonId);
      if (gSalon && (gSalon.isTemporarilyClosed || gSalon.isOpen === false)) {
        return sendJson(res, 409, { ok: false, error: 'المشغل مغلق مؤقتًا ولا يمكن تأكيد الموعد حالياً' });
      }
      if (gSalon && gift.isoDate) {
        const gAvail = buildSalonAvailableSlots(gSalon, { serviceIds: gift.serviceIds || [], excludeBookingId: String(gift.id) });
        if (gift.isoDate < gAvail.cairoNow.isoDate) {
          return sendJson(res, 409, { ok: false, code: 'gift_slot_past', error: 'انتهى موعد الهدية المحدد — يرجى اختيار موعد جديد متاح عبر زر تغيير الموعد' });
        }
        const gDay = gAvail.dates.find(d => d.isoDate === gift.isoDate);
        if (gDay) {
          const reqStart = Number.isFinite(Number(gift.startMinute)) ? Number(gift.startMinute) : parseTimeLabelToMinutes(gift.time);
          const gSlot = gDay.slots.find(sl => sl.full === gift.time || sl.shortTime === gift.time || (reqStart !== null && sl.startMinute === reqStart));
          if (gDay.isClosedDay || !gSlot || !gSlot.available) {
            return sendJson(res, 409, { ok: false, code: 'gift_slot_unavailable', error: 'الموعد المحدد للهدية لم يعد متاحاً — يرجى اختيار موعد بديل عبر زر تغيير الموعد' });
          }
        }
      }
      gift.recipientStatus = 'accepted';
      gift.acceptedAt = new Date().toISOString();
      gift.giftStatus = 'pending_payment';
      gift.paymentStatus = 'pending_payment'; // Always remains unpaid until verified payment!
      appendGiftAudit('recipient_accepted', 'قبول الهدية من المستفيدة');
      if (!rec) {
        rec = {
          id: gift.id,
          linkedGiftId: gift.id,
          code: gift.code,
          kind: 'gift',
          service: gift.serviceLabel,
          date: gift.date,
          time: gift.time,
          status: 'pending_payment',
          statusLabel: 'المستفيدة وافقت – في انتظار الدفع',
          isGift: true,
          servicesCount: (gift.services || []).length,
          servicesList: (gift.services || []).map(s => ({ name: s.name || s, done: false })),
          salonApproved: true,
          recipientApproved: true,
          transferReported: false,
          transferImage: '',
          sender: gift.senderName,
          recipient: gift.recipientName,
          phone: '05******',
          rawPhone: gift.recipientPhone,
          notes: gift.notes,
          totalPrice: gift.totalPrice,
          salonId: gift.salonId,
          rescheduleStatus: gift.rescheduleStatus || 'no_change_requested',
          requestedDate: gift.requestedDate || '',
          requestedTime: gift.requestedTime || '',
          createdAt: gift.createdAt || new Date().toISOString()
        };
        db.receptionBookings.unshift(rec);
      } else {
        rec.recipientApproved = true;
        rec.status = 'pending_payment';
        rec.statusLabel = 'المستفيدة وافقت – في انتظار الدفع';
      }
      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `gift_accept_cust_${gift.id}`,
        title: 'وافقت المستفيدة على هديتك! 🌸🎁',
        text: `وافقت ${gift.recipientName} على هديتك (${gift.code}) في ${gift.salonName}. يمكنك الآن إتمام الدفع لتفعيل الهدية!`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_accepted'
      });
      pushNotification({
        recipientRole: 'operator',
        dedupeKey: `gift_accept_op_${gift.id}`,
        recipientSalonId: gift.salonId,
        title: 'هدية مقبولة — بانتظار الدفع 🎁',
        text: `وافقت المستفيدة ${gift.recipientName} على الهدية ${gift.code} (${gift.serviceLabel}) — الحالة: في انتظار الدفع.`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_accepted'
      });
      saveBookingsToDisk();
      broadcastEvent('gift_accepted', { giftId: gift.id, state: db });
    } else if (body.action === 'decline' || body.action === 'reject') {
      if (gift.recipientStatus === 'accepted' || gift.recipientStatus === 'declined' || gift.recipientStatus === 'rejected') {
        return sendJson(res, 400, { ok: false, error: 'تم تسجيل رد المستفيدة على هذه الهدية مسبقاً' });
      }
      gift.recipientStatus = 'rejected';
      gift.giftStatus = 'rejected';
      gift.paymentStatus = 'cancelled';
      gift.rejectionReason = (body.reason || '').trim().slice(0, 150);
      appendGiftAudit('recipient_rejected', gift.rejectionReason || 'اعتذار المستفيدة عن الهدية');
      db.receptionBookings = db.receptionBookings.filter(r => r.id !== id && r.linkedGiftId !== id);
      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `gift_reject_cust_${gift.id}`,
        title: 'اعتذار عن الهدية 💌',
        text: `اعتذرت ${gift.recipientName} بلطف عن قبول الهدية (${gift.code})${gift.rejectionReason ? ` — السبب: ${gift.rejectionReason}` : ''}. لم يتم خصم أي مبلغ.`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_rejected'
      });
      saveBookingsToDisk();
      broadcastEvent('gift_rejected', { giftId: gift.id, state: db });
    } else if (body.action === 'reschedule') {
      if (gift.recipientStatus === 'rejected' || gift.recipientStatus === 'declined' || gift.paymentStatus === 'completed') {
        return sendJson(res, 400, { ok: false, error: 'لا يمكن تغيير موعد هدية مرفوضة أو مكتملة' });
      }
      if (gift.rescheduleStatus === 'pending_approval') {
        return sendJson(res, 400, { ok: false, error: 'يوجد طلب تغيير موعد قيد المراجعة بالفعل لهذه الهدية' });
      }
      const salon = db.salons.find(s => s.id === gift.salonId);
      if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
      if (salon.isTemporarilyClosed || salon.isOpen === false) {
        return sendJson(res, 409, { ok: false, error: 'المشغل مغلق مؤقتًا ولا يمكن طلب موعد جديد حاليًا' });
      }
      const newDate = (body.newDate || '').trim();
      const newTime = (body.newTime || '').trim();
      const newIsoDate = (body.isoDate || '').trim();
      if (!newDate || !newTime) {
        return sendJson(res, 400, { ok: false, error: 'يرجى اختيار التاريخ والوقت البديل' });
      }
      const tz = getSalonTimezone(salon);
      const nowZoned = getZonedNowInfo(tz);
      if (newIsoDate && newIsoDate < nowZoned.isoDate) {
        return sendJson(res, 400, { ok: false, error: 'لا يمكن اختيار تاريخ سابق' });
      }
      const avail = buildSalonAvailableSlots(salon, { serviceIds: gift.serviceIds || [], excludeBookingId: String(gift.id) });
      const dayObj = avail.dates.find(d => (newIsoDate && d.isoDate === newIsoDate) || (!newIsoDate && d.label === newDate));
      if (!dayObj || dayObj.isClosedDay) {
        return sendJson(res, 409, { ok: false, error: 'المشغل مغلق أو في إجازة في اليوم المختار' });
      }
      const reqStartMin = parseTimeLabelToMinutes(newTime);
      const matchedSlot = dayObj.slots.find(sl => sl.full === newTime || sl.shortTime === newTime || (reqStartMin !== null && sl.startMinute === reqStartMin));
      if (!matchedSlot || !matchedSlot.available) {
        return sendJson(res, 409, { ok: false, code: 'slot_unavailable', error: 'الموعد المختار غير متاح أو محجوز مسبقاً، يرجى اختيار موعد آخر متاح' });
      }

      // Preserve original date/time until approved!
      if (!gift.originalDate) gift.originalDate = gift.date;
      if (!gift.originalTime) gift.originalTime = gift.time;
      if (!gift.originalIsoDate && gift.isoDate) gift.originalIsoDate = gift.isoDate;
      gift.requestedDate = dayObj.label;
      gift.requestedIsoDate = dayObj.isoDate;
      gift.requestedTime = matchedSlot.full;
      gift.requestedStartMinute = matchedSlot.startMinute;
      gift.requestedEndMinute = matchedSlot.endMinute;
      gift.rescheduleStatus = 'pending_approval';
      appendGiftAudit('reschedule_requested', `طلب تغيير الموعد من (${gift.date} ${gift.time}) إلى (${dayObj.label} ${matchedSlot.full})`);

      if (rec) {
        rec.rescheduleStatus = 'pending_approval';
        rec.requestedDate = dayObj.label;
        rec.requestedIsoDate = dayObj.isoDate;
        rec.requestedTime = matchedSlot.full;
      }

      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `gift_resched_cust_${gift.id}_${newDate}_${newTime}`,
        title: 'طلب تغيير موعد الهدية 📅',
        text: `طلبت ${gift.recipientName} تغيير موعد الهدية (${gift.code}) من (${gift.date} ${gift.time}) إلى (${newDate} ${newTime}) — بانتظار الموافقة.`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_reschedule'
      });
      pushNotification({
        recipientRole: 'operator',
        dedupeKey: `gift_resched_op_${gift.id}_${newDate}_${newTime}`,
        recipientSalonId: gift.salonId,
        title: 'طلب تغيير موعد هدية 📅',
        text: `طلب تغيير موعد الهدية ${gift.code} (${gift.recipientName}) إلى ${newDate} — ${newTime}.`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_reschedule'
      });
      saveBookingsToDisk();
      broadcastEvent('gift_reschedule_requested', { giftId: gift.id, state: db });
    } else {
      return sendJson(res, 400, { ok: false, error: 'إجراء غير صالح' });
    }
    return sendJson(res, 200, { ok: true, gift, state: db });
  }

  // Approve or Reject Gift Reschedule Request (by Workshop or Sender)
  if (method === 'POST' && pathname.match(/^\/api\/gifts\/\d+\/reschedule-decision$/)) {
    const id = Number(pathname.split('/')[3]);
    const body = await parseBody(req);
    const gift = db.giftsList.find(g => g.id === id);
    const rec = db.receptionBookings.find(r => r.id === id || r.linkedGiftId === id);
    if (!gift) return sendJson(res, 404, { ok: false, error: 'الهدية غير موجودة' });
    if (gift.rescheduleStatus !== 'pending_approval') {
      return sendJson(res, 400, { ok: false, error: 'لا يوجد طلب تغيير موعد معلق لهذه الهدية' });
    }

    if (body.decision === 'approve') {
      const targetDate = gift.requestedDate;
      const targetIso = gift.requestedIsoDate || '';
      const targetTime = gift.requestedTime;
      const gSalon = db.salons.find(s => s.id === gift.salonId);
      if (gSalon) {
        const avail = buildSalonAvailableSlots(gSalon, { serviceIds: gift.serviceIds || [], excludeBookingId: String(gift.id) });
        const dayObj = avail.dates.find(d => (targetIso && d.isoDate === targetIso) || (!targetIso && d.label === targetDate));
        const reqStart = Number.isFinite(Number(gift.requestedStartMinute)) ? Number(gift.requestedStartMinute) : parseTimeLabelToMinutes(targetTime);
        const slotObj = dayObj && dayObj.slots.find(sl => sl.full === targetTime || sl.shortTime === targetTime || (reqStart !== null && sl.startMinute === reqStart));
        if (!dayObj || dayObj.isClosedDay || !slotObj || !slotObj.available) {
          return sendJson(res, 409, { ok: false, error: 'الموعد المطلوب لم يعد متاحاً — يرجى اختيار موعد آخر' });
        }
      }
      if (!Array.isArray(gift.rescheduleHistory)) gift.rescheduleHistory = [];
      gift.rescheduleHistory.unshift({
        previousDate: gift.date,
        previousIsoDate: gift.isoDate || '',
        previousTime: gift.time,
        newDate: targetDate,
        newIsoDate: targetIso,
        newTime: targetTime,
        approvedAt: new Date().toISOString()
      });
      gift.date = targetDate;
      if (targetIso) { gift.isoDate = targetIso; gift.appointmentIsoDate = targetIso; }
      gift.time = targetTime;
      if (Number.isFinite(Number(gift.requestedStartMinute))) gift.startMinute = Number(gift.requestedStartMinute);
      if (Number.isFinite(Number(gift.requestedEndMinute))) gift.endMinute = Number(gift.requestedEndMinute);
      gift.rescheduleStatus = 'approved';
      if (rec) {
        rec.date = targetDate;
        if (targetIso) { rec.isoDate = targetIso; rec.appointmentIsoDate = targetIso; }
        rec.time = targetTime;
        rec.rescheduleStatus = 'approved';
      }
      if (!Array.isArray(gift.auditLog)) gift.auditLog = [];
      gift.auditLog.unshift({ action: 'reschedule_approved', details: `تم اعتماد الموعد الجديد: ${targetDate} ${targetTime}`, timestamp: new Date().toISOString() });

      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `gift_resched_ok_${gift.id}_${targetDate}`,
        title: 'تم تأكيد الموعد الجديد للهدية 📅✅',
        text: `تمت الموافقة على تغيير موعد الهدية (${gift.code}) إلى ${targetDate} — ${targetTime} بنجاح!`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_reschedule_approved'
      });
      saveBookingsToDisk();
      broadcastEvent('gift_reschedule_updated', { giftId: gift.id, decision: 'approve', state: db });
      return sendJson(res, 200, { ok: true, decision: 'approve', gift, state: db });
    } else if (body.decision === 'reject') {
      gift.rescheduleStatus = 'rejected';
      if (rec) rec.rescheduleStatus = 'rejected';
      if (!Array.isArray(gift.auditLog)) gift.auditLog = [];
      gift.auditLog.unshift({ action: 'reschedule_rejected', details: 'تم رفض طلب تغيير الموعد والإبقاء على الموعد الأصلي', timestamp: new Date().toISOString() });

      pushNotification({
        recipientRole: 'customer',
        dedupeKey: `gift_resched_no_${gift.id}_${Date.now()}`,
        title: 'تعذر تغيير موعد الهدية ⚠️',
        text: `تعذر تغيير موعد الهدية (${gift.code}) إلى الموعد المطلوب، وتم الإبقاء على الموعد الأصلي (${gift.date} — ${gift.time}).`,
        bookingId: gift.id,
        bookingCode: gift.code,
        type: 'gift_reschedule_rejected'
      });
      saveBookingsToDisk();
      broadcastEvent('gift_reschedule_updated', { giftId: gift.id, decision: 'reject', state: db });
      return sendJson(res, 200, { ok: true, decision: 'reject', gift, state: db });
    }
    return sendJson(res, 400, { ok: false, error: 'قرار غير صالح' });
  }

  if (method === 'POST' && pathname.match(/^\/api\/gifts\/\d+\/transfer-notify$/)) {
    const id = Number(pathname.split('/')[3]);
    const body = await parseBody(req);
    const gift = db.giftsList.find(g => g.id === id);
    const rec = db.receptionBookings.find(r => r.id === id || r.linkedGiftId === id);
    if (!gift || gift.recipientStatus !== 'accepted') {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن الدفع قبل موافقة المستفيدة على الهدية' });
    }
    if (gift.paymentStatus === 'paid' || gift.paymentStatus === 'confirmed' || gift.paymentStatus === 'completed') {
      return sendJson(res, 400, { ok: false, error: 'تم تأكيد دفع هذه الهدية مسبقاً' });
    }
    gift.transferReported = true;
    gift.giftStatus = 'payment_under_review';
    gift.paymentStatus = 'payment_under_review';
    if (body.transferImage) gift.transferImage = body.transferImage;
    if (rec) {
      rec.transferReported = true;
      rec.status = 'pending_transfer';
      rec.statusLabel = 'الدفع تحت المراجعة ⏳';
      if (body.transferImage) rec.transferImage = body.transferImage;
    }
    pushNotification({
      recipientRole: 'operator',
      recipientSalonId: (rec && rec.salonId) || gift.salonId || 'taj_al_aroos',
      title: 'إشعار تحويل بنكي لهدية 🏦',
      text: `أبلغ المُهدي ${gift.senderName} عن تحويل مبلغ الهدية ${gift.code} (${gift.totalPrice} ريال) — الدفع تحت المراجعة.`,
      bookingId: id,
      bookingCode: gift.code || `#${id}`,
      type: 'gift_transfer'
    });
    pushNotification({
      recipientRole: 'customer',
      title: 'الدفع تحت المراجعة ⏳',
      text: `تم إرسال إشعار التحويل للهدية (${gift.code}) إلى المشغل وجارٍ التحقق من الاستلام.`,
      bookingId: id,
      bookingCode: gift.code || `#${id}`,
      type: 'gift_transfer'
    });
    saveBookingsToDisk();
    broadcastEvent('gift_transfer_reported', { giftId: id, state: db });
    return sendJson(res, 200, { ok: true, gift, state: db });
  }

  if (method === 'POST' && pathname.match(/^\/api\/gifts\/\d+\/confirm-payment$/)) {
    const id = Number(pathname.split('/')[3]);
    const body = await parseBody(req);
    const gift = db.giftsList.find(g => g.id === id);
    const rec = db.receptionBookings.find(r => r.id === id || r.linkedGiftId === id);
    if (!rec && !gift) return sendJson(res, 404, { ok: false, error: 'السجل غير موجود' });

    if (body.received === false) {
      if (gift) {
        gift.paymentStatus = 'pending_payment';
        gift.giftStatus = 'pending_payment';
        gift.transferReported = false;
      }
      if (rec) {
        rec.status = 'pending_payment';
        rec.statusLabel = 'لم يصل المبلغ — في انتظار الدفع';
        rec.transferReported = false;
      }
      pushNotification({
        recipientRole: 'customer',
        title: 'لم يتم تأكيد التحويل ⚠️',
        text: `أفاد المشغل بعدم وصول التحويل للهدية #${id} حتى الآن. يرجى التأكد وإعادة المحاولة.`,
        bookingId: id,
        bookingCode: (gift && gift.code) || `#${id}`,
        type: 'gift_payment_unconfirmed'
      });
      saveBookingsToDisk();
      return sendJson(res, 200, { ok: true, confirmed: false, state: db });
    }

    if (gift) {
      gift.paymentStatus = 'paid';
      gift.giftStatus = 'paid';
    }
    if (rec) {
      rec.status = 'confirmed';
      rec.statusLabel = 'تم الدفع ✅';
    }
    pushNotification({
      recipientRole: 'customer',
      title: 'تم تأكيد دفع الهدية بنجاح! 🎁✅',
      text: `تم تأكيد استلام مبلغ هديتك ${(gift && gift.code) || ('#' + id)} بنجاح! الهدية الآن جاهزة للتنفيذ في المشغل.`,
      bookingId: id,
      bookingCode: (gift && gift.code) || `#${id}`,
      type: 'gift_paid'
    });
    pushNotification({
      recipientRole: 'operator',
      recipientSalonId: (rec && rec.salonId) || (gift && gift.salonId) || 'taj_al_aroos',
      title: 'هدية مدفوعة وجاهزة للتنفيذ 🎁✅',
      text: `تم تأكيد دفع الهدية ${(gift && gift.code) || ('#' + id)} بنجاح وأصبحت جاهزة للمتابعة والتنفيذ.`,
      bookingId: id,
      bookingCode: (gift && gift.code) || `#${id}`,
      type: 'gift_paid'
    });
    saveBookingsToDisk();
    broadcastEvent('gift_paid', { giftId: id, state: db });
    return sendJson(res, 200, { ok: true, confirmed: true, state: db });
  }

  if (method === 'POST' && pathname.match(/^\/api\/gifts\/\d+\/complete-service$/)) {
    const id = Number(pathname.split('/')[3]);
    const body = await parseBody(req);
    const rec = db.receptionBookings.find(r => r.id === id || r.linkedGiftId === id);
    const gift = db.giftsList.find(g => g.id === id);
    if (!rec) return sendJson(res, 404, { ok: false, error: 'السجل غير موجود' });
    if (rec.status !== 'confirmed' && (!gift || (gift.paymentStatus !== 'paid' && gift.paymentStatus !== 'confirmed'))) {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن تنفيذ خدمة الهدية قبل تأكيد الدفع الفعلي! 🔒' });
    }
    if (rec.giftServiceCompleted || rec.status === 'completed') {
      return sendJson(res, 400, { ok: false, error: 'تم إتمام خدمة الهدية مسبقاً ولا يمكن تكرار العملية' });
    }
    const list = rec.servicesList || [];
    if (body.serviceName) {
      const srv = list.find(s => s.name === body.serviceName);
      if (srv) srv.done = true;
    } else {
      list.forEach(s => { s.done = true; });
    }
    const allDone = list.length === 0 || list.every(s => s.done);
    if (allDone) {
      rec.status = 'completed';
      rec.statusLabel = 'اكتملت الهدية ✅';
      rec.giftServiceCompleted = true;
      if (gift) {
        gift.paymentStatus = 'completed';
        gift.giftStatus = 'completed';
      }
      pushNotification({
        recipientRole: 'customer',
        title: 'تم تنفيذ خدمة الهدية بنجاح 🎁✅',
        text: `تم إتمام تنفيذ خدمة الهدية ${(gift && gift.code) || ('#' + id)} بنجاح للمستفيدة ${(gift && gift.recipientName) || ''}. شكراً لاستخدامكم سيح! 🌸`,
        bookingId: id,
        bookingCode: (gift && gift.code) || `#${id}`,
        type: 'chime'
      });
    }
    saveBookingsToDisk();
    broadcastEvent('gift_completed', { giftId: id, allDone, state: db });
    return sendJson(res, 200, { ok: true, allDone, state: db });
  }

  if (method === 'POST' && pathname === '/api/partner-requests') {
    const body = await parseBody(req);
    const activeCity = db.cities.find(c => c.name === body.city && c.status === 'active');
    if (!body.name || body.name.trim().length < 3 || !activeCity || !/^05\d{8}$/.test(body.phone || '')) {
      return sendJson(res, 400, { ok: false, error: 'يرجى التحقق من الاسم، مدينة مفعّلة، ورقم جوال 05xxxxxxxx' });
    }
    let newId = db.nextIdCounter++;
    while (
      db.salons.some(s => s.id === `salon_${newId}`) ||
      (db.receptionBookings || []).some(b => b.salonId === `salon_${newId}`) ||
      (db.offers || []).some(o => o.salonId === `salon_${newId}`)
    ) {
      newId = db.nextIdCounter++;
    }
    const reqPlanKey = normalizePlanKey(body.plan || 'free');
    const reqPkg = PACKAGE_CATALOG[reqPlanKey];
    const reqObj = {
      id: newId,
      accountType: 'workshop',
      salonId: body.salonId || null,
      salonName: body.name.trim(),
      avatar: 'assets/extracted/salon_gallery_main.jpg',
      city: activeCity.name,
      district: body.district || 'حي المركز',
      phone: body.phone.trim(),
      plan: reqPkg.code,
      planLabel: reqPkg.label,
      duration: 'شهري (عرض المؤسسين 3 أشهر)',
      amount: reqPkg.price,
      date: 'الآن',
      transferNote: 'طلب انضمام عبر تطبيق سيح (واتساب)',
      status: 'pending',
      statusLabel: 'بانتظار المراجعة'
    };
    db.ownerSubscriptions.unshift(reqObj);
    db.partnerRequests.unshift(reqObj);
    db.ownerKpis.pending += 1;
    db.ownerKpis.totalSalons += 1;
    pushNotification({
      recipientRole: 'admin',
      title: 'طلب اشتراك مشغل جديد 👑',
      text: `تقدّم مشغل "${reqObj.salonName}" في مدينة ${reqObj.city} بطلب اشتراك جديد (${reqObj.plan}) بانتظار مراجعتك.`,
      targetTab: 'subscriptions',
      type: 'partner_request'
    });
    return sendJson(res, 200, { ok: true, request: reqObj, state: db });
  }

  // Admin: Platform Bank Transfer Settings
  if (method === 'POST' && pathname === '/api/owner/bank-settings') {
    const body = await parseBody(req);
    if (!requireAdminPermission(req, res, 'settings.manage')) return;
    const bankName = (body.bankName || '').trim();
    const accountHolder = (body.accountHolder || '').trim();
    const iban = (body.iban || '').trim().toUpperCase();
    const accountNumber = (body.accountNumber || '').trim();
    const instructions = (body.instructions || '').trim();
    if (!bankName || !accountHolder || (!iban && !accountNumber)) {
      return sendJson(res, 400, { ok: false, error: 'يرجى إدخال اسم البنك واسم المستفيد ورقم الآيبان أو الحساب' });
    }
    const before = { ...(db.platformBankSettings || {}) };
    db.platformBankSettings = { bankName, accountHolder, iban, accountNumber, instructions, updatedAt: new Date().toISOString() };
    savePlatformBankSettingsToDisk();
    recordAdminAudit('update_bank_settings', 'platform', 'bank', before, db.platformBankSettings, `تحديث بيانات التحويل البنكي (${bankName})`);
    broadcastEvent('subscription_upgrade_updated', { bankSettings: db.platformBankSettings, state: db });
    return sendJson(res, 200, { ok: true, bankSettings: db.platformBankSettings, state: db });
  }

  // Admin: Approve / Activate or Reject a subscription / upgrade request (Atomic Transaction)
  if (method === 'POST' && pathname.match(/^\/api\/owner\/subscriptions\/\d+\/(activate|approve)$/)) {
    const body = await parseBody(req).catch(() => ({}));
    if (!requireAdminPermission(req, res, 'subscriptions.manage')) return;
    const id = Number(pathname.split('/')[4]);
    const sub = db.ownerSubscriptions.find(x => x.id === id);
    if (!sub) return sendJson(res, 404, { ok: false, error: 'طلب الاشتراك غير موجود' });
    if (sub.status === 'approved' || sub.status === 'active') {
      return sendJson(res, 409, { ok: false, error: 'تمت الموافقة على هذا الطلب وتفعيله مسبقاً' });
    }
    if (sub.status === 'cancelled') {
      return sendJson(res, 409, { ok: false, error: 'لا يمكن اعتماد طلب تم إلغاؤه' });
    }

    const lockKey = sub.salonId || `sub_${sub.id}`;
    return withSalonLock(lockKey, async () => {
      const subBefore = JSON.parse(JSON.stringify(sub));
      const existingSalon = (sub.salonId ? db.salons.find(s => s.id === sub.salonId) : null)
        || (!sub.salonId ? db.salons.find(s => s.name === sub.salonName) : null);
      const salonBefore = existingSalon ? JSON.parse(JSON.stringify(existingSalon)) : null;
      const kpisBefore = { ...db.ownerKpis };
      let addedNewSalon = false;

      try {
        const planKey = normalizePlanKey(sub.plan);
        const pkg = PACKAGE_CATALOG[planKey];
        const nowIso = new Date().toISOString();
        const days = Number(pkg.durationDays) > 0 ? Number(pkg.durationDays) : 30;
        const endIso = planKey === 'free' ? null : new Date(Date.now() + days * 86400000).toISOString();
        const reviewer = (body.reviewedBy || 'مالك التطبيق (Admin)').trim();

        let targetSalon = existingSalon;
        if (!targetSalon) {
          targetSalon = {
            id: `salon_${sub.id}`,
            name: sub.salonName,
            type: 'صالون نسائي',
            city: sub.city || db.selectedCity,
            district: sub.district || 'حي الخزامى',
            plan: planKey,
            badge: pkg.badge,
            hasEmbeddedBadge: false,
            image: sub.avatar || 'assets/extracted/salon_gallery_main.jpg',
            gallery: 'assets/extracted/salon_gallery_main.jpg',
            rating: 4.9,
            hours: '1:00 م - 10:00 م',
            phone: sub.phone || '',
            isOpen: true,
            giftsEnabled: true
          };
          db.salons.push(targetSalon);
          addedNewSalon = true;
        }
        targetSalon.plan = planKey;
        targetSalon.badge = pkg.badge;
        targetSalon.subscription = {
          accountType: 'workshop',
          plan: planKey,
          status: 'active',
          startDate: nowIso,
          endDate: endIso,
          updatedAt: nowIso
        };

        sub.status = 'approved';
        sub.statusLabel = 'تمت الموافقة والتفعيل';
        sub.reviewedBy = reviewer;
        sub.reviewedAt = nowIso;
        sub.decisionNote = (body.decisionNote || 'تمت مراجعة إيصال التحويل واعتماد الترقية').trim();
        sub.salonId = targetSalon.id;
        sub.accountType = 'workshop';
        db.ownerKpis.active += 1;
        db.ownerKpis.pending = Math.max(0, db.ownerKpis.pending - 1);

        sortSalonsByPlan(db.salons);
        saveSalonsToDisk();
        saveOwnerSubscriptionsToDisk();
        syncAllSalonsSubscriptions();

        recordAdminAudit(
          'approve_upgrade_request',
          'subscription_upgrade',
          String(sub.id),
          { status: subBefore.status, salonPlan: salonBefore ? salonBefore.plan : null },
          { status: sub.status, salonPlan: targetSalon.plan, reviewedBy: reviewer, reviewedAt: nowIso },
          `اعتماد طلب ترقية "${targetSalon.name}" إلى باقة ${pkg.label}`
        );

        pushNotification({
          recipientRole: 'operator',
          recipientSalonId: targetSalon.id,
          title: `تم اعتماد وترقية الباقة إلى ${pkg.label} 👑`,
          text: `تمت الموافقة على إيصال التحويل وترقية اشتراك "${targetSalon.name}" إلى باقة ${pkg.label} بنجاح!`,
          targetTab: 'settings',
          type: 'chime'
        });
        broadcastEvent('subscription_upgrade_updated', { salonId: targetSalon.id, sub, state: db });
        return sendJson(res, 200, { ok: true, sub, salon: targetSalon, state: db });
      } catch (txErr) {
        // Atomic rollback
        Object.assign(sub, subBefore);
        if (existingSalon && salonBefore) {
          Object.assign(existingSalon, salonBefore);
        } else if (addedNewSalon) {
          db.salons = db.salons.filter(s => s.id !== `salon_${sub.id}`);
        }
        db.ownerKpis = kpisBefore;
        return sendJson(res, 500, { ok: false, error: 'فشل تنفيذ الترقية الذرية وتم التراجع عن التغييرات: ' + txErr.message });
      }
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/owner\/subscriptions\/\d+\/reject$/)) {
    const body = await parseBody(req).catch(() => ({}));
    if (!requireAdminPermission(req, res, 'subscriptions.manage')) return;
    const id = Number(pathname.split('/')[4]);
    const sub = db.ownerSubscriptions.find(x => x.id === id);
    if (!sub) return sendJson(res, 404, { ok: false, error: 'طلب الاشتراك غير موجود' });
    if (sub.status === 'approved' || sub.status === 'active') {
      return sendJson(res, 409, { ok: false, error: 'لا يمكن رفض طلب تمت الموافقة عليه وتفعيله مسبقاً' });
    }
    const reason = (body.rejectionReason || body.reason || '').trim();
    if (!reason || reason.length < 3) {
      return sendJson(res, 400, { ok: false, error: 'يرجى كتابة سبب واضح للرفض (3 أحرف على الأقل)' });
    }
    const nowIso = new Date().toISOString();
    const reviewer = (body.reviewedBy || 'مالك التطبيق (Admin)').trim();
    const beforeSnap = { status: sub.status, rejectionReason: sub.rejectionReason || null };
    sub.status = 'rejected';
    sub.statusLabel = 'مرفوض';
    sub.rejectionReason = reason;
    sub.reviewedBy = reviewer;
    sub.reviewedAt = nowIso;
    db.ownerKpis.pending = Math.max(0, db.ownerKpis.pending - 1);
    saveOwnerSubscriptionsToDisk();
    syncAllSalonsSubscriptions();

    recordAdminAudit(
      'reject_upgrade_request',
      'subscription_upgrade',
      String(sub.id),
      beforeSnap,
      { status: 'rejected', rejectionReason: reason, reviewedBy: reviewer, reviewedAt: nowIso },
      `رفض طلب ترقية "${sub.salonName}" — السبب: ${reason}`
    );

    if (sub.salonId) {
      pushNotification({
        recipientRole: 'operator',
        recipientSalonId: sub.salonId,
        title: 'تم رفض طلب ترقية الباقة ⚠️',
        text: `تم رفض طلب الترقية إلى باقة ${sub.planLabel || sub.plan}. السبب: ${reason} — يمكنك إعادة تقديم الطلب بعد تصحيح الإيصال.`,
        targetTab: 'settings',
        type: 'upgrade_rejected'
      });
    }
    broadcastEvent('subscription_upgrade_updated', { salonId: sub.salonId, sub, state: db });
    return sendJson(res, 200, { ok: true, sub, state: db });
  }

  if (method === 'POST' && pathname === '/api/owner/salons') {
    if (!requireAdminPermission(req, res, 'salons.create')) return;
    const body = await parseBody(req);
    const activeCity = db.cities.find(c => c.name === body.city && c.status === 'active');
    if (!body.name || body.name.trim().length < 3 || !activeCity || !body.district || body.district.trim().length < 2 || !/^05\d{8}$/.test(body.phone || '')) {
      return sendJson(res, 400, { ok: false, error: 'بيانات المشغل غير مكتملة أو المدينة غير مفعلة بعد.' });
    }
    let newId = db.nextIdCounter++;
    while (
      db.salons.some(s => s.id === `salon_${newId}`) ||
      (db.receptionBookings || []).some(b => b.salonId === `salon_${newId}`) ||
      (db.offers || []).some(o => o.salonId === `salon_${newId}`)
    ) {
      newId = db.nextIdCounter++;
    }
    const planKey = normalizePlanKey(body.plan || 'free');
    const pkg = PACKAGE_CATALOG[planKey];
    const nowIso = new Date().toISOString();
    const endIso = planKey === 'free' ? null : new Date(Date.now() + 30 * 86400000).toISOString();

    const lat = body.lat ? Number(body.lat) : (activeCity.name === 'الخرج' ? 24.1485 : 24.7136);
    const lng = body.lng ? Number(body.lng) : (activeCity.name === 'الخرج' ? 47.3090 : 46.6753);
    const mapUrl = (body.mapUrl && body.mapUrl.trim()) ? body.mapUrl.trim() : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    const newSalon = {
      id: `salon_${newId}`,
      name: body.name.trim(),
      type: 'صالون نسائي',
      city: activeCity.name,
      district: body.district.trim(),
      plan: planKey,
      badge: pkg.badge,
      hasEmbeddedBadge: false,
      image: 'assets/extracted/salon_gallery_main.jpg',
      gallery: 'assets/extracted/salon_gallery_main.jpg',
      rating: 5.0,
      hours: '1:00 م - 10:30 م',
      phone: body.phone.trim(),
      lat,
      lng,
      mapUrl,
      isOpen: true,
      giftsEnabled: true,
      subscription: {
        accountType: 'workshop',
        plan: planKey,
        status: 'active',
        startDate: nowIso,
        endDate: endIso,
        updatedAt: nowIso
      }
    };
    db.salons.push(newSalon);
    sortSalonsByPlan(db.salons);
    saveSalonsToDisk();
    activeCity.salonsCount = db.salons.filter(s => s.city === activeCity.name).length;

    db.ownerSubscriptions.unshift({
      id: newId,
      accountType: 'workshop',
      salonId: newSalon.id,
      salonName: newSalon.name,
      avatar: newSalon.image,
      city: newSalon.city,
      district: newSalon.district,
      plan: pkg.code,
      planLabel: pkg.label,
      duration: 'شهري',
      amount: pkg.price,
      date: 'الآن',
      transferNote: planKey === 'free' ? 'تعيين تلقائي للباقة المجانية عند التسجيل' : 'تسجيل واعتماد مباشر من المالك',
      status: 'active',
      statusLabel: 'تم التفعيل'
    });
    db.ownerKpis.totalSalons += 1;
    db.ownerKpis.active += 1;
    db.receptionBookings.unshift({
      id: db.nextIdCounter++,
      salonId: newSalon.id,
      kind: 'booking',
      service: 'جلسة تجميل وعناية شاملة (طلب تجريبي)',
      time: '3:00 م',
      status: 'pending_approval',
      statusLabel: 'بانتظار الموافقة',
      isGift: false,
      isDemoSeed: true,
      turnNumber: 1,
      customerPhone: newSalon.phone,
      notes: 'أول حجز تجريبي بعد تسجيل المشغل الجديد 🌸'
    });
    syncAllSalonsSubscriptions();
    pushNotification({
      recipientRole: 'customer',
      title: `مشغل جديد في ${newSalon.city} 👑`,
      text: `انضم مشغل جديد "${newSalon.name}" في مدينة ${newSalon.city} — احجزي دورك الآن! 🌸`,
      type: 'new_salon'
    });
    return sendJson(res, 200, { ok: true, salon: newSalon, state: db });
  }

  // Admin: Change / Upgrade / Downgrade / Renew / Expire a workshop subscription
  if (method === 'POST' && pathname.match(/^\/api\/owner\/salons\/[^/]+\/subscription$/)) {
    if (!requireAdminPermission(req, res, 'salons.edit')) return;
    const salonId = decodeURIComponent(pathname.split('/')[4]);
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    const body = await parseBody(req);
    const currentSub = ensureSalonSubscription(salon);
    const beforeSnapshot = { ...currentSub };
    const planKey = body.plan ? normalizePlanKey(body.plan) : normalizePlanKey(currentSub.plan);
    const pkg = PACKAGE_CATALOG[planKey];
    const nowIso = new Date().toISOString();
    const days = Number(body.durationDays) > 0 ? Number(body.durationDays) : (pkg.durationDays || 30);

    let nextStatus = body.status === 'expired' ? 'expired' : 'active';
    let nextStart = body.startDate || currentSub.startDate || nowIso;
    let nextEnd = currentSub.endDate;

    if (body.renew || body.plan) {
      nextStart = nowIso;
      nextEnd = planKey === 'free' && !body.endDate ? null : (body.endDate || new Date(Date.now() + days * 86400000).toISOString());
    }
    if (body.endDate !== undefined && !body.renew) {
      nextEnd = body.endDate;
    }
    if (nextStatus === 'expired' && !body.endDate) {
      nextEnd = new Date(Date.now() - 86400000).toISOString();
    }

    salon.plan = planKey;
    salon.badge = pkg.badge;
    salon.subscription = {
      accountType: 'workshop',
      plan: planKey,
      status: nextStatus,
      startDate: nextStart,
      endDate: nextEnd,
      updatedAt: nowIso
    };

    // Preserve all existing bookings, offers, and portfolio items on downgrade!
    sortSalonsByPlan(db.salons);
    saveSalonsToDisk();
    syncAllSalonsSubscriptions();

    recordAdminAudit(
      nextStatus === 'expired' ? 'expire_subscription' : (body.renew ? 'renew_subscription' : 'change_subscription'),
      'salon',
      salon.id,
      beforeSnapshot,
      { ...salon.subscription },
      `تحديث اشتراك مشغل ${salon.name} إلى ${pkg.label} (${nextStatus})`
    );

    pushNotification({
      recipientRole: 'operator',
      recipientSalonId: salon.id,
      title: nextStatus === 'expired' ? 'تنبيه: انتهاء اشتراك المشغل ⚠️' : `تحديث باقة الاشتراك إلى ${pkg.label} 💎`,
      text: nextStatus === 'expired'
        ? `تم تحديث حالة اشتراك "${salon.name}" إلى منتهي — يرجى التجديد لاستعادة الصلاحيات.`
        : `قامت الإدارة بتحديث باقة "${salon.name}" إلى ${pkg.label} بنجاح.`,
      targetTab: 'settings',
      type: 'subscription_update'
    });

    return sendJson(res, 200, { ok: true, salon, usage: getSalonSubscriptionUsage(salon.id), state: db });
  }

  // Workshop: Request package upgrade (requires uploaded receipt proof, stays pending_review until Admin approves)
  if (method === 'POST' && pathname === '/api/reception/subscription/upgrade-request') {
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    const planKey = normalizePlanKey(body.plan);
    if (!PACKAGE_CATALOG[planKey] || planKey === 'free') {
      return sendJson(res, 400, { ok: false, error: 'يرجى اختيار باقة مدفوعة صالحة للترقية (Plus أو VIP أو PRO)' });
    }
    const receiptUrl = (body.receiptUrl || '').trim();
    const receiptFileName = (body.receiptFileName || '').trim();
    if (!receiptUrl || receiptUrl.startsWith('data:') || !receiptUrl.startsWith('/api/upgrade-receipts/') || !receiptFileName) {
      return sendJson(res, 400, { ok: false, error: 'يرجى رفع صورة إيصال التحويل البنكي أولاً قبل إرسال طلب الترقية' });
    }
    const safeReceiptFile = path.basename(receiptFileName);
    const fullReceiptPath = path.join(UPLOADS_UPGRADE_RECEIPTS_DIR, safeReceiptFile);
    if (!fs.existsSync(fullReceiptPath)) {
      return sendJson(res, 400, { ok: false, error: 'ملف إيصال التحويل غير موجود في التخزين، يرجى إعادة رفعه' });
    }

    // Prevent duplicate pending upgrade requests for the same workshop
    const existingPending = (db.ownerSubscriptions || []).find(s =>
      s.salonId === salon.id && (s.status === 'pending' || s.status === 'pending_review')
    );
    if (existingPending) {
      return sendJson(res, 409, {
        ok: false,
        code: 'duplicate_pending_upgrade',
        error: `لديك طلب ترقية قيد المراجعة بالفعل إلى باقة ${existingPending.planLabel || existingPending.plan} — يرجى انتظار قرار الإدارة أو إلغاء الطلب السابق.`
      });
    }

    const pkg = PACKAGE_CATALOG[planKey];
    const curPlanKey = normalizePlanKey(salon.subscription?.plan || salon.plan);
    const curPkg = PACKAGE_CATALOG[curPlanKey] || PACKAGE_CATALOG.free;
    let newId = db.nextIdCounter++;
    while (
      db.salons.some(s => s.id === `salon_${newId}`) ||
      (db.receptionBookings || []).some(b => b.salonId === `salon_${newId}`) ||
      (db.offers || []).some(o => o.salonId === `salon_${newId}`) ||
      (db.ownerSubscriptions || []).some(x => x.id === newId)
    ) {
      newId = db.nextIdCounter++;
    }
    const nowIso = new Date().toISOString();
    const reqObj = {
      id: newId,
      accountType: 'workshop',
      requestType: 'upgrade',
      salonId: salon.id,
      salonName: salon.name,
      avatar: salon.image || 'assets/extracted/salon_gallery_main.jpg',
      city: salon.city,
      district: salon.district || '',
      phone: salon.phone || '',
      currentPlan: curPkg.code,
      currentPlanLabel: curPkg.label,
      plan: pkg.code,
      planLabel: pkg.label,
      duration: 'شهري',
      amount: pkg.price,
      date: new Date().toLocaleString('ar-SA', { timeZone: DEFAULT_TIMEZONE, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      createdAt: nowIso,
      transferNote: (body.transferNote || 'طلب ترقية باقة مرفق بإيصال التحويل البنكي').trim(),
      receiptUrl,
      receiptFileName: safeReceiptFile,
      receiptOriginalName: (body.receiptOriginalName || safeReceiptFile).trim(),
      receiptMimeType: (body.receiptMimeType || 'image/jpeg').trim(),
      receiptBytes: Number(body.receiptBytes) || 0,
      status: 'pending_review',
      statusLabel: 'قيد مراجعة الأدمن',
      rejectionReason: null,
      reviewedBy: null,
      reviewedAt: null
    };
    db.ownerSubscriptions.unshift(reqObj);
    db.ownerKpis.pending += 1;
    saveOwnerSubscriptionsToDisk();
    syncAllSalonsSubscriptions();

    pushNotification({
      recipientRole: 'admin',
      title: `طلب ترقية باقة جديد (${pkg.label}) 💎`,
      text: `أرسل مشغل "${salon.name}" طلب ترقية من ${curPkg.label} إلى ${pkg.label} (${pkg.price} ريال) مرفقاً بإيصال التحويل.`,
      targetTab: 'subscriptions',
      type: 'upgrade_request'
    });
    broadcastEvent('subscription_upgrade_updated', { salonId: salon.id, sub: reqObj, state: db });

    return sendJson(res, 201, { ok: true, request: reqObj, state: db });
  }

  // Workshop: Cancel own pending upgrade request
  if (method === 'POST' && pathname.match(/^\/api\/reception\/subscription\/upgrade-request\/\d+\/cancel$/)) {
    const body = await parseBody(req).catch(() => ({}));
    const id = Number(pathname.split('/')[5]);
    const sub = (db.ownerSubscriptions || []).find(x => x.id === id);
    if (!sub) return sendJson(res, 404, { ok: false, error: 'الطلب غير موجود' });
    if (body.salonId && sub.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بإلغاء طلب مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, sub.salonId)) return;
    if (sub.status === 'approved' || sub.status === 'active') {
      return sendJson(res, 409, { ok: false, error: 'لا يمكن إلغاء طلب تمت الموافقة عليه بالفعل' });
    }
    if (sub.status !== 'pending_review' && sub.status !== 'pending') {
      return sendJson(res, 409, { ok: false, error: 'لا يمكن إلغاء هذا الطلب في حالته الحالية' });
    }
    sub.status = 'cancelled';
    sub.statusLabel = 'ملغي';
    sub.cancelledAt = new Date().toISOString();
    db.ownerKpis.pending = Math.max(0, db.ownerKpis.pending - 1);
    saveOwnerSubscriptionsToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('subscription_upgrade_updated', { salonId: sub.salonId, sub, state: db });
    return sendJson(res, 200, { ok: true, sub, state: db });
  }

  // Workshop Offers CRUD with full package feature & concurrency enforcement
  if (method === 'GET' && pathname === '/api/offers') {
    syncAllSalonsSubscriptions();
    const qUrl = new URL(req.url, 'http://localhost');
    const city = qUrl.searchParams.get('city');
    const includeAll = qUrl.searchParams.get('all') === '1';
    const list = (db.offers || []).filter(o => {
      if (!o || o.status === 'deleted') return false;
      if (!includeAll && !o.isLiveNow) return false;
      if (city && o.city && o.city !== city) return false;
      return true;
    });
    return sendJson(res, 200, { ok: true, offers: list });
  }

  if (method === 'POST' && pathname === '/api/offers') {
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    return withSalonLock(salon.id, async () => {
      const featureGate = checkSalonFeature(salon.id, 'create_offers');
      if (!featureGate.allowed) {
        return sendJson(res, featureGate.status, { ok: false, ...featureGate });
      }
      const limitGate = checkSalonLimit(salon.id, 'offers');
      if (!limitGate.allowed) {
        return sendJson(res, limitGate.status, { ok: false, ...limitGate });
      }
      const usage = limitGate.usage;

      const title = (body.title || '').trim();
      const price = Number(body.price);
      const oldPrice = Number(body.oldPrice || body.price);
      if (!title || title.length < 3 || !Number.isFinite(price) || price <= 0) {
        return sendJson(res, 400, { ok: false, error: 'يرجى إدخال عنوان العرض وسعر صحيح' });
      }

      // Prevent duplicate rapid-click creation for the same workshop
      const dupOffer = (db.offers || []).find(o =>
        o.salonId === salon.id &&
        o.status !== 'deleted' &&
        o.status !== 'cancelled_permanently' &&
        o.title.trim().toLowerCase() === title.toLowerCase() &&
        (Date.now() - new Date(o.createdAt || 0).getTime()) < 5000
      );
      if (dupOffer) {
        return sendJson(res, 409, { ok: false, code: 'duplicate_offer', error: 'تم إرسال هذا العرض بالفعل — يرجى عدم التكرار' });
      }

      const publishMode = body.publishMode === 'scheduled' ? 'scheduled' : 'immediate';
      const parsedStart = publishMode === 'scheduled' ? parseCairoDateTime(body.startAt) : new Date();
      if (publishMode === 'scheduled') {
        const schedGate = checkSalonFeature(salon.id, 'offer_schedule');
        if (!schedGate.allowed) return sendJson(res, schedGate.status, { ok: false, ...schedGate });
        if (!parsedStart) {
          return sendJson(res, 400, { ok: false, error: 'يرجى تحديد تاريخ ووقت بداية صحيح لجدولة العرض' });
        }
      }
      const parsedExpires = body.expiresAt ? parseCairoDateTime(body.expiresAt) : null;
      if (body.expiresAt) {
        const expGate = checkSalonFeature(salon.id, 'offer_expiry_date');
        if (!expGate.allowed) return sendJson(res, expGate.status, { ok: false, ...expGate });
        if (!parsedExpires) {
          return sendJson(res, 400, { ok: false, error: 'تاريخ انتهاء العرض غير صالح' });
        }
        if (parsedStart && parsedExpires.getTime() <= parsedStart.getTime()) {
          return sendJson(res, 400, { ok: false, error: 'يجب أن يكون تاريخ انتهاء العرض بعد تاريخ البداية' });
        }
      }
      const allowedDays = Array.isArray(body.allowedDays) ? body.allowedDays.map(Number).filter(d => d >= 0 && d <= 6) : [];
      const startHour = body.startHour ? String(body.startHour).trim() : null;
      const endHour = body.endHour ? String(body.endHour).trim() : null;
      if (allowedDays.length > 0 || startHour || endHour) {
        const dhGate = checkSalonFeature(salon.id, 'offer_days_hours');
        if (!dhGate.allowed) return sendJson(res, dhGate.status, { ok: false, ...dhGate });
      }
      const weeklyRecurring = !!body.weeklyRecurring;
      const recurringDays = Array.isArray(body.recurringDays) ? body.recurringDays.map(Number).filter(d => d >= 0 && d <= 6) : [];
      if (weeklyRecurring) {
        const recGate = checkSalonFeature(salon.id, 'offer_weekly_recurring');
        if (!recGate.allowed) return sendJson(res, recGate.status, { ok: false, ...recGate });
        if (recurringDays.length === 0) {
          return sendJson(res, 400, { ok: false, error: 'يرجى اختيار يوم واحد على الأقل للتكرار الأسبوعي' });
        }
      }
      const isFeatured = !!body.isFeatured;
      if (isFeatured) {
        const featGate = checkSalonFeature(salon.id, 'offer_featured_single');
        if (!featGate.allowed) return sendJson(res, featGate.status, { ok: false, ...featGate });
        (db.offers || []).forEach(o => { if (o.salonId === salon.id) o.isFeatured = false; });
      }

      const nowIso = new Date().toISOString();
      const isFutureSchedule = publishMode === 'scheduled' && parsedStart && parsedStart.getTime() > Date.now();
      const safeOldPrice = Number.isFinite(oldPrice) && oldPrice >= price ? oldPrice : price;
      const discountPercent = safeOldPrice > price ? Math.round(((safeOldPrice - price) / safeOldPrice) * 100) : 0;
      const description = (body.description || '').trim();
      const services = Array.isArray(body.services)
        ? body.services.map(s => String(s).trim()).filter(Boolean)
        : (typeof body.services === 'string' ? body.services.split(/[,،\n]/).map(s => s.trim()).filter(Boolean) : []);
      const newOffer = {
        id: `off_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        salonId: salon.id,
        salonName: salon.name,
        salonImage: salon.image || 'assets/extracted/salon_gallery_main.jpg',
        address: salon.district || salon.city || '',
        plan: usage.plan,
        title,
        description,
        services,
        price,
        oldPrice: safeOldPrice,
        discountPercent,
        city: salon.city,
        status: isFutureSchedule ? 'scheduled' : 'active',
        publishMode,
        startAt: parsedStart ? parsedStart.toISOString() : nowIso,
        publishedAt: isFutureSchedule ? null : nowIso,
        expiresAt: parsedExpires ? parsedExpires.toISOString() : null,
        allowedDays,
        startHour,
        endHour,
        weeklyRecurring,
        recurringDays,
        isFeatured,
        active: !isFutureSchedule,
        createdAt: nowIso
      };
      db.offers.unshift(newOffer);
      syncAllSalonsSubscriptions();
      saveOffersToDisk();
      broadcastEvent('offer_updated', { salonId: salon.id, offer: newOffer, state: db });
      return sendJson(res, 201, { ok: true, offer: newOffer, offers: db.offers, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/offers\/[^/]+\/edit$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const offer = (db.offers || []).find(o => o.id === id);
    if (!offer) return sendJson(res, 404, { ok: false, error: 'العرض غير موجود' });
    if (body.salonId && offer.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, code: 'forbidden_cross_workshop', error: 'غير مصرح بتعديل عرض مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, offer.salonId)) return;
    if (offer.status === 'cancelled_permanently') {
      return sendJson(res, 400, { ok: false, code: 'offer_cancelled_permanently', error: 'لا يمكن تعديل عرض تم إلغاؤه نهائياً' });
    }
    const editGate = checkSalonFeature(offer.salonId, 'offer_edit');
    if (!editGate.allowed) {
      return sendJson(res, editGate.status, { ok: false, ...editGate });
    }
    if (body.title && body.title.trim().length >= 3) offer.title = body.title.trim();
    if (body.description !== undefined) offer.description = String(body.description || '').trim();
    if (body.services !== undefined) {
      offer.services = Array.isArray(body.services)
        ? body.services.map(s => String(s).trim()).filter(Boolean)
        : String(body.services || '').split(/[,،\n]/).map(s => s.trim()).filter(Boolean);
    }
    if (body.price !== undefined && Number(body.price) > 0) offer.price = Number(body.price);
    if (body.oldPrice !== undefined && Number(body.oldPrice) > 0) offer.oldPrice = Number(body.oldPrice);
    if (offer.oldPrice && offer.price && Number(offer.oldPrice) > Number(offer.price)) {
      offer.discountPercent = Math.round(((Number(offer.oldPrice) - Number(offer.price)) / Number(offer.oldPrice)) * 100);
    } else {
      offer.discountPercent = 0;
    }
    if (body.startAt !== undefined) {
      const schedGate = checkSalonFeature(offer.salonId, 'offer_schedule');
      if (!schedGate.allowed) return sendJson(res, schedGate.status, { ok: false, ...schedGate });
      const parsedEditStart = body.startAt ? parseCairoDateTime(body.startAt) : null;
      if (body.startAt && !parsedEditStart) {
        return sendJson(res, 400, { ok: false, error: 'تاريخ ووقت البداية غير صالح' });
      }
      offer.startAt = parsedEditStart ? parsedEditStart.toISOString() : offer.startAt;
      if (parsedEditStart && offer.status !== 'paused' && offer.status !== 'cancelled_permanently') {
        if (parsedEditStart.getTime() > Date.now()) {
          offer.status = 'scheduled';
          offer.publishedAt = null;
          offer.activationNotified = false;
        } else {
          offer.status = 'active';
          offer.publishedAt = offer.publishedAt || new Date().toISOString();
        }
      }
    }
    if (body.expiresAt !== undefined) {
      const parsedEditExp = body.expiresAt ? parseCairoDateTime(body.expiresAt) : null;
      if (body.expiresAt && !parsedEditExp) {
        return sendJson(res, 400, { ok: false, error: 'تاريخ الانتهاء غير صالح' });
      }
      offer.expiresAt = parsedEditExp ? parsedEditExp.toISOString() : null;
      if (offer.status === 'expired' && (!parsedEditExp || parsedEditExp.getTime() > Date.now())) {
        const stStart = offer.startAt ? parseCairoDateTime(offer.startAt) : null;
        offer.status = (stStart && stStart.getTime() > Date.now()) ? 'scheduled' : 'active';
      }
    }
    return withSalonLock(offer.salonId, async () => {
      if (Array.isArray(body.allowedDays)) offer.allowedDays = body.allowedDays.map(Number).filter(d => d >= 0 && d <= 6);
      if (body.startHour !== undefined) offer.startHour = body.startHour || null;
      if (body.endHour !== undefined) offer.endHour = body.endHour || null;
      if (body.weeklyRecurring !== undefined) {
        if (body.weeklyRecurring) {
          const recGate = checkSalonFeature(offer.salonId, 'offer_weekly_recurring');
          if (!recGate.allowed) return sendJson(res, recGate.status, { ok: false, ...recGate });
          const nextDays = Array.isArray(body.recurringDays)
            ? body.recurringDays.map(Number).filter(d => d >= 0 && d <= 6)
            : (Array.isArray(offer.recurringDays) ? offer.recurringDays : []);
          if (nextDays.length === 0) {
            return sendJson(res, 400, { ok: false, error: 'يرجى اختيار يوم واحد على الأقل للتكرار الأسبوعي' });
          }
          offer.weeklyRecurring = true;
          offer.recurringDays = nextDays;
        } else {
          offer.weeklyRecurring = false;
          offer.recurringDays = [];
        }
      } else if (Array.isArray(body.recurringDays)) {
        offer.recurringDays = body.recurringDays.map(Number).filter(d => d >= 0 && d <= 6);
      }
      if (body.isFeatured !== undefined) {
        if (body.isFeatured) {
          const featGate = checkSalonFeature(offer.salonId, 'offer_featured_single');
          if (!featGate.allowed) return sendJson(res, featGate.status, { ok: false, ...featGate });
          (db.offers || []).forEach(o => { if (o.salonId === offer.salonId) o.isFeatured = (o.id === offer.id); });
        } else {
          offer.isFeatured = false;
        }
      }
      offer.updatedAt = new Date().toISOString();
      syncAllSalonsSubscriptions();
      saveOffersToDisk();
      broadcastEvent('offer_updated', { salonId: offer.salonId, offer, state: db });
      return sendJson(res, 200, { ok: true, offer, offers: db.offers, state: db });
    });
  }

  // Offer lifecycle status transitions: pause | reactivate | cancel_permanently
  if (method === 'POST' && pathname.match(/^\/api\/offers\/[^/]+\/status$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const offer = (db.offers || []).find(o => o.id === id);
    if (!offer) return sendJson(res, 404, { ok: false, error: 'العرض غير موجود' });
    if (body.salonId && offer.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, code: 'forbidden_cross_workshop', error: 'غير مصرح بإدارة عرض مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, offer.salonId)) return;
    return withSalonLock(offer.salonId, async () => {
      const action = body.action;
      if (offer.status === 'cancelled_permanently') {
        return sendJson(res, 400, { ok: false, code: 'offer_cancelled_permanently', error: 'العرض ملغي نهائياً ولا يمكن إعادة تفعيله' });
      }
      if (action === 'pause') {
        const gate = checkSalonFeature(offer.salonId, 'offer_pause_reactivate');
        if (!gate.allowed) return sendJson(res, gate.status, { ok: false, ...gate });
        offer.status = 'paused';
        offer.isFeatured = false;
        offer.active = false;
      } else if (action === 'reactivate') {
        const gate = checkSalonFeature(offer.salonId, 'offer_pause_reactivate');
        if (!gate.allowed) return sendJson(res, gate.status, { ok: false, ...gate });
        if (offer.expiresAt && new Date(offer.expiresAt).getTime() < Date.now()) {
          return sendJson(res, 400, { ok: false, code: 'offer_expired', error: 'انتهى تاريخ صلاحية هذا العرض ولا يمكن إعادة تفعيله بدون تحديث التاريخ' });
        }
        // If total_created policy or active_only, verify salon won't exceed active limit
        const usage = getSalonSubscriptionUsage(offer.salonId);
        const activeOrPausedCount = (db.offers || []).filter(o =>
          o.salonId === offer.salonId && o.id !== offer.id && o.status === 'active'
        ).length;
        if (activeOrPausedCount >= usage.offersLimit) {
          return sendJson(res, 403, {
            ok: false,
            code: 'offers_limit_reached',
            reason: 'offers_limit_reached',
            limit: usage.offersLimit,
            used: activeOrPausedCount,
            remaining: 0,
            requiredPackage: usage.plan === 'plus' ? 'VIP' : 'PRO',
            error: `لا يمكن إعادة تفعيل العرض لأنك وصلت للحد الأقصى للعروض النشطة (${usage.offersLimit}) في باقة ${usage.planName}`
          });
        }
        offer.status = (offer.startAt && new Date(offer.startAt).getTime() > Date.now()) ? 'scheduled' : 'active';
        offer.active = offer.status === 'active';
      } else if (action === 'cancel_permanently') {
        const gate = checkSalonFeature(offer.salonId, 'offer_cancel_permanent');
        if (!gate.allowed) return sendJson(res, gate.status, { ok: false, ...gate });
        offer.status = 'cancelled_permanently';
        offer.isFeatured = false;
        offer.active = false;
      } else {
        return sendJson(res, 400, { ok: false, error: 'إجراء غير صالح (pause / reactivate / cancel_permanently)' });
      }
      offer.updatedAt = new Date().toISOString();
      syncAllSalonsSubscriptions();
      saveOffersToDisk();
      broadcastEvent('offer_updated', { salonId: offer.salonId, offer, state: db });
      return sendJson(res, 200, { ok: true, offer, offers: db.offers, state: db });
    });
  }

  // PRO: Select single featured offer (atomic per salon; supports unfeaturing too)
  if (method === 'POST' && pathname.match(/^\/api\/offers\/[^/]+\/feature$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const offer = (db.offers || []).find(o => o.id === id);
    if (!offer) return sendJson(res, 404, { ok: false, error: 'العرض غير موجود' });
    if (body.salonId && offer.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, code: 'forbidden_cross_workshop', error: 'غير مصرح بتعديل عرض مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, offer.salonId)) return;
    if (offer.status === 'cancelled_permanently' || offer.status === 'deleted') {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن تمييز عرض ملغي نهائياً' });
    }
    const wantUnfeature = body.unfeature === true || body.featured === false;
    if (!wantUnfeature && (offer.status === 'paused' || getOfferStatus(offer) === 'expired')) {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن تمييز عرض موقوف أو منتهي الصلاحية' });
    }
    const gate = checkSalonFeature(offer.salonId, 'offer_featured_single');
    if (!gate.allowed) return sendJson(res, gate.status, { ok: false, ...gate });

    return withSalonLock(offer.salonId, async () => {
      if (wantUnfeature) {
        offer.isFeatured = false;
      } else {
        (db.offers || []).forEach(o => {
          if (o.salonId === offer.salonId) o.isFeatured = (o.id === offer.id);
        });
      }
      offer.updatedAt = new Date().toISOString();
      syncAllSalonsSubscriptions();
      saveOffersToDisk();
      broadcastEvent('offer_updated', { salonId: offer.salonId, offer, state: db });
      return sendJson(res, 200, { ok: true, offer, offers: db.offers, state: db });
    });
  }

  if (method === 'DELETE' && pathname.match(/^\/api\/offers\/[^/]+$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req).catch(() => ({}));
    const idx = (db.offers || []).findIndex(o => o.id === id);
    if (idx === -1) return sendJson(res, 404, { ok: false, error: 'العرض غير موجود' });
    if (body && body.salonId && db.offers[idx].salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, code: 'forbidden_cross_workshop', error: 'غير مصرح بحذف عرض مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, db.offers[idx].salonId)) return;
    const deletedOffer = db.offers[idx];
    db.offers.splice(idx, 1);
    syncAllSalonsSubscriptions();
    saveOffersToDisk();
    broadcastEvent('offer_updated', { salonId: deletedOffer.salonId, offerId: deletedOffer.id, deleted: true, state: db });
    return sendJson(res, 200, { ok: true, offers: db.offers, state: db });
  }

  // Admin: Helper & Endpoints for Full Dynamic Package Management + Batch Comparison Editor
  function requireAdminActor(req, res, body, permKey = '') {
    return !!requireAdminPermission(req, res, permKey || 'settings.manage');
  }

  function applyPackagePatch(key, changes, applyScope = 'immediate', actorName = 'أستاذ عبدالله (مالك التطبيق)') {
    const pkg = PACKAGE_CATALOG[key];
    if (!pkg) return { error: 'الباقة غير موجودة', status: 404 };
    const beforeSnapshot = JSON.parse(JSON.stringify(pkg));
    const beforeEff = getEffectivePlanFeatures(key);
    const affectedSalons = (db.salons || []).filter(s => normalizePlanKey(s.subscription?.plan || s.plan) === key);

    if (applyScope === 'on_renewal') {
      affectedSalons.forEach(s => {
        ensureSalonSubscription(s);
        if (!s.subscription.snapshotOverrides) {
          s.subscription.snapshotOverrides = {
            maxMonthlyBookings: pkg.maxMonthlyBookings,
            maxOffers: pkg.maxOffers,
            maxPortfolioImages: pkg.maxPortfolioImages,
            maxServices: pkg.maxServices,
            maxEmployees: pkg.maxEmployees,
            maxFeaturedOffers: pkg.maxFeaturedOffers,
            effectiveFeatures: { ...beforeEff }
          };
        }
      });
    } else {
      affectedSalons.forEach(s => {
        if (s.subscription && s.subscription.snapshotOverrides) {
          delete s.subscription.snapshotOverrides;
        }
      });
    }

    const parseLimit = (val) => {
      if (val === null || val === undefined || val === '') return null;
      const n = Number(val);
      if (!Number.isFinite(n) || n < 0) return undefined;
      return Math.floor(n);
    };

    const diffs = [];
    const track = (field, oldVal, newVal) => {
      if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
        diffs.push({ field, oldVal, newVal });
      }
    };

    if (changes.name !== undefined && String(changes.name).trim()) {
      const nv = String(changes.name).trim();
      track('name', pkg.name, nv);
      pkg.name = nv;
      pkg.label = nv;
    }
    if (changes.slogan !== undefined) {
      const nv = String(changes.slogan).trim();
      track('slogan', pkg.slogan, nv);
      pkg.slogan = nv;
    }
    if (changes.description !== undefined) {
      const nv = String(changes.description).trim();
      track('description', pkg.description, nv);
      pkg.description = nv;
    }
    if (changes.currency !== undefined && String(changes.currency).trim()) {
      const nv = String(changes.currency).trim();
      track('currency', pkg.currency, nv);
      pkg.currency = nv;
    }
    if (changes.durationDays !== undefined) {
      const parsed = parseLimit(changes.durationDays);
      if (parsed === undefined) return { error: 'مدة الاشتراك غير صالحة', status: 400 };
      track('durationDays', pkg.durationDays, parsed);
      pkg.durationDays = parsed;
    }
    if (changes.isActive !== undefined) {
      const nv = !!changes.isActive;
      track('isActive', pkg.isActive !== false, nv);
      pkg.isActive = nv;
    }
    if (changes.sortOrder !== undefined) {
      const n = Number(changes.sortOrder);
      if (!Number.isFinite(n) || n < 1) return { error: 'ترتيب الباقة غير صالح', status: 400 };
      track('sortOrder', pkg.sortOrder, Math.floor(n));
      pkg.sortOrder = Math.floor(n);
    }
    if (Array.isArray(changes.features)) {
      const nv = changes.features.map(x => String(x).trim()).filter(Boolean);
      track('features', pkg.features, nv);
      pkg.features = nv;
    }
    if (changes.price !== undefined) {
      const p = Number(changes.price);
      if (!Number.isFinite(p) || p < 0) return { error: 'سعر الباقة غير صالح', status: 400 };
      track('price', pkg.price, p);
      pkg.price = p;
    }
    if (changes.maxMonthlyBookings !== undefined) {
      const parsed = parseLimit(changes.maxMonthlyBookings);
      if (parsed === undefined) return { error: 'الحد الشهري للحجوزات غير صالح', status: 400 };
      track('maxMonthlyBookings', pkg.maxMonthlyBookings, parsed);
      pkg.maxMonthlyBookings = parsed;
      pkg.featureOverrides = { ...(pkg.featureOverrides || {}), unlimited_bookings: parsed === null };
    }
    if (changes.maxOffers !== undefined) {
      const parsed = parseLimit(changes.maxOffers);
      if (parsed === undefined || parsed === null) return { error: 'حد العروض غير صالح', status: 400 };
      track('maxOffers', pkg.maxOffers, parsed);
      pkg.maxOffers = parsed;
    }
    if (changes.maxPortfolioImages !== undefined) {
      const parsed = parseLimit(changes.maxPortfolioImages);
      if (parsed === undefined || parsed === null) return { error: 'حد صور معرض الأعمال غير صالح', status: 400 };
      track('maxPortfolioImages', pkg.maxPortfolioImages, parsed);
      pkg.maxPortfolioImages = parsed;
    }
    if (changes.maxServices !== undefined) {
      const parsed = parseLimit(changes.maxServices);
      if (parsed === undefined) return { error: 'الحد الأقصى للخدمات غير صالح', status: 400 };
      track('maxServices', pkg.maxServices, parsed);
      pkg.maxServices = parsed;
    }
    if (changes.maxEmployees !== undefined) {
      const parsed = parseLimit(changes.maxEmployees);
      if (parsed === undefined) return { error: 'الحد الأقصى للموظفات غير صالح', status: 400 };
      track('maxEmployees', pkg.maxEmployees, parsed);
      pkg.maxEmployees = parsed;
    }
    if (changes.maxFeaturedOffers !== undefined) {
      const parsed = parseLimit(changes.maxFeaturedOffers);
      if (parsed === undefined || parsed === null) return { error: 'حد العرض المميز غير صالح', status: 400 };
      track('maxFeaturedOffers', pkg.maxFeaturedOffers || 0, parsed);
      pkg.maxFeaturedOffers = parsed;
      if (parsed > 0) {
        pkg.featureOverrides = { ...(pkg.featureOverrides || {}), offer_featured_single: true };
      }
    }
    if (changes.offerLimitPolicy === 'active_only' || changes.offerLimitPolicy === 'total_created') {
      track('offerLimitPolicy', GLOBAL_OFFER_LIMIT_POLICY, changes.offerLimitPolicy);
      GLOBAL_OFFER_LIMIT_POLICY = changes.offerLimitPolicy;
    }
    if (changes.featureOverrides && typeof changes.featureOverrides === 'object') {
      Object.keys(changes.featureOverrides).forEach(fk => {
        const nextBool = !!changes.featureOverrides[fk];
        if (!!beforeEff[fk] !== nextBool) {
          track(`feature:${fk}`, !!beforeEff[fk], nextBool);
        }
      });
      pkg.featureOverrides = { ...(pkg.featureOverrides || {}), ...changes.featureOverrides };
    }
    if (changes.addCustomFeature && changes.addCustomFeature.label) {
      const cfKey = (changes.addCustomFeature.key || `custom_${Date.now()}`).trim();
      const cfObj = {
        key: cfKey,
        label: String(changes.addCustomFeature.label).trim(),
        minPlan: normalizePlanKey(changes.addCustomFeature.minPlan || key),
        category: changes.addCustomFeature.category || 'custom'
      };
      if (!getAllFeatureDefinitions().some(f => f.key === cfObj.key)) {
        CUSTOM_FEATURES_CATALOG.push(cfObj);
        track(`customFeature:${cfObj.key}`, null, cfObj.label);
      }
    }

    if (diffs.length > 0) {
      diffs.forEach(d => {
        const entry = recordAdminAudit(
          'update_package',
          'package',
          key,
          d.oldVal,
          d.newVal,
          `تعديل ${d.field} في باقة ${pkg.label} (${applyScope === 'on_renewal' ? 'عند التجديد' : 'تطبيق فوري'})`
        );
        if (entry) {
          entry.actorName = actorName;
          entry.packageKey = key;
          entry.fieldOrFeature = d.field;
          entry.applyScope = applyScope;
          entry.affectedSalonsCount = affectedSalons.length;
        }
      });
      saveAuditLogToDisk();
    }
    return { ok: true, pkg, diffs, affectedSalonsCount: affectedSalons.length };
  }

  if (method === 'POST' && pathname === '/api/owner/packages/batch-update') {
    const body = await parseBody(req);
    if (!requireAdminPermission(req, res, 'packages.manage')) return;
    const updates = Array.isArray(body.updates) ? body.updates : [];
    if (updates.length === 0) return sendJson(res, 400, { ok: false, error: 'لا توجد تعديلات لاعتمادها' });
    const applyScope = body.applyScope === 'on_renewal' ? 'on_renewal' : 'immediate';
    const actorName = (body.actorName || 'أستاذ عبدالله (مالك التطبيق)').trim();

    const results = [];
    for (const u of updates) {
      const key = normalizePlanKey(u.key);
      const r = applyPackagePatch(key, u.changes || u, applyScope, actorName);
      if (r.error) return sendJson(res, r.status || 400, { ok: false, error: r.error });
      results.push({ key, diffs: r.diffs, affectedSalonsCount: r.affectedSalonsCount });
    }
    savePackagesToDisk();
    saveSalonsToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('salon_updated', { action: 'packages_batch_updated', applyScope, state: db });
    return sendJson(res, 200, { ok: true, results, state: db });
  }

  // Admin: Single package full configuration control + Audit Log
  if (method === 'POST' && pathname.match(/^\/api\/owner\/packages\/[^/]+$/)) {
    const body = await parseBody(req);
    if (!requireAdminPermission(req, res, 'packages.manage')) return;
    const key = normalizePlanKey(decodeURIComponent(pathname.split('/')[4]));
    const applyScope = body.applyScope === 'on_renewal' ? 'on_renewal' : 'immediate';
    const actorName = (body.actorName || 'أستاذ عبدالله (مالك التطبيق)').trim();
    const r = applyPackagePatch(key, body, applyScope, actorName);
    if (r.error) return sendJson(res, r.status || 400, { ok: false, error: r.error });
    savePackagesToDisk();
    saveSalonsToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('salon_updated', { action: 'package_limits_updated', packageKey: key, applyScope, state: db });
    return sendJson(res, 200, { ok: true, package: r.pkg, diffs: r.diffs, affectedSalonsCount: r.affectedSalonsCount, state: db });
  }

  // Admin: Audit log endpoint
  if (method === 'GET' && pathname === '/api/owner/audit-log') {
    if (!requireAdminPermission(req, res, 'reports.view')) return;
    return sendJson(res, 200, { ok: true, auditLog: db.adminAuditLog || [] });
  }

  // Workshop Real Reports & Analytics + Sayh Opportunities (VIP & PRO)
  if (method === 'GET' && pathname.match(/^\/api\/reception\/reports\/[^/]+$/)) {
    const salonId = decodeURIComponent(pathname.split('/')[4]);
    if (!requireWorkshopAccess(req, res, salonId)) return;
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    const reportGate = checkSalonFeature(salon.id, 'monthly_reports');
    if (!reportGate.allowed) {
      return sendJson(res, reportGate.status, { ok: false, ...reportGate });
    }
    const usage = reportGate.usage;
    const reqMonth = new URL(req.url, 'http://localhost').searchParams.get('month') || getCurrentCairoMonth();
    const [yr, mo] = reqMonth.split('-').map(Number);
    const prevDate = new Date(Date.UTC(yr, (mo || 1) - 2, 1));
    const prevMonth = `${prevDate.getUTCFullYear()}-${String(prevDate.getUTCMonth() + 1).padStart(2, '0')}`;

    const allSalonBookings = (db.receptionBookings || []).filter(b =>
      !b.isDemoSeed && !b.isGift && (b.salonId || 'taj_al_aroos') === salon.id
    );

    const getBookingMonth = (b) => {
      const raw = b.isoDate || b.createdAt || '';
      return raw.slice(0, 7) || getCurrentCairoMonth();
    };
    const getBookingDay = (b) => {
      const raw = b.isoDate || b.createdAt || '';
      const d = Number(raw.slice(8, 10));
      return Number.isFinite(d) && d > 0 ? d : 1;
    };

    const computeMetrics = (bookingsSubset) => {
      const seen = new Set();
      const unique = bookingsSubset.filter(b => {
        const key = b.id || b.code;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const completed = unique.filter(b => b.status === 'completed');
      const cancelled = unique.filter(b => b.status === 'cancelled' || b.status === 'rejected');
      const active = unique.filter(b => b.status !== 'cancelled' && b.status !== 'rejected');

      const serviceCounts = {};
      const serviceRevenue = {};
      (db.services || []).filter(s => s.salonId === salon.id && s.status !== 'deleted').forEach(s => {
        serviceCounts[s.name] = 0;
        serviceRevenue[s.name] = 0;
      });
      active.forEach(b => {
        const list = Array.isArray(b.servicesList) && b.servicesList.length
          ? b.servicesList
          : (b.service ? [{ name: b.service, price: Number(b.totalAmount || b.totalPrice || 0) }] : []);
        list.forEach(item => {
          const nm = (item.name || '').trim();
          if (!nm) return;
          serviceCounts[nm] = (serviceCounts[nm] || 0) + 1;
          if (b.status === 'completed') {
            serviceRevenue[nm] = (serviceRevenue[nm] || 0) + Number(item.price || 0);
          }
        });
      });
      const sortedServices = Object.keys(serviceCounts).map(name => ({
        name,
        count: serviceCounts[name],
        revenue: Math.round(serviceRevenue[name] || 0)
      })).sort((a, b) => b.count - a.count || b.revenue - a.revenue);

      const offerBookings = active.filter(b => !!b.offerId);
      const completedOfferBookings = completed.filter(b => !!b.offerId);
      const completedOfferValue = completedOfferBookings.reduce((sum, b) => sum + Number(b.totalAmount || b.totalPrice || 0), 0);
      const totalRevenue = completed.reduce((sum, b) => sum + Number(b.totalAmount || b.totalPrice || 0), 0);

      return {
        totalBookings: unique.length,
        completedBookings: completed.length,
        cancelledBookings: cancelled.length,
        activeBookings: active.length,
        totalRevenue: Math.round(totalRevenue),
        topServices: sortedServices.slice(0, 5),
        leastServices: [...sortedServices].reverse().slice(0, 5),
        offerBookingsCount: offerBookings.length,
        completedOfferBookingsCount: completedOfferBookings.length,
        completedOfferServicesValue: Math.round(completedOfferValue)
      };
    };

    const monthBookings = allSalonBookings.filter(b => getBookingMonth(b) === reqMonth);
    const monthlyReport = computeMetrics(monthBookings);

    const response = {
      ok: true,
      salonId: salon.id,
      salonName: salon.name,
      plan: usage.plan,
      planName: usage.planName,
      month: reqMonth,
      monthlyReport
    };

    // PRO Advanced Reports
    if (usage.effectiveFeatures.mid_end_month_reports) {
      const midBookings = monthBookings.filter(b => getBookingDay(b) <= 15);
      const endBookings = monthBookings.filter(b => getBookingDay(b) > 15);
      response.midMonthReport = computeMetrics(midBookings);
      response.endMonthReport = computeMetrics(endBookings);
    }
    if (usage.effectiveFeatures.month_comparison) {
      const prevBookings = allSalonBookings.filter(b => getBookingMonth(b) === prevMonth);
      const prevMetrics = computeMetrics(prevBookings);
      const revDelta = prevMetrics.totalRevenue > 0
        ? Math.round(((monthlyReport.totalRevenue - prevMetrics.totalRevenue) / prevMetrics.totalRevenue) * 100)
        : (monthlyReport.totalRevenue > 0 ? 100 : 0);
      const bkDelta = prevMetrics.totalBookings > 0
        ? Math.round(((monthlyReport.totalBookings - prevMetrics.totalBookings) / prevMetrics.totalBookings) * 100)
        : (monthlyReport.totalBookings > 0 ? 100 : 0);
      response.monthComparison = {
        currentMonth: reqMonth,
        previousMonth: prevMonth,
        current: monthlyReport,
        previous: prevMetrics,
        bookingsDeltaPercent: bkDelta,
        revenueDeltaPercent: revDelta
      };
    }
    if (usage.effectiveFeatures.employee_performance_stats) {
      const empMap = {};
      (db.employees || []).filter(e => e.salonId === salon.id && e.status !== 'deleted').forEach(e => {
        empMap[e.name] = { name: e.name, role: e.role, totalBookings: 0, completedBookings: 0, revenue: 0 };
      });
      monthBookings.filter(b => b.status !== 'cancelled' && b.status !== 'rejected').forEach(b => {
        const empName = (b.employeeName || '').trim() || ((b.notes || '').startsWith('الموظفة: ') ? b.notes.replace('الموظفة: ', '').trim() : '');
        if (!empName) return;
        if (!empMap[empName]) empMap[empName] = { name: empName, role: 'أخصائية', totalBookings: 0, completedBookings: 0, revenue: 0 };
        empMap[empName].totalBookings += 1;
        if (b.status === 'completed') {
          empMap[empName].completedBookings += 1;
          empMap[empName].revenue += Number(b.totalAmount || b.totalPrice || 0);
        }
      });
      response.employeeStats = Object.values(empMap).sort((a, b) => b.completedBookings - a.completedBookings || b.revenue - a.revenue);
    }
    if (usage.effectiveFeatures.peak_offpeak_hours) {
      const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      const dayCounts = [0, 0, 0, 0, 0, 0, 0];
      const hourCounts = {};
      monthBookings.filter(b => b.status !== 'cancelled' && b.status !== 'rejected').forEach(b => {
        const dt = new Date(b.isoDate || b.createdAt || Date.now());
        if (!isNaN(dt.getTime())) {
          const { dayIndex } = getCairoDayAndTime(dt);
          dayCounts[dayIndex] = (dayCounts[dayIndex] || 0) + 1;
        }
        const slot = (b.time || 'غير محدد').trim();
        hourCounts[slot] = (hourCounts[slot] || 0) + 1;
      });
      const daysRanked = dayCounts.map((count, idx) => ({ dayIndex: idx, dayName: dayNames[idx], count })).sort((a, b) => b.count - a.count);
      const hoursRanked = Object.keys(hourCounts).map(slot => ({ timeSlot: slot, count: hourCounts[slot] })).sort((a, b) => b.count - a.count);
      response.peakOffPeak = {
        peakDays: daysRanked.slice(0, 3),
        offPeakDays: [...daysRanked].reverse().slice(0, 3),
        peakHours: hoursRanked.slice(0, 3),
        offPeakHours: [...hoursRanked].reverse().slice(0, 3)
      };
    }
    if (usage.effectiveFeatures.offer_success_comparison) {
      const salonOffers = (db.offers || []).filter(o => o.salonId === salon.id && o.status !== 'deleted');
      const offerStats = salonOffers.map(o => {
        const linked = monthBookings.filter(b => b.offerId === o.id && b.status !== 'cancelled' && b.status !== 'rejected');
        const completed = linked.filter(b => b.status === 'completed');
        const revenue = completed.reduce((s, b) => s + Number(b.totalAmount || b.totalPrice || 0), 0);
        return {
          offerId: o.id,
          title: o.title,
          status: o.computedStatus || o.status,
          isFeatured: !!o.isFeatured,
          bookingsCount: linked.length,
          completedCount: completed.length,
          revenue: Math.round(revenue)
        };
      }).sort((a, b) => b.revenue - a.revenue || b.bookingsCount - a.bookingsCount);
      response.offerSuccessComparison = offerStats;
      response.bestOffer = offerStats.length > 0 && offerStats[0].bookingsCount > 0 ? offerStats[0] : null;
    }
    if (usage.effectiveFeatures.sayh_opportunities) {
      // Computed strictly from real database metrics for this workshop (no mock data!)
      const opportunities = [];
      if (response.peakOffPeak && response.peakOffPeak.offPeakDays.length > 0) {
        const quietDay = response.peakOffPeak.offPeakDays[0];
        opportunities.push({
          id: 'opp_offpeak_day',
          type: 'offpeak_boost',
          title: `تنشيط يوم ${quietDay.dayName} (أقل أيام الأسبوع طلباً: ${quietDay.count} حجوزات)`,
          recommendation: `أنشئي عرضاً مجدولاً مخصصاً ليوم ${quietDay.dayName} لرفع الإشغال في ساعات الانخفاض.`
        });
      }
      if (monthlyReport.leastServices.length > 0) {
        const lowSvc = monthlyReport.leastServices[0];
        opportunities.push({
          id: 'opp_low_service',
          type: 'service_promotion',
          title: `فرصة لزيادة الطلب على "${lowSvc.name}" (${lowSvc.count} طلبات هذا الشهر)`,
          recommendation: `ادمجِي خدمة "${lowSvc.name}" داخل باقة أو عرض ترويجي مميز لرفع مبيعاتها.`
        });
      }
      if (usage.portfolioImagesRemaining > 0) {
        opportunities.push({
          id: 'opp_portfolio_gap',
          type: 'portfolio_visibility',
          title: `يتبقى لك ${usage.portfolioImagesRemaining} صور متاحة في معرض الأعمال`,
          recommendation: 'إضافة صور حقيقية جديدة لأعمالك تزيد ثقة العميلات ومعدل الحجز.'
        });
      }
      response.sayhOpportunities = opportunities;
    }

    return sendJson(res, 200, response);
  }

  // Workshop Services CRUD (bound to salonId & package limits)
  if (method === 'POST' && pathname === '/api/reception/services') {
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    const name = (body.name || '').trim();
    const description = (body.description || '').trim();
    const price = Number(body.price);
    const duration = Number(body.duration || 30);
    const image = (body.image || '').trim();
    const available = body.available !== false;

    if (image.startsWith('data:')) {
      return sendJson(res, 400, { ok: false, error: 'لا يُسمح بحفظ الصورة كـ Base64 — يرجى رفع الصورة عبر النظام أولاً' });
    }
    if (!name || name.length < 2 || !Number.isFinite(price) || price <= 0 || !Number.isFinite(duration) || duration <= 0) {
      return sendJson(res, 400, { ok: false, error: 'يرجى إدخال اسم الخدمة وسعر ومدة صالحة بالدقائق' });
    }
    if (!image) {
      return sendJson(res, 400, { ok: false, error: 'يرجى اختيار ورفع صورة الخدمة قبل الحفظ' });
    }

    return withSalonLock(salon.id, async () => {
      const usage = getSalonSubscriptionUsage(salon.id);
      if (usage.isExpired) {
        return sendJson(res, 403, { ok: false, code: 'subscription_expired', reason: 'subscription_expired', error: 'اشتراك المشغل منتهي حالياً — يرجى تجديد الباقة لإضافة خدمات جديدة' });
      }
      if (available) {
        const srvGate = checkSalonLimit(salon.id, 'services');
        if (!srvGate.allowed) return sendJson(res, srvGate.status, { ok: false, ...srvGate });
      }

      // Prevent rapid double-click / duplicate active service name for same workshop
      const duplicate = (db.services || []).find(s =>
        s.salonId === salon.id && s.status !== 'deleted' && s.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (duplicate) {
        return sendJson(res, 409, { ok: false, code: 'duplicate_service', error: `الخدمة "${name}" مضافة بالفعل لهذا المشغل` });
      }

      const newSrv = {
        id: `srv_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        salonId: salon.id,
        name,
        description,
        price,
        duration,
        image,
        available,
        status: 'active',
        checked: false,
        queueTurn: 0,
        waitingAhead: 0,
        createdAt: new Date().toISOString()
      };
      db.services.push(newSrv);
      saveServicesToDisk();
      syncAllSalonsSubscriptions();
      broadcastEvent('salon_updated', { salonId: salon.id, action: 'service_added', service: newSrv, state: db });
      return sendJson(res, 201, { ok: true, service: newSrv, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/reception\/services\/[^/]+\/edit$/)) {
    const id = decodeURIComponent(pathname.split('/')[4]);
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    const srv = (db.services || []).find(s => s.id === id && s.status !== 'deleted');
    if (!srv) return sendJson(res, 404, { ok: false, error: 'الخدمة غير موجودة' });
    if (srv.salonId && srv.salonId !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بتعديل خدمة مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, srv.salonId || salonId)) return;

    const targetSalonKey = srv.salonId || salonId;
    return withSalonLock(targetSalonKey, async () => {
      if (body.available === true && srv.available === false && srv.salonId) {
        const srvGate = checkSalonLimit(srv.salonId, 'services');
        if (!srvGate.allowed) return sendJson(res, srvGate.status, { ok: false, ...srvGate });
      }

      if (body.name && body.name.trim().length >= 2) srv.name = body.name.trim();
      if (body.description !== undefined) srv.description = String(body.description || '').trim();
      if (body.price !== undefined && Number(body.price) > 0) srv.price = Number(body.price);
      if (body.duration !== undefined && Number(body.duration) > 0) srv.duration = Number(body.duration);
      if (body.image !== undefined) {
        const imgStr = String(body.image || '').trim();
        if (imgStr.startsWith('data:')) {
          return sendJson(res, 400, { ok: false, error: 'لا يُسمح بحفظ الصورة كـ Base64 — يرجى رفع الصورة عبر النظام أولاً' });
        }
        if (!imgStr) {
          return sendJson(res, 400, { ok: false, error: 'صورة الخدمة مطلوبة' });
        }
        srv.image = imgStr;
      }
      if (body.available !== undefined) srv.available = !!body.available;

      // Sync updated service name/image to active bookings referencing this service ID
      const targetSId = srv.salonId || salonId;
      (db.myBookingsList || []).forEach(b => {
        if ((b.salonId || 'taj_al_aroos') !== targetSId || ['cancelled', 'rejected', 'completed'].includes(b.status)) return;
        if (Array.isArray(b.services)) {
          let changed = false;
          b.services.forEach(bs => {
            if (String(bs.id) === String(srv.id)) {
              bs.name = srv.name;
              if (srv.image) bs.image = srv.image;
              changed = true;
            }
          });
          if (changed) b.serviceName = b.services.map(x => x.name).join(' + ');
        }
      });
      (db.receptionBookings || []).forEach(r => {
        if ((r.salonId || 'taj_al_aroos') !== targetSId || ['cancelled', 'rejected', 'completed'].includes(r.status)) return;
        const mb = (db.myBookingsList || []).find(b => b.id === r.linkedBookingId || b.code === r.code);
        if (mb && Array.isArray(mb.services)) {
          r.service = mb.serviceName;
          r.servicesList = mb.services.map(x => ({ id: x.id, name: x.name, price: x.price }));
        }
      });

      saveServicesToDisk();
      saveBookingsToDisk();
      syncAllSalonsSubscriptions();
      broadcastEvent('salon_updated', { salonId: targetSId, action: 'service_updated', service: srv, state: db });
      broadcastEvent('slots_updated', { salonId: targetSId });
      return sendJson(res, 200, { ok: true, service: srv, state: db });
    });
  }

  if (method === 'DELETE' && pathname.match(/^\/api\/reception\/services\/[^/]+$/)) {
    const id = decodeURIComponent(pathname.split('/')[4]);
    const body = await parseBody(req).catch(() => ({}));
    const idx = (db.services || []).findIndex(s => s.id === id);
    if (idx === -1) return sendJson(res, 404, { ok: false, error: 'الخدمة غير موجودة' });
    const srv = db.services[idx];
    if (body.salonId && srv.salonId && srv.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بحذف خدمة مشغل آخر' });
    }
    if (!srv.salonId) {
      return sendJson(res, 403, { ok: false, error: 'لا يمكن حذف الخدمات الأساسية للنظام' });
    }
    if (!requireWorkshopAccess(req, res, srv.salonId)) return;
    db.services.splice(idx, 1);
    saveServicesToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('salon_updated', { salonId: srv.salonId, action: 'service_deleted', serviceId: id, state: db });
    return sendJson(res, 200, { ok: true, state: db });
  }

  // Workshop Employees CRUD (bound to salonId & package limits)
  if (method === 'POST' && pathname === '/api/reception/employees') {
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    const salon = db.salons.find(s => s.id === salonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    if (!requireWorkshopAccess(req, res, salon.id)) return;

    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const role = (body.role || '').trim();
    const avatar = (body.avatar || '').trim();
    const serviceIds = Array.isArray(body.serviceIds) ? body.serviceIds : [];
    const fee = Math.max(0, Number(body.fee || 0));
    const shift = (body.shift || '').trim() || '1:00 م - 10:00 م';
    const available = body.available !== false;

    if (!name || name.length < 2 || !role || (phone && !/^05\d{8}$/.test(phone))) {
      return sendJson(res, 400, { ok: false, error: 'يرجى إدخال اسم الموظفة والتخصص ورقم جوال صحيح (05xxxxxxxx)' });
    }
    if (avatar.startsWith('data:')) {
      return sendJson(res, 400, { ok: false, error: 'لا يُسمح بحفظ الصورة كـ Base64 — يرجى رفع الصورة عبر النظام أولاً' });
    }

    return withSalonLock(salon.id, async () => {
      const usage = getSalonSubscriptionUsage(salon.id);
      if (usage.isExpired) {
        return sendJson(res, 403, { ok: false, code: 'subscription_expired', reason: 'subscription_expired', error: 'اشتراك المشغل منتهي حالياً — يرجى تجديد الباقة لإضافة موظفة جديدة' });
      }
      if (available) {
        const empGate = checkSalonLimit(salon.id, 'employees');
        if (!empGate.allowed) return sendJson(res, empGate.status, { ok: false, ...empGate });
      }

      const duplicate = (db.employees || []).find(e =>
        e.salonId === salon.id && e.status !== 'deleted' && e.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (duplicate) {
        return sendJson(res, 409, { ok: false, code: 'duplicate_employee', error: `الموظفة "${name}" مسجلة بالفعل في هذا المشغل` });
      }

      const newEmp = {
        id: `emp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        salonId: salon.id,
        name,
        phone,
        avatar,
        role,
        serviceIds,
        fee,
        shift,
        available,
        status: 'active',
        createdAt: new Date().toISOString()
      };
      db.employees.push(newEmp);
      saveEmployeesToDisk();
      syncAllSalonsSubscriptions();
      broadcastEvent('salon_updated', { salonId: salon.id, action: 'employee_added', employee: newEmp, state: db });
      return sendJson(res, 201, { ok: true, employee: newEmp, state: db });
    });
  }

  if (method === 'POST' && pathname.match(/^\/api\/reception\/employees\/[^/]+\/edit$/)) {
    const id = decodeURIComponent(pathname.split('/')[4]);
    const body = await parseBody(req);
    const salonId = body.salonId || db.activeOperatorSalonId;
    const emp = (db.employees || []).find(e => e.id === id && e.status !== 'deleted');
    if (!emp) return sendJson(res, 404, { ok: false, error: 'الموظفة غير موجودة' });
    if (emp.salonId && emp.salonId !== salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بتعديل موظفة مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, emp.salonId || salonId)) return;

    const targetSalonKey = emp.salonId || salonId;
    return withSalonLock(targetSalonKey, async () => {
      if (body.available === true && emp.available === false && emp.salonId) {
        const empGate = checkSalonLimit(emp.salonId, 'employees');
        if (!empGate.allowed) return sendJson(res, empGate.status, { ok: false, ...empGate });
      }

      const oldEmpName = emp.name;
      if (body.name && body.name.trim().length >= 2) emp.name = body.name.trim();
      if (body.phone !== undefined) {
        const p = String(body.phone || '').trim();
        if (p && !/^05\d{8}$/.test(p)) return sendJson(res, 400, { ok: false, error: 'رقم الجوال غير صحيح (05xxxxxxxx)' });
        emp.phone = p;
      }
      if (body.avatar !== undefined) {
        const av = String(body.avatar || '').trim();
        if (av.startsWith('data:')) {
          return sendJson(res, 400, { ok: false, error: 'لا يُسمح بحفظ الصورة كـ Base64 — يرجى رفع الصورة عبر النظام أولاً' });
        }
        emp.avatar = av;
      }
      if (body.role && body.role.trim()) emp.role = body.role.trim();
      if (Array.isArray(body.serviceIds)) emp.serviceIds = body.serviceIds;
      if (body.fee !== undefined && Number(body.fee) >= 0) emp.fee = Number(body.fee);
      if (body.shift && body.shift.trim()) emp.shift = body.shift.trim();
      if (body.available !== undefined) emp.available = !!body.available;

      const empSalonId = emp.salonId || salonId;
      if (oldEmpName !== emp.name) {
        (db.myBookingsList || []).forEach(b => {
          if ((b.salonId || 'taj_al_aroos') === empSalonId && b.employeeName === oldEmpName && !['cancelled', 'rejected', 'completed'].includes(b.status)) {
            b.employeeName = emp.name;
          }
        });
        (db.receptionBookings || []).forEach(r => {
          if ((r.salonId || 'taj_al_aroos') === empSalonId && r.employeeName === oldEmpName && !['cancelled', 'rejected', 'completed'].includes(r.status)) {
            r.employeeName = emp.name;
          }
        });
        if (db.activeBooking && (db.activeBooking.salonId || 'taj_al_aroos') === empSalonId && db.activeBooking.employeeName === oldEmpName) {
          db.activeBooking.employeeName = emp.name;
        }
        saveBookingsToDisk();
      }

      saveEmployeesToDisk();
      syncAllSalonsSubscriptions();
      broadcastEvent('salon_updated', { salonId: empSalonId, action: 'employee_updated', employee: emp, state: db });
      broadcastEvent('slots_updated', { salonId: empSalonId });
      return sendJson(res, 200, { ok: true, employee: emp, state: db });
    });
  }

  if (method === 'DELETE' && pathname.match(/^\/api\/reception\/employees\/[^/]+$/)) {
    const id = decodeURIComponent(pathname.split('/')[4]);
    const body = await parseBody(req).catch(() => ({}));
    const idx = (db.employees || []).findIndex(e => e.id === id);
    if (idx === -1) return sendJson(res, 404, { ok: false, error: 'الموظفة غير موجودة' });
    const emp = db.employees[idx];
    if (body.salonId && emp.salonId && emp.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بحذف موظفة مشغل آخر' });
    }
    if (!emp.salonId) {
      return sendJson(res, 403, { ok: false, error: 'لا يمكن حذف الموظفات الأساسيات للنظام' });
    }
    if (!requireWorkshopAccess(req, res, emp.salonId)) return;
    db.employees.splice(idx, 1);
    saveEmployeesToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('salon_updated', { salonId: emp.salonId, action: 'employee_deleted', employeeId: id, state: db });
    return sendJson(res, 200, { ok: true, state: db });
  }

  // --- Admin City Management Endpoints ---
  if (method === 'POST' && pathname === '/api/owner/cities') {
    if (!requireAdminPermission(req, res, 'cities.manage')) return;
    const body = await parseBody(req);
    const name = (body.name || '').trim();
    if (!name || name.length < 2) {
      return sendJson(res, 400, { ok: false, error: 'اسم المدينة يجب أن يتكون من حرفين على الأقل' });
    }
    const existing = db.cities.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      return sendJson(res, 400, { ok: false, error: `مدينة ${name} مسجلة مسبقاً في النظام` });
    }
    const status = body.status === 'inactive' ? 'inactive' : 'active';
    const label = (body.label || '').trim() || (status === 'active' ? 'مفعلة ونشطة حالياً 🌸' : 'غير متاحة حالياً للمستخدمين 🔒');
    
    const newCity = {
      name,
      status,
      label,
      salonsCount: 0
    };
    db.cities.push(newCity);
    
    // If city is active, create an initial representative salon so the city has live listings immediately
    if (status === 'active' && !db.salons.find(s => s.city === name)) {
      db.salons.push({
        id: `salon_city_${Date.now()}`,
        name: `إيليت سبا ${name}`,
        type: 'صالون نسائي',
        city: name,
        district: 'المركز الرئيسي',
        plan: 'pro',
        badge: '👑',
        hasEmbeddedBadge: false,
        image: 'assets/extracted/salon_gallery_main.jpg',
        gallery: 'assets/extracted/salon_gallery_main.jpg',
        rating: 4.9,
        hours: '1:00 م - 10:30 م',
        phone: '0555001122',
        isOpen: true,
        giftsEnabled: true,
        bio: `صالون وسبا إيليت النسائي في ${name} — عناية وتجميل متكاملة بأحدث المعايير.`
      });
      sortSalonsByPlan(db.salons);
      newCity.salonsCount = 1;
    }
    
    saveCitiesToDisk();
    if (status === 'active') {
      pushNotification({
        recipientRole: 'customer',
        title: `مدينة جديدة متاحة: ${name} 🏙️`,
        text: `أصبحت مدينة ${name} متاحة الآن للحجز في تطبيق سيح! اكتشفي المشاغل المتوفرة 🌸`,
        type: 'new_city'
      });
    } else {
      pushNotification({
        recipientRole: 'admin',
        title: `إضافة مدينة (غير مفعلة) 🏙️`,
        text: `تمت إضافة مدينة ${name} بحالة غير مفعلة حتى تفعيلها للمستخدمين.`,
        targetTab: 'cities',
        type: 'city_admin'
      });
    }
    return sendJson(res, 200, { ok: true, city: newCity, state: db });
  }

  if (method === 'POST' && pathname.match(/^\/api\/owner\/cities\/[^/]+\/toggle$/)) {
    if (!requireAdminPermission(req, res, 'cities.manage')) return;
    const cityName = decodeURIComponent(pathname.split('/')[4]);
    const body = await parseBody(req);
    const city = db.cities.find(c => c.name === cityName);
    if (!city) return sendJson(res, 404, { ok: false, error: 'المدينة غير موجودة' });
    
    if (body.status !== undefined) {
      city.status = body.status === 'active' ? 'active' : 'inactive';
    } else {
      city.status = city.status === 'active' ? 'inactive' : 'active';
    }
    city.label = city.status === 'active' ? 'مفعلة ونشطة حالياً 🌸' : 'غير متاحة حالياً للمستخدمين 🔒';
    
    if (city.status === 'active' && !db.salons.find(s => s.city === cityName)) {
      db.salons.push({
        id: `salon_city_${Date.now()}`,
        name: `إيليت سبا ${cityName}`,
        type: 'صالون نسائي',
        city: cityName,
        district: 'المركز الرئيسي',
        plan: 'pro',
        badge: '👑',
        hasEmbeddedBadge: false,
        image: 'assets/extracted/salon_gallery_main.jpg',
        gallery: 'assets/extracted/salon_gallery_main.jpg',
        rating: 4.9,
        hours: '1:00 م - 10:30 م',
        phone: '0555001122',
        isOpen: true,
        giftsEnabled: true,
        bio: `صالون وسبا إيليت النسائي في ${cityName} — عناية وتجميل متكاملة.`
      });
      sortSalonsByPlan(db.salons);
    }
    city.salonsCount = db.salons.filter(s => s.city === cityName).length;
    
    saveCitiesToDisk();
    if (city.status === 'active') {
      pushNotification({
        recipientRole: 'customer',
        title: `تفعيل مدينة ${cityName} 🎉`,
        text: `أصبحت مدينة ${cityName} نشطة ومتاحة الآن للحجز في تطبيق سيح! 🌸`,
        type: 'new_city'
      });
    } else {
      pushNotification({
        recipientRole: 'admin',
        title: `تعطيل مدينة ${cityName} 🔒`,
        text: `تم تعطيل مدينة ${cityName} وإخفاؤها عن المستخدمين مؤقتاً.`,
        targetTab: 'cities',
        type: 'city_admin'
      });
    }
    return sendJson(res, 200, { ok: true, city, state: db });
  }

  if (method === 'DELETE' && pathname.match(/^\/api\/owner\/cities\/[^/]+$/)) {
    if (!requireAdminPermission(req, res, 'cities.manage')) return;
    const cityName = decodeURIComponent(pathname.split('/')[4]);
    const idx = db.cities.findIndex(c => c.name === cityName);
    if (idx === -1) return sendJson(res, 404, { ok: false, error: 'المدينة غير موجودة' });
    if (cityName === 'الخرج' && db.cities.filter(c => c.status === 'active').length <= 1) {
      return sendJson(res, 400, { ok: false, error: 'لا يمكن حذف المدينة النشطة الأساسية الوحيدة' });
    }
    db.cities.splice(idx, 1);
    saveCitiesToDisk();
    return sendJson(res, 200, { ok: true, state: db });
  }

  if (method === 'POST' && pathname.match(/^\/api\/owner\/cities\/[^/]+\/activate$/)) {
    if (!requireAdminPermission(req, res, 'cities.manage')) return;
    const cityName = decodeURIComponent(pathname.split('/')[4]);
    const city = db.cities.find(c => c.name === cityName);
    if (!city) return sendJson(res, 404, { ok: false, error: 'المدينة غير موجودة' });
    city.status = 'active';
    city.label = 'مفعلة ونشطة حالياً 🌸';
    if (!db.salons.find(s => s.city === cityName)) {
      db.salons.push({
        id: `salon_city_${Date.now()}`,
        name: `إيليت سبا ${cityName}`,
        type: 'صالون نسائي',
        city: cityName,
        district: 'المركز الرئيسي',
        plan: 'pro',
        badge: '👑',
        hasEmbeddedBadge: false,
        image: 'assets/extracted/salon_gallery_main.jpg',
        gallery: 'assets/extracted/salon_gallery_main.jpg',
        rating: 4.9,
        hours: '1:00 م - 10:30 م',
        isOpen: true,
        giftsEnabled: true
      });
      sortSalonsByPlan(db.salons);
      city.salonsCount = 1;
    }
    saveCitiesToDisk();
    pushNotification({
      recipientRole: 'customer',
      title: `إطلاق مدينة ${cityName} 🚀`,
      text: `تم تفعيل خدمات منصة سيح في مدينة ${cityName} — يمكنك الحجز الآن! 🎉`,
      type: 'new_city'
    });
    return sendJson(res, 200, { ok: true, city, state: db });
  }

  // --- Portfolio & Storage / Moderation System Endpoints ---

  // Upload portfolio media file (Image or Video)
  if (method === 'POST' && pathname === '/api/upload') {
    try {
      const body = await parseBody(req);
      const { fileData, fileName, fileType, salonId, purpose } = body;
      if (!fileData || !fileName) {
        return sendJson(res, 400, { ok: false, error: 'لم يتم استلام بيانات الملف بشكل صحيح' });
      }
      if (purpose !== 'booking_receipt') {
        const targetUploadSalon = salonId || db.activeOperatorSalonId;
        if (targetUploadSalon && !requireWorkshopAccess(req, res, targetUploadSalon)) return;
      }

      const ext = path.extname(fileName).toLowerCase();
      const allowedServiceExts = ['.jpg', '.jpeg', '.png', '.webp'];
      const allowedImageExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
      const allowedVideoExts = ['.mp4', '.webm', '.mov', '.ogg'];

      if (purpose === 'service' || purpose === 'employee' || purpose === 'upgrade_receipt' || purpose === 'booking_receipt') {
        const validMime = !fileType || ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(fileType.toLowerCase());
        if (!allowedServiceExts.includes(ext) || !validMime) {
          return sendJson(res, 400, {
            ok: false,
            error: 'صيغة الصورة غير مدعومة! الصيغ المسموحة هي: JPG, JPEG, PNG, WEBP فقط.'
          });
        }
      }

      const isImage = allowedImageExts.includes(ext) || (fileType && fileType.startsWith('image/'));
      const isVideo = purpose !== 'service' && purpose !== 'employee' && purpose !== 'upgrade_receipt' && purpose !== 'booking_receipt' && (allowedVideoExts.includes(ext) || (fileType && fileType.startsWith('video/')));

      if (!isImage && !isVideo) {
        return sendJson(res, 400, {
          ok: false,
          error: 'نوع الملف غير مدعوم! الصيغ المسموحة: الصور (JPG, PNG, WEBP, GIF) أو الفيديوهات (MP4, WEBM, MOV).'
        });
      }

      // Extract base64 payload
      const matches = fileData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      const base64Data = matches ? matches[2] : fileData;
      const buffer = Buffer.from(base64Data, 'base64');

      if ((purpose === 'upgrade_receipt' || purpose === 'booking_receipt') && !validateImageMagicBytes(buffer, ext)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'ملف الإيصال غير صالح أو تالف — يرجى رفع صورة حقيقية بصيغة JPG أو PNG أو WEBP.'
        });
      }

      if (purpose === 'booking_receipt' && body.bookingId) {
        const bk = (db.receptionBookings || []).find(r => !r.isGift && (String(r.id) === String(body.bookingId) || r.code === String(body.bookingId) || r.linkedBookingId === String(body.bookingId)));
        if (!bk) return sendJson(res, 404, { ok: false, error: 'الحجز غير موجود' });
        const reqPhone = String(body.customerPhone || '').trim();
        if (reqPhone && bk.customerPhone && reqPhone !== String(bk.customerPhone).trim()) {
          return sendJson(res, 403, { ok: false, code: 'forbidden_booking_owner', error: 'غير مصرح برفع إثبات دفع لحجز لا تملكه' });
        }
      }

      // Max file size: 10MB for service/employee/receipt images, 45MB for portfolio media
      const maxBytes = (purpose === 'service' || purpose === 'employee' || purpose === 'upgrade_receipt' || purpose === 'booking_receipt') ? 10 * 1024 * 1024 : 45 * 1024 * 1024;
      if (buffer.length > maxBytes) {
        const maxLabel = (purpose === 'service' || purpose === 'employee' || purpose === 'upgrade_receipt' || purpose === 'booking_receipt') ? '10 ميجابايت' : '40 ميجابايت';
        return sendJson(res, 400, {
          ok: false,
          error: `حجم الصورة كبير جداً (${(buffer.length / (1024 * 1024)).toFixed(1)}MB). الحد الأقصى المسموح به هو ${maxLabel}.`
        });
      }

      const isPortfolioImgUpload = isImage && (!purpose || purpose === 'portfolio');
      const writeAndRespond = () => {
        const targetDir = purpose === 'upgrade_receipt'
          ? UPLOADS_UPGRADE_RECEIPTS_DIR
          : (purpose === 'booking_receipt' ? UPLOADS_BOOKING_RECEIPTS_DIR : UPLOADS_PORTFOLIO_DIR);
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }

        const safeSalon = (salonId || 'salon').replace(/[^a-zA-Z0-9_\-]/g, '_');
        const cleanBase = path.basename(fileName, ext).replace(/[^a-zA-Z0-9_\-\u0600-\u06FF]/g, '_').slice(0, 30);
        const prefix = purpose === 'upgrade_receipt' ? 'rcpt' : (purpose === 'booking_receipt' ? 'bkrcpt' : 'pf');
        const finalFileName = `${prefix}_${safeSalon}_${Date.now()}_${cleanBase || 'media'}${ext}`;
        const fullPath = path.join(targetDir, finalFileName);

        fs.writeFileSync(fullPath, buffer);

        const fileUrl = purpose === 'upgrade_receipt'
          ? `/api/upgrade-receipts/${finalFileName}`
          : (purpose === 'booking_receipt' ? `/api/booking-receipts/${finalFileName}` : `/uploads/portfolio/${finalFileName}`);
        const sizeFormatted = buffer.length > 1024 * 1024
          ? `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.round(buffer.length / 1024)} KB`;

        return sendJson(res, 200, {
          ok: true,
          url: fileUrl,
          fileName: finalFileName,
          originalName: fileName,
          fileSize: sizeFormatted,
          bytes: buffer.length,
          type: isVideo ? 'video' : 'image',
          mimeType: fileType || (isVideo ? 'video/mp4' : 'image/jpeg')
        });
      };

      if (isPortfolioImgUpload) {
        const targetSalon = salonId || db.activeOperatorSalonId;
        if (!targetSalon) {
          return sendJson(res, 400, { ok: false, error: 'معرف المشغل مطلوب لرفع صور المعرض' });
        }
        return withSalonLock(targetSalon, async () => {
          const pfGate = checkSalonLimit(targetSalon, 'portfolio');
          if (!pfGate.allowed) {
            return sendJson(res, pfGate.status, { ok: false, ...pfGate });
          }
          return writeAndRespond();
        });
      }

      return writeAndRespond();
    } catch (uploadErr) {
      console.error('Portfolio Upload Error:', uploadErr);
      return sendJson(res, 500, { ok: false, error: 'حدث خطأ أثناء معالجة وحفظ الملف: ' + uploadErr.message });
    }
  }

  if (method === 'GET' && pathname === '/api/portfolio') {
    const adminAuth = authenticateAdminRequest(req);
    const opAuth = authenticateOperatorRequest(req);
    const canModerate = !!(adminAuth && (adminAuth.account.role === 'super_owner' || (Array.isArray(adminAuth.account.permissions) && adminAuth.account.permissions.includes('portfolio.moderate'))));
    const list = (db.portfolio || []).filter(p =>
      canModerate || (opAuth && p.salonId === opAuth.salonId) || p.status === 'approved'
    );
    return sendJson(res, 200, { ok: true, portfolio: list });
  }

  // Add new portfolio item (by salon operator) - strictly created as 'pending'
  if (method === 'POST' && pathname === '/api/portfolio') {
    const body = await parseBody(req);
    const { salonId, salonName, type, title, url, thumbnail, sourceType, fileName, fileSize } = body;
    if (salonId && !requireWorkshopAccess(req, res, salonId)) return;
    const cleanupUnusedUpload = (targetUrl) => {
      try {
        if (targetUrl && String(targetUrl).startsWith('/uploads/portfolio/')) {
          const fname = path.basename(String(targetUrl));
          const stillUsed = (db.portfolio || []).some(p => p.url === targetUrl || p.fileName === fname);
          if (!stillUsed) {
            const fp = path.join(UPLOADS_PORTFOLIO_DIR, fname);
            if (fs.existsSync(fp)) fs.unlinkSync(fp);
          }
        }
      } catch (_) {}
    };
    if (!salonId || !title || !url) {
      cleanupUnusedUpload(url);
      return sendJson(res, 400, { ok: false, error: 'بيانات العمل غير مكتملة (المشغل، العنوان، والرابط أو الملف مطلوبة)' });
    }
    if (String(url).trim().startsWith('data:')) {
      return sendJson(res, 400, { ok: false, error: 'لا يُسمح بحفظ الصورة كـ Base64 — يرجى رفع الصورة عبر النظام أولاً' });
    }

    // Determine type and platform
    const itemType = type === 'video' ? 'video' : 'image';
    return withSalonLock(salonId, async () => {
      if (itemType === 'image') {
        const pfGate = checkSalonLimit(salonId, 'portfolio');
        if (!pfGate.allowed) {
          cleanupUnusedUpload(url);
          return sendJson(res, pfGate.status, { ok: false, ...pfGate });
        }
      } else {
        const subUsage = getSalonSubscriptionUsage(salonId);
        if (!subUsage) {
          cleanupUnusedUpload(url);
          return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
        }
        if (subUsage.isExpired) {
          cleanupUnusedUpload(url);
          return sendJson(res, 403, { ok: false, code: 'subscription_expired', reason: 'subscription_expired', error: 'اشتراك المشغل منتهي حالياً — يرجى تجديد الباقة لإضافة أعمال جديدة' });
        }
      }
    let videoPlatform = null;
    let finalThumbnail = thumbnail || url.trim();

    if (itemType === 'video') {
      const trimmedUrl = url.trim();
      const ytMatch = trimmedUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
      if (ytMatch && ytMatch[1]) {
        videoPlatform = 'youtube';
        if (!thumbnail || thumbnail === trimmedUrl) {
          finalThumbnail = `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
        }
      } else if (trimmedUrl.includes('vimeo.com')) {
        videoPlatform = 'vimeo';
      } else {
        videoPlatform = 'direct';
        // For direct uploaded video, use clean poster if no thumbnail provided
        if (!thumbnail || thumbnail === trimmedUrl) {
          finalThumbnail = 'assets/extracted/salon_gallery_main.jpg';
        }
      }
    }

    const newItem = {
      id: `pf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      salonId,
      salonName: salonName || 'المشغل',
      type: itemType,
      title: title.trim(),
      url: url.trim(),
      thumbnail: finalThumbnail,
      sourceType: sourceType || (url.startsWith('/uploads/') ? 'upload' : 'url'),
      fileName: fileName || '',
      fileSize: fileSize || '',
      videoPlatform,
      status: 'pending', // Strictly Pending Review - cannot be self-approved!
      rejectionReason: '',
      createdAt: new Date().toISOString()
    };

    if (!db.portfolio) db.portfolio = [];
    db.portfolio.unshift(newItem);
    savePortfolioToDisk();
    syncAllSalonsSubscriptions();

    // Add role-specific in-app notifications
    pushNotification({
      id: `notif_${Date.now()}`,
      recipientRole: 'operator',
      recipientSalonId: newItem.salonId,
      title: 'تم استلام العمل للمراجعة ⏳',
      text: `تم استلام عملك الجديد "${newItem.title}" وهو الآن قيد مراجعة الإدارة (تحت المراجعة ⏳)`,
      targetTab: 'portfolio',
      type: 'portfolio_pending'
    });
    pushNotification({
      id: `notif_admin_${Date.now() + 1}`,
      recipientRole: 'admin',
      title: 'موافقة مطلوبة: معرض الأعمال 📸',
      text: `مشغل "${newItem.salonName}" أضاف عملاً جديداً (${itemType === 'video' ? 'فيديو' : 'صورة'}) بعنوان "${newItem.title}" بانتظار موافقتك 📸`,
      targetTab: 'portfolio_moderation',
      type: 'portfolio_moderation'
    });

      return sendJson(res, 201, { ok: true, item: newItem, portfolio: db.portfolio, state: db });
    });
  }

  // Edit an existing item (by salon operator) - resets to pending for re-moderation
  if (method === 'POST' && pathname.match(/^\/api\/portfolio\/[^/]+\/edit$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const item = (db.portfolio || []).find(x => x.id === id);
    if (!item) {
      return sendJson(res, 404, { ok: false, error: 'العنصر غير موجود' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId)) return;

    if (body.title) item.title = body.title.trim();
    if (body.url) item.url = body.url.trim();
    if (body.type) item.type = body.type;
    if (body.thumbnail) item.thumbnail = body.thumbnail;
    item.status = 'pending'; // Reset back to pending for re-moderation
    item.rejectionReason = '';
    item.updatedAt = new Date().toISOString();
    savePortfolioToDisk();

    return sendJson(res, 200, { ok: true, item, portfolio: db.portfolio, state: db });
  }

  // Delete a portfolio item
  if (method === 'DELETE' && pathname.match(/^\/api\/portfolio\/[^/]+$/)) {
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req).catch(() => ({}));
    const idx = (db.portfolio || []).findIndex(x => x.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { ok: false, error: 'العنصر غير موجود' });
    }
    const target = db.portfolio[idx];
    if (body && body.salonId && target.salonId !== body.salonId) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح بحذف عمل مشغل آخر' });
    }
    if (!requireWorkshopAccess(req, res, target.salonId)) return;
    const removed = db.portfolio.splice(idx, 1)[0];
    try {
      if (removed.url && String(removed.url).startsWith('/uploads/portfolio/')) {
        const fname = path.basename(String(removed.url));
        const stillUsed = (db.portfolio || []).some(p => p.url === removed.url || p.fileName === fname);
        if (!stillUsed) {
          const fp = path.join(UPLOADS_PORTFOLIO_DIR, fname);
          if (fs.existsSync(fp)) fs.unlinkSync(fp);
        }
      }
    } catch (_) {}
    savePortfolioToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('salon_updated', { salonId: removed.salonId, action: 'portfolio_deleted', itemId: id, state: db });
    return sendJson(res, 200, { ok: true, removed, portfolio: db.portfolio, state: db });
  }

  // Moderate portfolio item (Approve / Reject by Admin)
  if (method === 'POST' && pathname.match(/^\/api\/portfolio\/[^/]+\/moderate$/)) {
    if (!requireAdminPermission(req, res, 'portfolio.moderate')) return;
    const id = decodeURIComponent(pathname.split('/')[3]);
    const body = await parseBody(req);
    const { action, rejectionReason } = body;
    const item = (db.portfolio || []).find(x => x.id === id);
    if (!item) {
      return sendJson(res, 404, { ok: false, error: 'العنصر غير موجود' });
    }
    if (!requireWorkshopAccess(req, res, item.salonId)) return;

    if (action === 'approve') {
      item.status = 'approved';
      item.reviewedAt = new Date().toISOString();
      item.reviewedBy = 'أستاذ عبدالله (مالك التطبيق)';
      item.rejectionReason = '';

      pushNotification({
        id: `notif_${Date.now()}`,
        recipientRole: 'operator',
        recipientSalonId: item.salonId,
        title: 'تمت الموافقة على عملك 🎉',
        text: `تهانينا! تمت الموافقة على نشر "${item.title}" في معرض أعمال مشغل ${item.salonName} وأصبح متاحاً للعملاء الآن 🎉✨`,
        targetTab: 'portfolio',
        type: 'portfolio_approved'
      });
    } else if (action === 'reject') {
      item.status = 'rejected';
      item.reviewedAt = new Date().toISOString();
      item.reviewedBy = 'أستاذ عبدالله (مالك التطبيق)';
      item.rejectionReason = rejectionReason || 'المحتوى لا يتوافق مع معايير جودة المعرض';

      pushNotification({
        id: `notif_${Date.now()}`,
        recipientRole: 'operator',
        recipientSalonId: item.salonId,
        title: 'تم رفض محتوى في المعرض ⚠️',
        text: `تم رفض نشر "${item.title}" في معرض الأعمال. سبب الرفض: ${item.rejectionReason} ⚠️`,
        targetTab: 'portfolio',
        type: 'portfolio_rejected'
      });
    } else {
      return sendJson(res, 400, { ok: false, error: 'إجراء غير صالح' });
    }

    savePortfolioToDisk();
    syncAllSalonsSubscriptions();
    broadcastEvent('salon_updated', { salonId: item.salonId, action: 'portfolio_moderated', item, state: db });
    return sendJson(res, 200, { ok: true, item, portfolio: db.portfolio, state: db });
  }

  // --- Admin & Workshop Dashboard Access (Testing Mode & Production Permissions) ---

  // 1. Get Testing Mode status
  if (method === 'GET' && pathname === '/api/admin/testing-mode') {
    return sendJson(res, 200, {
      ok: true,
      isTestingMode: db.isTestingMode !== false,
      activeOperatorSalonId: db.activeOperatorSalonId || 'taj_al_aroos'
    });
  }

  // 2. Toggle Testing Mode (Admin control — locked in NODE_ENV=production)
  if (method === 'POST' && pathname === '/api/admin/toggle-testing-mode') {
    if (IS_PRODUCTION) {
      return sendJson(res, 403, { ok: false, code: 'production_locked', error: 'لا يمكن تفعيل وضع الاختبار في بيئة الإنتاج (NODE_ENV=production)' });
    }
    if (!requireAdminPermission(req, res, 'settings.manage')) return;
    const body = await parseBody(req);
    if (typeof body.isTestingMode === 'boolean') {
      db.isTestingMode = body.isTestingMode;
    } else {
      db.isTestingMode = !db.isTestingMode;
    }
    return sendJson(res, 200, {
      ok: true,
      isTestingMode: db.isTestingMode,
      state: buildScopedStateForRequest(req)
    });
  }

  // 3. Switch Operator Salon (Session-bound; never trusts client role/salon headers)
  if (method === 'POST' && pathname === '/api/operator/switch-salon') {
    const body = await parseBody(req);
    const targetSalonId = String(body.salonId || '').trim();
    const salon = db.salons.find(s => s.id === targetSalonId);
    if (!salon) {
      return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });
    }

    const adminAuth = authenticateAdminRequest(req);
    const opAuth = authenticateOperatorRequest(req);
    if (db.isTestingMode === false) {
      if (adminAuth) {
        if (adminAuth.account.role !== 'super_owner' && !(Array.isArray(adminAuth.account.permissions) && adminAuth.account.permissions.includes('salons.view'))) {
          return sendJson(res, 403, { ok: false, error: 'ليس لديك صلاحية للوصول إلى لوحة المشغل' });
        }
      } else if (opAuth) {
        if (opAuth.salonId !== targetSalonId) {
          return sendJson(res, 403, { ok: false, error: 'غير مصرح لك بالوصول إلى لوحة تحكم مشغل آخر (تم تفعيل حماية الإنتاج Production)' });
        }
      } else {
        return sendJson(res, 401, { ok: false, code: 'auth_required', error: 'يرجى تسجيل الدخول للوصول إلى لوحة المشغل' });
      }
    }

    db.activeOperatorSalonId = targetSalonId;
    const opToken = createOperatorSession(targetSalonId);
    const custAuth = ensureCustomerSession(req);
    const csrf = ensureCsrfTokenCookie(req);
    const cookies = [buildOperatorCookieHeader(opToken, req)];
    if (custAuth.cookieHeader) cookies.push(custAuth.cookieHeader);
    if (csrf.cookieHeader) cookies.push(csrf.cookieHeader);
    // Build scoped state reflecting the newly bound operator session
    const fakeReq = { headers: { ...req.headers, cookie: `${req.headers.cookie || ''}; ${OPERATOR_SESSION_COOKIE}=${encodeURIComponent(opToken)}` } };
    return sendJson(res, 200, {
      ok: true,
      activeOperatorSalonId: targetSalonId,
      salon,
      state: buildScopedStateForRequest(fakeReq, custAuth)
    }, { 'Set-Cookie': cookies });
  }

  // 4. Fetch Isolated Dashboard Data for a specific Salon (Strict Session Auth + 401/403)
  if (method === 'GET' && pathname.startsWith('/api/operator/dashboard/')) {
    const requestedSalonId = decodeURIComponent(pathname.replace('/api/operator/dashboard/', ''));
    const adminAuth = authenticateAdminRequest(req);
    const opAuth = authenticateOperatorRequest(req);

    if (!adminAuth && !opAuth) {
      return sendJson(res, 401, { ok: false, code: 'auth_required', error: 'يرجى تسجيل الدخول للوصول إلى بيانات المشغل' });
    }
    if (adminAuth) {
      const acc = adminAuth.account;
      if (acc.role !== 'super_owner' && !(Array.isArray(acc.permissions) && (acc.permissions.includes('salons.view') || acc.permissions.includes('bookings.view')))) {
        return sendJson(res, 403, { ok: false, error: 'ليس لديك صلاحية لمشاهدة بيانات المشغل' });
      }
    } else if (opAuth.salonId !== requestedSalonId) {
      return sendJson(res, 403, {
        ok: false,
        error: 'غير مصرح لك بالوصول إلى بيانات مشغل آخر'
      });
    }

    const salon = db.salons.find(s => s.id === requestedSalonId);
    if (!salon) return sendJson(res, 404, { ok: false, error: 'المشغل غير موجود' });

    const salonPortfolio = (db.portfolio || []).filter(p => p.salonId === requestedSalonId);
    const salonBookings = (db.receptionBookings || []).filter(b => (b.salonId || 'taj_al_aroos') === requestedSalonId);

    return sendJson(res, 200, {
      ok: true,
      salon,
      portfolio: salonPortfolio,
      bookings: salonBookings,
      isTestingMode: db.isTestingMode !== false
    });
  }

  // Protected Upgrade Receipt Image Endpoint (Authenticated Admin or owning workshop session only)
  if (method === 'GET' && pathname.startsWith('/api/upgrade-receipts/')) {
    const fileName = path.basename(decodeURIComponent(pathname.replace('/api/upgrade-receipts/', '')));
    const adminAuth = authenticateAdminRequest(req);
    const opAuth = authenticateOperatorRequest(req);
    if (!adminAuth && !opAuth) {
      return sendJson(res, 401, { ok: false, error: 'يرجى تسجيل الدخول لعرض إيصال التحويل' });
    }
    const isAdmin = !!(adminAuth && (adminAuth.account.role === 'super_owner' || (Array.isArray(adminAuth.account.permissions) && (adminAuth.account.permissions.includes('subscriptions.manage') || adminAuth.account.permissions.includes('salons.view')))));
    const actorSalonId = opAuth ? opAuth.salonId : '';
    const ownsReceipt = actorSalonId && (
      (db.ownerSubscriptions || []).some(s => s.salonId === actorSalonId && s.receiptFileName === fileName) ||
      fileName.startsWith(`rcpt_${actorSalonId.replace(/[^a-zA-Z0-9_\-]/g, '_')}_`)
    );
    if (!isAdmin && !ownsReceipt) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح لك بعرض إيصال التحويل هذا' });
    }
    const fullPath = path.join(UPLOADS_UPGRADE_RECEIPTS_DIR, fileName);
    if (!fs.existsSync(fullPath)) {
      return sendJson(res, 404, { ok: false, error: 'ملف الإيصال غير موجود' });
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': mimeTypes[ext] || 'image/jpeg',
      'Cache-Control': 'private, no-store'
    });
    fs.createReadStream(fullPath).pipe(res);
    return;
  }

  // Protected Booking Deposit Proof Image Endpoint (Authenticated Admin, owning workshop, or owning customer session)
  if (method === 'GET' && pathname.startsWith('/api/booking-receipts/')) {
    const fileName = path.basename(decodeURIComponent(pathname.replace('/api/booking-receipts/', '')));
    const adminAuth = authenticateAdminRequest(req);
    const opAuth = authenticateOperatorRequest(req);
    const cookies = parseCookies(req);
    const custToken = cookies[CUSTOMER_SESSION_COOKIE] || '';
    const custSess = custToken ? customerSessions.get(custToken) : null;
    const custSessId = (custSess && custSess.expiresAt > Date.now()) ? custSess.id : '';
    if (!adminAuth && !opAuth && !custSessId) {
      return sendJson(res, 401, { ok: false, error: 'يرجى تسجيل الدخول لعرض إثبات الدفع' });
    }
    const matchedBk = (db.receptionBookings || []).find(b => b.receiptFileName === fileName || (b.receiptUrl && b.receiptUrl.endsWith('/' + fileName)));
    const isAdmin = !!(adminAuth && (adminAuth.account.role === 'super_owner' || (Array.isArray(adminAuth.account.permissions) && (adminAuth.account.permissions.includes('bookings.view') || adminAuth.account.permissions.includes('salons.view')))));
    const actorSalonId = opAuth ? opAuth.salonId : '';
    const ownsAsOperator = actorSalonId && (
      (matchedBk && matchedBk.salonId === actorSalonId) ||
      (!matchedBk && fileName.startsWith(`bkrcpt_${actorSalonId.replace(/[^a-zA-Z0-9_\-]/g, '_')}_`))
    );
    const ownsAsCustomer = custSessId && matchedBk && matchedBk.customerSessionId === custSessId;
    if (!isAdmin && !ownsAsOperator && !ownsAsCustomer) {
      return sendJson(res, 403, { ok: false, error: 'غير مصرح لك بعرض إثبات الدفع هذا 🔒' });
    }
    const fullPath = path.join(UPLOADS_BOOKING_RECEIPTS_DIR, fileName);
    if (!fs.existsSync(fullPath)) {
      return sendJson(res, 404, { ok: false, error: 'ملف إثبات الدفع غير موجود' });
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': mimeTypes[ext] || 'image/jpeg',
      'Cache-Control': 'private, no-store'
    });
    fs.createReadStream(fullPath).pipe(res);
    return;
  }

  return sendJson(res, 404, { ok: false, error: 'Endpoint not found' });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = decodeURI(req.url.split('?')[0]);

  if (reqUrl.startsWith('/api/')) {
    try {
      await handleApi(req, res, reqUrl);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message });
    }
    return;
  }

  if (reqUrl.startsWith('/uploads/upgrade_receipts') || reqUrl.startsWith('/uploads/booking_receipts')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: Protected receipts require authorized access.');
    return;
  }

  const target = reqUrl === '/' || reqUrl === '' ? '/index.html' : reqUrl;
  const safePath = path.normalize(path.join(publicDir, target));
  if (!safePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (!err && stats.isFile()) {
      const ext = path.extname(safePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': mimeTypes[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin'
      });
      fs.createReadStream(safePath).pipe(res);
    } else {
      const indexPath = path.join(publicDir, 'index.html');
      fs.readFile(indexPath, (err2, data) => {
        if (err2) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Error: ' + err2.message);
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        });
        res.end(data);
      });
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`SAYH Platform Live API + UI Server running at http://localhost:${PORT}`);
});
