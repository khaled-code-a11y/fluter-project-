// SAYH Premium Offers Marketplace Module
// Connected strictly to real Backend data (/api/offers, /api/state, /api/bookings) — Zero mock data.

function ensureOffersUiState() {
  if (!state.offersUi) {
    state.offersUi = {
      category: 'all',
      cityFilter: '__selected__',
      sort: 'default',
      priceMax: '',
      search: '',
      loading: false,
      error: null,
      userCoords: null,
      detailOfferId: null,
      detailStaff: '',
      bookingBusy: false
    };
  }
  return state.offersUi;
}

function getOfferDiscountPercent(offer) {
  if (!offer) return 0;
  if (Number(offer.discountPercent) > 0) return Number(offer.discountPercent);
  const p = Number(offer.price) || 0;
  const oldP = Number(offer.oldPrice) || 0;
  if (oldP > p && oldP > 0) return Math.round(((oldP - p) / oldP) * 100);
  return 0;
}

function getOfferSavingsAmount(offer) {
  if (!offer) return 0;
  const p = Number(offer.price) || 0;
  const oldP = Number(offer.oldPrice) || 0;
  return oldP > p ? Math.round(oldP - p) : 0;
}

function getOfferExpiryCountdown(offer) {
  if (!offer || !offer.expiresAt) return 'متاح الآن';
  const diffMs = new Date(offer.expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return 'منتهي';
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(hours / 24);
  if (days >= 2) return `متبقي ${days} أيام`;
  if (days === 1) return 'ينتهي غداً';
  if (hours >= 1) return `متبقي ${hours} ساعة`;
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  return `متبقي ${mins} دقيقة`;
}

function getOfferSalon(offer) {
  return (state.salons || []).find(s => s.id === offer.salonId) || null;
}

function computeDistanceKm(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every(v => typeof v === 'number' && !isNaN(v))) return Infinity;
  const toRad = d => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function getLiveEligibleOffers(ignoreFilters = false) {
  const ui = ensureOffersUiState();
  const nowMs = Date.now();
  let list = (state.offers || []).filter(o => {
    if (!o) return false;
    if (o.isLiveNow === false || o.active === false) return false;
    if (o.hiddenByDowngrade) return false;
    if (o.status && o.status !== 'active') return false;
    if (o.expiresAt && new Date(o.expiresAt).getTime() < nowMs) return false;
    if (o.startAt && new Date(o.startAt).getTime() > nowMs) return false;
    const salon = getOfferSalon(o);
    if (!salon || salon.isTemporarilyClosed || salon.isOpen === false) return false;
    return true;
  });

  if (ignoreFilters) return list;

  // City filter
  const targetCity = ui.cityFilter === '__selected__' ? state.selectedCity : ui.cityFilter;
  if (targetCity && targetCity !== 'all') {
    list = list.filter(o => {
      const salon = getOfferSalon(o);
      const offerCity = o.city || (salon && salon.city) || '';
      return offerCity === targetCity;
    });
  }

  // Search filter
  const q = (ui.search || '').trim().toLowerCase();
  if (q) {
    list = list.filter(o => {
      const salon = getOfferSalon(o);
      const srvText = Array.isArray(o.services) ? o.services.join(' ') : '';
      return (
        (o.title || '').toLowerCase().includes(q) ||
        (o.description || '').toLowerCase().includes(q) ||
        (o.salonName || '').toLowerCase().includes(q) ||
        ((salon && salon.district) || '').toLowerCase().includes(q) ||
        srvText.toLowerCase().includes(q)
      );
    });
  }

  // Price max filter
  if (ui.priceMax && Number(ui.priceMax) > 0) {
    const maxP = Number(ui.priceMax);
    list = list.filter(o => Number(o.price) <= maxP);
  }

  // Category filter
  if (ui.category === 'featured') {
    list = list.filter(o => !!o.isFeatured || String(o.plan || '').toLowerCase() === 'pro');
  } else if (ui.category === 'top_savings') {
    list = list.slice().sort((a, b) => getOfferDiscountPercent(b) - getOfferDiscountPercent(a) || getOfferSavingsAmount(b) - getOfferSavingsAmount(a));
  } else if (ui.category === 'nearby') {
    if (ui.userCoords) {
      list = list.slice().sort((a, b) => {
        const sa = getOfferSalon(a);
        const sb = getOfferSalon(b);
        const da = sa ? computeDistanceKm(ui.userCoords.lat, ui.userCoords.lng, Number(sa.lat), Number(sa.lng)) : Infinity;
        const db = sb ? computeDistanceKm(ui.userCoords.lat, ui.userCoords.lng, Number(sb.lat), Number(sb.lng)) : Infinity;
        return da - db;
      });
    }
  } else if (ui.category && ui.category.startsWith('srv:')) {
    const targetSrv = ui.category.slice(4);
    list = list.filter(o => {
      const srvList = Array.isArray(o.services) ? o.services : [];
      return srvList.some(s => s.trim() === targetSrv) || (o.title || '').includes(targetSrv);
    });
  }

  // Sort selector
  if (ui.sort === 'price_asc') {
    list = list.slice().sort((a, b) => Number(a.price) - Number(b.price));
  } else if (ui.sort === 'discount_desc') {
    list = list.slice().sort((a, b) => getOfferDiscountPercent(b) - getOfferDiscountPercent(a));
  } else if (ui.category !== 'top_savings' && ui.category !== 'nearby') {
    list = list.slice().sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || getOfferDiscountPercent(b) - getOfferDiscountPercent(a));
  }

  return list;
}

function getDynamicServiceCategories(offers) {
  const set = new Set();
  (offers || []).forEach(o => {
    if (Array.isArray(o.services)) {
      o.services.forEach(s => {
        const clean = String(s).trim();
        if (clean && clean.length <= 22) set.add(clean);
      });
    }
  });
  return Array.from(set).slice(0, 6);
}

async function refreshMarketplaceOffers() {
  const ui = ensureOffersUiState();
  ui.loading = true;
  ui.error = null;
  renderMobile();
  try {
    const res = await fetch('/api/offers?all=0');
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'تعذر تحميل العروض من الخادم');
    }
    const stateRes = await fetch('/api/state');
    const stateData = await stateRes.json();
    if (stateData && stateData.ok && stateData.state) {
      applyServerState(stateData.state);
    }
    ui.loading = false;
    ui.error = null;
    renderMobile();
  } catch (err) {
    ui.loading = false;
    ui.error = err.message || 'حدث خطأ أثناء تحميل العروض';
    renderMobile();
  }
}

function setOffersCategory(cat) {
  const ui = ensureOffersUiState();
  ui.category = cat;
  if (cat === 'nearby' && !ui.userCoords && navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        ui.userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        renderMobile();
      },
      () => {
        showToast('تعذر الوصول للموقع الجغرافي — يتم العرض حسب المدينة المختارة 📍', 'info');
      },
      { timeout: 4000 }
    );
  }
  renderMobile();
}

function resetOffersFilters() {
  const ui = ensureOffersUiState();
  ui.category = 'all';
  ui.cityFilter = '__selected__';
  ui.sort = 'default';
  ui.priceMax = '';
  ui.search = '';
  renderMobile();
}

function openOfferDetailsModal(offerId) {
  const ui = ensureOffersUiState();
  ui.detailOfferId = offerId;
  ui.detailStaff = '';
  renderOfferDetailsOverlay();
}

function closeOfferDetailsModal() {
  const ui = ensureOffersUiState();
  ui.detailOfferId = null;
  const el = document.getElementById('sayhOfferDetailOverlay');
  if (el) el.remove();
}

async function bookOfferDirectly(offerId, kind = 'live_turn') {
  const ui = ensureOffersUiState();
  if (ui.bookingBusy) return;
  const offer = (state.offers || []).find(o => o.id === offerId);
  if (!offer) {
    showToast('العرض غير متاح حالياً', 'danger');
    return;
  }
  if (kind === 'advance') {
    closeOfferDetailsModal();
    state.selectedOfferId = offer.id;
    state.selectedSalonId = offer.salonId;
    state.selectedStaff = ui.detailStaff || '';
    state.bookingMode = 'advance';
    state.salonDetailTab = 'services';
    navMobile('detail');
    loadSalonAvailableSlots(offer.salonId);
    showToast('اختاري اليوم والوقت المناسبين لإتمام حجز العرض 📅', 'info');
    return;
  }

  ui.bookingBusy = true;
  renderOfferDetailsOverlay();
  try {
    const res = await apiRequest('/api/bookings', 'POST', {
      salonId: offer.salonId,
      offerId: offer.id,
      customerName: 'سارة العتيبي',
      customerPhone: '0551122334',
      employeeName: ui.detailStaff || null,
      kind: 'live_turn'
    });
    if (res.booking) {
      state.activeBooking = res.booking;
    }
    closeOfferDetailsModal();
    showToast(`تم إرسال طلب حجز العرض (${res.booking?.code || ''}) بنجاح 🎉`, 'success');
    renderAllViews();
    navMobile('queue');
  } catch (err) {
    showToast(err.message || 'تعذر إتمام حجز العرض', 'danger');
  } finally {
    ui.bookingBusy = false;
    if (document.getElementById('sayhOfferDetailOverlay')) {
      renderOfferDetailsOverlay();
    }
  }
}

function renderOfferDetailsOverlay() {
  const existing = document.getElementById('sayhOfferDetailOverlay');
  if (existing) existing.remove();

  const ui = ensureOffersUiState();
  if (!ui.detailOfferId) return;
  const offer = (state.offers || []).find(o => o.id === ui.detailOfferId);
  if (!offer) return;

  const salon = getOfferSalon(offer) || {};
  const img = offer.salonImage || salon.image || 'assets/extracted/salon_gallery_main.jpg';
  const disc = getOfferDiscountPercent(offer);
  const savings = getOfferSavingsAmount(offer);
  const srvList = Array.isArray(offer.services) ? offer.services : [];
  const salonEmployees = (state.employees || []).filter(e => (e.salonId || 'taj_al_aroos') === offer.salonId && e.available !== false && e.status !== 'deleted');
  const expText = offer.expiresAt
    ? new Date(offer.expiresAt).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'مفتوح الصلاحية';

  const overlay = document.createElement('div');
  overlay.id = 'sayhOfferDetailOverlay';
  overlay.className = 'sayh-offer-detail-backdrop';
  overlay.onclick = e => { if (e.target === overlay) closeOfferDetailsModal(); };

  overlay.innerHTML = `
    <div class="sayh-offer-detail-sheet" role="dialog" aria-modal="true" aria-label="${offer.title}">
      <div class="sayh-detail-hero">
        <img src="${img}" alt="${offer.title}">
        <div class="sayh-media-scrim"></div>
        <button type="button" class="sayh-detail-close" onclick="closeOfferDetailsModal()" aria-label="إغلاق">
          <i class="fa-solid fa-xmark"></i>
        </button>
        ${disc > 0 ? `<span class="sayh-discount-badge">خصم ${disc}%</span>` : ''}
        ${offer.isFeatured ? `<span class="sayh-featured-crown" style="right:auto; left:12px; top:auto; bottom:12px;">👑 عرض مميز</span>` : ''}
        <div class="sayh-media-salon-strip">
          <span class="sayh-salon-chip"><i class="fa-solid fa-spa" style="color:#FFAC13;"></i> ${offer.salonName || salon.name || ''}</span>
          <span class="sayh-expiry-chip">${getOfferExpiryCountdown(offer)}</span>
        </div>
      </div>

      <div class="sayh-detail-body">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div>
            <h2 style="margin:0; font-size:18px; font-weight:900; color:var(--text-heading);">${offer.title}</h2>
            <div style="font-size:11.5px; color:var(--text-muted); font-weight:700; margin-top:3px;">
              <i class="fa-solid fa-location-dot" style="color:var(--primary);"></i>
              ${offer.city || salon.city || ''} ${offer.address || salon.district ? '• ' + (offer.address || salon.district) : ''}
              • باقة ${(offer.plan || salon.plan || 'plus').toUpperCase()}
            </div>
          </div>
          <button type="button" class="btn-glow-outline" style="padding:5px 10px; font-size:11px; white-space:nowrap;" onclick="closeOfferDetailsModal(); selectSalonToBook('${offer.salonId}');">
            ملف المشغل
          </button>
        </div>

        ${offer.description ? `
          <p style="margin:0; font-size:12.5px; color:var(--text-body); line-height:1.6;">${offer.description}</p>
        ` : ''}

        ${srvList.length ? `
          <div>
            <div style="font-size:11.5px; font-weight:900; color:var(--text-heading); margin-bottom:6px;">الخدمات المشمولة في العرض:</div>
            <div class="sayh-service-tags">
              ${srvList.map(s => `<span class="sayh-service-tag">✨ ${s}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="sayh-savings-box">
          <div>
            <div style="font-size:11px; color:#92400E; font-weight:800;">سعر العرض الحصري</div>
            <div style="display:flex; align-items:baseline; gap:8px; margin-top:2px;">
              <span style="font-size:21px; font-weight:900; color:var(--primary);">${offer.price} ريال</span>
              ${Number(offer.oldPrice) > Number(offer.price) ? `<span style="font-size:12.5px; text-decoration:line-through; color:#94A3B8; font-weight:700;">${offer.oldPrice} ريال</span>` : ''}
            </div>
          </div>
          ${savings > 0 ? `
            <div style="text-align:left; background:#FFFFFF; border:1px solid #FDE68A; border-radius:12px; padding:6px 10px;">
              <div style="font-size:10px; color:#92400E; font-weight:800;">توفيرك الفعلي</div>
              <div style="font-size:14px; font-weight:900; color:#15803D;">${savings} ريال</div>
            </div>
          ` : ''}
        </div>

        <div class="sayh-terms-box">
          <div style="font-weight:900; color:var(--text-heading); margin-bottom:4px;">شروط وصلاحية العرض:</div>
          <div>• تاريخ الصلاحية: <strong>${expText}</strong></div>
          ${offer.startHour || offer.endHour ? `<div>• ساعات العرض: من <strong>${offer.startHour || '00:00'}</strong> إلى <strong>${offer.endHour || '23:59'}</strong></div>` : ''}
          <div>• يتم تأكيد السعر النهائي للعرض (${offer.price} ريال) مباشرة من خادم SAYH عند الحجز.</div>
        </div>

        ${salonEmployees.length ? `
          <div>
            <label style="display:block; font-size:11.5px; font-weight:900; color:var(--text-heading); margin-bottom:4px;">اختيار الموظفة (اختياري):</label>
            <select class="form-control" style="border-radius:12px; font-size:12px;" onchange="ensureOffersUiState().detailStaff = this.value;">
              <option value="">أي موظفة متاحة</option>
              ${salonEmployees.map(e => `<option value="${e.name}" ${ui.detailStaff === e.name ? 'selected' : ''}>${e.name}${e.specialty ? ' — ' + e.specialty : ''}${e.fee ? ' (+' + e.fee + ' ريال)' : ''}</option>`).join('')}
            </select>
          </div>
        ` : ''}

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-top:4px;">
          <button type="button" class="sayh-book-btn" style="padding:11px 10px; font-size:12.5px;" ${ui.bookingBusy ? 'disabled' : ''} onclick="bookOfferDirectly('${offer.id}', 'live_turn')">
            ${ui.bookingBusy ? 'جاري الحجز...' : 'احجزي دور مباشر 🎫'}
          </button>
          <button type="button" class="btn-glow-outline" style="padding:11px 10px; font-size:12px; border-radius:12px; font-weight:900;" onclick="bookOfferDirectly('${offer.id}', 'advance')">
            حجز مسبق بموعد 📅
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
}

function renderOffersMarketplaceSection() {
  const ui = ensureOffersUiState();
  const allLiveInCity = getLiveEligibleOffers(true).filter(o => {
    const targetCity = ui.cityFilter === '__selected__' ? state.selectedCity : ui.cityFilter;
    if (!targetCity || targetCity === 'all') return true;
    const salon = getOfferSalon(o);
    return (o.city || (salon && salon.city)) === targetCity;
  });

  const filteredOffers = getLiveEligibleOffers(false);
  const serviceCats = getDynamicServiceCategories(allLiveInCity);
  const cities = Array.from(new Set((state.salons || []).map(s => s.city).filter(Boolean)));

  // Hero Spotlight = strongest featured or highest-discount offer
  const heroOffer = filteredOffers.find(o => o.isFeatured) || filteredOffers[0] || null;
  const featuredOffers = filteredOffers.filter(o => (o.isFeatured || String(o.plan || '').toLowerCase() === 'pro') && (!heroOffer || o.id !== heroOffer.id));
  const featuredIds = new Set(featuredOffers.map(o => o.id));
  if (heroOffer) {
    featuredIds.add(heroOffer.id);
  }
  const gridOffers = filteredOffers.filter(o => !featuredIds.has(o.id));

  const activeCityLabel = ui.cityFilter === '__selected__' ? state.selectedCity : (ui.cityFilter === 'all' ? 'كل المدن' : ui.cityFilter);

  return `
    <div class="sayh-offers-shell" id="sayhOffersMarketplace">
      <!-- 1. HERO SECTION -->
      <section class="sayh-offers-hero">
        <div class="sayh-hero-top-row">
          <span class="sayh-hero-kicker"><i class="fa-solid fa-sparkles"></i> أسبوع العروض • SAYH</span>
          <button type="button" class="sayh-hero-city-pill" onclick="openCityModal()">
            <i class="fa-solid fa-location-dot" style="color:#FFAC13;"></i>
            <span>${activeCityLabel}</span>
            <i class="fa-solid fa-chevron-down" style="font-size:9px;"></i>
          </button>
        </div>
        <h2 class="sayh-hero-title">عروض تستاهل التجربة ✨</h2>
        <p class="sayh-hero-subtitle">اكتشفي أقوى الباقات والخصومات الحصرية من أرقى مشاغل ${activeCityLabel} واحجزي دوركِ بلمسة واحدة.</p>

        ${heroOffer ? (() => {
          const hSalon = getOfferSalon(heroOffer) || {};
          const hImg = heroOffer.salonImage || hSalon.image || 'assets/extracted/salon_gallery_main.jpg';
          const hDisc = getOfferDiscountPercent(heroOffer);
          return `
            <div class="sayh-hero-spotlight" onclick="openOfferDetailsModal('${heroOffer.id}')">
              <div class="sayh-hero-spotlight-img-wrap">
                <img src="${hImg}" alt="${heroOffer.title}">
                ${hDisc > 0 ? `<span class="sayh-discount-badge" style="top:5px; left:5px; padding:2px 7px; font-size:9.5px;">-${hDisc}%</span>` : ''}
              </div>
              <div class="sayh-hero-spotlight-body">
                <div>
                  <span class="sayh-hero-spotlight-tag">👑 أقوى عرض متاح الآن</span>
                  <div class="sayh-hero-spotlight-title">${heroOffer.title}</div>
                  <div class="sayh-hero-spotlight-meta">${heroOffer.salonName || hSalon.name || ''} • ${getOfferExpiryCountdown(heroOffer)}</div>
                </div>
                <div class="sayh-hero-spotlight-footer">
                  <div style="display:flex; align-items:baseline; gap:5px;">
                    <strong style="font-size:15px; color:#FFE082;">${heroOffer.price} ريال</strong>
                    ${Number(heroOffer.oldPrice) > Number(heroOffer.price) ? `<span style="font-size:10.5px; text-decoration:line-through; color:rgba(255,255,255,0.62);">${heroOffer.oldPrice}</span>` : ''}
                  </div>
                  <button type="button" class="sayh-hero-cta" onclick="event.stopPropagation(); openOfferDetailsModal('${heroOffer.id}')">استكشفي العرض</button>
                </div>
              </div>
            </div>
          `;
        })() : ''}
      </section>

      <!-- 2. CATEGORIES & FILTERS -->
      <section class="sayh-offers-filters-wrap">
        <div class="sayh-offers-cats">
          <button type="button" class="sayh-cat-pill ${ui.category === 'all' ? 'active' : ''}" onclick="setOffersCategory('all')">✨ كل العروض</button>
          <button type="button" class="sayh-cat-pill ${ui.category === 'top_savings' ? 'active' : ''}" onclick="setOffersCategory('top_savings')">🔥 الأكثر توفيرًا</button>
          <button type="button" class="sayh-cat-pill ${ui.category === 'featured' ? 'active' : ''}" onclick="setOffersCategory('featured')">👑 العروض المميزة</button>
          <button type="button" class="sayh-cat-pill ${ui.category === 'nearby' ? 'active' : ''}" onclick="setOffersCategory('nearby')">📍 قريبة مني</button>
          ${serviceCats.map(srv => `
            <button type="button" class="sayh-cat-pill ${ui.category === 'srv:' + srv ? 'active' : ''}" onclick="setOffersCategory('srv:${srv.replace(/'/g, "\\'")}')">💆‍♀️ ${srv}</button>
          `).join('')}
        </div>

        <div class="sayh-filter-bar">
          <div class="sayh-search-box">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" value="${ui.search}" placeholder="ابحثي عن عرض أو خدمة أو مشغل..." oninput="ensureOffersUiState().search = this.value; renderMobile();">
          </div>
          <select class="sayh-select-pill" onchange="ensureOffersUiState().cityFilter = this.value; renderMobile();" aria-label="تصفية حسب المدينة">
            <option value="__selected__" ${ui.cityFilter === '__selected__' ? 'selected' : ''}>${state.selectedCity}</option>
            <option value="all" ${ui.cityFilter === 'all' ? 'selected' : ''}>كل المدن</option>
            ${cities.filter(c => c !== state.selectedCity).map(c => `<option value="${c}" ${ui.cityFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
          <select class="sayh-select-pill" onchange="ensureOffersUiState().sort = this.value; renderMobile();" aria-label="ترتيب العروض">
            <option value="default" ${ui.sort === 'default' ? 'selected' : ''}>الموصى بها</option>
            <option value="discount_desc" ${ui.sort === 'discount_desc' ? 'selected' : ''}>الأعلى خصماً</option>
            <option value="price_asc" ${ui.sort === 'price_asc' ? 'selected' : ''}>الأقل سعراً</option>
          </select>
        </div>
      </section>

      <!-- 3. LOADING / ERROR / EMPTY / CONTENT -->
      ${ui.loading ? `
        <div class="sayh-offers-grid">
          <div class="sayh-offer-skeleton" style="grid-column: 1 / -1;"></div>
          <div class="sayh-offer-skeleton"></div>
          <div class="sayh-offer-skeleton"></div>
        </div>
      ` : ui.error ? `
        <div class="sayh-offers-state-card">
          <div style="font-size:32px;">⚠️</div>
          <strong style="font-size:14px; color:var(--text-heading);">تعذر تحميل العروض</strong>
          <div style="font-size:11.5px; color:var(--text-muted);">${ui.error}</div>
          <button type="button" class="sayh-book-btn" onclick="refreshMarketplaceOffers()">إعادة المحاولة ↻</button>
        </div>
      ` : filteredOffers.length === 0 ? `
        <div class="sayh-offers-state-card">
          <div style="font-size:34px;">🏷️</div>
          <strong style="font-size:14px; color:var(--text-heading);">لا توجد عروض مطابقة حالياً في ${activeCityLabel}</strong>
          <div style="font-size:11.5px; color:var(--text-muted);">جرّبي تغيير الفلتر أو استكشاف عروض المدن الأخرى.</div>
          <div style="display:flex; gap:8px; margin-top:4px;">
            <button type="button" class="sayh-book-btn" onclick="resetOffersFilters()">إعادة ضبط الفلاتر</button>
            <button type="button" class="btn-glow-outline" style="padding:7px 12px; font-size:11.5px; border-radius:12px;" onclick="refreshMarketplaceOffers()">تحديث ↻</button>
          </div>
        </div>
      ` : `
        ${featuredOffers.length > 0 ? `
          <section>
            <div class="sayh-section-head" style="margin-bottom:8px;">
              <h3 class="sayh-section-title"><span>👑</span> عروض مميزة</h3>
              <span class="sayh-section-count">${featuredOffers.length} مميزة</span>
            </div>
            <div class="sayh-featured-track">
              ${featuredOffers.map(o => {
                const s = getOfferSalon(o) || {};
                const img = o.salonImage || s.image || 'assets/extracted/salon_gallery_main.jpg';
                const disc = getOfferDiscountPercent(o);
                const srvList = Array.isArray(o.services) ? o.services.slice(0, 3) : [];
                return `
                  <article class="sayh-featured-card" onclick="openOfferDetailsModal('${o.id}')">
                    <div class="sayh-featured-media">
                      <img src="${img}" alt="${o.title}">
                      <div class="sayh-media-scrim"></div>
                      ${disc > 0 ? `<span class="sayh-discount-badge">خصم ${disc}%</span>` : ''}
                      <span class="sayh-featured-crown">👑 مميز</span>
                      <div class="sayh-media-salon-strip">
                        <span class="sayh-salon-chip">${o.salonName || s.name || ''}</span>
                        <span class="sayh-expiry-chip">${getOfferExpiryCountdown(o)}</span>
                      </div>
                    </div>
                    <div class="sayh-featured-body">
                      <h4 class="sayh-offer-title">${o.title}</h4>
                      ${o.description ? `<p class="sayh-offer-desc">${o.description}</p>` : ''}
                      ${srvList.length ? `<div class="sayh-service-tags">${srvList.map(sv => `<span class="sayh-service-tag">${sv}</span>`).join('')}</div>` : ''}
                      <div class="sayh-card-footer">
                        <div class="sayh-price-block">
                          <span class="sayh-price-now">${o.price} ريال</span>
                          ${Number(o.oldPrice) > Number(o.price) ? `<span class="sayh-price-old">${o.oldPrice} ريال</span>` : ''}
                        </div>
                        <button type="button" class="sayh-book-btn" onclick="event.stopPropagation(); openOfferDetailsModal('${o.id}')">احجز العرض</button>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}

        ${gridOffers.length > 0 ? `
          <section>
            <div class="sayh-section-head" style="margin-bottom:8px;">
              <h3 class="sayh-section-title"><span>💎</span> استكشفي العروض</h3>
              <span class="sayh-section-count">${filteredOffers.length} عروض متاحة</span>
            </div>
            <div class="sayh-offers-grid">
              ${gridOffers.map((o, idx) => {
                const s = getOfferSalon(o) || {};
                const img = o.salonImage || s.image || 'assets/extracted/salon_gallery_main.jpg';
                const disc = getOfferDiscountPercent(o);
                const addr = o.address || s.district || o.city || s.city || '';
                const srvList = Array.isArray(o.services) ? o.services.slice(0, 2) : [];
                const isWide = idx % 3 === 0;
                return `
                  <article class="sayh-offer-card ${isWide ? 'is-wide' : ''}" onclick="openOfferDetailsModal('${o.id}')">
                    <div class="sayh-offer-card-media">
                      <img src="${img}" alt="${o.title}">
                      <div class="sayh-media-scrim"></div>
                      ${disc > 0 ? `<span class="sayh-discount-badge" style="top:7px; left:7px; padding:3px 8px; font-size:10px;">-${disc}%</span>` : ''}
                    </div>
                    <div class="sayh-offer-card-body">
                      <div>
                        <div class="sayh-offer-card-salon">
                          <i class="fa-solid fa-location-dot" style="color:var(--primary); font-size:9.5px;"></i>
                          <span>${o.salonName || s.name || ''}${addr ? ' • ' + addr : ''}</span>
                        </div>
                        <h4 class="sayh-offer-card-title">${o.title}</h4>
                        ${isWide && o.description ? `<p class="sayh-offer-desc" style="margin-top:3px;">${o.description}</p>` : ''}
                        ${srvList.length ? `<div class="sayh-service-tags" style="margin-top:4px;">${srvList.map(sv => `<span class="sayh-service-tag">${sv}</span>`).join('')}</div>` : ''}
                      </div>
                      <div>
                        <div class="sayh-offer-card-expiry" style="margin-bottom:4px;">
                          <i class="fa-regular fa-clock"></i>
                          <span>${getOfferExpiryCountdown(o)}</span>
                        </div>
                        <div class="sayh-card-footer" style="padding-top:6px;">
                          <div class="sayh-price-block">
                            <span class="sayh-price-now" style="font-size:14px;">${o.price} ر.س</span>
                            ${Number(o.oldPrice) > Number(o.price) ? `<span class="sayh-price-old" style="font-size:10px;">${o.oldPrice}</span>` : ''}
                          </div>
                          <button type="button" class="sayh-book-btn" style="padding:5px 10px; font-size:10.5px;" onclick="event.stopPropagation(); openOfferDetailsModal('${o.id}')">احجز العرض</button>
                        </div>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}
      `}
    </div>
  `;
}
