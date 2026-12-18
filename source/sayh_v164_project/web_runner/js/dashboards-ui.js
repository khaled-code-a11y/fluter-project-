// Dashboards Renderer: Salon Reception Tablet & Application Owner Admin Dashboard
// Frame 16: 16 · الاستقبال — تفاصيل الهدية (1280x720 Horizontal 3-Column Physical Layout: Menu [Left] | Details [Center] | Bookings [Right])

// ── Helper: map service name → asset image path ──────────────────────────────
function getReceptionServicePhoto(srv) {
  if (srv && srv.image) return srv.image;
  const n = (srv && srv.name) ? srv.name : (typeof srv === 'string' ? srv : '');
  if (n.includes('منكير') || n.includes('أظافر') || n.includes('مناكير')) return 'assets/extracted/service_manicure.jpg';
  if (n.includes('بدكير') || n.includes('قدم')) return 'assets/extracted/service_pedicure.jpg';
  if (n.includes('سبا') || n.includes('مساج') || n.includes('استرخاء')) return 'assets/extracted/service_spa.jpg';
  if (n.includes('صبغ') || n.includes('تفتيح') || n.includes('لون')) return 'assets/extracted/service_dye.jpg';
  if (n.includes('قص') || n.includes('شعر') || n.includes('كيرا') || n.includes('تسريح')) return 'assets/extracted/service_haircut.jpg';
  if (n.includes('مكياج') || n.includes('سهرة') || n.includes('عناية') || n.includes('بشرة')) return 'assets/extracted/service_spa.jpg';
  return 'assets/extracted/service_haircut.jpg';
}

// ── Helper: get YYYY-MM-DD in Egypt local timezone (Africa/Cairo) ───────────
function getCairoDateString(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return getCairoDateString();
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d);
}

// ── Helper: format Date → Arabic readable string (timezone-safe) ───────────────
function formatReceptionDate(d) {
  const days = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return `${days[d.getUTCDay()]} ${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
}

// ── Initialise reception date in state if missing (Africa/Cairo) ─────────────
if (!state.receptionDate) {
  state.receptionDate = getCairoDateString();
}

function navigateReceptionDate(delta) {
  const parts = (state.receptionDate || getCairoDateString()).split('-').map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + delta, 12, 0, 0));
  state.receptionDate = getCairoDateString(d);
  renderReceptionDashboard();
}

function isBookingEligibleForApproval(b) {
  return !!(b && (b.status === 'pending' || b.status === 'pending_approval'));
}

function renderReceptionDashboard() {
  const t = document.getElementById('tabletScreen');
  if (!t) return;

  const activeId = state.activeOperatorSalonId || 'taj_al_aroos';
  const currentSalon = (state.salons || []).find(s => s.id === activeId) || state.salons[0] || {
    id: 'taj_al_aroos',
    name: 'تاج العروس',
    city: 'الخرج',
    district: 'حي الخزامى',
    plan: 'pro',
    badge: '👑',
    phone: '0551100221',
    lat: 24.1485,
    lng: 47.3090,
    mapUrl: 'https://maps.google.com/?q=24.1485,47.3090',
    hours: '1:00 م - 10:00 م'
  };

  // ── Date navigation (Africa/Cairo local date) ──────────────────────────────
  if (!state.receptionDate) state.receptionDate = getCairoDateString();
  const selDateStr = state.receptionDate;
  const selDateObj  = new Date(selDateStr + 'T12:00:00Z');
  const todayStr    = getCairoDateString();

  // All bookings for this salon (hide gifts that have not been accepted by recipient or were rejected)
  const allSalonBookings = (state.receptionBookings || []).filter(b => {
    if ((b.salonId || 'taj_al_aroos') !== currentSalon.id) return false;
    if (b.isGift && (b.status === 'pending_recipient' || b.status === 'cancelled' || b.status === 'rejected' || b.recipientApproved === false)) {
      return false;
    }
    return true;
  });

  // Strictly filter by ACTUAL Appointment Date (never Created At!), with legacy fallback only when no appointment date exists
  const getBookingAppointmentDate = (b) => {
    if (b.appointmentIsoDate && /^\d{4}-\d{2}-\d{2}$/.test(b.appointmentIsoDate)) return b.appointmentIsoDate;
    if (b.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(b.isoDate)) return b.isoDate;
    if (b.createdAt) return getCairoDateString(b.createdAt);
    return todayStr;
  };
  const salonBookings = allSalonBookings
    .filter(b => getBookingAppointmentDate(b) === selDateStr)
    .sort((a, b) => (a.startMinute ?? 9999) - (b.startMinute ?? 9999) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const displayList = salonBookings;

  const selectedItem = displayList.find(x => x.id === state.selectedReceptionItem || x.code === state.selectedReceptionItem || String(x.id) === String(state.selectedReceptionItem)) || displayList[0] || null;

  const filteredList = displayList.filter(b => {
    if (state.receptionFilter === 'bookings') return !b.isGift;
    if (state.receptionFilter === 'offers') return !b.isGift && !!b.offerId;
    if (state.receptionFilter === 'gifts') return b.isGift;
    return true;
  });
  const totalBookingsCount = displayList.filter(x => !x.isGift).length;
  const totalGiftsCount    = displayList.filter(x => x.isGift).length;
  const opUnread = (state.notifications || []).filter(n => n.recipientRole === 'operator' && (!n.recipientSalonId || n.recipientSalonId === currentSalon.id) && !n.read).length;

  t.innerHTML = `
    <div style="display: flex; flex-direction: column; height: 100%; width: 100%; background: #FAF3F0; overflow: hidden; box-sizing: border-box; font-family: 'Tajawal', sans-serif;">
      
      <!-- Top Reception Header Banner (Image 2 Exact Asset with Interactive Buttons) -->
      <div class="reception-header-banner" style="position: relative; width: 100%; height: 62px; flex-shrink: 0; overflow: hidden; border-bottom: 1px solid #F4E2E7; box-shadow: 0 2px 10px rgba(255, 120, 60, 0.08); line-height: 0;">
        <!-- Exact Image 2 Banner Background -->
        <img src="assets/extracted/reception_header_image2.png" alt="لوحة الاستقبال — إدارة الحجوزات والأدوار" style="width: 100%; height: 100%; object-fit: fill; display: block;">

        <!-- 1. Interactive Notification Bell Button Overlay -->
        <button type="button" class="btn-reception-header-notif" onclick="openNotificationsModal('operator')" aria-label="عرض الإشعارات والتنبيهات" title="الإشعارات والتنبيهات"
          style="position: absolute; right: 10.7%; top: 10%; width: 6.2%; height: 80%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease; z-index: 5; display: flex; align-items: center; justify-content: center;"
          onmouseenter="this.style.boxShadow='0 0 14px rgba(255, 120, 0, 0.6)'; this.style.backgroundColor='rgba(255, 255, 255, 0.18)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span id="receptionNotifBadge" style="display: ${opUnread > 0 ? 'inline-flex' : 'none'}; position: absolute; top: 3px; right: 3px; background: #EF4444; color: white; border-radius: 50%; min-width: 16px; height: 16px; font-size: 9.5px; font-weight: 900; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.3); border: 1.5px solid white;">${opUnread > 9 ? '9+' : opUnread}</span>
          <span style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); border: 0;">الإشعارات</span>
        </button>

        <!-- 2. Interactive Storefront / Salon Selector Button Overlay (Image: media_1795959677449_7e3a13a6.png) -->
        <button type="button" class="btn-reception-header-store" onclick="openSalonSwitcherModal()" aria-label="تبديل لوحة المشغل (${currentSalon.name})" title="${state.isTestingMode ? 'تبديل لوحة المشغل (وضع الاختبار 🧪)' : currentSalon.name}"
          style="position: absolute; right: 0.8%; top: 10%; width: 9.9%; height: 80%; border: none; background: transparent; cursor: pointer; border-radius: 22px; outline: none; transition: all 0.2s ease; z-index: 5;"
          onmouseenter="this.style.boxShadow='0 0 14px rgba(255, 120, 0, 0.6)'; this.style.backgroundColor='rgba(255, 255, 255, 0.18)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); border: 0;">${currentSalon.name}</span>
        </button>

        <!-- Active Salon Identity Pill (Reflecting current active workshop) -->
        <div style="position: absolute; right: 17.6%; top: 13%; height: 74%; display: flex; align-items: center; gap: 7px; background: rgba(255, 255, 255, 0.95); border: 1.5px solid #FFD4C2; padding: 0 12px; border-radius: 20px; font-size: 12px; font-weight: 900; color: #3A0A1C; box-shadow: 0 2px 8px rgba(0,0,0,0.06); cursor: ${state.isTestingMode ? 'pointer' : 'default'}; z-index: 4;" ${state.isTestingMode ? 'onclick="openSalonSwitcherModal()" title="اضغط لتبديل لوحة المشغل (وضع الاختبار 🧪)"' : ''}>
          <span style="font-size: 13px;">${currentSalon.badge || '🏬'}</span>
          <span style="max-width: 130px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${currentSalon.name}</span>
          <span style="font-size: 10px; color: #8A526E; font-weight: 700;">(${currentSalon.city})</span>
          ${state.isTestingMode ? '<span style="background: #FFEDD5; color: #C2410C; font-size: 9.5px; font-weight: 900; padding: 1px 6px; border-radius: 6px;">اختبار 🧪</span>' : ''}
        </div>
      </div>

      <!-- Main 3-Column Horizontal Grid (PHYSICAL ORDER: Left -> Center -> Right) -->
      <div style="display: flex; flex-direction: row; direction: ltr; flex: 1; gap: 14px; padding: 12px 16px 14px 16px; overflow: hidden; box-sizing: border-box;">

        <!-- 1. LEFT COLUMN: Menu Sidebar (مجموعة القائمة اليسرى) -->
        <div style="direction: rtl; width: 175px; background: rgba(255,255,255,0.92); border: 1.5px solid #F6DDE4; border-radius: 22px; padding: 14px 10px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 18px rgba(120,40,75,0.05); flex-shrink: 0;">
          <div>
            <!-- Active Salon Summary Card in Sidebar -->
            <div style="background: linear-gradient(135deg, #FFF6F8 0%, #FFEDF2 100%); border: 1.5px solid #F9D5DF; border-radius: 16px; padding: 9px 8px; margin-bottom: 10px; text-align: center; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
              <div style="font-size: 10px; color: #9D174D; font-weight: 800; margin-bottom: 2px;">لوحة تحكم المشغل</div>
              <strong style="font-size: 13px; color: #2D0C1E; display: flex; align-items: center; justify-content: center; gap: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                <span>${currentSalon.badge || '🏬'}</span>
                <span>${currentSalon.name}</span>
              </strong>
              <div style="font-size: 10px; color: #8A526E; margin-top: 1px;">${currentSalon.city} • ${(currentSalon.plan || 'VIP').toUpperCase()}</div>
              ${state.isTestingMode ? `
                <button type="button" onclick="openSalonSwitcherModal()" style="margin-top: 6px; width: 100%; border: 1px dashed #FFAC13; background: #FFF7ED; color: #C2410C; font-size: 10px; font-weight: 900; padding: 3px 6px; border-radius: 8px; cursor: pointer; transition: all 0.2s;" onmouseenter="this.style.background='#FFEDD5'" onmouseleave="this.style.background='#FFF7ED'">
                  <i class="fa-solid fa-store"></i> تبديل المشغل ˅
                </button>
              ` : ''}
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${[
                { id: 'bookings', icon: 'fa-regular fa-calendar-check', label: 'الحجوزات' },
                { id: 'queue', icon: 'fa-solid fa-layer-group', label: 'إدارة الأدوار' },
                { id: 'offers', icon: 'fa-solid fa-tags', label: 'العروض التسويقية' },
                { id: 'reports', icon: 'fa-solid fa-chart-column', label: 'التقارير وفرص سيح' },
                { id: 'portfolio', icon: 'fa-regular fa-images', label: 'معرض الأعمال' },
                { id: 'info', icon: 'fa-solid fa-location-dot', label: 'الموقع والبيانات' },
                { id: 'staff', icon: 'fa-regular fa-user', label: 'الموظفات' },
                { id: 'services', icon: 'fa-solid fa-spa', label: 'الخدمات والأسعار' },
                { id: 'packages', icon: 'fa-solid fa-crown', label: 'باقات سيح' },
                { id: 'settings', icon: 'fa-solid fa-gear', label: 'الإعدادات والباقة' }
              ].map(tab => `
                <div onclick="state.receptionTab='${tab.id}'; if('${tab.id}'==='reports'){ fetchSalonReportsApi('${currentSalon.id}'); } renderReceptionDashboard();" style="display: flex; align-items: center; gap: 9px; padding: 8px 12px; border-radius: 14px; cursor: pointer; font-size: 12px; font-weight: 800; transition: all 0.2s; ${state.receptionTab === tab.id ? 'background: linear-gradient(135deg, #FFAC13 0%, #FF4900 100%); color: white; box-shadow: 0 4px 12px rgba(255,73,0,0.32);' : 'color: #63394D; background: transparent;'}">
                  <i class="${tab.icon}" style="font-size: 13px;"></i>
                  <span>${tab.label}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Bottom Spa Lilies and Candle Decoration (Frame 16: Asset / spa-decoration) -->
          <div style="margin-top: 10px; border-radius: 18px; overflow: hidden; height: 160px; box-shadow: 0 4px 12px rgba(120,40,75,0.08);">
            <img src="assets/extracted/decor_spa_flowers.jpg" alt="Spa Decor" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        </div>

        <!-- 2. CENTER COLUMN: Gift Details Panel (مجموعة تفاصيل الهدية) -->
        <div style="direction: rtl; flex: 1.4; background: linear-gradient(180deg, #FFFFFF 0%, #FFF8F6 100%); border: 1.5px solid #F6DDE4; border-radius: 22px; padding: 16px 20px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 22px rgba(120,40,75,0.06); overflow-y: auto;">
          
          ${state.receptionTab === 'portfolio' ? `
            <!-- Operator Portfolio Management View (معرض أعمال المشغل) -->
            ${(() => {
              const pfUsage = getSalonUsageClient(currentSalon.id);
              const hasLimit = pfUsage.portfolioImagesLimit !== null && pfUsage.portfolioImagesLimit !== undefined;
              const imgLimitReached = !pfUsage.isLoadingUsage && !pfUsage.hasSyncError && (pfUsage.isExpired || (hasLimit && pfUsage.portfolioImagesUsed >= pfUsage.portfolioImagesLimit));
              const nearLimit = !imgLimitReached && !pfUsage.isLoadingUsage && hasLimit && pfUsage.portfolioImagesRemaining === 1;
              return `
            <div style="flex: 1; display: flex; flex-direction: column; height: 100%;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; flex-wrap: wrap;">
                <div>
                  <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin: 0 0 3px 0; display: flex; align-items: center; gap: 8px;">
                    <i class="fa-regular fa-images" style="color: var(--primary);"></i>
                    <span>معرض الأعمال والخدمات المصورة</span>
                    <span style="font-size: 10.5px; background: ${imgLimitReached ? '#FEE2E2' : (nearLimit ? '#FEF3C7' : '#FCE7F3')}; color: ${imgLimitReached ? '#B91C1C' : (nearLimit ? '#B45309' : '#9D174D')}; padding: 2px 8px; border-radius: 10px; font-weight: 900;">
                      ${pfUsage.isLoadingUsage ? 'جاري التحميل...' : (pfUsage.hasSyncError ? 'تعذر التحميل' : `${pfUsage.portfolioImagesUsed} / ${hasLimit ? pfUsage.portfolioImagesLimit : '∞'} صور`)}
                    </span>
                  </h3>
                  <div style="font-size: 11.5px; color: var(--text-muted);">إدارة صور وفيديوهات أعمال مشغلكم (المحتوى يخضع لمراجعة واعتماد الإدارة قبل النشر)</div>
                </div>
                <div style="display:flex; gap:6px; align-items:center;">
                  ${imgLimitReached ? `
                    <button type="button" class="btn-glow-outline" onclick="openPortfolioLimitUpgradeDialog('${currentSalon.id}')" style="padding: 7px 12px; font-size: 11.5px; font-weight: 800; border-radius: 12px;">
                      ترقية الباقة 🚀
                    </button>
                  ` : ''}
                  <button type="button" class="btn-glow" onclick="${imgLimitReached ? `openPortfolioLimitUpgradeDialog('${currentSalon.id}')` : `openAddPortfolioModal()`}" style="padding: 8px 16px; font-size: 12px; font-weight: 800; border-radius: 12px; display: flex; align-items: center; gap: 6px; cursor: pointer; ${imgLimitReached ? 'opacity:0.88;' : ''}">
                    <i class="${imgLimitReached ? 'fa-solid fa-lock' : 'fa-solid fa-circle-plus'}"></i>
                    <span>إضافة عمل جديد</span>
                  </button>
                </div>
              </div>
              ${pfUsage.hasSyncError ? `
                <div style="background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                  <span>⚠️ تعذر تحميل حدود الباقة الحالية من الخادم.</span>
                  <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 10.5px;" onclick="syncInitialState()">إعادة المحاولة ↻</button>
                </div>
              ` : nearLimit ? `
                <div style="background: #FFFBEB; border: 1px solid #FDE68A; color: #B45309; border-radius: 12px; padding: 7px 12px; font-size: 11px; font-weight: 800; margin-bottom: 10px;">
                  💡 تبقّت مساحة لصورة واحدة فقط في باقة ${pfUsage.planName} (${pfUsage.portfolioImagesUsed} / ${pfUsage.portfolioImagesLimit} صور).
                </div>
              ` : ''}`;
            })()}

              <!-- Filter Pills for Operator: الكل | قيد المراجعة | معتمدة | مرفوضة -->
              ${(() => {
                const salonId = currentSalon.id;
                const myItems = (state.portfolio || []).filter(item => item.salonId === salonId);
                const pendingCount = myItems.filter(i => i.status === 'pending').length;
                const approvedCount = myItems.filter(i => i.status === 'approved').length;
                const rejectedCount = myItems.filter(i => i.status === 'rejected').length;

                const filtered = myItems.filter(i => {
                  if (state.portfolioFilter === 'pending') return i.status === 'pending';
                  if (state.portfolioFilter === 'approved') return i.status === 'approved';
                  if (state.portfolioFilter === 'rejected') return i.status === 'rejected';
                  return true;
                });

                return `
                  <div style="display: flex; gap: 6px; margin-bottom: 12px; align-items: center;">
                    <button type="button" class="btn-filter-pill ${state.portfolioFilter === 'all' ? 'active' : ''}" onclick="state.portfolioFilter='all'; renderReceptionDashboard();" style="padding: 5px 12px; font-size: 11px; border-radius: 12px; border: 1px solid #F1D2DB; background: ${state.portfolioFilter === 'all' ? '#72082B' : 'white'}; color: ${state.portfolioFilter === 'all' ? 'white' : '#63394D'}; cursor: pointer; font-weight: 800;">
                      الكل (${myItems.length})
                    </button>
                    <button type="button" class="btn-filter-pill ${state.portfolioFilter === 'pending' ? 'active' : ''}" onclick="state.portfolioFilter='pending'; renderReceptionDashboard();" style="padding: 5px 12px; font-size: 11px; border-radius: 12px; border: 1px solid #FDE68A; background: ${state.portfolioFilter === 'pending' ? '#D97706' : '#FFFBEB'}; color: ${state.portfolioFilter === 'pending' ? 'white' : '#B45309'}; cursor: pointer; font-weight: 800;">
                      ⏳ قيد المراجعة (${pendingCount})
                    </button>
                    <button type="button" class="btn-filter-pill ${state.portfolioFilter === 'approved' ? 'active' : ''}" onclick="state.portfolioFilter='approved'; renderReceptionDashboard();" style="padding: 5px 12px; font-size: 11px; border-radius: 12px; border: 1px solid #BBF7D0; background: ${state.portfolioFilter === 'approved' ? '#15803D' : '#F0FDF4'}; color: ${state.portfolioFilter === 'approved' ? 'white' : '#15803D'}; cursor: pointer; font-weight: 800;">
                      ✔ معتمد (${approvedCount})
                    </button>
                    <button type="button" class="btn-filter-pill ${state.portfolioFilter === 'rejected' ? 'active' : ''}" onclick="state.portfolioFilter='rejected'; renderReceptionDashboard();" style="padding: 5px 12px; font-size: 11px; border-radius: 12px; border: 1px solid #FECACA; background: ${state.portfolioFilter === 'rejected' ? '#DC2626' : '#FEF2F2'}; color: ${state.portfolioFilter === 'rejected' ? 'white' : '#B91C1C'}; cursor: pointer; font-weight: 800;">
                      ✖ مرفوض (${rejectedCount})
                    </button>
                  </div>

                  <div style="flex: 1; overflow-y: auto; padding-left: 4px;">
                    ${filtered.length === 0 ? `
                      <div style="text-align: center; padding: 40px 10px; background: white; border-radius: 16px; border: 1px dashed #F1D2DB;">
                        <i class="fa-regular fa-images" style="font-size: 32px; color: #D1A5B8; margin-bottom: 8px;"></i>
                        <div style="font-size: 13px; font-weight: 800; color: #4B071D;">لا يوجد أعمال في هذا التصنيف حالياً</div>
                        <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">اضغط على "إضافة عمل جديد" لإضافة صورة أو فيديو لأعمال المشغل</div>
                      </div>
                    ` : `
                      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                        ${filtered.map(item => `
                          <div style="background: white; border: 1px solid #F1D2DB; border-radius: 14px; padding: 10px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
                            <div style="position: relative; width: 100%; height: 110px; border-radius: 10px; overflow: hidden; margin-bottom: 8px; background: #F8FAFC; cursor: pointer;" onclick="openPortfolioLightbox('${item.id}')">
                              <img src="${item.thumbnail || item.url}" style="width: 100%; height: 100%; object-fit: cover;">
                              ${item.type === 'video' ? `
                                <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center;">
                                  <div style="width: 32px; height: 32px; border-radius: 50%; background: #E11D48; color: white; display: flex; align-items: center; justify-content: center; font-size: 13px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
                                    <i class="fa-solid fa-play"></i>
                                  </div>
                                </div>
                              ` : ''}
                              <span style="position: absolute; top: 6px; right: 6px; background: rgba(20,5,15,0.78); color: white; font-size: 9.5px; padding: 2px 7px; border-radius: 6px; font-weight: 800; display: flex; align-items: center; gap: 4px;">
                                ${item.type === 'video' ? '<i class="fa-solid fa-film" style="color:#F43F5E;"></i> فيديو' : '<i class="fa-regular fa-image"></i> صورة'}
                                ${item.sourceType === 'upload' ? '• <i class="fa-solid fa-cloud-arrow-up" style="color:#38BDF8;" title="مرفوع من الجهاز"></i>' : ''}
                              </span>
                            </div>

                            <div>
                              <div style="font-size: 12.5px; font-weight: 900; color: #2D0C1E; margin-bottom: 4px; line-height: 1.4;">${item.title}</div>
                              <div style="margin-bottom: 8px;">
                                ${item.status === 'approved' ? `
                                  <span class="badge-portfolio-approved"><i class="fa-solid fa-circle-check"></i> معتمد ومنشور للعامة</span>
                                ` : item.status === 'rejected' ? `
                                  <span class="badge-portfolio-rejected"><i class="fa-solid fa-circle-xmark"></i> مرفوض</span>
                                  ${item.rejectionReason ? `<div style="font-size: 10.5px; color: #DC2626; margin-top: 3px; font-weight: 700;">السبب: ${item.rejectionReason}</div>` : ''}
                                ` : `
                                  <span class="badge-portfolio-pending"><i class="fa-solid fa-hourglass-half"></i> تحت مراجعة الإدارة (Pending)</span>
                                `}
                              </div>
                            </div>

                            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #FDF0F3; padding-top: 6px; margin-top: 4px;">
                              <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 11px; border-radius: 8px;" onclick="openPortfolioLightbox('${item.id}')">
                                <i class="fa-solid fa-magnifying-glass-plus"></i> معاينة
                              </button>
                              <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 11px; border-radius: 8px; color: #DC2626; border-color: #FECACA;" onclick="deletePortfolioItem('${item.id}')" title="حذف هذا العمل">
                                <i class="fa-solid fa-trash-can"></i> حذف
                              </button>
                            </div>
                          </div>
                        `).join('')}
                      </div>
                    `}
                  </div>
                `;
              })()}
            </div>
          ` : state.receptionTab === 'queue' ? `
            <!-- Queue Management View (Enhanced with States, Skip/Restore, Start/Complete & Stats) -->
            ${(() => {
              const salonTurns = (state.receptionBookings || []).filter(x => !x.isGift && (x.salonId || 'taj_al_aroos') === currentSalon.id);
              const waitingTurns = salonTurns.filter(x => x.status === 'confirmed').sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999));
              const currentTurn = salonTurns.find(x => x.status === 'in_service') || null;
              const skippedTurns = salonTurns.filter(x => x.status === 'skipped').sort((a, b) => (a.turnNumber || 9999) - (b.turnNumber || 9999));
              const completedTurns = salonTurns.filter(x => x.status === 'completed');
              const cancelledTurns = salonTurns.filter(x => x.status === 'cancelled' || x.status === 'rejected');
              const pendingApprovalTurns = salonTurns.filter(x => x.status === 'pending_approval');

              const qFilter = state.receptionQueueFilter || 'all';
              let listToShow = salonTurns.slice().sort((a, b) => {
                const rank = s => s === 'in_service' ? 0 : (s === 'confirmed' ? 1 : (s === 'skipped' ? 2 : (s === 'pending_approval' ? 3 : 4)));
                const rDiff = rank(a.status) - rank(b.status);
                if (rDiff !== 0) return rDiff;
                return (a.turnNumber || 9999) - (b.turnNumber || 9999);
              });
              if (qFilter === 'waiting') listToShow = waitingTurns;
              else if (qFilter === 'current') listToShow = currentTurn ? [currentTurn] : [];
              else if (qFilter === 'skipped') listToShow = skippedTurns;
              else if (qFilter === 'completed') listToShow = completedTurns;
              else if (qFilter === 'cancelled') listToShow = cancelledTurns;

              const currentDisplayNum = currentTurn ? currentTurn.turnNumber : (waitingTurns[0] ? waitingTurns[0].turnNumber : '—');
              const qSnap = (state.salonQueueSnapshots && state.salonQueueSnapshots[currentSalon.id]) || {};
              const activeSess = qSnap.activeSession || (state.queueSessions || []).find(s => s.salonId === currentSalon.id && s.status === 'active') || { startNumber: 1, lastIssuedNumber: 0 };
              const activeWaitingCount = salonTurns.filter(b => ['in_service', 'confirmed', 'pending', 'pending_approval', 'skipped'].includes(b.status) && (!b.queueSessionId || b.queueSessionId === activeSess.id)).length;

              return `
              <div style="flex: 1; display: flex; flex-direction: column;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
                  <div>
                    <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin: 0;">إدارة عداد الأدوار المباشرة والنداء</h3>
                    <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">
                      الدورة النشطة: بداية الترقيم <strong>#${activeSess.startNumber || 1}</strong> •
                      آخر دور صادر: <strong>${activeSess.lastIssuedNumber > 0 ? `#${activeSess.lastIssuedNumber}` : 'لم يصدر دور بعد'}</strong>
                    </div>
                  </div>
                  <button type="button" class="btn-glow-outline" style="padding: 6px 12px; font-size: 11px; border-radius: 10px; cursor: pointer;" onclick="openResetQueueModal('${currentSalon.id}', ${activeWaitingCount})">
                    🔄 إعادة ضبط الأدوار – Reset Queue
                  </button>
                </div>

                <!-- Dynamic Queue KPIs -->
                <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin-bottom: 12px; text-align: center;">
                  <div style="background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 6px 4px;">
                    <div style="font-size: 9.5px; color: #8A526E; font-weight: 800;">الإجمالي</div>
                    <strong style="font-size: 14px; color: #2D0C1E;">${salonTurns.length}</strong>
                  </div>
                  <div style="background: #FEF3C7; border: 1px solid #FDE68A; border-radius: 12px; padding: 6px 4px;">
                    <div style="font-size: 9.5px; color: #92400E; font-weight: 800;">منتظر</div>
                    <strong style="font-size: 14px; color: #B45309;">${waitingTurns.length}</strong>
                  </div>
                  <div style="background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 12px; padding: 6px 4px;">
                    <div style="font-size: 9.5px; color: #9A3412; font-weight: 800;">الحالي</div>
                    <strong style="font-size: 14px; color: var(--primary);">${currentTurn ? 1 : 0}</strong>
                  </div>
                  <div style="background: #FFEDD5; border: 1px solid #FED7AA; border-radius: 12px; padding: 6px 4px;">
                    <div style="font-size: 9.5px; color: #C2410C; font-weight: 800;">متخطى</div>
                    <strong style="font-size: 14px; color: #EA580C;">${skippedTurns.length}</strong>
                  </div>
                  <div style="background: #DCFCE7; border: 1px solid #86EFAC; border-radius: 12px; padding: 6px 4px;">
                    <div style="font-size: 9.5px; color: #166534; font-weight: 800;">مكتمل</div>
                    <strong style="font-size: 14px; color: #15803D;">${completedTurns.length}</strong>
                  </div>
                  <div style="background: #FEE2E2; border: 1px solid #FECACA; border-radius: 12px; padding: 6px 4px;">
                    <div style="font-size: 9.5px; color: #991B1B; font-weight: 800;">ملغي</div>
                    <strong style="font-size: 14px; color: #DC2626;">${cancelledTurns.length}</strong>
                  </div>
                </div>

                <!-- Current Serving Control Card -->
                <div style="background: #FFF7ED; border: 1.5px solid #FED7AA; border-radius: 18px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 10px;">
                  <div>
                    <div style="font-size: 11px; color: #9A3412; font-weight: 800;">${currentTurn ? 'الدور الحالي قيد الخدمة ✨' : 'الرقم المخدوم حالياً'}</div>
                    <div style="display: flex; align-items: baseline; gap: 8px;">
                      <strong style="font-size: 30px; color: var(--primary); line-height: 1.1;">#${currentDisplayNum || '—'}</strong>
                      ${currentTurn ? `<span style="font-size: 12px; font-weight: 800; color: #2D0C1E;">${currentTurn.customerName || 'عميلة'} • ${currentTurn.code || ''}</span>` : ''}
                    </div>
                    ${currentTurn ? `<div style="font-size: 11px; color: #63394D; font-weight: 700;">${(currentTurn.servicesList || []).map(s => s.name).join(' + ') || currentTurn.service || ''}</div>` : ''}
                  </div>
                  <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                    ${currentTurn ? `
                      <button class="btn-glow" style="padding: 8px 14px; font-size: 12px; background: linear-gradient(135deg, #16A34A, #15803D);" onclick="completeQueueTurnInReception('${currentTurn.id}')">
                        <i class="fa-solid fa-check-double"></i> إنهاء الخدمة
                      </button>
                      <button class="btn-glow-outline" style="padding: 8px 12px; font-size: 12px;" onclick="skipBookingInReception('${currentTurn.id}')">
                        ⏭️ تخطي مؤقت
                      </button>
                    ` : waitingTurns[0] ? `
                      <button class="btn-glow" style="padding: 8px 16px; font-size: 12px;" onclick="startQueueTurnInReception('${waitingTurns[0].id}')">
                        <i class="fa-solid fa-play"></i> بدء خدمة التالي (#${waitingTurns[0].turnNumber})
                      </button>
                    ` : `
                      <button class="btn-glow" style="padding: 8px 16px; font-size: 12px;" onclick="advanceQueueInReception()">
                        <i class="fa-solid fa-bell"></i> نداء التالي
                      </button>
                    `}
                  </div>
                </div>

                <!-- Status Filter Pills -->
                <div style="display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap;">
                  ${[
                    { id: 'all', label: `الكل (${salonTurns.length})` },
                    { id: 'waiting', label: `منتظر (${waitingTurns.length})` },
                    { id: 'current', label: `الحالي (${currentTurn ? 1 : 0})` },
                    { id: 'skipped', label: `متخطى (${skippedTurns.length})` },
                    { id: 'completed', label: `مكتمل (${completedTurns.length})` },
                    { id: 'cancelled', label: `ملغي (${cancelledTurns.length})` }
                  ].map(f => `
                    <button type="button" onclick="state.receptionQueueFilter='${f.id}'; renderReceptionDashboard();"
                      style="padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 800; cursor: pointer; border: 1px solid ${qFilter === f.id ? '#FF5500' : '#F1D2DB'}; background: ${qFilter === f.id ? 'linear-gradient(135deg, #FFAC13, #FF4900)' : 'white'}; color: ${qFilter === f.id ? 'white' : '#63394D'};">
                      ${f.label}
                    </button>
                  `).join('')}
                </div>

                <!-- Organized Queue List -->
                <div style="display: flex; flex-direction: column; gap: 7px; overflow-y: auto; max-height: 290px;">
                  ${listToShow.length === 0 ? `
                    <div style="text-align: center; padding: 24px; color: #8A526E; font-size: 12.5px; font-weight: 700; background: white; border-radius: 14px; border: 1px dashed #F1D2DB;">
                      لا توجد أدوار في هذه القائمة حالياً
                    </div>
                  ` : listToShow.map(b => {
                    const waitingIdx = waitingTurns.findIndex(w => w.id === b.id);
                    const estWait = b.status === 'confirmed' && waitingIdx >= 0 ? `الانتظار: ~${(waitingIdx + (currentTurn ? 1 : 0)) * 15} د` : '';
                    const srvText = (b.servicesList && b.servicesList.length) ? b.servicesList.map(s => s.name).join(' + ') : (b.service || 'خدمة');
                    const badgeStyle = b.status === 'in_service'
                      ? 'background:#FFF7ED; color:#C2410C; border:1px solid #FDBA74;'
                      : (b.status === 'confirmed'
                        ? 'background:#DCFCE7; color:#15803D; border:1px solid #86EFAC;'
                        : (b.status === 'skipped'
                          ? 'background:#FFEDD5; color:#9A3412; border:1px solid #FED7AA;'
                          : (b.status === 'completed'
                            ? 'background:#E0F2FE; color:#0369A1; border:1px solid #BAE6FD;'
                            : (b.status === 'cancelled' || b.status === 'rejected'
                              ? 'background:#FEE2E2; color:#991B1B; border:1px solid #FECACA;'
                              : 'background:#FEF3C7; color:#B45309; border:1px solid #FDE68A;'))));
                    const statusAr = b.status === 'in_service' ? 'Current • قيد الخدمة' : (b.status === 'confirmed' ? 'Waiting • منتظر' : (b.status === 'skipped' ? 'Skipped • متخطى مؤقتاً' : (b.status === 'completed' ? 'Completed • مكتمل' : (b.status === 'cancelled' || b.status === 'rejected' ? 'Cancelled • ملغي' : 'بانتظار الموافقة'))));

                    return `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: ${b.status === 'in_service' ? '#FFFBF5' : 'white'}; border: 1.5px solid ${b.status === 'in_service' ? '#FB923C' : '#F1D2DB'}; border-radius: 14px; gap: 8px;">
                      <div style="min-width: 0; flex: 1;">
                        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                          <span style="font-size: 13px; font-weight: 900; color: #FF5500;">دور #${b.turnNumber || b.id}</span>
                          <span style="font-size: 11px; font-weight: 800; color: #4B071D;">${b.code || ('#' + b.id)}</span>
                          <strong style="font-size: 12.5px; color: #2D0C1E;">${b.customerName || 'عميلة'}</strong>
                          <span style="font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 8px; ${badgeStyle}">${statusAr}</span>
                        </div>
                        <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                          ${srvText} • ${b.time || 'دور مباشر'} ${estWait ? `• <span style="color:#B45309; font-weight:800;">${estWait}</span>` : ''}
                        </div>
                      </div>
                      <div style="display: flex; gap: 5px; flex-shrink: 0; flex-wrap: wrap;">
                        ${isBookingEligibleForApproval(b) ? `<button class="btn-glow" style="padding: 5px 10px; font-size: 10.5px;" onclick="approveBookingInReception('${b.id}')">قبول وتأكيد</button>` : ''}
                        ${b.status === 'confirmed' ? `
                          <button class="btn-glow" style="padding: 5px 10px; font-size: 10.5px;" onclick="startQueueTurnInReception('${b.id}')">بدء الخدمة</button>
                          <button class="btn-glow-outline" style="padding: 5px 9px; font-size: 10.5px;" onclick="skipBookingInReception('${b.id}')">تخطي مؤقت</button>
                          <button class="btn-glow-outline" style="padding: 5px 8px; font-size: 10.5px; color: #DC2626; border-color: #FECACA;" onclick="cancelQueueTurnInReception('${b.id}')">إلغاء</button>
                        ` : ''}
                        ${b.status === 'in_service' ? `
                          <button class="btn-glow" style="padding: 5px 10px; font-size: 10.5px; background: #16A34A;" onclick="completeQueueTurnInReception('${b.id}')">إنهاء الخدمة</button>
                          <button class="btn-glow-outline" style="padding: 5px 9px; font-size: 10.5px;" onclick="skipBookingInReception('${b.id}')">تخطي مؤقت</button>
                        ` : ''}
                        ${b.status === 'skipped' ? `
                          <button class="btn-glow-outline" style="padding: 5px 10px; font-size: 10.5px; color: #15803D; border-color: #86EFAC;" onclick="restoreBookingInReception('${b.id}')">إعادة إلى الانتظار</button>
                          <button class="btn-glow-outline" style="padding: 5px 8px; font-size: 10.5px; color: #DC2626; border-color: #FECACA;" onclick="cancelQueueTurnInReception('${b.id}')">إلغاء</button>
                        ` : ''}
                      </div>
                    </div>
                  `;
                  }).join('')}
                </div>
              </div>
              `;
            })()}
          ` : state.receptionTab === 'staff' ? `
            <!-- Staff Management View (إدارة الموظفات وربطها بالباقة) -->
            ${(() => {
              const eUsage = getSalonUsageClient(currentSalon.id);
              const myEmps = (state.employees || []).filter(e => (!e.salonId || e.salonId === currentSalon.id) && e.status !== 'deleted');
              const empLimitReached = eUsage.isExpired || (eUsage.employeesLimit !== null && eUsage.employeesUsed >= eUsage.employeesLimit);
              const empCounterText = eUsage.employeesLimit === null
                ? `لديك ${eUsage.employeesUsed} موظفة (غير محدود في باقة ${eUsage.planName})`
                : `لديك ${eUsage.employeesUsed} موظفات من أصل ${eUsage.employeesLimit} • المتبقي: ${eUsage.employeesRemaining ?? 0}`;
              return `
            <div style="flex: 1; overflow-y: auto;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; flex-wrap: wrap;">
                <div>
                  <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin: 0 0 3px 0;">إدارة الموظفات والمناوبات</h3>
                  <div style="font-size: 11px; font-weight: 800; color: ${empLimitReached ? '#B91C1C' : '#63394D'};">${empCounterText}</div>
                </div>
                <div style="display: flex; gap: 6px; align-items: center;">
                  ${empLimitReached ? `
                    <button type="button" class="btn-glow-outline" style="padding: 6px 10px; font-size: 11px; border-radius: 10px;" onclick="openPlanLimitUpgradeDialog({ salonId: '${currentSalon.id}', resourceType: 'employees' })">
                      ترقية الباقة 🚀
                    </button>
                  ` : ''}
                  <button type="button" class="btn-glow" style="${empLimitReached ? 'opacity:0.85;' : ''}padding:7px 14px;font-size:11.5px;border-radius:12px;" onclick="${empLimitReached ? `openPlanLimitUpgradeDialog({ salonId: '${currentSalon.id}', resourceType: 'employees' })` : `openWorkshopEmployeeModal('${currentSalon.id}')`}">
                    ${empLimitReached ? '🔒 + إضافة موظفة' : '+ إضافة موظفة'}
                  </button>
                </div>
              </div>
              ${eUsage.hasSyncError ? `
                <div style="background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                  <span>⚠️ تعذر تحميل بيانات الاشتراك الحالية من الخادم.</span>
                  <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 10.5px;" onclick="syncInitialState()">إعادة المحاولة ↻</button>
                </div>
              ` : eUsage.isLoadingUsage ? `
                <div style="background: #F8FAFC; border: 1px solid #E2E8F0; color: #475569; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px;">
                  ⏳ جاري تحميل بيانات الاشتراك وحدود الباقة...
                </div>
              ` : empLimitReached ? `
                <div style="background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span>${eUsage.isExpired ? '⚠️ اشتراك المشغل غير فعّال أو منتهي — يرجى تجديد الباقة لإضافة موظفات جدد.' : `⚠️ لقد وصلت إلى الحد الأقصى المسموح به في باقتك الحالية (${eUsage.employeesUsed} / ${eUsage.employeesLimit}). قم بترقية باقتك لإضافة المزيد والاستفادة من مميزات إضافية.`}</span>
                  <button type="button" class="btn-glow" style="padding: 4px 10px; font-size: 10.5px; border-radius: 10px;" onclick="openPlanLimitUpgradeDialog({ salonId: '${currentSalon.id}', resourceType: 'employees' })">ترقية الباقة</button>
                </div>
              ` : ''}
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${myEmps.map(emp => {
                  const empSrvs = (emp.serviceIds || []).map(sid => (state.services || []).find(sv => sv.id === sid)?.name).filter(Boolean);
                  return `
                  <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: white; border: 1px solid #F1D2DB; border-radius: 14px; gap: 8px; flex-wrap: wrap;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                      ${emp.avatar ? `<img src="${emp.avatar}" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1.5px solid #F1D2DB;">` : `<div style="width: 36px; height: 36px; border-radius: 50%; background: #FFF1F5; display: flex; align-items: center; justify-content: center; font-weight: 900; color: var(--primary);">👩</div>`}
                      <div>
                        <strong style="font-size: 13.5px; color: #2D0C1E;">${emp.name} (${emp.role})</strong>
                        <span style="margin-right: 6px; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 8px; ${emp.available ? 'background:#DCFCE7; color:#15803D;' : 'background:#F1F5F9; color:#475569;'}">${emp.available ? 'نشطة' : 'غير نشطة'}</span>
                        <div style="font-size: 11px; color: var(--text-muted);">
                          ${emp.phone ? `📞 ${emp.phone} • ` : ''}المناوبة: ${emp.shift || '1:00 م - 10:00 م'} • +${emp.fee || 0} ريال
                        </div>
                        ${empSrvs.length ? `<div style="font-size: 10.5px; color: #72082B; font-weight: 700;">الخدمات: ${empSrvs.join('، ')}</div>` : ''}
                      </div>
                    </div>
                    <div style="display: flex; gap: 6px; align-items: center;">
                      <button type="button" class="${emp.available ? 'btn-glow' : 'btn-glow-outline'}" style="padding: 5px 10px; font-size: 11px;" onclick="${emp.salonId ? `toggleWorkshopEmployeeAvailable('${emp.id}', '${currentSalon.id}', ${!emp.available})` : `toggleReceptionSetting({toggleEmpId:'${emp.id}'})`}">
                        ${emp.available ? '✔ متاحة الآن' : '⏸️ غير متاحة'}
                      </button>
                      ${emp.salonId === currentSalon.id ? `
                        <button type="button" class="btn-glow-outline" style="padding: 5px 9px; font-size: 11px; border-radius: 8px;" onclick="openWorkshopEmployeeModal('${currentSalon.id}', '${emp.id}')">تعديل</button>
                        <button type="button" style="padding: 5px 9px; font-size: 11px; border-radius: 8px; border: 1px solid #FECACA; background: #FEF2F2; color: #DC2626; font-weight: 800; cursor: pointer;" onclick="deleteWorkshopEmployee('${emp.id}', '${currentSalon.id}')">حذف</button>
                      ` : ''}
                    </div>
                  </div>
                `;
                }).join('')}
              </div>
            </div>`;
            })()}
          ` : state.receptionTab === 'services' ? `
            <!-- Services & Workshop Offers Management View -->
            ${(() => {
              const sUsage = getSalonUsageClient(currentSalon.id);
              const myServices = (state.services || []).filter(s => (!s.salonId || s.salonId === currentSalon.id) && s.status !== 'deleted');
              const srvLimitReached = sUsage.isExpired || (sUsage.servicesLimit !== null && sUsage.servicesUsed >= sUsage.servicesLimit);
              const srvCounterText = sUsage.servicesLimit === null
                ? `لديك ${sUsage.servicesUsed} خدمة مضافة (غير محدود في باقة ${sUsage.planName})`
                : `لديك ${sUsage.servicesUsed} خدمات من أصل ${sUsage.servicesLimit} • المتبقي: ${sUsage.servicesRemaining ?? 0}`;
              const myOffers = (state.offers || []).filter(o => o.salonId === currentSalon.id && o.status !== 'deleted');
              const offersBlocked = sUsage.isExpired || sUsage.offersUsed >= sUsage.offersLimit;
              return `
            <div style="flex: 1; overflow-y: auto;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; flex-wrap: wrap;">
                <div>
                  <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin: 0 0 3px 0;">قائمة الخدمات والأسعار</h3>
                  <div style="font-size: 11px; font-weight: 800; color: ${srvLimitReached ? '#B91C1C' : '#63394D'};">${srvCounterText}</div>
                </div>
                <div style="display: flex; gap: 6px; align-items: center;">
                  ${srvLimitReached ? `
                    <button type="button" class="btn-glow-outline" style="padding: 6px 10px; font-size: 11px; border-radius: 10px;" onclick="openPlanLimitUpgradeDialog({ salonId: '${currentSalon.id}', resourceType: 'services' })">
                      ترقية الباقة 🚀
                    </button>
                  ` : ''}
                  <button type="button" class="btn-glow" style="${srvLimitReached ? 'opacity:0.85;' : ''}padding:7px 14px;font-size:11.5px;border-radius:12px;" onclick="${srvLimitReached ? `openPlanLimitUpgradeDialog({ salonId: '${currentSalon.id}', resourceType: 'services' })` : `openWorkshopServiceModal('${currentSalon.id}')`}">
                    ${srvLimitReached ? '🔒 + إضافة خدمة' : '+ إضافة خدمة'}
                  </button>
                </div>
              </div>
              ${sUsage.hasSyncError ? `
                <div style="background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                  <span>⚠️ تعذر تحميل بيانات الاشتراك الحالية من الخادم.</span>
                  <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 10.5px;" onclick="syncInitialState()">إعادة المحاولة ↻</button>
                </div>
              ` : sUsage.isLoadingUsage ? `
                <div style="background: #F8FAFC; border: 1px solid #E2E8F0; color: #475569; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px;">
                  ⏳ جاري تحميل بيانات الاشتراك وحدود الباقة...
                </div>
              ` : srvLimitReached ? `
                <div style="background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; border-radius: 12px; padding: 8px 12px; font-size: 11.5px; font-weight: 800; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span>${sUsage.isExpired ? '⚠️ اشتراك المشغل غير فعّال أو منتهي — يرجى تجديد الباقة لإضافة خدمات جديدة.' : `⚠️ لقد وصلت إلى الحد الأقصى المسموح به في باقتك الحالية (${sUsage.servicesUsed} / ${sUsage.servicesLimit}). قم بترقية باقتك لإضافة المزيد والاستفادة من مميزات إضافية.`}</span>
                  <button type="button" class="btn-glow" style="padding: 4px 10px; font-size: 10.5px; border-radius: 10px;" onclick="openPlanLimitUpgradeDialog({ salonId: '${currentSalon.id}', resourceType: 'services' })">ترقية الباقة</button>
                </div>
              ` : ''}
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;">
                ${myServices.map(srv => `
                  <div style="display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; background: white; border: 1px solid #F1D2DB; border-radius: 14px;">
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                      <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${srv.image || 'assets/extracted/service_haircut.jpg'}" style="width: 48px; height: 34px; border-radius: 8px; object-fit: cover;">
                        <div>
                          <strong style="font-size: 12.5px; color: #2D0C1E;">${srv.name}</strong>
                          <div style="font-size: 10.5px; color: var(--text-muted);">${srv.duration || 30} دقيقة • ${srv.available === false ? '<span style="color:#DC2626;font-weight:800;">غير متاحة</span>' : '<span style="color:#15803D;font-weight:800;">متاحة</span>'}</div>
                        </div>
                      </div>
                      <span style="font-weight: 900; color: var(--primary); font-size: 13px;">${srv.price} ريال</span>
                    </div>
                    ${srv.description ? `<div style="font-size: 10.5px; color: #63394D;">${srv.description}</div>` : ''}
                    ${srv.salonId === currentSalon.id ? `
                      <div style="display: flex; gap: 6px; justify-content: flex-end; border-top: 1px dashed #F1D2DB; padding-top: 6px;">
                        <button type="button" class="btn-glow-outline" style="padding: 3px 8px; font-size: 10.5px; border-radius: 8px;" onclick="toggleWorkshopServiceAvailable('${srv.id}', '${currentSalon.id}', ${srv.available === false})">${srv.available === false ? 'تفعيل' : 'تعطيل'}</button>
                        <button type="button" class="btn-glow-outline" style="padding: 3px 8px; font-size: 10.5px; border-radius: 8px;" onclick="openWorkshopServiceModal('${currentSalon.id}', '${srv.id}')">تعديل</button>
                        <button type="button" style="padding: 3px 8px; font-size: 10.5px; border-radius: 8px; border: 1px solid #FECACA; background: #FEF2F2; color: #DC2626; font-weight: 800; cursor: pointer;" onclick="deleteWorkshopService('${srv.id}', '${currentSalon.id}')">حذف</button>
                      </div>
                    ` : ''}
                  </div>
                `).join('')}
              </div>

              <!-- Workshop Offers Section (العروض الترويجية حسب الباقة) -->
              <div style="background: #FFF9FB; border: 1.5px solid #F6DDE4; border-radius: 16px; padding: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                  <div>
                    <strong style="font-size: 14px; color: #491023;">🎁 العروض الترويجية للمشغل</strong>
                    <span style="margin-right: 8px; font-size: 11px; font-weight: 900; padding: 2px 8px; border-radius: 10px; background: ${offersBlocked ? '#FEE2E2' : '#DCFCE7'}; color: ${offersBlocked ? '#B91C1C' : '#15803D'};">
                      المستخدم: ${sUsage.offersUsed} / ${sUsage.offersLimit}
                    </span>
                  </div>
                  <button type="button" class="btn-glow" onclick="openWorkshopOfferModal('${currentSalon.id}')" style="padding: 6px 12px; font-size: 11.5px; border-radius: 10px;">
                    + إضافة عرض جديد
                  </button>
                </div>
                ${myOffers.length === 0 ? `
                  <div style="font-size: 11.5px; color: var(--text-muted); text-align: center; padding: 10px;">
                    ${sUsage.offersLimit === 0 ? 'باقة "مجانية" لا تدعم إضافة عروض — يمكنك الترقية لإضافة عروض ترويجية.' : 'لا توجد عروض مضافة حالياً لهذا المشغل.'}
                  </div>
                ` : `
                  <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${myOffers.map(o => `
                      <div style="display: flex; justify-content: space-between; align-items: center; background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 8px 12px;">
                        <div>
                          <strong style="font-size: 12.5px; color: #2D0C1E;">${o.title}</strong>
                          <div style="font-size: 11px; color: var(--primary); font-weight: 800;">${o.price} ريال ${o.oldPrice > o.price ? `<span style="text-decoration: line-through; color: #94A3B8; margin-right: 6px;">${o.oldPrice} ريال</span>` : ''}</div>
                        </div>
                        <div style="display: flex; gap: 6px;">
                          <button type="button" class="btn-glow-outline" style="padding: 4px 9px; font-size: 11px; border-radius: 8px;" onclick="openWorkshopOfferModal('${currentSalon.id}', '${o.id}')">تعديل</button>
                          <button type="button" style="padding: 4px 9px; font-size: 11px; border-radius: 8px; border: 1px solid #FECACA; background: #FEF2F2; color: #DC2626; font-weight: 800; cursor: pointer;" onclick="deleteWorkshopOffer('${o.id}')">حذف</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                `}
              </div>
            </div>`;
            })()}
          ` : state.receptionTab === 'offers' ? `
            <!-- Workshop Offers Management (PLUS / VIP / PRO) -->
            ${(() => {
              const oUsage = getSalonUsageClient(currentSalon.id);
              const eff = oUsage.effectiveFeatures || {};
              const canCreate = !oUsage.isExpired && !!eff.create_offers;
              const canSchedule = !oUsage.isExpired && !!eff.offer_schedule;
              const canDaysHours = !oUsage.isExpired && !!eff.offer_days_hours;
              const canEditOffer = !oUsage.isExpired && !!eff.offer_edit;
              const canWeeklyRec = !oUsage.isExpired && !!eff.offer_weekly_recurring;
              const canFeature = !oUsage.isExpired && !!eff.offer_featured_single;
              const salonOffers = (state.offers || []).filter(o => o.salonId === currentSalon.id && o.status !== 'deleted');
              const dayLabels = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

              if (!canCreate) {
                return `
                  <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px;">
                    <div style="font-size:38px; margin-bottom:8px;">🔒</div>
                    <h3 style="margin:0 0 6px; font-size:16px; font-weight:900; color:#491023;">العروض التسويقية غير متاحة في باقتك الحالية (${oUsage.planName})</h3>
                    <p style="font-size:12px; color:var(--text-muted); max-width:420px; margin-bottom:14px;">
                      قم بالترقية إلى باقة <strong>PLUS</strong> أو أعلى لإضافة العروض التسويقية، الظهور في شريط العروض، والحصول على شارة التميز.
                    </p>
                    <button type="button" class="btn-glow" onclick="openWorkshopUpgradeModal('${currentSalon.id}')">ترقية الباقة الآن 🚀</button>
                  </div>
                `;
              }
              return `
                <div style="flex:1; overflow-y:auto;">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
                    <div>
                      <h3 style="margin:0; font-size:16px; font-weight:900; color:#2D0C1E;">إدارة العروض التسويقية</h3>
                      <div style="font-size:11px; color:var(--text-muted);">المستخدم: <strong>${oUsage.offersUsed} / ${oUsage.offersLimit}</strong> • المتبقي: <strong>${oUsage.offersRemaining}</strong></div>
                    </div>
                    <span style="font-size:11px; background:#FFF1F5; color:#72082B; padding:4px 10px; border-radius:10px; font-weight:800;">باقة ${oUsage.planName}</span>
                  </div>

                  <!-- Create Offer Form -->
                  <div style="background:#FFF8FA; border:1.5px solid #F4C6D7; border-radius:16px; padding:12px; margin-bottom:12px;">
                    <div style="font-size:12.5px; font-weight:900; color:#72082B; margin-bottom:8px;">➕ إنشاء عرض جديد</div>
                    <div style="display:grid; grid-template-columns: 2fr 1fr 1fr; gap:8px; margin-bottom:8px;">
                      <input id="rec_offer_title" class="form-control" placeholder="عنوان العرض (مثلاً: باقة عناية شاملة)" style="border-radius:10px; font-size:11.5px;">
                      <input id="rec_offer_price" type="number" class="form-control" placeholder="سعر العرض" style="border-radius:10px; font-size:11.5px;">
                      <input id="rec_offer_old_price" type="number" class="form-control" placeholder="السعر قبل الخصم" style="border-radius:10px; font-size:11.5px;">
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-bottom:8px;">
                      <input id="rec_offer_desc" class="form-control" placeholder="وصف العرض (اختياري)" style="border-radius:10px; font-size:11px;">
                      <input id="rec_offer_services" class="form-control" placeholder="الخدمات المشمولة (مفصولة بفاصلة)" style="border-radius:10px; font-size:11px;">
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-bottom:8px;">
                      <div>
                        <label style="font-size:10.5px; font-weight:800; display:block; margin-bottom:2px;">تاريخ الانتهاء (PLUS+):</label>
                        <input id="rec_offer_expires" type="datetime-local" class="form-control" style="border-radius:10px; font-size:11px;">
                      </div>
                      <div>
                        <label style="font-size:10.5px; font-weight:800; display:block; margin-bottom:2px;">نوع النشر ${canSchedule ? '(VIP+)' : '🔒 (يتطلب VIP)'}:</label>
                        <select id="rec_offer_mode" class="form-control" style="border-radius:10px; font-size:11px;" ${canSchedule ? '' : 'disabled title="يتطلب باقة VIP"'}>
                          <option value="immediate">نشر فوري</option>
                          <option value="scheduled">مجدول مسبقاً</option>
                        </select>
                      </div>
                    </div>
                    ${canSchedule ? `
                      <div style="margin-bottom:8px;">
                        <label style="font-size:10.5px; font-weight:800; display:block; margin-bottom:2px;">تاريخ ووقت البداية (للجدولة):</label>
                        <input id="rec_offer_start" type="datetime-local" class="form-control" style="border-radius:10px; font-size:11px;">
                      </div>
                    ` : ''}
                    ${canDaysHours ? `
                      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; margin-bottom:8px;">
                        <div>
                          <label style="font-size:10.5px; font-weight:800; display:block; margin-bottom:2px;">من الساعة (VIP+):</label>
                          <input id="rec_offer_start_hr" type="time" class="form-control" style="border-radius:10px; font-size:11px;">
                        </div>
                        <div>
                          <label style="font-size:10.5px; font-weight:800; display:block; margin-bottom:2px;">إلى الساعة (VIP+):</label>
                          <input id="rec_offer_end_hr" type="time" class="form-control" style="border-radius:10px; font-size:11px;">
                        </div>
                      </div>
                    ` : `<div style="font-size:10.5px; color:#9A3412; margin-bottom:6px;">🔒 تحديد أيام وساعات العروض متاح في باقة <strong>VIP</strong> فأعلى</div>`}
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                      <div style="display:flex; gap:10px; align-items:center; font-size:11px;">
                        <label style="display:flex; align-items:center; gap:4px; cursor:pointer;">
                          <input type="checkbox" id="rec_offer_weekly" ${canWeeklyRec ? '' : 'disabled'} onchange="const w=document.getElementById('rec_offer_weekly_days_wrap');if(w)w.style.display=this.checked?'flex':'none';">
                          <span>تكرار أسبوعي ${canWeeklyRec ? '(PRO)' : '🔒 PRO'}</span>
                        </label>
                        <label style="display:flex; align-items:center; gap:4px; cursor:pointer;">
                          <input type="checkbox" id="rec_offer_featured" ${canFeature ? '' : 'disabled'}>
                          <span>عرض مميز وحيد ${canFeature ? '(PRO)' : '🔒 PRO'}</span>
                        </label>
                      </div>
                      <button type="button" class="btn-glow" style="padding:7px 14px; font-size:11.5px; border-radius:10px;" onclick="submitReceptionCreateOffer('${currentSalon.id}')">
                        حفظ ونشر العرض ✨
                      </button>
                    </div>
                    ${canWeeklyRec ? `
                      <div id="rec_offer_weekly_days_wrap" style="display:none; align-items:center; gap:6px; flex-wrap:wrap; margin-top:8px; padding:8px 10px; background:#FFFDF9; border:1px dashed #E9B949; border-radius:10px; font-size:11px;">
                        <span style="font-weight:800; color:#92400E;">🔁 أيام التكرار الأسبوعي:</span>
                        ${['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map((dName, dIdx) => `
                          <label style="display:inline-flex; align-items:center; gap:3px; cursor:pointer; background:white; padding:2px 7px; border-radius:8px; border:1px solid #FDE68A;">
                            <input type="checkbox" class="rec-offer-day-cb" value="${dIdx}" checked>
                            <span>${dName}</span>
                          </label>
                        `).join('')}
                      </div>
                    ` : ''}
                  </div>

                  <!-- Offers List -->
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    ${salonOffers.length === 0 ? `<div style="text-align:center; padding:16px; color:var(--text-muted); font-size:12px;">لا توجد عروض حالياً لهذا المشغل.</div>` : salonOffers.map(o => {
                      const st = o.computedStatus || o.status || 'active';
                      const stBadge = st === 'cancelled_permanently' ? { t: '🚫 ملغي نهائياً', bg: '#FEE2E2', c: '#B91C1C' }
                        : st === 'paused' ? { t: '⏸️ موقوف مؤقتاً', bg: '#FEF3C7', c: '#B45309' }
                        : st === 'scheduled' ? { t: '🗓️ مجدول', bg: '#E0F2FE', c: '#0369A1' }
                        : st === 'expired' ? { t: '⌛ منتهي', bg: '#F1F5F9', c: '#475569' }
                        : { t: '✅ نشط', bg: '#DCFCE7', c: '#15803D' };
                      const cairoFmt = iso => iso ? new Date(iso).toLocaleString('ar-EG', { timeZone: 'Asia/Riyadh', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
                      return `
                        <div style="background:white; border:1.5px solid ${o.isFeatured ? '#F59E0B' : '#F1D2DB'}; border-radius:14px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                          <div>
                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                              <strong style="font-size:12.5px; color:#2D0C1E;">${o.isFeatured ? '⭐ ' : ''}${o.title}</strong>
                              <span style="font-size:10px; padding:2px 7px; border-radius:8px; font-weight:800; background:${stBadge.bg}; color:${stBadge.c};">${stBadge.t}</span>
                              ${o.hiddenByDowngrade ? `<span style="font-size:10px; padding:2px 7px; border-radius:8px; font-weight:800; background:#FEF2F2; color:#B91C1C;">مخفي لتجاوز حد الباقة</span>` : ''}
                            </div>
                            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">
                              السعر: <strong style="color:var(--primary);">${o.price} ريال</strong> (بدلاً من ${o.oldPrice} ريال)
                              ${o.expiresAt ? ` • ينتهي: ${cairoFmt(o.expiresAt)}` : ''}
                            </div>
                            <div style="font-size:10.5px; color:#475569; margin-top:2px;">
                              ${st === 'scheduled' && o.startAt ? `⏰ موعد النشر القادم (توقيت السعودية): <strong style="color:#0369A1;">${cairoFmt(o.startAt)}</strong>` : ''}
                              ${st === 'active' ? `📅 تاريخ النشر الفعلي: <strong style="color:#15803D;">${cairoFmt(o.publishedAt || o.startAt)}</strong>` : ''}
                              ${st === 'expired' && o.expiresAt ? `⌛ انتهى في: <strong>${cairoFmt(o.expiresAt)}</strong>` : ''}
                              ${o.weeklyRecurring ? `<div style="margin-top:2px; color:#92400E;">🔁 تكرار أسبوعي: <strong>${(Array.isArray(o.recurringDays) && o.recurringDays.length ? o.recurringDays : [0,1,2,3,4,5,6]).map(d => dayLabels[Number(d)] || d).join('، ')}</strong></div>` : ''}
                            </div>
                          </div>
                          <div style="display:flex; gap:5px; flex-wrap:wrap;">
                            ${st !== 'cancelled_permanently' ? `
                              ${st === 'scheduled' ? '' : (st === 'paused'
                                ? `<button type="button" class="btn-glow-outline" style="padding:4px 8px; font-size:10px;" onclick="changeOfferStatusApi('${o.id}','reactivate','${currentSalon.id}')">▶️ إعادة تفعيل</button>`
                                : (st !== 'expired' ? `<button type="button" class="btn-glow-outline" style="padding:4px 8px; font-size:10px;" onclick="changeOfferStatusApi('${o.id}','pause','${currentSalon.id}')">⏸️ إيقاف مؤقت</button>` : ''))}
                              ${canEditOffer ? `<button type="button" class="btn-glow-outline" style="padding:4px 8px; font-size:10px;" onclick="promptEditOffer('${o.id}','${currentSalon.id}')">${st === 'scheduled' ? '✏️ تعديل الموعد/العرض' : '✏️ تعديل'}</button>` : ''}
                              ${canFeature && o.isFeatured ? `<button type="button" class="btn-glow-outline" style="padding:4px 8px; font-size:10px; border-color:#F59E0B; background:#FEF3C7; color:#92400E;" onclick="featureOfferApi('${o.id}','${currentSalon.id}',true)">⭐ إلغاء التمييز</button>` : ''}
                              ${canFeature && !o.isFeatured && st !== 'expired' && st !== 'paused' ? `<button type="button" class="btn-glow-outline" style="padding:4px 8px; font-size:10px; border-color:#F59E0B; color:#B45309;" onclick="featureOfferApi('${o.id}','${currentSalon.id}',false)">👑 تمييز</button>` : ''}
                              <button type="button" class="btn-glow-outline" style="padding:4px 8px; font-size:10px; border-color:#EF4444; color:#B91C1C;" onclick="changeOfferStatusApi('${o.id}','cancel_permanently','${currentSalon.id}')">${st === 'scheduled' ? '🚫 إلغاء الجدولة' : '🚫 إلغاء نهائي'}</button>
                            ` : ''}
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            })()}
          ` : state.receptionTab === 'reports' ? `
            <!-- Workshop Reports & Sayh Opportunities (VIP & PRO) -->
            ${(() => {
              const rUsage = getSalonUsageClient(currentSalon.id);
              const eff = rUsage.effectiveFeatures || {};
              if (rUsage.isExpired || !eff.monthly_reports) {
                return `
                  <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px;">
                    <div style="font-size:38px; margin-bottom:8px;">📊🔒</div>
                    <h3 style="margin:0 0 6px; font-size:16px; font-weight:900; color:#491023;">التقارير والإحصائيات غير متاحة في باقة ${rUsage.planName}</h3>
                    <p style="font-size:12px; color:var(--text-muted); max-width:440px; margin-bottom:14px;">
                      قم بالترقية إلى باقة <strong>VIP</strong> للتقارير الشهرية وتحليل الخدمات والعروض، أو <strong>PRO</strong> لتقارير منتصف ونهاية الشهر، أداء الموظفات، أوقات الذروة، وفرص سيح الحصرية.
                    </p>
                    <button type="button" class="btn-glow" onclick="openWorkshopUpgradeModal('${currentSalon.id}')">ترقية الباقة الآن 🚀</button>
                  </div>
                `;
              }
              if (state.salonReportsLoading) {
                return `<div style="padding:30px; text-align:center; font-size:13px; color:#72082B; font-weight:800;">⏳ جاري تحميل التقارير الفعلية من قاعدة البيانات...</div>`;
              }
              if (state.salonReportsError) {
                return `<div style="padding:24px; text-align:center; color:#B91C1C; font-size:13px; font-weight:800;">⚠️ ${state.salonReportsError} <br><button class="btn-glow-outline" style="margin-top:8px;" onclick="fetchSalonReportsApi('${currentSalon.id}')">إعادة المحاولة</button></div>`;
              }
              const rep = state.salonReportsCache && state.salonReportsCache[currentSalon.id + '_current'];
              if (!rep) {
                return `<div style="padding:24px; text-align:center;"><button class="btn-glow" onclick="fetchSalonReportsApi('${currentSalon.id}')">تحميل التقرير الفعلي 📊</button></div>`;
              }
              const m = rep.monthlyReport || {};
              return `
                <div style="flex:1; overflow-y:auto;">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h3 style="margin:0; font-size:15.5px; font-weight:900; color:#2D0C1E;">التقارير الإحصائية (${rep.month}) — باقة ${rep.planName}</h3>
                    <button type="button" class="btn-glow-outline" style="padding:4px 10px; font-size:10.5px;" onclick="fetchSalonReportsApi('${currentSalon.id}')">🔄 تحديث</button>
                  </div>

                  <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:12px;">
                    <div style="background:#FFF8FA; border:1px solid #F1D2DB; border-radius:12px; padding:8px; text-align:center;">
                      <div style="font-size:10px; color:var(--text-muted);">إجمالي الحجوزات</div>
                      <strong style="font-size:16px; color:#2D0C1E;">${m.totalBookings || 0}</strong>
                    </div>
                    <div style="background:#F0FDF4; border:1px solid #BBF7D0; border-radius:12px; padding:8px; text-align:center;">
                      <div style="font-size:10px; color:#15803D;">المكتملة</div>
                      <strong style="font-size:16px; color:#15803D;">${m.completedBookings || 0}</strong>
                    </div>
                    <div style="background:#FEF2F2; border:1px solid #FECACA; border-radius:12px; padding:8px; text-align:center;">
                      <div style="font-size:10px; color:#B91C1C;">الملغاة</div>
                      <strong style="font-size:16px; color:#B91C1C;">${m.cancelledBookings || 0}</strong>
                    </div>
                    <div style="background:#FFFBEB; border:1px solid #FDE68A; border-radius:12px; padding:8px; text-align:center;">
                      <div style="font-size:10px; color:#B45309;">حجوزات العروض (${m.offerBookingsCount || 0})</div>
                      <strong style="font-size:14px; color:#B45309;">${m.completedOfferServicesValue || 0} ريال</strong>
                    </div>
                  </div>

                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                    <div style="background:white; border:1px solid #F1D2DB; border-radius:12px; padding:10px;">
                      <strong style="font-size:12px; color:#72082B; display:block; margin-bottom:6px;">🔥 الأكثر طلباً</strong>
                      ${(m.topServices || []).map(s => `<div style="font-size:11px; display:flex; justify-content:space-between; padding:2px 0;"><span>${s.name}</span><strong>${s.count} طلب</strong></div>`).join('') || '<div style="font-size:11px; color:var(--text-muted);">لا توجد بيانات كافية</div>'}
                    </div>
                    <div style="background:white; border:1px solid #F1D2DB; border-radius:12px; padding:10px;">
                      <strong style="font-size:12px; color:#64748B; display:block; margin-bottom:6px;">📉 الأقل طلباً</strong>
                      ${(m.leastServices || []).map(s => `<div style="font-size:11px; display:flex; justify-content:space-between; padding:2px 0;"><span>${s.name}</span><strong>${s.count} طلب</strong></div>`).join('') || '<div style="font-size:11px; color:var(--text-muted);">لا توجد بيانات كافية</div>'}
                    </div>
                  </div>

                  ${rep.sayhOpportunities ? `
                    <div style="background:linear-gradient(135deg, #FFFBEB, #FEF3C7); border:1.5px solid #F59E0B; border-radius:14px; padding:10px 12px; margin-bottom:10px;">
                      <strong style="font-size:12.5px; color:#92400E; display:block; margin-bottom:6px;">💡 ميزة فرص سيح الحصرية (PRO)</strong>
                      ${rep.sayhOpportunities.map(opp => `<div style="font-size:11px; color:#451A03; margin-bottom:4px;">• <strong>${opp.title}</strong> — ${opp.recommendation}</div>`).join('')}
                    </div>
                  ` : ''}

                  ${rep.monthComparison ? `
                    <div style="background:white; border:1px solid #E2E8F0; border-radius:12px; padding:10px; margin-bottom:10px; font-size:11px;">
                      <strong>📈 مقارنة الشهور (${rep.monthComparison.currentMonth} مقابل ${rep.monthComparison.previousMonth}):</strong>
                      الحجوزات: <strong>${rep.monthComparison.bookingsDeltaPercent}%</strong> • الإيرادات: <strong>${rep.monthComparison.revenueDeltaPercent}%</strong>
                    </div>
                  ` : ''}

                  ${rep.employeeStats ? `
                    <div style="background:white; border:1px solid #E2E8F0; border-radius:12px; padding:10px; margin-bottom:10px; font-size:11px;">
                      <strong style="display:block; margin-bottom:4px;">👩‍🎨 أداء الموظفات (PRO):</strong>
                      ${rep.employeeStats.map((e, i) => `<div>${i + 1}. ${e.name} — مكتمل: <strong>${e.completedBookings}</strong> (${e.revenue} ريال)</div>`).join('')}
                    </div>
                  ` : ''}
                </div>
              `;
            })()}
          ` : state.receptionTab === 'packages' ? `
            <div style="flex: 1; overflow-y: auto; padding-left: 4px;">
              ${renderWorkshopSubscriptionHub(currentSalon)}
            </div>
          ` : state.receptionTab === 'settings' ? `
            <!-- Settings View (Subscription Card + Per-Salon Temporary Close & Gifts Pause) -->
            ${(() => {
              const isSalonClosed = !!(currentSalon.isTemporarilyClosed || currentSalon.isOpen === false);
              const sUsage = getSalonUsageClient(currentSalon.id);
              const expiryText = sUsage.endDate ? new Date(sUsage.endDate).toLocaleDateString('ar-SA') : 'مفتوحة (باقة مجانية)';
              return `
            <div style="flex: 1; overflow-y: auto;">
              <!-- Workshop Subscription & Usage Card -->
              <div style="background: linear-gradient(135deg, #FFF5F8 0%, #FFFFFF 100%); border: 1.5px solid ${sUsage.isExpired ? '#FCA5A5' : '#F4C6D7'}; border-radius: 18px; padding: 14px; margin-bottom: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                  <div>
                    <div style="font-size: 11px; color: var(--text-muted); font-weight: 800;">الاشتراك الحالي للمشغل</div>
                    <div style="display: flex; align-items: center; gap: 8px; margin-top: 2px;">
                      <strong style="font-size: 16px; color: ${sUsage.color || '#72082B'};">باقة ${sUsage.planName}</strong>
                      <span style="font-size: 10.5px; padding: 2px 8px; border-radius: 10px; font-weight: 900; ${sUsage.isExpired ? 'background:#FEE2E2; color:#B91C1C;' : 'background:#DCFCE7; color:#15803D;'}">
                        ${sUsage.isExpired ? '⚠️ منتهي' : '✔ نشط'}
                      </span>
                    </div>
                  </div>
                  <div style="text-align: left;">
                    <div style="font-size: 12px; font-weight: 900; color: #2D0C1E;">${sUsage.price} ريال/شهر</div>
                    <div style="font-size: 10.5px; color: var(--text-muted);">الانتهاء: ${expiryText}</div>
                  </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 10px;">
                  <div style="background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 8px; text-align: center;">
                    <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">الحجوزات الشهرية</div>
                    <div style="font-size: 12px; font-weight: 900; color: #2D0C1E; margin-top: 2px;">
                      ${sUsage.bookingsLimit === null ? `${sUsage.bookingsUsed} / ∞` : `${sUsage.bookingsUsed} / ${sUsage.bookingsLimit}`}
                    </div>
                    <div style="font-size: 9.5px; color: #15803D;">المتبقي: ${sUsage.bookingsRemaining === null ? 'غير محدود' : sUsage.bookingsRemaining}</div>
                  </div>
                  <div style="background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 8px; text-align: center;">
                    <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">العروض</div>
                    <div style="font-size: 12px; font-weight: 900; color: #2D0C1E; margin-top: 2px;">${sUsage.offersUsed} / ${sUsage.offersLimit}</div>
                    <div style="font-size: 9.5px; color: #15803D;">المتبقي: ${sUsage.offersRemaining}</div>
                  </div>
                  <div style="background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 8px; text-align: center;">
                    <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">معرض الأعمال</div>
                    <div style="font-size: 12px; font-weight: 900; color: #2D0C1E; margin-top: 2px;">${sUsage.portfolioImagesUsed} / ${sUsage.portfolioImagesLimit}</div>
                    <div style="font-size: 9.5px; color: #15803D;">المتبقي: ${sUsage.portfolioImagesRemaining}</div>
                  </div>
                  <div style="background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 8px; text-align: center;">
                    <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">الخدمات</div>
                    <div style="font-size: 12px; font-weight: 900; color: #2D0C1E; margin-top: 2px;">${sUsage.servicesLimit === null ? Math.max(sUsage.servicesUsed || 0, (state.services || []).filter(s => (!s.salonId || s.salonId === currentSalon.id) && s.status !== 'deleted' && s.available !== false).length) : (sUsage.servicesUsed || 0)} / ${sUsage.servicesLimit === null ? '∞' : sUsage.servicesLimit}</div>
                    <div style="font-size: 9.5px; color: #15803D;">المتبقي: ${sUsage.servicesRemaining === null ? 'غير محدود' : sUsage.servicesRemaining}</div>
                  </div>
                  <div style="background: white; border: 1px solid #F1D2DB; border-radius: 12px; padding: 8px; text-align: center;">
                    <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">الموظفات</div>
                    <div style="font-size: 12px; font-weight: 900; color: #2D0C1E; margin-top: 2px;">${sUsage.employeesLimit === null ? Math.max(sUsage.employeesUsed || 0, (state.employees || []).filter(e => (!e.salonId || e.salonId === currentSalon.id) && e.status !== 'deleted' && e.available !== false).length) : (sUsage.employeesUsed || 0)} / ${sUsage.employeesLimit === null ? '∞' : sUsage.employeesLimit}</div>
                    <div style="font-size: 9.5px; color: #15803D;">المتبقي: ${sUsage.employeesRemaining === null ? 'غير محدود' : sUsage.employeesRemaining}</div>
                  </div>
                </div>

                ${(sUsage.unlockedFeatures || sUsage.lockedFeatures) ? `
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
                    <div style="background:#F0FDF4; border:1px solid #BBF7D0; border-radius:12px; padding:8px; max-height:110px; overflow-y:auto;">
                      <strong style="font-size:10.5px; color:#15803D; display:block; margin-bottom:4px;">✅ المميزات المتاحة (${(sUsage.unlockedFeatures || []).length})</strong>
                      ${(sUsage.unlockedFeatures || []).map(f => `<div style="font-size:10px; color:#166534;">• ${f.label}</div>`).join('')}
                    </div>
                    <div style="background:#FFF1F5; border:1px solid #FECDD3; border-radius:12px; padding:8px; max-height:110px; overflow-y:auto;">
                      <strong style="font-size:10.5px; color:#B91C1C; display:block; margin-bottom:4px;">🔒 المميزات المقفولة (${(sUsage.lockedFeatures || []).length})</strong>
                      ${(sUsage.lockedFeatures || []).map(f => `<div onclick="showFeatureUpgradePrompt('${f.label}','${String(f.minPlan||'PRO').toUpperCase()}')" style="font-size:10px; color:#9F1239; cursor:pointer;">• ${f.label} <span style="font-weight:900;">(${String(f.minPlan||'').toUpperCase()})</span></div>`).join('') || '<div style="font-size:10px; color:#15803D;">جميع المميزات مفتوحة 👑</div>'}
                    </div>
                  </div>
                ` : ''}

                <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px; flex-wrap: wrap;">
                  ${sUsage.pendingUpgrade ? `
                    <span style="font-size: 10.5px; background: #FEF3C7; color: #B45309; padding: 4px 8px; border-radius: 10px; font-weight: 800;">⏳ طلب ترقية (${sUsage.pendingUpgrade.planLabel}) قيد مراجعة الأدمن</span>
                    <button type="button" class="btn-glow-outline" style="padding: 5px 10px; font-size: 10.5px; border-radius: 10px; border-color: #EF4444; color: #B91C1C;" onclick="cancelWorkshopUpgradeRequest(${sUsage.pendingUpgrade.id}, '${currentSalon.id}')">إلغاء الطلب</button>
                  ` : ''}
                  <button type="button" class="btn-glow-outline" style="padding: 6px 12px; font-size: 11px; border-radius: 12px;" onclick="state.receptionTab='packages'; renderReceptionDashboard();">
                    عرض الباقات والمقارنة 💎
                  </button>
                  ${sUsage.plan !== 'free' ? `
                    <button type="button" class="btn-glow-outline" style="padding: 6px 12px; font-size: 11px; border-radius: 12px;" onclick="openWorkshopUpgradeModal('${currentSalon.id}', '${sUsage.plan}', 'renew')">
                      تجديد الاشتراك 🔄
                    </button>
                  ` : ''}
                  <button type="button" class="btn-glow" style="padding: 7px 14px; font-size: 11.5px; border-radius: 12px;" onclick="openWorkshopUpgradeModal('${currentSalon.id}')">
                    ${sUsage.isExpired ? 'تجديد / ترقية الباقة 🚀' : 'طلب ترقية الباقة 🚀'}
                  </button>
                </div>
                ${(() => {
                  const myUpgrades = (state.ownerSubscriptions || []).filter(u => u.salonId === currentSalon.id && u.requestType === 'upgrade').slice(0, 3);
                  if (!myUpgrades.length) return '';
                  return `
                    <div style="margin-top: 10px; padding-top: 8px; border-top: 1px dashed #F1D2DB;">
                      <div style="font-size: 11px; font-weight: 900; color: #491023; margin-bottom: 6px;">سجل طلبات ترقية الباقة:</div>
                      ${myUpgrades.map(u => {
                        const stMap = {
                          pending_review: { label: '⏳ قيد مراجعة الأدمن', bg: '#FEF3C7', c: '#B45309' },
                          pending: { label: '⏳ قيد مراجعة الأدمن', bg: '#FEF3C7', c: '#B45309' },
                          approved: { label: '✅ تمت الموافقة والتفعيل', bg: '#DCFCE7', c: '#15803D' },
                          active: { label: '✅ تمت الموافقة والتفعيل', bg: '#DCFCE7', c: '#15803D' },
                          rejected: { label: '❌ مرفوض', bg: '#FEE2E2', c: '#B91C1C' },
                          cancelled: { label: '🚫 ملغي', bg: '#F1F5F9', c: '#475569' }
                        };
                        const st = stMap[u.status] || stMap.pending_review;
                        return `
                          <div style="background: #FFF9FB; border: 1px solid #F3D4DF; border-radius: 10px; padding: 7px 10px; margin-bottom: 5px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <div style="font-size: 11px;">
                              <strong>${u.currentPlanLabel || 'الحالية'} ⬅️ ${u.planLabel || u.plan}</strong> (${u.amount} ريال)
                              <span style="padding: 2px 6px; border-radius: 6px; font-size: 9.5px; font-weight: 800; background:${st.bg}; color:${st.c}; margin-right: 4px;">${st.label}</span>
                              ${u.status === 'rejected' && u.rejectionReason ? `<div style="font-size: 10.5px; color: #B91C1C; margin-top: 2px;">سبب الرفض: <strong>${u.rejectionReason}</strong></div>` : ''}
                            </div>
                            <div style="display:flex; gap:5px; align-items:center;">
                              ${u.receiptUrl ? `<button type="button" class="btn-glow-outline" style="padding:3px 7px; font-size:10px;" onclick="openReceiptLightbox('${u.receiptUrl}?salonId=${encodeURIComponent(currentSalon.id)}', 'إيصال طلب الترقية #${u.id}')">عرض الإيصال</button>` : ''}
                              ${u.status === 'rejected' ? `<button type="button" class="btn-glow" style="padding:3px 8px; font-size:10px;" onclick="openWorkshopUpgradeModal('${currentSalon.id}')">إعادة التقديم</button>` : ''}
                            </div>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  `;
                })()}
              </div>

              <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin-bottom: 14px;">إعدادات المشغل واستقبال الهدايا</h3>
              <div style="background: #FFF7F9; border: 1.5px solid #F9D5DF; border-radius: 16px; padding: 14px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <strong style="font-size: 13px; color: #2D0C1E;">استقبال طلبات الهدايا الجديدة</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">إيقاف الجديد مؤقتاً لا يلغي أي هدايا أو حجوزات قائمة.</div>
                </div>
                <button class="${state.giftsPaused ? 'btn-glow' : 'btn-glow-outline'}" onclick="toggleReceptionSetting({giftsPaused: ${!state.giftsPaused}, salonId: '${currentSalon.id}'})">
                  ${state.giftsPaused ? '⏸️ متوقف — إعادة تفعيل' : '✅ مفعل — إيقاف مؤقت'}
                </button>
              </div>
              <div style="background: ${isSalonClosed ? '#FEF2F2' : '#F8FAFC'}; border: 1.5px solid ${isSalonClosed ? '#FECACA' : '#E2E8F0'}; border-radius: 16px; padding: 14px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <strong style="font-size: 13px; color: #2D0C1E;">حالة استقبال الحجوزات العامة (${currentSalon.name})</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">${isSalonClosed ? '🔴 الاستقبال مغلق مؤقتاً — يُمنع الحجز وإرسال الهدايا الجديدة.' : 'إدارة توفر المشغل لاستقبال أدوار وهدايا جديدة.'}</div>
                </div>
                <button class="${isSalonClosed ? 'btn-glow' : 'btn-glow-outline'}" onclick="toggleReceptionSetting({salonOpen: ${isSalonClosed}, salonId: '${currentSalon.id}'})">
                  ${!isSalonClosed ? '🟢 مفتوح للاستقبال' : '🔴 مغلق مؤقتاً'}
                </button>
              </div>

              <!-- Deposit / Prepayment Policy & Payment Receiving Settings -->
              ${(() => {
                const dp = state._draftDepositPolicy && state._draftDepositPolicy.salonId === currentSalon.id
                  ? state._draftDepositPolicy
                  : {
                      salonId: currentSalon.id,
                      ...(currentSalon.depositPolicy || { type: 'none', amount: 0, percentage: 0 }),
                      ...(currentSalon.paymentSettings || {})
                    };
                const payMethod = dp.paymentMethod || 'bank_transfer';
                return `
                <div style="background: white; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 14px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <strong style="font-size: 13.5px; color: #4B071D;">💳 إعدادات المقدم واستقبال المدفوعات (${currentSalon.name})</strong>
                    <span style="font-size: 10.5px; color: #9A3412; font-weight: 800;">تُطبق على الحجوزات الجديدة فقط</span>
                  </div>
                  <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px;">
                    ${[
                      { id: 'none', label: 'بدون مقدم' },
                      { id: 'fixed', label: 'مبلغ ثابت' },
                      { id: 'percentage', label: 'نسبة مئوية %' },
                      { id: 'full', label: 'دفع كامل 100%' }
                    ].map(opt => `
                      <button type="button" onclick="state._draftDepositPolicy={...${JSON.stringify({ ...dp, salonId: currentSalon.id }).replace(/"/g, '&quot;')}, type:'${opt.id}'}; renderReceptionDashboard();"
                        style="padding: 7px 6px; border-radius: 10px; font-size: 11px; font-weight: 800; cursor: pointer; border: 1.5px solid ${dp.type === opt.id ? '#FF5500' : '#F1D2DB'}; background: ${dp.type === opt.id ? 'linear-gradient(135deg, #FFAC13, #FF4900)' : '#FFF9F7'}; color: ${dp.type === opt.id ? 'white' : '#2D0C1E'};">
                        ${opt.label}
                      </button>
                    `).join('')}
                  </div>
                  ${dp.type === 'fixed' ? `
                    <div style="margin-bottom: 10px;">
                      <label style="display: block; font-size: 11.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 4px;">قيمة المبلغ الثابت المطلوب مقدمًا (ريال):</label>
                      <input type="number" id="deposit_fixed_amt_inp" min="0" value="${dp.amount || 0}" oninput="if(!state._draftDepositPolicy) state._draftDepositPolicy={salonId:'${currentSalon.id}',type:'fixed',amount:0,percentage:0}; state._draftDepositPolicy.amount=Number(this.value);"
                        style="width: 100%; padding: 8px 10px; border: 1.5px solid #F1D2DB; border-radius: 10px; font-size: 13px; font-weight: 800; box-sizing: border-box;">
                    </div>
                  ` : dp.type === 'percentage' ? `
                    <div style="margin-bottom: 10px;">
                      <label style="display: block; font-size: 11.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 4px;">نسبة المقدم من إجمالي الحجز (1% - 100%):</label>
                      <input type="number" id="deposit_pct_inp" min="1" max="100" value="${dp.percentage || 20}" oninput="if(!state._draftDepositPolicy) state._draftDepositPolicy={salonId:'${currentSalon.id}',type:'percentage',amount:0,percentage:20}; state._draftDepositPolicy.percentage=Number(this.value);"
                        style="width: 100%; padding: 8px 10px; border: 1.5px solid #F1D2DB; border-radius: 10px; font-size: 13px; font-weight: 800; box-sizing: border-box;">
                    </div>
                  ` : ''}

                  ${dp.type !== 'none' ? `
                    <div style="background: #FFF9FB; border: 1px solid #F1D2DB; border-radius: 12px; padding: 10px; margin-bottom: 10px; display: flex; flex-direction: column; gap: 8px;">
                      <div style="font-size: 12px; font-weight: 900; color: #491023;">🏦 بيانات استقبال التحويل والمقدم</div>
                      <div>
                        <label style="font-size: 11px; font-weight: 800; display: block; margin-bottom: 3px;">وسيلة الدفع المتاحة:</label>
                        <select id="ws_pay_method_inp" class="form-control" style="border-radius: 10px; font-size: 12px;" onchange="if(!state._draftDepositPolicy) state._draftDepositPolicy={salonId:'${currentSalon.id}',type:'${dp.type}'}; state._draftDepositPolicy.paymentMethod=this.value;">
                          <option value="bank_transfer" ${payMethod==='bank_transfer'?'selected':''}>تحويل بنكي (IBAN / رقم حساب)</option>
                          <option value="stc_pay" ${payMethod==='stc_pay'?'selected':''}>محفظة STC Pay</option>
                          <option value="mada" ${payMethod==='mada'?'selected':''}>تحويل / مدى</option>
                          <option value="other" ${payMethod==='other'?'selected':''}>وسيلة دفع أخرى</option>
                        </select>
                      </div>
                      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                        <input id="ws_pay_holder_inp" class="form-control" placeholder="اسم صاحب الحساب *" value="${dp.accountHolder || ''}" style="border-radius: 10px; font-size: 11.5px;">
                        <input id="ws_pay_bank_inp" class="form-control" placeholder="اسم البنك (اختياري لغير البنكي)" value="${dp.bankName || ''}" style="border-radius: 10px; font-size: 11.5px;">
                      </div>
                      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                        <input id="ws_pay_iban_inp" class="form-control" placeholder="رقم الآيبان (IBAN)" value="${dp.iban || ''}" style="border-radius: 10px; font-size: 11.5px; direction: ltr; text-align: right;">
                        <input id="ws_pay_acc_inp" class="form-control" placeholder="رقم الحساب (اختياري)" value="${dp.accountNumber || ''}" style="border-radius: 10px; font-size: 11.5px; direction: ltr; text-align: right;">
                      </div>
                      <input id="ws_pay_other_inp" class="form-control" placeholder="بيانات وسيلة دفع أخرى (مثل رقم محفظة STC Pay)" value="${dp.otherMethodDetails || ''}" style="border-radius: 10px; font-size: 11.5px;">
                      <input id="ws_pay_notes_inp" class="form-control" placeholder="تعليمات إضافية للعميل عند التحويل (اختياري)" value="${dp.instructions || ''}" style="border-radius: 10px; font-size: 11.5px;">
                    </div>
                  ` : ''}

                  <button type="button" class="btn-glow" style="width: 100%; padding: 9px; font-size: 12.5px;" onclick="saveWorkshopDepositPolicy('${currentSalon.id}', '${dp.type}')">
                    حفظ سياسة المقدم وبيانات الدفع 💾
                  </button>
                </div>`;
              })()}
            </div>`;
            })()}
          ` : state.receptionTab === 'info' ? `
            <!-- Workshop Profile, Location & Contact Details View (بيانات وموقع المشغل ورقم الهاتف) -->
            ${(() => {
              const isSalonClosed = !!(currentSalon.isTemporarilyClosed || currentSalon.isOpen === false);
              return `
            <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; overflow-y: auto;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #F6DDE4; padding-bottom: 10px;">
                <div>
                  <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin: 0 0 3px 0; display: flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-location-dot" style="color: var(--primary);"></i>
                    <span>بيانات المشغل والموقع الجغرافي ورقم الاتصال</span>
                  </h3>
                  <div style="font-size: 11.5px; color: var(--text-muted);">البيانات المعتمدة للمشغل والظاهرة للعملاء في التطبيق وخرائط Google Maps</div>
                </div>
                <span class="${currentSalon.plan === 'pro' ? 'badge-plan-pro' : (currentSalon.plan === 'vip' ? 'badge-plan-vip' : 'badge-plan-plus')}">
                  باقة ${(currentSalon.plan || 'VIP').toUpperCase()}
                </span>
              </div>

              <!-- Main Info Card -->
              <div style="background: white; border: 1.5px solid #F1D2DB; border-radius: 16px; padding: 14px 16px;">
                <div style="display: flex; gap: 14px; align-items: center; margin-bottom: 12px;">
                  <img src="${currentSalon.image}" style="width: 70px; height: 70px; border-radius: 16px; object-fit: cover; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
                  <div>
                    <h4 style="font-size: 16px; font-weight: 900; color: #2D0C1E; margin: 0 0 4px 0;">${currentSalon.name} ${currentSalon.badge || ''}</h4>
                    <div style="font-size: 12px; color: #8A526E; font-weight: 700;">${currentSalon.type || 'صالون نسائي'} • ${currentSalon.city} (${currentSalon.district || 'حي الخزامى'})</div>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">ساعات العمل: ${currentSalon.hours || '1:00 م - 10:00 م'}</div>
                  </div>
                </div>

                <!-- Phone Contact Box with Change Phone Button -->
                <div style="background: #FFF9F7; border: 1px solid #FED7AA; border-radius: 12px; padding: 10px 14px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <div style="font-size: 11px; color: #9A3412; font-weight: 800;">رقم هاتف المشغل للتواصل المباشر</div>
                    <strong style="font-size: 14px; color: #2D0C1E;" dir="ltr">${currentSalon.phone || '0551100221'}</strong>
                  </div>
                  <button type="button" onclick="openEditSalonPhoneModal('${currentSalon.id}')" class="btn-glow" style="padding: 6px 14px; font-size: 11.5px; border-radius: 10px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
                    <i class="fa-solid fa-pen-to-square"></i> تغيير رقم الهاتف
                  </button>
                </div>

                <!-- Google Maps Location Box with Change Location Button -->
                <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 12px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <div style="font-size: 11px; color: #166534; font-weight: 800;">الموقع الجغرافي (Google Maps)</div>
                    <div style="font-size: 12px; color: #14532D; font-weight: 700;">الإحداثيات: ${currentSalon.lat || 24.1485}, ${currentSalon.lng || 47.3090}</div>
                    <div style="font-size: 10.5px; color: #15803D; margin-top: 2px;">العنوان: ${currentSalon.district || 'حي الخزامى'} — ${currentSalon.city}</div>
                  </div>
                  <button type="button" onclick="openEditSalonLocationModal('${currentSalon.id}')" class="btn-glow-outline" style="padding: 6px 14px; font-size: 11.5px; border-radius: 10px; color: #166534; border-color: #86EFAC; background: white; display: inline-flex; align-items: center; gap: 6px; cursor: pointer;">
                    <i class="fa-solid fa-map-location-dot"></i> تغيير الموقع
                  </button>
                </div>
              </div>

              <!-- Quick Status Display for this workshop -->
              <div style="background: white; border: 1.5px solid #F1D2DB; border-radius: 16px; padding: 12px 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div style="border: 1px solid #F4E2E7; border-radius: 12px; padding: 10px; text-align: center;">
                  <div style="font-size: 11.5px; font-weight: 800; color: #4B071D; margin-bottom: 6px;">حالة استقبال الحجوزات</div>
                  <span style="display: inline-block; padding: 3px 10px; border-radius: 8px; font-size: 11px; font-weight: 800; background: ${isSalonClosed ? '#FEE2E2' : '#DCFCE7'}; color: ${isSalonClosed ? '#991B1B' : '#15803D'};">
                    ${isSalonClosed ? '🔴 استقبال مغلق مؤقتًا' : '🟢 مفتوح ومتاح بالمدينة'}
                  </span>
                </div>
                <div style="border: 1px solid #F4E2E7; border-radius: 12px; padding: 10px; text-align: center;">
                  <div style="font-size: 11.5px; font-weight: 800; color: #4B071D; margin-bottom: 6px;">استقبال باقات الهدايا</div>
                  <span style="display: inline-block; padding: 3px 10px; border-radius: 8px; font-size: 11px; font-weight: 800; background: ${(isSalonClosed || state.giftsPaused) ? '#FEE2E2' : '#FEF3C7'}; color: ${(isSalonClosed || state.giftsPaused) ? '#991B1B' : '#B45309'};">
                    ${isSalonClosed ? '🔴 متوقف (إغلاق مؤقت)' : (state.giftsPaused ? '⏸️ متوقف مؤقتاً' : '🎁 متاح ومفعل')}
                  </span>
                </div>
              </div>
            </div>`;
            })()}
          ` : (!selectedItem || selectedItem.id === '---') ? `
            <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 30px 14px; background: white; border-radius: 18px; border: 1.5px solid #F9D5DF;">
              <div style="font-size: 42px; margin-bottom: 10px;">${currentSalon.badge || '🏬'}</div>
              <h3 style="font-size: 19px; font-weight: 900; color: #2D0C1E; margin-bottom: 6px;">لوحة تحكم مشغل ${currentSalon.name}</h3>
              <div style="font-size: 12.5px; color: var(--text-muted); margin-bottom: 18px;">${currentSalon.city} (${currentSalon.district || 'حي الخزامى'}) • باقة ${(currentSalon.plan || 'VIP').toUpperCase()}</div>
              <div style="display: flex; gap: 10px; justify-content: center;">
                <button type="button" class="btn-glow" onclick="state.receptionTab='portfolio'; renderReceptionDashboard();" style="padding: 8px 16px; font-size: 12px; border-radius: 12px;">معرض الأعمال (${(state.portfolio || []).filter(p => p.salonId === currentSalon.id).length})</button>
                <button type="button" class="btn-glow-outline" onclick="state.receptionTab='info'; renderReceptionDashboard();" style="padding: 8px 16px; font-size: 12px; border-radius: 12px;">الموقع والبيانات</button>
              </div>
            </div>
          ` : selectedItem.isGift ? `
            <!-- ═══════════════════════════════════════════════════════
                 Main Gift Details View – Full Dynamic (Frame 16)
            ═══════════════════════════════════════════════════════ -->
            <div>
              <!-- Header: Gift Box Art + Gift Number + Status Badge -->
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
                <!-- Right (RTL): title, id, badge -->
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <div style="width: 38px; height: 38px; background: linear-gradient(135deg, #FFB300, #FF5722); border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(255,87,34,0.3);">
                      <i class="fa-solid fa-gift" style="color: white; font-size: 19px;"></i>
                    </div>
                    <span style="font-size: 21px; font-weight: 800; color: #4B071D;">هدية رقم</span>
                  </div>
                  <h2 style="font-size: 38px; font-weight: 900; color: #2D0C1E; margin: 0 0 6px 0; line-height: 1;">
                    #${selectedItem.id}
                  </h2>
                  <!-- Dynamic Status Badge -->
                  ${selectedItem.status === 'completed' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #DCFCE7; color: #15803D; border: 1px solid #86EFAC;">
                      <i class="fa-solid fa-check-double"></i><span>اكتملت الخدمة</span>
                    </div>
                  ` : selectedItem.status === 'confirmed' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #DCFCE7; color: #15803D; border: 1px solid #86EFAC;">
                      <i class="fa-solid fa-circle-check"></i><span>مؤكد</span>
                    </div>
                  ` : `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: linear-gradient(135deg, #FFE7D1 0%, #FFDCC7 100%); color: #B45309; border: 1px solid #FED7AA; box-shadow: 0 2px 6px rgba(180,83,9,0.1);">
                      <i class="fa-regular fa-clock"></i>
                      <span>${selectedItem.statusLabel || 'بانتظار التحويل'}</span>
                    </div>
                  `}
                </div>
                <!-- Gift Box Art -->
                <div style="width: 180px; height: 105px; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 20px rgba(211,51,64,0.15); border: 1px solid #FFE4EC;">
                  <img src="assets/extracted/gift_box_reception.jpg" alt="Gift Box" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
              </div>

              <!-- Services Card + Appointment Card (2-col grid) -->
              <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 12px; margin-bottom: 12px;">
                <!-- Services with real images + count -->
                <div style="background: #FFF9F7; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 10px 14px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                    <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 800; color: #9A3412;">
                      <i class="fa-solid fa-spa" style="color: var(--primary);"></i>
                      <span>الخدمات</span>
                    </div>
                    <span style="font-size: 11px; font-weight: 800; color: #8A526E;">عدد الخدمات: ${(selectedItem.servicesList || []).length || selectedItem.servicesCount || 1}</span>
                  </div>
                  <!-- Services with carousel if >2 -->
                  ${(() => {
                    const svcs = selectedItem.servicesList && selectedItem.servicesList.length > 0
                      ? selectedItem.servicesList
                      : [{ name: selectedItem.service || 'خدمة هدية' }];
                    const idx = state.giftServiceIdx || 0;
                    const pageSize = 2;
                    const page = svcs.slice(idx, idx + pageSize);
                    const hasNext = idx + pageSize < svcs.length;
                    const hasPrev = idx > 0;
                    return `
                      <div style="display: flex; gap: 6px; align-items: center;">
                        ${hasPrev ? `<button onclick="state.giftServiceIdx = ${idx - pageSize}; renderReceptionDashboard();" style="background: #FFF0F4; border: 1px solid #FED7AA; border-radius: 8px; padding: 4px 7px; cursor: pointer; color: #9A3412; font-size: 11px;"><i class="fa-solid fa-chevron-right"></i></button>` : ''}
                        <div style="display: flex; gap: 8px; flex: 1;">
                          ${page.map(s => `
                            <div style="flex: 1; display: flex; align-items: center; gap: 7px; background: white; border: 1px solid #FED7AA; border-radius: 12px; padding: 5px 8px; min-width: 0;">
                              <img src="${getReceptionServicePhoto(s)}" alt="${s.name}" style="width: 44px; height: 32px; border-radius: 8px; object-fit: cover; flex-shrink: 0;">
                              <span style="font-size: 11.5px; font-weight: 900; color: #2D0C1E; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${s.name}</span>
                            </div>
                          `).join('')}
                        </div>
                        ${hasNext ? `<button onclick="state.giftServiceIdx = ${idx + pageSize}; renderReceptionDashboard();" style="background: #FFF0F4; border: 1px solid #FED7AA; border-radius: 8px; padding: 4px 7px; cursor: pointer; color: #9A3412; font-size: 11px;"><i class="fa-solid fa-chevron-left"></i></button>` : ''}
                      </div>
                      ${svcs.length > pageSize ? `<div style="text-align: center; font-size: 10px; color: #8A526E; margin-top: 4px;">${Math.floor(idx/pageSize)+1} / ${Math.ceil(svcs.length/pageSize)}</div>` : ''}
                    `;
                  })()}
                </div>
                <!-- Appointment -->
                <div style="background: #FFF9F7; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 10px 14px; text-align: center; display: flex; flex-direction: column; justify-content: center;">
                  <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 11.5px; font-weight: 800; color: #9A3412; margin-bottom: 2px;">
                    <i class="fa-regular fa-calendar-days" style="color: var(--primary);"></i>
                    <span>الموعد</span>
                  </div>
                  <div style="font-size: 11px; color: #8A526E; font-weight: 700;">${selectedItem.date || selectedItem.appointment || '—'}</div>
                  <strong style="font-size: 18px; font-weight: 900; color: #2D0C1E;">${selectedItem.time || '—'}</strong>
                </div>
              </div>

              ${selectedItem.rescheduleStatus === 'pending_approval' ? `
                <div style="background: #FFF7ED; border: 1.5px solid #FDBA74; border-radius: 14px; padding: 10px 14px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px;">
                  <div>
                    <div style="font-size: 12px; font-weight: 900; color: #9A3412;">📅 طلب تغيير موعد الهدية من المستفيدة</div>
                    <div style="font-size: 11px; color: #4B1E2D;">الموعد الجديد المطلوب: <strong>${selectedItem.requestedDate} — ${selectedItem.requestedTime}</strong></div>
                  </div>
                  <div style="display: flex; gap: 6px; flex-shrink: 0;">
                    <button type="button" class="btn-glow" style="padding: 6px 12px; font-size: 11px; background: #16A34A;" onclick="decideGiftReschedule(${selectedItem.id}, 'approve')">اعتماد الموعد ✔</button>
                    <button type="button" class="btn-glow-outline" style="padding: 6px 10px; font-size: 11px; color: #DC2626; border-color: #FCA5A5;" onclick="decideGiftReschedule(${selectedItem.id}, 'reject')">رفض</button>
                  </div>
                </div>
              ` : ''}

              <!-- 3-Col Verification Row: المشغل | المستفيدة | الدفع والتحويل -->
              <div style="display: grid; grid-template-columns: 1fr 1fr 1.2fr; gap: 8px; background: white; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 10px 12px; margin-bottom: 12px; text-align: center;">
                <div style="padding: 4px;">
                  <div style="font-size: 11px; color: #8A526E; font-weight: 800; margin-bottom: 3px;">المشغل</div>
                  <span style="font-size: 12px; font-weight: 900; display: inline-flex; align-items: center; gap: 4px; color: ${selectedItem.salonApproved ? '#10B981' : '#C2410C'};">
                    <i class="fa-solid fa-${selectedItem.salonApproved ? 'check' : 'clock'}"></i>
                    ${selectedItem.salonApproved ? 'تمت الموافقة' : 'بانتظار المشغل'}
                  </span>
                </div>
                <div style="padding: 4px; border-right: 1px solid #FED7AA; border-left: 1px solid #FED7AA;">
                  <div style="font-size: 11px; color: #8A526E; font-weight: 800; margin-bottom: 3px;">المستفيدة</div>
                  <span style="font-size: 12px; font-weight: 900; display: inline-flex; align-items: center; gap: 4px; color: ${selectedItem.recipientApproved ? '#10B981' : '#C2410C'};">
                    <i class="fa-solid fa-${selectedItem.recipientApproved ? 'check' : 'clock'}"></i>
                    ${selectedItem.recipientApproved ? 'تمت الموافقة' : 'لم تُوافق بعد'}
                  </span>
                </div>
                <div style="padding: 4px;">
                  <div style="font-size: 11px; color: #8A526E; font-weight: 800; margin-bottom: 3px;">الدفع والتحويل</div>
                  <div style="display: inline-flex; align-items: center; gap: 6px;">
                    <div style="width: 24px; height: 24px; border-radius: 50%; background: #FFEDD5; display: inline-flex; align-items: center; justify-content: center; color: #C2410C; font-size: 11px;">
                      <i class="fa-solid fa-building-columns"></i>
                    </div>
                    <strong style="font-size: 11px; color: ${selectedItem.status === 'confirmed' || selectedItem.status === 'completed' ? '#10B981' : '#C2410C'};">
                      ${selectedItem.status === 'confirmed' || selectedItem.status === 'completed' ? '✔ تم الدفع' : (selectedItem.transferReported ? '⏳ الدفع تحت المراجعة' : '⏳ في انتظار الدفع')}
                    </strong>
                  </div>
                </div>
              </div>

              <!-- Gift Details Collapsible (بيانات المُهدي والمستفيدة والجوال) -->
              <div style="background: #FFFBF9; border: 1.5px solid #F4E2E7; border-radius: 16px; padding: 10px 14px; margin-bottom: 12px;">
                <div onclick="state.giftDetailsExpanded = !state.giftDetailsExpanded; renderReceptionDashboard();" style="display: flex; align-items: center; justify-content: space-between; cursor: pointer; font-size: 12px; font-weight: 900; color: #4B071D;">
                  <span>تفاصيل الهدية</span>
                  <i class="fa-solid fa-chevron-${state.giftDetailsExpanded ? 'up' : 'down'}" style="color: #9A3412;"></i>
                </div>
                ${state.giftDetailsExpanded ? `
                  <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; border-top: 1px solid #F4E2E7; margin-top: 8px; padding-top: 8px; font-size: 11.5px;">
                    <div>
                      <span style="color: #8A526E; font-weight: 700; display: block;">ملاحظات</span>
                      <strong style="color: #2D0C1E;">🎁 ${selectedItem.notes || 'هدية خاصة'}</strong>
                    </div>
                    <div>
                      <span style="color: #8A526E; font-weight: 700; display: block;">المستفيدة</span>
                      <strong style="color: #2D0C1E;">${selectedItem.recipient || '—'}</strong>
                    </div>
                    <div>
                      <span style="color: #8A526E; font-weight: 700; display: block;">المُهدي</span>
                      <strong style="color: #2D0C1E;">${selectedItem.sender || '—'}</strong>
                    </div>
                    <div>
                      <span style="color: #8A526E; font-weight: 700; display: block;">رقم الجوال</span>
                      <strong style="color: #2D0C1E;" dir="ltr">${selectedItem.rawPhone || selectedItem.phone || '05******'}</strong>
                    </div>
                  </div>
                  <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #F4E2E7; display: flex; justify-content: space-between; font-size: 11.5px;">
                    <span style="color: #8A526E; font-weight: 800;">إجمالي قيمة الهدية:</span>
                    <strong style="color: #FF5500; font-weight: 900;">${selectedItem.totalPrice || 0} ريال</strong>
                  </div>
                  ${selectedItem.transferImage ? `
                    <div style="margin-top: 10px; border-top: 1px solid #F4E2E7; padding-top: 8px;">
                      <div style="font-size: 11px; font-weight: 800; color: #8A526E; margin-bottom: 6px;">صورة التحويل البنكي</div>
                      <img src="${selectedItem.transferImage}" data-src="${selectedItem.transferImage}" alt="صورة التحويل" style="width: 100%; max-height: 100px; border-radius: 10px; object-fit: contain; cursor: zoom-in; border: 1px solid #FED7AA; background: #FFF9F7;" onclick="event.stopPropagation(); openReceiptLightbox(this.getAttribute('data-src'), 'صورة التحويل البنكي')">
                    </div>
                  ` : ''}
                ` : ''}
              </div>
            </div>

            <!-- Bottom Action Buttons -->
            <div style="display: flex; gap: 10px; align-items: center; margin-top: auto;">
              <!-- Call Button -->
              <a href="tel:${selectedItem.rawPhone || selectedItem.phone || '0501234567'}" class="btn-glow-outline" style="text-decoration: none; padding: 11px 20px; border-radius: 24px; font-size: 13.5px; font-weight: 800; border: 1.5px solid #F6DDE4; color: #63394D; background: white; display: inline-flex; align-items: center; gap: 7px;">
                <i class="fa-solid fa-phone" style="color: var(--primary);"></i>
                <span>اتصال</span>
              </a>
              <!-- Main CTA Button -->
              ${selectedItem.status === 'pending_payment' ? `
                <div style="flex: 1; text-align: center; padding: 11px; background: #FFF7ED; color: #C2410C; border-radius: 24px; font-weight: 900; font-size: 12.5px; border: 1px solid #FDBA74;">
                  ⏳ المستفيدة وافقت — في انتظار الدفع (${selectedItem.totalPrice || 0} ريال)
                </div>
              ` : selectedItem.status === 'pending_transfer' || selectedItem.status === 'pending_verification' ? `
                <button class="btn-glow" style="flex: 1; padding: 11px 22px; border-radius: 24px; font-size: 14.5px; font-weight: 900; background: linear-gradient(180deg, #FFAC13 0%, #FF4900 100%); border: 1.5px solid #FFF5D5; box-shadow: 0 4px 16px rgba(255,73,0,0.35); cursor: pointer;" onclick="openConfirmPaymentModal(${selectedItem.id})">
                  <i class="fa-solid fa-circle-check" style="margin-left: 6px;"></i>
                  <span>تأكيد استلام المبلغ (${selectedItem.totalPrice || 0} ريال)</span>
                </button>
              ` : selectedItem.status === 'confirmed' ? `
                <button class="btn-glow" style="flex: 1; padding: 11px 22px; border-radius: 24px; font-size: 14px; font-weight: 900; background: linear-gradient(135deg, #16A34A 0%, #15803D 100%); box-shadow: 0 4px 16px rgba(22,163,74,0.35); cursor: pointer;" onclick="completeGiftServiceInReception(${selectedItem.id})">
                  <i class="fa-solid fa-check-double" style="margin-left: 6px;"></i>
                  <span>إتمام خدمة الهدية ✓</span>
                </button>
              ` : `
                <div style="flex: 1; text-align: center; padding: 11px; background: #DCFCE7; color: #15803D; border-radius: 24px; font-weight: 900; font-size: 13px; border: 1px solid #86EFAC;">
                  ✔ تم تنفيذ خدمة الهدية بالكامل
                </div>
              `}
            </div>
          ` : `
            <!-- ═══════════════════════════════════════════════════════
                 Main Booking Details View – Full Dynamic
            ═══════════════════════════════════════════════════════ -->
            <div>
              <!-- Header: Booking Icon + Code + Turn Number -->
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
                <!-- Right (RTL): title, code, status badge -->
                <div>
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                    <div style="width: 38px; height: 38px; background: linear-gradient(135deg, #FF9500, #FF5500); border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(255,87,34,0.3);">
                      <i class="fa-solid fa-calendar-check" style="color: white; font-size: 19px;"></i>
                    </div>
                    <span style="font-size: 21px; font-weight: 800; color: #4B071D;">حجز رقم</span>
                  </div>
                  <h2 style="font-size: 32px; font-weight: 900; color: #2D0C1E; margin: 0 0 6px 0; line-height: 1; font-family: monospace;" dir="ltr">
                    ${selectedItem.code || selectedItem.id}
                  </h2>
                  <!-- Status Badge (All 8 Lifecycle States) -->
                  ${selectedItem.status === 'in_service' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: linear-gradient(135deg, #FFEDD5 0%, #FED7AA 100%); color: #C2410C; border: 1px solid #FB923C;">
                      <i class="fa-solid fa-wand-magic-sparkles"></i><span>الدور الحالي • جاري تقديم الخدمة</span>
                    </div>
                  ` : selectedItem.status === 'confirmed' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #DCFCE7; color: #15803D; border: 1px solid #86EFAC;">
                      <i class="fa-solid fa-circle-check"></i><span>تم التأكيد • في الانتظار</span>
                    </div>
                  ` : selectedItem.status === 'skipped' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #FFEDD5; color: #9A3412; border: 1px solid #FDBA74;">
                      <i class="fa-solid fa-forward-step"></i><span>تم التخطي مؤقتاً</span>
                    </div>
                  ` : selectedItem.status === 'completed' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #E0F2FE; color: #0369A1; border: 1px solid #BAE6FD;">
                      <i class="fa-solid fa-check-double"></i><span>تم إكمال الخدمة</span>
                    </div>
                  ` : selectedItem.status === 'cancelled' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #FEE2E2; color: #991B1B; border: 1px solid #FECACA;">
                      <i class="fa-solid fa-ban"></i><span>تم الإلغاء</span>
                    </div>
                  ` : selectedItem.status === 'rejected' ? `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: #FEE2E2; color: #B91C1C; border: 1px solid #FECACA;">
                      <i class="fa-solid fa-circle-xmark"></i><span>تم الرفض</span>
                    </div>
                  ` : `
                    <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 14px; font-size: 12px; font-weight: 800; background: linear-gradient(135deg, #FFE7D1 0%, #FFDCC7 100%); color: #B45309; border: 1px solid #FED7AA;">
                      <i class="fa-regular fa-clock"></i><span>في انتظار التأكيد</span>
                    </div>
                  `}
                </div>
                <!-- Queue Turn Number Card -->
                <div style="background: linear-gradient(135deg, #FFF6F0 0%, #FFEDE2 100%); border: 2px solid #FFBD99; border-radius: 18px; padding: 10px 18px; text-align: center; box-shadow: 0 4px 14px rgba(255,85,0,0.12);">
                  <div style="font-size: 11px; font-weight: 800; color: #9A3412; margin-bottom: 2px;">رقم الدور</div>
                  <strong style="font-size: 32px; font-weight: 900; color: #FF5500; font-family: 'Cairo', 'Tajawal', sans-serif; line-height: 1;">
                    #${selectedItem.turnNumber || '—'}
                  </strong>
                  <div style="font-size: 10px; color: #8A526E; font-weight: 700; margin-top: 2px;">
                    ${selectedItem.time || 'دور مباشر'}
                  </div>
                </div>
              </div>

              <!-- Rejection Reason Banner -->
              ${selectedItem.status === 'rejected' ? `
                <div style="background: #FEF2F2; border: 1.5px solid #FECACA; border-radius: 14px; padding: 10px 14px; margin-bottom: 12px; color: #991B1B; font-size: 12px;">
                  <strong style="display: block; font-size: 13px; margin-bottom: 3px;">سبب رفض الحجز:</strong>
                  <span>${selectedItem.rejectionReason || 'نعتذر، المشغل مكتمل حالياً'}</span>
                </div>
              ` : ''}

              <!-- Services (with images + carousel) + Appointment (2-col) -->
              <div style="display: grid; grid-template-columns: 1.5fr 1fr; gap: 12px; margin-bottom: 12px;">
                <!-- Services Card -->
                <div style="background: #FFF9F7; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 10px 14px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                    <div style="display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 800; color: #9A3412;">
                      <i class="fa-solid fa-spa" style="color: var(--primary);"></i>
                      <span>الخدمات المطلوبة</span>
                    </div>
                    <span style="font-size: 11px; font-weight: 800; color: #8A526E;">
                      عدد الخدمات: ${(selectedItem.servicesList || []).length || 1}
                    </span>
                  </div>
                  ${selectedItem.offerId ? `
                    <div style="background: linear-gradient(135deg, #FFF7ED, #FFFBEB); border: 1px solid #FDBA74; border-radius: 12px; padding: 8px 10px; margin-bottom: 8px; font-size: 11px;">
                      <div style="font-weight: 900; color: #9A3412;">🏷️ حجز عرض تسويقي: ${selectedItem.offerTitle || selectedItem.service}</div>
                      <div style="color: #7C2D12; margin-top: 2px;">
                        السعر: <strong>${selectedItem.totalPrice} ريال</strong>
                        ${selectedItem.offerOldPrice && Number(selectedItem.offerOldPrice) > Number(selectedItem.totalPrice) ? ` (بدلاً من ${selectedItem.offerOldPrice} ريال • خصم ${selectedItem.offerDiscountPercent || Math.round(((selectedItem.offerOldPrice - selectedItem.totalPrice) / selectedItem.offerOldPrice) * 100)}%)` : ''}
                      </div>
                      ${Array.isArray(selectedItem.offerServices) && selectedItem.offerServices.length ? `<div style="color: #72082B; margin-top: 2px; font-weight: 700;">الخدمات المشمولة: ${selectedItem.offerServices.join(' • ')}</div>` : ''}
                    </div>
                  ` : ''}
                  ${(() => {
                    const svcs = selectedItem.servicesList && selectedItem.servicesList.length > 0
                      ? selectedItem.servicesList
                      : [{ name: selectedItem.service || 'خدمة مشغل', price: selectedItem.totalPrice || 0 }];
                    const idx = state.bookingServiceIdx || 0;
                    const pageSize = 2;
                    const page = svcs.slice(idx, idx + pageSize);
                    const hasNext = idx + pageSize < svcs.length;
                    const hasPrev = idx > 0;
                    return `
                      <div style="display: flex; gap: 6px; align-items: center; margin-bottom: 4px;">
                        ${hasPrev ? `<button onclick="state.bookingServiceIdx = ${idx - pageSize}; renderReceptionDashboard();" style="background: #FFF0F4; border: 1px solid #FED7AA; border-radius: 8px; padding: 4px 7px; cursor: pointer; color: #9A3412; font-size: 11px; flex-shrink: 0;"><i class="fa-solid fa-chevron-right"></i></button>` : ''}
                        <div style="display: flex; gap: 6px; flex: 1; min-width: 0;">
                          ${page.map(s => `
                            <div style="flex: 1; display: flex; align-items: center; gap: 7px; background: white; border: 1px solid #FED7AA; border-radius: 12px; padding: 5px 8px; min-width: 0;">
                              <img src="${getReceptionServicePhoto(s)}" alt="${s.name}" style="width: 44px; height: 32px; border-radius: 8px; object-fit: cover; flex-shrink: 0;">
                              <div style="min-width: 0;">
                                <div style="font-size: 11.5px; font-weight: 900; color: #2D0C1E; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${s.name}</div>
                                ${s.price ? `<div style="font-size: 10px; color: #FF5500; font-weight: 800;">${s.price} ر</div>` : ''}
                              </div>
                            </div>
                          `).join('')}
                        </div>
                        ${hasNext ? `<button onclick="state.bookingServiceIdx = ${idx + pageSize}; renderReceptionDashboard();" style="background: #FFF0F4; border: 1px solid #FED7AA; border-radius: 8px; padding: 4px 7px; cursor: pointer; color: #9A3412; font-size: 11px; flex-shrink: 0;"><i class="fa-solid fa-chevron-left"></i></button>` : ''}
                      </div>
                      ${svcs.length > pageSize ? `<div style="text-align: center; font-size: 10px; color: #8A526E;">${Math.floor(idx/pageSize)+1} / ${Math.ceil(svcs.length/pageSize)}</div>` : ''}
                    `;
                  })()}
                </div>
                <!-- Customer Info + Appointment -->
                <div style="background: #FFF9F7; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 10px 14px; display: flex; flex-direction: column; justify-content: space-between;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 800; color: #9A3412; margin-bottom: 4px; flex-wrap: wrap;">
                      <i class="fa-regular fa-user" style="color: var(--primary);"></i>
                      <span>بيانات العميلة</span>
                      ${selectedItem.source === 'workshop_manual' ? `<span style="background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; font-size: 10px; padding: 1px 7px; border-radius: 999px; font-weight: 800;">✍️ إضافة يدوية من المشغل</span>` : ''}
                    </div>
                    <div style="font-size: 13px; font-weight: 900; color: #2D0C1E; margin-bottom: 2px;">${selectedItem.customerName || '—'}</div>
                    <div style="font-size: 11px; font-weight: 800; color: #72082B; margin-bottom: 2px;">👩‍💼 الموظفة: ${selectedItem.employeeName || 'أي موظفة متاحة'}</div>
                    ${(selectedItem.notes && !(selectedItem.employeeName && selectedItem.employeeName !== 'أي موظفة متاحة' && selectedItem.notes === 'بدون تفضيل موظفة')) ? `<div style="font-size: 10.5px; font-weight: 700; color: #8A526E; margin-bottom: 4px;">📝 ${selectedItem.notes}</div>` : ''}
                    <div style="display: flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 800; color: #9A3412; margin-bottom: 2px; margin-top: 6px;">
                      <i class="fa-regular fa-calendar-days" style="color: var(--primary);"></i>
                      <span>الموعد</span>
                    </div>
                    <div style="font-size: 15px; font-weight: 900; color: #2D0C1E;">${selectedItem.date ? `${selectedItem.date} — ${selectedItem.time || ''}` : (selectedItem.appointment || selectedItem.time || 'دور مباشر')}</div>
                  </div>
                  <a href="tel:${selectedItem.customerPhone || '0551112233'}" class="btn-glow-outline" style="text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: 100%; padding: 6px 0; border-radius: 12px; font-size: 11px; font-weight: 800; color: #63394D; background: white; border: 1.5px solid #F6DDE4; margin-top: 8px;">
                    <i class="fa-solid fa-phone" style="color: var(--primary);"></i>
                    <span>${selectedItem.customerPhone || '0551112233'}</span>
                  </a>
                </div>
              </div>

              <!-- Total Price & Deposit Payment Breakdown Row -->
              ${(() => {
                const totAmt = Number(selectedItem.totalAmount ?? selectedItem.totalPrice ?? 0);
                const reqDep = Number(selectedItem.requiredDeposit || 0);
                const paidAmt = Number(selectedItem.amountPaid || 0);
                const remAmt = selectedItem.remainingAmount !== undefined ? Number(selectedItem.remainingAmount) : Math.max(0, totAmt - paidAmt);
                const pStatus = selectedItem.paymentStatus || 'not_required';
                const isVerified = pStatus === 'paid_verified' || pStatus === 'paid';
                const isPendingReview = pStatus === 'payment_pending_review' || pStatus === 'pending_verification';
                const isRejectedPay = pStatus === 'payment_rejected';
                const pLabel = isVerified ? 'تم تأكيد الدفع ✅'
                  : (pStatus === 'partially_paid' ? 'تم دفع جزء من المبلغ 💳'
                  : (isPendingReview ? 'إثبات دفع بانتظار المراجعة ⏳'
                  : (isRejectedPay ? 'تم رفض إثبات الدفع ❌'
                  : (pStatus === 'refund_pending' || pStatus === 'refunded' ? 'بانتظار/تم الاسترداد ↩️'
                  : (reqDep > 0 ? 'بانتظار دفع المقدم 💳' : 'لا يتطلب مقدم')))));
                const pStyle = isVerified ? 'background:#DCFCE7; color:#15803D;'
                  : (pStatus === 'partially_paid' ? 'background:#E0F2FE; color:#0369A1;'
                  : (isPendingReview ? 'background:#FFEDD5; color:#C2410C;'
                  : (isRejectedPay ? 'background:#FEE2E2; color:#B91C1C;'
                  : (pStatus === 'refund_pending' || pStatus === 'refunded' ? 'background:#F1F5F9; color:#475569;'
                  : 'background:#FEF3C7; color:#B45309;'))));
                const rawProof = selectedItem.receiptUrl || selectedItem.transferImage || selectedItem.receiptImage || '';
                const protectedProofSrc = rawProof
                  ? (rawProof.startsWith('/api/booking-receipts/') ? `${rawProof}?role=operator&salonId=${encodeURIComponent(currentSalon.id)}` : rawProof)
                  : '';
                const snapPay = selectedItem.paymentPolicySnapshot?.paymentDetails || null;
                return `
                <div style="background: white; border: 1.5px solid #FED7AA; border-radius: 16px; padding: 10px 14px; margin-bottom: 12px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <div>
                      <span style="font-size: 11px; color: #8A526E; font-weight: 800;">نوع الحجز:</span>
                      <strong style="font-size: 12px; color: #2D0C1E; margin-right: 4px;">
                        ${selectedItem.kind === 'advance' ? 'حجز مسبق' : 'دور مباشر (Queue)'}
                      </strong>
                    </div>
                    <span style="font-size: 10.5px; font-weight: 900; padding: 3px 10px; border-radius: 10px; ${pStyle}">${pLabel}</span>
                  </div>
                  <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding-top: 6px; border-top: 1px dashed #F4E2E7; text-align: center; font-size: 11px;">
                    <div><span style="color:#8A526E; display:block;">الإجمالي</span><strong style="color:#2D0C1E; font-size:13px;">${totAmt} ر</strong></div>
                    <div><span style="color:#8A526E; display:block;">المقدم المطلوب</span><strong style="color:#FF5500; font-size:13px;">${reqDep} ر</strong></div>
                    <div><span style="color:#8A526E; display:block;">المدفوع فعلياً</span><strong style="color:#15803D; font-size:13px;">${paidAmt} ر</strong></div>
                    <div><span style="color:#8A526E; display:block;">المتبقي</span><strong style="color:#E11D48; font-size:13px;">${remAmt} ر</strong></div>
                  </div>
                  ${snapPay && snapPay.accountHolder ? `
                    <div style="margin-top: 6px; padding: 6px 8px; border-radius: 10px; background: #FFF9FB; border: 1px solid #F4DCE4; font-size: 10.5px; color: #491023;">
                      <strong>بيانات الدفع وقت الحجز:</strong> ${snapPay.bankName || 'تحويل'} — ${snapPay.accountHolder} ${snapPay.iban ? `• IBAN: <span dir="ltr">${snapPay.iban}</span>` : (snapPay.accountNumber ? `• حساب: ${snapPay.accountNumber}` : '')}
                    </div>
                  ` : ''}
                  ${selectedItem.paymentProofSubmittedAt ? `<div style="font-size:10px; color:var(--text-muted); margin-top:4px;">وقت إرسال الإثبات: <strong>${new Date(selectedItem.paymentProofSubmittedAt).toLocaleString('ar-EG', { timeZone: 'Asia/Riyadh' })}</strong></div>` : ''}
                  ${selectedItem.paymentReviewedBy ? `<div style="font-size:10px; color:#15803D; margin-top:2px;">راجعه: <strong>${selectedItem.paymentReviewedBy}</strong> (${selectedItem.paymentReviewedAt ? new Date(selectedItem.paymentReviewedAt).toLocaleString('ar-EG', { timeZone: 'Asia/Riyadh' }) : ''})</div>` : ''}
                  ${selectedItem.paymentRejectionReason ? `<div style="font-size:10.5px; color:#B91C1C; margin-top:3px; font-weight:800;">سبب الرفض: ${selectedItem.paymentRejectionReason}</div>` : ''}
                  ${protectedProofSrc ? `
                    <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #F4E2E7;">
                      <div style="font-size: 10.5px; font-weight: 800; color: #8A526E; margin-bottom: 4px;">صورة إثبات التحويل البنكي:</div>
                      <img src="${protectedProofSrc}" data-src="${protectedProofSrc}" alt="إثبات التحويل" style="width: 100%; max-height: 110px; border-radius: 10px; object-fit: contain; cursor: zoom-in; border: 1px solid #FED7AA; background: #FFF9F7;" onclick="event.stopPropagation(); openReceiptLightbox(this.getAttribute('data-src'), 'إثبات التحويل البنكي — ${selectedItem.code || selectedItem.id}')">
                    </div>
                  ` : ''}
                  ${(isPendingReview || (remAmt > 0 && !isVerified && selectedItem.status !== 'rejected' && selectedItem.status !== 'cancelled')) ? `
                    <div style="display: flex; flex-direction: column; gap: 6px; margin-top: 8px; padding-top: 6px; border-top: 1px dashed #F4E2E7;">
                      ${isPendingReview ? `
                        <div style="display: flex; gap: 6px;">
                          <button type="button" class="btn-glow" style="flex: 1.4; padding: 7px 10px; font-size: 11.5px; background: #16A34A;" onclick="confirmBookingPaymentInReception('${selectedItem.id}', true, ${selectedItem.pendingPaymentAmount || reqDep || remAmt})">
                            قبول الدفع (${selectedItem.pendingPaymentAmount || reqDep || remAmt} ر) ✔
                          </button>
                          <button type="button" class="btn-glow-outline" style="flex: 1; padding: 7px 8px; font-size: 11.5px; color: #DC2626; border-color: #FECACA;" onclick="rejectBookingPaymentInReception('${selectedItem.id}')">
                            رفض الدفع ✖
                          </button>
                        </div>
                        <input type="text" id="rec_pay_reject_reason_${selectedItem.id}" class="form-control" placeholder="اكتب سبب رفض الإثبات (مطلوب عند الرفض)..." style="border-radius: 10px; font-size: 11px;">
                      ` : reqDep > 0 && paidAmt < reqDep ? `
                        <div style="font-size: 10.5px; color: #9A3412; font-weight: 800; text-align: center;">⏳ بانتظار رفع العميلة لإثبات دفع المقدم (${reqDep} ر) قبل الاعتماد</div>
                      ` : `
                        <button type="button" class="btn-glow-outline" style="flex: 1; padding: 5px 10px; font-size: 11px; color: #15803D; border-color: #86EFAC;" onclick="confirmBookingPaymentInReception('${selectedItem.id}', true, ${remAmt}, true)">
                          تأكيد استلام المتبقي نقداً/بالفرع (${remAmt} ر) ✅
                        </button>
                      `}
                    </div>
                  ` : ''}
                </div>`;
              })()}

              <!-- Pending Customer Amendment Review Panel -->
              ${selectedItem.pendingAmendment ? (() => {
                const pa = selectedItem.pendingAmendment;
                const os = pa.oldSnapshot || {};
                const ns = pa.newSnapshot || {};
                const pb = pa.priceBreakdown || {};
                return `
                  <div style="background: #FFFBEB; border: 1.5px solid #F59E0B; border-radius: 16px; padding: 10px 12px; margin-bottom: 10px; direction: rtl; font-size: 11.5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                      <strong style="color:#92400E;">📝 طلب تعديل من العميل بانتظار الموافقة</strong>
                      <span style="font-size:10px;font-weight:800;background:#FEF3C7;color:#B45309;padding:2px 7px;border-radius:8px;">الفرق: ${(pb.priceDifference || 0) >= 0 ? '+' : ''}${pb.priceDifference || 0} ر</span>
                    </div>
                    <div style="font-size:11px;color:#451A03;line-height:1.6;">
                      <div><strong>الخدمات:</strong> ${os.servicesSummary || '—'} ← <strong style="color:#15803D;">${ns.servicesSummary || pa.servicesSummary || '—'}</strong></div>
                      <div><strong>الموظفة:</strong> ${os.employeeName || '—'} ← <strong>${ns.employeeName || pa.employeeName || '—'}</strong></div>
                      <div><strong>الموعد:</strong> ${os.date || ''} ${os.time || ''} ← <strong>${ns.date || ''} ${ns.time || ''}</strong></div>
                      <div><strong>التكلفة:</strong> ${pb.previousTotal ?? 0} ر ← <strong style="color:#FF5500;">${pb.newTotal ?? 0} ر</strong></div>
                    </div>
                    <div style="display:flex;gap:8px;margin-top:8px;">
                      <button type="button" class="btn-glow" style="flex:1;padding:7px 12px;font-size:11.5px;border-radius:12px;background:#10B981;cursor:pointer;" onclick="approveBookingAmendmentInReception('${selectedItem.id}','${currentSalon.id}')">قبول التعديل ✅</button>
                      <button type="button" class="btn-glow-outline" style="flex:1;padding:7px 12px;font-size:11.5px;border-radius:12px;color:#DC2626;border-color:#FECACA;cursor:pointer;" onclick="rejectBookingAmendmentInReception('${selectedItem.id}','${currentSalon.id}')">رفض التعديل ❌</button>
                    </div>
                  </div>
                `;
              })() : ''}

              ${Array.isArray(selectedItem.amendmentHistory) && selectedItem.amendmentHistory.length ? `
                <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:8px 10px;margin-bottom:10px;font-size:10.5px;direction:rtl;">
                  <strong style="color:#334155;">📜 سجل التعديلات (${selectedItem.amendmentHistory.length}):</strong>
                  <div style="margin-top:4px;color:#475569;">
                    ${selectedItem.amendmentHistory.slice(0, 2).map(ah => `
                      <div>• ${ah.approvalStatus === 'approved' ? '✅ معتمد' : '❌ مرفوض'} — ${ah.priceBefore} ر ← ${ah.priceAfter} ر (${ah.reviewedAt ? new Date(ah.reviewedAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : ''})</div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <!-- Action Buttons (Explicit per real DB status — never defaults to rejected) -->
              <div style="display: flex; gap: 8px; align-items: center; margin-top: auto; flex-wrap: wrap;">
                ${isBookingEligibleForApproval(selectedItem) ? `
                  <button type="button" class="btn-glow-outline" style="padding: 11px 22px; border-radius: 24px; font-size: 13.5px; font-weight: 800; border: 1.5px solid #FECACA; color: #DC2626; background: #FEF2F2;" onclick="openRejectBookingModal('${selectedItem.id}')">
                    <i class="fa-solid fa-ban" style="margin-left: 6px;"></i>
                    <span>رفض الحجز</span>
                  </button>
                  <button type="button" class="btn-glow" style="flex: 1; padding: 11px 22px; border-radius: 24px; font-size: 15px; font-weight: 900; background: linear-gradient(180deg, #10B981 0%, #059669 100%); border: 1.5px solid #A7F3D0; box-shadow: 0 4px 16px rgba(16,185,129,0.35); cursor: pointer;" onclick="approveBookingInReception('${selectedItem.id}')">
                    <i class="fa-solid fa-circle-check" style="margin-left: 6px;"></i>
                    <span>قبول الحجز وتأكيد الدور</span>
                  </button>
                ` : selectedItem.status === 'confirmed' ? `
                  <button type="button" class="btn-glow" style="flex: 1.2; padding: 11px 16px; border-radius: 24px; font-size: 13.5px; font-weight: 900; cursor: pointer;" onclick="startQueueTurnInReception('${selectedItem.id}')">
                    <i class="fa-solid fa-play" style="margin-left: 5px;"></i>
                    <span>بدء الخدمة (دور #${selectedItem.turnNumber || '—'})</span>
                  </button>
                  <button type="button" class="btn-glow-outline" style="padding: 11px 14px; border-radius: 24px; font-size: 12.5px; font-weight: 800;" onclick="skipBookingInReception('${selectedItem.id}')">
                    ⏭️ تخطي مؤقت
                  </button>
                  <button type="button" class="btn-glow-outline" style="padding: 11px 12px; border-radius: 24px; font-size: 12px; font-weight: 800; color: #DC2626; border-color: #FECACA;" onclick="cancelQueueTurnInReception('${selectedItem.id}')">
                    إلغاء
                  </button>
                ` : selectedItem.status === 'in_service' ? `
                  <button type="button" class="btn-glow" style="flex: 1.2; padding: 11px 18px; border-radius: 24px; font-size: 14px; font-weight: 900; background: linear-gradient(135deg, #16A34A, #15803D); cursor: pointer;" onclick="completeQueueTurnInReception('${selectedItem.id}')">
                    <i class="fa-solid fa-check-double" style="margin-left: 5px;"></i>
                    <span>إنهاء الخدمة والانتقال للتالي</span>
                  </button>
                  <button type="button" class="btn-glow-outline" style="padding: 11px 14px; border-radius: 24px; font-size: 12.5px; font-weight: 800;" onclick="skipBookingInReception('${selectedItem.id}')">
                    ⏭️ تخطي مؤقت
                  </button>
                ` : selectedItem.status === 'skipped' ? `
                  <button type="button" class="btn-glow" style="flex: 1; padding: 11px 18px; border-radius: 24px; font-size: 14px; font-weight: 900; background: linear-gradient(135deg, #10B981, #059669); cursor: pointer;" onclick="restoreBookingInReception('${selectedItem.id}')">
                    <i class="fa-solid fa-rotate-left" style="margin-left: 5px;"></i>
                    <span>إعادة إلى الانتظار (دور #${selectedItem.turnNumber || '—'})</span>
                  </button>
                  <button type="button" class="btn-glow-outline" style="padding: 11px 14px; border-radius: 24px; font-size: 12.5px; font-weight: 800; color: #DC2626; border-color: #FECACA;" onclick="cancelQueueTurnInReception('${selectedItem.id}')">
                    إلغاء الحجز
                  </button>
                ` : selectedItem.status === 'completed' ? `
                  <div style="flex: 1; text-align: center; padding: 11px; background: #E0F2FE; color: #0369A1; border-radius: 24px; font-weight: 900; font-size: 13.5px; border: 1px solid #BAE6FD;">
                    ✔ تم إكمال الخدمة بنجاح — دور #${selectedItem.turnNumber || '—'}
                  </div>
                ` : selectedItem.status === 'cancelled' ? `
                  <div style="flex: 1; text-align: center; padding: 11px; background: #FEE2E2; color: #991B1B; border-radius: 24px; font-weight: 900; font-size: 13.5px; border: 1px solid #FECACA;">
                    ✖ تم إلغاء هذا الحجز
                  </div>
                ` : selectedItem.status === 'rejected' ? `
                  <div style="flex: 1; text-align: center; padding: 11px; background: #FEE2E2; color: #B91C1C; border-radius: 24px; font-weight: 900; font-size: 13.5px; border: 1px solid #FECACA;">
                    ✖ تم رفض هذا الحجز
                  </div>
                ` : `
                  <div style="flex: 1; text-align: center; padding: 11px; background: #FEF3C7; color: #B45309; border-radius: 24px; font-weight: 900; font-size: 13.5px; border: 1px solid #FDE68A;">
                    ⏳ حالة الحجز: ${selectedItem.statusLabel || selectedItem.status}
                  </div>
                `}
                ${!['cancelled', 'rejected', 'completed'].includes(selectedItem.status) ? `
                  <button type="button" class="btn-glow-outline" style="padding: 10px 14px; border-radius: 24px; font-size: 12px; font-weight: 800; border-color: #BFDBFE; color: #1D4ED8; background: #EFF6FF;" onclick="openRescheduleBookingModal('${selectedItem.id}', '${currentSalon.id}')">
                    ✏️ تعديل الموعد
                  </button>
                ` : ''}
              </div>
            </div>
          `}
        </div>

        <!-- 3. RIGHT COLUMN: Bookings List Panel (مجموعة الحجوزات اليمنى) -->
        <div style="direction: rtl; width: 330px; background: rgba(255,255,255,0.92); border: 1.5px solid #F6DDE4; border-radius: 22px; padding: 14px 12px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 18px rgba(120,40,75,0.05); flex-shrink: 0;">
          <div style="overflow-y: auto; flex: 1;">
            
            <!-- Header: Title & Manual Booking Button -->
            <div style="font-size: 15px; font-weight: 900; color: #2D0C1E; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #FFF4EE; display: inline-flex; align-items: center; justify-content: center; color: var(--primary);">
                  <i class="fa-regular fa-calendar"></i>
                </div>
                <span>الحجوزات</span>
              </div>
              <button type="button" class="btn-glow" style="padding: 6px 11px; font-size: 11px; font-weight: 800; border-radius: 12px; cursor: pointer;" onclick="openManualBookingModal('${currentSalon.id}')">
                + إضافة حجز يدوي
              </button>
            </div>

            <!-- Filter Tabs: الكل | الحجوزات | العروض | الهدايا -->
            <div style="display: flex; gap: 5px; margin-bottom: 10px;">
              <button onclick="state.receptionFilter='all'; renderReceptionDashboard();" style="flex:1; padding: 6px 4px; border-radius: 14px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter==='all' ? 'background: linear-gradient(135deg, #FFAC13 0%, #FF4900 100%); color: white; box-shadow: 0 2px 8px rgba(255,73,0,0.3);' : 'background: #FCEBF0; color: #63394D;'}">الكل</button>
              <button onclick="state.receptionFilter='bookings'; renderReceptionDashboard();" style="flex:1; padding: 6px 4px; border-radius: 14px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter==='bookings' ? 'background: linear-gradient(135deg, #FFAC13 0%, #FF4900 100%); color: white; box-shadow: 0 2px 8px rgba(255,73,0,0.3);' : 'background: #FCEBF0; color: #63394D;'}">الحجوزات</button>
              <button onclick="state.receptionFilter='offers'; renderReceptionDashboard();" style="flex:1.1; padding: 6px 4px; border-radius: 14px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter==='offers' ? 'background: linear-gradient(135deg, #FFAC13 0%, #FF4900 100%); color: white; box-shadow: 0 2px 8px rgba(255,73,0,0.3);' : 'background: #FCEBF0; color: #63394D;'}">العروض 🏷️</button>
              <button onclick="state.receptionFilter='gifts'; renderReceptionDashboard();" style="flex:1.1; padding: 6px 4px; border-radius: 14px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter==='gifts' ? 'background: linear-gradient(135deg, #FFAC13 0%, #FF4900 100%); color: white; box-shadow: 0 2px 8px rgba(255,73,0,0.3);' : 'background: #FCEBF0; color: #63394D;'}">الهدايا 🎁</button>
            </div>

            <!-- Date Selector Pill (ديناميكي مع أسهم التنقل) -->
            <div style="background: white; border: 1px solid #F1D2DB; border-radius: 14px; padding: 6px 10px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 800; margin-bottom: 12px; color: #4B071D;">
              <button onclick="navigateReceptionDate(-1)" style="background: none; border: none; cursor: pointer; color: #936B7C; padding: 2px 6px; border-radius: 8px; font-size: 14px; display: flex; align-items: center; transition: all 0.15s;" onmouseenter="this.style.background='#FFF0F4'" onmouseleave="this.style.background='none'" title="اليوم التالي">
                <i class="fa-solid fa-chevron-right"></i>
              </button>
              <button onclick="openReceptionDatePicker()" style="background: none; border: none; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; color: #4B071D; font-size: 12px; font-weight: 800; padding: 2px 6px; border-radius: 8px; transition: all 0.15s;" onmouseenter="this.style.background='#FFF0F4'" onmouseleave="this.style.background='none'" title="اختر تاريخاً">
                <i class="fa-regular fa-calendar-days" style="color: var(--primary);"></i>
                <span>${formatReceptionDate(selDateObj)}</span>
              </button>
              <input type="date" id="receptionDateInput" value="${selDateStr}" onchange="state.receptionDate = this.value; renderReceptionDashboard();" style="position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none;">
              <button onclick="navigateReceptionDate(1)" style="background: none; border: none; cursor: pointer; color: #936B7C; padding: 2px 6px; border-radius: 8px; font-size: 14px; display: flex; align-items: center; transition: all 0.15s;" onmouseenter="this.style.background='#FFF0F4'" onmouseleave="this.style.background='none'" title="اليوم السابق">
                <i class="fa-solid fa-chevron-left"></i>
              </button>
            </div>

            <!-- قائمة الحجوزات المفلترة -->
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${filteredList.length === 0 ? `
                <div style="text-align: center; padding: 26px 8px; background: white; border-radius: 16px; border: 1.5px dashed #F1D2DB;">
                  <i class="fa-regular fa-calendar-xmark" style="font-size: 26px; color: #D1A5B8; margin-bottom: 6px;"></i>
                  <div style="font-size: 12px; font-weight: 800; color: #4B071D;">لا توجد حجوزات في ${formatReceptionDate(selDateObj)}</div>
                  <div style="font-size: 10px; color: var(--text-muted); margin-top: 3px;">استخدم الأسهم للتنقل بين الأيام أو حجز دور جديد من تطبيق العميلة.</div>
                </div>
              ` : filteredList.map(item => {
                const isSelected = state.selectedReceptionItem === item.id || state.selectedReceptionItem === item.code || String(state.selectedReceptionItem) === String(item.id);
                const rowBg = isSelected
                  ? 'background: linear-gradient(135deg, #FFF2D4 0%, #FFE4BC 100%); border: 1.5px solid #FFAC13; box-shadow: 0 3px 10px rgba(255,172,19,0.22);'
                  : 'background: linear-gradient(135deg, #FFF6EF 0%, #FFEDE8 100%); border: 1px solid #FFF0F4;';

                let badgeBg = 'background: linear-gradient(135deg, #D4F0C5 0%, #BDEAA8 100%); color: #15803D;';
                if (item.status === 'pending_transfer' || item.status === 'pending_verification' || item.status === 'pending_payment') {
                  badgeBg = 'background: linear-gradient(135deg, #FFE7D1 0%, #FFDCC7 100%); color: #B45309;';
                } else if (item.status === 'pending' || item.status === 'pending_approval') {
                  badgeBg = 'background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%); color: #B45309;';
                } else if (item.status === 'in_service') {
                  badgeBg = 'background: linear-gradient(135deg, #FFEDD5 0%, #FED7AA 100%); color: #C2410C;';
                } else if (item.status === 'skipped') {
                  badgeBg = 'background: #FFEDD5; color: #9A3412;';
                } else if (item.status === 'completed') {
                  badgeBg = 'background: #E0F2FE; color: #0369A1;';
                } else if (item.status === 'rejected' || item.status === 'cancelled') {
                  badgeBg = 'background: linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%); color: #B91C1C;';
                }

                const statusText = item.statusLabel || (
                  item.status === 'confirmed' ? 'مقبول' :
                  item.status === 'in_service' ? 'قيد الخدمة' :
                  item.status === 'skipped' ? 'متخطى مؤقتاً' :
                  item.status === 'completed' ? 'مكتمل' :
                  item.status === 'cancelled' ? 'ملغي' :
                  item.status === 'rejected' ? 'مرفوض' : 'بانتظار القبول'
                );

                // ملخص الخدمات في صف القائمة
                const servList = item.servicesList || [];
                const svcSummary = servList.length > 0
                  ? servList.slice(0,2).map(s => s.name).join(' + ') + (servList.length > 2 ? '…' : '')
                  : (item.service || 'خدمة');

                return `
                  <div onclick="selectReceptionItem('${item.id}');" style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; border-radius: 20px; cursor: pointer; transition: all 0.2s; ${rowBg}">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <div style="width: 26px; height: 26px; border-radius: 8px; background: rgba(255,255,255,0.7); display: inline-flex; align-items: center; justify-content: center; font-size: 11px; color: ${item.isGift ? 'var(--primary)' : '#63394D'};">
                        <i class="${item.isGift ? 'fa-solid fa-gift' : 'fa-regular fa-calendar-check'}"></i>
                      </div>
                      <div>
                        <div style="font-size: 12px; font-weight: 900; color: #2D0C1E; display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">
                          <span>${String(item.code || item.id)} • ${svcSummary}</span>
                          ${item.offerId ? `<span style="background:#FFF0EA; color:#C94B00; border:1px solid #FDBA74; font-size:9.5px; padding:1px 6px; border-radius:8px; font-weight:800;">🏷️ عرض</span>` : ''}
                          ${item.source === 'workshop_manual' ? `<span style="background:#EFF6FF; color:#1D4ED8; border:1px solid #BFDBFE; font-size:9.5px; padding:1px 6px; border-radius:8px; font-weight:800;">✍️ يدوي</span>` : ''}
                          ${item.pendingAmendment ? `<span style="background:#FEF3C7; color:#B45309; border:1px solid #FDE68A; font-size:9.5px; padding:1px 6px; border-radius:8px; font-weight:800;">📝 تعديل</span>` : ''}
                        </div>
                        <div style="font-size: 10.5px; color: #8A526E; font-weight: 700;">${item.time || 'دور مباشر'} ${item.turnNumber ? `• دور #${item.turnNumber}` : ''}</div>
                      </div>
                    </div>

                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span style="font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 12px; min-width: 72px; text-align: center; ${badgeBg}">
                        ${statusText}
                      </span>
                      <i class="fa-solid fa-chevron-left" style="font-size: 9px; color: #9A3412; opacity: 0.7;"></i>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Bottom KPIs (ديناميكي بالتاريخ المحدد) -->
          <div style="background: white; border: 1.5px solid #F1D2DB; border-radius: 16px; padding: 8px 12px; display: flex; justify-content: space-around; text-align: center; margin-top: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.03);">
            <div>
              <div style="font-size: 10px; color: #8A526E; font-weight: 800; display: flex; align-items: center; gap: 4px; justify-content: center;">
                <i class="fa-regular fa-calendar"></i>
                <span>إجمالي الحجوزات</span>
              </div>
              <strong style="font-size: 18px; color: #2D0C1E;">${totalBookingsCount}</strong>
            </div>
            <div style="width: 1px; background: #F1D2DB;"></div>
            <div>
              <div style="font-size: 10px; color: #8A526E; font-weight: 800; display: flex; align-items: center; gap: 4px; justify-content: center;">
                <i class="fa-solid fa-gift" style="color: var(--primary);"></i>
                <span>الهدايا</span>
              </div>
              <strong style="font-size: 18px; color: var(--primary);">${totalGiftsCount}</strong>
            </div>
          </div>

        </div>

      </div>

    </div>
  `;
}

function openReceptionDatePicker() {
  const inp = document.getElementById('receptionDateInput');
  if (inp) { inp.style.pointerEvents = 'auto'; inp.click(); setTimeout(() => { inp.style.pointerEvents = 'none'; }, 2000); }
}

function selectReceptionItem(id) {
  state.selectedReceptionItem = id;
  state.receptionTab = 'bookings';
  state.bookingServiceIdx = 0;
  state.giftServiceIdx = 0;
  renderReceptionDashboard();
}

async function approveBookingInReception(id) {
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/approve', 'POST', { id, salonId });
    showToast(`تم قبول وتأكيد الحجز بنجاح وإبلاغ العميلة! 🌸`, 'success');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

function openRejectBookingModal(id) {
  state.pendingRejectBookingId = id;
  const item = (state.receptionBookings || []).find(x => x.id === id || x.code === id || String(x.id) === String(id));
  const badge = document.getElementById('reject_booking_badge_code');
  if (badge) badge.textContent = item ? (item.code || item.id) : id;
  const inp = document.getElementById('booking_reject_reason_inp');
  if (inp) inp.value = '';
  openModal('modalRejectBooking');
}

function setBookingRejectReason(reason) {
  const inp = document.getElementById('booking_reject_reason_inp');
  if (inp) inp.value = reason;
}

async function submitRejectBooking(e) {
  if (e && e.preventDefault) e.preventDefault();
  const id = state.pendingRejectBookingId;
  if (!id) return;
  const inp = document.getElementById('booking_reject_reason_inp');
  const reason = (inp?.value || '').trim();
  if (!reason) {
    showToast('يرجى كتابة سبب عدم الموافقة على الحجز', 'warning');
    return;
  }
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/reject', 'POST', { id, salonId, reason });
    closeModal('modalRejectBooking');
    showToast(`تم رفض الحجز وإرسال سبب الرفض للعميلة بنجاح`, 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function advanceQueueInReception() {
  if (state._queueBusy) return;
  state._queueBusy = true;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    const res = await apiRequest('/api/reception/advance-queue', 'POST', { salonId });
    showToast(`تم إتمام الخدمة والانتقال للدور #${res.currentServing || state.activeBooking?.currentServingNumber} ✅`, 'success');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
  finally { state._queueBusy = false; }
}

async function startQueueTurnInReception(id) {
  if (state._queueBusy) return;
  state._queueBusy = true;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/queue/start', 'POST', { id, salonId });
    showToast(`تم بدء تقديم الخدمة للدور بنجاح ✨`, 'success');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
  finally { state._queueBusy = false; }
}

async function completeQueueTurnInReception(id) {
  if (state._queueBusy) return;
  state._queueBusy = true;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/queue/complete', 'POST', { id, salonId, autoNext: true });
    showToast(`تم إنهاء الخدمة والانتقال للدور التالي ✅`, 'success');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
  finally { state._queueBusy = false; }
}

async function cancelQueueTurnInReception(id) {
  if (state._queueBusy) return;
  state._queueBusy = true;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/queue/cancel', 'POST', { id, salonId });
    showToast(`تم إلغاء الدور بنجاح`, 'info');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
  finally { state._queueBusy = false; }
}

async function skipBookingInReception(id) {
  if (state._queueBusy) return;
  state._queueBusy = true;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/skip', 'POST', { id, salonId });
    showToast(`تم تخطي الدور مؤقتاً مع الاحتفاظ برقم الدور ⏭️`, 'warning');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
  finally { state._queueBusy = false; }
}

async function restoreBookingInReception(id) {
  if (state._queueBusy) return;
  state._queueBusy = true;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    await apiRequest('/api/reception/restore', 'POST', { id, salonId });
    showToast(`تمت إعادة الدور إلى قائمة الانتظار بنجاح ✅`, 'success');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
  finally { state._queueBusy = false; }
}

function openConfirmPaymentModal(giftId) {
  state.pendingPaymentConfirmGiftId = giftId;
  openModal('modalConfirmGiftPayment');
}

async function executeConfirmGiftPayment() {
  const id = state.pendingPaymentConfirmGiftId;
  closeModal('modalConfirmGiftPayment');
  try {
    await apiRequest(`/api/gifts/${id}/confirm-payment`, 'POST', { received: true });
    showToast(`تم تأكيد استلام المبلغ للهدية #${id} بنجاح 🎁✅`, 'success');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

async function markPaymentNotReceived(id) {
  try {
    await apiRequest(`/api/gifts/${id}/confirm-payment`, 'POST', { received: false });
    showToast(`بقي التحويل للهدية #${id} غير مؤكد دون إلغاء الحجز ⚠️`, 'warning');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

async function completeGiftServiceInReception(id) {
  if (state._completingGiftId === id) return;
  state._completingGiftId = id;
  try {
    const res = await apiRequest(`/api/gifts/${id}/complete-service`, 'POST', {});
    showToast(res.allDone ? `تمت جميع الخدمات واكتملت الهدية #${id} ✅` : 'تم إنهاء خدمة واحدة، وتبقى خدمات أخرى فعالة في الهدية ✨', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  } finally {
    state._completingGiftId = null;
  }
}

async function toggleReceptionSetting(payload) {
  try {
    await apiRequest('/api/reception/settings', 'POST', payload);
    showToast('تم حفظ وتحديث إعدادات المشغل ✅', 'success');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

// =========================================================================
// SCREEN 3: APPLICATION OWNER DASHBOARD — Shared Helpers & Dedicated Tabs
// =========================================================================

function renderAdminSectionHeader({ icon = 'fa-solid fa-layer-group', title = '', subtitle = '', actionsHtml = '' } = {}) {
  return `
    <div class="admin-section-header">
      <div>
        <h3 class="admin-section-title">
          <i class="${icon}" style="color: var(--primary);"></i>
          <span>${title}</span>
        </h3>
        ${subtitle ? `<div class="admin-section-subtitle">${subtitle}</div>` : ''}
      </div>
      ${actionsHtml ? `<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">${actionsHtml}</div>` : ''}
    </div>
  `;
}

function renderAdminKpiGrid(cards = []) {
  return `
    <div class="admin-kpi-grid">
      ${cards.map(c => `
        <div class="glow-card admin-kpi-card" style="${c.cardStyle || ''}">
          <div style="min-width:0;">
            <div style="font-size: 10.5px; color: ${c.labelColor || 'var(--text-muted)'}; font-weight: 800;">${c.label}</div>
            <strong style="font-size: 21px; color: ${c.valueColor || '#491023'}; line-height: 1.25; display:block;">${c.value}</strong>
            ${c.hint ? `<div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">${c.hint}</div>` : ''}
          </div>
          <span style="font-size: 22px; color: ${c.iconColor || 'var(--primary)'}; flex-shrink:0;"><i class="${c.icon}"></i></span>
        </div>
      `).join('')}
    </div>
  `;
}

function parseAdminItemTimestamp(item) {
  if (!item) return null;
  const raw = item.createdAt || item.reviewedAt || item.submittedAt || item.publishedAt || item.startAt || item.isoDate;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d.getTime();
}

function computeAdminAnalytics(periodDays = 'all') {
  const salons = Array.isArray(state.salons) ? state.salons : [];
  const subs = Array.isArray(state.ownerSubscriptions) ? state.ownerSubscriptions : [];
  const cities = Array.isArray(state.cities) ? state.cities : [];
  const offers = (Array.isArray(state.offers) ? state.offers : []).filter(o => o && o.status !== 'deleted');
  const portfolio = Array.isArray(state.portfolio) ? state.portfolio : [];
  const gifts = Array.isArray(state.giftsList) ? state.giftsList : [];

  const allBookingsMap = new Map();
  [...(state.receptionBookings || []), ...(state.myBookingsList || []), ...(state.pastBookingsList || [])].forEach(b => {
    if (!b || b.isGift) return;
    const key = String(b.id || b.bookingCode || Math.random());
    if (!allBookingsMap.has(key)) allBookingsMap.set(key, b);
  });
  const allBookings = Array.from(allBookingsMap.values());

  const nowMs = Date.now();
  const daysNum = periodDays === 'all' ? null : Number(periodDays);
  const cutoffMs = daysNum ? nowMs - daysNum * 86400000 : null;
  const prevCutoffMs = daysNum ? nowMs - daysNum * 2 * 86400000 : null;

  const inPeriod = item => {
    if (!cutoffMs) return true;
    const ts = parseAdminItemTimestamp(item);
    return ts !== null ? ts >= cutoffMs : true;
  };
  const inPrevPeriod = item => {
    if (!cutoffMs || !prevCutoffMs) return false;
    const ts = parseAdminItemTimestamp(item);
    return ts !== null && ts >= prevCutoffMs && ts < cutoffMs;
  };

  const periodBookings = allBookings.filter(inPeriod);
  const prevBookings = allBookings.filter(inPrevPeriod);
  const periodSubs = subs.filter(inPeriod);
  const prevSubs = subs.filter(inPrevPeriod);
  const periodOffers = offers.filter(inPeriod);
  const prevOffers = offers.filter(inPrevPeriod);

  const pendingSubsCount = subs.filter(s => ['pending', 'pending_review'].includes(s.status || 'pending')).length;
  const approvedSubs = periodSubs.filter(s => ['active', 'approved'].includes(s.status || ''));
  const subscriptionRevenue = approvedSubs.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);

  const completedBookings = periodBookings.filter(b => b.status === 'completed');
  const activeBookings = periodBookings.filter(b => ['pending', 'confirmed', 'in_service'].includes(b.status));
  const cancelledBookings = periodBookings.filter(b => ['cancelled', 'rejected'].includes(b.status));
  const bookingRevenue = completedBookings.reduce((sum, b) => sum + (Number(b.totalPrice ?? b.price ?? 0) || 0), 0);

  const activeOffersCount = offers.filter(o => (o.computedStatus || o.status) === 'active').length;
  const scheduledOffersCount = offers.filter(o => (o.computedStatus || o.status) === 'scheduled').length;
  const pendingPortfolioCount = portfolio.filter(p => p.status === 'pending').length;

  const planDistribution = ['free', 'plus', 'vip', 'pro'].map(k => {
    const pkg = (state.packages || []).find(p => p.key === k);
    const count = salons.filter(s => ((s.subscription?.plan || s.plan || 'free').toLowerCase()) === k).length;
    return {
      key: k,
      label: pkg ? pkg.name : k.toUpperCase(),
      count,
      pct: salons.length ? Math.round((count / salons.length) * 100) : 0,
      color: k === 'pro' ? '#72082B' : k === 'vip' ? '#8B5CF6' : k === 'plus' ? '#EC4899' : '#94A3B8'
    };
  });

  const salonBreakdown = salons.map(s => {
    const usage = typeof getSalonUsageClient === 'function' ? getSalonUsageClient(s.id) : { plan: s.plan || 'free', planName: s.plan || 'مجانية', isExpired: false };
    const sBookings = periodBookings.filter(b => (b.salonId || 'taj_al_aroos') === s.id);
    const sRev = sBookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (Number(b.totalPrice ?? b.price ?? 0) || 0), 0);
    const sOffers = offers.filter(o => o.salonId === s.id).length;
    return {
      id: s.id,
      name: s.name,
      city: s.city || '—',
      planName: usage.planName,
      isExpired: !!usage.isExpired,
      isOpen: s.isOpen !== false,
      bookingsCount: sBookings.length,
      revenue: sRev,
      offersCount: sOffers
    };
  });

  return {
    salons,
    subs,
    cities,
    offers,
    portfolio,
    gifts,
    allBookings,
    periodBookings,
    prevBookings,
    periodSubs,
    prevSubs,
    periodOffers,
    prevOffers,
    pendingSubsCount,
    approvedSubs,
    subscriptionRevenue,
    completedBookings,
    activeBookings,
    cancelledBookings,
    bookingRevenue,
    activeOffersCount,
    scheduledOffersCount,
    pendingPortfolioCount,
    planDistribution,
    salonBreakdown
  };
}

function exportAdminReportCsv() {
  const a = computeAdminAnalytics(state.ownerReportPeriod || '30');
  const rows = [
    ['المشغل', 'المدينة', 'الباقة', 'حالة المشغل', 'عدد الحجوزات', 'الإيرادات (ريال)', 'العروض'],
    ...a.salonBreakdown.map(r => [
      r.name,
      r.city,
      r.planName,
      r.isOpen ? 'مفتوح' : 'مغلق',
      r.bookingsCount,
      r.revenue,
      r.offersCount
    ])
  ];
  const csv = '\uFEFF' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sayh-admin-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('تم تصدير التقرير التنفيذي بصيغة CSV بنجاح 📊', 'success');
}

async function saveAdminBankSettingsInline() {
  const payload = {
    actorRole: 'admin',
    bankName: document.getElementById('settings_bank_name')?.value?.trim() || '',
    accountHolder: document.getElementById('settings_bank_holder')?.value?.trim() || '',
    iban: document.getElementById('settings_bank_iban')?.value?.trim() || '',
    accountNumber: document.getElementById('settings_bank_acc')?.value?.trim() || '',
    instructions: document.getElementById('settings_bank_notes')?.value?.trim() || ''
  };
  try {
    const res = await apiRequest('/api/owner/bank-settings', 'POST', payload);
    if (res.state) applyServerState(res.state);
    showToast('تم حفظ إعدادات الحساب البنكي بنجاح 🏦', 'success');
    renderOwnerDashboard();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function renderAdminOverviewTab() {
  const a = computeAdminAnalytics('all');
  const adminAlerts = (state.notifications || []).filter(n => n.recipientRole === 'admin').slice(0, 5);
  const recentAudit = (state.adminAuditLog || []).slice(0, 5);
  const openSalons = a.salons.filter(s => s.isOpen !== false).length;

  return `
    ${renderAdminSectionHeader({
      icon: 'fa-solid fa-house',
      title: 'الصفحة الرئيسية — نظرة عامة سريعة',
      subtitle: 'ملخص فوري لحالة المنصة، المهام السريعة، وآخر التنبيهات الإدارية'
    })}

    ${renderAdminKpiGrid([
      { label: 'المشاغل المسجلة', value: a.salons.length, hint: `${openSalons} مشغل مفتوح حالياً`, icon: 'fa-solid fa-store', iconColor: '#72082B' },
      { label: 'طلبات ترقية بانتظار المراجعة', value: a.pendingSubsCount, hint: 'تحتاج اعتماد أو رفض', icon: 'fa-solid fa-hourglass-half', iconColor: '#D97706', labelColor: '#9A3412', valueColor: '#B45309', cardStyle: a.pendingSubsCount > 0 ? 'background:#FFF9F2;border-color:#F5B97A;' : '' },
      { label: 'إجمالي الحجوزات المسجلة', value: a.allBookings.length, hint: `${a.activeBookings.length} نشط • ${a.completedBookings.length} مكتمل`, icon: 'fa-solid fa-calendar-check', iconColor: '#15803D', valueColor: '#15803D' },
      { label: 'العروض النشطة حالياً', value: a.activeOffersCount, hint: `${a.scheduledOffersCount} مجدول • ${a.pendingPortfolioCount} أعمال للمراجعة`, icon: 'fa-solid fa-tags', iconColor: '#EC4899' }
    ])}

    <!-- Quick Actions -->
    <div class="glow-card" style="margin: 0 0 14px 0; padding: 14px; border-radius: 16px;">
      <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 10px;">⚡ إجراءات سريعة (Quick Actions)</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px;">
        ${hasOwnerPermission('salons.create') ? `
        <button type="button" class="btn-glow" style="padding: 9px 12px; font-size: 12px; border-radius: 12px;" onclick="openOperatorRegisterModal()">
          <i class="fa-solid fa-circle-plus"></i> تسجيل مشغل جديد
        </button>` : ''}
        ${hasOwnerPermission('subscriptions.manage') ? `
        <button type="button" class="btn-glow-outline" style="padding: 9px 12px; font-size: 12px; border-radius: 12px;" onclick="state.ownerTab='subscriptions'; renderOwnerDashboard();">
          <i class="fa-solid fa-layer-group"></i> مراجعة طلبات الترقية (${a.pendingSubsCount})
        </button>` : ''}
        ${hasOwnerPermission('portfolio.moderate') ? `
        <button type="button" class="btn-glow-outline" style="padding: 9px 12px; font-size: 12px; border-radius: 12px;" onclick="state.ownerTab='portfolio'; renderOwnerDashboard();">
          <i class="fa-solid fa-photo-film"></i> مراجعة المعرض (${a.pendingPortfolioCount})
        </button>` : ''}
        ${hasOwnerPermission('reports.view') ? `
        <button type="button" class="btn-glow-outline" style="padding: 9px 12px; font-size: 12px; border-radius: 12px;" onclick="state.ownerTab='reports'; renderOwnerDashboard();">
          <i class="fa-solid fa-file-invoice"></i> عرض التقارير التنفيذية
        </button>` : ''}
        ${hasOwnerPermission('settings.manage') ? `
        <button type="button" class="btn-glow-outline" style="padding: 9px 12px; font-size: 12px; border-radius: 12px;" onclick="state.ownerTab='settings'; renderOwnerDashboard();">
          <i class="fa-solid fa-gear"></i> إعدادات التطبيق
        </button>` : ''}
        ${hasOwnerPermission('salons.view') ? `
        <button type="button" class="btn-glow-outline" style="padding: 9px 12px; font-size: 12px; border-radius: 12px;" onclick="state.ownerTab='salons'; renderOwnerDashboard();">
          <i class="fa-solid fa-store"></i> المشاغل والمنشآت
        </button>` : ''}
      </div>
    </div>

    <!-- Recent Alerts & Activity (No duplicated tables) -->
    <div class="admin-two-col">
      <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
          <strong style="font-size: 13.5px; color: #491023;"><i class="fa-regular fa-bell" style="color:var(--primary);"></i> آخر التنبيهات الإدارية</strong>
          <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 10.5px; border-radius: 10px;" onclick="openNotificationsModal('admin')">عرض الكل</button>
        </div>
        ${adminAlerts.length === 0 ? `
          <div class="admin-empty-state">لا توجد تنبيهات إدارية جديدة حالياً.</div>
        ` : adminAlerts.map(n => `
          <div style="padding: 8px 10px; border-radius: 10px; background: ${n.read ? '#FFF9FB' : '#FFF1F5'}; border: 1px solid #F4DCE4; margin-bottom: 6px; font-size: 11.5px;">
            <div style="font-weight: 800; color: #2D0C1E;">${n.title || n.message || 'إشعار إداري'}</div>
            ${n.message && n.title ? `<div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">${n.message}</div>` : ''}
          </div>
        `).join('')}
      </div>

      <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
          <strong style="font-size: 13.5px; color: #491023;"><i class="fa-solid fa-clock-rotate-left" style="color:var(--primary);"></i> النشاط الإداري الأخير</strong>
          <span style="font-size: 10.5px; color: var(--text-muted);">${recentAudit.length} أحدث السجلات</span>
        </div>
        ${recentAudit.length === 0 ? `
          <div class="admin-empty-state">لم يتم تسجيل تغييرات إدارية بعد.</div>
        ` : recentAudit.map(log => `
          <div style="padding: 7px 0; border-bottom: 1px dashed #F1D2DB; font-size: 11px; display:flex; justify-content:space-between; gap:8px;">
            <span style="color:#2D0C1E;"><strong>${log.actorName || log.actor || 'الأدمن'}:</strong> ${log.note || log.action || ''}</span>
            <span style="color:var(--text-muted); white-space:nowrap;">${log.timestamp ? new Date(log.timestamp).toLocaleDateString('ar-SA') : ''}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderAdminReportsTab() {
  const period = state.ownerReportPeriod || '30';
  const a = computeAdminAnalytics(period);
  const periodLabel = period === 'all' ? 'كامل الفترة' : `آخر ${period} يوم`;

  return `
    ${renderAdminSectionHeader({
      icon: 'fa-solid fa-file-invoice',
      title: 'التقارير التنفيذية والتشغيلية',
      subtitle: `ملخص تنفيذي وجداول أداء المشاغل والاشتراكات (${periodLabel})`,
      actionsHtml: `
        <select class="form-control" style="width:auto; font-size:11.5px; border-radius:12px; font-weight:800;" onchange="state.ownerReportPeriod=this.value; renderOwnerDashboard();">
          <option value="7" ${period==='7'?'selected':''}>آخر 7 أيام</option>
          <option value="30" ${period==='30'?'selected':''}>آخر 30 يومًا</option>
          <option value="90" ${period==='90'?'selected':''}>آخر 90 يومًا</option>
          <option value="all" ${period==='all'?'selected':''}>كامل الفترة</option>
        </select>
        <button type="button" class="btn-glow" style="padding:7px 14px; font-size:11.5px; border-radius:12px;" onclick="exportAdminReportCsv()">
          <i class="fa-solid fa-file-csv"></i> تصدير CSV
        </button>
        <button type="button" class="btn-glow-outline" style="padding:7px 14px; font-size:11.5px; border-radius:12px;" onclick="window.print()">
          <i class="fa-solid fa-print"></i> طباعة
        </button>
      `
    })}

    <!-- Executive Summary -->
    <div class="glow-card" style="margin: 0 0 14px 0; padding: 14px; border-radius: 16px; background: linear-gradient(135deg, #FFF9FB 0%, #FFF1F5 100%);">
      <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 8px;">📌 الملخص التنفيذي (${periodLabel})</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; font-size: 12px;">
        <div style="background:white; padding:10px 12px; border-radius:12px; border:1px solid #F1D2DB;">
          <div style="color:var(--text-muted); font-size:10.5px;">إيرادات الاشتراكات المعتمدة</div>
          <strong style="font-size:17px; color:#15803D;">${a.subscriptionRevenue.toLocaleString('en-US')} ريال</strong>
          <div style="font-size:10px; color:var(--text-muted);">${a.approvedSubs.length} طلب معتمد</div>
        </div>
        <div style="background:white; padding:10px 12px; border-radius:12px; border:1px solid #F1D2DB;">
          <div style="color:var(--text-muted); font-size:10.5px;">إيرادات الحجوزات المكتملة</div>
          <strong style="font-size:17px; color:#72082B;">${a.bookingRevenue.toLocaleString('en-US')} ريال</strong>
          <div style="font-size:10px; color:var(--text-muted);">${a.completedBookings.length} حجز مكتمل من ${a.periodBookings.length}</div>
        </div>
        <div style="background:white; padding:10px 12px; border-radius:12px; border:1px solid #F1D2DB;">
          <div style="color:var(--text-muted); font-size:10.5px;">الهدايا المرسلة</div>
          <strong style="font-size:17px; color:#EC4899;">${a.gifts.length} هدية</strong>
          <div style="font-size:10px; color:var(--text-muted);">في جميع المشاغل</div>
        </div>
        <div style="background:white; padding:10px 12px; border-radius:12px; border:1px solid #F1D2DB;">
          <div style="color:var(--text-muted); font-size:10.5px;">العروض المسجلة بالفترة</div>
          <strong style="font-size:17px; color:#0369A1;">${a.periodOffers.length} عرض</strong>
          <div style="font-size:10px; color:var(--text-muted);">${a.activeOffersCount} نشط حالياً</div>
        </div>
      </div>
    </div>

    <!-- Salon Performance Table -->
    <div class="glow-card" style="margin: 0 0 14px 0; padding: 14px; border-radius: 16px;">
      <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 10px;">🏪 تقرير أداء المشاغل (${a.salonBreakdown.length})</div>
      ${a.salonBreakdown.length === 0 ? `<div class="admin-empty-state">لا توجد مشاغل لعرضها.</div>` : `
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr><th>المشغل</th><th>المدينة</th><th>الباقة</th><th>الحالة</th><th>الحجوزات</th><th>إيرادات المكتمل</th><th>العروض</th></tr>
            </thead>
            <tbody>
              ${a.salonBreakdown.map(r => `
                <tr>
                  <td><strong>${r.name}</strong></td>
                  <td>${r.city}</td>
                  <td>${r.planName}</td>
                  <td><span style="font-size:11px; font-weight:800; color:${r.isOpen ? '#15803D' : '#B91C1C'};">${r.isOpen ? 'مفتوح' : 'مغلق'}</span></td>
                  <td style="font-weight:800;">${r.bookingsCount}</td>
                  <td style="font-weight:900; color:#72082B;">${r.revenue} ريال</td>
                  <td>${r.offersCount}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>

    <!-- Subscriptions Report Table -->
    <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 16px;">
      <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 10px;">💳 تقرير طلبات الاشتراك والتحويلات (${a.periodSubs.length})</div>
      ${a.periodSubs.length === 0 ? `<div class="admin-empty-state">لا توجد طلبات اشتراك خلال هذه الفترة.</div>` : `
        <div style="overflow-x:auto;">
          <table>
            <thead><tr><th>#</th><th>المشغل</th><th>الباقة</th><th>المبلغ</th><th>التاريخ</th><th>الحالة</th></tr></thead>
            <tbody>
              ${a.periodSubs.map(s => `
                <tr>
                  <td>${s.id}</td>
                  <td><strong>${s.salonName}</strong></td>
                  <td>${s.plan || '—'}</td>
                  <td style="font-weight:900;">${s.amount || 0} ريال</td>
                  <td style="font-size:11px; color:var(--text-muted);">${s.date || '—'}</td>
                  <td>${s.statusLabel || s.status || '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function renderAdminStatisticsTab() {
  const a = computeAdminAnalytics('30');
  const maxCityCount = Math.max(1, ...a.cities.map(c => a.salons.filter(s => s.city === c.name).length));

  const bookingTotal = Math.max(1, a.allBookings.length);
  const bookingStatusBars = [
    { label: 'مكتمل (Completed)', count: a.allBookings.filter(b => b.status === 'completed').length, color: '#15803D' },
    { label: 'مؤكد / قيد الخدمة', count: a.allBookings.filter(b => ['confirmed', 'in_service'].includes(b.status)).length, color: '#0284C7' },
    { label: 'بانتظار الموافقة', count: a.allBookings.filter(b => b.status === 'pending').length, color: '#D97706' },
    { label: 'ملغي / مرفوض', count: a.allBookings.filter(b => ['cancelled', 'rejected'].includes(b.status)).length, color: '#DC2626' }
  ];

  const calcDelta = (curr, prev) => {
    const diff = curr - prev;
    if (prev === 0) return curr === 0 ? '0 مقارنةً بالفترة السابقة' : `+${curr} جديد`;
    const pct = Math.round((diff / prev) * 100);
    return `${pct >= 0 ? '+' : ''}${pct}% عن الـ 30 يومًا السابقة`;
  };

  return `
    ${renderAdminSectionHeader({
      icon: 'fa-solid fa-chart-pie',
      title: 'الإحصائيات والتحليلات التفصيلية',
      subtitle: 'تحليلات مصنفة ومحسوبة مباشرة من البيانات الحقيقية في قاعدة البيانات دون أي أرقام ثابتة'
    })}

    <!-- Period Comparison Row -->
    <div class="glow-card" style="margin: 0 0 14px 0; padding: 14px; border-radius: 16px;">
      <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 10px;">📈 مقارنة آخر 30 يومًا بالفترة السابقة</div>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap:10px;">
        <div style="background:#FFF8FA; border:1px solid #F1D2DB; border-radius:12px; padding:10px 12px;">
          <div style="font-size:11px; color:var(--text-muted); font-weight:800;">الحجوزات</div>
          <strong style="font-size:20px; color:#491023;">${a.periodBookings.length}</strong>
          <div style="font-size:10.5px; color:#72082B; font-weight:700;">${calcDelta(a.periodBookings.length, a.prevBookings.length)}</div>
        </div>
        <div style="background:#FFF8FA; border:1px solid #F1D2DB; border-radius:12px; padding:10px 12px;">
          <div style="font-size:11px; color:var(--text-muted); font-weight:800;">طلبات الاشتراك</div>
          <strong style="font-size:20px; color:#491023;">${a.periodSubs.length}</strong>
          <div style="font-size:10.5px; color:#72082B; font-weight:700;">${calcDelta(a.periodSubs.length, a.prevSubs.length)}</div>
        </div>
        <div style="background:#FFF8FA; border:1px solid #F1D2DB; border-radius:12px; padding:10px 12px;">
          <div style="font-size:11px; color:var(--text-muted); font-weight:800;">العروض</div>
          <strong style="font-size:20px; color:#491023;">${a.periodOffers.length}</strong>
          <div style="font-size:10.5px; color:#72082B; font-weight:700;">${calcDelta(a.periodOffers.length, a.prevOffers.length)}</div>
        </div>
      </div>
    </div>

    <div class="admin-two-col">
      <!-- Plans Distribution Chart -->
      <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 16px;">
        <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 12px;">💎 توزيع المشاغل حسب الباقة (${a.salons.length})</div>
        ${a.salons.length === 0 ? `<div class="admin-empty-state">لا توجد مشاغل مسجلة.</div>` : a.planDistribution.map(p => `
          <div class="admin-chart-row">
            <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:800;">
              <span>${p.label}</span>
              <span>${p.count} (${p.pct}%)</span>
            </div>
            <div class="admin-chart-track">
              <div class="admin-chart-fill" style="width:${p.pct}%; background:${p.color};"></div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Bookings Status Chart -->
      <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 16px;">
        <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 12px;">📅 توزيع الحجوزات حسب الحالة (${a.allBookings.length})</div>
        ${a.allBookings.length === 0 ? `<div class="admin-empty-state">لا توجد حجوزات مسجلة حالياً — ستظهر الرسوم البيانية فور إنشاء أول حجز.</div>` : bookingStatusBars.map(b => {
          const pct = Math.round((b.count / bookingTotal) * 100);
          return `
            <div class="admin-chart-row">
              <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:800;">
                <span>${b.label}</span>
                <span>${b.count} (${pct}%)</span>
              </div>
              <div class="admin-chart-track">
                <div class="admin-chart-fill" style="width:${pct}%; background:${b.color};"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Geographic Distribution Chart -->
    <div class="glow-card" style="margin: 12px 0 0 0; padding: 14px; border-radius: 16px;">
      <div style="font-size: 13.5px; font-weight: 900; color: #491023; margin-bottom: 12px;">🗺️ التوزيع الجغرافي للمشاغل حسب المدن (${a.cities.length} مدينة)</div>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px;">
        ${a.cities.map(c => {
          const cnt = a.salons.filter(s => s.city === c.name).length;
          const pct = Math.round((cnt / maxCityCount) * 100);
          return `
            <div style="background:#FFF9FB; border:1px solid #F1D2DB; border-radius:12px; padding:10px 12px;">
              <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:800; margin-bottom:5px;">
                <span>${c.name} ${c.status === 'active' ? '🟢' : '🔒'}</span>
                <span>${cnt} مشغل</span>
              </div>
              <div class="admin-chart-track">
                <div class="admin-chart-fill" style="width:${pct}%; background:${c.status === 'active' ? '#72082B' : '#94A3B8'};"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderAdminSettingsTab() {
  const bs = state.platformBankSettings || {};
  const ss = state.soundSettings || {};

  return `
    ${renderAdminSectionHeader({
      icon: 'fa-solid fa-gear',
      title: 'إعدادات التطبيق والمنصة',
      subtitle: 'إدارة مركزية لإعدادات الدفع البنكي، التنبيهات والأصوات، ووضع التشغيل والأمان'
    })}

    <div class="admin-two-col">
      <!-- 1. Bank Transfer Settings -->
      <div class="glow-card" style="margin: 0; padding: 16px; border-radius: 16px;">
        <div style="font-size: 14px; font-weight: 900; color: #491023; margin-bottom: 4px;">🏦 إعدادات الحساب البنكي للتحويل</div>
        <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 12px;">تظهر هذه البيانات للمشاغل عند طلب ترقية الباقة وإرفاق إيصال التحويل.</div>
        <div style="display:flex; flex-direction:column; gap:9px;">
          <input id="settings_bank_name" class="form-control" placeholder="اسم البنك (مثلاً: مصرف الراجحي)" value="${bs.bankName || ''}" style="border-radius:10px; font-size:12px;">
          <input id="settings_bank_holder" class="form-control" placeholder="اسم المستفيد / المنشأة" value="${bs.accountHolder || ''}" style="border-radius:10px; font-size:12px;">
          <input id="settings_bank_iban" class="form-control" placeholder="رقم الآيبان (IBAN)" value="${bs.iban || ''}" style="border-radius:10px; font-size:12px; direction:ltr; text-align:right;">
          <input id="settings_bank_acc" class="form-control" placeholder="رقم الحساب البنكي (اختياري)" value="${bs.accountNumber || ''}" style="border-radius:10px; font-size:12px; direction:ltr; text-align:right;">
          <input id="settings_bank_notes" class="form-control" placeholder="تعليمات التحويل للمشاغل (اختياري)" value="${bs.instructions || ''}" style="border-radius:10px; font-size:12px;">
          <button type="button" class="btn-glow" style="width:100%; padding:10px; border-radius:12px; font-size:12.5px;" onclick="saveAdminBankSettingsInline()">
            حفظ إعدادات الحساب البنكي ✅
          </button>
        </div>
      </div>

      <!-- 2. Sound, Notifications & Security Mode -->
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="glow-card" style="margin: 0; padding: 16px; border-radius: 16px;">
          <div style="font-size: 14px; font-weight: 900; color: #491023; margin-bottom: 4px;">🔔 إعدادات التنبيهات والأصوات</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 12px;">التحكم في تنبيهات الحجوزات والعروض وإشعارات المتصفح الفورية.</div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <label style="display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:800; cursor:pointer;">
              <span>صوت إشعارات الحجوزات</span>
              <input type="checkbox" ${ss.bookingChimeEnabled !== false ? 'checked' : ''} onchange="saveSoundSettings({ bookingChimeEnabled: this.checked })" style="accent-color:var(--primary); width:16px; height:16px;">
            </label>
            <label style="display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:800; cursor:pointer;">
              <span>صوت تنبيهات العروض والترقيات</span>
              <input type="checkbox" ${ss.offersAlertEnabled !== false ? 'checked' : ''} onchange="saveSoundSettings({ offersAlertEnabled: this.checked })" style="accent-color:var(--primary); width:16px; height:16px;">
            </label>
            <label style="display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:800; cursor:pointer;">
              <span>إشعارات المتصفح الفورية (Browser Push)</span>
              <input type="checkbox" ${ss.browserPushEnabled !== false ? 'checked' : ''} onchange="saveSoundSettings({ browserPushEnabled: this.checked })" style="accent-color:var(--primary); width:16px; height:16px;">
            </label>
          </div>
        </div>

        <div class="glow-card" style="margin: 0; padding: 16px; border-radius: 16px; background: linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%); border-color: #FED7AA;">
          <div style="font-size: 14px; font-weight: 900; color: #9A3412; margin-bottom: 4px;">🧪 وضع التشغيل والأمان (Testing vs Production)</div>
          <div style="font-size: 11.5px; color: #7C2D12; margin-bottom: 10px;">
            الحالة الحالية: <strong>${state.isTestingMode ? 'مفعل (وضع الاختبار 🟢)' : 'معطل (وضع الإنتاج 🔒)'}</strong> —
            ${state.isTestingMode ? 'يتيح للأدمن الدخول السريع للوحات المشاغل لأغراض المراجعة.' : 'يطبق عزلًا صارمًا لصلاحيات المشاغل.'}
          </div>
          <button type="button" class="${state.isTestingMode ? 'btn-glow' : 'btn-glow-outline'}" onclick="toggleTestingMode()" style="padding: 8px 14px; font-size: 12px; border-radius: 10px; font-weight: 800;">
            ${state.isTestingMode ? '🔒 التبديل إلى وضع الإنتاج' : '🧪 تفعيل وضع الاختبار'}
          </button>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// SCREEN 3: APPLICATION OWNER DASHBOARD (owner_dashboard.jpeg)
// =========================================================================
function renderOwnerAuthGateScreen() {
  const auth = state.ownerAuth || {};
  const isBoot = !!auth.needsBootstrap;
  const isLoading = !!auth.loading && !auth.checked;
  return `
    <div style="min-height:100%;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at top right,#6D072B 0%,#440018 52%,#2A0010 100%);direction:rtl;">
      <div style="width:100%;max-width:430px;background:#FFFBF9;border:2px solid #F4C6D7;border-radius:26px;padding:26px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.4);">
        <div style="text-align:center;margin-bottom:18px;">
          <div style="display:inline-flex;align-items:center;justify-content:center;width:58px;height:58px;border-radius:18px;background:linear-gradient(135deg,#640526,#FF5500);color:white;font-size:26px;margin-bottom:10px;box-shadow:0 8px 20px rgba(100,5,38,0.3);">👑</div>
          <h2 style="margin:0;font-size:19px;font-weight:900;color:#491023;">${isBoot ? 'إعداد حساب مالك التطبيق الأول' : 'دخول لوحة إدارة سيح'}</h2>
          <div style="font-size:12px;color:#8A526E;font-weight:700;margin-top:4px;">
            ${isBoot ? 'أنشئ بيانات دخول المالك الأساسي (Super Owner) لحماية لوحة التحكم' : 'سجّل الدخول بحساب مالك التطبيق أو الأدمن المصرح له'}
          </div>
        </div>

        ${isLoading ? `
          <div style="text-align:center;padding:20px;font-size:13px;font-weight:800;color:#640526;">جاري التحقق من حالة الجلسة...</div>
        ` : `
          <div id="ownerAuthError" style="display:${auth.error ? 'block' : 'none'};background:#FEF2F2;border:1.5px solid #FECACA;color:#B91C1C;border-radius:12px;padding:9px 12px;font-size:12px;font-weight:800;margin-bottom:12px;">${auth.error || ''}</div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div>
              <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">اسم المستخدم (Username) *</label>
              <input id="ownerAuthUsername" type="text" autocomplete="username" placeholder="مثال: owner_sayh" style="width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:13px;box-sizing:border-box;direction:ltr;text-align:right;">
            </div>
            ${isBoot ? `
              <div>
                <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">الاسم الظاهر</label>
                <input id="ownerAuthDisplayName" type="text" value="أستاذ عبدالله" style="width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:13px;box-sizing:border-box;">
              </div>
            ` : ''}
            <div>
              <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">كلمة المرور (Password) *</label>
              <input id="ownerAuthPassword" type="password" autocomplete="${isBoot ? 'new-password' : 'current-password'}" placeholder="••••••••" onkeydown="if(event.key==='Enter')submitOwnerAuthGate(${isBoot})" style="width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:13px;box-sizing:border-box;direction:ltr;text-align:right;">
            </div>
            ${isBoot ? `
              <div>
                <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">تأكيد كلمة المرور *</label>
                <input id="ownerAuthPasswordConfirm" type="password" autocomplete="new-password" placeholder="••••••••" onkeydown="if(event.key==='Enter')submitOwnerAuthGate(true)" style="width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:13px;box-sizing:border-box;direction:ltr;text-align:right;">
              </div>
            ` : ''}
            <button id="ownerAuthSubmitBtn" type="button" class="btn-glow" onclick="submitOwnerAuthGate(${isBoot})" style="margin-top:6px;padding:11px 16px;border-radius:14px;font-size:13.5px;font-weight:900;cursor:pointer;">
              ${isBoot ? 'إنشاء حساب المالك والدخول 👑' : 'تسجيل الدخول الآمن 🔐'}
            </button>
          </div>
        `}
      </div>
    </div>
  `;
}

async function submitOwnerAuthGate(isBootstrap) {
  const errEl = document.getElementById('ownerAuthError');
  const btn = document.getElementById('ownerAuthSubmitBtn');
  const showAuthErr = (msg) => {
    state.ownerAuth.error = msg;
    if (errEl) {
      errEl.textContent = msg;
      errEl.style.display = 'block';
    }
  };
  const username = (document.getElementById('ownerAuthUsername')?.value || '').trim();
  const password = document.getElementById('ownerAuthPassword')?.value || '';
  if (!username || !password) return showAuthErr('يرجى إدخال اسم المستخدم وكلمة المرور');
  if (isBootstrap) {
    const confirmPass = document.getElementById('ownerAuthPasswordConfirm')?.value || '';
    if (password !== confirmPass) return showAuthErr('كلمتا المرور غير متطابقتين');
  }
  if (btn) { btn.disabled = true; btn.textContent = 'جاري التحقق...'; }
  try {
    const endpoint = isBootstrap ? '/api/owner/auth/bootstrap' : '/api/owner/auth/login';
    const payload = isBootstrap
      ? { username, displayName: (document.getElementById('ownerAuthDisplayName')?.value || '').trim(), password }
      : { username, password };
    const data = await apiRequest(endpoint, 'POST', payload);
    state.ownerAuth.checked = true;
    state.ownerAuth.needsBootstrap = false;
    state.ownerAuth.user = data.user;
    state.ownerAuth.permissionCatalog = data.permissionCatalog || state.ownerAuth.permissionCatalog;
    state.ownerAuth.error = '';
    state.ownerTab = 'overview';
    showToast(`مرحباً بك ${data.user?.displayName || data.user?.username} ✨`, 'success');
    renderOwnerDashboard();
  } catch (err) {
    showAuthErr(err.message || 'تعذر تسجيل الدخول');
    if (btn) {
      btn.disabled = false;
      btn.textContent = isBootstrap ? 'إنشاء حساب المالك والدخول 👑' : 'تسجيل الدخول الآمن 🔐';
    }
  }
}

function renderOwnerAccountTab() {
  if (!hasOwnerPermission('super_owner_only')) {
    return `<div style="padding:24px;text-align:center;color:#B91C1C;font-weight:800;">🔒 هذا القسم مخصص لمالك التطبيق فقط.</div>`;
  }
  const user = state.ownerAuth.user || {};
  return `
    <div style="display:flex;flex-direction:column;gap:14px;max-width:640px;">
      <div style="background:white;border:1.5px solid #F4C6D7;border-radius:18px;padding:18px;box-shadow:0 4px 14px rgba(45,12,30,0.06);">
        <h3 style="margin:0 0 4px;font-size:16px;font-weight:900;color:#491023;">👑 إعدادات حساب مالك التطبيق</h3>
        <div style="font-size:11.5px;color:#8A526E;margin-bottom:14px;">يمكنك تعديل اسم المستخدم وكلمة المرور مع التحقق من كلمة المرور الحالية وإبطال جميع الجلسات الأخرى تلقائياً.</div>
        <div id="ownerAccMsg" style="display:none;border-radius:12px;padding:9px 12px;font-size:12px;font-weight:800;margin-bottom:12px;"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">اسم المستخدم الحالي / الجديد *</label>
            <input id="ownerAccUsername" type="text" value="${user.username || ''}" class="form-control" style="border-radius:12px;font-size:12.5px;direction:ltr;text-align:right;">
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">الاسم الظاهر</label>
            <input id="ownerAccDisplayName" type="text" value="${user.displayName || ''}" class="form-control" style="border-radius:12px;font-size:12.5px;">
          </div>
        </div>
        <div style="margin-bottom:10px;">
          <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">كلمة المرور الحالية (مطلوبة لتأكيد أي تعديل) *</label>
          <input id="ownerAccCurPass" type="password" placeholder="أدخل كلمة المرور الحالية" class="form-control" style="border-radius:12px;font-size:12.5px;direction:ltr;text-align:right;">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">كلمة المرور الجديدة (اختياري)</label>
            <input id="ownerAccNewPass" type="password" placeholder="اتركه فارغاً للإبقاء على الحالية" class="form-control" style="border-radius:12px;font-size:12.5px;direction:ltr;text-align:right;">
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">تأكيد كلمة المرور الجديدة</label>
            <input id="ownerAccConfirmPass" type="password" placeholder="أعد كتابة كلمة المرور الجديدة" class="form-control" style="border-radius:12px;font-size:12.5px;direction:ltr;text-align:right;">
          </div>
        </div>
        <button type="button" class="btn-glow" onclick="submitOwnerAccountUpdate()" style="padding:10px 18px;border-radius:14px;font-size:13px;font-weight:900;">حفظ تعديلات حساب المالك ✅</button>
      </div>
    </div>
  `;
}

async function submitOwnerAccountUpdate() {
  const msgEl = document.getElementById('ownerAccMsg');
  const showMsg = (txt, ok) => {
    if (!msgEl) return;
    msgEl.textContent = txt;
    msgEl.style.display = 'block';
    msgEl.style.background = ok ? '#ECFDF5' : '#FEF2F2';
    msgEl.style.border = ok ? '1.5px solid #A7F3D0' : '1.5px solid #FECACA';
    msgEl.style.color = ok ? '#065F46' : '#B91C1C';
  };
  const username = (document.getElementById('ownerAccUsername')?.value || '').trim();
  const displayName = (document.getElementById('ownerAccDisplayName')?.value || '').trim();
  const currentPassword = document.getElementById('ownerAccCurPass')?.value || '';
  const newPassword = document.getElementById('ownerAccNewPass')?.value || '';
  const confirmPassword = document.getElementById('ownerAccConfirmPass')?.value || '';
  if (!currentPassword) return showMsg('يرجى إدخال كلمة المرور الحالية لتأكيد التعديل', false);
  if (newPassword && newPassword !== confirmPassword) return showMsg('تأكيد كلمة المرور الجديدة غير متطابق', false);
  try {
    const res = await apiRequest('/api/owner/account/update', 'POST', { username, displayName, currentPassword, newPassword, confirmPassword });
    if (res.account) state.ownerAuth.user = res.account;
    showMsg(res.passwordChanged ? 'تم تحديث بيانات الدخول وإبطال جميع الجلسات الأخرى بنجاح 🔒' : 'تم تحديث بيانات حساب المالك بنجاح ✅', true);
    showToast('تم حفظ بيانات حساب المالك بنجاح ✅', 'success');
    const curEl = document.getElementById('ownerAccCurPass'); if (curEl) curEl.value = '';
    const newEl = document.getElementById('ownerAccNewPass'); if (newEl) newEl.value = '';
    const confEl = document.getElementById('ownerAccConfirmPass'); if (confEl) confEl.value = '';
  } catch (err) {
    showMsg(err.message, false);
  }
}

function renderOwnerAdminsTab() {
  if (!hasOwnerPermission('super_owner_only')) {
    return `<div style="padding:24px;text-align:center;color:#B91C1C;font-weight:800;">🔒 إدارة الأدمنز مخصصة لمالك التطبيق فقط.</div>`;
  }
  const admins = state.ownerAuth.admins || [];
  const catalog = state.ownerAuth.permissionCatalog || [];
  const logs = (state.ownerAuth.securityLogs || []).slice(0, 25);
  return `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <!-- Create Admin Card -->
      <div style="background:white;border:1.5px solid #F4C6D7;border-radius:18px;padding:16px;box-shadow:0 4px 14px rgba(45,12,30,0.06);">
        <h3 style="margin:0 0 10px;font-size:15px;font-weight:900;color:#491023;">➕ إنشاء حساب أدمن جديد</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:10px;">
          <div>
            <label style="display:block;font-size:11px;font-weight:800;color:#4B071D;margin-bottom:4px;">اسم المستخدم *</label>
            <input id="newAdminUsername" type="text" placeholder="admin_sara" class="form-control" style="border-radius:10px;font-size:12px;direction:ltr;text-align:right;">
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:800;color:#4B071D;margin-bottom:4px;">الاسم الظاهر</label>
            <input id="newAdminDisplayName" type="text" placeholder="سارة - إدارة المشاغل" class="form-control" style="border-radius:10px;font-size:12px;">
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:800;color:#4B071D;margin-bottom:4px;">كلمة المرور *</label>
            <input id="newAdminPassword" type="password" placeholder="6 أحرف على الأقل" class="form-control" style="border-radius:10px;font-size:12px;direction:ltr;text-align:right;">
          </div>
        </div>
        <div style="margin-bottom:10px;">
          <div style="font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:6px;">صلاحيات الأدمن (تُطبق فعلياً في الخادم):</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;background:#FFF9FB;padding:10px;border-radius:12px;border:1px solid #F6DDE4;">
            ${catalog.map(p => `
              <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:#2D0C1E;cursor:pointer;">
                <input type="checkbox" class="new-admin-perm-cb" value="${p.key}">
                <span>${p.label}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn-glow" onclick="submitCreateAdminAccount()" style="padding:9px 16px;border-radius:12px;font-size:12.5px;font-weight:900;">إنشاء حساب الأدمن ✨</button>
      </div>

      <!-- Existing Admins List -->
      <div style="background:white;border:1.5px solid #F4C6D7;border-radius:18px;padding:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:15px;font-weight:900;color:#491023;">🛡️ حسابات الأدمنز (${admins.length})</h3>
          <button type="button" class="btn-glow-outline" onclick="loadOwnerAdminsData()" style="padding:5px 10px;font-size:11px;border-radius:10px;">🔄 تحديث</button>
        </div>
        ${admins.length === 0 ? `<div style="font-size:12px;color:#8A526E;padding:10px 0;">لا يوجد حسابات أدمن حالياً.</div>` : `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${admins.map(a => {
              const isAct = a.active !== false;
              const permLabels = (a.permissions || []).map(k => (catalog.find(p => p.key === k) || {}).label || k);
              return `
                <div style="border:1.5px solid ${isAct ? '#F6DDE4' : '#FECACA'};background:${isAct ? '#FFFDFD' : '#FEF2F2'};border-radius:14px;padding:10px 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                  <div style="flex:1;min-width:220px;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <strong style="font-size:13px;color:#2D0C1E;">${a.displayName || a.username}</strong>
                      <code style="font-size:11px;background:#F3F4F6;padding:1px 6px;border-radius:6px;">@${a.username}</code>
                      <span style="font-size:10px;padding:2px 7px;border-radius:8px;font-weight:800;background:${isAct ? '#DCFCE7' : '#FEE2E2'};color:${isAct ? '#15803D' : '#B91C1C'};">${isAct ? '✅ نشط' : '⏸️ معطل'}</span>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">
                      ${permLabels.length ? permLabels.map(lbl => `<span style="font-size:10px;background:#FFF0F5;border:1px solid #F4C6D7;color:#640526;padding:2px 7px;border-radius:8px;font-weight:700;">${lbl}</span>`).join('') : '<span style="font-size:10.5px;color:#8A526E;">بدون صلاحيات</span>'}
                    </div>
                  </div>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <button type="button" class="btn-glow-outline" onclick="openEditAdminModal('${a.id}')" style="padding:5px 9px;font-size:11px;border-radius:10px;">✏️ تعديل / صلاحيات</button>
                    <button type="button" class="btn-glow-outline" onclick="toggleAdminActiveStatus('${a.id}', ${!isAct})" style="padding:5px 9px;font-size:11px;border-radius:10px;border-color:${isAct ? '#F59E0B' : '#10B981'};color:${isAct ? '#B45309' : '#047857'};">${isAct ? '⏸️ تعطيل' : '▶️ تفعيل'}</button>
                    <button type="button" class="btn-glow-outline" onclick="deleteAdminAccount('${a.id}')" style="padding:5px 9px;font-size:11px;border-radius:10px;border-color:#EF4444;color:#B91C1C;">🗑️ حذف</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- Security Audit Log -->
      <div style="background:white;border:1.5px solid #F4C6D7;border-radius:18px;padding:16px;">
        <h3 style="margin:0 0 10px;font-size:15px;font-weight:900;color:#491023;">📜 سجل عمليات المالك والأمان (${logs.length})</h3>
        <div style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
          ${logs.length ? logs.map(l => `
            <div style="font-size:11.5px;padding:7px 10px;background:#FFF9FB;border:1px solid #F6DDE4;border-radius:10px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div>
                <strong style="color:#640526;">${l.action}</strong> — ${l.details || ''}
                ${l.actorUsername ? `<span style="color:#8A526E;">(بواسطة: ${l.actorUsername})</span>` : ''}
              </div>
              <span style="color:#8A526E;font-size:10.5px;">${l.createdAt ? new Date(l.createdAt).toLocaleString('ar-SA', { timeZone: 'Asia/Riyadh' }) : ''}</span>
            </div>
          `).join('') : '<div style="font-size:12px;color:#8A526E;">لا توجد عمليات مسجلة بعد.</div>'}
        </div>
      </div>
    </div>
  `;
}

async function submitCreateAdminAccount() {
  const username = (document.getElementById('newAdminUsername')?.value || '').trim();
  const displayName = (document.getElementById('newAdminDisplayName')?.value || '').trim();
  const password = document.getElementById('newAdminPassword')?.value || '';
  const permissions = Array.from(document.querySelectorAll('.new-admin-perm-cb:checked')).map(el => el.value);
  if (!username || !password) return showToast('يرجى إدخال اسم المستخدم وكلمة المرور', 'danger');
  try {
    await apiRequest('/api/owner/admins', 'POST', { username, displayName, password, permissions, active: true });
    showToast(`تم إنشاء حساب الأدمن (${username}) بنجاح ✅`, 'success');
    await loadOwnerAdminsData();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openEditAdminModal(adminId) {
  const admin = (state.ownerAuth.admins || []).find(a => a.id === adminId);
  if (!admin) return;
  const catalog = state.ownerAuth.permissionCatalog || [];
  const curPerms = new Set(admin.permissions || []);
  let existing = document.getElementById('modalEditAdmin');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'modalEditAdmin';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:#FFFBF9;border:2px solid #F4C6D7;border-radius:22px;max-width:500px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:15px;color:#491023;">✏️ تعديل حساب الأدمن: @${admin.username}</strong>
        <button type="button" onclick="document.getElementById('modalEditAdmin')?.remove()" style="border:none;background:#FFF0F4;width:28px;height:28px;border-radius:50%;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:9px;">
        <label style="font-size:11px;font-weight:800;">اسم المستخدم:</label>
        <input id="editAdminUsername" type="text" value="${admin.username}" class="form-control" style="border-radius:10px;font-size:12px;direction:ltr;text-align:right;">
        <label style="font-size:11px;font-weight:800;">الاسم الظاهر:</label>
        <input id="editAdminDisplayName" type="text" value="${admin.displayName || ''}" class="form-control" style="border-radius:10px;font-size:12px;">
        <label style="font-size:11px;font-weight:800;">كلمة مرور جديدة (اتركه فارغاً للإبقاء على الحالية):</label>
        <input id="editAdminPassword" type="password" placeholder="كلمة مرور جديدة اختيارية" class="form-control" style="border-radius:10px;font-size:12px;direction:ltr;text-align:right;">
        <label style="font-size:11px;font-weight:800;margin-top:4px;">الصلاحيات:</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#FFF9FB;padding:10px;border-radius:12px;border:1px solid #F6DDE4;">
          ${catalog.map(p => `
            <label style="display:flex;align-items:center;gap:5px;font-size:11px;font-weight:700;cursor:pointer;">
              <input type="checkbox" class="edit-admin-perm-cb" value="${p.key}" ${curPerms.has(p.key) ? 'checked' : ''}>
              <span>${p.label}</span>
            </label>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
          <button type="button" class="btn-glow-outline" onclick="document.getElementById('modalEditAdmin')?.remove()" style="padding:7px 14px;font-size:12px;">إلغاء</button>
          <button type="button" class="btn-glow" onclick="submitEditAdminAccount('${admin.id}')" style="padding:7px 16px;font-size:12px;">حفظ التعديلات ✅</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function submitEditAdminAccount(adminId) {
  const username = (document.getElementById('editAdminUsername')?.value || '').trim();
  const displayName = (document.getElementById('editAdminDisplayName')?.value || '').trim();
  const password = document.getElementById('editAdminPassword')?.value || '';
  const permissions = Array.from(document.querySelectorAll('.edit-admin-perm-cb:checked')).map(el => el.value);
  try {
    await apiRequest(`/api/owner/admins/${encodeURIComponent(adminId)}/update`, 'POST', { username, displayName, password, permissions });
    document.getElementById('modalEditAdmin')?.remove();
    showToast('تم تحديث بيانات وصلاحيات الأدمن ✅', 'success');
    await loadOwnerAdminsData();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function toggleAdminActiveStatus(adminId, nextActive) {
  try {
    await apiRequest(`/api/owner/admins/${encodeURIComponent(adminId)}/update`, 'POST', { active: nextActive });
    showToast(nextActive ? 'تم تفعيل حساب الأدمن ✅' : 'تم تعطيل حساب الأدمن وإبطال جلساته 🔒', 'info');
    await loadOwnerAdminsData();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function deleteAdminAccount(adminId) {
  try {
    await apiRequest(`/api/owner/admins/${encodeURIComponent(adminId)}`, 'DELETE');
    showToast('تم حذف حساب الأدمن وإبطال جلساته 🗑️', 'info');
    await loadOwnerAdminsData();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function renderOwnerDashboard() {
  const o = document.getElementById('ownerScreen');
  if (!o) return;

  if (!state.ownerAuth.checked && !state.ownerAuth.loading) {
    syncOwnerAuthStatus();
  }
  if (!state.ownerAuth || !state.ownerAuth.user) {
    o.innerHTML = renderOwnerAuthGateScreen();
    return;
  }

  const currentAdmin = state.ownerAuth.user;
  const isSuperOwner = currentAdmin.role === 'super_owner';
  const menuItems = [
    { id: 'overview', icon: 'fa-solid fa-house', label: 'الرئيسية', perm: null },
    { id: 'subscriptions', icon: 'fa-solid fa-layer-group', label: 'طلبات الاشتراك والتحويلات', perm: 'subscriptions.manage' },
    { id: 'salons', icon: 'fa-solid fa-store', label: 'المشاغل والمنشآت', perm: 'salons.view' },
    { id: 'cities', icon: 'fa-solid fa-city', label: 'إدارة المدن والمناطق', perm: 'cities.manage' },
    { id: 'portfolio', icon: 'fa-solid fa-photo-film', label: 'إدارة معرض الأعمال', perm: 'portfolio.moderate' },
    { id: 'offers', icon: 'fa-solid fa-tags', label: 'العروض والجدولة', perm: 'offers.manage' },
    { id: 'packages', icon: 'fa-solid fa-gem', label: 'إدارة الباقات', perm: 'packages.manage' },
    { id: 'reports', icon: 'fa-solid fa-file-invoice', label: 'التقارير', perm: 'reports.view' },
    { id: 'statistics', icon: 'fa-solid fa-chart-pie', label: 'الإحصائيات', perm: 'reports.view' },
    { id: 'settings', icon: 'fa-solid fa-gear', label: 'إعدادات التطبيق', perm: 'settings.manage' },
    { id: 'admins', icon: 'fa-solid fa-user-shield', label: 'إدارة الأدمنز والصلاحيات', perm: 'super_owner_only' },
    { id: 'owner_account', icon: 'fa-solid fa-crown', label: 'إعدادات حساب المالك', perm: 'super_owner_only' }
  ].filter(item => !item.perm || hasOwnerPermission(item.perm));

  const effectiveTabId = (state.ownerTab === 'portfolio_moderation') ? 'portfolio'
    : (state.ownerTab === 'expansion') ? 'cities'
    : state.ownerTab;
  if (!menuItems.some(m => m.id === effectiveTabId)) {
    state.ownerTab = 'overview';
  }

  const q = (state.ownerSearch || '').trim();
  const filteredSubs = (state.ownerSubscriptions || []).filter(sub => {
    const mSearch = !q || sub.salonName.includes(q) || String(sub.id).includes(q);
    const st = sub.status || 'pending';
    const mStatus = state.ownerFilterStatus === 'all'
      || (state.ownerFilterStatus === 'pending' && (st === 'pending' || st === 'pending_review'))
      || (state.ownerFilterStatus === 'active' && (st === 'active' || st === 'approved'))
      || st === state.ownerFilterStatus;
    const mPlan = state.ownerFilterPlan === 'all' || (sub.plan || '').toLowerCase() === state.ownerFilterPlan.toLowerCase();
    const accType = sub.accountType || 'workshop';
    const mAccount = !state.ownerFilterAccountType || state.ownerFilterAccountType === 'all' || accType === state.ownerFilterAccountType;
    return mSearch && mStatus && mPlan && mAccount;
  });
  const selectedSub = (state.ownerSubscriptions || []).find(x => x.id === state.selectedOwnerSub) || filteredSubs[0];

  o.innerHTML = `
    <div style="display: flex; height: 100%; overflow: hidden; direction: rtl;">
      <!-- Deep Wine-Red Right Sidebar (Figma Image 4 Exact Design) -->
      <div class="owner-sidebar-nav" style="width: 220px; background: linear-gradient(180deg, #5B0021 0%, #440018 50%, #2D0010 100%); padding: 18px 14px; display: flex; flex-direction: column; justify-content: space-between; border-left: 1px solid rgba(255, 240, 244, 0.15); flex-shrink: 0; border-radius: 20px 0 0 20px; box-shadow: -4px 0 20px rgba(45, 12, 30, 0.25);">
        <div>
          <!-- Title & Role (Image 4) -->
          <div style="text-align: right; margin-bottom: 16px; padding: 2px 4px 14px 4px; border-bottom: 1px solid rgba(255,255,255,0.12);">
            <div style="font-size: 16.5px; font-weight: 900; color: #FFFFFF; margin-bottom: 3px;">لوحة إدارة سيح</div>
            <div style="font-size: 11.5px; font-weight: 800; color: rgba(255,235,240,0.85);">${isSuperOwner ? 'مالك التطبيق 👑' : 'أدمن الصلاحيات 🛡️'}</div>
          </div>

          <!-- Menu Items as Real Buttons (Image 4) -->
          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${menuItems.map(item => {
              const pendingModCount = (state.portfolio || []).filter(i => i.status === 'pending').length;
              const pendingSubCount = (state.ownerSubscriptions || []).filter(s => ['pending', 'pending_review'].includes(s.status || 'pending')).length;
              const isActive = state.ownerTab === item.id || (item.id === 'portfolio' && state.ownerTab === 'portfolio_moderation') || (item.id === 'cities' && state.ownerTab === 'expansion');
              const onTabClick = item.id === 'admins'
                ? "state.ownerTab='admins'; loadOwnerAdminsData(); renderOwnerDashboard();"
                : item.id === 'owner_account'
                ? "state.ownerTab='owner_account'; loadOwnerAccountData(); renderOwnerDashboard();"
                : `state.ownerTab='${item.id}'; renderOwnerDashboard();`;
              return `
              <button type="button" class="owner-nav-btn ${isActive ? 'active' : ''}"
                onclick="${onTabClick}"
                style="width: 100%; border: none; outline: none; background: ${isActive ? 'linear-gradient(135deg, #FFE8F0 0%, #FFDCE8 100%)' : 'transparent'}; color: ${isActive ? '#640526' : '#FFFFFF'}; border-radius: 14px; padding: 10px 13px; display: flex; align-items: center; justify-content: space-between; direction: rtl; cursor: pointer; transition: all 0.2s ease; margin-bottom: 3px; box-shadow: ${isActive ? '0 4px 14px rgba(0, 0, 0, 0.18)' : 'none'};"
                onmouseenter="if(!this.classList.contains('active')) this.style.backgroundColor='rgba(255,255,255,0.12)'"
                onmouseleave="if(!this.classList.contains('active')) this.style.backgroundColor='transparent'">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <i class="${item.icon}" style="font-size: 15.5px; color: ${isActive ? '#640526' : '#FFFFFF'};"></i>
                  <span style="font-size: 13px; font-weight: ${isActive ? '900' : '800'};">${item.label}</span>
                </div>
                ${item.id === 'portfolio' && pendingModCount > 0 ? `
                  <span style="background: #F59E0B; color: #1C0510; font-size: 10px; font-weight: 900; padding: 1px 7px; border-radius: 10px;">${pendingModCount}</span>
                ` : item.id === 'subscriptions' && pendingSubCount > 0 ? `
                  <span style="background: #FF6F00; color: #FFFFFF; font-size: 10px; font-weight: 900; padding: 1px 7px; border-radius: 10px;">${pendingSubCount}</span>
                ` : ''}
              </button>
            `;}).join('')}
          </div>
        </div>

        <!-- Bottom Logout Pill Button (Image 4) -->
        <div style="padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.14);">
          <button type="button" class="owner-logout-btn" onclick="logoutOwnerAuth()"
            style="width: 100%; border: 1.5px solid rgba(255, 255, 255, 0.65); border-radius: 22px; padding: 8px 14px; background: rgba(0,0,0,0.12); color: white; display: flex; align-items: center; justify-content: space-between; cursor: pointer; transition: all 0.2s ease; outline: none; direction: rtl;"
            onmouseenter="this.style.backgroundColor='rgba(255,255,255,0.18)'; this.style.boxShadow='0 0 10px rgba(255,255,255,0.3)'"
            onmouseleave="this.style.backgroundColor='rgba(0,0,0,0.12)'; this.style.boxShadow='none'">
            <span style="font-size: 13px; font-weight: 900; color: #FFFFFF;">تسجيل الخروج</span>
            <i class="fa-solid fa-arrow-right-from-bracket" style="font-size: 14px; color: #FFFFFF;"></i>
          </button>
        </div>
      </div>

      <!-- Main Owner Content Panel -->
      <div style="flex: 1; padding: 14px 18px; overflow-y: auto; direction: rtl;">
        <!-- Sunset Skyline Header (Operator Button on Left, Profile & Notif on Right as requested) -->
        <div class="owner-header-banner" style="position: relative; width: 100%; height: 86px; border-radius: 20px; overflow: hidden; margin-bottom: 14px; box-shadow: 0 4px 18px rgba(45, 12, 30, 0.22); line-height: 0;">
          <!-- Pristine Sunset Skyline Banner with Single Central Sayh Logo -->
          <img src="assets/extracted/owner_header_sunset_skyline.jpg" alt="لوحة مالك التطبيق — سيح" style="width: 100%; height: 100%; object-fit: cover; display: block;">

          <!-- 1. Left: 'تسجيل مشغل جديد' Button -->
          ${hasOwnerPermission('salons.create') ? `
          <div style="position: absolute; left: 20px; top: 50%; transform: translateY(-50%); z-index: 10;">
            <button type="button" class="btn-owner-add-operator" onclick="openOperatorRegisterModal()"
              style="background: linear-gradient(135deg, #FF6F00 0%, #FF4500 100%); color: white; border: 1.5px solid rgba(255, 240, 220, 0.95); border-radius: 22px; padding: 9px 18px; font-size: 13.5px; font-weight: 900; cursor: pointer; display: flex; align-items: center; gap: 7px; box-shadow: 0 4px 14px rgba(255, 69, 0, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.85); transition: all 0.2s ease; outline: none; direction: rtl;"
              onmouseenter="this.style.boxShadow='0 0 16px rgba(255, 120, 0, 0.75)'; this.style.transform='scale(1.04)'"
              onmouseleave="this.style.boxShadow='0 4px 14px rgba(255, 69, 0, 0.45)'; this.style.transform='scale(1)'"
              onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
              <i class="fa-solid fa-circle-plus" style="font-size: 14px;"></i>
              <span>تسجيل مشغل جديد</span>
            </button>
          </div>` : ''}

          <!-- 2. Right: Profile Pill & Notification Bell -->
          <div style="position: absolute; right: 20px; top: 50%; transform: translateY(-50%); z-index: 10; display: flex; align-items: center; gap: 10px; direction: rtl;">
            <!-- Profile Pill Button -->
            <button type="button" class="btn-owner-header-profile" onclick="${isSuperOwner ? "state.ownerTab='owner_account'; loadOwnerAccountData(); renderOwnerDashboard();" : "showToast('حساب الأدمن: " + (currentAdmin.displayName || currentAdmin.username) + " 🛡️', 'info')"}" aria-label="الملف الشخصي" title="${currentAdmin.displayName || currentAdmin.username}"
              style="background: rgba(255, 235, 242, 0.94); border: 1.2px solid rgba(255, 200, 220, 0.95); border-radius: 22px; padding: 6px 14px 6px 14px; display: flex; align-items: center; gap: 8px; cursor: pointer; color: #5B132C; transition: all 0.2s ease; outline: none; box-shadow: 0 2px 8px rgba(0,0,0,0.1); direction: rtl;"
              onmouseenter="this.style.transform='scale(1.03)'; this.style.boxShadow='0 0 12px rgba(255, 120, 160, 0.5)'"
              onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)'"
              onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
              <i class="fa-regular fa-user" style="font-size: 15px; color: #5B132C;"></i>
              <div style="text-align: right; line-height: 1.2;">
                <span style="font-size: 9.5px; color: #8A3855; font-weight: 700; display: block;">${isSuperOwner ? 'مالك التطبيق 👑' : 'أدمن 🛡️'}</span>
                <strong style="font-size: 12.5px; color: #491023; font-weight: 900;">${currentAdmin.displayName || currentAdmin.username}</strong>
              </div>
              <i class="fa-solid fa-chevron-down" style="font-size: 10px; color: #8A3855; margin-right: 2px;"></i>
            </button>

            <!-- Notification Bell Button -->
            ${(() => {
              const adminUnread = (state.notifications || []).filter(n => n.recipientRole === 'admin' && !n.read).length;
              return `
            <button type="button" class="btn-owner-header-notif" onclick="openNotificationsModal('admin')" aria-label="عرض الإشعارات (${adminUnread})" title="الإشعارات (${adminUnread})"
              style="position: relative; background: rgba(255, 235, 242, 0.94); border: 1.2px solid rgba(255, 200, 220, 0.95); border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #5B132C; transition: all 0.2s ease; outline: none; box-shadow: 0 2px 8px rgba(0,0,0,0.1);"
              onmouseenter="this.style.transform='scale(1.08)'; this.style.boxShadow='0 0 12px rgba(255, 120, 160, 0.5)'"
              onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)'"
              onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
              <i class="fa-regular fa-bell" style="font-size: 18px; color: #5B132C;"></i>
              <span id="ownerNotifBadge" style="position: absolute; top: -3px; right: -3px; background: #E11D48; color: white; font-size: 10px; font-weight: 900; border-radius: 50%; width: 18px; height: 18px; display: ${adminUnread > 0 ? 'flex' : 'none'}; align-items: center; justify-content: center; border: 1.5px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">${adminUnread > 9 ? '9+' : adminUnread}</span>
            </button>`;
            })()}
          </div>
        </div>

        ${state.ownerTab === 'overview' ? renderAdminOverviewTab()
          : state.ownerTab === 'admins' ? renderOwnerAdminsTab()
          : state.ownerTab === 'owner_account' ? renderOwnerAccountTab()
          : state.ownerTab === 'reports' ? renderAdminReportsTab()
          : state.ownerTab === 'statistics' ? renderAdminStatisticsTab()
          : state.ownerTab === 'settings' ? renderAdminSettingsTab()
          : state.ownerTab === 'packages' ? `
          <div style="display: flex; flex-direction: column; gap: 14px;">
            ${renderLivePackagesShowcase({ context: 'admin' })}

            <!-- 4 Dynamic Package Cards -->
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">
              ${(state.packages || []).slice().sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)).map(p => {
                const isActivePkg = p.isActive !== false;
                const subsCount = p.subscribersCount !== undefined ? p.subscribersCount : (state.salons || []).filter(s => (s.subscription?.plan || s.plan || 'free') === p.key).length;
                const featsCount = p.enabledFeaturesCount !== undefined ? p.enabledFeaturesCount : Object.values(p.effectiveFeatures || {}).filter(Boolean).length;
                const priceDisplay = Number(p.price) === 0 ? 'مجاناً' : `${p.price} ${p.currency || 'ريال'}`;
                const durDisplay = p.durationDays ? `${p.durationDays} يوم` : 'مفتوحة';
                return `
                  <div class="glow-card" style="margin: 0; padding: 12px; border-color: ${p.color || '#72082B'}; border-radius: 16px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
                    <div>
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <strong style="font-size: 13.5px; color: ${p.color || '#491023'};">${p.name}</strong>
                        <span style="font-size: 9.5px; padding: 2px 7px; border-radius: 8px; font-weight: 800; ${isActivePkg ? 'background:#DCFCE7; color:#15803D;' : 'background:#FEE2E2; color:#B91C1C;'}">
                          ${isActivePkg ? 'نشطة' : 'غير نشطة'}
                        </span>
                      </div>
                      <div style="font-size: 16px; font-weight: 900; color: #2D0C1E;">${priceDisplay} <span style="font-size: 10px; color: var(--text-muted); font-weight: 700;">/ ${durDisplay}</span></div>
                      <div style="font-size: 10px; color: var(--text-muted); margin: 4px 0 6px; line-height: 1.4;">${p.description || p.slogan || ''}</div>
                      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; background: #FFF8FA; border: 1px solid #F1D2DB; border-radius: 10px; padding: 5px 8px; margin-bottom: 6px;">
                        <button type="button" onclick="openPackageSubscribersModal('${p.key}')" style="background: none; border: none; padding: 0; cursor: pointer; color: #72082B; font-weight: 900; font-size: 10.5px; text-decoration: underline;">
                          👥 ${subsCount} مشغل مشترك
                        </button>
                        <span style="color: #491023; font-weight: 800;">✨ ${featsCount} ميزة</span>
                      </div>
                      <div style="font-size: 9.5px; color: var(--text-muted); text-align: center;">
                        الخدمات: <strong>${p.maxServices === null || p.maxServices === undefined ? 'غير محدود' : p.maxServices}</strong> |
                        الموظفات: <strong>${p.maxEmployees === null || p.maxEmployees === undefined ? 'غير محدود' : p.maxEmployees}</strong>
                      </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
                      <button type="button" class="btn-glow" style="padding: 6px; font-size: 10.5px; border-radius: 9px; cursor: pointer;" onclick="openAdminEditPackageLimitsModal('${p.key}')">
                        ✏️ تعديل الباقة والحدود
                      </button>
                      <button type="button" class="btn-glow-outline" style="padding: 6px; font-size: 10.5px; border-radius: 9px; cursor: pointer;" onclick="openAdminPackageDetailsModal('${p.key}')">
                        👁️ التفاصيل
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Unified Plan Comparison Editor -->
            <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
                <div>
                  <h4 style="margin: 0; font-size: 14px; font-weight: 900; color: #491023;">📊 المحرر الموحد لمميزات وحدود الباقات (Plan Comparison Editor)</h4>
                  <div style="font-size: 10.5px; color: var(--text-muted);">عدّل القيم والمميزات مباشرة ثم اضغط "مراجعة وحفظ التغييرات" — لن يُحفظ أي تعديل قبل تأكيدك.</div>
                </div>
                <button type="button" class="btn-glow" style="padding: 8px 16px; font-size: 11.5px; border-radius: 12px;" onclick="collectAndReviewComparisonChanges()">
                  مراجعة وحفظ التغييرات ✅
                </button>
              </div>
              <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: center;">
                  <thead>
                    <tr style="background: #FFF1F5; color: #491023;">
                      <th style="padding: 8px; text-align: right; border-bottom: 1.5px solid #F1D2DB;">الميزة / الحد</th>
                      ${(state.packages || []).slice().sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)).map(p => `
                        <th style="padding: 8px; border-bottom: 1.5px solid #F1D2DB; color: #FFFFFF; font-weight: 900;">${p.code || p.name}</th>
                      `).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${(() => {
                      const sortedPkgs = (state.packages || []).slice().sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
                      const limitRows = [
                        { field: 'price', label: 'السعر الشهري (ريال)', nullable: false },
                        { field: 'maxMonthlyBookings', label: 'عدد الحجوزات شهرياً', nullable: true },
                        { field: 'maxPortfolioImages', label: 'صور معرض الأعمال', nullable: false },
                        { field: 'maxOffers', label: 'العروض التسويقية', nullable: false },
                        { field: 'maxServices', label: 'الحد الأقصى للخدمات', nullable: true },
                        { field: 'maxEmployees', label: 'الحد الأقصى للموظفات', nullable: true },
                        { field: 'maxFeaturedOffers', label: 'العرض المميز', nullable: false }
                      ];
                      const limitHtml = limitRows.map(row => `
                        <tr style="border-bottom: 1px solid #F8E8EE;">
                          <td style="padding: 6px 8px; text-align: right; font-weight: 800; color: #2D0C1E;">${row.label}</td>
                          ${sortedPkgs.map(p => {
                            const val = p[row.field];
                            const isUnl = val === null || val === undefined;
                            return `
                              <td style="padding: 5px;">
                                <div style="display: flex; align-items: center; justify-content: center; gap: 4px;">
                                  <input type="number" min="0" class="cmp-limit-input form-control"
                                    data-pkg="${p.key}" data-field="${row.field}"
                                    value="${isUnl ? '' : val}" ${isUnl && row.nullable ? 'disabled placeholder="غير محدود"' : ''}
                                    style="width: 66px; padding: 3px 6px; font-size: 11px; text-align: center; border-radius: 8px;" />
                                  ${row.nullable ? `
                                    <label style="font-size: 9.5px; display: flex; align-items: center; gap: 2px; cursor: pointer;" title="غير محدود">
                                      <input type="checkbox" class="cmp-limit-unl" data-pkg="${p.key}" data-field="${row.field}" ${isUnl ? 'checked' : ''}
                                        onchange="const inp=this.closest('td').querySelector('.cmp-limit-input'); inp.disabled=this.checked; if(this.checked){inp.value=''; inp.placeholder='غير محدود';}else{inp.placeholder='0';}" />
                                      <span>∞</span>
                                    </label>
                                  ` : ''}
                                </div>
                              </td>
                            `;
                          }).join('')}
                        </tr>
                      `).join('');
                      const featHtml = (state.featureDefinitions || []).map(f => `
                        <tr style="border-bottom: 1px dashed #F4DCE4;">
                          <td style="padding: 5px 8px; text-align: right; color: #491023;">${f.label}</td>
                          ${sortedPkgs.map(p => {
                            const checked = !!(p.effectiveFeatures && p.effectiveFeatures[f.key]);
                            return `
                              <td style="padding: 5px;">
                                <input type="checkbox" class="cmp-feat-cb" data-pkg="${p.key}" data-feat="${f.key}" ${checked ? 'checked' : ''} style="accent-color: var(--primary); cursor: pointer;" />
                              </td>
                            `;
                          }).join('')}
                        </tr>
                      `).join('');
                      return limitHtml + featHtml;
                    })()}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Plan Change History / Audit Log -->
            <div class="glow-card" style="margin: 0; padding: 12px; border-radius: 14px;">
              <div style="font-size: 12.5px; font-weight: 900; color: #491023; margin-bottom: 6px;">📋 سجل تعديلات الباقات والاشتراكات (Plan Change History / Audit Log)</div>
              <div style="max-height: 150px; overflow-y: auto; font-size: 10.5px; color: var(--text-muted);">
                ${(state.adminAuditLog || []).length === 0 ? 'لا توجد تعديلات مسجلة بعد.' : (state.adminAuditLog || []).slice(0, 20).map(a => `
                  <div style="padding: 4px 0; border-bottom: 1px dashed #F1D2DB; display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                    <span>
                      • <strong>${a.actorName || a.actor || 'الأدمن'}</strong>: ${a.note || a.action}
                      ${a.fieldOrFeature ? `<span style="color:#72082B;">[${a.fieldOrFeature}: ${JSON.stringify(a.before)} ← ${JSON.stringify(a.after)}]</span>` : ''}
                      ${a.affectedSalonsCount !== undefined ? `<span style="color:#15803D;">(${a.affectedSalonsCount} مشغل متأثر)</span>` : ''}
                    </span>
                    <span>${new Date(a.timestamp).toLocaleString('ar-SA')}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        ` : (state.ownerTab === 'cities' || state.ownerTab === 'expansion') ? `
          <!-- City Management View (إدارة المدن والمناطق) -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <div>
              <h3 style="font-size: 16px; font-weight: 900; color: #491023; display: flex; align-items: center; gap: 8px; margin: 0 0 3px 0;">
                <i class="fa-solid fa-city" style="color: var(--primary);"></i>
                <span>إدارة المدن والمناطق الجغرافية</span>
              </h3>
              <div style="font-size: 11.5px; color: var(--text-muted);">التحكم المركزي في المدن وتفعيل أو تعطيل إتاحتها للمستخدمين والمشاغل</div>
            </div>
            <button type="button" class="btn-glow" onclick="openAddCityModal()"
              style="padding: 9px 18px; font-size: 12.5px; font-weight: 900; border-radius: 14px; display: flex; align-items: center; gap: 7px; cursor: pointer; border: none; outline: none;">
              <i class="fa-solid fa-circle-plus"></i>
              <span>إضافة مدينة</span>
            </button>
          </div>

          <!-- 4 Summary KPI Cards for Cities -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px;">
            <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; border-radius: 18px;">
              <div>
                <div style="font-size: 10.5px; color: var(--text-muted); font-weight: 800;">إجمالي المدن</div>
                <strong style="font-size: 22px; color: #491023; line-height: 1.2;">${state.cities.length}</strong>
              </div>
              <span style="font-size: 22px; color: var(--primary);"><i class="fa-solid fa-city"></i></span>
            </div>

            <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; border-radius: 18px;">
              <div>
                <div style="font-size: 10.5px; color: #15803D; font-weight: 800;">المدن النشطة (Active)</div>
                <strong style="font-size: 22px; color: #15803D; line-height: 1.2;">${state.cities.filter(c => c.status === 'active').length}</strong>
              </div>
              <span style="font-size: 22px; color: #15803D;"><i class="fa-solid fa-circle-check"></i></span>
            </div>

            <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; border-radius: 18px;">
              <div>
                <div style="font-size: 10.5px; color: #B45309; font-weight: 800;">المدن المعطلة (Inactive)</div>
                <strong style="font-size: 22px; color: #B45309; line-height: 1.2;">${state.cities.filter(c => c.status !== 'active').length}</strong>
              </div>
              <span style="font-size: 22px; color: #B45309;"><i class="fa-solid fa-circle-xmark"></i></span>
            </div>

            <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; border-radius: 18px;">
              <div>
                <div style="font-size: 10.5px; color: var(--text-muted); font-weight: 800;">المشاغل المسجلة</div>
                <strong style="font-size: 22px; color: #2E7D32; line-height: 1.2;">${state.salons.length}</strong>
              </div>
              <span style="font-size: 22px; color: #2E7D32;"><i class="fa-solid fa-store"></i></span>
            </div>
          </div>

          <!-- Cities List Table Card -->
          <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 18px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <h4 style="font-size: 14px; font-weight: 900; color: #491023; margin: 0;">قائمة المدن وحالة التفعيل (${state.cities.length})</h4>
              <div style="font-size: 11px; color: var(--text-muted);">التبديل عبر Check/Toggle يغير حالة المدينة فوراً دون حذفها</div>
            </div>
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; text-align: right;">
                <thead>
                  <tr style="border-bottom: 1.5px solid #F1D2DB; font-size: 11.5px; color: #8A3855;">
                    <th style="padding: 10px 8px;">المدينة</th>
                    <th style="padding: 10px 8px;">حالة الظهور للمستخدمين</th>
                    <th style="padding: 10px 8px;">المشاغل والمنشآت التابعة</th>
                    <th style="padding: 10px 8px; text-align: center;">التحكم بالحالة (Active / Inactive)</th>
                    <th style="padding: 10px 8px; text-align: center;">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.cities.map(c => {
                    const isActive = c.status === 'active';
                    const salonsInCity = (state.salons || []).filter(s => s.city === c.name).length;
                    return `
                      <tr style="border-bottom: 1px solid #F8E7ED; font-size: 12.5px;">
                        <td style="padding: 12px 8px;">
                          <div style="display: flex; align-items: center; gap: 8px;">
                            <div style="width: 32px; height: 32px; border-radius: 10px; background: ${isActive ? '#FFF7ED' : '#F1F5F9'}; color: ${isActive ? 'var(--primary)' : '#94A3B8'}; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0;">
                              <i class="fa-solid fa-location-dot"></i>
                            </div>
                            <div>
                              <strong style="color: #2D0C1E; font-size: 13.5px;">مدينة ${c.name}</strong>
                              <div style="font-size: 10.5px; color: var(--text-muted);">${c.label || ''}</div>
                            </div>
                          </div>
                        </td>
                        <td style="padding: 12px 8px;">
                          ${isActive
                            ? `<span class="badge-status-active"><i class="fa-solid fa-circle-check"></i> نشطة (متاحة للمستخدمين)</span>`
                            : `<span class="badge-status-inactive"><i class="fa-solid fa-circle-xmark"></i> معطلة (محجوبة عن المستخدمين)</span>`}
                        </td>
                        <td style="padding: 12px 8px;">
                          <span style="font-weight: 800; color: #491023;">${salonsInCity}</span>
                          <span style="font-size: 11px; color: var(--text-muted);"> منشأة / مشغل</span>
                        </td>
                        <td style="padding: 12px 8px; text-align: center;">
                          <div style="display: inline-flex; align-items: center; gap: 10px; direction: ltr;">
                            <label class="switch">
                              <input type="checkbox" ${isActive ? 'checked' : ''} onchange="toggleCityStatus('${c.name}', this.checked)" title="تغيير حالة مدينة ${c.name}">
                              <span class="slider"></span>
                            </label>
                            <span style="font-size: 11.5px; font-weight: 800; min-width: 65px; text-align: right; color: ${isActive ? '#15803D' : '#94A3B8'};">
                              ${isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </td>
                        <td style="padding: 12px 8px; text-align: center;">
                          <button type="button" class="btn-glow-outline" onclick="deleteCity('${c.name}')" title="حذف المدينة"
                            style="padding: 5px 10px; font-size: 11px; border-radius: 8px; color: #E11D48; border-color: #FECDD3; cursor: pointer;">
                            <i class="fa-solid fa-trash-can"></i>
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : (state.ownerTab === 'portfolio' || state.ownerTab === 'portfolio_moderation') ? `
          <!-- Admin Portfolio Moderation Section (إدارة ومراجعة معرض الأعمال) -->
          <div style="margin-bottom: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
              <div>
                <h3 style="font-size: 16px; font-weight: 900; color: #491023; display: flex; align-items: center; gap: 8px; margin: 0 0 3px 0;">
                  <i class="fa-solid fa-photo-film" style="color: var(--primary);"></i>
                  <span>إدارة ومراجعة معرض الأعمال (Portfolio Moderation)</span>
                </h3>
                <div style="font-size: 11.5px; color: var(--text-muted);">فحص ومراجعة كافة الصور والفيديوهات المضافة من المشاغل، والموافقة على نشرها أو رفضها مع كتابة السبب</div>
              </div>
              <button type="button" class="btn-glow" onclick="openAddPortfolioModal()" style="padding: 8px 16px; font-size: 12px; font-weight: 800; border-radius: 12px; display: flex; align-items: center; gap: 6px; cursor: pointer;">
                <i class="fa-solid fa-circle-plus"></i>
                <span>إضافة نموذج جديد</span>
              </button>
            </div>

            <!-- 4 Top KPI Cards for Portfolio Moderation -->
            ${(() => {
              const allItems = state.portfolio || [];
              const pendingItems = allItems.filter(i => i.status === 'pending');
              const approvedItems = allItems.filter(i => i.status === 'approved');
              const rejectedItems = allItems.filter(i => i.status === 'rejected');

              const filtered = allItems.filter(item => {
                if (state.adminPortfolioFilter === 'pending' && item.status !== 'pending') return false;
                if (state.adminPortfolioFilter === 'approved' && item.status !== 'approved') return false;
                if (state.adminPortfolioFilter === 'rejected' && item.status !== 'rejected') return false;
                if (state.adminPortfolioTypeFilter === 'image' && item.type !== 'image') return false;
                if (state.adminPortfolioTypeFilter === 'video' && item.type !== 'video') return false;
                if (state.adminPortfolioSearch) {
                  const q = state.adminPortfolioSearch.toLowerCase();
                  const matchName = (item.salonName || '').toLowerCase().includes(q);
                  const matchTitle = (item.title || '').toLowerCase().includes(q);
                  if (!matchName && !matchTitle) return false;
                }
                return true;
              });

              return `
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 14px;">
                  <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; border-radius: 18px;">
                    <div>
                      <div style="font-size: 10.5px; color: var(--text-muted); font-weight: 800;">إجمالي الأعمال المرفوعة</div>
                      <strong style="font-size: 22px; color: #491023; line-height: 1.2;">${allItems.length}</strong>
                    </div>
                    <span style="font-size: 22px; color: #72082B;"><i class="fa-solid fa-photo-film"></i></span>
                  </div>

                  <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; background: #FFF9F2; border-color: #F5B97A; border-radius: 18px; box-shadow: 0 0 12px rgba(245, 158, 11, 0.25);">
                    <div>
                      <div style="font-size: 10.5px; color: #9A3412; font-weight: 800;">بانتظار المراجعة (Pending)</div>
                      <strong style="font-size: 22px; color: #D97706; line-height: 1.2;">${pendingItems.length}</strong>
                    </div>
                    <span style="font-size: 22px; color: #D97706;"><i class="fa-solid fa-hourglass-half"></i></span>
                  </div>

                  <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; background: #F0FDF4; border-color: #86EFAC; border-radius: 18px;">
                    <div>
                      <div style="font-size: 10.5px; color: #166534; font-weight: 800;">معتمدة ومنشورة للعملاء</div>
                      <strong style="font-size: 22px; color: #15803D; line-height: 1.2;">${approvedItems.length}</strong>
                    </div>
                    <span style="font-size: 22px; color: #15803D;"><i class="fa-solid fa-circle-check"></i></span>
                  </div>

                  <div class="glow-card" style="margin: 0; padding: 11px 14px; display: flex; justify-content: space-between; align-items: center; background: #FEF2F2; border-color: #FECACA; border-radius: 18px;">
                    <div>
                      <div style="font-size: 10.5px; color: #991B1B; font-weight: 800;">أعمال مرفوضة</div>
                      <strong style="font-size: 22px; color: #DC2626; line-height: 1.2;">${rejectedItems.length}</strong>
                    </div>
                    <span style="font-size: 22px; color: #DC2626;"><i class="fa-solid fa-circle-xmark"></i></span>
                  </div>
                </div>

                <!-- Moderation Filter Bar -->
                <div style="background: white; border-radius: 16px; padding: 9px 12px; border: 1px solid #F1D2DB; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 8px;">
                  <div style="flex: 1.2; position: relative;">
                    <input type="text" class="form-control" value="${state.adminPortfolioSearch || ''}" oninput="state.adminPortfolioSearch=this.value; renderOwnerDashboard();" placeholder="ابحث باسم المشغل أو عنوان العمل..." style="padding-right: 32px; font-size: 11.5px; border-radius: 12px;">
                    <i class="fa-solid fa-magnifying-glass" style="position: absolute; right: 10px; top: 10px; color: #936B7C; font-size: 12px;"></i>
                  </div>
                  <select class="form-control" style="width: auto; font-size: 11.5px; border-radius: 12px; font-weight: 800;" onchange="state.adminPortfolioFilter=this.value; renderOwnerDashboard();">
                    <option value="all" ${state.adminPortfolioFilter==='all'?'selected':''}>جميع الحالات (${allItems.length})</option>
                    <option value="pending" ${state.adminPortfolioFilter==='pending'?'selected':''}>⏳ بانتظار المراجعة (${pendingItems.length})</option>
                    <option value="approved" ${state.adminPortfolioFilter==='approved'?'selected':''}>✔ معتمدة ومنشورة (${approvedItems.length})</option>
                    <option value="rejected" ${state.adminPortfolioFilter==='rejected'?'selected':''}>✖ مرفوضة (${rejectedItems.length})</option>
                  </select>
                  <select class="form-control" style="width: auto; font-size: 11.5px; border-radius: 12px; font-weight: 800;" onchange="state.adminPortfolioTypeFilter=this.value; renderOwnerDashboard();">
                    <option value="all" ${state.adminPortfolioTypeFilter==='all'?'selected':''}>جميع أنواع الوسائط</option>
                    <option value="image" ${state.adminPortfolioTypeFilter==='image'?'selected':''}>📷 صور فقط</option>
                    <option value="video" ${state.adminPortfolioTypeFilter==='video'?'selected':''}>🎥 فيديوهات فقط</option>
                  </select>
                </div>

                <!-- Moderation Cards Grid -->
                ${filtered.length === 0 ? `
                  <div style="text-align: center; padding: 50px 20px; background: white; border-radius: 18px; border: 1px dashed #F1D2DB;">
                    <i class="fa-solid fa-photo-film" style="font-size: 36px; color: #D1A5B8; margin-bottom: 10px;"></i>
                    <h4 style="font-size: 15px; font-weight: 900; color: #491023;">لا توجد عناصر تطابق خيارات الفلترة المحددة</h4>
                    <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">جرب تغيير خيار التصفية أو مسح عبارة البحث</div>
                  </div>
                ` : `
                  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
                    ${filtered.map(item => `
                      <div class="glow-card" style="margin: 0; padding: 12px; border-radius: 18px; display: flex; flex-direction: column; justify-content: space-between; border-color: ${item.status === 'pending' ? '#F59E0B' : (item.status === 'approved' ? '#86EFAC' : '#FECACA')}; background: white;">
                        <div>
                          <!-- Top Header: Salon Name & Type -->
                          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <div style="display: flex; align-items: center; gap: 6px;">
                              <span style="font-size: 13px; color: var(--primary);"><i class="fa-solid fa-store"></i></span>
                              <strong style="font-size: 12.5px; color: #491023;">${item.salonName}</strong>
                            </div>
                            <div style="display: flex; gap: 4px;">
                              <span style="font-size: 10px; background: #FFF0F5; color: #72082B; padding: 2px 8px; border-radius: 10px; font-weight: 800;">
                                ${item.type === 'video' ? '<i class="fa-solid fa-film" style="color:#E11D48;"></i> فيديو' : '<i class="fa-regular fa-image"></i> صورة'}
                              </span>
                              ${item.sourceType === 'upload' ? `
                                <span style="font-size: 10px; background: #F0F9FF; color: #0284C7; padding: 2px 7px; border-radius: 10px; font-weight: 800;" title="تم رفع الملف وتخزينه على السيرفر">
                                  <i class="fa-solid fa-cloud-arrow-up"></i> ملف مرفوع
                                </span>
                              ` : `
                                <span style="font-size: 10px; background: #F8FAFC; color: #64748B; padding: 2px 7px; border-radius: 10px; font-weight: 800;" title="رابط خارجي">
                                  <i class="fa-solid fa-link"></i> رابط
                                </span>
                              `}
                            </div>
                          </div>

                          <!-- Media Thumbnail Preview with Click-to-Zoom -->
                          <div style="position: relative; width: 100%; height: 130px; border-radius: 12px; overflow: hidden; background: #0A0207; margin-bottom: 10px; cursor: pointer;" onclick="openPortfolioLightbox('${item.id}')" title="انقر للمعاينة بحجم كبير">
                            <img src="${item.thumbnail || item.url}" style="width: 100%; height: 100%; object-fit: cover;">
                            ${item.type === 'video' ? `
                              <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center;">
                                <div style="width: 36px; height: 36px; border-radius: 50%; background: #E11D48; color: white; display: flex; align-items: center; justify-content: center; font-size: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.4);">
                                  <i class="fa-solid fa-play"></i>
                                </div>
                              </div>
                            ` : ''}
                            <div style="position: absolute; bottom: 6px; left: 6px; background: rgba(0,0,0,0.65); color: white; font-size: 10px; padding: 2px 6px; border-radius: 6px; display: flex; align-items: center; gap: 4px;">
                              <i class="fa-solid fa-magnifying-glass-plus"></i> تكبير
                            </div>
                          </div>

                          <!-- Title & Status Badge -->
                          <div style="font-size: 13px; font-weight: 900; color: #2D0C1E; margin-bottom: 6px; line-height: 1.4;">
                            ${item.title}
                          </div>

                          <div style="margin-bottom: 10px;">
                            ${item.status === 'approved' ? `
                              <span class="badge-portfolio-approved"><i class="fa-solid fa-circle-check"></i> تمت الموافقة — متاح للعامة</span>
                              ${item.reviewedBy ? `<div style="font-size: 10px; color: var(--text-muted); margin-top: 3px;">بواسطة: ${item.reviewedBy}</div>` : ''}
                            ` : item.status === 'rejected' ? `
                              <span class="badge-portfolio-rejected"><i class="fa-solid fa-circle-xmark"></i> مرفوض</span>
                              <div style="background: #FEF2F2; border: 1px solid #FECACA; border-radius: 8px; padding: 6px 8px; margin-top: 6px; font-size: 11px; color: #991B1B; line-height: 1.4;">
                                <strong>سبب الرفض:</strong> ${item.rejectionReason || 'غير مطابق للشروط'}
                              </div>
                            ` : `
                              <span class="badge-portfolio-pending"><i class="fa-solid fa-hourglass-half"></i> بانتظار قرار الأدمن (Pending)</span>
                            `}
                          </div>
                        </div>

                        <!-- Moderation Decision Action Buttons -->
                        <div style="border-top: 1px solid #F1D2DB; padding-top: 10px; margin-top: 4px; display: flex; flex-direction: column; gap: 6px;">
                          ${item.status === 'pending' ? `
                            <div style="display: flex; gap: 6px;">
                              <button type="button" class="btn-glow" style="flex: 1.2; background: #15803D; padding: 7px 10px; font-size: 11.5px; border-radius: 10px; font-weight: 900;" onclick="moderatePortfolioItem('${item.id}', 'approve')">
                                <i class="fa-solid fa-check"></i> موافقة (Approve)
                              </button>
                              <button type="button" class="btn-glow-outline" style="flex: 1; color: #DC2626; border-color: #FECACA; padding: 7px 8px; font-size: 11px; border-radius: 10px; font-weight: 900;" onclick="openRejectPortfolioModal('${item.id}')">
                                <i class="fa-solid fa-xmark"></i> رفض (Reject)
                              </button>
                            </div>
                          ` : item.status === 'approved' ? `
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                              <span style="font-size: 11px; color: #15803D; font-weight: 800;">منشور في صفحة المشغل ✔</span>
                              <button type="button" class="btn-glow-outline" style="color: #DC2626; border-color: #FECACA; padding: 4px 8px; font-size: 10.5px; border-radius: 8px;" onclick="openRejectPortfolioModal('${item.id}')" title="إلغاء الاعتماد والرفض">
                                إلغاء الاعتماد
                              </button>
                            </div>
                          ` : `
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                              <button type="button" class="btn-glow" style="background: #15803D; padding: 5px 12px; font-size: 11px; border-radius: 8px; font-weight: 800;" onclick="moderatePortfolioItem('${item.id}', 'approve')">
                                <i class="fa-solid fa-check"></i> إعادة الاعتماد
                              </button>
                              <button type="button" class="btn-glow-outline" style="color: #94A3B8; padding: 5px 8px; font-size: 11px; border-radius: 8px;" onclick="deletePortfolioItem('${item.id}')" title="حذف نهائي">
                                <i class="fa-solid fa-trash-can"></i>
                              </button>
                            </div>
                          `}
                        </div>
                      </div>
                    `).join('')}
                  </div>
                `}
              `;
            })()}
          </div>
        ` : state.ownerTab === 'offers' ? `
          <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 18px;">
            ${(() => {
              const allOffers = (state.offers || []).filter(o => o && o.status !== 'deleted');
              const schedCnt = allOffers.filter(o => (o.computedStatus || o.status) === 'scheduled').length;
              const activeCnt = allOffers.filter(o => (o.computedStatus || o.status) === 'active').length;
              const expCnt = allOffers.filter(o => (o.computedStatus || o.status) === 'expired').length;
              const cairoFmt = iso => iso ? new Date(iso).toLocaleString('ar-EG', { timeZone: 'Asia/Riyadh', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
              return `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
                  <div>
                    <h3 style="margin:0; font-size:16px; font-weight:900; color:#491023;">🏷️ مراقبة العروض والجدولة التلقائية</h3>
                    <div style="font-size:11px; color:var(--text-muted);">مزامنة فورية لحالات العروض (مجدول / نشط / منتهي) بتوقيت القاهرة لجميع المشاغل.</div>
                  </div>
                </div>
                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:8px; margin-bottom:12px;">
                  <div style="background:#E0F2FE; border-radius:12px; padding:10px; text-align:center;">
                    <div style="font-size:18px; font-weight:900; color:#0369A1;">${schedCnt}</div>
                    <div style="font-size:11px; font-weight:800; color:#0369A1;">🗓️ عروض مجدولة</div>
                  </div>
                  <div style="background:#DCFCE7; border-radius:12px; padding:10px; text-align:center;">
                    <div style="font-size:18px; font-weight:900; color:#15803D;">${activeCnt}</div>
                    <div style="font-size:11px; font-weight:800; color:#15803D;">✅ عروض نشطة</div>
                  </div>
                  <div style="background:#F1F5F9; border-radius:12px; padding:10px; text-align:center;">
                    <div style="font-size:18px; font-weight:900; color:#475569;">${expCnt}</div>
                    <div style="font-size:11px; font-weight:800; color:#475569;">⌛ عروض منتهية</div>
                  </div>
                </div>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${allOffers.length === 0 ? `<div style="text-align:center; padding:18px; color:var(--text-muted); font-size:12px;">لا توجد عروض مسجلة حالياً.</div>` : allOffers.map(o => {
                    const st = o.computedStatus || o.status || 'active';
                    const stBadge = st === 'cancelled_permanently' ? { t: '🚫 ملغي نهائياً', bg: '#FEE2E2', c: '#B91C1C' }
                      : st === 'paused' ? { t: '⏸️ موقوف مؤقتاً', bg: '#FEF3C7', c: '#B45309' }
                      : st === 'scheduled' ? { t: '🗓️ مجدول', bg: '#E0F2FE', c: '#0369A1' }
                      : st === 'expired' ? { t: '⌛ منتهي', bg: '#F1F5F9', c: '#475569' }
                      : { t: '✅ نشط', bg: '#DCFCE7', c: '#15803D' };
                    return `
                      <div style="background:#FFF8FA; border:1.5px solid #F1D2DB; border-radius:14px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                        <div>
                          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                            <strong style="font-size:12.5px; color:#2D0C1E;">${o.title}</strong>
                            <span style="font-size:10px; padding:2px 7px; border-radius:8px; font-weight:800; background:${stBadge.bg}; color:${stBadge.c};">${stBadge.t}</span>
                            <span style="font-size:10.5px; color:var(--text-muted); font-weight:800;">${o.salonName} (${o.city || ''})</span>
                          </div>
                          <div style="font-size:10.5px; color:#475569; margin-top:3px;">
                            البداية المجدولة: <strong>${cairoFmt(o.startAt)}</strong>
                            ${o.publishedAt ? ` • النشر الفعلي: <strong style="color:#15803D;">${cairoFmt(o.publishedAt)}</strong>` : ''}
                            ${o.expiresAt ? ` • الانتهاء: <strong>${cairoFmt(o.expiresAt)}</strong>` : ''}
                          </div>
                        </div>
                        <div style="font-size:12px; font-weight:900; color:var(--primary);">${o.price} ريال</div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `;
            })()}
          </div>
        ` : state.ownerTab === 'salons' ? `
          <div class="glow-card" style="margin: 0; padding: 14px; border-radius: 18px;">
            ${renderAdminSectionHeader({
              icon: 'fa-solid fa-store',
              title: `المشاغل والمنشآت المسجلة بالمنصة (${state.salons.length})`,
              subtitle: 'إدارة باقات المشاغل والدخول السريع للوحات التحكم (وضع التشغيل يُضبط من إعدادات التطبيق)',
              actionsHtml: `<button class="btn-glow" style="padding: 7px 14px; font-size: 11.5px; border-radius: 12px;" onclick="openOperatorRegisterModal()">+ تسجيل مشغل جديد</button>`
            })}
            <div style="overflow-x:auto;">
            <table>
              <thead><tr><th>المشغل</th><th>المدينة والحي</th><th>الباقة والاشتراك</th><th>رقم الهاتف</th><th>الحالة</th><th>الإدارة</th></tr></thead>
              <tbody>
                ${state.salons.map(s => {
                  const sUsage = getSalonUsageClient(s.id);
                  const expLabel = sUsage.endDate ? new Date(sUsage.endDate).toLocaleDateString('ar-SA') : 'مفتوحة';
                  return `
                  <tr>
                    <td>
                      <div style="display: flex; align-items: center; gap: 8px;">
                        <img src="${s.image}" style="width: 32px; height: 32px; border-radius: 8px; object-fit: cover;">
                        <div>
                          <strong>${s.name}</strong>
                          <span style="font-size: 10.5px; color: var(--primary);">${s.badge || ''}</span>
                        </div>
                      </div>
                    </td>
                    <td>${s.city} — ${s.district || 'حي الخزامى'}</td>
                    <td>
                      <span class="${sUsage.plan === 'pro' ? 'badge-plan-pro' : (sUsage.plan === 'vip' ? 'badge-plan-vip' : 'badge-plan-plus')}">${sUsage.planName}</span>
                      <div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">ينتهي: ${expLabel}</div>
                    </td>
                    <td dir="ltr" style="font-size: 11.5px; font-weight: 700;">${s.phone || '—'}</td>
                    <td>
                      <span style="background:${sUsage.isExpired ? '#FEE2E2' : '#DCFCE7'}; color:${sUsage.isExpired ? '#B91C1C' : '#15803D'}; padding:2px 8px; border-radius:8px; font-size:11px; font-weight:800;">
                        ${sUsage.isExpired ? '⚠️ منتهي' : '✔ نشط'}
                      </span>
                    </td>
                    <td>
                      <div style="display: flex; gap: 6px; align-items: center;">
                        <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 10.5px; border-radius: 8px;" onclick="openAdminChangeSalonPlanModal('${s.id}')">
                          <i class="fa-solid fa-sliders"></i> تغيير الباقة
                        </button>
                        <button type="button" class="btn-glow" style="padding: 4px 12px; font-size: 11px; border-radius: 8px;" onclick="openSalonDashboardFromAdmin('${s.id}')">
                          <i class="fa-solid fa-arrow-up-right-from-square"></i> دخول للوحة ➔
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
                }).join('')}
              </tbody>
            </table>
            </div>
          </div>
        ` : `
          <!-- Default Tab: Subscriptions & Upgrade Requests Review (Figma Screen 17) -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
            <div>
              <h3 style="margin:0; font-size:15.5px; font-weight:900; color:#491023;">💎 طلبات ترقية الباقات والتحويلات البنكية</h3>
              <div style="font-size:11px; color:var(--text-muted);">مراجعة إيصالات التحويل البنكي واعتماد أو رفض طلبات ترقية المشاغل.</div>
            </div>
            <button type="button" class="btn-glow-outline" style="padding:7px 12px; font-size:11.5px; border-radius:12px;" onclick="openAdminBankSettingsModal()">
              🏦 إعدادات الحساب البنكي للتحويل
            </button>
          </div>
          <!-- Filter Bar Matching Screen 17 -->
          <div style="background: white; border-radius: 16px; padding: 9px 12px; border: 1px solid #F1D2DB; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 8px;">
            <div style="flex: 1.2; position: relative;">
              <input type="text" class="form-control" value="${state.ownerSearch}" oninput="state.ownerSearch=this.value; renderOwnerDashboard();" placeholder="ابحث باسم المشغل أو الرقم..." style="padding-right: 32px; font-size: 11.5px; border-radius: 12px;">
              <i class="fa-solid fa-magnifying-glass" style="position: absolute; right: 10px; top: 10px; color: #936B7C; font-size: 12px;"></i>
            </div>
            <select class="form-control" style="width: auto; font-size: 11px; border-radius: 12px; font-weight: 800;" onchange="state.ownerFilterStatus=this.value; renderOwnerDashboard();">
              <option value="all" ${state.ownerFilterStatus==='all'?'selected':''}>جميع الحالات</option>
              <option value="pending" ${state.ownerFilterStatus==='pending'?'selected':''}>قيد المراجعة</option>
              <option value="active" ${state.ownerFilterStatus==='active'?'selected':''}>معتمد / مفعل</option>
              <option value="rejected" ${state.ownerFilterStatus==='rejected'?'selected':''}>مرفوض</option>
              <option value="cancelled" ${state.ownerFilterStatus==='cancelled'?'selected':''}>ملغي</option>
            </select>
            <select class="form-control" style="width: auto; font-size: 11px; border-radius: 12px; font-weight: 800;" onchange="state.ownerFilterPlan=this.value; renderOwnerDashboard();">
              <option value="all" ${state.ownerFilterPlan==='all'?'selected':''}>جميع الباقات</option>
              <option value="FREE" ${state.ownerFilterPlan==='FREE'?'selected':''}>مجانية</option>
              <option value="Plus" ${state.ownerFilterPlan==='Plus'?'selected':''}>Plus</option>
              <option value="VIP" ${state.ownerFilterPlan==='VIP'?'selected':''}>VIP</option>
              <option value="PRO" ${state.ownerFilterPlan==='PRO'?'selected':''}>PRO</option>
            </select>
            <select class="form-control" style="width: auto; font-size: 11px; border-radius: 12px; font-weight: 800;" onchange="state.ownerFilterAccountType=this.value; renderOwnerDashboard();">
              <option value="all" ${!state.ownerFilterAccountType || state.ownerFilterAccountType==='all'?'selected':''}>كل الحسابات</option>
              <option value="workshop" ${state.ownerFilterAccountType==='workshop'?'selected':''}>المشاغل (Workshops)</option>
            </select>
            <button class="btn-glow-outline" style="padding: 6px 10px; font-size: 11px; border-radius: 12px; white-space: nowrap;">
              <i class="fa-regular fa-calendar" style="color: var(--primary);"></i> آخر 30 يومًا ▾
            </button>
          </div>

          <div style="display: flex; gap: 14px; align-items: flex-start;">
            <!-- Subscriptions Table (Screen 17) -->
            <div style="flex: 1.4; background: white; border-radius: 18px; border: 1px solid #F1D2DB; overflow: hidden; box-shadow: 0 4px 16px rgba(120,40,75,0.06);">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>اسم المشغل</th>
                    <th>الباقة المطلوبة</th>
                    <th>المبلغ</th>
                    <th>تاريخ الطلب</th>
                    <th>حالة الطلب</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredSubs.map(sub => `
                    <tr onclick="state.selectedOwnerSub=${sub.id}; renderOwnerDashboard();" style="cursor: pointer; ${state.selectedOwnerSub===sub.id ? 'background: #FFF7F2; font-weight: 800;' : ''}">
                      <td style="color: var(--text-muted); font-size: 11px;">${sub.id}</td>
                      <td>
                        <div style="display: flex; align-items: center; gap: 8px;">
                          <img src="${sub.avatar}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1.5px solid #F5D0DD;">
                          <span style="font-size: 12.5px; font-weight: 800; color: #491023;">${sub.salonName}</span>
                        </div>
                      </td>
                      <td>
                        <span class="${sub.plan === 'PRO' ? 'badge-plan-pro' : (sub.plan === 'VIP' ? 'badge-plan-vip' : 'badge-plan-plus')}">
                          ${sub.plan} ${sub.plan === 'PRO' ? '👑' : (sub.plan === 'VIP' ? '💎' : '✦')}
                        </span>
                      </td>
                      <td style="font-weight: 900; color: #491023;">${sub.amount} ريال</td>
                      <td style="font-size: 10.5px; color: var(--text-muted);">${sub.date || '13 نوفمبر 2026 02:40 م'}</td>
                      <td>
                        ${(() => {
                          const st = sub.status || 'pending';
                          const badge = (st === 'active' || st === 'approved')
                            ? { t: '✔ تمت الموافقة', bg: '#DCFCE7', c: '#15803D' }
                            : st === 'rejected'
                            ? { t: '❌ مرفوض', bg: '#FEE2E2', c: '#B91C1C' }
                            : st === 'cancelled'
                            ? { t: '🚫 ملغي', bg: '#F1F5F9', c: '#475569' }
                            : { t: '⏳ قيد المراجعة', bg: '#FEF3C7', c: '#B45309' };
                          return `<span style="padding: 3px 8px; border-radius: 10px; font-size: 10.5px; font-weight: 800; background:${badge.bg}; color:${badge.c};">${badge.t}</span>`;
                        })()}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <!-- Table Footer & Pagination -->
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #FFF9FA; border-top: 1px solid #F4E6EC; font-size: 11px; color: var(--text-muted); font-weight: 700;">
                <div>عرض ${filteredSubs.length} من ${(state.ownerSubscriptions || []).length} طلبات</div>
                <div style="font-size: 10.5px; color: var(--text-muted);">تم التحديث من قاعدة البيانات الحية</div>
              </div>
            </div>

            <!-- Selected Transfer Review Panel (Screen 17 Left Column) -->
            ${selectedSub ? `
              <div style="width: 290px; background: white; border-radius: 18px; border: 1px solid #F1D2DB; overflow: hidden; flex-shrink: 0; box-shadow: 0 4px 16px rgba(120,40,75,0.08);">
                <div style="background: #72082B; color: white; padding: 10px 14px; font-size: 12.5px; font-weight: 900; display: flex; justify-content: space-between; align-items: center;">
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <i class="fa-regular fa-file-lines"></i>
                    <span>تفاصيل طلب الاشتراك</span>
                  </div>
                  <span style="font-size: 11px; opacity: 0.85;">#${selectedSub.id}</span>
                </div>
                <div style="padding: 14px;">
                  <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid #F5E5EC;">
                    <img src="${selectedSub.avatar}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid #F5D0DD;">
                    <div>
                      <strong style="font-size: 14px; color: #491023;">${selectedSub.salonName}</strong>
                      <div style="font-size: 11px; color: var(--text-muted); font-weight: 700;">رقم المنشأة: ${selectedSub.id}</div>
                    </div>
                  </div>

                  <div style="font-size: 11.5px; line-height: 2; margin-bottom: 12px;">
                    ${selectedSub.currentPlanLabel ? `
                      <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: var(--text-muted);">الباقة الحالية:</span>
                        <strong>${selectedSub.currentPlanLabel}</strong>
                      </div>
                    ` : ''}
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="color: var(--text-muted);">الباقة المطلوبة:</span>
                      <span class="${selectedSub.plan === 'PRO' ? 'badge-plan-pro' : (selectedSub.plan === 'VIP' ? 'badge-plan-vip' : 'badge-plan-plus')}">
                        ${selectedSub.plan}
                      </span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-muted);">المبلغ المطلوب:</span>
                      <strong style="color: #491023;">${selectedSub.amount} ريال</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                      <span style="color: var(--text-muted);">تاريخ الطلب:</span>
                      <span style="font-size: 10.5px;">${selectedSub.date || '—'}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-top: 4px; padding-top: 4px; border-top: 1px dashed #F1D2DB;">
                      <span style="color: var(--text-muted);">ملاحظة التحويل:</span>
                      <span style="color: var(--primary); font-weight: 800; font-size: 11px;">
                        <i class="fa-solid fa-bullhorn"></i> ${selectedSub.transferNote || '—'}
                      </span>
                    </div>
                    ${selectedSub.reviewedBy ? `
                      <div style="margin-top: 6px; padding: 6px 8px; background: #F8FAFC; border-radius: 8px; font-size: 10.5px; line-height: 1.6;">
                        <div>تمت المراجعة بواسطة: <strong>${selectedSub.reviewedBy}</strong></div>
                        ${selectedSub.reviewedAt ? `<div>تاريخ القرار: <strong>${new Date(selectedSub.reviewedAt).toLocaleString('ar-EG', { timeZone: 'Asia/Riyadh' })}</strong></div>` : ''}
                        ${selectedSub.rejectionReason ? `<div style="color:#B91C1C;">سبب الرفض: <strong>${selectedSub.rejectionReason}</strong></div>` : ''}
                      </div>
                    ` : ''}
                  </div>

                  <!-- Bank Transfer Receipt Card -->
                  <div style="background: #FFFDFE; border: 1.5px solid #F1D2DB; border-radius: 14px; padding: 10px; margin-bottom: 12px; position: relative;">
                    <div style="font-size: 11px; font-weight: 800; color: #491023; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between;">
                      <span><i class="fa-solid fa-receipt" style="color: var(--primary);"></i> صورة إيصال التحويل البنكي</span>
                      <span style="font-size: 10px; color: ${selectedSub.receiptUrl ? 'var(--success)' : '#94A3B8'}; font-weight: 900;">${selectedSub.receiptUrl ? 'مرفق حقيقي ✔' : 'سجل قديم'}</span>
                    </div>
                    ${(() => {
                      const imgSrc = selectedSub.receiptUrl ? `${selectedSub.receiptUrl}?role=admin` : 'assets/extracted/bank_receipt_snb.jpg';
                      return `
                        <div style="position: relative; border-radius: 10px; overflow: hidden; cursor: zoom-in;" onclick="event.stopPropagation(); openReceiptLightbox('${imgSrc}', 'إثبات التحويل البنكي — ${selectedSub.salonName}')">
                          <img src="${imgSrc}" alt="إثبات التحويل البنكي" style="width: 100%; height: 110px; object-fit: cover; display: block;">
                          <div style="position: absolute; bottom: 6px; left: 6px; background: rgba(30,15,25,0.75); color: white; width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 11px;">
                            <i class="fa-solid fa-magnifying-glass-plus"></i>
                          </div>
                        </div>
                      `;
                    })()}
                  </div>

                  ${(selectedSub.status === 'pending' || selectedSub.status === 'pending_review') ? `
                    <div style="display:flex; flex-direction:column; gap:8px;">
                      <button class="btn-glow" style="width: 100%; padding: 10px; font-size: 13px; border-radius: 14px;" onclick="activateSalonSubscription(${selectedSub.id})">
                        <i class="fa-solid fa-check"></i> اعتماد الطلب وتفعيل الباقة
                      </button>
                      <input type="text" id="admin_reject_reason_${selectedSub.id}" class="form-control" placeholder="اكتب سبب الرفض (مطلوب عند الرفض)..." style="border-radius: 10px; font-size: 11px;">
                      <button type="button" class="btn-glow-outline" style="width: 100%; padding: 8px; font-size: 12px; border-radius: 12px; border-color: #EF4444; color: #B91C1C;" onclick="rejectSalonSubscription(${selectedSub.id})">
                        ❌ رفض الطلب
                      </button>
                    </div>
                  ` : (selectedSub.status === 'approved' || selectedSub.status === 'active') ? `
                    <div style="background: #DCFCE7; color: #15803D; text-align: center; padding: 10px; border-radius: 14px; font-weight: 900; font-size: 12.5px; border: 1px solid #86EFAC;">
                      ✔ تمت الموافقة وتفعيل الباقة رسمياً
                    </div>
                  ` : selectedSub.status === 'rejected' ? `
                    <div style="background: #FEE2E2; color: #B91C1C; text-align: center; padding: 10px; border-radius: 14px; font-weight: 900; font-size: 12px; border: 1px solid #FECACA;">
                      ❌ طلب مرفوض (${selectedSub.rejectionReason || ''})
                    </div>
                  ` : `
                    <div style="background: #F1F5F9; color: #475569; text-align: center; padding: 10px; border-radius: 14px; font-weight: 900; font-size: 12px;">
                      🚫 طلب ملغي
                    </div>
                  `}
                </div>
              </div>
            ` : ''}
          </div>
        `}
      </div>
    </div>
  `;
}

async function activateSalonSubscription(id) {
  try {
    const res = await apiRequest(`/api/owner/subscriptions/${id}/approve`, 'POST', { actorRole: 'admin', reviewedBy: 'أستاذ عبدالله (مالك التطبيق)' });
    if (res.state) applyServerState(res.state);
    showToast(`تم اعتماد وتفعيل باقة "${res.sub.salonName}" بنجاح! 👑🌸`, 'success');
    playChimeSound('offers');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

async function rejectSalonSubscription(id) {
  const reason = (document.getElementById(`admin_reject_reason_${id}`)?.value || '').trim();
  if (!reason || reason.length < 3) {
    showToast('يرجى كتابة سبب الرفض أولاً', 'warning');
    return;
  }
  try {
    const res = await apiRequest(`/api/owner/subscriptions/${id}/reject`, 'POST', {
      actorRole: 'admin',
      reviewedBy: 'أستاذ عبدالله (مالك التطبيق)',
      rejectionReason: reason
    });
    if (res.state) applyServerState(res.state);
    showToast('تم رفض طلب الترقية وإشعار المشغل بالسبب ⚠️', 'info');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

function openAdminBankSettingsModal() {
  const existing = document.getElementById('modalAdminBankSettings');
  if (existing) existing.remove();
  const bs = state.platformBankSettings || {};
  const modal = document.createElement('div');
  modal.id = 'modalAdminBankSettings';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:440px;width:100%;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#491023;">🏦 إعدادات الحساب البنكي للتحويل</h3>
        <button type="button" onclick="document.getElementById('modalAdminBankSettings')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <input id="admin_bank_name" class="form-control" placeholder="اسم البنك (مثلاً: مصرف الراجحي)" value="${bs.bankName || ''}" style="border-radius:10px;font-size:12px;">
        <input id="admin_bank_holder" class="form-control" placeholder="اسم المستفيد / المنشأة" value="${bs.accountHolder || ''}" style="border-radius:10px;font-size:12px;">
        <input id="admin_bank_iban" class="form-control" placeholder="رقم الآيبان (IBAN)" value="${bs.iban || ''}" style="border-radius:10px;font-size:12px;direction:ltr;text-align:right;">
        <input id="admin_bank_acc" class="form-control" placeholder="رقم الحساب البنكي (اختياري)" value="${bs.accountNumber || ''}" style="border-radius:10px;font-size:12px;direction:ltr;text-align:right;">
        <input id="admin_bank_notes" class="form-control" placeholder="تعليمات التحويل للمشاغل (اختياري)" value="${bs.instructions || ''}" style="border-radius:10px;font-size:12px;">
        <button type="button" class="btn-glow" style="width:100%;padding:10px;border-radius:12px;margin-top:4px;" onclick="saveAdminBankSettings()">حفظ بيانات التحويل ✅</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function saveAdminBankSettings() {
  const payload = {
    actorRole: 'admin',
    bankName: document.getElementById('admin_bank_name')?.value?.trim() || '',
    accountHolder: document.getElementById('admin_bank_holder')?.value?.trim() || '',
    iban: document.getElementById('admin_bank_iban')?.value?.trim() || '',
    accountNumber: document.getElementById('admin_bank_acc')?.value?.trim() || '',
    instructions: document.getElementById('admin_bank_notes')?.value?.trim() || ''
  };
  try {
    const res = await apiRequest('/api/owner/bank-settings', 'POST', payload);
    if (res.state) applyServerState(res.state);
    document.getElementById('modalAdminBankSettings')?.remove();
    showToast('تم حفظ بيانات التحويل البنكي المعتمدة بنجاح 🏦', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function activateExpansionCity(cityName) {
  try {
    await apiRequest(`/api/owner/cities/${encodeURIComponent(cityName)}/activate`, 'POST', {});
    showToast(`تم تفعيل مدينة ${cityName} وإطلاق خدماتها بنجاح! 🎉🚀`, 'success');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) { showToast(err.message, 'danger'); }
}

// Global Aliases for Automation Test Suite
window.selectSalontoBook = (id) => typeof selectSalonToBook === 'function' ? selectSalonToBook(id) : null;
window.submitLiveTurnBooking = () => typeof submitBooking === 'function' ? submitBooking('live_turn') : null;
window.confirmPaymentInReception = async () => {
  state.pendingPaymentConfirmGiftId = 1043;
  if (typeof executeConfirmGiftPayment === 'function') {
    await executeConfirmGiftPayment();
  }
};

// ── Edit Salon Phone Modal (with Validation & Confirmation) ──────────────────
function openEditSalonPhoneModal(salonId) {
  const salon = (state.salons || []).find(s => s.id === salonId);
  if (!salon) return;
  const existing = document.getElementById('modalEditSalonPhone');
  if (existing) existing.remove();
  const html = `
    <div id="modalEditSalonPhone" class="modal-backdrop show" style="z-index: 99999; display: flex; align-items: center; justify-content: center;">
      <div class="modal-box" style="max-width: 390px; direction: rtl;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1D2DB; padding-bottom: 10px; margin-bottom: 12px;">
          <h3 style="margin: 0; font-size: 15px; font-weight: 900; color: #2D0C1E;">
            <i class="fa-solid fa-phone" style="color: var(--primary); margin-left: 6px;"></i> تغيير رقم هاتف المشغل
          </h3>
          <button type="button" onclick="document.getElementById('modalEditSalonPhone')?.remove()" style="background: none; border: none; font-size: 18px; color: #94A3B8; cursor: pointer;">&times;</button>
        </div>
        <div style="font-size: 12px; color: #63394D; margin-bottom: 8px;">الرقم الحالي: <strong dir="ltr">${salon.phone || '0551100221'}</strong></div>
        <label style="display: block; font-size: 12px; font-weight: 800; color: #2D0C1E; margin-bottom: 5px;">رقم الهاتف الجديد *</label>
        <input type="tel" id="edit_salon_phone_inp" value="${salon.phone || ''}" placeholder="05XXXXXXXX" maxlength="15"
          style="width: 100%; padding: 10px 12px; border: 1.5px solid #F1D2DB; border-radius: 12px; font-size: 14px; font-weight: 800; direction: ltr; text-align: left; box-sizing: border-box; margin-bottom: 12px;">
        <div id="edit_salon_phone_confirm_box" style="display: none; background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 10px; padding: 8px 10px; font-size: 11.5px; color: #9A3412; font-weight: 800; margin-bottom: 10px;">
          هل أنت متأكد من حفظ الرقم الجديد وتحديثه لدى جميع العملاء؟
        </div>
        <div style="display: flex; gap: 8px;">
          <button type="button" class="btn-glow-outline" style="flex: 1; padding: 9px;" onclick="document.getElementById('modalEditSalonPhone')?.remove()">إلغاء</button>
          <button type="button" id="btn_save_salon_phone" class="btn-glow" style="flex: 1.4; padding: 9px;" onclick="submitEditSalonPhone('${salon.id}')">حفظ الرقم الجديد</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
}

async function submitEditSalonPhone(salonId) {
  const inp = document.getElementById('edit_salon_phone_inp');
  const confirmBox = document.getElementById('edit_salon_phone_confirm_box');
  const btn = document.getElementById('btn_save_salon_phone');
  const phone = (inp?.value || '').replace(/\s+/g, '').trim();
  if (!/^(05\d{8}|\+?\d{9,15})$/.test(phone)) {
    showToast('يرجى إدخال رقم هاتف صحيح (مثل 05xxxxxxxx)', 'danger');
    return;
  }
  if (confirmBox && confirmBox.style.display === 'none') {
    confirmBox.style.display = 'block';
    if (btn) btn.textContent = 'تأكيد الحفظ النهائي ✔';
    return;
  }
  try {
    const res = await apiRequest('/api/reception/profile', 'POST', { salonId, phone });
    if (res.state) applyServerState(res.state);
    document.getElementById('modalEditSalonPhone')?.remove();
    showToast('تم تحديث رقم هاتف المشغل بنجاح وربطه بصفحة العملاء ✅', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// ── Edit Salon Location Modal (Google Maps + Coordinates + Confirmation) ─────
function openEditSalonLocationModal(salonId) {
  const salon = (state.salons || []).find(s => s.id === salonId);
  if (!salon) return;
  const existing = document.getElementById('modalEditSalonLocation');
  if (existing) existing.remove();
  const curLat = salon.lat || 24.1485;
  const curLng = salon.lng || 47.3090;
  const html = `
    <div id="modalEditSalonLocation" class="modal-backdrop show" style="z-index: 99999; display: flex; align-items: center; justify-content: center;">
      <div class="modal-box" style="max-width: 440px; direction: rtl;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1D2DB; padding-bottom: 10px; margin-bottom: 10px;">
          <h3 style="margin: 0; font-size: 15px; font-weight: 900; color: #2D0C1E;">
            <i class="fa-solid fa-map-location-dot" style="color: var(--primary); margin-left: 6px;"></i> تغيير موقع المشغل (Google Maps)
          </h3>
          <button type="button" onclick="document.getElementById('modalEditSalonLocation')?.remove()" style="background: none; border: none; font-size: 18px; color: #94A3B8; cursor: pointer;">&times;</button>
        </div>

        <label style="display: block; font-size: 11.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 4px;">رابط Google Maps (يتم استخراج الإحداثيات تلقائياً)</label>
        <input type="url" id="edit_salon_mapurl_inp" value="${salon.mapUrl || `https://maps.google.com/?q=${curLat},${curLng}`}" placeholder="https://maps.google.com/?q=24.1485,47.3090"
          oninput="extractCoordsFromGoogleMapUrl(this.value)"
          style="width: 100%; padding: 8px 10px; border: 1.5px solid #F1D2DB; border-radius: 10px; font-size: 12px; direction: ltr; text-align: left; box-sizing: border-box; margin-bottom: 8px;">

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
          <div>
            <label style="display: block; font-size: 11px; font-weight: 800; color: #2D0C1E; margin-bottom: 3px;">خط العرض (Latitude)</label>
            <input type="text" id="edit_salon_lat_inp" value="${curLat}" style="width: 100%; padding: 7px 10px; border: 1.5px solid #F1D2DB; border-radius: 10px; font-size: 12.5px; direction: ltr; box-sizing: border-box;">
          </div>
          <div>
            <label style="display: block; font-size: 11px; font-weight: 800; color: #2D0C1E; margin-bottom: 3px;">خط الطول (Longitude)</label>
            <input type="text" id="edit_salon_lng_inp" value="${curLng}" style="width: 100%; padding: 7px 10px; border: 1.5px solid #F1D2DB; border-radius: 10px; font-size: 12.5px; direction: ltr; box-sizing: border-box;">
          </div>
        </div>

        <label style="display: block; font-size: 11.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 4px;">الحي / العنوان المختصر</label>
        <input type="text" id="edit_salon_district_inp" value="${salon.district || ''}" placeholder="مثال: حي الخزامى"
          style="width: 100%; padding: 8px 10px; border: 1.5px solid #F1D2DB; border-radius: 10px; font-size: 12.5px; direction: rtl; box-sizing: border-box; margin-bottom: 8px;">

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <a id="edit_salon_map_preview_link" href="https://www.google.com/maps/search/?api=1&query=${curLat},${curLng}" target="_blank" rel="noopener" style="font-size: 11.5px; font-weight: 800; color: #166534;">
            <i class="fa-solid fa-up-right-from-square"></i> معاينة الموقع على Google Maps
          </a>
        </div>

        <div id="edit_salon_loc_confirm_box" style="display: none; background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 10px; padding: 8px 10px; font-size: 11.5px; color: #9A3412; font-weight: 800; margin-bottom: 10px;">
          هل أنت متأكد من حفظ الموقع الجديد وتحديثه في صفحة العملاء؟
        </div>

        <div style="display: flex; gap: 8px;">
          <button type="button" class="btn-glow-outline" style="flex: 1; padding: 9px;" onclick="document.getElementById('modalEditSalonLocation')?.remove()">إلغاء</button>
          <button type="button" id="btn_save_salon_loc" class="btn-glow" style="flex: 1.4; padding: 9px;" onclick="submitEditSalonLocation('${salon.id}')">حفظ الموقع الجديد</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
}

function extractCoordsFromGoogleMapUrl(url) {
  if (!url) return;
  const m = url.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (m) {
    const latInp = document.getElementById('edit_salon_lat_inp');
    const lngInp = document.getElementById('edit_salon_lng_inp');
    const link = document.getElementById('edit_salon_map_preview_link');
    if (latInp) latInp.value = m[1];
    if (lngInp) lngInp.value = m[2];
    if (link) link.href = `https://www.google.com/maps/search/?api=1&query=${m[1]},${m[2]}`;
  }
}

async function saveWorkshopDepositPolicy(salonId, type) {
  const dp = state._draftDepositPolicy || {};
  const amount = type === 'fixed' ? Number(document.getElementById('deposit_fixed_amt_inp')?.value ?? dp.amount ?? 0) : 0;
  const percentage = type === 'percentage' ? Number(document.getElementById('deposit_pct_inp')?.value ?? dp.percentage ?? 20) : (type === 'full' ? 100 : 0);
  if (type === 'fixed' && (isNaN(amount) || amount < 0)) {
    showToast('يرجى إدخال مبلغ مقدم صحيح (0 أو أكثر)', 'danger');
    return;
  }
  if (type === 'percentage' && (isNaN(percentage) || percentage <= 0 || percentage > 100)) {
    showToast('يرجى إدخال نسبة مئوية صحيحة بين 1% و 100%', 'danger');
    return;
  }
  const paymentSettings = type === 'none' ? { requireDeposit: false } : {
    requireDeposit: true,
    paymentMethod: document.getElementById('ws_pay_method_inp')?.value || dp.paymentMethod || 'bank_transfer',
    accountHolder: (document.getElementById('ws_pay_holder_inp')?.value ?? dp.accountHolder ?? '').trim(),
    bankName: (document.getElementById('ws_pay_bank_inp')?.value ?? dp.bankName ?? '').trim(),
    iban: (document.getElementById('ws_pay_iban_inp')?.value ?? dp.iban ?? '').trim(),
    accountNumber: (document.getElementById('ws_pay_acc_inp')?.value ?? dp.accountNumber ?? '').trim(),
    otherMethodDetails: (document.getElementById('ws_pay_other_inp')?.value ?? dp.otherMethodDetails ?? '').trim(),
    instructions: (document.getElementById('ws_pay_notes_inp')?.value ?? dp.instructions ?? '').trim()
  };
  try {
    const res = await apiRequest('/api/reception/settings', 'POST', {
      salonId,
      depositPolicy: { type, amount, percentage },
      paymentSettings
    });
    if (res.state) applyServerState(res.state);
    state._draftDepositPolicy = null;
    showToast('تم حفظ سياسة المقدم وبيانات استقبال الدفع بنجاح ✅', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function confirmBookingPaymentInReception(bookingId, received, paidAmount, manualCashOverride = false) {
  if (received && !confirm(`هل تؤكد استلام مبلغ ${paidAmount} ريال واعتماد الحجز؟`)) return;
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    const res = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/payment-confirm`, 'POST', {
      salonId,
      received,
      action: received ? 'approve' : 'reject',
      paidAmount,
      manualCashOverride,
      reviewedBy: 'موظف الاستقبال'
    });
    if (res.state) applyServerState(res.state);
    showToast(`تم تأكيد استلام الدفع (${paidAmount} ريال) واعتماد الحجز بنجاح ✅`, 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function rejectBookingPaymentInReception(bookingId) {
  const reason = (document.getElementById(`rec_pay_reject_reason_${bookingId}`)?.value || '').trim();
  if (reason.length < 3) {
    showToast('يرجى كتابة سبب رفض إثبات الدفع أولاً (3 أحرف على الأقل)', 'warning');
    return;
  }
  try {
    const salonId = state.activeOperatorSalonId || 'taj_al_aroos';
    const res = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/payment-confirm`, 'POST', {
      salonId,
      received: false,
      action: 'reject',
      rejectionReason: reason,
      reviewedBy: 'موظف الاستقبال'
    });
    if (res.state) applyServerState(res.state);
    showToast('تم رفض إثبات الدفع وإشعار العميلة بالسبب ⚠️', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function submitEditSalonLocation(salonId) {
  const lat = parseFloat(document.getElementById('edit_salon_lat_inp')?.value || '');
  const lng = parseFloat(document.getElementById('edit_salon_lng_inp')?.value || '');
  const mapUrl = (document.getElementById('edit_salon_mapurl_inp')?.value || '').trim();
  const district = (document.getElementById('edit_salon_district_inp')?.value || '').trim();
  const confirmBox = document.getElementById('edit_salon_loc_confirm_box');
  const btn = document.getElementById('btn_save_salon_loc');

  if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    showToast('يرجى إدخال إحداثيات موقع صحيحة (Latitude / Longitude)', 'danger');
    return;
  }
  if (confirmBox && confirmBox.style.display === 'none') {
    confirmBox.style.display = 'block';
    if (btn) btn.textContent = 'تأكيد حفظ الموقع ✔';
    return;
  }
  try {
    const res = await apiRequest('/api/reception/profile', 'POST', { salonId, lat, lng, mapUrl, district });
    if (res.state) applyServerState(res.state);
    document.getElementById('modalEditSalonLocation')?.remove();
    showToast('تم تحديث موقع المشغل على Google Maps بنجاح 📍✅', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function getSalonUsageClient(salonId) {
  const fromSrv = (state.salonSubscriptionsUsage || {})[salonId];
  if (fromSrv) return fromSrv;
  const salon = (state.salons || []).find(s => s.id === salonId);
  const plan = (salon?.plan || 'free').toLowerCase();
  const pkgs = state.packages || [];
  const pkg = pkgs.find(p => p.key === plan);
  const isLoadingUsage = !pkgs.length || !state.salonSubscriptionsUsage;
  return {
    salonId,
    isLoadingUsage,
    hasSyncError: !!state._syncError,
    plan,
    planName: pkg ? pkg.name : 'جاري التحميل...',
    price: pkg ? pkg.price : null,
    color: pkg ? pkg.color : '#64748B',
    features: pkg ? (pkg.features || []) : [],
    isExpired: salon?.subscription?.status && salon.subscription.status !== 'active',
    startDate: salon?.subscription?.startDate || null,
    endDate: salon?.subscription?.endDate || null,
    bookingsUsed: 0,
    bookingsLimit: pkg ? pkg.maxMonthlyBookings : null,
    offersUsed: (state.offers || []).filter(o => o.salonId === salonId && o.status !== 'deleted').length,
    offersLimit: pkg ? pkg.maxOffers : null,
    portfolioImagesUsed: (state.portfolio || []).filter(p => p.salonId === salonId && p.type === 'image' && p.status !== 'rejected').length,
    portfolioImagesLimit: pkg ? pkg.maxPortfolioImages : null,
    servicesUsed: (state.services || []).filter(s => s.salonId === salonId && s.status !== 'deleted' && s.available !== false).length,
    servicesLimit: pkg && pkg.maxServices !== undefined ? pkg.maxServices : null,
    servicesRemaining: (pkg && pkg.maxServices !== undefined && pkg.maxServices !== null) ? Math.max(0, pkg.maxServices - (state.services || []).filter(s => s.salonId === salonId && s.status !== 'deleted' && s.available !== false).length) : null,
    employeesUsed: (state.employees || []).filter(e => e.salonId === salonId && e.status !== 'deleted' && e.available !== false).length,
    employeesLimit: pkg && pkg.maxEmployees !== undefined ? pkg.maxEmployees : null,
    employeesRemaining: (pkg && pkg.maxEmployees !== undefined && pkg.maxEmployees !== null) ? Math.max(0, pkg.maxEmployees - (state.employees || []).filter(e => e.salonId === salonId && e.status !== 'deleted' && e.available !== false).length) : null,
    pendingUpgrade: null
  };
}

function openPortfolioLimitUpgradeDialog(salonId, limitData = null) {
  const existing = document.getElementById('modalPortfolioLimitUpgrade');
  if (existing) existing.remove();

  const usage = getSalonUsageClient(salonId);
  const used = limitData && limitData.used !== undefined ? Number(limitData.used) : Number(usage.portfolioImagesUsed || 0);
  const limit = limitData && limitData.limit !== undefined ? Number(limitData.limit) : Number(usage.portfolioImagesLimit || 0);
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 100;

  const allPkgs = (state.packages || [])
    .filter(p => p && p.isActive !== false)
    .slice()
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99) || Number(a.price) - Number(b.price));
  const curPkg = allPkgs.find(p => p.key === usage.plan) || { sortOrder: 0, price: 0 };
  const higherPlans = (limitData && Array.isArray(limitData.higherPlans) && limitData.higherPlans.length)
    ? limitData.higherPlans
    : allPkgs.filter(p => (p.sortOrder || 0) > (curPkg.sortOrder || 0) || Number(p.price) > Number(curPkg.price || 0));
  const suggested = higherPlans.find(p => p.maxPortfolioImages === null || Number(p.maxPortfolioImages || 0) > used) || higherPlans[0] || null;

  const modal = document.createElement('div');
  modal.id = 'modalPortfolioLimitUpgrade';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:#FFF9FB;border-radius:24px;max-width:460px;width:100%;overflow:hidden;border:2px solid #F6DDE4;box-shadow:0 20px 50px rgba(45,12,30,0.32);">
      <div style="background:linear-gradient(135deg,#3A1C35 0%,#5D253B 100%);color:white;padding:18px 20px;position:relative;">
        <button type="button" onclick="document.getElementById('modalPortfolioLimitUpgrade')?.remove()" style="position:absolute;top:14px;left:14px;border:none;background:rgba(255,255,255,0.18);color:white;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
        <div style="font-size:11px;font-weight:800;color:#FFE082;margin-bottom:4px;">معرض الأعمال • باقة ${usage.planName}</div>
        <h3 style="margin:0;font-size:17.5px;font-weight:900;">معرض أعمالك يستحق مساحة أكبر! ✨</h3>
      </div>
      <div style="padding:18px;">
        <p style="margin:0 0 12px;font-size:12.5px;color:#4B1E2D;line-height:1.65;font-weight:700;">
          لقد وصلت إلى الحد الأقصى لعدد الصور المسموح به في باقتك الحالية.<br>
          رقِّ باقتك وأضف المزيد من أعمالك لتعرض إبداعك أمام عملائك.
        </p>

        <div style="background:white;border:1.5px solid #F3CBD9;border-radius:14px;padding:12px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900;color:#491023;margin-bottom:6px;">
            <span>الصور المستخدمة:</span>
            <span style="color:#B91C1C;">${used} / ${limit}</span>
          </div>
          <div style="width:100%;height:9px;background:#F1E4E8;border-radius:999px;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:linear-gradient(135deg,#FFAC13,#FF4900);border-radius:999px;transition:width 0.3s ease;"></div>
          </div>
        </div>

        ${suggested ? `
          <div style="background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:12px;padding:10px 12px;margin-bottom:14px;font-size:11.5px;color:#78350F;">
            ⭐ الباقة المقترحة لك: <strong>${suggested.name}</strong> (${suggested.price} ريال/شهر) — تتيح لك حتى <strong>${suggested.maxPortfolioImages ?? 'غير محدود'} صورة</strong> في معرض الأعمال!
          </div>
        ` : ''}

        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn-glow-outline" style="padding:9px 16px;font-size:12px;border-radius:12px;" onclick="document.getElementById('modalPortfolioLimitUpgrade')?.remove()">
            لاحقًا
          </button>
          <button type="button" class="btn-glow" style="flex:1;padding:9px 16px;font-size:12.5px;border-radius:12px;" onclick="document.getElementById('modalPortfolioLimitUpgrade')?.remove(); state.receptionTab='settings'; renderReceptionDashboard(); ${suggested ? `openWorkshopUpgradeModal('${salonId}', '${suggested.key}');` : `openWorkshopUpgradeModal('${salonId}');`}">
            ترقية الباقة الآن 🚀
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function openPlanLimitUpgradeDialog({ salonId, resourceType = 'services', limitData = null } = {}) {
  const existing = document.getElementById('modalPlanLimitUpgrade');
  if (existing) existing.remove();

  const usage = getSalonUsageClient(salonId);
  const allPkgs = (state.packages || [])
    .filter(p => p && p.isActive !== false)
    .slice()
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99) || Number(a.price) - Number(b.price));

  const curPkg = allPkgs.find(p => p.key === usage.plan) || { key: usage.plan, name: usage.planName, price: usage.price || 0, sortOrder: 0, maxServices: usage.servicesLimit, maxEmployees: usage.employeesLimit, maxOffers: usage.offersLimit, maxPortfolioImages: usage.portfolioImagesLimit };

  const resMeta = {
    services: { label: 'خدمات', single: 'خدمة', used: usage.servicesUsed || 0, limit: usage.servicesLimit },
    employees: { label: 'موظفات', single: 'موظفة', used: usage.employeesUsed || 0, limit: usage.employeesLimit },
    offers: { label: 'عروض', single: 'عرض', used: usage.offersUsed || 0, limit: usage.offersLimit },
    portfolio: { label: 'صور أعمال', single: 'صورة', used: usage.portfolioImagesUsed || 0, limit: usage.portfolioImagesLimit },
    bookings: { label: 'حجوزات شهرية', single: 'حجز', used: usage.bookingsUsed || 0, limit: usage.bookingsLimit }
  }[resourceType] || { label: 'عناصر', single: 'عنصر', used: 0, limit: 0 };

  const usedVal = limitData && limitData.used !== undefined ? limitData.used : resMeta.used;
  const limitVal = limitData && limitData.limit !== undefined ? limitData.limit : resMeta.limit;

  // Strictly higher packages only (sorted closest -> highest)
  const higherPlans = (limitData && Array.isArray(limitData.higherPlans) && limitData.higherPlans.length)
    ? limitData.higherPlans
    : allPkgs.filter(p => (p.sortOrder || 0) > (curPkg.sortOrder || 0) || Number(p.price) > Number(curPkg.price || 0))
        .map(p => {
          let tLim = null;
          if (resourceType === 'services') tLim = p.maxServices ?? null;
          else if (resourceType === 'employees') tLim = p.maxEmployees ?? null;
          else if (resourceType === 'offers') tLim = p.maxOffers ?? 0;
          else if (resourceType === 'portfolio') tLim = p.maxPortfolioImages ?? 0;
          else if (resourceType === 'bookings') tLim = p.maxMonthlyBookings ?? null;
          return { ...p, canAccommodate: tLim === null || Number(tLim) > Number(usedVal) };
        });

  const recommended = higherPlans.find(p => p.canAccommodate) || higherPlans[0] || null;
  const fmtLim = v => (v === null || v === undefined) ? 'غير محدود' : v;
  const diffLabel = (nextVal, curVal, unit) => {
    if (nextVal === null || nextVal === undefined) return 'ترقية إلى غير محدود ✨';
    if (curVal === null || curVal === undefined) return `${nextVal} ${unit}`;
    const d = Number(nextVal) - Number(curVal);
    return d > 0 ? `+${d} ${unit} إضافية` : `${nextVal} ${unit}`;
  };

  const modal = document.createElement('div');
  modal.id = 'modalPlanLimitUpgrade';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.65);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:#FFF9FB;border-radius:24px;max-width:560px;width:100%;max-height:90vh;overflow-y:auto;border:2px solid #F6DDE4;box-shadow:0 20px 50px rgba(45,12,30,0.32);">
      <div style="background:linear-gradient(135deg,#3A1C35 0%,#5D253B 100%);color:white;padding:18px 20px;border-radius:22px 22px 0 0;position:relative;">
        <button type="button" onclick="document.getElementById('modalPlanLimitUpgrade')?.remove()" style="position:absolute;top:14px;left:14px;border:none;background:rgba(255,255,255,0.18);color:white;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
        <div style="font-size:11px;font-weight:800;color:#FFE082;margin-bottom:4px;">حد الباقة الحالية: ${curPkg.name} (${usedVal} / ${fmtLim(limitVal)})</div>
        <h3 style="margin:0;font-size:18px;font-weight:900;">وصلت للحد الأقصى! 🚀</h3>
        <p style="margin:6px 0 0;font-size:12px;color:rgba(255,240,246,0.9);line-height:1.6;">
          باقة <strong>${curPkg.name}</strong> الحالية تسمح لك بـ <strong>${fmtLim(limitVal)} ${resMeta.label}</strong>، وقد استخدمت الحد بالكامل (${usedVal} / ${fmtLim(limitVal)}).
          رقّ إلى الباقة الأعلى لإضافة المزيد من ${resMeta.label} والاستفادة من مميزات إضافية.
        </p>
      </div>

      <div style="padding:16px 18px;display:flex;flex-direction:column;gap:10px;">
        ${higherPlans.length === 0 ? `
          <div style="text-align:center;padding:18px;background:white;border:1.5px dashed #F1D2DB;border-radius:16px;font-size:12.5px;color:#491023;font-weight:800;">
            أنت بالفعل على أعلى باقة متاحة حالياً (${curPkg.name}). تواصل مع الإدارة لزيادة الحد المخصص.
          </div>
        ` : higherPlans.map(p => {
          const isRec = recommended && recommended.key === p.key;
          const srvDiff = diffLabel(p.maxServices, curPkg.maxServices, 'خدمات');
          const empDiff = diffLabel(p.maxEmployees, curPkg.maxEmployees, 'موظفات');
          const feats = (Array.isArray(p.features) ? p.features : []).slice(0, 4);
          return `
            <div style="background:white;border:${isRec ? '2px solid #FF4900' : '1.5px solid #F1D2DB'};border-radius:18px;padding:14px;box-shadow:${isRec ? '0 8px 22px rgba(255,73,0,0.12)' : '0 3px 10px rgba(0,0,0,0.04)'};position:relative;">
              ${isRec ? `<span style="position:absolute;top:-10px;left:14px;background:linear-gradient(135deg,#FFAC13,#FF4900);color:white;font-size:10px;font-weight:900;padding:3px 10px;border-radius:999px;">⭐ الأنسب لك الآن</span>` : ''}
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <strong style="font-size:15px;color:#491023;">${p.name}</strong>
                  <div style="font-size:12px;font-weight:900;color:var(--primary);margin-top:2px;">${p.price} ${p.currency || 'ريال'} / شهر</div>
                </div>
                <button type="button" class="btn-glow" style="padding:8px 14px;font-size:12px;border-radius:12px;" onclick="document.getElementById('modalPlanLimitUpgrade')?.remove(); openWorkshopUpgradeModal('${salonId}', '${p.key}')">
                  ترقية الآن 🚀
                </button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px;font-size:11px;">
                <div style="background:#FFF8FA;border-radius:10px;padding:6px 8px;">
                  <div style="color:var(--text-muted);">الخدمات المسموحة:</div>
                  <strong>${fmtLim(p.maxServices)}</strong> <span style="color:#15803D;font-weight:800;">(${srvDiff})</span>
                </div>
                <div style="background:#FFF8FA;border-radius:10px;padding:6px 8px;">
                  <div style="color:var(--text-muted);">الموظفات المسموح بهن:</div>
                  <strong>${fmtLim(p.maxEmployees)}</strong> <span style="color:#15803D;font-weight:800;">(${empDiff})</span>
                </div>
                <div style="background:#FFF8FA;border-radius:10px;padding:6px 8px;">
                  <div style="color:var(--text-muted);">العروض التسويقية:</div>
                  <strong>${p.maxOffers ?? 0} عروض</strong>
                </div>
                <div style="background:#FFF8FA;border-radius:10px;padding:6px 8px;">
                  <div style="color:var(--text-muted);">صور المعرض:</div>
                  <strong>${p.maxPortfolioImages ?? 0} صورة</strong>
                </div>
              </div>
              ${feats.length ? `
                <div style="margin-top:8px;font-size:10.5px;color:#63394D;display:flex;flex-wrap:wrap;gap:5px;">
                  ${feats.map(f => `<span style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:2px 7px;">✓ ${f}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}

        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px;flex-wrap:wrap;">
          <button type="button" class="btn-glow-outline" style="padding:8px 14px;font-size:11.5px;border-radius:12px;" onclick="document.getElementById('modalPlanLimitUpgrade')?.remove(); state.receptionTab='settings'; renderReceptionDashboard();">
            عرض الباقات
          </button>
          ${recommended ? `
            <button type="button" class="btn-glow" style="padding:8px 16px;font-size:11.5px;border-radius:12px;" onclick="document.getElementById('modalPlanLimitUpgrade')?.remove(); openWorkshopUpgradeModal('${salonId}', '${recommended.key}')">
              ترقية الباقة (${recommended.name})
            </button>
          ` : ''}
          <button type="button" class="btn-glow-outline" style="padding:8px 12px;font-size:11.5px;border-radius:12px;" onclick="document.getElementById('modalPlanLimitUpgrade')?.remove()">
            إغلاق
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

let _upgradeReceiptDraft = null;

function renderWorkshopSubscriptionHub(currentSalon) {
  if (!currentSalon) return '';
  const salonId = currentSalon.id;
  const sUsage = getSalonUsageClient(salonId);

  if (sUsage.hasSyncError) {
    return `
      <div class="sayh-plans-hub">
        <div style="background:#FEF2F2;border:1.5px solid #FECACA;border-radius:18px;padding:24px;text-align:center;">
          <div style="font-size:32px;margin-bottom:6px;">⚠️</div>
          <strong style="font-size:14px;color:#991B1B;">تعذر تحميل بيانات الباقات والاشتراك</strong>
          <div style="font-size:12px;color:#7F1D1D;margin:6px 0 12px;">يرجى التحقق من الاتصال بالخادم وإعادة المحاولة.</div>
          <button type="button" class="btn-glow" style="padding:8px 18px;font-size:12px;" onclick="syncInitialState()">إعادة المحاولة ↻</button>
        </div>
      </div>
    `;
  }

  if (sUsage.isLoadingUsage) {
    return `
      <div class="sayh-plans-hub">
        <div style="background:white;border:1.5px solid #F3CBD9;border-radius:18px;padding:26px;text-align:center;color:var(--text-muted);font-weight:800;">
          ⏳ جاري تحميل بيانات الباقة الحالية وحدود الاستخدام من الخادم...
        </div>
      </div>
    `;
  }

  const allPkgs = (state.packages || [])
    .filter(p => p && p.isActive !== false)
    .slice()
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99) || Number(a.price) - Number(b.price));

  if (!allPkgs.length) {
    return `
      <div class="sayh-plans-hub">
        <div style="background:white;border:1.5px dashed #F3CBD9;border-radius:18px;padding:24px;text-align:center;">
          <div style="font-size:28px;margin-bottom:6px;">💎</div>
          <strong style="font-size:14px;color:#491023;">لا توجد باقات متاحة حالياً</strong>
        </div>
      </div>
    `;
  }

  const curPkg = allPkgs.find(p => p.key === sUsage.plan) || allPkgs[0];
  const higherPkgs = allPkgs.filter(p => (p.sortOrder || 0) > (curPkg.sortOrder || 0) || Number(p.price) > Number(curPkg.price || 0));
  const recommendedPkg = higherPkgs[0] || null;

  const fmtDate = iso => iso ? new Date(iso).toLocaleDateString('ar-EG', { timeZone: 'Asia/Riyadh', year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  const calcRemaining = () => {
    if (!sUsage.endDate) return sUsage.plan === 'free' ? 'مفتوحة' : 'غير محددة';
    const diff = new Date(sUsage.endDate).getTime() - Date.now();
    if (diff <= 0) return 'منتهي';
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    if (days >= 1) return `متبقي ${days} يوم${hrs > 0 ? ` و${hrs} ساعة` : ''}`;
    return `متبقي ${Math.max(1, hrs)} ساعة`;
  };

  const usageItems = [
    { key: 'services', label: 'الخدمات', icon: 'fa-solid fa-scissors', used: sUsage.servicesUsed || 0, limit: sUsage.servicesLimit, rem: sUsage.servicesRemaining },
    { key: 'employees', label: 'الموظفات', icon: 'fa-solid fa-users', used: sUsage.employeesUsed || 0, limit: sUsage.employeesLimit, rem: sUsage.employeesRemaining },
    { key: 'offers', label: 'العروض التسويقية', icon: 'fa-solid fa-tags', used: sUsage.offersUsed || 0, limit: sUsage.offersLimit, rem: sUsage.offersRemaining },
    { key: 'portfolio', label: 'معرض الأعمال', icon: 'fa-regular fa-images', used: sUsage.portfolioImagesUsed || 0, limit: sUsage.portfolioImagesLimit, rem: sUsage.portfolioImagesRemaining },
    { key: 'bookings', label: 'الحجوزات الشهرية', icon: 'fa-regular fa-calendar-check', used: sUsage.bookingsUsed || 0, limit: sUsage.bookingsLimit, rem: sUsage.bookingsRemaining }
  ];

  const myUpgrades = (state.ownerSubscriptions || []).filter(u => u.salonId === salonId && (u.requestType === 'upgrade' || u.requestType === 'renew'));
  const durLabel = curPkg.durationDays ? (curPkg.durationDays === 30 ? 'شهرياً' : `${curPkg.durationDays} يوم`) : 'مفتوحة';
  const fmtLim = v => (v === null || v === undefined) ? 'غير محدود' : v;

  return `
    <div class="sayh-plans-hub" id="workshopSubscriptionHub">
      <!-- 1. Current Plan Hero Card -->
      <section class="sayh-sub-hero">
        <div class="sayh-sub-hero-top">
          <div>
            <div class="sayh-sub-badges" style="margin-bottom:6px;">
              <span class="sayh-pill-current">باقتك الحالية</span>
              <span class="sayh-pill-status ${sUsage.isExpired ? 'is-expired' : 'is-active'}">
                ${sUsage.isExpired ? '⚠️ منتهي / غير فعّال' : '✔ نشط'}
              </span>
              ${sUsage.pendingUpgrade ? `<span style="background:rgba(245,158,11,0.28);color:#FDE68A;border:1px solid rgba(253,230,138,0.45);font-size:10px;font-weight:900;padding:3px 9px;border-radius:999px;">⏳ طلب (${sUsage.pendingUpgrade.planLabel}) قيد المراجعة</span>` : ''}
            </div>
            <h3 style="margin:0;font-size:20px;font-weight:900;color:#FFFFFF;">باقة ${sUsage.planName}</h3>
            <div style="font-size:11.5px;color:rgba(255,232,241,0.86);margin-top:3px;">${curPkg.description || curPkg.slogan || ''}</div>
          </div>
          <div style="text-align:left;">
            <div style="font-size:19px;font-weight:900;color:#FFE082;">${Number(sUsage.price) === 0 ? 'مجاناً' : `${sUsage.price} ${sUsage.currency || 'ريال'} / ${durLabel}`}</div>
            <div style="display:flex;gap:6px;margin-top:8px;justify-content:flex-end;flex-wrap:wrap;">
              ${sUsage.plan !== 'free' ? `
                <button type="button" class="btn-glow-outline" style="padding:6px 12px;font-size:11px;border-radius:10px;background:rgba(255,255,255,0.12);color:#FFFFFF;border-color:rgba(255,255,255,0.35);" onclick="openWorkshopUpgradeModal('${salonId}', '${sUsage.plan}', 'renew')">
                  تجديد الاشتراك 🔄
                </button>
              ` : ''}
              ${recommendedPkg ? `
                <button type="button" class="btn-glow" style="padding:6px 14px;font-size:11.5px;border-radius:10px;" onclick="openWorkshopUpgradeModal('${salonId}', '${recommendedPkg.key}', 'upgrade')">
                  ترقية الباقة 🚀
                </button>
              ` : ''}
            </div>
          </div>
        </div>

        <div class="sayh-sub-dates-grid">
          <div class="sayh-sub-date-box">
            <div class="sayh-sub-date-label">تاريخ بداية الاشتراك</div>
            <div class="sayh-sub-date-val">${fmtDate(sUsage.startDate)}</div>
          </div>
          <div class="sayh-sub-date-box">
            <div class="sayh-sub-date-label">تاريخ انتهاء الاشتراك</div>
            <div class="sayh-sub-date-val">${sUsage.endDate ? fmtDate(sUsage.endDate) : 'مفتوحة'}</div>
          </div>
          <div class="sayh-sub-date-box">
            <div class="sayh-sub-date-label">الوقت المتبقي</div>
            <div class="sayh-sub-date-val" style="color:${sUsage.isExpired ? '#FCA5A5' : '#FFE082'};">${calcRemaining()}</div>
          </div>
        </div>

        ${(sUsage.unlockedFeatures || []).length ? `
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            ${(sUsage.unlockedFeatures || []).slice(0, 8).map(f => `<span style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.18);color:#FFF8FA;font-size:10px;font-weight:700;padding:3px 8px;border-radius:999px;">✓ ${f.label}</span>`).join('')}
          </div>
        ` : ''}
      </section>

      <!-- 2. Usage Progress Bars -->
      <section>
        <div style="font-size:13.5px;font-weight:900;color:#491023;margin-bottom:8px;">📊 استهلاك حدود الباقة الحالية</div>
        <div class="sayh-usage-grid">
          ${usageItems.map(item => {
            const isUnlim = item.limit === null || item.limit === undefined;
            const limNum = Number(item.limit || 0);
            const pct = isUnlim ? 28 : (limNum > 0 ? Math.min(100, Math.round((item.used / limNum) * 100)) : 100);
            const barColor = isUnlim ? '#16A34A' : (pct >= 100 ? '#DC2626' : (pct >= 75 ? '#D97706' : '#16A34A'));
            return `
              <div class="sayh-usage-card">
                <div class="sayh-usage-head">
                  <span><i class="${item.icon}" style="color:var(--primary);margin-left:4px;"></i> ${item.label}</span>
                  <span style="color:${barColor};font-weight:900;">${isUnlim ? `${item.used} / غير محدود` : `${item.used} / ${limNum}`}</span>
                </div>
                <div class="sayh-usage-bar-bg">
                  <div class="sayh-usage-bar-fill" style="width:${pct}%;background:${barColor};"></div>
                </div>
                <div class="sayh-usage-sub">
                  ${isUnlim ? 'صلاحية غير محدودة ✨' : (item.rem === 0 ? 'وصلت للحد الأقصى' : `المتبقي: ${item.rem}`)}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- 3. Available Plans Grid -->
      <section>
        <div style="font-size:13.5px;font-weight:900;color:#491023;margin-bottom:8px;">💎 الباقات المتاحة والترقية</div>
        <div class="sayh-plans-grid">
          ${allPkgs.map(p => {
            const isCurrent = p.key === curPkg.key;
            const isHigher = (p.sortOrder || 0) > (curPkg.sortOrder || 0) || Number(p.price) > Number(curPkg.price || 0);
            const isRec = recommendedPkg && recommendedPkg.key === p.key;
            const priceDiff = Number(p.price) - Number(curPkg.price || 0);
            const pDur = p.durationDays ? (p.durationDays === 30 ? 'شهر' : `${p.durationDays} يوم`) : 'مفتوحة';
            return `
              <div class="sayh-plan-card ${isCurrent ? 'is-current' : (isRec ? 'is-recommended' : '')}">
                ${isCurrent ? `<span class="sayh-plan-tag is-current">باقتك الحالية</span>` : (isRec ? `<span class="sayh-plan-tag is-recommended">⭐ الأنسب للترقية</span>` : '')}
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
                    <strong style="font-size:15px;color:#491023;">${p.name}</strong>
                    <span style="font-size:13.5px;font-weight:900;color:var(--primary);">${Number(p.price) === 0 ? 'مجاناً' : `${p.price} ريال/${pDur}`}</span>
                  </div>
                  <div style="font-size:11px;color:var(--text-muted);margin:4px 0 8px;">${p.slogan || p.description || ''}</div>
                  ${isHigher && priceDiff > 0 ? `<div style="font-size:10.5px;font-weight:800;color:#B45309;background:#FFFBEB;border-radius:8px;padding:3px 8px;display:inline-block;margin-bottom:8px;">فرق السعر: +${priceDiff} ريال/شهر</div>` : ''}

                  <div style="display:flex;flex-direction:column;gap:4px;font-size:11px;color:#4B1E2D;border-top:1px dashed #F3D4DF;padding-top:8px;">
                    <div>• الخدمات: <strong>${fmtLim(p.maxServices)}</strong></div>
                    <div>• الموظفات: <strong>${fmtLim(p.maxEmployees)}</strong></div>
                    <div>• العروض التسويقية: <strong>${p.maxOffers ?? 0}</strong></div>
                    <div>• صور المعرض: <strong>${p.maxPortfolioImages ?? 0}</strong></div>
                    <div>• الحجوزات: <strong>${fmtLim(p.maxMonthlyBookings)}</strong></div>
                  </div>
                </div>

                <div>
                  ${isCurrent ? (p.key !== 'free' ? `
                    <button type="button" class="btn-glow-outline" style="width:100%;padding:8px;font-size:11.5px;border-radius:11px;" onclick="openWorkshopUpgradeModal('${salonId}', '${p.key}', 'renew')">
                      تجديد الاشتراك 🔄
                    </button>
                  ` : `
                    <button type="button" disabled style="width:100%;padding:8px;font-size:11.5px;border-radius:11px;border:1px solid #BBF7D0;background:#F0FDF4;color:#15803D;font-weight:900;cursor:default;">
                      ✔ باقتك الحالية
                    </button>
                  `) : isHigher ? `
                    <button type="button" class="btn-glow" style="width:100%;padding:8px;font-size:11.5px;border-radius:11px;" onclick="openWorkshopUpgradeModal('${salonId}', '${p.key}', 'upgrade')">
                      ترقية إلى ${p.name} 🚀
                    </button>
                  ` : `
                    <button type="button" disabled style="width:100%;padding:8px;font-size:11px;border-radius:11px;border:1px solid #E2E8F0;background:#F8FAFC;color:#94A3B8;font-weight:800;cursor:not-allowed;">
                      باقة أقل من باقتك الحالية
                    </button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- 4. Responsive Comparison -->
      ${recommendedPkg ? `
        <section class="sayh-compare-box">
          <div style="font-size:13px;font-weight:900;color:#491023;margin-bottom:8px;">⚖️ مقارنة سريعة: باقتك الحالية (${curPkg.name}) مقابل ${recommendedPkg.name}</div>
          <div class="sayh-compare-row" style="font-weight:900;color:#72082B;background:#FFF8FA;border-radius:10px;">
            <div>الميزة / الحد</div>
            <div>الحالية (${curPkg.name})</div>
            <div>المقترحة (${recommendedPkg.name})</div>
          </div>
          <div class="sayh-compare-row">
            <div>السعر الشهري</div>
            <div>${curPkg.price} ريال</div>
            <div style="color:var(--primary);font-weight:900;">${recommendedPkg.price} ريال (+${Number(recommendedPkg.price) - Number(curPkg.price || 0)} ريال)</div>
          </div>
          <div class="sayh-compare-row">
            <div>الخدمات</div>
            <div>${fmtLim(curPkg.maxServices)}</div>
            <div style="color:#15803D;font-weight:900;">${fmtLim(recommendedPkg.maxServices)}</div>
          </div>
          <div class="sayh-compare-row">
            <div>الموظفات</div>
            <div>${fmtLim(curPkg.maxEmployees)}</div>
            <div style="color:#15803D;font-weight:900;">${fmtLim(recommendedPkg.maxEmployees)}</div>
          </div>
          <div class="sayh-compare-row">
            <div>العروض التسويقية</div>
            <div>${curPkg.maxOffers ?? 0}</div>
            <div style="color:#15803D;font-weight:900;">${recommendedPkg.maxOffers ?? 0}</div>
          </div>
          <div class="sayh-compare-row">
            <div>صور معرض الأعمال</div>
            <div>${curPkg.maxPortfolioImages ?? 0}</div>
            <div style="color:#15803D;font-weight:900;">${recommendedPkg.maxPortfolioImages ?? 0}</div>
          </div>
        </section>
      ` : ''}

      <!-- 5. Upgrade & Renewal Requests History -->
      ${myUpgrades.length ? `
        <section style="background:white;border:1.5px solid #F1D2DB;border-radius:18px;padding:12px 14px;">
          <div style="font-size:13px;font-weight:900;color:#491023;margin-bottom:8px;">🧾 سجل طلبات الترقية والتجديد</div>
          ${myUpgrades.map(u => {
            const stMap = {
              pending_review: { label: '⏳ قيد مراجعة الأدمن', bg: '#FEF3C7', c: '#B45309' },
              pending: { label: '⏳ قيد مراجعة الأدمن', bg: '#FEF3C7', c: '#B45309' },
              approved: { label: '✅ تمت الموافقة والتفعيل', bg: '#DCFCE7', c: '#15803D' },
              active: { label: '✅ تمت الموافقة والتفعيل', bg: '#DCFCE7', c: '#15803D' },
              rejected: { label: '❌ مرفوض', bg: '#FEE2E2', c: '#B91C1C' },
              cancelled: { label: '🚫 ملغي', bg: '#F1F5F9', c: '#475569' }
            };
            const st = stMap[u.status] || stMap.pending_review;
            const isPend = u.status === 'pending_review' || u.status === 'pending';
            return `
              <div style="background:#FFF9FB;border:1px solid #F3D4DF;border-radius:12px;padding:9px 11px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div style="font-size:11.5px;">
                  <strong>${u.currentPlanLabel || 'الحالية'} ⬅️ ${u.planLabel || u.plan}</strong> (${u.amount} ريال)
                  <span style="padding:2px 7px;border-radius:6px;font-size:10px;font-weight:800;background:${st.bg};color:${st.c};margin-right:4px;">${st.label}</span>
                  <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">التاريخ: ${u.date || '—'}</div>
                  ${u.status === 'rejected' && u.rejectionReason ? `<div style="font-size:10.5px;color:#B91C1C;margin-top:2px;">سبب الرفض: <strong>${u.rejectionReason}</strong></div>` : ''}
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  ${u.receiptUrl ? `<button type="button" class="btn-glow-outline" style="padding:4px 9px;font-size:10.5px;" onclick="openReceiptLightbox('${u.receiptUrl}?salonId=${encodeURIComponent(salonId)}', 'إيصال طلب الترقية #${u.id}')">عرض الإيصال</button>` : ''}
                  ${isPend ? `<button type="button" class="btn-glow-outline" style="padding:4px 9px;font-size:10.5px;border-color:#EF4444;color:#B91C1C;" onclick="cancelWorkshopUpgradeRequest(${u.id}, '${salonId}', this)">إلغاء الطلب</button>` : ''}
                  ${u.status === 'rejected' ? `<button type="button" class="btn-glow" style="padding:4px 10px;font-size:10.5px;" onclick="openWorkshopUpgradeModal('${salonId}', '${(u.plan || '').toLowerCase()}')">إعادة التقديم</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </section>
      ` : ''}
    </div>
  `;
}

function openWorkshopUpgradeModal(salonId, preselectedPlanKey = null, mode = 'upgrade') {
  const existing = document.getElementById('modalWorkshopUpgrade');
  if (existing) existing.remove();
  _upgradeReceiptDraft = null;
  const usage = getSalonUsageClient(salonId);
  const allPkgs = (state.packages || []).filter(p => p && p.isActive !== false);
  const curPkg = allPkgs.find(p => p.key === usage.plan) || { sortOrder: 0, price: 0 };
  const isRenewMode = mode === 'renew' || (preselectedPlanKey && preselectedPlanKey === usage.plan && usage.plan !== 'free');
  const options = allPkgs
    .filter(p => p.key !== 'free' && (isRenewMode ? p.key === usage.plan || (p.sortOrder || 0) > (curPkg.sortOrder || 0) : ((p.sortOrder || 0) > (curPkg.sortOrder || 0) || Number(p.price) > Number(curPkg.price || 0))))
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99) || Number(a.price) - Number(b.price));
  const bs = state.platformBankSettings || {};
  const hasBank = !!(bs.bankName && bs.accountHolder && (bs.iban || bs.accountNumber));
  const selectedPkg = (preselectedPlanKey && options.find(p => p.key === preselectedPlanKey)) || options[0] || { key: 'plus', price: 0 };

  const modal = document.createElement('div');
  modal.id = 'modalWorkshopUpgrade';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:480px;width:100%;max-height:90vh;overflow-y:auto;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;font-size:16px;font-weight:900;color:#491023;">${isRenewMode ? 'تجديد الاشتراك بالتحويل البنكي 🔄' : 'طلب ترقية الباقة بالتحويل البنكي 🚀'}</h3>
        <button type="button" onclick="document.getElementById('modalWorkshopUpgrade')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">الباقة الحالية: <strong>${usage.planName}</strong> — لن تتغير باقتك الحالية حتى مراجعة الأدمن واعتماد الإيصال.</div>

      <label style="font-size:11px;font-weight:800;display:block;margin-bottom:4px;">اختر الباقة المطلوبة:</label>
      <select id="ws_upgrade_plan_sel" class="form-control" style="width:100%;margin-bottom:10px;border-radius:12px;font-weight:800;" onchange="updateWorkshopUpgradeSummary()">
        ${options.map(p => `<option value="${p.key}" data-price="${p.price}" data-offers="${p.maxOffers}" data-photos="${p.maxPortfolioImages}" ${p.key===selectedPkg.key?'selected':''}>${p.name} — ${p.price} ريال/شهر (${p.maxOffers} عروض • ${p.maxPortfolioImages} صورة)</option>`).join('')}
      </select>

      <div id="ws_upgrade_amount_box" style="background:#FFF8FA;border:1.5px solid #F4C6D7;border-radius:14px;padding:10px 12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;font-weight:800;color:#491023;">المبلغ المطلوب تحويله:</span>
        <strong id="ws_upgrade_price_val" style="font-size:16px;font-weight:900;color:var(--primary);">${selectedPkg.price} ريال</strong>
      </div>

      <div style="background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:14px;padding:10px 12px;margin-bottom:10px;font-size:11.5px;">
        <div style="font-weight:900;color:#92400E;margin-bottom:4px;">🏦 بيانات التحويل البنكي المعتمدة:</div>
        ${hasBank ? `
          <div>البنك: <strong>${bs.bankName}</strong></div>
          <div>المستفيد: <strong>${bs.accountHolder}</strong></div>
          ${bs.iban ? `<div>الآيبان (IBAN): <strong style="direction:ltr;display:inline-block;">${bs.iban}</strong></div>` : ''}
          ${bs.accountNumber ? `<div>رقم الحساب: <strong>${bs.accountNumber}</strong></div>` : ''}
          ${bs.instructions ? `<div style="color:#78350F;margin-top:3px;">${bs.instructions}</div>` : ''}
        ` : `
          <div style="color:#B45309;">لم يقم الأدمن بإعداد بيانات الحساب البنكي بعد. يرجى التواصل مع الإدارة أو إتمام الإعداد من لوحة المالك.</div>
        `}
      </div>

      <div style="background:#F8FAFC;border:1.5px dashed #CBD5E1;border-radius:14px;padding:12px;margin-bottom:10px;text-align:center;">
        <input type="file" id="ws_upgrade_receipt_file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" capture="environment" style="display:none;" onchange="handleUpgradeReceiptSelect(this, '${salonId}')">
        <button type="button" class="btn-glow-outline" style="padding:8px 14px;font-size:12px;border-radius:12px;font-weight:900;" onclick="document.getElementById('ws_upgrade_receipt_file').click()">
          📤 رفع صورة إيصال التحويل
        </button>
        <div style="font-size:10px;color:var(--text-muted);margin-top:5px;">الصيغ المدعومة: JPG, JPEG, PNG, WEBP (حد أقصى 10MB)</div>
        <div id="ws_upgrade_receipt_preview" style="margin-top:8px;"></div>
      </div>

      <input type="text" id="ws_upgrade_note_inp" class="form-control" placeholder="ملاحظة التحويل البنكي (اختياري)" style="width:100%;margin-bottom:12px;border-radius:12px;">
      <button type="button" id="ws_upgrade_submit_btn" class="btn-glow" style="width:100%;padding:11px;border-radius:12px;font-size:13px;" onclick="submitWorkshopUpgradeRequest('${salonId}')">
        إرسال طلب الترقية ✨
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}

function updateWorkshopUpgradeSummary() {
  const sel = document.getElementById('ws_upgrade_plan_sel');
  const opt = sel?.options[sel.selectedIndex];
  const priceEl = document.getElementById('ws_upgrade_price_val');
  if (opt && priceEl) priceEl.textContent = `${opt.getAttribute('data-price') || ''} ريال`;
}

function clearUpgradeReceiptSelection() {
  _upgradeReceiptDraft = null;
  const inp = document.getElementById('ws_upgrade_receipt_file');
  if (inp) inp.value = '';
  const prev = document.getElementById('ws_upgrade_receipt_preview');
  if (prev) prev.innerHTML = '';
}

function handleUpgradeReceiptSelect(input, salonId) {
  const file = input.files && input.files[0];
  if (!file) return;
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const extOk = /\.(jpg|jpeg|png|webp)$/i.test(file.name);
  if (!allowed.includes(file.type.toLowerCase()) || !extOk) {
    showToast('صيغة الملف غير مدعومة! الصيغ المسموحة: JPG, JPEG, PNG, WEBP فقط.', 'danger');
    clearUpgradeReceiptSelection();
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast('حجم الصورة يتجاوز الحد الأقصى (10 ميجابايت)', 'danger');
    clearUpgradeReceiptSelection();
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    _upgradeReceiptDraft = {
      fileName: file.name,
      fileType: file.type,
      fileData: e.target.result,
      salonId
    };
    const prev = document.getElementById('ws_upgrade_receipt_preview');
    if (prev) {
      prev.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
          <img src="${e.target.result}" alt="معاينة الإيصال" style="max-height:130px;max-width:100%;border-radius:10px;border:1.5px solid #86EFAC;cursor:zoom-in;" onclick="openReceiptLightbox(this.src, 'معاينة إيصال التحويل البنكي')">
          <div style="font-size:10.5px;color:#15803D;font-weight:800;">${file.name} (${Math.round(file.size/1024)} KB)</div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-glow-outline" style="padding:3px 9px;font-size:10px;" onclick="openReceiptLightbox(_upgradeReceiptDraft.fileData, 'معاينة إيصال التحويل البنكي')">🔍 تكبير</button>
            <button type="button" class="btn-glow-outline" style="padding:3px 9px;font-size:10px;" onclick="document.getElementById('ws_upgrade_receipt_file').click()">🔄 تغيير</button>
            <button type="button" class="btn-glow-outline" style="padding:3px 9px;font-size:10px;border-color:#EF4444;color:#B91C1C;" onclick="clearUpgradeReceiptSelection()">🗑️ حذف</button>
          </div>
        </div>
      `;
    }
  };
  reader.readAsDataURL(file);
}

async function submitWorkshopUpgradeRequest(salonId) {
  const plan = document.getElementById('ws_upgrade_plan_sel')?.value || 'vip';
  const transferNote = (document.getElementById('ws_upgrade_note_inp')?.value || '').trim();
  if (!_upgradeReceiptDraft) {
    showToast('يرجى رفع صورة إيصال التحويل البنكي أولاً 📤', 'warning');
    return;
  }
  const btn = document.getElementById('ws_upgrade_submit_btn');
  if (btn) { btn.disabled = true; btn.textContent = 'جاري رفع الإيصال وإرسال الطلب...'; }
  try {
    const upRes = await apiRequest('/api/upload', 'POST', {
      fileData: _upgradeReceiptDraft.fileData,
      fileName: _upgradeReceiptDraft.fileName,
      fileType: _upgradeReceiptDraft.fileType,
      salonId,
      purpose: 'upgrade_receipt'
    });
    const res = await apiRequest('/api/reception/subscription/upgrade-request', 'POST', {
      salonId,
      plan,
      transferNote,
      receiptUrl: upRes.url,
      receiptFileName: upRes.fileName,
      receiptOriginalName: upRes.originalName,
      receiptMimeType: upRes.mimeType,
      receiptBytes: upRes.bytes
    });
    if (res.state) applyServerState(res.state);
    _upgradeReceiptDraft = null;
    document.getElementById('modalWorkshopUpgrade')?.remove();
    showToast('تم رفع الإيصال وإرسال طلب الترقية للإدارة (قيد المراجعة) 🚀', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
    if (btn) { btn.disabled = false; btn.textContent = 'إرسال طلب الترقية ✨'; }
  }
}

async function cancelWorkshopUpgradeRequest(id, salonId, btnEl = null) {
  if (state._cancelUpgradeBusy) return;
  state._cancelUpgradeBusy = true;
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = 'جاري الإلغاء...'; }
  try {
    const res = await apiRequest(`/api/reception/subscription/upgrade-request/${id}/cancel`, 'POST', { salonId });
    if (res.state) applyServerState(res.state);
    showToast('تم إلغاء طلب الترقية بنجاح', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = 'إلغاء الطلب'; }
  } finally {
    state._cancelUpgradeBusy = false;
  }
}

function openAdminChangeSalonPlanModal(salonId) {
  const existing = document.getElementById('modalAdminSalonPlan');
  if (existing) existing.remove();
  const salon = (state.salons || []).find(s => s.id === salonId);
  if (!salon) return;
  const usage = getSalonUsageClient(salonId);
  const allPkgs = (state.packages && state.packages.length) ? state.packages : [
    { key: 'free', name: 'مجانية', price: 0 },
    { key: 'plus', name: 'Plus ✦', price: 149 },
    { key: 'vip', name: 'VIP 💎', price: 249 },
    { key: 'pro', name: 'PRO 👑', price: 349 }
  ];
  const modal = document.createElement('div');
  modal.id = 'modalAdminSalonPlan';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.58);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:440px;width:100%;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:16px;font-weight:900;color:#491023;">إدارة باقة واشتراك: ${salon.name}</h3>
        <button type="button" onclick="document.getElementById('modalAdminSalonPlan')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <label style="display:block;font-size:11.5px;font-weight:800;margin-bottom:4px;">الباقة:</label>
      <select id="admin_salon_plan_sel" class="form-control" style="width:100%;margin-bottom:10px;border-radius:12px;font-weight:800;">
        ${allPkgs.map(p => `<option value="${p.key}" ${usage.plan===p.key?'selected':''}>${p.name} (${p.price} ريال/شهر)</option>`).join('')}
      </select>
      <label style="display:block;font-size:11.5px;font-weight:800;margin-bottom:4px;">حالة الاشتراك:</label>
      <select id="admin_salon_status_sel" class="form-control" style="width:100%;margin-bottom:10px;border-radius:12px;font-weight:800;">
        <option value="active" ${!usage.isExpired?'selected':''}>نشط (Active)</option>
        <option value="expired" ${usage.isExpired?'selected':''}>منتهي (Expired)</option>
      </select>
      <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;margin-bottom:12px;cursor:pointer;">
        <input type="checkbox" id="admin_salon_renew_chk" checked> تجديد الصلاحية لمدة 30 يوماً عند الحفظ
      </label>
      <button type="button" class="btn-glow" style="width:100%;padding:10px;border-radius:12px;font-size:13px;" onclick="submitAdminChangeSalonPlan('${salonId}')">
        حفظ وتطبيق الباقة 💾
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}

async function submitAdminChangeSalonPlan(salonId) {
  const plan = document.getElementById('admin_salon_plan_sel')?.value;
  const status = document.getElementById('admin_salon_status_sel')?.value;
  const renew = !!document.getElementById('admin_salon_renew_chk')?.checked && status === 'active';
  try {
    const res = await apiRequest(`/api/owner/salons/${encodeURIComponent(salonId)}/subscription`, 'POST', { plan, status, renew });
    if (res.state) applyServerState(res.state);
    document.getElementById('modalAdminSalonPlan')?.remove();
    showToast('تم تحديث باقة واشتراك المشغل بنجاح ✅', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openWorkshopOfferModal(salonId, offerId) {
  const existing = document.getElementById('modalWorkshopOffer');
  if (existing) existing.remove();
  const offer = offerId ? (state.offers || []).find(o => o.id === offerId) : null;
  const modal = document.createElement('div');
  modal.id = 'modalWorkshopOffer';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.58);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:420px;width:100%;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:16px;font-weight:900;color:#491023;">${offer ? 'تعديل العرض الترويجي' : 'إضافة عرض ترويجي جديد 🎁'}</h3>
        <button type="button" onclick="document.getElementById('modalWorkshopOffer')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <input type="text" id="ws_offer_title_inp" class="form-control" value="${offer ? offer.title : ''}" placeholder="عنوان العرض (مثال: باقة العناية الملكية)" style="width:100%;margin-bottom:8px;border-radius:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
        <input type="number" id="ws_offer_price_inp" class="form-control" value="${offer ? offer.price : ''}" placeholder="السعر بعد الخصم" style="border-radius:12px;">
        <input type="number" id="ws_offer_oldprice_inp" class="form-control" value="${offer ? offer.oldPrice : ''}" placeholder="السعر قبل الخصم" style="border-radius:12px;">
      </div>
      <button type="button" class="btn-glow" style="width:100%;padding:10px;border-radius:12px;font-size:13px;" onclick="submitWorkshopOffer('${salonId}', '${offerId || ''}')">
        ${offer ? 'حفظ التعديلات 💾' : 'نشر العرض ✨'}
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}

async function submitWorkshopOffer(salonId, offerId) {
  const title = (document.getElementById('ws_offer_title_inp')?.value || '').trim();
  const price = Number(document.getElementById('ws_offer_price_inp')?.value);
  const oldPrice = Number(document.getElementById('ws_offer_oldprice_inp')?.value || price);
  try {
    const url = offerId ? `/api/offers/${encodeURIComponent(offerId)}/edit` : '/api/offers';
    const res = await apiRequest(url, 'POST', { salonId, title, price, oldPrice });
    if (res.state) applyServerState(res.state);
    document.getElementById('modalWorkshopOffer')?.remove();
    showToast(offerId ? 'تم تحديث العرض بنجاح ✅' : 'تم إضافة العرض الترويجي بنجاح 🎁', 'success');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function deleteWorkshopOffer(offerId) {
  try {
    const res = await apiRequest(`/api/offers/${encodeURIComponent(offerId)}`, 'DELETE', { salonId: state.activeOperatorSalonId });
    if (res.state) applyServerState(res.state);
    showToast('تم حذف العرض بنجاح 🗑️', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openWorkshopServiceModal(salonId, serviceId) {
  const existing = document.getElementById('modalWorkshopService');
  if (existing) existing.remove();
  const srv = serviceId ? (state.services || []).find(s => s.id === serviceId) : null;
  state._wsServiceUpload = {
    url: srv ? (srv.image || '') : '',
    preview: srv ? (srv.image || '') : '',
    fileName: srv ? 'الصورة الحالية للخدمة' : '',
    fileSize: '',
    uploading: false,
    error: ''
  };
  const modal = document.createElement('div');
  modal.id = 'modalWorkshopService';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.58);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:440px;width:100%;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);max-height:90vh;overflow-y:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:16px;font-weight:900;color:#491023;">${srv ? 'تعديل بيانات الخدمة' : 'إضافة خدمة جديدة ✨'}</h3>
        <button type="button" onclick="document.getElementById('modalWorkshopService')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <input type="text" id="ws_srv_name" class="form-control" value="${srv ? srv.name : ''}" placeholder="اسم الخدمة (مثال: تنظيف بشرة ملكي)" style="width:100%;margin-bottom:8px;border-radius:12px;">
      <textarea id="ws_srv_desc" class="form-control" rows="2" placeholder="وصف الخدمة (اختياري)" style="width:100%;margin-bottom:8px;border-radius:12px;">${srv ? (srv.description || '') : ''}</textarea>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <input type="number" id="ws_srv_price" class="form-control" value="${srv ? srv.price : ''}" placeholder="السعر (ريال)" min="1" style="border-radius:12px;">
        <input type="number" id="ws_srv_duration" class="form-control" value="${srv ? (srv.duration || 30) : 45}" placeholder="المدة (دقائق)" min="5" style="border-radius:12px;">
      </div>

      <!-- Device Image Upload Section -->
      <input type="file" id="ws_srv_file_inp" accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp" style="display:none;" onchange="handleServiceImageFileSelect(this, '${salonId}')">
      <div id="ws_srv_upload_box" style="margin-bottom:10px;border:1.5px dashed #F1B7C9;border-radius:14px;padding:10px;background:#FFF9FB;"></div>

      <select id="ws_srv_avail" class="form-control" style="width:100%;margin-bottom:12px;border-radius:12px;font-weight:800;">
        <option value="true" ${!srv || srv.available !== false ? 'selected' : ''}>متاحة للحجز ✅</option>
        <option value="false" ${srv && srv.available === false ? 'selected' : ''}>غير متاحة مؤقتاً ⏸️</option>
      </select>
      <button type="button" id="btn_submit_ws_srv" class="btn-glow" style="width:100%;padding:10px;border-radius:12px;font-size:13px;" onclick="submitWorkshopService('${salonId}', '${serviceId || ''}')">
        ${srv ? 'حفظ التعديلات 💾' : 'إضافة الخدمة ✨'}
      </button>
    </div>
  `;
  document.body.appendChild(modal);
  renderServiceImageUploadBox();
}

function renderServiceImageUploadBox() {
  const box = document.getElementById('ws_srv_upload_box');
  if (!box) return;
  const st = state._wsServiceUpload || { url: '', preview: '', uploading: false, error: '' };
  const btn = document.getElementById('btn_submit_ws_srv');
  if (btn) btn.disabled = !!st.uploading;

  if (st.uploading) {
    box.innerHTML = `
      <div style="text-align:center;padding:14px 8px;color:#72082B;font-weight:800;font-size:12px;">
        <i class="fa-solid fa-spinner fa-spin" style="font-size:20px;color:var(--primary);margin-bottom:6px;display:block;"></i>
        جاري رفع الصورة إلى الخادم...
      </div>
    `;
    return;
  }

  if (st.preview || st.url) {
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <img src="${st.preview || st.url}" alt="معاينة صورة الخدمة" style="width:68px;height:54px;border-radius:10px;object-fit:cover;border:1.5px solid #F1D2DB;flex-shrink:0;">
        <div style="flex:1;min-width:0;">
          <div style="font-size:11.5px;font-weight:800;color:#15803D;">✅ ${st.url ? 'تم رفع الصورة بنجاح' : 'صورة جاهزة'}</div>
          <div style="font-size:10.5px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${st.fileName || st.url}${st.fileSize ? ' • ' + st.fileSize : ''}</div>
          <div style="display:flex;gap:6px;margin-top:6px;">
            <button type="button" class="btn-glow-outline" style="padding:3px 9px;font-size:10.5px;border-radius:8px;" onclick="document.getElementById('ws_srv_file_inp')?.click()">تغيير الصورة</button>
            <button type="button" style="padding:3px 9px;font-size:10.5px;border-radius:8px;border:1px solid #FECACA;background:#FEF2F2;color:#DC2626;font-weight:800;cursor:pointer;" onclick="removeServiceStagedImage()">إزالة الصورة</button>
          </div>
        </div>
      </div>
      ${st.error ? `<div style="margin-top:6px;font-size:11px;color:#DC2626;font-weight:800;">⚠️ ${st.error}</div>` : ''}
    `;
    return;
  }

  box.innerHTML = `
    <div style="text-align:center;padding:8px;">
      <button type="button" class="btn-glow-outline" style="padding:7px 14px;font-size:12px;border-radius:10px;display:inline-flex;align-items:center;gap:6px;" onclick="document.getElementById('ws_srv_file_inp')?.click()">
        <i class="fa-solid fa-image"></i> اختيار صورة من الجهاز
      </button>
      <div style="font-size:10.5px;color:var(--text-muted);margin-top:5px;">JPG, JPEG, PNG, WEBP — الحد الأقصى 10 ميجابايت</div>
      ${st.error ? `<div style="margin-top:6px;font-size:11px;color:#DC2626;font-weight:800;">⚠️ ${st.error}</div>` : ''}
    </div>
  `;
}

function removeServiceStagedImage() {
  state._wsServiceUpload = { url: '', preview: '', fileName: '', fileSize: '', uploading: false, error: '' };
  const inp = document.getElementById('ws_srv_file_inp');
  if (inp) inp.value = '';
  renderServiceImageUploadBox();
}

function handleServiceImageFileSelect(inputEl, salonId) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const extOk = /\.(jpe?g|png|webp)$/i.test(file.name || '');
  if ((!file.type || !allowedTypes.includes(file.type.toLowerCase())) && !extOk) {
    const errMsg = 'صيغة الملف غير مدعومة! يرجى اختيار صورة بصيغة JPG أو JPEG أو PNG أو WEBP فقط.';
    state._wsServiceUpload = { ...(state._wsServiceUpload || {}), uploading: false, error: errMsg };
    inputEl.value = '';
    renderServiceImageUploadBox();
    showToast(errMsg, 'danger');
    return;
  }

  const maxBytes = 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    const errMsg = `حجم الصورة (${(file.size / (1024 * 1024)).toFixed(1)} MB) أكبر من الحد المسموح (10 MB).`;
    state._wsServiceUpload = { ...(state._wsServiceUpload || {}), uploading: false, error: errMsg };
    inputEl.value = '';
    renderServiceImageUploadBox();
    showToast(errMsg, 'danger');
    return;
  }

  const reader = new FileReader();
  reader.onload = async (ev) => {
    const fileData = ev.target.result;
    state._wsServiceUpload = {
      url: '',
      preview: fileData,
      fileName: file.name,
      fileSize: file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploading: true,
      error: ''
    };
    renderServiceImageUploadBox();

    try {
      const upRes = await apiRequest('/api/upload', 'POST', {
        fileData,
        fileName: file.name,
        fileType: file.type,
        salonId,
        purpose: 'service'
      });
      if (!upRes.ok || !upRes.url) throw new Error(upRes.error || 'فشل رفع الصورة');
      state._wsServiceUpload = {
        ...state._wsServiceUpload,
        url: upRes.url,
        preview: upRes.url,
        fileSize: upRes.fileSize || state._wsServiceUpload.fileSize,
        uploading: false,
        error: ''
      };
      renderServiceImageUploadBox();
      showToast('تم رفع صورة الخدمة بنجاح ✅', 'success');
    } catch (err) {
      state._wsServiceUpload = {
        url: '',
        preview: '',
        fileName: '',
        fileSize: '',
        uploading: false,
        error: err.message || 'تعذر رفع الصورة — يرجى المحاولة مرة أخرى'
      };
      inputEl.value = '';
      renderServiceImageUploadBox();
      showToast(state._wsServiceUpload.error, 'danger');
    }
  };
  reader.readAsDataURL(file);
}

async function submitWorkshopService(salonId, serviceId) {
  const up = state._wsServiceUpload || {};
  if (up.uploading) {
    showToast('يرجى الانتظار حتى يكتمل رفع الصورة ⏳', 'warning');
    return;
  }
  if (!up.url) {
    showToast('يرجى اختيار ورفع صورة الخدمة من جهازك أولاً ⚠️', 'warning');
    renderServiceImageUploadBox();
    return;
  }
  const btn = document.getElementById('btn_submit_ws_srv');
  if (btn) btn.disabled = true;
  const payload = {
    salonId,
    name: (document.getElementById('ws_srv_name')?.value || '').trim(),
    description: (document.getElementById('ws_srv_desc')?.value || '').trim(),
    price: Number(document.getElementById('ws_srv_price')?.value),
    duration: Number(document.getElementById('ws_srv_duration')?.value || 30),
    image: up.url,
    available: document.getElementById('ws_srv_avail')?.value !== 'false'
  };
  try {
    const url = serviceId ? `/api/reception/services/${encodeURIComponent(serviceId)}/edit` : '/api/reception/services';
    const res = await apiRequest(url, 'POST', payload);
    if (res.state) applyServerState(res.state);
    document.getElementById('modalWorkshopService')?.remove();
    showToast(serviceId ? 'تم تحديث الخدمة بنجاح ✅' : 'تمت إضافة الخدمة بنجاح ✨', 'success');
    renderAllViews();
  } catch (err) {
    if (err.data && err.data.code === 'services_limit_reached') {
      document.getElementById('modalWorkshopService')?.remove();
      openPlanLimitUpgradeDialog({ salonId, resourceType: 'services', limitData: err.data });
      return;
    }
    showToast(err.message, 'danger');
    if (btn) btn.disabled = false;
  }
}

async function toggleWorkshopServiceAvailable(serviceId, salonId, available) {
  try {
    const res = await apiRequest(`/api/reception/services/${encodeURIComponent(serviceId)}/edit`, 'POST', { salonId, available });
    if (res.state) applyServerState(res.state);
    showToast(available ? 'تم تفعيل الخدمة ✅' : 'تم تعطيل الخدمة ⏸️', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function deleteWorkshopService(serviceId, salonId) {
  try {
    const res = await apiRequest(`/api/reception/services/${encodeURIComponent(serviceId)}`, 'DELETE', { salonId });
    if (res.state) applyServerState(res.state);
    showToast('تم حذف الخدمة بنجاح 🗑️', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openWorkshopEmployeeModal(salonId, empId) {
  const existing = document.getElementById('modalWorkshopEmployee');
  if (existing) existing.remove();
  const emp = empId ? (state.employees || []).find(e => e.id === empId) : null;
  state._wsEmpUpload = {
    url: emp ? (emp.avatar || '') : '',
    preview: emp ? (emp.avatar || '') : '',
    fileName: emp && emp.avatar ? 'الصورة الحالية للموظفة' : '',
    uploading: false,
    error: ''
  };
  const availableSrvs = (state.services || []).filter(s => (!s.salonId || s.salonId === salonId) && s.status !== 'deleted');
  const selectedSrvIds = new Set(emp && Array.isArray(emp.serviceIds) ? emp.serviceIds : []);
  const modal = document.createElement('div');
  modal.id = 'modalWorkshopEmployee';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.58);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:450px;width:100%;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);max-height:90vh;overflow-y:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:16px;font-weight:900;color:#491023;">${emp ? 'تعديل بيانات الموظفة' : 'إضافة موظفة جديدة 👩'}</h3>
        <button type="button" onclick="document.getElementById('modalWorkshopEmployee')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <input type="text" id="ws_emp_name" class="form-control" value="${emp ? emp.name : ''}" placeholder="اسم الموظفة" style="width:100%;margin-bottom:8px;border-radius:12px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <input type="text" id="ws_emp_phone" class="form-control" value="${emp ? (emp.phone || '') : ''}" placeholder="رقم الهاتف (05xxxxxxxx)" dir="ltr" style="border-radius:12px;">
        <input type="text" id="ws_emp_role" class="form-control" value="${emp ? emp.role : ''}" placeholder="التخصص / المسمى الوظيفي" style="border-radius:12px;">
      </div>
      <input type="file" id="ws_emp_file_inp" accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp" style="display:none;" onchange="handleEmployeeImageFileSelect(this, '${salonId}')">
      <div id="ws_emp_upload_box" style="margin-bottom:8px;border:1.5px dashed #F1B7C9;border-radius:14px;padding:8px;background:#FFF9FB;"></div>
      <div style="margin-bottom:8px;">
        <div style="font-size:11.5px;font-weight:800;color:#2D0C1E;margin-bottom:4px;">الخدمات التي تستطيع تقديمها:</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;max-height:110px;overflow-y:auto;padding:6px;border:1px solid #F1D2DB;border-radius:12px;background:#FFF9FB;">
          ${availableSrvs.map(s => `
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;background:white;padding:3px 8px;border-radius:8px;border:1px solid #F1D2DB;cursor:pointer;">
              <input type="checkbox" class="ws_emp_srv_chk" value="${s.id}" ${selectedSrvIds.has(s.id) ? 'checked' : ''}> ${s.name}
            </label>
          `).join('')}
        </div>
      </div>
      <select id="ws_emp_avail" class="form-control" style="width:100%;margin-bottom:10px;border-radius:12px;font-weight:800;">
        <option value="true" ${!emp || emp.available !== false ? 'selected' : ''}>نشطة ومتاحة للحجز ✅</option>
        <option value="false" ${emp && emp.available === false ? 'selected' : ''}>غير نشطة ⏸️</option>
      </select>
      <div id="ws_emp_form_error" style="display:none;margin-bottom:10px;padding:8px 10px;border-radius:10px;background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;font-size:11.5px;font-weight:800;"></div>
      <button type="button" id="btn_submit_ws_emp" class="btn-glow" style="width:100%;padding:10px;border-radius:12px;font-size:13px;" onclick="submitWorkshopEmployee('${salonId}', '${empId || ''}')">
        ${emp ? 'حفظ التعديلات 💾' : 'إضافة الموظفة 👩'}
      </button>
    </div>
  `;
  document.body.appendChild(modal);
  renderEmployeeImageUploadBox();
}

function renderEmployeeImageUploadBox() {
  const box = document.getElementById('ws_emp_upload_box');
  if (!box) return;
  const st = state._wsEmpUpload || { url: '', preview: '', uploading: false, error: '' };
  const btn = document.getElementById('btn_submit_ws_emp');
  if (btn) btn.disabled = !!st.uploading;
  if (st.uploading) {
    box.innerHTML = `<div style="text-align:center;padding:8px;color:#72082B;font-weight:800;font-size:11.5px;"><i class="fa-solid fa-spinner fa-spin"></i> جاري رفع الصورة الشخصية...</div>`;
    return;
  }
  if (st.preview || st.url) {
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <img src="${st.preview || st.url}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:1.5px solid #F1D2DB;">
        <div style="flex:1;min-width:0;">
          <div style="font-size:11px;font-weight:800;color:#15803D;">✅ صورة الموظفة جاهزة</div>
          <div style="display:flex;gap:6px;margin-top:4px;">
            <button type="button" class="btn-glow-outline" style="padding:2px 8px;font-size:10px;border-radius:8px;" onclick="document.getElementById('ws_emp_file_inp')?.click()">تغيير الصورة</button>
            <button type="button" style="padding:2px 8px;font-size:10px;border-radius:8px;border:1px solid #FECACA;background:#FEF2F2;color:#DC2626;font-weight:800;cursor:pointer;" onclick="state._wsEmpUpload={url:'',preview:'',uploading:false,error:''};renderEmployeeImageUploadBox();">إزالة</button>
          </div>
        </div>
      </div>
    `;
    return;
  }
  box.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
      <span style="font-size:11px;color:var(--text-muted);font-weight:700;">صورة شخصية (اختيارية)</span>
      <button type="button" class="btn-glow-outline" style="padding:4px 10px;font-size:11px;border-radius:8px;" onclick="document.getElementById('ws_emp_file_inp')?.click()">
        <i class="fa-solid fa-image"></i> اختيار صورة من الجهاز
      </button>
    </div>
    ${st.error ? `<div style="margin-top:4px;font-size:10.5px;color:#DC2626;font-weight:800;">⚠️ ${st.error}</div>` : ''}
  `;
}

function handleEmployeeImageFileSelect(inputEl, salonId) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if ((!file.type || !allowed.includes(file.type.toLowerCase())) && !/\.(jpe?g|png|webp)$/i.test(file.name || '')) {
    state._wsEmpUpload = { url: '', preview: '', uploading: false, error: 'صيغة الصورة غير مدعومة (JPG, PNG, WEBP فقط)' };
    inputEl.value = '';
    renderEmployeeImageUploadBox();
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    state._wsEmpUpload = { url: '', preview: '', uploading: false, error: 'حجم الصورة يتجاوز الحد المسموح (10 MB)' };
    inputEl.value = '';
    renderEmployeeImageUploadBox();
    return;
  }
  const reader = new FileReader();
  reader.onload = async (ev) => {
    state._wsEmpUpload = { url: '', preview: ev.target.result, uploading: true, error: '' };
    renderEmployeeImageUploadBox();
    try {
      const upRes = await apiRequest('/api/upload', 'POST', { fileData: ev.target.result, fileName: file.name, fileType: file.type, salonId, purpose: 'employee' });
      if (!upRes.ok || !upRes.url) throw new Error(upRes.error || 'فشل رفع الصورة');
      state._wsEmpUpload = { url: upRes.url, preview: upRes.url, uploading: false, error: '' };
      renderEmployeeImageUploadBox();
      showToast('تم رفع صورة الموظفة بنجاح ✅', 'success');
    } catch (err) {
      state._wsEmpUpload = { url: '', preview: '', uploading: false, error: err.message || 'تعذر رفع الصورة' };
      inputEl.value = '';
      renderEmployeeImageUploadBox();
    }
  };
  reader.readAsDataURL(file);
}

async function submitWorkshopEmployee(salonId, empId) {
  const errBox = document.getElementById('ws_emp_form_error');
  const showEmpErr = (msg) => {
    if (errBox) {
      errBox.textContent = `⚠️ ${msg}`;
      errBox.style.display = 'block';
    }
    showToast(msg, 'danger');
  };
  if (errBox) errBox.style.display = 'none';

  const up = state._wsEmpUpload || {};
  if (up.uploading) {
    showEmpErr('يرجى الانتظار حتى يكتمل رفع الصورة');
    return;
  }
  const name = (document.getElementById('ws_emp_name')?.value || '').trim();
  const phone = (document.getElementById('ws_emp_phone')?.value || '').trim();
  const role = (document.getElementById('ws_emp_role')?.value || '').trim();
  if (!name || name.length < 2) {
    showEmpErr('يرجى إدخال اسم الموظفة (حرفين على الأقل)');
    return;
  }
  if (!role) {
    showEmpErr('يرجى إدخال التخصص أو المسمى الوظيفي');
    return;
  }
  if (phone && !/^05\d{8}$/.test(phone)) {
    showEmpErr('يرجى إدخال رقم هاتف صحيح يبدأ بـ 05 ويتكون من 10 أرقام');
    return;
  }

  const btn = document.getElementById('btn_submit_ws_emp');
  if (btn) {
    if (btn.disabled) return;
    btn.disabled = true;
  }
  const serviceIds = Array.from(document.querySelectorAll('.ws_emp_srv_chk:checked')).map(el => el.value);
  const payload = {
    salonId,
    name,
    phone,
    role,
    avatar: up.url || '',
    serviceIds,
    available: document.getElementById('ws_emp_avail')?.value !== 'false'
  };
  try {
    const url = empId ? `/api/reception/employees/${encodeURIComponent(empId)}/edit` : '/api/reception/employees';
    const res = await apiRequest(url, 'POST', payload);
    if (!res || !res.ok) throw new Error((res && res.error) || 'فشل حفظ الموظفة');
    if (res.state) applyServerState(res.state);
    document.getElementById('modalWorkshopEmployee')?.remove();
    showToast(empId ? 'تم تحديث بيانات الموظفة بنجاح ✅' : 'تمت إضافة الموظفة بنجاح 👩', 'success');
    renderAllViews();
  } catch (err) {
    console.error('[Workshop Add/Edit Employee Error]', err);
    if (err.data && err.data.code === 'employees_limit_reached') {
      document.getElementById('modalWorkshopEmployee')?.remove();
      openPlanLimitUpgradeDialog({ salonId, resourceType: 'employees', limitData: err.data });
      return;
    }
    showEmpErr(err.message || 'تعذر حفظ الموظفة');
    if (btn) btn.disabled = false;
  }
}

async function toggleWorkshopEmployeeAvailable(empId, salonId, available) {
  try {
    const res = await apiRequest(`/api/reception/employees/${encodeURIComponent(empId)}/edit`, 'POST', { salonId, available });
    if (res.state) applyServerState(res.state);
    showToast(available ? 'تم تفعيل الموظفة ✅' : 'تم تعطيل الموظفة ⏸️', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function deleteWorkshopEmployee(empId, salonId) {
  try {
    const res = await apiRequest(`/api/reception/employees/${encodeURIComponent(empId)}`, 'DELETE', { salonId });
    if (res.state) applyServerState(res.state);
    showToast('تم حذف الموظفة بنجاح 🗑️', 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function submitReceptionCreateOffer(salonId) {
  const title = document.getElementById('rec_offer_title')?.value?.trim() || '';
  const price = Number(document.getElementById('rec_offer_price')?.value);
  const oldPrice = Number(document.getElementById('rec_offer_old_price')?.value || price);
  const description = document.getElementById('rec_offer_desc')?.value?.trim() || '';
  const services = document.getElementById('rec_offer_services')?.value?.trim() || '';
  const expiresRaw = document.getElementById('rec_offer_expires')?.value || '';
  const publishMode = document.getElementById('rec_offer_mode')?.value || 'immediate';
  const startRaw = document.getElementById('rec_offer_start')?.value || '';
  const startHour = document.getElementById('rec_offer_start_hr')?.value || '';
  const endHour = document.getElementById('rec_offer_end_hr')?.value || '';
  const weeklyRecurring = !!document.getElementById('rec_offer_weekly')?.checked;
  const recurringDays = weeklyRecurring
    ? Array.from(document.querySelectorAll('.rec-offer-day-cb:checked')).map(el => Number(el.value)).filter(n => !isNaN(n))
    : [];
  const isFeatured = !!document.getElementById('rec_offer_featured')?.checked;
  createOfferApi({
    salonId,
    title,
    description,
    services,
    price,
    oldPrice,
    publishMode,
    startAt: startRaw || null,
    expiresAt: expiresRaw || null,
    startHour: startHour || null,
    endHour: endHour || null,
    weeklyRecurring,
    recurringDays,
    isFeatured
  });
}

function toCairoDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(d);
  const map = {};
  parts.forEach(p => { map[p.type] = p.value; });
  const hr = map.hour === '24' ? '00' : map.hour;
  return `${map.year}-${map.month}-${map.day}T${hr}:${map.minute}`;
}

function promptEditOffer(offerId, salonId) {
  const offer = (state.offers || []).find(o => o.id === offerId);
  if (!offer) return;
  const oUsage = (typeof getSalonUsageClient === 'function') ? getSalonUsageClient(salonId) : { effectiveFeatures: {} };
  const eff = oUsage.effectiveFeatures || {};
  const canWeeklyRec = !oUsage.isExpired && !!eff.offer_weekly_recurring;
  const canFeature = !oUsage.isExpired && !!eff.offer_featured_single;
  const existingDays = Array.isArray(offer.recurringDays) && offer.recurringDays.length ? offer.recurringDays.map(Number) : [0, 1, 2, 3, 4, 5, 6];
  const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const existing = document.getElementById('modalEditOffer');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'modalEditOffer';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:#FFF9FB;border-radius:20px;max-width:440px;width:100%;padding:18px;box-shadow:0 16px 40px rgba(0,0,0,0.28);border:1.5px solid #F3CBD9;max-height:90vh;overflow-y:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:15px;color:#491023;">✏️ تعديل العرض والجدولة</strong>
        <button type="button" onclick="document.getElementById('modalEditOffer').remove()" style="border:none;background:#F1F5F9;border-radius:50%;width:28px;height:28px;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <label style="font-size:11px;font-weight:800;">عنوان العرض:</label>
        <input id="edit_off_title" class="form-control" value="${offer.title || ''}" style="border-radius:10px;font-size:12px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label style="font-size:11px;font-weight:800;">سعر العرض:</label>
            <input id="edit_off_price" type="number" class="form-control" value="${offer.price || ''}" style="border-radius:10px;font-size:12px;">
          </div>
          <div>
            <label style="font-size:11px;font-weight:800;">السعر قبل الخصم:</label>
            <input id="edit_off_old" type="number" class="form-control" value="${offer.oldPrice || ''}" style="border-radius:10px;font-size:12px;">
          </div>
        </div>
        <label style="font-size:11px;font-weight:800;">موعد النشر (توقيت السعودية):</label>
        <input id="edit_off_start" type="datetime-local" class="form-control" value="${toCairoDatetimeLocal(offer.startAt)}" style="border-radius:10px;font-size:12px;">
        <label style="font-size:11px;font-weight:800;">تاريخ الانتهاء (توقيت السعودية):</label>
        <input id="edit_off_exp" type="datetime-local" class="form-control" value="${toCairoDatetimeLocal(offer.expiresAt)}" style="border-radius:10px;font-size:12px;">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:11px;padding-top:4px;">
          <label style="display:flex;align-items:center;gap:4px;cursor:pointer;">
            <input type="checkbox" id="edit_off_weekly" ${offer.weeklyRecurring ? 'checked' : ''} ${canWeeklyRec ? '' : 'disabled'} onchange="const w=document.getElementById('edit_off_weekly_days_wrap');if(w)w.style.display=this.checked?'flex':'none';">
            <span>🔁 تكرار أسبوعي ${canWeeklyRec ? '' : '🔒 PRO'}</span>
          </label>
          <label style="display:flex;align-items:center;gap:4px;cursor:pointer;">
            <input type="checkbox" id="edit_off_featured" ${offer.isFeatured ? 'checked' : ''} ${canFeature ? '' : 'disabled'}>
            <span>👑 عرض مميز وحيد ${canFeature ? '' : '🔒 PRO'}</span>
          </label>
        </div>
        ${canWeeklyRec ? `
          <div id="edit_off_weekly_days_wrap" style="display:${offer.weeklyRecurring ? 'flex' : 'none'};align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;background:#FFFDF9;border:1px dashed #E9B949;border-radius:10px;font-size:11px;">
            <span style="font-weight:800;color:#92400E;">أيام التكرار:</span>
            ${dayNames.map((dName, dIdx) => `
              <label style="display:inline-flex;align-items:center;gap:3px;cursor:pointer;background:white;padding:2px 7px;border-radius:8px;border:1px solid #FDE68A;">
                <input type="checkbox" class="edit-offer-day-cb" value="${dIdx}" ${existingDays.includes(dIdx) ? 'checked' : ''}>
                <span>${dName}</span>
              </label>
            `).join('')}
          </div>
        ` : ''}
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
          <button type="button" class="btn-glow-outline" style="padding:7px 14px;font-size:11.5px;" onclick="document.getElementById('modalEditOffer').remove()">إلغاء</button>
          <button type="button" class="btn-glow" style="padding:7px 16px;font-size:11.5px;" onclick="(function(){
            const weeklyChecked = !!document.getElementById('edit_off_weekly')?.checked;
            const daysChecked = weeklyChecked ? Array.from(document.querySelectorAll('.edit-offer-day-cb:checked')).map(el => Number(el.value)).filter(n => !isNaN(n)) : [];
            const featuredChecked = !!document.getElementById('edit_off_featured')?.checked;
            const payload = {
              salonId: '${salonId}',
              title: document.getElementById('edit_off_title').value.trim(),
              price: Number(document.getElementById('edit_off_price').value),
              oldPrice: Number(document.getElementById('edit_off_old').value),
              startAt: document.getElementById('edit_off_start').value || undefined,
              expiresAt: document.getElementById('edit_off_exp').value || null,
              weeklyRecurring: weeklyChecked,
              recurringDays: daysChecked,
              isFeatured: featuredChecked
            };
            document.getElementById('modalEditOffer').remove();
            editOfferApi('${offerId}', payload);
          })()">حفظ التعديلات ✅</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function openPackageSubscribersModal(pkgKey) {
  const existing = document.getElementById('modalPkgSubscribers');
  if (existing) existing.remove();
  const pkg = (state.packages || []).find(p => p.key === pkgKey || p.name === pkgKey);
  const subs = (state.salons || []).filter(s => (s.subscription?.plan || s.plan || 'free') === (pkg ? pkg.key : pkgKey));
  const modal = document.createElement('div');
  modal.id = 'modalPkgSubscribers';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:780px;width:100%;max-height:85vh;overflow-y:auto;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#491023;">👥 المشاغل المشتركة في باقة: ${pkg ? pkg.name : pkgKey} (${subs.length})</h3>
        <button type="button" onclick="document.getElementById('modalPkgSubscribers')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      ${subs.length === 0 ? `<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:12.5px;">لا توجد مشاغل مشتركة في هذه الباقة حالياً.</div>` : `
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:11px;text-align:center;">
            <thead>
              <tr style="background:#FFF1F5;color:#491023;">
                <th style="padding:7px;text-align:right;">اسم المشغل</th>
                <th style="padding:7px;">الباقة</th>
                <th style="padding:7px;">الحالة</th>
                <th style="padding:7px;">البداية</th>
                <th style="padding:7px;">الانتهاء</th>
                <th style="padding:7px;">الحجوزات</th>
                <th style="padding:7px;">الصور</th>
                <th style="padding:7px;">العروض</th>
                <th style="padding:7px;">إجراء</th>
              </tr>
            </thead>
            <tbody>
              ${subs.map(s => {
                const u = (state.salonSubscriptionsUsage && state.salonSubscriptionsUsage[s.id]) || {};
                const startTxt = u.startDate ? new Date(u.startDate).toLocaleDateString('ar-SA') : '—';
                const endTxt = u.endDate ? new Date(u.endDate).toLocaleDateString('ar-SA') : 'مفتوحة';
                return `
                  <tr style="border-bottom:1px solid #F4DCE4;">
                    <td style="padding:7px;text-align:right;font-weight:800;color:#2D0C1E;">${s.name}</td>
                    <td style="padding:7px;">${u.planName || (pkg ? pkg.name : pkgKey)}</td>
                    <td style="padding:7px;">
                      <span style="padding:2px 7px;border-radius:8px;font-weight:800;font-size:10px;${u.isExpired ? 'background:#FEE2E2;color:#B91C1C;' : 'background:#DCFCE7;color:#15803D;'}">
                        ${u.isExpired ? 'منتهي' : 'نشط'}
                      </span>
                    </td>
                    <td style="padding:7px;">${startTxt}</td>
                    <td style="padding:7px;">${endTxt}</td>
                    <td style="padding:7px;">${u.bookingsUsed || 0} / ${u.bookingsLimit === null ? '∞' : u.bookingsLimit}</td>
                    <td style="padding:7px;">${u.portfolioImagesUsed || 0} / ${u.portfolioImagesLimit ?? '—'}</td>
                    <td style="padding:7px;">${u.offersUsed || 0} / ${u.offersLimit ?? 0}</td>
                    <td style="padding:7px;">
                      <button type="button" class="btn-glow-outline" style="padding:3px 8px;font-size:10px;" onclick="document.getElementById('modalPkgSubscribers')?.remove(); state.ownerTab='salons'; renderOwnerDashboard();">
                        ملف المشغل
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
  document.body.appendChild(modal);
}

function openAdminPackageDetailsModal(pkgKey) {
  const existing = document.getElementById('modalAdminPkgDetails');
  if (existing) existing.remove();
  const pkg = (state.packages || []).find(p => p.key === pkgKey || p.name === pkgKey);
  if (!pkg) return;
  const eff = pkg.effectiveFeatures || {};
  const enabledDefs = (state.featureDefinitions || []).filter(f => eff[f.key]);
  const modal = document.createElement('div');
  modal.id = 'modalAdminPkgDetails';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.6);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:520px;width:100%;max-height:85vh;overflow-y:auto;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;font-size:16px;font-weight:900;color:${pkg.color || '#491023'};">تفاصيل باقة: ${pkg.name}</h3>
        <button type="button" onclick="document.getElementById('modalAdminPkgDetails')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <div style="font-size:12px;color:#491023;margin-bottom:8px;">${pkg.description || pkg.slogan || ''}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;background:#FFF8FA;padding:10px;border-radius:12px;margin-bottom:10px;">
        <div>السعر: <strong>${pkg.price} ${pkg.currency || 'ريال'}</strong></div>
        <div>المدة: <strong>${pkg.durationDays ? pkg.durationDays + ' يوم' : 'مفتوحة'}</strong></div>
        <div>الحجوزات: <strong>${pkg.maxMonthlyBookings === null ? 'غير محدود' : pkg.maxMonthlyBookings}</strong></div>
        <div>صور المعرض: <strong>${pkg.maxPortfolioImages}</strong></div>
        <div>العروض: <strong>${pkg.maxOffers}</strong></div>
        <div>العرض المميز: <strong>${pkg.maxFeaturedOffers || 0}</strong></div>
      </div>
      <strong style="font-size:11.5px;display:block;margin-bottom:4px;">المميزات المفعلة (${enabledDefs.length}):</strong>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:10.5px;margin-bottom:12px;">
        ${enabledDefs.map(f => `<div style="color:#15803D;">✅ ${f.label}</div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn-glow" style="flex:1;padding:8px;font-size:11.5px;" onclick="document.getElementById('modalAdminPkgDetails')?.remove(); openAdminEditPackageLimitsModal('${pkg.key}')">✏️ تعديل الباقة</button>
        <button type="button" class="btn-glow-outline" style="flex:1;padding:8px;font-size:11.5px;" onclick="document.getElementById('modalAdminPkgDetails')?.remove(); openPackageSubscribersModal('${pkg.key}')">👥 عرض المشاغل (${pkg.subscribersCount || 0})</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function collectAndReviewComparisonChanges() {
  const updatesMap = {};
  const summaryDiffs = [];
  const pkgsByKey = {};
  (state.packages || []).forEach(p => { pkgsByKey[p.key] = p; });

  document.querySelectorAll('.cmp-limit-input').forEach(inp => {
    const pkgKey = inp.getAttribute('data-pkg');
    const field = inp.getAttribute('data-field');
    const pkg = pkgsByKey[pkgKey];
    if (!pkg) return;
    const unlCb = inp.closest('td')?.querySelector('.cmp-limit-unl');
    const newVal = (unlCb && unlCb.checked) ? null : (inp.value === '' ? null : Number(inp.value));
    const oldVal = pkg[field] === undefined ? null : pkg[field];
    if (newVal !== oldVal) {
      if (!updatesMap[pkgKey]) updatesMap[pkgKey] = { key: pkgKey, changes: {} };
      updatesMap[pkgKey].changes[field] = newVal;
      summaryDiffs.push({
        pkgKey,
        pkgName: pkg.name,
        fieldLabel: field,
        oldVal: oldVal === null ? 'غير محدود' : oldVal,
        newVal: newVal === null ? 'غير محدود' : newVal,
        affectedCount: pkg.subscribersCount || 0
      });
    }
  });

  document.querySelectorAll('.cmp-feat-cb').forEach(cb => {
    const pkgKey = cb.getAttribute('data-pkg');
    const featKey = cb.getAttribute('data-feat');
    const pkg = pkgsByKey[pkgKey];
    if (!pkg) return;
    const oldBool = !!(pkg.effectiveFeatures && pkg.effectiveFeatures[featKey]);
    const newBool = cb.checked;
    if (oldBool !== newBool) {
      if (!updatesMap[pkgKey]) updatesMap[pkgKey] = { key: pkgKey, changes: {} };
      if (!updatesMap[pkgKey].changes.featureOverrides) updatesMap[pkgKey].changes.featureOverrides = {};
      updatesMap[pkgKey].changes.featureOverrides[featKey] = newBool;
      const def = (state.featureDefinitions || []).find(f => f.key === featKey);
      summaryDiffs.push({
        pkgKey,
        pkgName: pkg.name,
        fieldLabel: def ? def.label : featKey,
        oldVal: oldBool ? 'مفعلة' : 'معطلة',
        newVal: newBool ? 'مفعلة' : 'معطلة',
        affectedCount: pkg.subscribersCount || 0
      });
    }
  });

  const updates = Object.values(updatesMap);
  if (updates.length === 0) {
    showToast('لم يتم إجراء أي تغييرات للمراجعة', 'info');
    return;
  }
  openAdminPackageReviewModal(updates, summaryDiffs);
}

function openResetQueueModal(salonId, activeCount = 0) {
  const existing = document.getElementById('modalResetQueue');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'modalResetQueue';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.62);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:440px;width:100%;padding:18px;border:2px solid #F6DDE4;box-shadow:0 18px 44px rgba(0,0,0,0.25);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#491023;">🔄 إعادة ضبط الأدوار – Reset Queue</h3>
        <button type="button" onclick="document.getElementById('modalResetQueue')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <div style="background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:12px;padding:10px;margin-bottom:10px;font-size:11.5px;color:#92400E;font-weight:800;line-height:1.5;">
        ⚠️ سيتم إعادة ضبط تسلسل الأدوار للمشغل. تأكد من انتهاء أو معالجة الأدوار الحالية قبل المتابعة.
      </div>
      ${activeCount > 0 ? `
        <div style="background:#FEF2F2;border:1.5px solid #FECACA;border-radius:12px;padding:9px 10px;margin-bottom:10px;font-size:11px;color:#B91C1C;font-weight:800;">
          يوجد حالياً <strong>${activeCount}</strong> أدوار نشطة أو قيد الانتظار — لن يتم حذفها أو تغيير أرقام حجوزاتها، بل ستُغلق الدورة القديمة وتُفتح دورة جديدة للأدوار القادمة.
          <label style="display:flex;align-items:center;gap:6px;margin-top:6px;cursor:pointer;color:#7F1D1D;">
            <input type="checkbox" id="reset_q_force_cb">
            <span>أؤكد فتح دورة جديدة مع الإبقاء على الحجوزات الحالية كما هي</span>
          </label>
        </div>
      ` : ''}
      <div style="font-size:12px;font-weight:800;color:#2D0C1E;margin-bottom:6px;">اختر رقم البداية الجديد:</div>
      <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1.5px solid #F1D2DB;border-radius:12px;margin-bottom:8px;cursor:pointer;font-size:12px;font-weight:800;">
        <input type="radio" name="reset_q_mode" value="1" checked onchange="document.getElementById('reset_q_custom_wrap').style.display='none';">
        <span>البدء من رقم 1</span>
      </label>
      <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1.5px solid #F1D2DB;border-radius:12px;margin-bottom:8px;cursor:pointer;font-size:12px;font-weight:800;">
        <input type="radio" name="reset_q_mode" value="custom" onchange="document.getElementById('reset_q_custom_wrap').style.display='block';">
        <span>إدخال رقم بداية مخصص (مثلاً: 5، 10، 50، 100)</span>
      </label>
      <div id="reset_q_custom_wrap" style="display:none;margin-bottom:12px;">
        <input type="number" id="reset_q_custom_num" min="1" step="1" value="10" class="form-control" placeholder="أدخل رقماً صحيحاً موجباً (≥ 1)" style="border-radius:10px;font-size:12.5px;">
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn-glow" style="flex:1;padding:10px;border-radius:12px;font-size:12.5px;" onclick="submitResetQueueModal('${salonId}', ${activeCount})">
          تأكيد إعادة الضبط ✅
        </button>
        <button type="button" class="btn-glow-outline" style="padding:10px 16px;border-radius:12px;font-size:12.5px;" onclick="document.getElementById('modalResetQueue')?.remove()">
          إلغاء
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function submitResetQueueModal(salonId, activeCount) {
  const mode = document.querySelector('input[name="reset_q_mode"]:checked')?.value || '1';
  const startNum = mode === '1' ? 1 : Number(document.getElementById('reset_q_custom_num')?.value);
  if (!Number.isInteger(startNum) || startNum < 1) {
    showToast('يرجى إدخال رقم بداية صحيح موجب يبدأ من 1 فأعلى', 'danger');
    return;
  }
  const forceCb = document.getElementById('reset_q_force_cb');
  if (activeCount > 0 && forceCb && !forceCb.checked) {
    showToast('يرجى تأكيد خيار الإبقاء على الأدوار الحالية قبل المتابعة', 'warning');
    return;
  }
  const res = await resetSalonQueueApi(salonId, startNum, activeCount > 0);
  if (res) document.getElementById('modalResetQueue')?.remove();
}

function openAdminPackageReviewModal(pendingUpdates, summaryDiffs) {
  const existing = document.getElementById('modalAdminPkgReview');
  if (existing) existing.remove();
  window.__pendingPackageUpdates = pendingUpdates;
  const totalAffected = pendingUpdates.reduce((sum, u) => {
    const p = (state.packages || []).find(x => x.key === u.key);
    return sum + (p ? (p.subscribersCount || 0) : 0);
  }, 0);

  const modal = document.createElement('div');
  modal.id = 'modalAdminPkgReview';
  modal.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(30,10,20,0.68);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:560px;width:100%;max-height:88vh;overflow-y:auto;padding:18px;border:2px solid #F6DDE4;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#491023;">🔍 مراجعة التعديلات قبل الاعتماد</h3>
        <button type="button" onclick="document.getElementById('modalAdminPkgReview')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>

      <div style="background:#FFF8FA;border:1px solid #F1D2DB;border-radius:12px;padding:10px;margin-bottom:10px;font-size:11.5px;">
        <div>إجمالي المشاغل المرتبطة بالباقات المعدّلة: <strong style="color:#72082B;">${totalAffected} مشغل</strong></div>
        <div style="font-size:10.5px;color:var(--text-muted);margin-top:4px;">
          • زيادة الحدود تُطبق وتتيح الإضافة مباشرة • تقليل الحدود يحفظ البيانات القديمة ويمنع الإضافة الجديدة فوق الحد • تعديل الأسعار يطبق على الاشتراكات الجديدة والتجديدات فقط.
        </div>
      </div>

      <div style="max-height:200px;overflow-y:auto;border:1px solid #F1D2DB;border-radius:12px;padding:8px;margin-bottom:12px;font-size:11px;">
        ${summaryDiffs.map(d => `
          <div style="padding:5px 4px;border-bottom:1px dashed #F4DCE4;display:flex;justify-content:space-between;gap:8px;">
            <span><strong>${d.pkgName}</strong> — ${d.fieldLabel}</span>
            <span><span style="color:#B91C1C;">${d.oldVal}</span> ← <strong style="color:#15803D;">${d.newVal}</strong></span>
          </div>
        `).join('')}
      </div>

      <label style="display:block;font-size:11.5px;font-weight:800;margin-bottom:4px;">نطاق تطبيق التعديلات على المشاغل الحالية:</label>
      <select id="admin_pkg_apply_scope" class="form-control" style="border-radius:12px;margin-bottom:14px;font-size:11.5px;">
        <option value="immediate">تطبيق فوري على جميع المشاغل المرتبطة بهذه الباقة</option>
        <option value="on_renewal">تطبيق عند التجديد والاشتراكات الجديدة فقط (الاحتفاظ بشروط المشتركين الحاليين حتى التجديد)</option>
      </select>

      <div style="display:flex;gap:8px;">
        <button type="button" class="btn-glow" style="flex:1;padding:10px;border-radius:12px;font-size:12.5px;" onclick="confirmAndApplyPackageUpdates()">
          اعتماد وحفظ التغييرات ✅
        </button>
        <button type="button" class="btn-glow-outline" style="padding:10px 16px;border-radius:12px;font-size:12.5px;" onclick="document.getElementById('modalAdminPkgReview')?.remove()">
          إلغاء
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function confirmAndApplyPackageUpdates() {
  const updates = window.__pendingPackageUpdates || [];
  const scope = document.getElementById('admin_pkg_apply_scope')?.value || 'immediate';
  const res = await batchUpdateAdminPackagesApi(updates, scope);
  if (res) {
    document.getElementById('modalAdminPkgReview')?.remove();
    document.getElementById('modalAdminPkgLimits')?.remove();
  }
}

function openAdminEditPackageLimitsModal(pkgKey) {
  const existing = document.getElementById('modalAdminPkgLimits');
  if (existing) existing.remove();
  const pkg = (state.packages || []).find(p => p.key === pkgKey || p.name === pkgKey);
  if (!pkg) return;
  const eff = pkg.effectiveFeatures || {};
  const allDefs = state.featureDefinitions || [];
  const modal = document.createElement('div');
  modal.id = 'modalAdminPkgLimits';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.58);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:560px;width:100%;max-height:90vh;overflow-y:auto;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.22);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#491023;">تعديل بيانات وحدود باقة: ${pkg.name}</h3>
        <button type="button" onclick="document.getElementById('modalAdminPkgLimits')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <div>
          <label style="display:block;font-size:11px;font-weight:800;margin-bottom:3px;">اسم الباقة:</label>
          <input type="text" id="admin_pkg_name" class="form-control" value="${pkg.name || ''}" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:11px;font-weight:800;margin-bottom:3px;">السعر والعملة:</label>
          <div style="display:flex;gap:5px;">
            <input type="number" id="admin_pkg_price" class="form-control" min="0" value="${pkg.price ?? 0}" style="border-radius:10px;flex:1;">
            <input type="text" id="admin_pkg_currency" class="form-control" value="${pkg.currency || 'ريال'}" style="border-radius:10px;width:70px;">
          </div>
        </div>
        <div>
          <label style="display:block;font-size:11px;font-weight:800;margin-bottom:3px;">مدة الاشتراك بالأيام (فارغ=مفتوحة):</label>
          <input type="number" id="admin_pkg_duration" class="form-control" min="1" value="${pkg.durationDays !== null && pkg.durationDays !== undefined ? pkg.durationDays : ''}" placeholder="مفتوحة" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:11px;font-weight:800;margin-bottom:3px;">ترتيب الظهور والحالة:</label>
          <div style="display:flex;gap:5px;">
            <input type="number" id="admin_pkg_sort" class="form-control" min="1" value="${pkg.sortOrder || 1}" style="border-radius:10px;width:65px;">
            <select id="admin_pkg_active" class="form-control" style="border-radius:10px;flex:1;">
              <option value="true" ${pkg.isActive !== false ? 'selected' : ''}>نشطة</option>
              <option value="false" ${pkg.isActive === false ? 'selected' : ''}>غير نشطة</option>
            </select>
          </div>
        </div>
      </div>
      <label style="display:block;font-size:11px;font-weight:800;margin-bottom:3px;">وصف الباقة:</label>
      <input type="text" id="admin_pkg_desc" class="form-control" value="${pkg.description || pkg.slogan || ''}" style="border-radius:10px;margin-bottom:8px;">
      <label style="display:block;font-size:11px;font-weight:800;margin-bottom:3px;">النصوص التسويقية (سطر لكل ميزة):</label>
      <textarea id="admin_pkg_features_txt" rows="2" class="form-control" style="border-radius:10px;margin-bottom:10px;font-size:11px;">${(pkg.features || []).join('\n')}</textarea>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px;">
        <div>
          <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:2px;">حد الحجوزات (فارغ=∞):</label>
          <input type="number" id="admin_pkg_max_bk" class="form-control" min="0" value="${pkg.maxMonthlyBookings !== null && pkg.maxMonthlyBookings !== undefined ? pkg.maxMonthlyBookings : ''}" placeholder="غير محدود" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:2px;">حد العروض:</label>
          <input type="number" id="admin_pkg_max_off" class="form-control" min="0" value="${pkg.maxOffers ?? 0}" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:2px;">حد صور المعرض:</label>
          <input type="number" id="admin_pkg_max_pf" class="form-control" min="0" value="${pkg.maxPortfolioImages ?? 3}" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:2px;">حد الخدمات (فارغ=∞):</label>
          <input type="number" id="admin_pkg_max_srv" class="form-control" min="0" value="${pkg.maxServices !== null && pkg.maxServices !== undefined ? pkg.maxServices : ''}" placeholder="غير محدود" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:2px;">حد الموظفات (فارغ=∞):</label>
          <input type="number" id="admin_pkg_max_emp" class="form-control" min="0" value="${pkg.maxEmployees !== null && pkg.maxEmployees !== undefined ? pkg.maxEmployees : ''}" placeholder="غير محدود" style="border-radius:10px;">
        </div>
        <div>
          <label style="display:block;font-size:10.5px;font-weight:800;margin-bottom:2px;">العرض المميز:</label>
          <input type="number" id="admin_pkg_max_feat" class="form-control" min="0" value="${pkg.maxFeaturedOffers ?? 0}" style="border-radius:10px;">
        </div>
      </div>

      ${allDefs.length ? `
        <div style="font-size:11px;font-weight:800;margin-bottom:4px;">صلاحيات ومميزات الباقة:</div>
        <div style="max-height:130px;overflow-y:auto;border:1px solid #F1D2DB;border-radius:12px;padding:8px;margin-bottom:10px;display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${allDefs.map(f => `
            <label style="display:flex;align-items:center;gap:5px;font-size:10px;cursor:pointer;">
              <input type="checkbox" class="admin-pkg-feat-cb" data-key="${f.key}" ${eff[f.key] ? 'checked' : ''}>
              <span>${f.label}</span>
            </label>
          `).join('')}
        </div>
      ` : ''}
      <div style="display:flex;gap:6px;margin-bottom:12px;">
        <input type="text" id="admin_pkg_new_feat" class="form-control" placeholder="إضافة ميزة جديدة للباقة (اختياري)..." style="border-radius:10px;font-size:11px;">
      </div>
      <button type="button" class="btn-glow" style="width:100%;padding:10px;border-radius:12px;font-size:13px;" onclick="submitAdminPackageLimits('${pkg.key}')">
        مراجعة وحفظ التعديلات 🔍
      </button>
    </div>
  `;
  document.body.appendChild(modal);
}

function submitAdminPackageLimits(pkgKey) {
  const pkg = (state.packages || []).find(p => p.key === pkgKey);
  if (!pkg) return;
  const name = document.getElementById('admin_pkg_name')?.value?.trim();
  const price = Number(document.getElementById('admin_pkg_price')?.value);
  const currency = document.getElementById('admin_pkg_currency')?.value?.trim();
  const durRaw = document.getElementById('admin_pkg_duration')?.value;
  const sortOrder = Number(document.getElementById('admin_pkg_sort')?.value || 1);
  const isActive = document.getElementById('admin_pkg_active')?.value === 'true';
  const description = document.getElementById('admin_pkg_desc')?.value?.trim();
  const features = (document.getElementById('admin_pkg_features_txt')?.value || '').split('\n').map(x => x.trim()).filter(Boolean);
  const bkRaw = document.getElementById('admin_pkg_max_bk')?.value;
  const offRaw = document.getElementById('admin_pkg_max_off')?.value;
  const pfRaw = document.getElementById('admin_pkg_max_pf')?.value;
  const srvRaw = document.getElementById('admin_pkg_max_srv')?.value;
  const empRaw = document.getElementById('admin_pkg_max_emp')?.value;
  const featRaw = document.getElementById('admin_pkg_max_feat')?.value;
  const newFeatLabel = document.getElementById('admin_pkg_new_feat')?.value?.trim();

  const featureOverrides = {};
  const summaryDiffs = [];
  document.querySelectorAll('.admin-pkg-feat-cb').forEach(cb => {
    const fk = cb.getAttribute('data-key');
    featureOverrides[fk] = cb.checked;
    const oldBool = !!(pkg.effectiveFeatures && pkg.effectiveFeatures[fk]);
    if (oldBool !== cb.checked) {
      const def = (state.featureDefinitions || []).find(f => f.key === fk);
      summaryDiffs.push({ pkgKey, pkgName: pkg.name, fieldLabel: def ? def.label : fk, oldVal: oldBool ? 'مفعلة' : 'معطلة', newVal: cb.checked ? 'مفعلة' : 'معطلة', affectedCount: pkg.subscribersCount || 0 });
    }
  });

  const changes = {
    name,
    price,
    currency,
    durationDays: durRaw === '' ? null : Number(durRaw),
    sortOrder,
    isActive,
    description,
    features,
    maxMonthlyBookings: bkRaw === '' ? null : Number(bkRaw),
    maxOffers: Number(offRaw),
    maxPortfolioImages: Number(pfRaw),
    maxServices: srvRaw === '' ? null : Number(srvRaw),
    maxEmployees: empRaw === '' ? null : Number(empRaw),
    maxFeaturedOffers: Number(featRaw || 0),
    featureOverrides
  };
  if (newFeatLabel) {
    changes.addCustomFeature = { label: newFeatLabel, minPlan: pkgKey };
    summaryDiffs.push({ pkgKey, pkgName: pkg.name, fieldLabel: 'ميزة جديدة', oldVal: '—', newVal: newFeatLabel, affectedCount: pkg.subscribersCount || 0 });
  }
  const checkFields = [
    ['name', 'اسم الباقة'], ['price', 'السعر'], ['currency', 'العملة'], ['durationDays', 'المدة'],
    ['isActive', 'الحالة'], ['maxMonthlyBookings', 'الحجوزات'], ['maxOffers', 'العروض'],
    ['maxPortfolioImages', 'الصور'], ['maxServices', 'الخدمات'], ['maxEmployees', 'الموظفات']
  ];
  checkFields.forEach(([k, lbl]) => {
    if (JSON.stringify(pkg[k] ?? null) !== JSON.stringify(changes[k] ?? null)) {
      summaryDiffs.push({ pkgKey, pkgName: pkg.name, fieldLabel: lbl, oldVal: pkg[k] ?? 'غير محدود', newVal: changes[k] ?? 'غير محدود', affectedCount: pkg.subscribersCount || 0 });
    }
  });
  if (summaryDiffs.length === 0) {
    summaryDiffs.push({ pkgKey, pkgName: pkg.name, fieldLabel: 'تحديث بيانات الباقة', oldVal: 'الحالية', newVal: 'المحدثة', affectedCount: pkg.subscribersCount || 0 });
  }
  openAdminPackageReviewModal([{ key: pkgKey, changes }], summaryDiffs);
}

// =====================================================================
// MANUAL ADVANCE BOOKING & RESCHEDULE (RECEPTION)
// =====================================================================

window._manualBookingState = {
  salonId: null,
  dates: [],
  selectedIsoDate: '',
  selectedTime: '',
  busy: false
};

function getManualBookingSalonServices(salonId) {
  const salon = (state.salons || []).find(s => String(s.id) === String(salonId));
  const fromGlobal = (state.services || []).filter(s =>
    s &&
    (!s.salonId || String(s.salonId) === String(salonId)) &&
    s.available !== false &&
    s.isActive !== false &&
    s.status !== 'deleted' &&
    s.status !== 'inactive'
  );
  if (fromGlobal.length > 0) return fromGlobal;
  const fromSalon = (salon && Array.isArray(salon.services)) ? salon.services : [];
  return fromSalon.filter(s =>
    s &&
    s.available !== false &&
    s.isActive !== false &&
    s.status !== 'deleted' &&
    s.status !== 'inactive'
  );
}

function getManualBookingEligibleEmployees(salonId, selectedServiceIds) {
  const salon = (state.salons || []).find(s => String(s.id) === String(salonId));
  const globalEmps = (state.employees || []).filter(e =>
    e &&
    (!e.salonId || String(e.salonId) === String(salonId)) &&
    e.available !== false &&
    e.isActive !== false &&
    e.status !== 'deleted' &&
    e.status !== 'inactive'
  );
  const baseEmps = globalEmps.length > 0
    ? globalEmps
    : ((salon && Array.isArray(salon.employees)) ? salon.employees : []).filter(e =>
        e &&
        e.available !== false &&
        e.isActive !== false &&
        e.status !== 'deleted' &&
        e.status !== 'inactive'
      );
  const ids = Array.isArray(selectedServiceIds) ? selectedServiceIds.map(String) : [];
  if (ids.length === 0) return baseEmps;
  return baseEmps.filter(e => {
    if (!Array.isArray(e.serviceIds) || e.serviceIds.length === 0) return true;
    const empSet = new Set(e.serviceIds.map(String));
    return ids.some(id => empSet.has(id));
  });
}

function renderManualBookingServicesList(salonId, preserveSelection = true) {
  const cont = document.getElementById('mbServicesList');
  if (!cont) return [];
  const prevChecked = preserveSelection
    ? new Set(Array.from(document.querySelectorAll('.mb-service-cb:checked')).map(el => String(el.value)))
    : null;
  const services = getManualBookingSalonServices(salonId);
  if (!services.length) {
    cont.innerHTML = '<div style="font-size:12px;color:#8A526E;padding:6px;">لا توجد خدمات نشطة حالياً لهذا المشغل. أضف خدمة من قسم الخدمات أولاً.</div>';
    return [];
  }
  const hasPrev = prevChecked && prevChecked.size > 0;
  cont.innerHTML = services.map((sv, idx) => {
    const checked = hasPrev ? prevChecked.has(String(sv.id)) : (idx === 0);
    const dur = Number(sv.duration || sv.durationMinutes || 30);
    const imgHtml = sv.image
      ? `<img src="${sv.image}" alt="${sv.name}" style="width:32px;height:32px;border-radius:8px;object-fit:cover;flex-shrink:0;">`
      : `<div style="width:32px;height:32px;border-radius:8px;background:#FFF1F5;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;">${sv.emoji || '✨'}</div>`;
    return `
      <label class="mb-service-card" style="display:flex;align-items:center;gap:8px;background:${checked ? '#FFF0EA' : 'white'};border:1.5px solid ${checked ? '#FF5500' : '#F6DDE4'};border-radius:12px;padding:7px 10px;font-size:11.5px;font-weight:800;color:#2D0C1E;cursor:pointer;flex:1 1 calc(50% - 6px);min-width:190px;box-sizing:border-box;">
        <input type="checkbox" class="mb-service-cb" value="${sv.id}" ${checked ? 'checked' : ''} onchange="onManualBookingServicesChange('${salonId}')" style="accent-color:#FF5500;">
        ${imgHtml}
        <div style="min-width:0;flex:1;">
          <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${sv.name}</div>
          <div style="color:#FF5500;font-size:10.5px;">${dur} د • ${Number(sv.price || 0)} ر.س</div>
        </div>
      </label>
    `;
  }).join('');
  return Array.from(document.querySelectorAll('.mb-service-cb:checked')).map(el => el.value);
}

function renderManualBookingEmployeesSelect(salonId, selectedServiceIds) {
  const empSelect = document.getElementById('mbEmployeeSelect');
  const empHint = document.getElementById('mbEmployeeHint');
  if (!empSelect) return;
  const prevEmpId = empSelect.value || '';
  const eligible = getManualBookingEligibleEmployees(salonId, selectedServiceIds);
  const stillEligible = prevEmpId && eligible.some(e => String(e.id) === String(prevEmpId));
  const nextValue = stillEligible ? prevEmpId : '';
  empSelect.innerHTML = `
    <option value="" data-name="">أي موظفة متاحة</option>
    ${eligible.map(e => `<option value="${e.id}" data-name="${e.name}" ${String(e.id) === String(nextValue) ? 'selected' : ''}>${e.name}${e.role ? ` (${e.role})` : ''}</option>`).join('')}
  `;
  empSelect.value = nextValue;
  if (empHint) {
    if (selectedServiceIds.length > 0 && eligible.length === 0) {
      empHint.textContent = 'لا توجد موظفة مخصصة للخدمات المختارة حالياً — سيتم القبول بتوزيع المشغل (أي موظفة متاحة).';
      empHint.style.display = 'block';
    } else {
      empHint.style.display = 'none';
    }
  }
}

window.onManualBookingServicesChange = async function onManualBookingServicesChange(salonId) {
  const selectedIds = Array.from(document.querySelectorAll('.mb-service-cb:checked')).map(el => el.value);
  document.querySelectorAll('.mb-service-card').forEach(card => {
    const cb = card.querySelector('.mb-service-cb');
    const isChk = !!(cb && cb.checked);
    card.style.background = isChk ? '#FFF0EA' : 'white';
    card.style.borderColor = isChk ? '#FF5500' : '#F6DDE4';
  });
  renderManualBookingEmployeesSelect(salonId, selectedIds);
  await loadManualBookingSlots(salonId);
};

window.refreshManualBookingModalIfOpen = function refreshManualBookingModalIfOpen() {
  const modal = document.getElementById('modalManualBooking');
  const st = window._manualBookingState;
  if (!modal || !st || !st.salonId || st.busy) return;
  const selectedIds = renderManualBookingServicesList(st.salonId, true);
  renderManualBookingEmployeesSelect(st.salonId, selectedIds);
};

window.openManualBookingModal = async function openManualBookingModal(salonId) {
  const salon = (state.salons || []).find(s => String(s.id) === String(salonId))
    || (state.salons || [])[0];
  if (!salon) {
    showToast('تعذر العثور على بيانات المشغل', 'error');
    return;
  }

  window._manualBookingState = {
    salonId: salon.id,
    dates: [],
    selectedIsoDate: '',
    selectedTime: '',
    busy: false,
    slotsReqSeq: 0
  };

  let existing = document.getElementById('modalManualBooking');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'modalManualBooking';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(45,12,30,0.5);backdrop-filter:blur(5px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  overlay.innerHTML = `
    <div style="background:#FFFBF9;border:2px solid #F6DDE4;border-radius:26px;width:100%;max-width:560px;max-height:90vh;overflow-y:auto;padding:22px;box-shadow:0 24px 60px rgba(45,12,30,0.28);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1.5px solid #F6DDE4;padding-bottom:12px;">
        <div>
          <h3 style="margin:0;font-size:17px;font-weight:900;color:#2D0C1E;">✍️ إضافة حجز يدوي للمشغل</h3>
          <div style="font-size:11.5px;color:#8A526E;font-weight:700;margin-top:2px;">يرتبط الحجز مباشرة بجدول المواعيد ونظام الأدوار الفعلي</div>
        </div>
        <button type="button" onclick="document.getElementById('modalManualBooking')?.remove()" style="background:#FFF0F4;border:1px solid #F6DDE4;color:#63394D;width:32px;height:32px;border-radius:10px;cursor:pointer;font-weight:900;">✕</button>
      </div>

      <div id="mbErrorBanner" style="display:none;background:#FEF2F2;border:1.5px solid #FECACA;color:#B91C1C;border-radius:14px;padding:10px 12px;font-size:12px;font-weight:800;margin-bottom:12px;"></div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
        <div>
          <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">اسم العميلة *</label>
          <input id="mbCustomerName" type="text" placeholder="مثال: سارة العتيبي" style="width:100%;padding:9px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:12.5px;box-sizing:border-box;">
        </div>
        <div>
          <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">رقم الجوال *</label>
          <input id="mbCustomerPhone" type="tel" placeholder="05XXXXXXXX" style="width:100%;padding:9px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:12.5px;box-sizing:border-box;direction:ltr;text-align:right;">
        </div>
      </div>

      <div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <label style="font-size:11.5px;font-weight:800;color:#4B071D;">الخدمات المطلوبة *</label>
          <span id="mbTotalDurationLabel" style="font-size:10.5px;font-weight:800;color:#FF5500;"></span>
        </div>
        <div id="mbServicesList" style="display:flex;flex-wrap:wrap;gap:6px;max-height:145px;overflow-y:auto;padding:8px;background:#FFF4EE;border:1.5px solid #FED7AA;border-radius:14px;">
          <div style="font-size:11.5px;color:#8A526E;">جاري تحميل الخدمات النشطة...</div>
        </div>
      </div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">الموظفة المسؤولة (اختياري)</label>
        <select id="mbEmployeeSelect" onchange="loadManualBookingSlots('${salon.id}')" style="width:100%;padding:9px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:12.5px;background:white;">
          <option value="" data-name="">جاري تحميل الموظفات...</option>
        </select>
        <div id="mbEmployeeHint" style="display:none;margin-top:4px;font-size:10.5px;color:#B45309;font-weight:700;"></div>
      </div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:6px;">تاريخ الحجز المتاح *</label>
        <div id="mbDatesRow" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;">
          <div style="font-size:11.5px;color:#8A526E;">جاري تحميل الأيام المتاحة...</div>
        </div>
      </div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:6px;">الوقت المتاح *</label>
        <div id="mbSlotsGrid" style="display:flex;flex-wrap:wrap;gap:6px;max-height:130px;overflow-y:auto;padding:8px;background:#FFF9F7;border:1.5px solid #F6DDE4;border-radius:14px;">
          <div style="font-size:11.5px;color:#8A526E;">اختر اليوم أولاً...</div>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#4B071D;margin-bottom:4px;">ملاحظات إضافية (اختياري)</label>
        <input id="mbNotes" type="text" placeholder="أي ملاحظات خاصة بالعميلة أو الخدمة..." style="width:100%;padding:9px 12px;border-radius:12px;border:1.5px solid #F6DDE4;font-family:inherit;font-size:12.5px;box-sizing:border-box;">
      </div>

      <div style="display:flex;gap:10px;justify-content:flex-end;">
        <button type="button" class="btn-glow-outline" onclick="document.getElementById('modalManualBooking')?.remove()" style="padding:10px 18px;border-radius:16px;font-size:13px;font-weight:800;">إلغاء</button>
        <button id="mbSubmitBtn" type="button" class="btn-glow" onclick="submitManualBooking('${salon.id}')" style="flex:1;padding:10px 20px;border-radius:16px;font-size:13.5px;font-weight:900;cursor:pointer;">تأكيد وإضافة الحجز اليدوي ✅</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  if (typeof loadBackendState === 'function') {
    await loadBackendState();
  }
  const initialSelectedIds = renderManualBookingServicesList(salon.id, false);
  renderManualBookingEmployeesSelect(salon.id, initialSelectedIds);
  await loadManualBookingSlots(salon.id);
};

window.loadManualBookingSlots = async function loadManualBookingSlots(salonId) {
  const datesRow = document.getElementById('mbDatesRow');
  const slotsGrid = document.getElementById('mbSlotsGrid');
  const durLabel = document.getElementById('mbTotalDurationLabel');
  if (!datesRow || !slotsGrid) return;

  const selectedServices = Array.from(document.querySelectorAll('.mb-service-cb:checked')).map(el => el.value);
  const empSelect = document.getElementById('mbEmployeeSelect');
  const empId = empSelect ? empSelect.value : '';
  const empOpt = empSelect && empSelect.selectedIndex >= 0 ? empSelect.options[empSelect.selectedIndex] : null;
  const empName = (empOpt && empOpt.getAttribute('data-name')) || '';

  if (selectedServices.length === 0) {
    if (durLabel) durLabel.textContent = '';
    datesRow.innerHTML = '<div style="font-size:11.5px;color:#B45309;font-weight:700;">يرجى اختيار خدمة واحدة على الأقل لحساب المواعيد المتاحة.</div>';
    slotsGrid.innerHTML = '';
    return;
  }

  const reqSeq = ++window._manualBookingState.slotsReqSeq;
  datesRow.innerHTML = '<div style="font-size:11.5px;color:#8A526E;">جاري فحص التوافر الفعلي...</div>';
  slotsGrid.innerHTML = '<div style="font-size:11.5px;color:#8A526E;">جاري تحديث الأوقات المتاحة...</div>';
  try {
    const qs = new URLSearchParams({
      serviceIds: selectedServices.join(','),
      employeeId: empId,
      employeeName: empName
    });
    const res = await fetch(`/api/salons/${encodeURIComponent(salonId)}/available-slots?${qs.toString()}`, { cache: 'no-store' });
    const data = await res.json();
    if (reqSeq !== window._manualBookingState.slotsReqSeq) return;
    if (!res.ok || !data.ok) {
      datesRow.innerHTML = `<div style="font-size:11.5px;color:#B91C1C;">${data.message || data.error || 'تعذر جلب المواعيد'}</div>`;
      slotsGrid.innerHTML = '';
      return;
    }
    if (durLabel && data.durationMinutes) {
      durLabel.textContent = `المدة الإجمالية: ${data.durationMinutes} دقيقة`;
    }
    if (data.isClosed) {
      window._manualBookingState.dates = [];
      window._manualBookingState.selectedIsoDate = '';
      window._manualBookingState.selectedTime = '';
      datesRow.innerHTML = `<div style="width:100%;padding:10px 12px;border-radius:12px;background:#FEF2F2;border:1.5px solid #FECACA;color:#991B1B;font-size:12px;font-weight:800;">🔒 المشغل مغلق حاليًا ولا يمكن إضافة حجوزات حتى إعادة فتحه.</div>`;
      slotsGrid.innerHTML = '';
      const subBtn = document.getElementById('mbSubmitBtn');
      if (subBtn) subBtn.disabled = true;
      return;
    }
    const subBtn = document.getElementById('mbSubmitBtn');
    if (subBtn && !window._manualBookingState.busy) subBtn.disabled = false;

    const dates = data.dates || [];
    window._manualBookingState.dates = dates;

    const currentIso = window._manualBookingState.selectedIsoDate;
    const validCurrent = dates.find(d => d.isoDate === currentIso && !d.isClosedDay && !d.isEmpOff && d.availableCount > 0);
    const firstAvail = validCurrent || dates.find(d => !d.isClosedDay && !d.isEmpOff && d.availableCount > 0) || dates[0];

    window._manualBookingState.selectedIsoDate = firstAvail ? firstAvail.isoDate : '';
    window._manualBookingState.selectedTime = '';

    renderManualBookingDatesAndSlots();
  } catch (err) {
    if (reqSeq !== window._manualBookingState.slotsReqSeq) return;
    datesRow.innerHTML = '<div style="font-size:11.5px;color:#B91C1C;">حدث خطأ أثناء الاتصال بالخادم</div>';
    slotsGrid.innerHTML = '';
  }
};

window.renderManualBookingDatesAndSlots = function renderManualBookingDatesAndSlots() {
  const datesRow = document.getElementById('mbDatesRow');
  const slotsGrid = document.getElementById('mbSlotsGrid');
  if (!datesRow || !slotsGrid) return;

  const st = window._manualBookingState;
  datesRow.innerHTML = (st.dates || []).map(d => {
    const disabled = d.isClosedDay || d.isEmpOff || d.availableCount === 0;
    const active = d.isoDate === st.selectedIsoDate;
    return `
      <button type="button" ${disabled ? 'disabled' : ''} onclick="selectManualBookingDate('${d.isoDate}')"
        style="flex-shrink:0;padding:7px 11px;border-radius:12px;border:1.5px solid ${active ? '#FF5500' : '#F6DDE4'};background:${active ? '#FFF0EA' : disabled ? '#F3F4F6' : 'white'};color:${disabled ? '#9CA3AF' : active ? '#C94B00' : '#2D0C1E'};font-family:inherit;font-size:11px;font-weight:800;cursor:${disabled ? 'not-allowed' : 'pointer'};text-align:center;">
        <div>${d.label || d.isoDate}</div>
        <div style="font-size:9.5px;opacity:0.85;">${d.isClosedDay ? 'مغلق' : d.isEmpOff ? 'إجازة موظفة' : `${d.availableCount} متاح`}</div>
      </button>
    `;
  }).join('');

  const dayObj = (st.dates || []).find(d => d.isoDate === st.selectedIsoDate);
  const availSlots = dayObj ? (dayObj.slots || []).filter(s => s.available) : [];
  if (!availSlots.length) {
    slotsGrid.innerHTML = '<div style="font-size:11.5px;color:#B45309;font-weight:700;">لا توجد أوقات متاحة في هذا اليوم، جرّب اختيار يوم آخر.</div>';
    return;
  }

  if (!st.selectedTime || !availSlots.some(s => s.full === st.selectedTime)) {
    st.selectedTime = availSlots[0].full;
  }

  slotsGrid.innerHTML = availSlots.map(s => {
    const active = s.full === st.selectedTime;
    return `
      <button type="button" onclick="selectManualBookingSlot('${s.full}')"
        style="padding:6px 11px;border-radius:10px;border:1.5px solid ${active ? '#FF5500' : '#F6DDE4'};background:${active ? 'linear-gradient(135deg,#FF7A33,#FF5500)' : 'white'};color:${active ? 'white' : '#2D0C1E'};font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;">
        ${s.full}
      </button>
    `;
  }).join('');
};

window.selectManualBookingDate = function selectManualBookingDate(isoDate) {
  window._manualBookingState.selectedIsoDate = isoDate;
  window._manualBookingState.selectedTime = '';
  renderManualBookingDatesAndSlots();
};

window.selectManualBookingSlot = function selectManualBookingSlot(fullTime) {
  window._manualBookingState.selectedTime = fullTime;
  renderManualBookingDatesAndSlots();
};

window.submitManualBooking = async function submitManualBooking(salonId) {
  const st = window._manualBookingState;
  if (st.busy) return;

  const errEl = document.getElementById('mbErrorBanner');
  const showErr = (msg) => {
    if (errEl) {
      errEl.textContent = msg;
      errEl.style.display = 'block';
    }
  };
  if (errEl) errEl.style.display = 'none';

  const customerName = (document.getElementById('mbCustomerName')?.value || '').trim();
  const customerPhone = (document.getElementById('mbCustomerPhone')?.value || '').trim();
  const notes = (document.getElementById('mbNotes')?.value || '').trim();
  const empSelect = document.getElementById('mbEmployeeSelect');
  const employeeId = empSelect ? empSelect.value : '';
  const empOpt = empSelect && empSelect.selectedIndex >= 0 ? empSelect.options[empSelect.selectedIndex] : null;
  const employeeName = (empOpt && empOpt.getAttribute('data-name')) || '';
  const serviceIds = Array.from(document.querySelectorAll('.mb-service-cb:checked')).map(el => el.value);

  if (!customerName) return showErr('يرجى إدخال اسم العميلة');
  if (!customerPhone) return showErr('يرجى إدخال رقم الجوال');
  if (!serviceIds.length) return showErr('يرجى اختيار خدمة واحدة على الأقل');
  if (!st.selectedIsoDate || !st.selectedTime) return showErr('يرجى اختيار تاريخ ووقت متاحين');

  const dayObj = (st.dates || []).find(d => d.isoDate === st.selectedIsoDate);
  const submitBtn = document.getElementById('mbSubmitBtn');
  st.busy = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري حفظ الحجز...';
  }

  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        salonId,
        source: 'workshop_manual',
        kind: 'advance',
        customerName,
        customerPhone,
        serviceIds,
        employeeId: employeeId || null,
        employeeName: employeeName || '',
        isoDate: st.selectedIsoDate,
        date: dayObj ? dayObj.label : st.selectedIsoDate,
        time: st.selectedTime,
        notes
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      showErr(data.message || data.error || 'تعذر حفظ الحجز اليدوي');
      await loadManualBookingSlots(salonId);
      return;
    }

    document.getElementById('modalManualBooking')?.remove();
    showToast(`تمت إضافة الحجز اليدوي بنجاح (دور #${data.booking?.turnNumber || '—'}) ✅`, 'success');
    if (typeof loadBackendState === 'function') await loadBackendState();
    if (data.booking?.id) state.selectedReceptionItem = data.booking.id;
    if (typeof renderReceptionDashboard === 'function') renderReceptionDashboard();
  } catch (err) {
    showErr('حدث خطأ في الاتصال أثناء حفظ الحجز');
  } finally {
    st.busy = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'تأكيد وإضافة الحجز اليدوي ✅';
    }
  }
};

window._rescheduleState = {
  bookingId: null,
  salonId: null,
  dates: [],
  selectedIsoDate: '',
  selectedTime: '',
  busy: false
};

window.openRescheduleBookingModal = async function openRescheduleBookingModal(bookingId, salonId) {
  const existing = document.getElementById('modalRescheduleBooking');
  if (existing) existing.remove();

  const booking = (state.receptionBookings || []).find(b => String(b.id) === String(bookingId))
    || (state.myBookingsList || []).find(b => String(b.id) === String(bookingId));
  const salon = (state.salons || []).find(s => String(s.id) === String(salonId));
  const allEmps = Array.isArray(salon?.employees) && salon.employees.length ? salon.employees : (state.employees || []).filter(e => String(e.salonId) === String(salonId));
  const employees = allEmps.filter(e => e && e.status !== 'deleted' && e.status !== 'inactive' && e.isActive !== false);

  window._rescheduleState = {
    bookingId,
    salonId,
    dates: [],
    selectedIsoDate: booking?.isoDate || '',
    selectedTime: booking?.time || '',
    busy: false
  };

  const overlay = document.createElement('div');
  overlay.id = 'modalRescheduleBooking';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(45,12,30,0.5);backdrop-filter:blur(5px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;';
  overlay.innerHTML = `
    <div style="background:#FFFBF9;border:2px solid #BFDBFE;border-radius:26px;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;padding:22px;box-shadow:0 24px 60px rgba(45,12,30,0.28);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1.5px solid #EFF6FF;padding-bottom:10px;">
        <div>
          <h3 style="margin:0;font-size:16.5px;font-weight:900;color:#1E3A8A;">✏️ تعديل موعد الحجز</h3>
          <div style="font-size:11.5px;color:#475569;font-weight:700;">${booking ? `${booking.customerName || 'عميلة'} • ${booking.code || booking.id}` : ''}</div>
        </div>
        <button type="button" onclick="document.getElementById('modalRescheduleBooking')?.remove()" style="background:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;width:32px;height:32px;border-radius:10px;cursor:pointer;font-weight:900;">✕</button>
      </div>

      <div id="rsErrorBanner" style="display:none;background:#FEF2F2;border:1.5px solid #FECACA;color:#B91C1C;border-radius:14px;padding:10px 12px;font-size:12px;font-weight:800;margin-bottom:12px;"></div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#1E3A8A;margin-bottom:4px;">الموظفة</label>
        <select id="rsEmployeeSelect" onchange="loadRescheduleBookingSlots('${salonId}','${bookingId}')" style="width:100%;padding:9px 12px;border-radius:12px;border:1.5px solid #BFDBFE;font-family:inherit;font-size:12.5px;background:white;">
          <option value="أي موظفة متاحة" ${!booking?.employeeName || booking.employeeName === 'أي موظفة متاحة' ? 'selected' : ''}>أي موظفة متاحة</option>
          ${employees.map(e => `<option value="${e.name}" ${booking?.employeeName === e.name ? 'selected' : ''}>${e.name}</option>`).join('')}
        </select>
      </div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#1E3A8A;margin-bottom:6px;">اليوم الجديد *</label>
        <div id="rsDatesRow" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;"></div>
      </div>

      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#1E3A8A;margin-bottom:6px;">الوقت الجديد *</label>
        <div id="rsSlotsGrid" style="display:flex;flex-wrap:wrap;gap:6px;max-height:130px;overflow-y:auto;padding:8px;background:#F8FAFC;border:1.5px solid #BFDBFE;border-radius:14px;"></div>
      </div>

      <div style="margin-bottom:16px;">
        <label style="display:block;font-size:11.5px;font-weight:800;color:#1E3A8A;margin-bottom:4px;">سبب التعديل (اختياري)</label>
        <input id="rsReason" type="text" placeholder="مثال: طلب العميلة تغيير الموعد" style="width:100%;padding:9px 12px;border-radius:12px;border:1.5px solid #BFDBFE;font-family:inherit;font-size:12.5px;box-sizing:border-box;">
      </div>

      <div style="display:flex;gap:10px;">
        <button type="button" class="btn-glow-outline" onclick="document.getElementById('modalRescheduleBooking')?.remove()" style="padding:10px 18px;border-radius:16px;font-size:13px;font-weight:800;">إلغاء</button>
        <button id="rsSubmitBtn" type="button" class="btn-glow" onclick="submitRescheduleBooking('${bookingId}','${salonId}')" style="flex:1;padding:10px 20px;border-radius:16px;font-size:13.5px;font-weight:900;cursor:pointer;">حفظ الموعد الجديد ✅</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  await loadRescheduleBookingSlots(salonId, bookingId);
};

window.loadRescheduleBookingSlots = async function loadRescheduleBookingSlots(salonId, bookingId) {
  const datesRow = document.getElementById('rsDatesRow');
  const slotsGrid = document.getElementById('rsSlotsGrid');
  if (!datesRow || !slotsGrid) return;

  const booking = (state.receptionBookings || []).find(b => String(b.id) === String(bookingId))
    || (state.myBookingsList || []).find(b => String(b.id) === String(bookingId));
  const empName = document.getElementById('rsEmployeeSelect')?.value || booking?.employeeName || 'أي موظفة متاحة';
  const svcIds = (booking?.servicesList || []).map(s => s.id).filter(Boolean);

  datesRow.innerHTML = '<div style="font-size:11.5px;color:#64748B;">جاري التحقق من المواعيد المتاحة...</div>';
  const qs = new URLSearchParams({
    serviceIds: svcIds.join(','),
    employeeName: empName,
    excludeBookingId: bookingId
  });
  try {
    const res = await fetch(`/api/salons/${encodeURIComponent(salonId)}/available-slots?${qs.toString()}`);
    const data = await res.json();
    const dates = data.dates || [];
    window._rescheduleState.dates = dates;

    const currentIso = window._rescheduleState.selectedIsoDate;
    const valid = dates.find(d => d.isoDate === currentIso && !d.isClosedDay && !d.isEmpOff && d.availableCount > 0)
      || dates.find(d => !d.isClosedDay && !d.isEmpOff && d.availableCount > 0)
      || dates[0];
    window._rescheduleState.selectedIsoDate = valid ? valid.isoDate : '';
    renderRescheduleDatesAndSlots();
  } catch (err) {
    datesRow.innerHTML = '<div style="font-size:11.5px;color:#B91C1C;">تعذر جلب المواعيد</div>';
  }
};

window.renderRescheduleDatesAndSlots = function renderRescheduleDatesAndSlots() {
  const datesRow = document.getElementById('rsDatesRow');
  const slotsGrid = document.getElementById('rsSlotsGrid');
  if (!datesRow || !slotsGrid) return;
  const st = window._rescheduleState;

  datesRow.innerHTML = (st.dates || []).map(d => {
    const disabled = d.isClosedDay || d.isEmpOff || d.availableCount === 0;
    const active = d.isoDate === st.selectedIsoDate;
    return `
      <button type="button" ${disabled ? 'disabled' : ''} onclick="window._rescheduleState.selectedIsoDate='${d.isoDate}';window._rescheduleState.selectedTime='';renderRescheduleDatesAndSlots();"
        style="flex-shrink:0;padding:7px 11px;border-radius:12px;border:1.5px solid ${active ? '#2563EB' : '#BFDBFE'};background:${active ? '#EFF6FF' : disabled ? '#F3F4F6' : 'white'};color:${disabled ? '#9CA3AF' : active ? '#1D4ED8' : '#1E293B'};font-family:inherit;font-size:11px;font-weight:800;cursor:${disabled ? 'not-allowed' : 'pointer'};">
        <div>${d.label || d.isoDate}</div>
        <div style="font-size:9.5px;opacity:0.85;">${d.isClosedDay ? 'مغلق' : d.isEmpOff ? 'إجازة' : `${d.availableCount} متاح`}</div>
      </button>
    `;
  }).join('');

  const dayObj = (st.dates || []).find(d => d.isoDate === st.selectedIsoDate);
  const availSlots = dayObj ? (dayObj.slots || []).filter(s => s.available) : [];
  if (!availSlots.length) {
    slotsGrid.innerHTML = '<div style="font-size:11.5px;color:#B45309;font-weight:700;">لا توجد أوقات متاحة في هذا اليوم</div>';
    return;
  }
  if (!st.selectedTime || !availSlots.some(s => s.full === st.selectedTime)) {
    st.selectedTime = availSlots[0].full;
  }
  slotsGrid.innerHTML = availSlots.map(s => {
    const active = s.full === st.selectedTime;
    return `
      <button type="button" onclick="window._rescheduleState.selectedTime='${s.full}';renderRescheduleDatesAndSlots();"
        style="padding:6px 11px;border-radius:10px;border:1.5px solid ${active ? '#2563EB' : '#BFDBFE'};background:${active ? '#2563EB' : 'white'};color:${active ? 'white' : '#1E293B'};font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;">
        ${s.full}
      </button>
    `;
  }).join('');
};

window.submitRescheduleBooking = async function submitRescheduleBooking(bookingId, salonId) {
  const st = window._rescheduleState;
  if (st.busy) return;
  const errEl = document.getElementById('rsErrorBanner');
  if (errEl) errEl.style.display = 'none';

  if (!st.selectedIsoDate || !st.selectedTime) {
    if (errEl) { errEl.textContent = 'يرجى اختيار اليوم والوقت الجديد'; errEl.style.display = 'block'; }
    return;
  }

  const employeeName = document.getElementById('rsEmployeeSelect')?.value || undefined;
  const reason = (document.getElementById('rsReason')?.value || '').trim();
  const submitBtn = document.getElementById('rsSubmitBtn');
  st.busy = true;
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'جاري التعديل...'; }

  try {
    const res = await fetch(`/api/reception/bookings/${encodeURIComponent(bookingId)}/reschedule`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        salonId,
        isoDate: st.selectedIsoDate,
        time: st.selectedTime,
        employeeName,
        reason
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      if (errEl) { errEl.textContent = data.message || data.error || 'تعذر تعديل الموعد'; errEl.style.display = 'block'; }
      await loadRescheduleBookingSlots(salonId, bookingId);
      return;
    }
    document.getElementById('modalRescheduleBooking')?.remove();
    showToast(`تم تعديل الموعد بنجاح (دور #${data.booking?.turnNumber || '—'}) ✅`, 'success');
    if (typeof loadBackendState === 'function') await loadBackendState();
    if (typeof renderReceptionDashboard === 'function') renderReceptionDashboard();
  } catch (err) {
    if (errEl) { errEl.textContent = 'خطأ في الاتصال أثناء تعديل الموعد'; errEl.style.display = 'block'; }
  } finally {
    st.busy = false;
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'حفظ الموعد الجديد ✅'; }
  }
};

window.approveBookingAmendmentInReception = async function approveBookingAmendmentInReception(bookingId, salonId) {
  try {
    const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}/amend/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ salonId })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      showToast(data.error || 'تعذر اعتماد التعديل', 'danger');
      return;
    }
    state.bookingServiceIdx = 0;
    if (data.state && typeof applyServerState === 'function') {
      applyServerState(data.state);
    } else if (typeof syncInitialState === 'function') {
      await syncInitialState();
    }
    if (typeof renderAllViews === 'function') renderAllViews();
    showToast('تم اعتماد تعديل الحجز وتحديث الأسعار والموعد ✅', 'success');
  } catch (e) {
    showToast('حدث خطأ أثناء الاتصال بالخادم', 'danger');
  }
};

window.rejectBookingAmendmentInReception = async function rejectBookingAmendmentInReception(bookingId, salonId) {
  const reason = window.prompt('سبب رفض طلب التعديل (اختياري):', 'تعذر تنفيذ التعديل في الوقت المطلوب');
  if (reason === null) return;
  try {
    const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}/amend/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ salonId, reason })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      showToast(data.error || 'تعذر رفض التعديل', 'danger');
      return;
    }
    if (data.state && typeof applyServerState === 'function') {
      applyServerState(data.state);
    } else if (typeof syncInitialState === 'function') {
      await syncInitialState();
    }
    if (typeof renderAllViews === 'function') renderAllViews();
    showToast('تم رفض طلب التعديل مع الإبقاء على الحجز الأصلي', 'info');
  } catch (e) {
    showToast('حدث خطأ أثناء الاتصال بالخادم', 'danger');
  }
};
