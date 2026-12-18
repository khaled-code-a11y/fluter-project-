// Central Reactive State + Real Node API Synchronization for SAYH (سيح Ⅰ)
window.state = {
  viewMode: 'customer', // customer | reception | owner | all
  mobileScreenName: 'splash', // splash is the initial onboarding screen per Figma UI/UX Frame 01
  mobileSubTab: 'bookings', // bookings | gifts
  salonDetailTab: 'services', // services | gallery | info
  bookingMode: 'live_turn', // live_turn | advance
  selectedSalonId: 'taj_al_aroos',
  selectedStaff: 'سارة',
  selectedAdvanceDate: '',
  selectedAdvanceIsoDate: '',
  advanceDateWindowStart: 0,
  salonSlotsById: {},
  selectedTimeSlot: '',
  salonSearchQuery: '',
  gallerySlideIdx: 0,
  splashSlideIdx: 0,

  // Gift Wizard State
  giftStep: 0,
  giftForm: {
    salonId: 'taj_al_aroos',
    selectedServiceIds: ['srv_1'],
    date: '',
    time: '4:00 م',
    senderName: 'فهد',
    recipientName: 'سارة',
    recipientPhone: '0559876543',
    message: 'هدية لأجمل إنسانة بمناسبة التخرج 🌸💖'
  },

  // Dashboards View & Filter State
  receptionTab: 'bookings', // bookings | queue | staff | services | settings
  receptionFilter: 'all', // all | bookings | gifts
  selectedReceptionItem: 1043,
  giftDetailsExpanded: true,
  pendingCancelBookingId: null,
  pendingEditBookingId: null,
  pendingPaymentConfirmGiftId: null,
  pendingRescheduleGiftId: null,

  ownerTab: 'overview', // overview | subscriptions | salons | cities | portfolio | offers | packages | reports | statistics | settings
  selectedOwnerSub: 1087,
  ownerSearch: '',
  ownerFilterStatus: 'all',
  ownerFilterPlan: 'all',
  ownerFilterAccountType: 'all',
  ownerFilterPeriod: 'all',
  ownerSubPage: 1,
  ownerReportPeriod: '30',

  // Server-Synchronized Collections (Loaded from GET /api/state)
  selectedCity: 'الخرج',
  cities: [],
  salons: [],
  favorites: [],
  services: [],
  employees: [],
  activeBooking: null,
  myBookingsList: [],
  pastBookingsList: [],
  giftsList: [],
  receptionBookings: [],
  ownerSubscriptions: [],
  ownerKpis: { totalSalons: 56, expired: 6, pending: 7, active: 42 },
  notifications: [],
  offers: [],
  soundSettings: { bookingChimeEnabled: true, offersAlertEnabled: true, browserPushEnabled: true, volume: 0.7 },
  cooldownUntil: null,
  giftsPaused: false,
  salonOpen: true,

  // Testing & Multi-Workshop Dashboard Preview
  isTestingMode: true,
  activeOperatorSalonId: 'taj_al_aroos',

  // Portfolio & Moderation State
  portfolio: [],
  portfolioFilter: 'all', // all | pending | approved | rejected
  portfolioSearch: '',
  adminPortfolioFilter: 'all', // all | pending | approved | rejected
  adminPortfolioTypeFilter: 'all', // all | image | video
  adminPortfolioSearch: '',
  pendingRejectPortfolioId: null,
  pendingRejectBookingId: null,
  selectedPortfolioLightboxItem: null,

  isLoading: false,
  lastToastMsg: '',
  ownerAuth: {
    loading: false,
    checked: false,
    needsBootstrap: false,
    user: null,
    permissionCatalog: [],
    admins: [],
    securityLogs: [],
    error: ''
  }
};

// Audio Chime Player (Plays notification sound ONLY when a genuine new notification arrives or previewed)
function playChimeSound(kind = 'booking', forcePreview = false) {
  try {
    const settings = state.soundSettings || { bookingChimeEnabled: true, offersAlertEnabled: true, volume: 0.7 };
    if (!forcePreview) {
      if (kind === 'offers' && settings.offersAlertEnabled === false) return;
      if (kind !== 'offers' && settings.bookingChimeEnabled === false) return;
    }
    const audioId = kind === 'offers' ? 'audioOffersAlert' : 'audioBookingChime';
    const audio = document.getElementById(audioId) || document.getElementById('audioBookingChime');
    if (audio) {
      const vol = typeof settings.volume === 'number' ? Math.max(0, Math.min(1, settings.volume)) : 0.7;
      audio.volume = vol;
      audio.currentTime = 0;
      audio.play().catch(e => {
        console.log('Audio chime deferred until user interaction:', e.message);
      });
    }
  } catch (_) {}
}

// Persistent seen notification IDs so refresh/reconnect never replays old sounds
function getSeenNotifIds() {
  try {
    const raw = localStorage.getItem('sayh_seen_notif_ids');
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (_) {
    return new Set();
  }
}

function saveSeenNotifIds(setObj) {
  try {
    const arr = Array.from(setObj).slice(-250);
    localStorage.setItem('sayh_seen_notif_ids', JSON.stringify(arr));
  } catch (_) {}
}

function isNotificationForCurrentViewer(n) {
  if (!n) return false;
  const currentOpSalon = state.activeOperatorSalonId || 'taj_al_aroos';
  if (state.viewMode === 'reception') {
    return n.recipientRole === 'operator' && (!n.recipientSalonId || n.recipientSalonId === currentOpSalon);
  }
  if (state.viewMode === 'owner') {
    return n.recipientRole === 'admin';
  }
  if (state.viewMode === 'split' || state.viewMode === 'all') {
    if (n.recipientRole === 'admin') return true;
    if (n.recipientRole === 'operator') return !n.recipientSalonId || n.recipientSalonId === currentOpSalon;
    return n.recipientRole === 'customer' || !n.recipientRole;
  }
  return n.recipientRole === 'customer' || !n.recipientRole;
}

function showBrowserNotification(notif) {
  try {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    if (state.soundSettings && state.soundSettings.browserPushEnabled === false) return;
    const browserNotif = new Notification(notif.title || 'منصة سيح 🔔', {
      body: notif.text || '',
      tag: notif.id || undefined,
      silent: true
    });
    browserNotif.onclick = () => {
      window.focus();
      openNotificationsModal(notif.recipientRole || 'customer');
      browserNotif.close();
    };
  } catch (_) {}
}

async function requestBrowserNotificationPermission() {
  if (!('Notification' in window)) {
    showToast('المتصفح الحالي لا يدعم إشعارات سطح المكتب', 'warning');
    return;
  }
  try {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      await saveSoundSettings({ browserPushEnabled: true });
      showToast('تم تفعيل إشعارات المتصفح بنجاح 🔔', 'success');
    } else {
      showToast('لم يتم منح إذن إشعارات المتصفح', 'warning');
    }
    renderAllViews();
  } catch (err) {
    console.warn('Notification permission error:', err);
  }
}

async function saveSoundSettings(patch) {
  state.soundSettings = { ...(state.soundSettings || {}), ...patch };
  try {
    await apiRequest('/api/sound-settings', 'POST', state.soundSettings);
  } catch (_) {}
}

function processNewNotificationsAndChime(newList) {
  const seen = getSeenNotifIds();
  if (!state._initialSyncDone) {
    (newList || []).forEach(n => { if (n && n.id) seen.add(n.id); });
    saveSeenNotifIds(seen);
    state._initialSyncDone = true;
    return;
  }

  let shouldChimeKind = null;
  (newList || []).forEach(n => {
    if (!n || !n.id) return;
    if (!seen.has(n.id)) {
      seen.add(n.id);
      // Only trigger sound & browser push for unread, genuinely new notifications belonging to current viewer
      if (!n.read && isNotificationForCurrentViewer(n)) {
        shouldChimeKind = n.type === 'offer' ? 'offers' : 'booking';
        showBrowserNotification(n);
      }
    }
  });
  saveSeenNotifIds(seen);
  if (shouldChimeKind) {
    playChimeSound(shouldChimeKind);
  }
}

// User-gesture audio unlocker for cross-browser reliability
(function initAudioUnlocker() {
  const unlock = () => {
    const a1 = document.getElementById('audioBookingChime');
    const a2 = document.getElementById('audioOffersAlert');
    if (a1) { a1.play().then(() => { a1.pause(); a1.currentTime = 0; }).catch(() => {}); }
    if (a2) { a2.play().then(() => { a2.pause(); a2.currentTime = 0; }).catch(() => {}); }
    window.removeEventListener('click', unlock);
    window.removeEventListener('touchstart', unlock);
  };
  window.addEventListener('click', unlock, { once: true });
  window.addEventListener('touchstart', unlock, { once: true });
})();

let toastTimer = null;
function showToast(msg, type = 'success') {
  state.lastToastMsg = msg;
  const t = document.getElementById('inAppToast');
  const icon = document.getElementById('toastIcon');
  const text = document.getElementById('toastMsg');
  if (!t || !text) return;

  clearTimeout(toastTimer);
  t.className = `toast-box ${type} show`;
  text.innerText = msg;

  if (type === 'success') icon.className = 'fa-solid fa-circle-check';
  else if (type === 'danger') icon.className = 'fa-solid fa-triangle-exclamation';
  else if (type === 'warning') icon.className = 'fa-solid fa-hourglass-half';
  else icon.className = 'fa-solid fa-bell';

  toastTimer = setTimeout(() => {
    t.className = 'toast-box';
  }, 4200);
}

// --- Call & Location External Link Handlers ---
function callSalonPhone(phone, salonName) {
  if (!phone || !phone.trim()) {
    showToast(`رقم هاتف مشغل "${salonName || ''}" غير مسجل حالياً`, 'warning');
    return;
  }
  showToast(`جاري الاتصال بـ ${salonName || ''} (${phone}) 📞`, 'info');
  try {
    window.location.href = `tel:${phone.replace(/\s+/g, '')}`;
  } catch (err) {
    console.error('Call error:', err);
  }
}

function openSalonLocation(lat, lng, mapUrl, salonName, district, city) {
  let targetUrl = '';
  if (mapUrl && (mapUrl.startsWith('http://') || mapUrl.startsWith('https://'))) {
    targetUrl = mapUrl;
  } else if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
    targetUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  } else if (salonName || district || city) {
    const q = encodeURIComponent(`${salonName || ''} ${district || ''} ${city || ''}`.trim());
    targetUrl = `https://www.google.com/maps/search/?api=1&query=${q}`;
  }

  if (targetUrl) {
    showToast(`جاري فتح موقع ${salonName || 'المشغل'} على خرائط Google 📍`, 'info');
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  } else {
    showToast(`موقع مشغل "${salonName || ''}" غير مسجل حالياً`, 'warning');
  }
}

// Merge server snapshot into client UI state while preserving local service checkboxes
function applyServerState(srv) {
  if (!srv) return;
  const checkedMap = {};
  (state.services || []).forEach(s => { checkedMap[s.id] = s.checked; });

  state.selectedCity = srv.selectedCity || state.selectedCity;
  state.cities = srv.cities || [];
  state.salons = srv.salons || [];
  state.favorites = srv.favorites || [];
  state.services = (srv.services || []).map(s => ({
    ...s,
    checked: checkedMap[s.id] !== undefined ? checkedMap[s.id] : s.checked
  }));
  state.employees = srv.employees || [];
  state.myBookingsList = srv.myBookingsList || [];
  const targetActiveId = state.selectedQueueBookingId || (state.activeBooking && state.activeBooking.id);
  const freshActive = targetActiveId ? state.myBookingsList.find(x => String(x.id) === String(targetActiveId) || String(x.code) === String(targetActiveId)) : null;
  state.activeBooking = freshActive || srv.activeBooking;
  state.pastBookingsList = srv.pastBookingsList || [];
  state.giftsList = srv.giftsList || [];
  state.receptionBookings = srv.receptionBookings || [];
  state.ownerSubscriptions = srv.ownerSubscriptions || [];
  state.ownerKpis = srv.ownerKpis || state.ownerKpis;
  state.packages = srv.packages || state.packages || [];
  state.featureDefinitions = srv.featureDefinitions || state.featureDefinitions || [];
  state.offerLimitPolicy = srv.offerLimitPolicy || state.offerLimitPolicy || 'active_only';
  state.adminAuditLog = srv.adminAuditLog || state.adminAuditLog || [];
  state.salonSubscriptionsUsage = srv.salonSubscriptionsUsage || {};
  state.salonQueueSnapshots = srv.salonQueueSnapshots || {};
  state.queueSessions = srv.queueSessions || [];
  state.queueResetLogs = srv.queueResetLogs || [];
  state._syncError = false;
  state.notifications = srv.notifications || [];
  processNewNotificationsAndChime(state.notifications);
  state.offers = srv.offers || [];
  state.portfolio = srv.portfolio || [];
  state.platformBankSettings = srv.platformBankSettings || { bankName: '', accountHolder: '', iban: '', accountNumber: '', instructions: '' };
  state.soundSettings = { ...(state.soundSettings || {}), ...(srv.soundSettings || {}) };
  state.cooldownUntil = srv.cooldownUntil || null;
  state.giftsPaused = !!srv.giftsPaused;
  state.salonOpen = srv.salonOpen !== false;
  state.isTestingMode = srv.isTestingMode !== false;
  if (typeof window.refreshManualBookingModalIfOpen === 'function') {
    window.refreshManualBookingModalIfOpen();
  }
  if (typeof window.refreshManualBookingModalIfOpen === 'function') {
    window.refreshManualBookingModalIfOpen();
  }
  state.activeOperatorSalonId = srv.activeOperatorSalonId || state.activeOperatorSalonId || 'taj_al_aroos';

  const cityEl = document.getElementById('currentCityLabel');
  if (cityEl) cityEl.innerText = state.selectedCity;

  const pendingRec = state.receptionBookings.filter(r => r.status === 'pending_approval' || r.status === 'pending_transfer').length;
  const badgeRec = document.getElementById('badge-rec-pending');
  if (badgeRec) {
    badgeRec.style.display = pendingRec > 0 ? 'inline-block' : 'none';
    badgeRec.innerText = pendingRec;
  }
  updateNotificationBadges();
}

function getCsrfToken() {
  try {
    const m = document.cookie.match(/(?:^|;\s*)sayh_csrf_token=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  } catch (_) {
    return '';
  }
}

(function wrapFetchForCsrf() {
  if (typeof window === 'undefined' || typeof window.fetch !== 'function' || window.__sayhFetchWrapped) return;
  const origFetch = window.fetch.bind(window);
  window.__sayhFetchWrapped = true;
  window.fetch = function(input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    const opts = init ? { ...init } : {};
    const method = String(opts.method || (input && input.method) || 'GET').toUpperCase();
    const isSameApi = urlStr.startsWith('/api/') || urlStr.startsWith(window.location.origin + '/api/');
    if (isSameApi && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const csrf = getCsrfToken();
      opts.credentials = opts.credentials || 'same-origin';
      const hdrs = new Headers(opts.headers || (input && input.headers) || {});
      if (csrf && !hdrs.has('X-CSRF-Token')) hdrs.set('X-CSRF-Token', csrf);
      opts.headers = hdrs;
    }
    return origFetch(input, opts);
  };
})();

async function apiRequest(url, method = 'GET', body = null) {
  state.isLoading = true;
  try {
    const hdrs = { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' };
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(String(method).toUpperCase())) {
      const csrf = getCsrfToken();
      if (csrf) hdrs['X-CSRF-Token'] = csrf;
    }
    const opts = {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: hdrs
    };
    if (body !== null) opts.body = JSON.stringify(body);
    const resp = await fetch(url, opts);
    const data = await resp.json();
    if (!resp.ok || data.ok === false) {
      if (resp.status === 401 && url.startsWith('/api/owner/') && !url.includes('/api/owner/auth/')) {
        if (state.ownerAuth) {
          state.ownerAuth.user = null;
          state.ownerAuth.error = data.error || 'انتهت الجلسة — يرجى تسجيل الدخول مجدداً';
        }
        if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard();
      }
      if (url.includes('/api/state')) state._syncError = true;
      const err = new Error(data.error || `HTTP ${resp.status}`);
      err.status = resp.status;
      err.data = data;
      throw err;
    }
    if (data.state) applyServerState(data.state);
    return data;
  } finally {
    state.isLoading = false;
  }
}

async function syncOwnerAuthStatus() {
  try {
    state.ownerAuth.loading = true;
    const resp = await fetch('/api/owner/auth/status', { credentials: 'same-origin', cache: 'no-store' });
    const data = await resp.json();
    if (resp.ok && data.ok) {
      state.ownerAuth.checked = true;
      state.ownerAuth.needsBootstrap = !!data.needsBootstrap;
      state.ownerAuth.user = data.user || null;
      state.ownerAuth.permissionCatalog = data.permissionCatalog || [];
      state.ownerAuth.error = '';
    }
  } catch (e) {
    console.warn('syncOwnerAuthStatus error:', e.message);
  } finally {
    state.ownerAuth.loading = false;
    if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard();
  }
}

function hasOwnerPermission(permKey) {
  const user = state.ownerAuth && state.ownerAuth.user;
  if (!user) return false;
  if (user.role === 'super_owner') return true;
  if (permKey === 'super_owner_only' || permKey === '*') return false;
  return Array.isArray(user.permissions) && user.permissions.includes(permKey);
}

async function logoutOwnerAuth() {
  try {
    await fetch('/api/owner/auth/logout', { method: 'POST', credentials: 'same-origin' });
  } catch (_) {}
  state.ownerAuth.user = null;
  state.ownerAuth.admins = [];
  state.ownerAuth.securityLogs = [];
  state.ownerAuth.error = '';
  state.ownerTab = 'overview';
  if (typeof showToast === 'function') showToast('تم تسجيل الخروج بأمان 🔒', 'info');
  if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard();
}

async function loadOwnerAdminsData() {
  if (!hasOwnerPermission('super_owner_only')) return;
  try {
    const data = await apiRequest('/api/owner/admins', 'GET');
    state.ownerAuth.admins = data.admins || [];
    state.ownerAuth.permissionCatalog = data.permissionCatalog || state.ownerAuth.permissionCatalog;
    state.ownerAuth.securityLogs = data.securityLogs || [];
    if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard();
  } catch (err) {
    if (typeof showToast === 'function') showToast(err.message, 'danger');
  }
}

async function loadOwnerAccountData() {
  if (!hasOwnerPermission('super_owner_only')) return;
  try {
    const data = await apiRequest('/api/owner/account', 'GET');
    if (data.account) state.ownerAuth.user = data.account;
    state.ownerAuth.securityLogs = data.securityLogs || [];
    if (typeof renderOwnerDashboard === 'function') renderOwnerDashboard();
  } catch (err) {
    if (typeof showToast === 'function') showToast(err.message, 'danger');
  }
}

async function syncInitialState() {
  try {
    syncOwnerAuthStatus();
    const data = await apiRequest('/api/state', 'GET');
    if (data.state) {
      applyServerState(data.state);
      renderAllViews();
    }
  } catch (err) {
    console.warn('API sync notice:', err.message);
  }
}
window.loadBackendState = syncInitialState;

function renderAllViews() {
  if (typeof renderMobile === 'function') renderMobile();
  if ((state.viewMode === 'reception' || state.viewMode === 'all') && typeof renderReceptionDashboard === 'function') {
    renderReceptionDashboard();
  }
  if ((state.viewMode === 'owner' || state.viewMode === 'all') && typeof renderOwnerDashboard === 'function') {
    renderOwnerDashboard();
  }
}

function setViewMode(mode) {
  state.viewMode = mode;
  ['customer', 'reception', 'owner', 'all'].forEach(m => {
    document.getElementById(`btn-view-${m}`)?.classList.toggle('active', m === mode);
  });

  const ws = document.getElementById('mainWorkspace');
  const phone = document.getElementById('phoneContainer');
  const tablet = document.getElementById('tabletContainer');
  const owner = document.getElementById('ownerContainer');

  if (mode === 'all') ws?.classList.add('sync-mode');
  else ws?.classList.remove('sync-mode');

  phone.style.display = (mode === 'customer' || mode === 'all') ? 'flex' : 'none';
  tablet.classList.toggle('active', mode === 'reception' || mode === 'all');
  owner.classList.toggle('active', mode === 'owner' || mode === 'all');

  renderAllViews();
}

function navMobile(screen) {
  state.mobileScreenName = screen;
  const header = document.getElementById('mobileHeader');
  const nav = document.getElementById('mobileBottomNav');
  const backBtn = document.getElementById('btnMobileBack');
  const notch = document.querySelector('.phone-notch');

  const isSplash = screen === 'splash';
  const hasUnifiedHeader = ['home', 'salons', 'favorites', 'detail', 'queue', 'gifts', 'bookings', 'more', 'offers'].includes(screen);
  if (header) header.style.display = (isSplash || hasUnifiedHeader) ? 'none' : 'flex';
  if (notch) notch.style.display = hasUnifiedHeader ? 'none' : 'block';
  if (nav) nav.style.display = isSplash ? 'none' : 'flex';
  const content = document.getElementById('mobileContent');
  if (content) {
    if (isSplash) {
      content.style.overflowY = 'hidden';
      content.scrollTop = 0;
    } else {
      content.style.overflowY = 'auto';
    }
  }
  if (backBtn) {
    const subScreens = ['detail', 'queue', 'bookings', 'favorites', 'offers', 'more'];
    backBtn.style.display = subScreens.includes(screen) ? 'inline-flex' : 'none';
  }

  ['home', 'search', 'fav', 'gifts', 'more'].forEach(id => {
    document.getElementById(`tab-${id}`)?.classList.remove('active');
  });
  if (screen === 'home') document.getElementById('tab-home')?.classList.add('active');
  else if (screen === 'salons' || screen === 'detail') document.getElementById('tab-search')?.classList.add('active');
  else if (screen === 'favorites') document.getElementById('tab-fav')?.classList.add('active');
  else if (screen === 'gifts') document.getElementById('tab-gifts')?.classList.add('active');
  else if (['more', 'bookings', 'queue', 'offers'].includes(screen)) document.getElementById('tab-more')?.classList.add('active');

  renderMobile();
}

function goBackMobile() {
  const cur = state.mobileScreenName;
  if (cur === 'detail') navMobile('salons');
  else if (cur === 'queue') navMobile('detail');
  else navMobile('home');
}

// Modal Helpers
function openModal(id) { document.getElementById(id)?.classList.add('show'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('show'); }

function openCityModal() {
  const cont = document.getElementById('cityOptionsContainer');
  if (!cont) return;

  // Filter ONLY active cities for user selection (Inactive cities are hidden per specifications)
  const activeCities = (state.cities || []).filter(c => c.status === 'active');

  if (activeCities.length === 0) {
    cont.innerHTML = `
      <div style="text-align: center; padding: 24px 12px; color: var(--text-muted);">
        <i class="fa-solid fa-city" style="font-size: 28px; color: #CBD5E1; margin-bottom: 8px; display: block;"></i>
        <div style="font-size: 13.5px; font-weight: 800; color: #491023;">لا توجد مدن نشطة حالياً</div>
        <div style="font-size: 11px; margin-top: 4px;">يمكن للأدمن تفعيل وإضافة المدن من لوحة التحكم</div>
      </div>
    `;
  } else {
    cont.innerHTML = activeCities.map(c => `
      <div onclick="selectActiveCity('${c.name}')"
        style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-radius: 14px; cursor: pointer; border: 1.5px solid ${c.name === state.selectedCity ? 'var(--primary)' : '#E2E8F0'}; background: ${c.name === state.selectedCity ? '#FFF7ED' : '#FFFFFF'}; transition: all 0.2s ease;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-location-dot" style="color: var(--primary); font-size: 14px;"></i>
          <strong style="font-weight: 900; font-size: 14px; color: #2D0C1E;">${c.name}</strong>
          ${c.name === state.selectedCity ? '<span style="font-size: 10px; background: #FFEDD5; color: #C2410C; font-weight: 800; padding: 2px 7px; border-radius: 8px;">المدينة الحالية</span>' : ''}
        </div>
        <span style="font-size: 11.5px; font-weight: 800; color: #10B981; display: flex; align-items: center; gap: 4px;">
          ${c.name === state.selectedCity ? '<i class="fa-solid fa-circle-check" style="color: var(--primary); font-size: 15px;"></i>' : '<span>اختيار</span>'}
        </span>
      </div>
    `).join('');
  }
  openModal('modalCityPicker');
}

function selectActiveCity(cityName) {
  state.selectedCity = cityName;
  if (window._offersUiState) {
    window._offersUiState.cityFilter = '__selected__';
  }
  const label = document.getElementById('currentCityLabel');
  if (label) label.innerText = cityName;
  closeModal('modalCityPicker');
  showToast(`تم اختيار مدينة ${cityName} 🌸`, 'success');
  renderAllViews();
}

// --- Admin City Management Functions ---
function openAddCityModal() {
  const nameInp = document.getElementById('new_city_name');
  const labelInp = document.getElementById('new_city_label');
  const activeChk = document.getElementById('new_city_active');
  const err = document.getElementById('err_new_city_name');
  if (nameInp) nameInp.value = '';
  if (labelInp) labelInp.value = '';
  if (activeChk) activeChk.checked = true;
  if (err) err.style.display = 'none';
  openModal('modalAddCity');
}

async function handleAddCitySubmit(e) {
  e.preventDefault();
  const nameInp = document.getElementById('new_city_name');
  const labelInp = document.getElementById('new_city_label');
  const activeChk = document.getElementById('new_city_active');
  const err = document.getElementById('err_new_city_name');

  const name = (nameInp?.value || '').trim();
  const label = (labelInp?.value || '').trim();
  const isActive = activeChk ? activeChk.checked : true;

  if (!name || name.length < 2) {
    if (err) { err.innerText = 'يرجى كتابة اسم مدينة صحيح (حرفين فأكثر)'; err.style.display = 'block'; }
    return;
  }

  const existing = (state.cities || []).find(c => c.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (err) { err.innerText = `مدينة ${name} مسجلة مسبقاً في النظام`; err.style.display = 'block'; }
    return;
  }

  try {
    const res = await apiRequest('/api/owner/cities', 'POST', {
      name,
      label: label || (isActive ? 'مفعلة ونشطة حالياً 🌸' : 'غير متاحة حالياً للمستخدمين 🔒'),
      status: isActive ? 'active' : 'inactive'
    });

    if (res.ok) {
      applyServerState(res.state);
      closeModal('modalAddCity');
      showToast(`تمت إضافة مدينة ${name} بنجاح (${isActive ? 'نشطة ومتاحة' : 'غير نشطة'}) 🏙️`, 'success');
      renderAllViews();
    } else {
      if (err) { err.innerText = res.error || 'حدث خطأ أثناء إضافة المدينة'; err.style.display = 'block'; }
    }
  } catch (err2) {
    showToast(err2.message || 'فشل الاتصال بالخادم', 'error');
  }
}

async function toggleCityStatus(cityName, isChecked) {
  const status = isChecked ? 'active' : 'inactive';
  try {
    const res = await apiRequest(`/api/owner/cities/${encodeURIComponent(cityName)}/toggle`, 'POST', { status });
    if (res.ok) {
      applyServerState(res.state);
      const isAct = status === 'active';
      showToast(`تم ${isAct ? 'تفعيل' : 'تعطيل'} مدينة ${cityName} (${isAct ? 'متاحة للمستخدمين' : 'محجوبة عن الاختيار'}) 🔄`, isAct ? 'success' : 'info');

      // If current selected city was deactivated, fallback to first active city
      if (!isAct && state.selectedCity === cityName) {
        const nextActive = (state.cities || []).find(c => c.status === 'active');
        if (nextActive) {
          state.selectedCity = nextActive.name;
          const label = document.getElementById('currentCityLabel');
          if (label) label.innerText = nextActive.name;
        }
      }
      renderAllViews();
    } else {
      showToast(res.error || 'فشل تحديث حالة المدينة', 'error');
    }
  } catch (err) {
    showToast(err.message || 'فشل الاتصال بالخادم', 'error');
  }
}

async function deleteCity(cityName) {
  if (cityName === 'الخرج' && (state.cities || []).filter(c => c.status === 'active').length <= 1) {
    showToast('لا يمكن حذف المدينة الأساسية الوحيدة', 'warning');
    return;
  }
  if (!confirm(`هل أنت متأكد من حذف مدينة "${cityName}" نهائياً من النظام؟`)) return;

  try {
    const res = await apiRequest(`/api/owner/cities/${encodeURIComponent(cityName)}`, 'DELETE');
    if (res.ok) {
      applyServerState(res.state);
      showToast(`تم حذف مدينة ${cityName} بنجاح 🗑️`, 'info');
      if (state.selectedCity === cityName) {
        const nextActive = (state.cities || []).find(c => c.status === 'active');
        if (nextActive) state.selectedCity = nextActive.name;
      }
      renderAllViews();
    } else {
      showToast(res.error || 'فشل حذف المدينة', 'error');
    }
  } catch (err) {
    showToast(err.message || 'فشل الاتصال بالخادم', 'error');
  }
}

function updateNotificationBadges() {
  const notifs = state.notifications || [];
  const currentOpSalon = state.activeOperatorSalonId || 'taj_al_aroos';

  const custUnread = notifs.filter(n => (n.recipientRole === 'customer' || !n.recipientRole) && !n.read).length;
  const opUnread = notifs.filter(n => n.recipientRole === 'operator' && (!n.recipientSalonId || n.recipientSalonId === currentOpSalon) && !n.read).length;
  const adminUnread = notifs.filter(n => n.recipientRole === 'admin' && !n.read).length;

  // Customer headers
  const mobileDots = document.querySelectorAll('.badge-dot');
  mobileDots.forEach(el => {
    if (el) {
      el.style.display = custUnread > 0 ? 'inline-block' : 'none';
      if (custUnread > 0) {
        el.textContent = custUnread > 9 ? '9+' : custUnread;
        el.style.fontSize = '9px';
        el.style.fontWeight = '900';
        el.style.color = 'white';
        el.style.textAlign = 'center';
        el.style.lineHeight = '14px';
        el.style.width = '14px';
        el.style.height = '14px';
        el.style.borderRadius = '50%';
        el.style.background = '#E11D48';
      }
    }
  });

  // Reception dashboard bell badge
  const recBadge = document.getElementById('receptionNotifBadge');
  if (recBadge) {
    recBadge.style.display = opUnread > 0 ? 'inline-flex' : 'none';
    recBadge.textContent = opUnread > 9 ? '9+' : opUnread;
  }

  // Owner / Admin dashboard bell badge
  const ownerBadge = document.getElementById('ownerNotifBadge');
  if (ownerBadge) {
    ownerBadge.style.display = adminUnread > 0 ? 'flex' : 'none';
    ownerBadge.textContent = adminUnread > 9 ? '9+' : adminUnread;
  }
}

function openNotificationsModal(roleOverride) {
  const targetRole = roleOverride || (state.viewMode === 'reception' ? 'operator' : (state.viewMode === 'owner' ? 'admin' : 'customer'));
  state._activeNotifRole = targetRole;

  const titleEl = document.querySelector('#modalNotifications h3 span');
  if (titleEl) {
    if (targetRole === 'operator') titleEl.textContent = 'إشعارات لوحة المشغل';
    else if (targetRole === 'admin') titleEl.textContent = 'إشعارات مالك التطبيق';
    else titleEl.textContent = 'الإشعارات والتنبيهات';
  }

  const list = document.getElementById('notificationsModalList');
  if (list) {
    const currentOpSalon = state.activeOperatorSalonId || 'taj_al_aroos';

    // Filter notifications strictly relevant to current viewer role
    const relevantNotifs = (state.notifications || []).filter(n => {
      if (targetRole === 'operator') {
        return n.recipientRole === 'operator' && (!n.recipientSalonId || n.recipientSalonId === currentOpSalon);
      } else if (targetRole === 'admin') {
        return n.recipientRole === 'admin';
      } else {
        return n.recipientRole === 'customer' || !n.recipientRole;
      }
    });

    list.innerHTML = relevantNotifs.length === 0
      ? '<div style="text-align:center; padding: 26px 14px; color: #94A3B8;"><i class="fa-regular fa-bell-slash" style="font-size: 28px; margin-bottom: 8px; display: block; color: #CBD5E1;"></i>لا توجد إشعارات حالياً</div>'
      : relevantNotifs.map(n => `
        <div onclick="handleNotificationClick('${n.id}', '${n.bookingId || ''}', '${n.bookingCode || ''}', '${n.targetTab || ''}', '${targetRole}')" style="padding: 11px 13px; border-radius: 14px; background: ${n.read ? '#FFFFFF' : '#FFF5F8'}; border: 1.5px solid ${n.read ? '#F1E4E8' : '#F9B7C8'}; margin-bottom: 9px; cursor: pointer; transition: all 0.2s ease; box-shadow: ${n.read ? 'none' : '0 2px 8px rgba(244,63,94,0.1)'};">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
            <div style="font-size: 13px; font-weight: 900; color: #2D0C1E; display: flex; align-items: center; gap: 6px;">
              ${!n.read ? '<span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #E11D48;"></span>' : ''}
              <span>${n.title || (n.type === 'booking_new' ? 'حجز جديد 🔔' : 'إشعار')}</span>
            </div>
            <span style="font-size: 10.5px; color: #8A526E; font-weight: 700;">${n.time || 'الآن'}</span>
          </div>
          <div style="font-size: 12px; font-weight: 700; color: #4B1E2D; line-height: 1.5;">${n.text}</div>
          ${(n.bookingCode || n.turnNumber || n.targetTab) ? `
            <div style="margin-top: 6px; font-size: 11px; color: #FF5500; font-weight: 800; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
              ${n.bookingCode ? `<span>رقم الحجز: ${n.bookingCode}</span>` : ''}
              ${n.turnNumber ? `<span>رقم الدور: #${n.turnNumber}</span>` : ''}
              <span style="background: #FFF0EA; color: #C94B00; padding: 2px 8px; border-radius: 8px; margin-right: auto;">${n.bookingCode ? 'عرض تفاصيل الحجز 📋' : 'عرض التفاصيل 👈'}</span>
            </div>
          ` : ''}
        </div>
      `).join('');
  }
  openModal('modalNotifications');
}

async function handleNotificationClick(notifId, bookingId, bookingCode, targetTab, role) {
  closeModal('modalNotifications');
  try {
    const res = await apiRequest('/api/notifications/mark-read', 'POST', { id: notifId });
    if (res.state) applyServerState(res.state);
  } catch (e) {
    console.warn(e);
  }

  const activeRole = role || state._activeNotifRole || 'customer';
  if (activeRole === 'operator') {
    if (targetTab === 'portfolio') {
      state.receptionTab = 'portfolio';
      renderReceptionDashboard();
    } else if (bookingCode || bookingId) {
      state.receptionTab = 'bookings';
      state.selectedReceptionItem = bookingCode || bookingId;
      renderReceptionDashboard();
    }
  } else if (activeRole === 'admin') {
    if (targetTab === 'portfolio_moderation' || targetTab === 'portfolio') {
      state.ownerTab = 'portfolio';
      renderOwnerDashboard();
    } else if (targetTab === 'cities') {
      state.ownerTab = 'cities';
      renderOwnerDashboard();
    } else if (targetTab === 'subscriptions') {
      state.ownerTab = 'subscriptions';
      renderOwnerDashboard();
    }
  } else {
    if (typeof window.showBookingDetailsModal === 'function' && (bookingId || bookingCode)) {
      window.showBookingDetailsModal(bookingId || bookingCode);
    }
  }
}

async function markAllNotificationsRead() {
  try {
    const role = state._activeNotifRole || (state.viewMode === 'reception' ? 'operator' : (state.viewMode === 'owner' ? 'admin' : 'customer'));
    const res = await apiRequest('/api/notifications/mark-read', 'POST', {
      all: true,
      role,
      salonId: state.activeOperatorSalonId || 'taj_al_aroos'
    });
    if (res.state) applyServerState(res.state);
    showToast('تم تحديد جميع الإشعارات كمقروءة ✨', 'info');
    openNotificationsModal(role);
  } catch (e) {
    console.warn(e);
  }
}

function openStaffPickerModal() {
  const cont = document.getElementById('staffOptionsContainer');
  if (!cont) return;
  const activeSalonId = state.selectedSalonId || 'taj_al_aroos';
  const checkedServiceIds = (state.services || [])
    .filter(s => s.checked && (!s.salonId || s.salonId === activeSalonId) && s.available !== false && s.status !== 'deleted')
    .map(s => s.id);
  const activeEmps = (state.employees || []).filter(e =>
    (e.salonId || 'taj_al_aroos') === activeSalonId &&
    e.available !== false &&
    e.status !== 'deleted' &&
    (checkedServiceIds.length === 0 || !Array.isArray(e.serviceIds) || e.serviceIds.length === 0 || checkedServiceIds.some(id => e.serviceIds.includes(id)))
  );
  const list = [
    ...activeEmps.map(e => ({
      name: e.name,
      role: e.role || 'أخصائية تجميل',
      fee: Number(e.fee || 0),
      icon: e.avatar ? `<img src="${e.avatar}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;">` : '👩'
    })),
    { name: '', role: 'بدون تفضيل موظفة محددة', fee: 0, icon: '✨' }
  ];
  cont.innerHTML = list.map(item => {
    const isSelected = (!item.name && !state.selectedStaff) || (state.selectedStaff === item.name);
    return `
      <div onclick="selectStaffMember('${item.name}')"
        style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-radius: 16px; cursor: pointer; border: 1.5px solid ${isSelected ? 'var(--primary)' : '#F1D2DB'}; background: ${isSelected ? 'linear-gradient(135deg, #FFF0F4 0%, #FFE4EC 100%)' : '#FFFFFF'}; transition: all 0.2s ease;">
        <span style="font-size: 12px; font-weight: 800; color: #A01B4C; background: #FFDDE6; padding: 4px 10px; border-radius: 12px;">${item.fee > 0 ? `+${item.fee} ريال` : 'مجاناً'}</span>
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="text-align: right;">
            <div style="font-weight: 900; font-size: 14px; color: #2D0C1E;">${item.name || 'بدون تفضيل'}</div>
            <div style="font-size: 11px; color: var(--text-muted);">${item.role}</div>
          </div>
          <span style="font-size: 24px;">${item.icon}</span>
          ${isSelected ? '<i class="fa-solid fa-circle-check" style="color: var(--primary); font-size: 16px; margin-right: 4px;"></i>' : ''}
        </div>
      </div>
    `;
  }).join('');
  openModal('modalStaffPicker');
}

function selectStaffMember(name) {
  state.selectedStaff = name;
  closeModal('modalStaffPicker');
  showToast(name ? `تم اختيار الموظفة ${name} 🌸` : 'تم اختيار الحجز بدون تفضيل موظفة ✨', 'info');
  if (state.bookingMode === 'advance') {
    loadSalonAvailableSlots(state.selectedSalonId || 'taj_al_aroos');
  }
  renderMobile();
}

const DEFAULT_SALON_TIMEZONE = 'Asia/Riyadh';

function getSalonTimezone(salonOrId) {
  if (salonOrId && typeof salonOrId === 'object' && salonOrId.timezone) return salonOrId.timezone;
  const sId = typeof salonOrId === 'string' ? salonOrId : (state.selectedSalonId || state.activeOperatorSalonId);
  const salon = (state.salons || []).find(s => s.id === sId);
  return (salon && salon.timezone) || DEFAULT_SALON_TIMEZONE;
}

function getZonedTodayInfo(timeZone = DEFAULT_SALON_TIMEZONE) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).formatToParts(new Date());
  const m = {};
  parts.forEach(p => { m[p.type] = p.value; });
  return {
    isoDate: `${m.year}-${m.month}-${m.day}`,
    year: Number(m.year),
    month: Number(m.month),
    day: Number(m.day),
    hour: Number(m.hour) % 24,
    minute: Number(m.minute),
    timezone: timeZone
  };
}

function getCairoTodayInfo(salonOrTz = null) {
  const tz = salonOrTz ? (salonOrTz.includes('/') ? salonOrTz : getSalonTimezone(salonOrTz)) : DEFAULT_SALON_TIMEZONE;
  return getZonedTodayInfo(tz);
}

function getDynamic14DaysCairo(salonOrTz = null) {
  const tz = salonOrTz ? (salonOrTz.includes('/') ? salonOrTz : getSalonTimezone(salonOrTz)) : DEFAULT_SALON_TIMEZONE;
  const daysAr = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const today = getZonedTodayInfo(tz);
  const list = [];
  for (let offset = 0; offset < 14; offset++) {
    const dt = new Date(Date.UTC(today.year, today.month - 1, today.day + offset, 12, 0, 0));
    const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(dt);
    const day = daysAr[dt.getUTCDay()];
    const date = `${dt.getUTCDate()} ${monthsAr[dt.getUTCMonth()]}`;
    list.push({ isoDate, day, date, full: `${day} ${date}`, isToday: offset === 0 });
  }
  return list;
}

function ensureAdvanceDateInitialized(salonId) {
  const sId = salonId || state.selectedSalonId || 'taj_al_aroos';
  const serverDates = (state.salonSlotsById && state.salonSlotsById[sId] && state.salonSlotsById[sId].dates) || null;
  const days = serverDates && serverDates.length > 0
    ? serverDates.map(d => ({ isoDate: d.isoDate, day: d.dayName, date: d.dateShort, full: d.label, isToday: d.isToday, isClosedDay: d.isClosedDay, slots: d.slots }))
    : getDynamic14DaysCairo();

  const todayIso = getCairoTodayInfo().isoDate;
  if (!state.selectedAdvanceIsoDate || state.selectedAdvanceIsoDate < todayIso || !days.some(d => d.isoDate === state.selectedAdvanceIsoDate)) {
    state.selectedAdvanceIsoDate = days[0].isoDate;
    state.selectedAdvanceDate = days[0].full;
    state.advanceDateWindowStart = 0;
  }
  const curDayObj = days.find(d => d.isoDate === state.selectedAdvanceIsoDate) || days[0];
  if (curDayObj && Array.isArray(curDayObj.slots)) {
    const avail = curDayObj.slots.filter(sl => sl.available);
    if (!avail.some(sl => sl.full === state.selectedTimeSlot)) {
      state.selectedTimeSlot = avail[0] ? avail[0].full : '';
    }
  }
  return days;
}

async function loadSalonAvailableSlots(salonId) {
  const sId = salonId || state.selectedSalonId || 'taj_al_aroos';
  const checkedSrvIds = (state.services || [])
    .filter(x => x.checked && (!x.salonId || x.salonId === sId))
    .map(x => x.id);
  const empName = (state.selectedStaff || '').trim();
  const params = new URLSearchParams();
  if (checkedSrvIds.length > 0) params.set('serviceIds', checkedSrvIds.join(','));
  if (empName) params.set('employeeName', empName);
  const qs = params.toString() ? `?${params.toString()}` : '';

  state.salonSlotsLoading = true;
  state.salonSlotsError = null;
  if (state.mobileScreenName === 'detail' && state.bookingMode === 'advance') renderMobile();

  try {
    const res = await fetch(`/api/salons/${encodeURIComponent(sId)}/available-slots${qs}`, { cache: 'no-store' });
    const data = await res.json();
    state.salonSlotsLoading = false;
    if (data && data.ok) {
      if (!state.salonSlotsById) state.salonSlotsById = {};
      state.salonSlotsById[sId] = data;
      ensureAdvanceDateInitialized(sId);
      const dayObj = (data.dates || []).find(d => d.isoDate === state.selectedAdvanceIsoDate)
        || (data.dates || []).find(d => d.hasAvailableSlots)
        || (data.dates || [])[0];
      if (dayObj) {
        state.selectedAdvanceIsoDate = dayObj.isoDate;
        state.selectedAdvanceDate = dayObj.label;
        const stillValid = (dayObj.slots || []).find(sl => sl.full === state.selectedTimeSlot && sl.available);
        if (!stillValid) {
          const firstAvail = (dayObj.slots || []).find(sl => sl.available);
          state.selectedTimeSlot = firstAvail ? firstAvail.full : '';
        }
      }
      renderMobile();
    } else {
      state.salonSlotsError = (data && data.error) || 'تعذر تحميل المواعيد المتاحة حالياً';
      renderMobile();
    }
  } catch (err) {
    state.salonSlotsLoading = false;
    state.salonSlotsError = 'تعذر الاتصال بالخادم لجلب المواعيد المتاحة';
    renderMobile();
    console.warn('Could not load salon slots:', err);
  }
}

function selectAdvanceDate(fullLabel, isoDate) {
  const todayIso = getCairoTodayInfo().isoDate;
  if (isoDate && isoDate < todayIso) {
    showToast('لا يمكن اختيار تاريخ سابق للتاريخ الحالي', 'warning');
    return;
  }
  state.selectedAdvanceDate = fullLabel;
  state.selectedAdvanceIsoDate = isoDate;
  const sId = state.selectedSalonId || 'taj_al_aroos';
  const serverDates = (state.salonSlotsById && state.salonSlotsById[sId] && state.salonSlotsById[sId].dates) || [];
  const dayObj = serverDates.find(d => d.isoDate === isoDate);
  if (dayObj && Array.isArray(dayObj.slots)) {
    const firstAvail = dayObj.slots.find(sl => sl.available);
    state.selectedTimeSlot = firstAvail ? firstAvail.full : '';
  }
  renderMobile();
}

function navigateAdvanceDate(dir) {
  const days = ensureAdvanceDateInitialized();
  let idx = days.findIndex(d => d.isoDate === state.selectedAdvanceIsoDate);
  if (idx === -1) idx = 0;
  const newIdx = idx + dir;
  if (newIdx < 0) {
    showToast('لا يمكن الرجوع إلى تاريخ قبل اليوم الحالي', 'info');
    return;
  }
  if (newIdx >= days.length) {
    showToast('الحد الأقصى للحجز المسبق هو 14 يوماً قادمة', 'info');
    return;
  }
  const target = days[newIdx];
  state.selectedAdvanceIsoDate = target.isoDate;
  state.selectedAdvanceDate = target.full;
  if (newIdx < (state.advanceDateWindowStart || 0)) {
    state.advanceDateWindowStart = newIdx;
  } else if (newIdx >= (state.advanceDateWindowStart || 0) + 5) {
    state.advanceDateWindowStart = Math.min(days.length - 5, newIdx - 4);
  }
  selectAdvanceDate(target.full, target.isoDate);
}

// Auto-refresh dates if midnight crosses in Asia/Riyadh while page stays open
state._lastCairoDayCheck = getZonedTodayInfo(DEFAULT_SALON_TIMEZONE).isoDate;
setInterval(() => {
  const curCairoDay = getCairoTodayInfo().isoDate;
  if (curCairoDay !== state._lastCairoDayCheck) {
    state._lastCairoDayCheck = curCairoDay;
    state.selectedAdvanceIsoDate = '';
    state.selectedAdvanceDate = '';
    state.advanceDateWindowStart = 0;
    if (state.bookingMode === 'advance' && state.mobileScreenName === 'detail') {
      loadSalonAvailableSlots(state.selectedSalonId || 'taj_al_aroos');
    } else {
      renderMobile();
    }
  }
}, 60000);

// Partner Join Modal & WhatsApp Flow (Scene 3 & Validation)
function openPartnerJoinModal() {
  const selCity = document.getElementById('join_salon_city');
  if (selCity) {
    const activeCities = state.cities.filter(c => c.status === 'active');
    selCity.innerHTML = activeCities.map(c => `<option value="${c.name}">${c.name} (${c.label})</option>`).join('');
  }
  openModal('modalPartnerJoin');
}

async function submitPartnerJoinForm(e) {
  e.preventDefault();
  const name = document.getElementById('join_salon_name').value.trim();
  const city = document.getElementById('join_salon_city').value;
  const district = document.getElementById('join_salon_district').value.trim();
  const phone = document.getElementById('join_salon_phone').value.trim();
  const plan = document.getElementById('join_salon_plan').value;

  let ok = true;
  document.getElementById('err_join_name').style.display = name.length < 3 ? (ok = false, 'block') : 'none';
  document.getElementById('err_join_phone').style.display = !/^05\d{8}$/.test(phone) ? (ok = false, 'block') : 'none';
  if (!ok) return;

  try {
    await apiRequest('/api/partner-requests', 'POST', { name, city, district: district || 'حي الخزامى', phone, plan });
    closeModal('modalPartnerJoin');

    const waText = `السلام عليكم ورحمة الله، أود تسجيل مشغلي "${name}" في منصة سيح ون (SAYH Ⅰ) بمدينة ${city} (${district || 'المركز'}) على باقة ${plan} مع عرض المؤسسين 3 أشهر مجاناً. رقم التواصل: ${phone}`;
    document.getElementById('whatsappSimMsg').innerText = waText;
    openModal('modalWhatsappSim');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Booking Edit / Cancel V164 Actions (Real Customer Booking Modification System)
function openBookingQueueDetails(bookingId) {
  state.selectedQueueBookingId = bookingId;
  const fresh = (state.myBookingsList || []).find(x => String(x.id) === String(bookingId) || String(x.code) === String(bookingId));
  if (fresh) state.activeBooking = fresh;
  if (typeof navMobile === 'function') navMobile('queue');
}

function openEditBookingModal(bookingId) {
  const b = (state.myBookingsList || []).find(x => String(x.id) === String(bookingId) || String(x.code) === String(bookingId))
    || state.activeBooking;
  if (!b) {
    showToast('تعذر العثور على بيانات الحجز', 'warning');
    return;
  }
  if (['cancelled', 'rejected', 'completed'].includes(b.status)) {
    showToast('لا يمكن تعديل حجز ملغى أو مرفوض أو مكتمل', 'warning');
    return;
  }

  const salonId = b.salonId || 'taj_al_aroos';
  const rawServices = (Array.isArray(b.services) && b.services.length)
    ? b.services
    : [{ id: b.serviceId || '', name: b.serviceName || 'خدمة', price: Number(b.totalPrice || 0), duration: Number(b.durationMinutes || 30) }];
  const origServices = rawServices.map(s => {
    const matched = (state.services || []).find(sv =>
      (!sv.salonId || sv.salonId === salonId) &&
      sv.status !== 'deleted' &&
      ((s.id && String(sv.id) === String(s.id)) || (!s.id && sv.name === s.name))
    );
    return {
      ...s,
      id: s.id || (matched ? matched.id : ''),
      price: s.price !== undefined ? Number(s.price) : (matched ? Number(matched.price) : 0),
      duration: s.duration !== undefined ? Number(s.duration) : (matched ? Number(matched.duration) || 30 : 30)
    };
  });

  state.editBookingDraft = {
    bookingId: b.id,
    bookingCode: b.code || b.id,
    salonId,
    kind: b.kind || 'turn',
    bookingStatus: b.status,
    originalServices: origServices.map(s => ({ ...s })),
    services: origServices.map(s => ({ ...s })),
    originalEmployee: b.employeeName || 'أي موظفة متاحة',
    employeeName: b.employeeName || 'أي موظفة متاحة',
    originalIsoDate: b.appointmentIsoDate || b.isoDate || '',
    originalTime: b.appointmentTime || b.time || '',
    isoDate: b.appointmentIsoDate || b.isoDate || '',
    dateLabel: b.appointmentDateLabel || b.date || '',
    time: b.appointmentTime || b.time || '',
    previousTotal: Number(b.totalAmount ?? b.totalPrice ?? 0),
    paidAmount: Number(b.amountPaid || 0),
    discountAmount: Number(b.discountAmount || 0),
    paymentPolicySnapshot: b.paymentPolicySnapshot || null,
    showAddServiceForm: false,
    showRescheduleForm: false,
    dates: [],
    slotsLoading: false,
    errorMsg: '',
    submitting: false,
    idempotencyKey: `amd_${b.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  };

  openModal('modalEditBooking');
  renderEditBookingModalBody();
  const isAdv = b.kind === 'advance' || !!(b.appointmentTime && b.appointmentTime !== 'دور مباشر' && b.time !== 'دور مباشر');
  if (isAdv) {
    loadEditBookingSlots();
  }
}

async function loadEditBookingSlots() {
  const d = state.editBookingDraft;
  if (!d) return;
  d.slotsLoading = true;
  renderEditBookingModalBody();
  try {
    const qs = new URLSearchParams({
      serviceIds: d.services.map(s => s.id).filter(Boolean).join(','),
      employeeName: d.employeeName || '',
      excludeBookingId: d.bookingId
    });
    const res = await fetch(`/api/salons/${encodeURIComponent(d.salonId)}/available-slots?${qs.toString()}`);
    const data = await res.json();
    if (data.isClosed) {
      d.errorMsg = 'المشغل مغلق حاليًا ولا يمكن تعديل المواعيد.';
      d.dates = [];
    } else {
      d.dates = data.dates || [];
      if (!d.isoDate || !d.dates.some(x => x.isoDate === d.isoDate && !x.isClosedDay && !x.isEmpOff && x.availableCount > 0)) {
        const firstOpen = d.dates.find(x => !x.isClosedDay && !x.isEmpOff && x.availableCount > 0);
        if (firstOpen) {
          d.isoDate = firstOpen.isoDate;
          d.dateLabel = firstOpen.label;
          const firstSlot = (firstOpen.slots || []).find(sl => sl.available);
          if (firstSlot) d.time = firstSlot.full;
        }
      }
    }
  } catch (e) {
    d.errorMsg = 'تعذر جلب المواعيد المتاحة حاليًا.';
  } finally {
    d.slotsLoading = false;
    renderEditBookingModalBody();
  }
}

function editBookingRemoveService(idx) {
  const d = state.editBookingDraft;
  if (!d) return;
  if (d.bookingStatus === 'in_service') {
    showToast('لا يمكن حذف خدمة بعد بدء تنفيذها ⚠️', 'warning');
    return;
  }
  if (d.services.length <= 1) {
    showToast('يجب الإبقاء على خدمة واحدة على الأقل في الحجز ⚠️', 'warning');
    return;
  }
  const target = d.services[idx];
  if (!target) return;
  if (!window.confirm(`هل أنتِ متأكدة من حذف خدمة "${target.name}" (${target.price} ريال) من الحجز؟`)) return;
  d.services.splice(idx, 1);
  d.errorMsg = '';
  renderEditBookingModalBody();
  if (d.showRescheduleForm || d.kind === 'advance') loadEditBookingSlots();
}

function editBookingAddService(srvId) {
  const d = state.editBookingDraft;
  if (!d) return;
  const srv = (state.services || []).find(s => String(s.id) === String(srvId) && (!s.salonId || s.salonId === d.salonId));
  if (!srv || srv.isActive === false || srv.available === false || srv.status === 'deleted') {
    showToast('هذه الخدمة غير متاحة حاليًا', 'warning');
    return;
  }
  if (d.services.some(s => String(s.id) === String(srv.id))) {
    showToast('هذه الخدمة مضافة بالفعل في الحجز', 'info');
    return;
  }
  d.services.push({
    id: srv.id,
    name: srv.name,
    price: Number(srv.price) || 0,
    duration: Number(srv.duration) || 30,
    image: srv.image
  });
  d.showAddServiceForm = false;
  d.errorMsg = '';
  renderEditBookingModalBody();
  if (d.showRescheduleForm || d.kind === 'advance') loadEditBookingSlots();
}

function renderEditBookingModalBody() {
  const el = document.getElementById('editBookingDynamicBody');
  const d = state.editBookingDraft;
  if (!el || !d) return;

  const activeSalonSvcs = (state.services || []).filter(sv =>
    (!sv.salonId || sv.salonId === d.salonId) &&
    sv.isActive !== false &&
    sv.available !== false &&
    sv.status !== 'deleted'
  );
  const selectedSvcIdSet = new Set(d.services.map(cur => String(cur.id || '')));
  const availableToAdd = activeSalonSvcs.filter(sv => !selectedSvcIdSet.has(String(sv.id)));
  const salonEmpsAll = (state.employees || []).filter(em =>
    (!em.salonId || em.salonId === d.salonId) &&
    em.status !== 'deleted' &&
    em.status !== 'inactive' &&
    em.isActive !== false &&
    em.available !== false
  );
  const activeEmps = salonEmpsAll.filter(em => {
    if (!Array.isArray(em.serviceIds) || em.serviceIds.length === 0) return true;
    const empSvcSet = new Set(em.serviceIds.map(String));
    return d.services.some(s => empSvcSet.has(String(s.id)));
  });
  if (d.employeeName && d.employeeName !== 'أي موظفة متاحة' && d.employeeName !== 'بدون تفضيل' && !activeEmps.some(e => e.name === d.employeeName)) {
    d.employeeName = 'أي موظفة متاحة';
  }

  const oldEmpFee = Number((activeEmps.find(e => e.name === d.originalEmployee) || {}).fee || 0);
  const newEmpFee = Number((activeEmps.find(e => e.name === d.employeeName) || {}).fee || 0);
  const empFeeDiff = newEmpFee - oldEmpFee;

  const oldIds = new Set(d.originalServices.map(s => String(s.id || s.name)));
  const newIds = new Set(d.services.map(s => String(s.id || s.name)));
  const addedCost = d.services.filter(s => !oldIds.has(String(s.id || s.name))).reduce((acc, x) => acc + (Number(x.price) || 0), 0);
  const removedVal = d.originalServices.filter(s => !newIds.has(String(s.id || s.name))).reduce((acc, x) => acc + (Number(x.price) || 0), 0);
  const servicesSum = d.services.reduce((acc, x) => acc + (Number(x.price) || 0), 0);
  const newTotal = Math.max(0, servicesSum + newEmpFee - d.discountAmount);
  const priceDiff = newTotal - d.previousTotal;
  const remainingAfter = Math.max(0, newTotal - d.paidAmount);

  const dayObj = (d.dates || []).find(x => x.isoDate === d.isoDate);
  const availSlots = dayObj ? (dayObj.slots || []).filter(sl => sl.available) : [];

  el.innerHTML = `
    ${d.errorMsg ? `<div style="background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;border-radius:12px;padding:8px 10px;font-size:11px;font-weight:800;margin-bottom:8px;">${d.errorMsg}</div>` : ''}

    <!-- 1. الخدمات الحالية -->
    <div style="background:#FFF8FA;border:1px solid #F9D5DF;border-radius:14px;padding:9px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:12px;color:#4B071D;">1. الخدمات الحالية (${d.services.length})</strong>
        <button type="button" onclick="state.editBookingDraft.showAddServiceForm=!state.editBookingDraft.showAddServiceForm;renderEditBookingModalBody();"
          style="border:none;background:#FFF0EA;color:#C94B00;font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:8px;cursor:pointer;">
          + إضافة خدمة
        </button>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;">
        ${d.services.map((sv, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;background:white;border:1px solid #F6DDE4;border-radius:10px;padding:5px 8px;font-size:11px;">
            <div>
              <strong style="color:#2D0C1E;">${sv.name}</strong>
              <span style="color:#FF5500;font-weight:800;"> • ${sv.price} ر</span>
              <span style="color:#8A526E;"> (${sv.duration || 30} د)</span>
            </div>
            <button type="button" onclick="editBookingRemoveService(${idx})" ${d.bookingStatus === 'in_service' || d.services.length <= 1 ? 'disabled' : ''}
              style="border:none;background:#FEE2E2;color:#B91C1C;border-radius:7px;padding:2px 7px;font-size:10px;font-weight:800;cursor:${d.bookingStatus === 'in_service' || d.services.length <= 1 ? 'not-allowed' : 'pointer'};opacity:${d.bookingStatus === 'in_service' || d.services.length <= 1 ? '0.45' : '1'};">
              حذف
            </button>
          </div>
        `).join('')}
      </div>

      ${d.showAddServiceForm ? `
        <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #F4C4D2;">
          <div style="font-size:11px;font-weight:800;color:#4B071D;margin-bottom:5px;">اختاري خدمة لإضافتها:</div>
          ${availableToAdd.length === 0 ? `<div style="font-size:10.5px;color:#8A526E;">كل الخدمات النشطة مضافة بالفعل.</div>` : `
            <div style="display:flex;flex-direction:column;gap:4px;max-height:110px;overflow-y:auto;">
              ${availableToAdd.map(sv => `
                <button type="button" onclick="editBookingAddService('${sv.id}')"
                  style="display:flex;justify-content:space-between;align-items:center;background:#FFFBF9;border:1px solid #FED7AA;border-radius:10px;padding:5px 8px;cursor:pointer;text-align:right;font-family:inherit;">
                  <span style="font-size:11px;font-weight:800;color:#2D0C1E;">${sv.name} <span style="color:#8A526E;">(${sv.duration || 30}د)</span></span>
                  <span style="font-size:11px;font-weight:900;color:#15803D;">+ ${sv.price} ر</span>
                </button>
              `).join('')}
            </div>
          `}
        </div>
      ` : ''}
    </div>

    <!-- 2. تغيير الموظفة -->
    <div style="background:#FFF8FA;border:1px solid #F9D5DF;border-radius:14px;padding:9px;margin-bottom:8px;">
      <label style="display:block;font-size:11.5px;font-weight:900;color:#4B071D;margin-bottom:4px;">2. الموظفة</label>
      <select onchange="state.editBookingDraft.employeeName=this.value;renderEditBookingModalBody();if(state.editBookingDraft.kind==='advance'||state.editBookingDraft.showRescheduleForm)loadEditBookingSlots();"
        style="width:100%;padding:7px 9px;border-radius:10px;border:1px solid #F6DDE4;font-family:inherit;font-size:11.5px;background:white;">
        <option value="أي موظفة متاحة" ${d.employeeName==='أي موظفة متاحة'||d.employeeName==='بدون تفضيل'?'selected':''}>أي موظفة متاحة</option>
        ${activeEmps.map(em => `<option value="${em.name}" ${d.employeeName===em.name?'selected':''}>${em.name}${em.fee ? ` (+${em.fee} ر)` : ''}</option>`).join('')}
      </select>
      ${activeEmps.length === 0 ? `<div style="margin-top:4px;font-size:10px;color:#B45309;font-weight:700;">لا توجد موظفة مخصصة للخدمات المختارة حاليًا؛ سيتم اختيار أي موظفة متاحة.</div>` : ''}
    </div>

    <!-- 3. تغيير الموعد -->
    <div style="background:#FFF8FA;border:1px solid #F9D5DF;border-radius:14px;padding:9px;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
        <strong style="font-size:11.5px;color:#4B071D;">3. الموعد</strong>
        <button type="button" onclick="state.editBookingDraft.showRescheduleForm=!state.editBookingDraft.showRescheduleForm;if(state.editBookingDraft.showRescheduleForm)loadEditBookingSlots();else renderEditBookingModalBody();"
          style="border:none;background:#EFF6FF;color:#1D4ED8;font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:8px;cursor:pointer;">
          ${d.showRescheduleForm ? 'إخفاء' : 'تغيير الموعد 📅'}
        </button>
      </div>
      <div style="font-size:11px;color:#63394D;font-weight:700;">المحدد: ${d.dateLabel || d.isoDate || 'دور مباشر'} ${d.time ? `— ${d.time}` : ''}</div>
      ${d.showRescheduleForm ? `
        <div style="margin-top:7px;">
          ${d.slotsLoading ? `<div style="font-size:10.5px;color:#8A526E;">جاري فحص المواعيد المتاحة...</div>` : `
            <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px;margin-bottom:6px;">
              ${(d.dates || []).map(day => {
                const dis = day.isClosedDay || day.isEmpOff || day.availableCount === 0;
                const act = day.isoDate === d.isoDate;
                return `<button type="button" ${dis?'disabled':''} onclick="state.editBookingDraft.isoDate='${day.isoDate}';state.editBookingDraft.dateLabel='${day.label}';state.editBookingDraft.time='';renderEditBookingModalBody();"
                  style="flex-shrink:0;padding:4px 7px;border-radius:8px;border:1px solid ${act?'#FF5500':'#F6DDE4'};background:${act?'#FFF0EA':dis?'#F1F5F9':'white'};font-size:10px;font-weight:800;cursor:${dis?'not-allowed':'pointer'};">
                  ${day.label}
                </button>`;
              }).join('')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;max-height:80px;overflow-y:auto;">
              ${availSlots.length ? availSlots.map(sl => {
                const act = sl.full === d.time;
                return `<button type="button" onclick="state.editBookingDraft.time='${sl.full}';renderEditBookingModalBody();"
                  style="padding:4px 7px;border-radius:8px;border:1px solid ${act?'#FF5500':'#CBD5E1'};background:${act?'#FF5500':'white'};color:${act?'white':'#1E293B'};font-size:10px;font-weight:800;cursor:pointer;">
                  ${sl.full}
                </button>`;
              }).join('') : '<div style="font-size:10.5px;color:#B45309;">لا توجد أوقات متاحة في هذا اليوم</div>'}
            </div>
          `}
        </div>
      ` : ''}
    </div>

    <!-- 4. ملخص التكلفة والتعديلات -->
    <div style="background:#FFFBF9;border:1.5px solid #FED7AA;border-radius:14px;padding:9px;margin-bottom:10px;font-size:11px;">
      <strong style="display:block;color:#9A3412;margin-bottom:5px;">4. ملخص التعديلات والتكلفة</strong>
      <div style="display:flex;justify-content:space-between;"><span>السعر السابق:</span><strong>${d.previousTotal} ر</strong></div>
      ${addedCost > 0 ? `<div style="display:flex;justify-content:space-between;color:#15803D;"><span>الخدمات المضافة:</span><strong>+${addedCost} ر</strong></div>` : ''}
      ${removedVal > 0 ? `<div style="display:flex;justify-content:space-between;color:#B91C1C;"><span>الخدمات المحذوفة:</span><strong>-${removedVal} ر</strong></div>` : ''}
      ${empFeeDiff !== 0 ? `<div style="display:flex;justify-content:space-between;"><span>فرق الموظفة:</span><strong>${empFeeDiff > 0 ? '+' : ''}${empFeeDiff} ر</strong></div>` : ''}
      <div style="display:flex;justify-content:space-between;border-top:1px dashed #FED7AA;margin-top:4px;padding-top:4px;"><span>الإجمالي الجديد:</span><strong style="color:#FF5500;">${newTotal} ر</strong></div>
      <div style="display:flex;justify-content:space-between;"><span>المدفوع سابقًا:</span><strong>${d.paidAmount} ر</strong></div>
      <div style="display:flex;justify-content:space-between;"><span>المتبقي بعد التعديل:</span><strong style="color:#15803D;">${remainingAfter} ر</strong></div>
      ${priceDiff < 0 ? `<div style="margin-top:4px;font-size:10px;color:#8A526E;">ملاحظة: لا يتم تنفيذ استرداد تلقائي عند انخفاض السعر؛ تطبق سياسة المشغل المعتمدة.</div>` : ''}
    </div>

    <!-- 5. تأكيد وإرسال التعديل -->
    <button type="button" class="figma-btn-orange" style="width: 100%;" ${d.submitting ? 'disabled' : ''} onclick="submitEditBookingRequest()">
      <i class="fa-regular fa-paper-plane" style="font-size: 15px; transform: scaleX(-1);"></i>
      <span>${d.submitting ? 'جاري إرسال التعديل...' : 'تأكيد وإرسال التعديل للمشغل'}</span>
    </button>
  `;
}

async function submitEditBookingRequest() {
  const d = state.editBookingDraft;
  if (!d || d.submitting) return;
  d.submitting = true;
  d.errorMsg = '';
  renderEditBookingModalBody();

  try {
    await apiRequest(`/api/bookings/${encodeURIComponent(d.bookingId)}/amend`, 'POST', {
      serviceIds: d.services.map(s => s.id).filter(Boolean),
      employeeName: d.employeeName,
      isoDate: d.isoDate,
      date: d.dateLabel,
      time: d.time,
      idempotencyKey: d.idempotencyKey
    });
    closeModal('modalEditBooking');
    if (typeof loadBackendState === 'function') await loadBackendState();
    renderAllViews();
    openModal('modalEditSent');
    showToast('تم إرسال طلب تعديل الحجز إلى لوحة المشغل بانتظار الموافقة 📝', 'success');
  } catch (err) {
    d.errorMsg = err.message || 'تعذر إرسال طلب التعديل';
    d.submitting = false;
    renderEditBookingModalBody();
  }
}

function openCancelBookingModal(bookingId) {
  state.pendingCancelBookingId = bookingId || (state.activeBooking ? state.activeBooking.id : 'bk_live_18');
  openModal('modalCancelBooking');
}

async function executeBookingCancel() {
  const id = state.pendingCancelBookingId || (state.activeBooking ? state.activeBooking.id : 'bk_live_18');
  closeModal('modalCancelBooking');
  try {
    await apiRequest(`/api/bookings/${encodeURIComponent(id)}/cancel`, 'POST', {});
    if (state.activeBooking) {
      state.activeBooking.status = 'cancelled';
    }
    showToast('تم إلغاء الحجز مباشرة وتحديث الدور بنجاح ✅', 'warning');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function skipCooldownForTesting() {
  try {
    await apiRequest('/api/cooldown/skip', 'POST', {});
    showToast('تم تخطي فترة التجميد المؤقت للاختبار ✅', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Owner Direct Operator Registration Modal
function openOperatorRegisterModal() {
  const select = document.getElementById('op_city');
  if (select) {
    const activeCities = state.cities.filter(c => c.status === 'active');
    select.innerHTML = activeCities.map(c => `<option value="${c.name}">${c.name} (${c.label})</option>`).join('');
  }
  ['err_op_name', 'err_op_district', 'err_op_phone'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  openModal('modalOperatorRegister');
}

function parseGoogleMapsUrl(val) {
  if (!val) return;
  const match = val.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || val.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/) || val.match(/destination=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (match) {
    const latInp = document.getElementById('op_lat');
    const lngInp = document.getElementById('op_lng');
    if (latInp) latInp.value = match[1];
    if (lngInp) lngInp.value = match[2];
    showToast(`تم استخراج إحداثيات الموقع (${match[1]}, ${match[2]}) 📍`, 'success');
  }
}

function detectOperatorLocation() {
  const latInp = document.getElementById('op_lat');
  const lngInp = document.getElementById('op_lng');
  const urlInp = document.getElementById('op_map_url');

  if (!navigator.geolocation) {
    const fallbackLat = '24.1502';
    const fallbackLng = '47.3120';
    if (latInp) latInp.value = fallbackLat;
    if (lngInp) lngInp.value = fallbackLng;
    if (urlInp && !urlInp.value) urlInp.value = `https://www.google.com/maps/search/?api=1&query=${fallbackLat},${fallbackLng}`;
    showToast('تم تعيين إحداثيات المشغل الجغرافية بنجاح 📍', 'info');
    return;
  }

  showToast('جاري تحديد الإحداثيات الجغرافية لموقعك... ⏳', 'info');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(6);
      const lng = pos.coords.longitude.toFixed(6);
      if (latInp) latInp.value = lat;
      if (lngInp) lngInp.value = lng;
      if (urlInp && !urlInp.value) urlInp.value = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      showToast(`تم تحديد موقعك بدقة: (${lat}, ${lng}) 📍`, 'success');
    },
    () => {
      const fallbackLat = '24.1502';
      const fallbackLng = '47.3120';
      if (latInp) latInp.value = fallbackLat;
      if (lngInp) lngInp.value = fallbackLng;
      if (urlInp && !urlInp.value) urlInp.value = `https://www.google.com/maps/search/?api=1&query=${fallbackLat},${fallbackLng}`;
      showToast('تم تعيين إحداثيات المشغل الجغرافية بنجاح 📍', 'info');
    },
    { timeout: 6000 }
  );
}

async function handleOperatorSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('op_name').value.trim();
  const city = document.getElementById('op_city').value;
  const district = document.getElementById('op_district').value.trim();
  const phone = document.getElementById('op_phone').value.trim();
  const plan = document.getElementById('op_plan').value;
  const mapUrl = document.getElementById('op_map_url')?.value.trim() || '';
  const latVal = document.getElementById('op_lat')?.value;
  const lngVal = document.getElementById('op_lng')?.value;
  const lat = (latVal && !isNaN(latVal)) ? Number(latVal) : null;
  const lng = (lngVal && !isNaN(lngVal)) ? Number(lngVal) : null;

  let valid = true;
  document.getElementById('err_op_name').style.display = name.length < 3 ? (valid = false, 'block') : 'none';
  document.getElementById('err_op_district').style.display = district.length < 2 ? (valid = false, 'block') : 'none';
  document.getElementById('err_op_phone').style.display = !/^05\d{8}$/.test(phone) ? (valid = false, 'block') : 'none';
  if (!valid) return;

  const btn = document.getElementById('btn_op_save');
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ والتحقق...';

  try {
    await apiRequest('/api/owner/salons', 'POST', { name, city, district, phone, plan, mapUrl, lat, lng });
    closeModal('modalOperatorRegister');
    document.getElementById('operatorRegisterForm').reset();
    showToast(`تم تسجيل مشغل "${name}" واعتماده بنجاح في ${city}! 👑🌸`, 'success');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    if (err.data && err.data.code === 'portfolio_limit_reached' && typeof openPortfolioLimitUpgradeDialog === 'function') {
      closeModal('modalAddPortfolio');
      cancelPortfolioMedia();
      openPortfolioLimitUpgradeDialog(state.activeOperatorSalonId, err.data);
      return;
    }
    showToast(err.message, 'danger');
  } finally {
    btn.disabled = false;
    btn.innerHTML = orig;
  }
}

// --- Portfolio Gallery & Moderation Helpers ---

function getYouTubeEmbedUrl(url) {
  if (!url) return '';
  try {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=1`;
    }
  } catch (e) {}
  return url;
}

// --- Portfolio Multi-Modal Upload & Moderation System ---

state.pfCurrentType = 'image'; // 'image' | 'video'
state.pfCurrentSource = 'upload'; // 'upload' | 'url'
state.pfStagedFile = null;
state.pfUrlValue = '';

function openAddPortfolioModal() {
  const form = document.getElementById('formAddPortfolio');
  if (form) form.reset();
  cancelPortfolioMedia();
  setPortfolioType('image');
  setPortfolioSource('upload');
  openModal('modalAddPortfolio');
}

function setPortfolioType(type) {
  state.pfCurrentType = type === 'video' ? 'video' : 'image';

  // Toggle active button styling
  const btnImg = document.getElementById('pf_btn_type_image');
  const btnVid = document.getElementById('pf_btn_type_video');
  if (btnImg && btnVid) {
    if (state.pfCurrentType === 'image') {
      btnImg.className = 'btn-glow';
      btnVid.className = 'btn-glow-outline';
    } else {
      btnImg.className = 'btn-glow-outline';
      btnVid.className = 'btn-glow';
    }
  }

  // Update source labels & file input accepts
  const fileInput = document.getElementById('pf_file_input');
  const dropzoneIcon = document.getElementById('pf_dropzone_icon');
  const dropzoneTitle = document.getElementById('pf_dropzone_title');
  const dropzoneHint = document.getElementById('pf_dropzone_hint');
  const labelUpload = document.getElementById('pf_label_source_upload');
  const labelUrl = document.getElementById('pf_label_source_url');
  const urlLabel = document.getElementById('pf_url_label');
  const urlHint = document.getElementById('pf_url_hint');
  const urlInput = document.getElementById('pf_url_input');

  if (state.pfCurrentType === 'video') {
    if (fileInput) fileInput.setAttribute('accept', 'video/mp4,video/webm,video/quicktime,video/ogg');
    if (dropzoneIcon) dropzoneIcon.className = 'fa-solid fa-video';
    if (dropzoneTitle) dropzoneTitle.innerText = 'اضغط لاختيار فيديو من جهازك أو اسحبه هنا';
    if (dropzoneHint) dropzoneHint.innerText = 'يدعم MP4, WEBM, MOV (حجم أقصى 40MB) — متوافق مع الموبايل والكمبيوتر';
    if (labelUpload) labelUpload.innerText = 'رفع فيديو من الجهاز';
    if (labelUrl) labelUrl.innerText = 'رابط يوتيوب أو فيديو';
    if (urlLabel) urlLabel.innerText = 'رابط الفيديو (YouTube أو مباشر) *';
    if (urlHint) urlHint.innerText = 'يدعم روابط يوتيوب ومواقع الفيديو';
    if (urlInput) urlInput.placeholder = 'https://www.youtube.com/watch?v=... أو رابط فيديو';
  } else {
    if (fileInput) fileInput.setAttribute('accept', 'image/jpeg,image/png,image/webp,image/gif');
    if (dropzoneIcon) dropzoneIcon.className = 'fa-solid fa-cloud-arrow-up';
    if (dropzoneTitle) dropzoneTitle.innerText = 'اضغط لاختيار صورة من جهازك أو اسحبها هنا';
    if (dropzoneHint) dropzoneHint.innerText = 'يدعم JPG, PNG, WEBP, GIF (حجم أقصى 40MB) — متوافق مع الموبايل والكمبيوتر';
    if (labelUpload) labelUpload.innerText = 'رفع صورة من الجهاز';
    if (labelUrl) labelUrl.innerText = 'إدخال رابط مباشر';
    if (urlLabel) urlLabel.innerText = 'رابط الصورة المباشر *';
    if (urlHint) urlHint.innerText = 'رابط صورة خارجي مباشر';
    if (urlInput) urlInput.placeholder = 'https://... أدخل رابط الصورة هنا';
  }

  // If there's an active staged file that mismatches type, clear it
  if (state.pfStagedFile && state.pfStagedFile.type !== state.pfCurrentType) {
    cancelPortfolioMedia();
  }
}

function setPortfolioSource(source) {
  state.pfCurrentSource = source === 'url' ? 'url' : 'upload';

  const btnUpload = document.getElementById('pf_btn_source_upload');
  const btnUrl = document.getElementById('pf_btn_source_url');
  const secUpload = document.getElementById('pf_section_upload');
  const secUrl = document.getElementById('pf_section_url');

  if (btnUpload && btnUrl) {
    if (state.pfCurrentSource === 'upload') {
      btnUpload.className = 'btn-glow';
      btnUrl.className = 'btn-glow-outline';
      if (secUpload) secUpload.style.display = 'block';
      if (secUrl) secUrl.style.display = 'none';
    } else {
      btnUpload.className = 'btn-glow-outline';
      btnUrl.className = 'btn-glow';
      if (secUpload) secUpload.style.display = 'none';
      if (secUrl) secUrl.style.display = 'block';
    }
  }

  // Refresh preview
  renderPortfolioPreview();
}

function handlePortfolioDragOver(e) {
  if (e) e.preventDefault();
  const dz = document.getElementById('pf_dropzone');
  if (dz) {
    dz.style.borderColor = 'var(--primary)';
    dz.style.background = '#FFF0F5';
    dz.style.transform = 'scale(1.01)';
  }
}

function handlePortfolioDragLeave(e) {
  if (e) e.preventDefault();
  const dz = document.getElementById('pf_dropzone');
  if (dz) {
    dz.style.borderColor = '#F1A7BC';
    dz.style.background = '#FFF9FA';
    dz.style.transform = 'scale(1)';
  }
}

function handlePortfolioDrop(e) {
  if (e) e.preventDefault();
  handlePortfolioDragLeave(e);
  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    handlePortfolioFileChange(e.dataTransfer.files);
  }
}

function handlePortfolioFileChange(files) {
  if (!files || files.length === 0) return;
  const file = files[0];

  // Validation
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  const allowedImageExts = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
  const allowedVideoExts = ['.mp4', '.webm', '.mov', '.ogg'];

  const isVideoExt = allowedVideoExts.includes(ext) || file.type.startsWith('video/');
  const isImageExt = allowedImageExts.includes(ext) || file.type.startsWith('image/');

  if (!isImageExt && !isVideoExt) {
    showToast('صيغة الملف غير مدعومة! يرجى اختيار صورة أو فيديو صالح ⚠️', 'warning');
    return;
  }

  // Max 45MB
  if (file.size > 45 * 1024 * 1024) {
    showToast(`حجم الملف كبير (${(file.size / (1024 * 1024)).toFixed(1)}MB). الحد الأقصى المسموح به هو 40MB ⚠️`, 'warning');
    return;
  }

  // Automatically adapt type if user dropped a video while image was active
  if (isVideoExt && state.pfCurrentType !== 'video') {
    setPortfolioType('video');
  } else if (isImageExt && !isVideoExt && state.pfCurrentType !== 'image') {
    setPortfolioType('image');
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    const formattedSize = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.round(file.size / 1024)} KB`;

    state.pfStagedFile = {
      fileData: dataUrl,
      fileName: file.name,
      fileType: file.type || (isVideoExt ? 'video/mp4' : 'image/jpeg'),
      size: file.size,
      sizeFormatted: formattedSize,
      type: isVideoExt ? 'video' : 'image'
    };

    renderPortfolioPreview();
  };
  reader.readAsDataURL(file);
}

function cancelPortfolioMedia() {
  state.pfStagedFile = null;
  state.pfUrlValue = '';
  const fileInput = document.getElementById('pf_file_input');
  if (fileInput) fileInput.value = '';
  const urlInput = document.getElementById('pf_url_input');
  if (urlInput) urlInput.value = '';
  renderPortfolioPreview();
}

function handlePortfolioUrlInput(val) {
  state.pfUrlValue = (val || '').trim();
  renderPortfolioPreview();
}

function renderPortfolioPreview() {
  const box = document.getElementById('pf_preview_box');
  const mediaContainer = document.getElementById('pf_preview_media');
  const nameEl = document.getElementById('pf_preview_filename');
  const sizeEl = document.getElementById('pf_preview_filesize');

  if (!box || !mediaContainer) return;

  if (state.pfCurrentSource === 'upload' && state.pfStagedFile) {
    box.style.display = 'block';
    if (nameEl) nameEl.innerText = state.pfStagedFile.fileName;
    if (sizeEl) sizeEl.innerText = state.pfStagedFile.sizeFormatted;

    if (state.pfStagedFile.type === 'video') {
      mediaContainer.innerHTML = `
        <video controls style="max-width: 100%; max-height: 190px; border-radius: 8px; display: block;" src="${state.pfStagedFile.fileData}">
          متصفحك لا يدعم تشغيل الفيديو
        </video>
      `;
    } else {
      mediaContainer.innerHTML = `
        <img src="${state.pfStagedFile.fileData}" style="max-width: 100%; max-height: 190px; object-fit: contain; border-radius: 8px; display: block;">
      `;
    }
  } else if (state.pfCurrentSource === 'url' && state.pfUrlValue) {
    const val = state.pfUrlValue;
    const isYt = val.includes('youtu.be') || val.includes('youtube.com');
    box.style.display = 'block';
    if (nameEl) nameEl.innerText = isYt ? 'فيديو YouTube' : val;
    if (sizeEl) sizeEl.innerText = 'رابط خارجي';

    if (state.pfCurrentType === 'video') {
      if (isYt) {
        const embed = getYouTubeEmbedUrl(val);
        mediaContainer.innerHTML = `
          <div style="position: relative; width: 100%; height: 180px;">
            <iframe src="${embed}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width: 100%; height: 100%; border: none; border-radius: 8px;"></iframe>
          </div>
        `;
      } else {
        mediaContainer.innerHTML = `
          <video controls style="max-width: 100%; max-height: 180px; border-radius: 8px; display: block;" src="${val}">
            متصفحك لا يدعم تشغيل الفيديو
          </video>
        `;
      }
    } else {
      mediaContainer.innerHTML = `
        <img src="${val}" onerror="this.src='assets/extracted/salon_gallery_main.jpg'" style="max-width: 100%; max-height: 180px; object-fit: contain; border-radius: 8px; display: block;">
      `;
    }
  } else {
    box.style.display = 'none';
    mediaContainer.innerHTML = '';
  }
}

function setPortfolioPreset(url, type, title) {
  setPortfolioType(type);
  setPortfolioSource('url');
  const titleInput = document.getElementById('pf_title');
  const urlInput = document.getElementById('pf_url_input');
  if (titleInput) titleInput.value = title;
  if (urlInput) urlInput.value = url;
  state.pfUrlValue = url;
  renderPortfolioPreview();
}

async function submitAddPortfolio(e) {
  if (e && e.preventDefault) e.preventDefault();
  const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
  const salon = (state.salons || []).find(s => s.id === salonId) || { name: 'تاج العروس' };
  const title = document.getElementById('pf_title')?.value.trim();

  if (!title) {
    showToast('يرجى كتابة عنوان أو وصف مناسب للعمل ⚠️', 'warning');
    return;
  }

  const submitBtn = document.getElementById('pf_submit_btn');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

  try {
    let finalUrl = '';
    let fileName = '';
    let fileSize = '';
    let sourceType = state.pfCurrentSource;

    if (state.pfCurrentSource === 'upload') {
      if (!state.pfStagedFile) {
        showToast('يرجى اختيار صورة أو فيديو من جهازك أولاً ⚠️', 'warning');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري رفع وتخزين الملف...';
      }

      // 1. Upload to storage API
      const uploadRes = await apiRequest('/api/upload', 'POST', {
        fileData: state.pfStagedFile.fileData,
        fileName: state.pfStagedFile.fileName,
        fileType: state.pfStagedFile.fileType,
        salonId,
        purpose: state.pfCurrentType === 'image' ? 'portfolio' : 'portfolio_video'
      });

      if (!uploadRes.ok) throw new Error(uploadRes.error || 'فشل رفع الملف');
      finalUrl = uploadRes.url;
      fileName = uploadRes.fileName;
      fileSize = uploadRes.fileSize;
    } else {
      // URL source
      const urlVal = document.getElementById('pf_url_input')?.value.trim() || state.pfUrlValue;
      if (!urlVal) {
        showToast('يرجى إدخال رابط الصورة أو الفيديو ⚠️', 'warning');
        return;
      }
      finalUrl = urlVal;
      fileName = state.pfCurrentType === 'video' ? 'فيديو خارجي' : 'صورة خارجية';
      fileSize = 'رابط خارجي';
    }

    if (submitBtn) {
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> إرسال للمراجعة...';
    }

    // 2. Submit to portfolio database (strictly enters pending status)
    const res = await apiRequest('/api/portfolio', 'POST', {
      salonId,
      salonName: salon.name,
      type: state.pfCurrentType,
      title,
      url: finalUrl,
      sourceType,
      fileName,
      fileSize
    });

    if (res.state) applyServerState(res.state);
    closeModal('modalAddPortfolio');
    cancelPortfolioMedia();
    showToast(`تم إرسال العمل "${title}" وهو الآن قيد مراجعة الإدارة (Pending Review) ⏳📸`, 'info');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    if (err.data && err.data.code === 'portfolio_limit_reached' && typeof openPortfolioLimitUpgradeDialog === 'function') {
      closeModal('modalAddPortfolio');
      cancelPortfolioMedia();
      openPortfolioLimitUpgradeDialog(state.activeOperatorSalonId, err.data);
      return;
    }
    showToast(err.message, 'danger');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

async function deletePortfolioItem(id) {
  if (!confirm('هل أنتِ متأكدة من حذف هذا العمل من المعرض؟')) return;
  try {
    const res = await apiRequest(`/api/portfolio/${encodeURIComponent(id)}`, 'DELETE', { salonId: state.activeOperatorSalonId });
    if (res.state) applyServerState(res.state);
    showToast('تم حذف العمل من المعرض بنجاح 🗑️', 'info');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openRejectPortfolioModal(id) {
  state.pendingRejectPortfolioId = id;
  const area = document.getElementById('pf_reject_reason');
  if (area) area.value = '';
  openModal('modalRejectPortfolio');
}

function setRejectReason(reason) {
  const area = document.getElementById('pf_reject_reason');
  if (area) area.value = reason;
}

async function submitRejectPortfolio(e) {
  if (e && e.preventDefault) e.preventDefault();
  const id = state.pendingRejectPortfolioId;
  if (!id) return;
  const reason = document.getElementById('pf_reject_reason')?.value.trim() || 'المحتوى لا يتوافق مع معايير المنصة';
  await moderatePortfolioItem(id, 'reject', reason);
}

async function moderatePortfolioItem(id, action, rejectionReason = '') {
  try {
    const res = await apiRequest(`/api/portfolio/${encodeURIComponent(id)}/moderate`, 'POST', {
      action,
      rejectionReason
    });
    if (res.state) applyServerState(res.state);
    if (action === 'approve') {
      showToast('تمت الموافقة على نشر العمل بنجاح وأصبح متاحاً للعملاء! 🎉✨', 'success');
      playChimeSound('offers');
    } else {
      showToast('تم رفض نشر العمل وتسجيل سبب الرفض ⚠️', 'warning');
      playChimeSound('booking');
    }
    closeModal('modalRejectPortfolio');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openPortfolioLightbox(id) {
  const item = (state.portfolio || []).find(x => x.id === id);
  if (!item) return;
  state.selectedPortfolioLightboxItem = item;

  const titleEl = document.getElementById('lightboxTitle');
  const subEl = document.getElementById('lightboxSubtitle');
  const container = document.getElementById('lightboxMediaContainer');
  const statusBadge = document.getElementById('lightboxStatusBadge');

  if (titleEl) titleEl.innerText = item.title;
  if (subEl) subEl.innerText = `${item.salonName} • ${item.type === 'video' ? 'فيديو' : 'صورة'}${item.fileSize ? ' (' + item.fileSize + ')' : ''}`;

  if (container) {
    if (item.type === 'video') {
      const isYt = item.url.includes('youtu.be') || item.url.includes('youtube.com') || item.videoPlatform === 'youtube';
      if (isYt) {
        const embedUrl = getYouTubeEmbedUrl(item.url);
        container.innerHTML = `
          <div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0;">
            <iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; border-radius: 12px;"></iframe>
          </div>
        `;
      } else {
        // Direct uploaded video file (.mp4, .webm, etc.)
        container.innerHTML = `
          <video controls autoplay style="max-width: 100%; max-height: 480px; border-radius: 12px; display: block; margin: 0 auto; background: #000;" src="${item.url}">
            متصفحك لا يدعم تشغيل هذا الفيديو
          </video>
        `;
      }
    } else {
      container.innerHTML = `
        <img src="${item.url}" alt="${item.title}" onerror="this.src='assets/extracted/salon_gallery_main.jpg'" style="max-width: 100%; max-height: 480px; object-fit: contain; border-radius: 12px; display: block; margin: 0 auto;">
      `;
    }
  }

  if (statusBadge) {
    if (item.status === 'approved') {
      statusBadge.innerHTML = '<span class="badge-portfolio-approved"><i class="fa-solid fa-circle-check"></i> معتمد ومنشور للعملاء</span>';
    } else if (item.status === 'rejected') {
      statusBadge.innerHTML = `<span class="badge-portfolio-rejected"><i class="fa-solid fa-circle-xmark"></i> مرفوض: ${item.rejectionReason || 'غير مطابق'}</span>`;
    } else {
      statusBadge.innerHTML = '<span class="badge-portfolio-pending"><i class="fa-solid fa-hourglass-half"></i> قيد المراجعة (Pending)</span>';
    }
  }

  openModal('modalPortfolioLightbox');
}

// --- Multi-Workshop Switcher & Testing Mode Helpers ---

function renderSalonSwitcherCards() {
  const container = document.getElementById('salonSwitcherList');
  if (!container) return;
  const currentId = state.activeOperatorSalonId || 'taj_al_aroos';

  container.innerHTML = (state.salons || []).map(s => {
    const isCurrent = s.id === currentId;
    const portfolioCount = (state.portfolio || []).filter(p => p.salonId === s.id).length;
    const bookingsCount = (state.receptionBookings || []).filter(b => (b.salonId || 'taj_al_aroos') === s.id).length;
    const planBadgeClass = s.plan === 'pro' ? 'badge-plan-pro' : (s.plan === 'vip' ? 'badge-plan-vip' : 'badge-plan-plus');

    return `
      <div style="background: ${isCurrent ? '#FFF5F7' : '#FFFFFF'}; border: ${isCurrent ? '2px solid #E11D48' : '1px solid #F1D2DB'}; border-radius: 16px; padding: 12px 14px; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; gap: 12px; box-shadow: ${isCurrent ? '0 4px 14px rgba(225,29,72,0.12)' : '0 2px 8px rgba(0,0,0,0.03)'}; transition: all 0.2s ease;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="position: relative; width: 56px; height: 56px; border-radius: 14px; overflow: hidden; flex-shrink: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <img src="${s.image}" style="width: 100%; height: 100%; object-fit: cover;">
            <div style="position: absolute; bottom: 0; right: 0; background: rgba(0,0,0,0.65); color: white; font-size: 11px; padding: 1px 4px; border-radius: 4px 0 0 0;">
              ${s.badge || '🏬'}
            </div>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <strong style="font-size: 14.5px; color: #2D0C1E;">${s.name}</strong>
              <span class="${planBadgeClass}" style="font-size: 10px;">${(s.plan || 'vip').toUpperCase()}</span>
              ${isCurrent ? '<span style="background: #E11D48; color: white; font-size: 10px; font-weight: 800; padding: 1px 7px; border-radius: 8px;">النشط حالياً</span>' : ''}
            </div>
            <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 3px; display: flex; align-items: center; gap: 8px;">
              <span><i class="fa-solid fa-location-dot" style="color: var(--primary); font-size: 10px;"></i> ${s.city} • ${s.district || ''}</span>
              ${s.phone ? `<span dir="ltr" style="font-size: 11px;"><i class="fa-solid fa-phone" style="font-size: 9px; color: #9D174D;"></i> ${s.phone}</span>` : ''}
            </div>
            <div style="font-size: 11px; color: #8A526E; margin-top: 3px; display: flex; gap: 10px;">
              <span>معرض الأعمال: <strong>${portfolioCount}</strong></span>
              <span>الحجوزات والأدوار: <strong>${bookingsCount}</strong></span>
            </div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px;">
          ${isCurrent ? `
            <button type="button" class="btn-glow" style="padding: 6px 14px; font-size: 11.5px; border-radius: 10px; cursor: default; background: #E11D48; border-color: #BE123C;" disabled>
              ✔ اللوحة الحالية
            </button>
          ` : `
            <button type="button" class="btn-glow" style="padding: 6px 14px; font-size: 11.5px; border-radius: 10px; cursor: pointer;" onclick="switchOperatorSalon('${s.id}')">
              دخول للوحة ➔
            </button>
          `}
        </div>
      </div>
    `;
  }).join('');
}

function openSalonSwitcherModal() {
  const currentSalon = (state.salons || []).find(s => s.id === (state.activeOperatorSalonId || 'taj_al_aroos')) || state.salons[0];

  if (!state.isTestingMode) {
    showToast(`لوحة التحكم مقفلة لـ "${currentSalon ? currentSalon.name : 'المشغل'}" فقط (تم تفعيل حماية وضع الإنتاج Production 🔒)`, 'info');
    return;
  }

  renderSalonSwitcherCards();
  const modeStatusText = document.getElementById('switcherModeStatusText');
  if (modeStatusText) {
    modeStatusText.innerHTML = state.isTestingMode ? '🟢 وضع الاختبار والتطوير مفعّل (متاح لجميع المشاغل)' : '🔒 وضع الإنتاج مفعّل (مقفل للمشغل فقط)';
  }
  openModal('modalSalonSwitcher');
}

async function switchOperatorSalon(salonId) {
  try {
    const res = await apiRequest('/api/operator/switch-salon', 'POST', { salonId });
    if (res.state) applyServerState(res.state);
    state.activeOperatorSalonId = salonId;

    // Pick first booking of this salon if available
    const salonBookings = (state.receptionBookings || []).filter(b => (b.salonId || 'taj_al_aroos') === salonId);
    if (salonBookings.length > 0) {
      state.selectedReceptionItem = salonBookings[0].id;
    }

    closeModal('modalSalonSwitcher');
    const targetSalon = (state.salons || []).find(s => s.id === salonId);
    showToast(`تم فتح لوحة تحكم: ${targetSalon ? targetSalon.name : ''} (${targetSalon ? targetSalon.city : ''}) بنجاح! 👑🌸`, 'success');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openSalonDashboardFromAdmin(salonId) {
  switchOperatorSalon(salonId).then(() => {
    setViewMode('reception');
  });
}

async function toggleTestingMode() {
  try {
    const res = await apiRequest('/api/admin/toggle-testing-mode', 'POST', {});
    if (res.state) applyServerState(res.state);
    state.isTestingMode = res.isTestingMode;
    if (state.isTestingMode) {
      showToast('تم تفعيل وضع الاختبار والتطوير 🧪 — يمكنك استعراض لوحات تحكم كافة المشاغل', 'info');
    } else {
      showToast('تم تفعيل وضع الإنتاج (Production) 🔒 — تم إخفاء التبديل وتطبيق قيود الأمان لكل مشغل', 'warning');
    }
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

let realtimeEventSource = null;

function initRealtimeSync() {
  if (typeof EventSource === 'undefined') return;
  if (realtimeEventSource) {
    try { realtimeEventSource.close(); } catch (e) {}
  }

  realtimeEventSource = new EventSource('/api/realtime/stream');
  let sseConnectedOnce = false;

  realtimeEventSource.addEventListener('connected', async (e) => {
    console.log('[RealTime SSE] Connected to server stream');
    if (sseConnectedOnce) {
      try {
        const fresh = await apiRequest('/api/state', 'GET');
        if (fresh && fresh.state) {
          applyServerState(fresh.state);
          renderAllViews();
        }
      } catch (err) {
        console.warn('[RealTime SSE] Re-sync on reconnect failed:', err);
      }
    }
    sseConnectedOnce = true;
  });

  realtimeEventSource.addEventListener('notification_created', (e) => {
    try {
      const parsed = JSON.parse(e.data);
      const n = parsed.payload && parsed.payload.notification;
      if (n) {
        if (!state.notifications) state.notifications = [];
        if (!state.notifications.some(x => x.id === n.id)) {
          state.notifications.unshift(n);
          processNewNotificationsAndChime(state.notifications);
          updateNotificationBadges();
          renderAllViews();
        }
      }
    } catch (err) {
      console.error('[RealTime SSE] Error processing notification_created:', err);
    }
  });

  realtimeEventSource.addEventListener('booking_created', (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.state) applyServerState(data.state);

      const currentOpSalon = state.activeOperatorSalonId || 'taj_al_aroos';
      if ((state.viewMode === 'reception' || state.viewMode === 'split' || state.viewMode === 'all') && (data.salonId === currentOpSalon)) {
        showToast(`🔔 لديك حجز جديد! رقم الحجز (${data.bookingCode})، رقم الدور (${data.turnNumber})`, 'info');
      }
      renderAllViews();
    } catch (err) {
      console.error('[RealTime SSE] Error processing booking_created:', err);
    }
  });

  realtimeEventSource.addEventListener('booking_accepted', (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.state) applyServerState(data.state);

      if (state.activeBooking && (state.activeBooking.code === data.bookingCode || state.activeBooking.id === data.bookingId)) {
        state.activeBooking.status = 'confirmed';
        state.activeBooking.statusLabel = 'تم قبول الحجز';
        showToast(`تم قبول حجزك بنجاح! وافق المشغل على حجزك، رقم دورك هو (${data.turnNumber}) 🎉`, 'success');
      }
      renderAllViews();
    } catch (err) {
      console.error('[RealTime SSE] Error processing booking_accepted:', err);
    }
  });

  realtimeEventSource.addEventListener('booking_rejected', (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.state) applyServerState(data.state);

      if (state.activeBooking && (state.activeBooking.code === data.bookingCode || state.activeBooking.id === data.bookingId)) {
        state.activeBooking.status = 'rejected';
        state.activeBooking.statusLabel = 'تم رفض الحجز';
        state.activeBooking.rejectionReason = data.reason;
        showToast(`نأسف، لم تتم الموافقة على حجزك لدى (${data.salonName || 'المشغل'}). السبب: ${data.reason}`, 'error');
      }
      renderAllViews();
    } catch (err) {
      console.error('[RealTime SSE] Error processing booking_rejected:', err);
    }
  });

  realtimeEventSource.onerror = (err) => {
    console.warn('[RealTime SSE] Connection interrupted, auto-reconnecting...');
  };

  realtimeEventSource.addEventListener('slots_updated', (e) => {
    try {
      const parsed = JSON.parse(e.data);
      const targetId = parsed?.payload?.salonId;
      if (state.mobileScreenName === 'detail' && state.bookingMode === 'advance' && (!targetId || targetId === state.selectedSalonId)) {
        loadSalonAvailableSlots(state.selectedSalonId || 'taj_al_aroos');
      }
    } catch (_) {}
  });

  ['salon_updated', 'booking_created', 'booking_cancelled', 'booking_amend_requested', 'booking_amend_updated', 'queue_updated', 'queue_reset', 'offer_updated', 'subscription_upgrade_updated', 'booking_payment_updated', 'gift_created', 'gift_accepted', 'gift_rejected', 'gift_transfer_reported', 'gift_paid', 'gift_completed', 'gift_reschedule_requested', 'gift_reschedule_updated'].forEach(evtName => {
    realtimeEventSource.addEventListener(evtName, (e) => {
      try {
        const parsed = JSON.parse(e.data);
        if (parsed.payload && parsed.payload.state) {
          applyServerState(parsed.payload.state);
          renderAllViews();
        }
      } catch (err) {
        console.error(`[RealTime SSE] Error processing ${evtName}:`, err);
      }
    });
  });
}

async function openRecipientGiftLink(giftId, token) {
  stopGiftEmotionalVoice();
  state.recipientGiftView = {
    giftId,
    token: token || '',
    giftData: null,
    error: null,
    loading: true,
    opened: false,
    openingAnim: false,
    confirmStep: null, // 'accept' | 'reject' | null
    rejectReason: '',
    rescheduleMode: false,
    availableDates: [],
    selectedNewIsoDate: '',
    selectedNewDate: '',
    selectedNewTime: '',
    slotsLoading: false,
    voicePlaying: false,
    voicePaused: false
  };
  state.viewMode = 'mobile';
  state.mobileScreenName = 'gift_recipient';
  renderMobile();
  try {
    const res = await fetch(`/api/gifts/${giftId}?token=${encodeURIComponent(token || '')}`);
    const data = await res.json();
    if (!res.ok || !data.ok) {
      state.recipientGiftView = { ...state.recipientGiftView, giftData: null, error: data.error || 'رابط الهدية غير صالح أو غير مصرح به 🔒', loading: false };
    } else {
      const alreadyResponded = data.gift && (data.gift.recipientStatus === 'accepted' || data.gift.recipientStatus === 'rejected');
      state.recipientGiftView = { ...state.recipientGiftView, giftData: data.gift, error: null, loading: false, opened: !!alreadyResponded };
    }
  } catch (err) {
    state.recipientGiftView = { ...state.recipientGiftView, giftData: null, error: 'تعذر تحميل تفاصيل الهدية، حاول مجدداً', loading: false };
  }
  renderMobile();
}

function getGiftEmotionalMessageText(gd) {
  const customMsg = (gd && gd.notes && gd.notes.trim() && gd.notes.trim() !== 'هدية خاصة') ? gd.notes.trim() : '';
  if (customMsg) return customMsg;
  return 'في هدية صغيرة، لكن وراها مشاعر كبيرة. حد حب يفكرك إنك شخص مميز وتستاهل كل حاجة حلوة ❤️';
}

function stopGiftEmotionalVoice() {
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (state.recipientGiftView) {
      state.recipientGiftView.voicePlaying = false;
      state.recipientGiftView.voicePaused = false;
    }
  } catch (_) {}
}

function playGiftEmotionalVoice() {
  const view = state.recipientGiftView;
  if (!view || !view.giftData) return;
  const text = getGiftEmotionalMessageText(view.giftData).replace(/❤️|🌸|🎁|💌/g, '');
  try {
    if (!('speechSynthesis' in window)) {
      showToast('الصوت غير مدعوم في هذا المتصفح، يمكنك قراءة الرسالة 💕', 'info');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices() || [];
    const arVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    utter.lang = (arVoice && arVoice.lang) || 'ar-SA';
    utter.rate = 0.88;
    utter.pitch = 1.05;
    utter.volume = 0.95;
    utter.onstart = () => {
      if (state.recipientGiftView) {
        state.recipientGiftView.voicePlaying = true;
        state.recipientGiftView.voicePaused = false;
        renderMobile();
      }
    };
    utter.onend = utter.onerror = () => {
      if (state.recipientGiftView) {
        state.recipientGiftView.voicePlaying = false;
        state.recipientGiftView.voicePaused = false;
        renderMobile();
      }
    };
    view.voicePlaying = true;
    view.voicePaused = false;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

function toggleGiftEmotionalVoice() {
  const view = state.recipientGiftView;
  if (!view) return;
  if (!('speechSynthesis' in window)) return;
  if (view.voicePlaying && !view.voicePaused) {
    window.speechSynthesis.pause();
    view.voicePaused = true;
    renderMobile();
  } else if (view.voicePaused) {
    window.speechSynthesis.resume();
    view.voicePaused = false;
    renderMobile();
  } else {
    playGiftEmotionalVoice();
  }
}

function openGiftBoxSurprise() {
  const view = state.recipientGiftView;
  if (!view || view.openingAnim || view.opened) return;
  view.openingAnim = true;
  renderMobile();
  // Start warm voice narration after user interaction
  playGiftEmotionalVoice();
  setTimeout(() => {
    if (state.recipientGiftView) {
      state.recipientGiftView.openingAnim = false;
      state.recipientGiftView.opened = true;
      renderMobile();
    }
  }, 1100);
}

async function openGiftReschedulePanel(salonId) {
  const view = state.recipientGiftView;
  if (!view) return;
  view.rescheduleMode = true;
  view.confirmStep = null;
  view.slotsLoading = true;
  renderMobile();
  try {
    const res = await fetch(`/api/salons/${encodeURIComponent(salonId)}/available-slots`);
    const data = await res.json();
    view.slotsLoading = false;
    if (data.isClosed) {
      view.availableDates = [];
      showToast('المشغل مغلق مؤقتًا ولا يمكن اختيار موعد جديد حاليًا', 'warning');
    } else {
      view.availableDates = data.dates || [];
      if (view.availableDates.length > 0) {
        const firstDay = view.availableDates[0];
        view.selectedNewIsoDate = firstDay.isoDate;
        view.selectedNewDate = firstDay.label;
        const firstAvail = (firstDay.slots || []).find(s => s.available);
        view.selectedNewTime = firstAvail ? firstAvail.time : '';
      }
    }
  } catch (err) {
    view.slotsLoading = false;
    showToast('تعذر جلب المواعيد المتاحة حالياً', 'danger');
  }
  renderMobile();
}

async function submitGiftRescheduleRequest(giftId, token) {
  if (state._giftActionBusy) return;
  const view = state.recipientGiftView;
  if (!view || !view.selectedNewDate || !view.selectedNewTime) {
    showToast('يرجى اختيار تاريخ ووقت متاح أولاً', 'warning');
    return;
  }
  state._giftActionBusy = true;
  try {
    const res = await apiRequest(`/api/gifts/${giftId}/recipient-action`, 'POST', {
      action: 'reschedule',
      token: token || '',
      newDate: view.selectedNewDate,
      isoDate: view.selectedNewIsoDate,
      newTime: view.selectedNewTime
    });
    if (res.gift && state.recipientGiftView) {
      state.recipientGiftView.giftData = {
        ...state.recipientGiftView.giftData,
        rescheduleStatus: res.gift.rescheduleStatus,
        requestedDate: res.gift.requestedDate,
        requestedTime: res.gift.requestedTime,
        originalDate: res.gift.originalDate,
        originalTime: res.gift.originalTime
      };
      state.recipientGiftView.rescheduleMode = false;
    }
    showToast('تم إرسال طلب تغيير الموعد بنجاح — قيد المراجعة والموافقة 📅', 'success');
    renderAllViews();
  } catch (err) {
    if (err.data && err.data.code === 'portfolio_limit_reached' && typeof openPortfolioLimitUpgradeDialog === 'function') {
      closeModal('modalAddPortfolio');
      cancelPortfolioMedia();
      openPortfolioLimitUpgradeDialog(state.activeOperatorSalonId, err.data);
      return;
    }
    showToast(err.message, 'danger');
  } finally {
    state._giftActionBusy = false;
  }
}

async function decideGiftReschedule(giftId, decision) {
  if (state._giftActionBusy) return;
  state._giftActionBusy = true;
  try {
    const res = await apiRequest(`/api/gifts/${giftId}/reschedule-decision`, 'POST', { decision });
    if (res.state) applyServerState(res.state);
    showToast(
      decision === 'approve' ? 'تمت الموافقة على الموعد الجديد للهدية وتحديث الحجز 📅✅' : 'تم رفض طلب تغيير الموعد والإبقاء على الموعد الأصلي',
      decision === 'approve' ? 'success' : 'info'
    );
    renderAllViews();
  } catch (err) {
    if (err.data && err.data.code === 'portfolio_limit_reached' && typeof openPortfolioLimitUpgradeDialog === 'function') {
      closeModal('modalAddPortfolio');
      cancelPortfolioMedia();
      openPortfolioLimitUpgradeDialog(state.activeOperatorSalonId, err.data);
      return;
    }
    showToast(err.message, 'danger');
  } finally {
    state._giftActionBusy = false;
  }
}

async function submitRecipientGiftDecision(giftId, token, action, reason) {
  if (state._giftActionBusy) return;
  state._giftActionBusy = true;
  try {
    const res = await apiRequest(`/api/gifts/${giftId}/recipient-action`, 'POST', { action, token: token || '', reason: reason || '' });
    if (res.gift && state.recipientGiftView) {
      state.recipientGiftView.giftData = {
        ...state.recipientGiftView.giftData,
        recipientStatus: res.gift.recipientStatus,
        giftStatus: res.gift.giftStatus,
        paymentStatus: 'unpaid'
      };
      state.recipientGiftView.confirmStep = null;
    }
    showToast(
      action === 'accept' ? 'تم قبول هديتك بنجاح، نتمنى لك تجربة سعيدة ❤️' : 'تم تسجيل اعتذارك بلطف وإشعار المُهدي 💌',
      action === 'accept' ? 'success' : 'info'
    );
    renderAllViews();
  } catch (err) {
    if (err.data && err.data.code === 'portfolio_limit_reached' && typeof openPortfolioLimitUpgradeDialog === 'function') {
      closeModal('modalAddPortfolio');
      cancelPortfolioMedia();
      openPortfolioLimitUpgradeDialog(state.activeOperatorSalonId, err.data);
      return;
    }
    showToast(err.message, 'danger');
  } finally {
    state._giftActionBusy = false;
  }
}

// === Subscription, Offers, Reports & Admin Package Helpers ===
function getSalonUsage(salonId) {
  const sid = salonId || state.activeOperatorSalonId;
  return (state.salonSubscriptionsUsage && state.salonSubscriptionsUsage[sid]) || null;
}

function salonHasFeature(salonId, featureKey) {
  const usage = getSalonUsage(salonId);
  if (!usage || usage.isExpired) return false;
  return !!(usage.effectiveFeatures && usage.effectiveFeatures[featureKey]);
}

function showFeatureUpgradePrompt(featureLabel, requiredPackage) {
  const pkgLabel = requiredPackage || 'PLUS';
  showToast(`🔒 ميزة "${featureLabel}" تتطلب باقة ${pkgLabel} أو أعلى — توجهي إلى تبويب الإعدادات والباقة للترقية`, 'warning');
}

async function createOfferApi(payload) {
  if (state._offerBusy) return null;
  state._offerBusy = true;
  try {
    const res = await apiRequest('/api/offers', 'POST', payload);
    if (res.state) applyServerState(res.state);
    showToast('تم حفظ ونشر العرض بنجاح 🎉', 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  } finally {
    state._offerBusy = false;
  }
}

async function editOfferApi(offerId, payload) {
  try {
    const res = await apiRequest(`/api/offers/${encodeURIComponent(offerId)}/edit`, 'POST', payload);
    if (res.state) applyServerState(res.state);
    showToast('تم تحديث العرض بنجاح ✅', 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function changeOfferStatusApi(offerId, action, salonId) {
  try {
    const res = await apiRequest(`/api/offers/${encodeURIComponent(offerId)}/status`, 'POST', { action, salonId });
    if (res.state) applyServerState(res.state);
    const msgs = {
      pause: 'تم إيقاف العرض مؤقتاً وإخفاؤه عن العميلات ⏸️',
      reactivate: 'تم إعادة تفعيل العرض بنجاح ▶️',
      cancel_permanently: 'تم إلغاء العرض نهائياً 🚫'
    };
    showToast(msgs[action] || 'تم تحديث حالة العرض', 'info');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function featureOfferApi(offerId, salonId, unfeature = false) {
  try {
    const res = await apiRequest(`/api/offers/${encodeURIComponent(offerId)}/feature`, 'POST', { salonId, unfeature: !!unfeature });
    if (res.state) applyServerState(res.state);
    showToast(unfeature ? 'تم إلغاء تمييز العرض' : 'تم اختيار العرض كعرض مميز وحيد للمشغل 👑', 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function deleteOfferApi(offerId, salonId) {
  try {
    const res = await apiRequest(`/api/offers/${encodeURIComponent(offerId)}`, 'DELETE', { salonId });
    if (res.state) applyServerState(res.state);
    showToast('تم حذف العرض 🗑️', 'info');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function fetchSalonReportsApi(salonId, month) {
  if (!state.salonReportsCache) state.salonReportsCache = {};
  const cacheKey = `${salonId}_${month || 'current'}`;
  state.salonReportsLoading = true;
  state.salonReportsError = null;
  try {
    const q = month ? `?month=${encodeURIComponent(month)}` : '';
    const res = await apiRequest(`/api/reception/reports/${encodeURIComponent(salonId)}${q}`, 'GET');
    state.salonReportsCache[cacheKey] = res;
    state.salonReportsLoading = false;
    renderReceptionDashboard();
    return res;
  } catch (err) {
    state.salonReportsLoading = false;
    state.salonReportsError = err.message || 'تعذر تحميل التقارير';
    renderReceptionDashboard();
    return null;
  }
}

async function updateAdminPackageApi(pkgKey, payload) {
  try {
    const res = await apiRequest(`/api/owner/packages/${encodeURIComponent(pkgKey)}`, 'POST', { actorRole: 'admin', ...payload });
    if (res.state) applyServerState(res.state);
    showToast('تم حفظ إعدادات الباقة وتحديث الصلاحيات بنجاح ✅', 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function batchUpdateAdminPackagesApi(updates, applyScope = 'immediate') {
  try {
    const res = await apiRequest('/api/owner/packages/batch-update', 'POST', {
      actorRole: 'admin',
      actorName: 'أستاذ عبدالله (مالك التطبيق)',
      applyScope,
      updates
    });
    if (res.state) applyServerState(res.state);
    showToast(`تم اعتماد التعديلات وتحديث ${applyScope === 'immediate' ? 'جميع المشاغل المرتبطة فوراً' : 'الاشتراكات الجديدة والتجديدات'} ✅`, 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function updateAdminSalonSubscriptionApi(salonId, payload) {
  try {
    const res = await apiRequest(`/api/owner/salons/${encodeURIComponent(salonId)}/subscription`, 'POST', payload);
    if (res.state) applyServerState(res.state);
    showToast('تم تحديث اشتراك المشغل بنجاح ✅', 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

async function requestPackageUpgradeApi(salonId, plan, transferNote) {
  try {
    const res = await apiRequest('/api/reception/subscription/upgrade-request', 'POST', { salonId, plan, transferNote });
    if (res.state) applyServerState(res.state);
    showToast('تم إرسال طلب ترقية الباقة للإدارة بنجاح 💎', 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  }
}

function openReceiptLightbox(imageUrl, title = 'معاينة إيصال التحويل البنكي') {
  if (!imageUrl) {
    showToast('لا توجد صورة إيصال متاحة للعرض', 'warning');
    return;
  }
  const existing = document.getElementById('sayhReceiptLightbox');
  if (existing) existing.remove();

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;

  const overlay = document.createElement('div');
  overlay.id = 'sayhReceiptLightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(15,8,18,0.88);backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;direction:rtl;user-select:none;-webkit-user-select:none;';

  overlay.innerHTML = `
    <div style="width:100%;max-width:920px;display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:10px;z-index:2;" onclick="event.stopPropagation()">
      <div style="color:#FFFFFF;font-size:13.5px;font-weight:900;display:flex;align-items:center;gap:8px;">
        <i class="fa-solid fa-receipt" style="color:#FBBF24;"></i>
        <span>${title}</span>
        <span id="lbZoomBadge" style="background:rgba(255,255,255,0.14);color:#FDE68A;font-size:11px;padding:2px 8px;border-radius:8px;">100%</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <button type="button" id="lbZoomOutBtn" title="تصغير" style="background:rgba(255,255,255,0.16);color:#FFF;border:1px solid rgba(255,255,255,0.28);border-radius:10px;padding:6px 11px;cursor:pointer;font-weight:900;font-size:13px;">🔍−</button>
        <button type="button" id="lbZoomResetBtn" title="الحجم الأصلي" style="background:rgba(255,255,255,0.16);color:#FFF;border:1px solid rgba(255,255,255,0.28);border-radius:10px;padding:6px 10px;cursor:pointer;font-weight:900;font-size:12px;">100%</button>
        <button type="button" id="lbZoomInBtn" title="تكبير" style="background:rgba(255,255,255,0.16);color:#FFF;border:1px solid rgba(255,255,255,0.28);border-radius:10px;padding:6px 11px;cursor:pointer;font-weight:900;font-size:13px;">🔍+</button>
        <button type="button" id="lbCloseBtn" aria-label="إغلاق" title="إغلاق (Esc)" style="background:#E11D48;color:#FFF;border:none;border-radius:10px;padding:6px 12px;cursor:pointer;font-weight:900;font-size:14px;">✕ إغلاق</button>
      </div>
    </div>
    <div id="lbStage" style="position:relative;width:100%;max-width:920px;height:78vh;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:16px;background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.14);touch-action:none;">
      <img id="lbImage" src="${imageUrl}" alt="${title}" draggable="false"
        style="max-width:92%;max-height:74vh;width:auto;height:auto;object-fit:contain;border-radius:10px;box-shadow:0 12px 36px rgba(0,0,0,0.5);transform-origin:center center;transition:transform 0.12s ease-out;cursor:zoom-in;" />
      <div id="lbErrorMsg" style="display:none;color:#FECACA;font-size:13px;font-weight:800;text-align:center;padding:20px;">⚠️ تعذر تحميل صورة الإيصال أو انتهت صلاحية الرابط.</div>
    </div>
    <div style="color:#CBD5E1;font-size:11px;margin-top:8px;text-align:center;" onclick="event.stopPropagation()">
      اضغط للتكبير أو استخدم عجلة الفأرة • اسحب الصورة للتحريك عند التكبير • اضغط خارج الصورة أو Esc للإغلاق
    </div>
  `;

  document.body.appendChild(overlay);

  const imgEl = document.getElementById('lbImage');
  const stageEl = document.getElementById('lbStage');
  const badgeEl = document.getElementById('lbZoomBadge');
  const errEl = document.getElementById('lbErrorMsg');

  const applyTransform = () => {
    if (zoom <= 1) { panX = 0; panY = 0; }
    imgEl.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    imgEl.style.cursor = zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in';
    if (badgeEl) badgeEl.innerText = `${Math.round(zoom * 100)}%`;
  };

  const setZoom = (next) => {
    zoom = Math.max(1, Math.min(4, Math.round(next * 100) / 100));
    applyTransform();
  };

  const closeLightbox = () => {
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === '+' || e.key === '=') setZoom(zoom + 0.5);
    else if (e.key === '-') setZoom(zoom - 0.5);
  };
  document.addEventListener('keydown', onKeyDown);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target === stageEl) closeLightbox();
  });
  document.getElementById('lbCloseBtn')?.addEventListener('click', closeLightbox);
  document.getElementById('lbZoomInBtn')?.addEventListener('click', () => setZoom(zoom + 0.5));
  document.getElementById('lbZoomOutBtn')?.addEventListener('click', () => setZoom(zoom - 0.5));
  document.getElementById('lbZoomResetBtn')?.addEventListener('click', () => setZoom(1));

  imgEl.addEventListener('error', () => {
    imgEl.style.display = 'none';
    if (errEl) errEl.style.display = 'block';
  });

  imgEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isDragging) return;
    setZoom(zoom > 1 ? 1 : 2);
  });

  stageEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    setZoom(zoom + (e.deltaY < 0 ? 0.25 : -0.25));
  }, { passive: false });

  // Mouse pan
  imgEl.addEventListener('mousedown', (e) => {
    if (zoom <= 1) return;
    isDragging = true;
    dragStartX = e.clientX - panX;
    dragStartY = e.clientY - panY;
    imgEl.style.transition = 'none';
    applyTransform();
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging || !document.getElementById('sayhReceiptLightbox')) return;
    panX = e.clientX - dragStartX;
    panY = e.clientY - dragStartY;
    applyTransform();
  });
  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    setTimeout(() => { isDragging = false; }, 20);
    imgEl.style.transition = 'transform 0.12s ease-out';
    applyTransform();
  });

  // Touch pan (Android / iPhone)
  imgEl.addEventListener('touchstart', (e) => {
    if (zoom <= 1 || e.touches.length !== 1) return;
    isDragging = true;
    dragStartX = e.touches[0].clientX - panX;
    dragStartY = e.touches[0].clientY - panY;
    imgEl.style.transition = 'none';
  }, { passive: true });
  imgEl.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    panX = e.touches[0].clientX - dragStartX;
    panY = e.touches[0].clientY - dragStartY;
    applyTransform();
  }, { passive: true });
  imgEl.addEventListener('touchend', () => {
    isDragging = false;
    imgEl.style.transition = 'transform 0.12s ease-out';
    applyTransform();
  });
}

async function resetSalonQueueApi(salonId, startNumber, forceWithActiveQueue = false) {
  if (state._resetQueueBusy) return null;
  state._resetQueueBusy = true;
  const idempotencyKey = `qreset_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  try {
    const res = await apiRequest('/api/reception/queue/reset', 'POST', {
      salonId,
      operatorSalonId: state.activeOperatorSalonId,
      startNumber: Number(startNumber),
      forceWithActiveQueue: !!forceWithActiveQueue,
      idempotencyKey
    });
    if (res.state) applyServerState(res.state);
    showToast(`تم إعادة ضبط دورة الأدوار بنجاح — البداية الجديدة من رقم ${startNumber} 🔄`, 'success');
    renderAllViews();
    return res;
  } catch (err) {
    if (err.data && err.data.code === 'offers_limit_reached' && typeof openPlanLimitUpgradeDialog === 'function') {
      openPlanLimitUpgradeDialog({ salonId: state.activeOperatorSalonId, resourceType: 'offers', limitData: err.data });
    } else {
      showToast(err.message, 'danger');
    }
    return null;
  } finally {
    state._resetQueueBusy = false;
  }
}

function handleFoundingOfferClick(context, salonId) {
  if (context === 'reception' && salonId) {
    requestPackageUpgradeApi(salonId, 'pro', 'طلب تفعيل العرض التأسيسي: مزايا PRO مجاناً لمدة 3 أشهر');
    return;
  }
  if (context === 'admin') {
    if (typeof openAdminPackageDetailsModal === 'function') {
      openAdminPackageDetailsModal('pro');
    } else {
      showToast('🎁 العرض التأسيسي مفعّل على باقة PRO — يمكنك إدارة اشتراكات المشاغل المؤسسة من تبويب الطلبات', 'info');
    }
    return;
  }
  if (typeof openPartnerJoinModal === 'function') {
    openPartnerJoinModal();
    setTimeout(() => {
      const planSel = document.getElementById('partnerPlanSelect');
      if (planSel) planSel.value = 'PRO';
      const noteEl = document.getElementById('partnerNotesInput');
      if (noteEl && !noteEl.value) noteEl.value = 'أرغب بالاستفادة من العرض التأسيسي: مزايا PRO مجاناً لمدة 3 أشهر';
    }, 60);
  }
}

function renderLivePackagesShowcase(options = {}) {
  const context = options.context || 'admin'; // 'admin' | 'reception' | 'mobile'
  const salonId = options.salonId || state.activeOperatorSalonId || '';
  const isMobile = context === 'mobile';
  const allPkgs = (state.packages || []).slice().sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  const defs = state.featureDefinitions || [];
  const activeSalonUsage = salonId && state.salonSubscriptionsUsage ? state.salonSubscriptionsUsage[salonId] : null;
  const currentPlanKey = activeSalonUsage ? activeSalonUsage.plan : '';

  const themeMap = {
    free: {
      icon: 'fa-solid fa-gift',
      iconColor: '#D97706',
      cardBg: 'linear-gradient(180deg, #FFFDF7 0%, #FBF1DC 100%)',
      headerBg: 'linear-gradient(180deg, #FFF8E7 0%, #F7E8C8 100%)',
      border: '#DFB668',
      titleColor: '#4A2C0A',
      subColor: '#7C5828',
      pillBg: 'linear-gradient(90deg, #F5D07A, #E2A93B)',
      pillText: '#3B1E04',
      textColor: '#3E2712',
      checkColor: '#B45309',
      itemBorder: 'rgba(180, 130, 50, 0.2)'
    },
    plus: {
      icon: 'fa-solid fa-star',
      iconColor: '#FDE047',
      cardBg: 'linear-gradient(180deg, #FDF2F8 0%, #F5DFEE 100%)',
      headerBg: 'linear-gradient(180deg, #9D247B 0%, #6A1452 100%)',
      border: '#E598C8',
      titleColor: '#FFFFFF',
      subColor: '#FCE7F3',
      pillBg: 'linear-gradient(90deg, #FCE7F3, #F5D0E6)',
      pillText: '#6A1452',
      textColor: '#4A153B',
      checkColor: '#9D247B',
      itemBorder: 'rgba(157, 36, 123, 0.14)'
    },
    vip: {
      icon: 'fa-solid fa-gem',
      iconColor: '#F0ABFC',
      cardBg: 'linear-gradient(180deg, #FAF5FF 0%, #EFE2F7 100%)',
      headerBg: 'linear-gradient(180deg, #741B7A 0%, #480E4D 100%)',
      border: '#C084FC',
      titleColor: '#FFFFFF',
      subColor: '#F3E8FF',
      pillBg: 'linear-gradient(90deg, #F3E8FF, #E9D5FF)',
      pillText: '#480E4D',
      textColor: '#3B0764',
      checkColor: '#741B7A',
      itemBorder: 'rgba(116, 27, 122, 0.14)'
    },
    pro: {
      icon: 'fa-solid fa-crown',
      iconColor: '#FBBF24',
      badge: 'الأكثر تميزاً والأعلى قيمة',
      cardBg: 'linear-gradient(180deg, #47124C 0%, #260729 100%)',
      headerBg: 'linear-gradient(180deg, #5C1763 0%, #3A0B3E 100%)',
      border: '#EAB308',
      titleColor: '#FDE68A',
      subColor: '#F5D0FE',
      pillBg: 'linear-gradient(90deg, #FDE68A, #EAB308)',
      pillText: '#2A072D',
      textColor: '#FFF7ED',
      checkColor: '#FBBF24',
      itemBorder: 'rgba(251, 191, 36, 0.18)'
    }
  };

  const buildDynamicItems = (p) => {
    const eff = p.effectiveFeatures || {};
    const items = [];
    const seenTexts = new Set();
    const pushItem = (text, icon, highlight = false) => {
      if (!text || seenTexts.has(text)) return;
      seenTexts.add(text);
      items.push({ text, icon, highlight });
    };

    // 1. Dynamic Bookings Limit
    if (eff.unlimited_bookings || p.maxMonthlyBookings === null || p.maxMonthlyBookings === undefined) {
      pushItem('حجوزات غير محدودة', 'fa-regular fa-calendar-check');
    } else {
      pushItem(`استقبال ${p.maxMonthlyBookings} حجوزات شهرياً`, 'fa-regular fa-calendar-check');
    }
    // 2. Dynamic Portfolio Images Limit
    pushItem(
      p.key === 'free' ? `إضافة ${p.maxPortfolioImages ?? 3} صور من الأعمال` : `إضافة ${p.maxPortfolioImages ?? 6} صور للأعمال`,
      'fa-regular fa-images'
    );
    // 3. Dynamic Offers Limit (if enabled)
    if (eff.create_offers && Number(p.maxOffers) > 0) {
      const offerTxt = Number(p.maxOffers) === 2 ? 'إضافة عرضين تسويقيين' : `إضافة ${p.maxOffers} عروض تسويقية`;
      pushItem(offerTxt, 'fa-solid fa-tags');
    }

    // 4. Exact Package Items Matching the Design Image (controlled by effectiveFeatures!)
    if (p.key === 'free') {
      if (eff.search_only_visibility) pushItem('الظهور في نتائج البحث فقط', 'fa-solid fa-magnifying-glass');
      if (eff.queue_and_booking_management) {
        pushItem('تنظيم الحجوزات والأدوار', 'fa-solid fa-list-check');
        pushItem('إدارة الحجوزات والأدوار', 'fa-solid fa-gear');
      }
    } else {
      if (eff.public_directory_visibility) pushItem('الظهور في القائمة العامة للمشاغل', 'fa-solid fa-list');
      if (eff.offers_bar_visibility && p.key === 'plus') pushItem('الظهور في شريط العروض', 'fa-solid fa-bullhorn');
      if (eff.star_badge && p.key === 'plus') pushItem('شارة تميز ( نجمة )', 'fa-regular fa-star');
      if (eff.publish_offer_now && p.key === 'plus') pushItem('نشر العروض فوراً', 'fa-regular fa-paper-plane');
      if (eff.offer_expiry_date && p.key === 'plus') pushItem('تحديد تاريخ انتهاء العرض', 'fa-regular fa-calendar-xmark');
      if (eff.offer_pause_reactivate && p.key === 'plus') {
        pushItem('إيقاف العرض مؤقتاً', 'fa-regular fa-circle-pause');
        pushItem('إعادة تفعيل العرض', 'fa-solid fa-rotate');
      }
      if (eff.offer_cancel_permanent && p.key === 'plus') pushItem('إلغاء العرض نهائياً', 'fa-regular fa-trash-can');

      if (eff.offer_schedule && p.key === 'vip') pushItem('جدولة العروض مسبقاً', 'fa-regular fa-calendar-plus');
      if (eff.offer_days_hours && p.key === 'vip') pushItem('تحديد أيام وساعات العروض', 'fa-regular fa-clock');
      if (eff.monthly_reports && p.key === 'vip') pushItem('تقرير إحصائي شهري شامل', 'fa-solid fa-chart-column');
      if (eff.top_least_services && p.key === 'vip') pushItem('معرفة الخدمات الأكثر والأقل طلباً', 'fa-solid fa-layer-group');
      if (eff.offer_bookings_revenue && p.key === 'vip') {
        pushItem('معرفة عدد حجوزات العروض', 'fa-solid fa-gift');
        pushItem('معرفة قيمة خدمات العروض المكتملة', 'fa-solid fa-coins');
      }
      if (eff.offer_edit && p.key === 'vip') pushItem('تعديل العروض وإيقافها وإلغاؤها', 'fa-solid fa-pen-to-square');

      if (eff.offer_weekly_recurring) pushItem('جدولة العروض بالتكرار الأسبوعي', 'fa-solid fa-chart-line');
      if (eff.offer_featured_single) pushItem(Number(p.maxFeaturedOffers || 1) === 1 ? 'اختيار عرض واحد مميز' : `اختيار ${p.maxFeaturedOffers} عروض مميزة`, 'fa-solid fa-award');
      if (eff.mid_end_month_reports) pushItem('تقارير متقدمة (منتصف ونهاية الشهر)', 'fa-regular fa-file-lines');
      if (eff.month_comparison) pushItem('مقارنة الأداء بين الشهور', 'fa-solid fa-arrows-rotate');
      if (eff.employee_performance_stats) pushItem('إحصائيات أداء الموظفات وترتيبهن', 'fa-solid fa-users-gear');
      if (eff.peak_offpeak_hours) pushItem('معرفة أيام وساعات الذروة والانخفاض', 'fa-regular fa-clock');
      if (eff.top_least_services && p.key === 'pro') pushItem('معرفة الخدمات الأكثر والأقل طلباً', 'fa-solid fa-ranking-star');
      if (eff.offer_success_comparison) {
        pushItem('قياس نجاح العروض ومقارنتها', 'fa-solid fa-bullseye');
        pushItem('تحديد العرض الأكثر نجاحاً', 'fa-solid fa-trophy');
      }
      if (eff.sayh_opportunities) pushItem('ميزة فرص سيح الحصرية', 'fa-regular fa-lightbulb', true);
      if (eff.top_least_services && p.key === 'pro') pushItem('تحليل الخدمات الأكثر والأقل طلباً', 'fa-solid fa-chart-pie');
    }

    // 5. Any extra features dynamically enabled by Admin from featureDefinitions
    const coveredByImageKeys = new Set([
      'monthly_bookings_10', 'unlimited_bookings', 'portfolio_images', 'create_offers',
      'search_only_visibility', 'queue_and_booking_management', 'public_directory_visibility',
      'offers_bar_visibility', 'star_badge', 'publish_offer_now', 'offer_expiry_date',
      'offer_pause_reactivate', 'offer_cancel_permanent', 'offer_schedule', 'offer_days_hours',
      'monthly_reports', 'top_least_services', 'offer_bookings_revenue', 'offer_edit',
      'offer_weekly_recurring', 'offer_featured_single', 'mid_end_month_reports',
      'month_comparison', 'employee_performance_stats', 'peak_offpeak_hours',
      'offer_success_comparison', 'sayh_opportunities'
    ]);
    defs.forEach(def => {
      if (eff[def.key] && !coveredByImageKeys.has(def.key)) {
        pushItem(def.label, 'fa-solid fa-star');
      } else if (eff[def.key] && p.key !== 'pro' && ['monthly_reports', 'mid_end_month_reports', 'sayh_opportunities', 'offer_schedule', 'offer_featured_single', 'employee_performance_stats'].includes(def.key)) {
        // Show newly Admin-enabled higher-tier features on lower packages!
        if (p.key === 'free' || (p.key === 'plus' && !['offer_pause_reactivate'].includes(def.key))) {
          pushItem(def.label, 'fa-solid fa-circle-plus', def.key === 'sayh_opportunities');
        }
      }
    });
    return items;
  };

  return `
    <div class="live-packages-showcase" data-context="${context}" style="direction: rtl; user-select: text; -webkit-user-select: text; background: radial-gradient(circle at top right, #4E164E 0%, #28082B 55%, #19051C 100%); border-radius: ${isMobile ? '18px' : '22px'}; padding: ${isMobile ? '12px 10px' : '16px 14px'}; border: 1.5px solid rgba(226, 184, 102, 0.55); box-shadow: 0 12px 30px rgba(38, 8, 43, 0.3); color: #FFF8EC; position: relative; overflow: hidden;">
      <!-- Top Hero Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; border-bottom: 1px solid rgba(226, 184, 102, 0.25); padding-bottom: 10px;">
        <div style="flex: 1; min-width: 180px;">
          <h3 style="margin: 0 0 3px 0; font-size: ${isMobile ? '15px' : '19px'}; font-weight: 900; background: linear-gradient(90deg, #FDE68A, #F59E0B, #FEF3C7); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
            كيف تطمحين أن يكون مشغلك ؟
          </h3>
          <div style="font-size: ${isMobile ? '9.5px' : '10.5px'}; color: #E9D5E6; line-height: 1.5;">
            اختري الباقة التي تناسب طموحك، واستفيدي من أدوات متكاملة لتنظيم حجوزاتك، وتسويق خدماتك، ومعرفة أداء مشغلك، وتنمية أعمالك.
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.06); padding: 6px 10px; border-radius: 14px; border: 1px solid rgba(226, 184, 102, 0.35);">
          <div style="width: 28px; height: 28px; border-radius: 8px; background: linear-gradient(135deg, #FDE68A, #D97706); display: flex; align-items: center; justify-content: center; color: #28082B; font-size: 13px;">
            <i class="fa-solid fa-spa"></i>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; font-weight: 900; color: #FDE68A;">سيح | SAYH</div>
            <div style="font-size: 8.5px; color: #E9D5E6;">تطبيق المشاغل والصالونات النسائية</div>
          </div>
        </div>
      </div>

      <!-- 4 Dynamic Package Cards -->
      <div style="display: grid; grid-template-columns: ${isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)'}; gap: ${isMobile ? '8px' : '10px'}; align-items: stretch;">
        ${allPkgs.map(p => {
          const t = themeMap[p.key] || themeMap.free;
          const durTxt = p.durationDays ? (p.durationDays === 30 ? 'شهرياً' : `${p.durationDays} يوم`) : 'مفتوحة';
          const priceLabel = Number(p.price) === 0 ? 'مجاناً' : `${p.price} ${p.currency || 'ريال'} / ${durTxt}`;
          const isCurrent = context === 'reception' && currentPlanKey === p.key;
          const items = buildDynamicItems(p);
          return `
            <div class="live-pkg-card" data-pkg-key="${p.key}" style="background: ${t.cardBg}; border: 2px solid ${isCurrent ? '#22C55E' : t.border}; border-radius: 16px; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; position: relative; box-shadow: 0 8px 20px rgba(0,0,0,0.25);">
              ${t.badge ? `<div style="position: absolute; top: 6px; left: 6px; background: linear-gradient(90deg, #FDE68A, #F59E0B); color: #28082B; font-size: 8px; font-weight: 900; padding: 2px 6px; border-radius: 8px; z-index: 2;">${t.badge}</div>` : ''}
              ${isCurrent ? `<div style="position: absolute; top: 6px; right: 6px; background: #22C55E; color: white; font-size: 8.5px; font-weight: 900; padding: 2px 7px; border-radius: 8px; z-index: 2;">باقتك الحالية</div>` : ''}
              <div>
                <div style="background: ${t.headerBg}; padding: ${isMobile ? '10px 6px 8px' : '12px 8px 10px'}; text-align: center; border-bottom: 1px solid ${t.itemBorder};">
                  <div style="font-size: ${isMobile ? '16px' : '18px'}; color: ${t.iconColor}; margin-bottom: 2px;"><i class="${t.icon}"></i></div>
                  <div style="font-size: ${isMobile ? '13px' : '15px'}; font-weight: 900; color: ${t.titleColor}; line-height: 1.2;">${p.name}</div>
                  <div style="font-size: ${isMobile ? '9px' : '10px'}; color: ${t.subColor}; font-weight: 700; margin-bottom: 6px;">${p.slogan || p.description || ''}</div>
                  <div class="live-pkg-price" style="display: inline-block; background: ${t.pillBg}; color: ${t.pillText}; font-size: ${isMobile ? '10.5px' : '11.5px'}; font-weight: 900; padding: 3px 10px; border-radius: 999px;">
                    ${priceLabel}
                  </div>
                </div>
                <div style="padding: 8px 7px; display: flex; flex-direction: column; gap: 3px;">
                  ${items.map(f => `
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: ${f.highlight ? '3px 5px' : '2px 1px'}; border-radius: ${f.highlight ? '6px' : '0'}; ${f.highlight ? 'background: linear-gradient(90deg, #F59E0B, #FDE68A); color: #28082B; font-weight: 900;' : `border-bottom: 1px dashed ${t.itemBorder}; color: ${t.textColor};`}">
                      <div style="display: flex; align-items: center; gap: 4px; font-size: ${isMobile ? '8.5px' : '9.5px'}; font-weight: ${f.highlight ? '900' : '700'}; line-height: 1.3;">
                        <i class="fa-solid fa-circle-check" style="color: ${f.highlight ? '#28082B' : t.checkColor}; font-size: 9px; flex-shrink: 0;"></i>
                        <span>${f.text}</span>
                      </div>
                      <i class="${f.icon}" style="font-size: 8.5px; opacity: 0.85; color: ${f.highlight ? '#28082B' : t.checkColor}; flex-shrink: 0;"></i>
                    </div>
                  `).join('')}
                </div>
              </div>
              ${(() => {
                if (context !== 'reception' || !salonId) return '';
                const curPkgObj = allPkgs.find(x => x.key === currentPlanKey) || { sortOrder: 0, price: 0 };
                const isHigher = (p.sortOrder || 0) > (curPkgObj.sortOrder || 0) || Number(p.price) > Number(curPkgObj.price || 0);
                if (isCurrent && p.key !== 'free') {
                  return `
                    <div style="padding: 6px 8px 8px;">
                      <button type="button" class="btn-glow-outline" style="width: 100%; padding: 5px; font-size: 9.5px; border-radius: 8px; background: white;" onclick="openWorkshopUpgradeModal('${salonId}', '${p.key}', 'renew')">
                        تجديد الباقة 🔄
                      </button>
                    </div>
                  `;
                }
                if (isHigher && p.key !== 'free') {
                  return `
                    <div style="padding: 6px 8px 8px;">
                      <button type="button" class="btn-glow" style="width: 100%; padding: 5px; font-size: 9.5px; border-radius: 8px;" onclick="openWorkshopUpgradeModal('${salonId}', '${p.key}', 'upgrade')">
                        ترقية إلى ${p.code} 🚀
                      </button>
                    </div>
                  `;
                }
                return '';
              })()}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Bottom 6 Benefits Bar -->
      <div style="margin-top: 10px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(226, 184, 102, 0.4); border-radius: 14px; padding: 8px 10px; display: grid; grid-template-columns: ${isMobile ? 'repeat(3, 1fr)' : 'repeat(6, 1fr)'}; gap: 6px; text-align: center;">
        ${[
          { icon: 'fa-regular fa-gem', text: 'معرفة أداء مشغلك وفرص نموه' },
          { icon: 'fa-regular fa-calendar-check', text: 'حجوزات أكثر ودون تعقيد' },
          { icon: 'fa-solid fa-bullhorn', text: 'زيادة الظهور وجذب المزيد من العميلات' },
          { icon: 'fa-solid fa-users', text: 'تنظيم العمل وإدارة الموظفات' },
          { icon: 'fa-solid fa-bullseye', text: 'عروض مرنة وقابلة للجدولة' },
          { icon: 'fa-solid fa-chart-column', text: 'تقارير وإحصائيات واضحة' }
        ].map(b => `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 3px;">
            <div style="color: #FBBF24; font-size: ${isMobile ? '12px' : '14px'};"><i class="${b.icon}"></i></div>
            <div style="font-size: ${isMobile ? '8px' : '9px'}; color: #FFF8EC; font-weight: 700; line-height: 1.3;">${b.text}</div>
          </div>
        `).join('')}
      </div>

      <!-- Founding Offer Footer Banner with Real Button -->
      <div style="margin-top: 8px; background: linear-gradient(90deg, rgba(251, 191, 36, 0.14), rgba(217, 119, 6, 0.22), rgba(251, 191, 36, 0.14)); border: 1px solid rgba(251, 191, 36, 0.55); border-radius: 12px; padding: 7px 12px; display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;">
        <button type="button" class="sayh-founding-offer-btn" onclick="handleFoundingOfferClick('${context}', '${salonId}')"
          style="background: linear-gradient(90deg, #FDE68A, #F59E0B); color: #28082B; font-size: ${isMobile ? '10.5px' : '11.5px'}; font-weight: 900; padding: 5px 14px; border-radius: 10px; border: 1.5px solid #FEF08A; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 3px 10px rgba(245, 158, 11, 0.35);">
          <i class="fa-solid fa-gift"></i> عرض تأسيسي
        </button>
        <span style="font-size: ${isMobile ? '10px' : '11px'}; font-weight: 800; color: #FEF3C7;">
          كوني من المشاغل المؤسسة في سيح، واستمتعي بمزايا PRO مجاناً لمدة 3 أشهر.
        </span>
      </div>
    </div>
  `;
}

window.addEventListener('DOMContentLoaded', () => {
  syncInitialState().then(() => {
    initRealtimeSync();
    const urlParams = new URLSearchParams(window.location.search);
    const giftIdParam = urlParams.get('gift');
    const giftTokenParam = urlParams.get('token');
    if (giftIdParam) {
      openRecipientGiftLink(giftIdParam, giftTokenParam || '');
    } else {
      navMobile('splash');
    }
  });
});
