// Mobile Application Renderer — Strict Visual Alignment with refrances ui ux
function renderHeaderCityOverlay() {
  const city = (state.selectedCity || 'الخرج').trim();
  if (city === 'الخرج') return '';
  return `<span style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:4px;padding:0 7px;box-sizing:border-box;border-radius:999px;background:linear-gradient(180deg,rgba(89,44,82,0.97) 0%,rgba(62,27,58,0.97) 100%);border:1.5px solid rgba(240,210,238,0.62);box-shadow:inset 0 1px 1px rgba(255,255,255,0.22),0 2px 6px rgba(0,0,0,0.28);direction:ltr;pointer-events:none;">
    <i class="fa-solid fa-location-dot" style="color:#FF8A00;font-size:11px;flex-shrink:0;"></i>
    <span style="color:#FFFFFF;font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1;">${city}</span>
    <i class="fa-solid fa-chevron-down" style="color:#FFFFFF;font-size:8px;opacity:0.9;flex-shrink:0;"></i>
  </span>`;
}

function getFilteredSalons() {
  const q = (state.salonSearchQuery || '').trim();
  return (state.salons || []).filter(s => {
    const cityMatch = s.city === state.selectedCity;
    if (!cityMatch) return false;
    const usage = state.salonSubscriptionsUsage && state.salonSubscriptionsUsage[s.id];
    const hasPublicDir = usage
      ? (!usage.isExpired && !!(usage.effectiveFeatures && usage.effectiveFeatures.public_directory_visibility))
      : (String(s.plan || 'free').toLowerCase() !== 'free');
    if (!q) return hasPublicDir;
    return s.name.includes(q) || (s.district || '').includes(q);
  });
}

function getSelectedServicesTotal() {
  const checked = (state.services || []).filter(x => x.checked);
  const srvSum = checked.reduce((acc, s) => acc + s.price, 0);
  const emp = (state.employees || []).find(e => e.name === state.selectedStaff && (e.salonId || 'taj_al_aroos') === (state.selectedSalonId || 'taj_al_aroos'));
  return srvSum + (emp ? emp.fee : 0);
}

function isCooldownActive() {
  return state.cooldownUntil && Date.now() < state.cooldownUntil;
}

function renderMobile() {
  const c = document.getElementById('mobileContent');
  if (!c) return;

  const header = document.getElementById('mobileHeader');
  const notch = document.querySelector('.phone-notch');
  const isSplash = state.mobileScreenName === 'splash';
  const hasUnifiedHeader = ['home', 'salons', 'favorites', 'detail', 'queue', 'gifts', 'bookings', 'more', 'offers'].includes(state.mobileScreenName);
  if (header) header.style.display = (isSplash || hasUnifiedHeader) ? 'none' : 'flex';
  if (notch) notch.style.display = hasUnifiedHeader ? 'none' : 'block';

// Advance welcome onboarding slide or enter home
function advanceWelcomeSlide() {
  if (state.splashSlideIdx === undefined) state.splashSlideIdx = 0;
  if (state.splashSlideIdx < 2) {
    state.splashSlideIdx++;
    renderMobile();
  } else {
    state.splashSlideIdx = 0;
    navMobile('home');
  }
}
window.advanceWelcomeSlide = advanceWelcomeSlide;

  // --------------------------------------------------------------------------
  // SCREEN 1: SPLASH / WELCOME SCREEN (Figma Frame 01: 01 · سيح — الترحيب)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'splash') {
    const currentIdx = (state.splashSlideIdx !== undefined && state.splashSlideIdx >= 0 && state.splashSlideIdx <= 2) ? state.splashSlideIdx : 0;
    const isLastSlide = currentIdx === 2;

    const welcomeSlides = [
      {
        titleWhite: 'مرحبًا بكِ في',
        titleOrange: 'سيح',
        subtitle: '— منظومة ذكية لخدمات مدينتك —'
      },
      {
        titleWhite: 'احجزي دوركِ في',
        titleOrange: 'المشاغل',
        subtitle: '— متابعة فورية لطابوركِ المباشر بدون انتظار —'
      },
      {
        titleWhite: 'فاجئي أحبابكِ بأجمل',
        titleOrange: 'هدية',
        subtitle: '— باقات وعروض حصرية من أرقى الصالونات —'
      }
    ];
    const slide = welcomeSlides[currentIdx];
    const bgSrc = currentIdx === 0
      ? 'assets/extracted/welcome_screen_full_figma.jpg'
      : 'assets/extracted/welcome_clean_bg.jpg';

    c.innerHTML = `
      <div style="position: relative; width: 100%; height: 100%; min-height: 100%; box-sizing: border-box; overflow: hidden; background: #5A354E; display: flex; flex-direction: column;">
        
        <!-- Full-Screen Figma Welcome Artwork (Cleanly cropped without black corners) -->
        <div style="position: relative; width: 100%; height: 100%; line-height: 0;">
          <img src="${bgSrc}" alt="${slide.titleWhite} ${slide.titleOrange}" style="width: 100%; height: 100%; object-fit: cover; display: block; transition: opacity 0.2s ease;">

          <!-- Top: ONLY the 'تخطي' (Skip) Button -->
          <div style="position: absolute; top: 14px; left: 14px; z-index: 30;">
            <button type="button" class="btn-welcome-skip" onclick="navMobile('home')"
              style="background: rgba(255, 255, 255, 0.22); border: 1px solid rgba(255, 255, 255, 0.45); color: white; border-radius: 16px; padding: 5px 14px; font-size: 12px; font-weight: 800; cursor: pointer; backdrop-filter: blur(8px); display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); transition: all 0.2s ease;"
              title="تخطي إلى الرئيسية" aria-label="تخطي">
              <span>تخطي</span>
              <i class="fa-solid fa-chevron-left" style="font-size: 10px;"></i>
            </button>
          </div>

          ${currentIdx > 0 ? `
            <!-- Dynamic Slide Text (Slide 1 & Slide 2 matching Slide 0 styling) -->
            <div style="position: absolute; top: 54.6%; left: 0; width: 100%; text-align: center; z-index: 20; direction: rtl; pointer-events: none; padding: 0 16px; box-sizing: border-box;">
              <h2 style="margin: 0; font-family: 'Cairo', 'Tajawal', sans-serif; font-size: 26px; font-weight: 900; color: #FFFFFF; text-shadow: 0 2px 10px rgba(0,0,0,0.55); line-height: 1.25;">
                ${slide.titleWhite} <span style="color: #FF8500; font-weight: 900; text-shadow: 0 3px 12px rgba(255, 110, 0, 0.8), 0 1px 3px rgba(0,0,0,0.6);">${slide.titleOrange}</span>
              </h2>
              <div style="width: 175px; height: 3px; margin: 6px auto 9px auto; background: radial-gradient(ellipse at center, #FFA63D 0%, #FF8000 50%, rgba(255, 128, 0, 0) 75%); border-radius: 50%; box-shadow: 0 0 10px rgba(255, 130, 0, 0.9);"></div>
              <p style="margin: 0; font-family: 'Tajawal', sans-serif; font-size: 13.5px; font-weight: 700; color: rgba(255, 255, 255, 0.95); text-shadow: 0 1px 5px rgba(0,0,0,0.6); letter-spacing: 0.3px;">
                ${slide.subtitle}
              </p>
            </div>
          ` : ''}

          <!-- Dynamic 3-Dot Interactive Pagination -->
          <div style="position: absolute; top: 73.8%; left: 0; width: 100%; display: flex; justify-content: center; align-items: center; gap: 8px; z-index: 25;">
            ${[0, 1, 2].map(idx => `
              <span onclick="event.stopPropagation(); state.splashSlideIdx = ${idx}; renderMobile();" title="صفحة ${idx + 1}"
                style="cursor: pointer; width: ${currentIdx === idx ? '22px' : '7px'}; height: 7px; border-radius: 5px; background: ${currentIdx === idx ? '#FF7A00' : 'rgba(255,255,255,0.7)'}; box-shadow: ${currentIdx === idx ? '0 0 10px rgba(255,122,0,0.95)' : 'none'}; transition: all 0.25s ease;"></span>
            `).join('')}
          </div>

          <!-- Interactive Action Button (التالي / ابدأ) using Figma Native 3D Button -->
          <button type="button" class="btn-welcome-next" onclick="advanceWelcomeSlide()"
            style="position: absolute; left: 8.0%; top: 81.0%; width: 84.0%; height: 9.4%; border: none; background: transparent; cursor: pointer; border-radius: 35px; z-index: 25; outline: none; transition: transform 0.15s ease; display: flex; align-items: center; justify-content: center;"
            onmousedown="this.style.transform='scale(0.97)'" onmouseup="this.style.transform='scale(1)'"
            title="${isLastSlide ? 'ابدأ' : 'التالي'}" aria-label="${isLastSlide ? 'ابدأ' : 'التالي'}">
            
            <span style="font-size: 21px; font-weight: 900; color: white; text-shadow: 0 1px 4px rgba(0,0,0,0.35); letter-spacing: 0.5px; margin-right: 24px;">
              ${isLastSlide ? 'ابدأ' : 'التالي'}
            </span>
          </button>
        </div>
      </div>
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 2: MOBILE HOME SCREEN (home_main.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'home') {
    c.innerHTML = `
      <!-- Unified Top Header & Twilight Skyline Hero (Figma Frame 02 Exact Asset with Interactive Buttons) -->
      <div class="home-hero-container" style="position: relative; width: 100%; overflow: hidden; margin-bottom: 2px; line-height: 0;">
        <img src="assets/extracted/home_header_hero_figma.jpg" alt="وجهتك الذكية لخدمات الجمال والترفيه في الخرج" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive 'الخرج' Location Button (Figma Image Exact Design) -->
        <button type="button" class="btn-home-header-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})" style="position: absolute; left: 2.5%; top: 4.5%; width: 22%; height: 18%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease; z-index: 5;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">${renderHeaderCityOverlay()}</button>

        <!-- Interactive 'SAYH I' Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 28%; top: 2.5%; width: 45%; height: 25%; cursor: pointer;"></div>

        <!-- Interactive Notifications Bell Button -->
        <button type="button" class="btn-home-header-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات" style="position: absolute; left: 85.5%; top: 4.5%; width: 12.5%; height: 19%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.93)'" onmouseup="this.style.transform='scale(1)'"></button>
      </div>

      <!-- Card 1: Salons & Spa Entry (Figma Frame 02 Exact Asset with Interactive Enter Button) -->
      <div class="glow-card" style="margin-top: 8px; padding: 0; overflow: hidden; cursor: pointer; position: relative; border-radius: 20px; border: none; box-shadow: 0 8px 24px rgba(180, 50, 90, 0.12), 0 0 16px rgba(255, 172, 19, 0.22);" onclick="navMobile('salons')">
        <img src="assets/extracted/home_card1_figma.png" alt="المشاغل والصالونات والـ SPA الذكية" style="width: 100%; height: auto; display: block; border-radius: 20px;">
        <!-- Interactive Clickable Button placed directly over visual 'دخول >' button -->
        <button type="button" class="home-enter-btn" onclick="event.stopPropagation(); navMobile('salons');" aria-label="دخول المشاغل والصالونات والـ SPA الذكية" title="دخول" style="position: absolute; top: 61%; left: 44.5%; width: 37.5%; height: 21%; border: none; background: transparent; cursor: pointer; border-radius: 18px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 14px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.12)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'"></button>
      </div>

      <!-- Luxury Entry Banner to Offers Marketplace (Zero duplication, 1-tap access) -->
      ${(() => {
        const liveCount = typeof getLiveEligibleOffers === 'function' ? getLiveEligibleOffers(true).filter(o => (o.city || (getOfferSalon(o) || {}).city) === state.selectedCity).length : 0;
        return `
          <div onclick="navMobile('offers')" style="margin: 10px 14px 0 14px; padding: 11px 14px; border-radius: 18px; background: linear-gradient(135deg, #3A1C35 0%, #5D253B 100%); color: #FFFFFF; display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; box-shadow: 0 8px 20px rgba(58, 28, 53, 0.22); border: 1px solid rgba(255, 224, 130, 0.35);">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 12px; background: var(--primary-gradient); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;">🏷️</div>
              <div>
                <div style="font-size: 13px; font-weight: 900; color: #FFE082;">عروض تستاهل التجربة ✨</div>
                <div style="font-size: 10.5px; color: rgba(255, 240, 246, 0.85);">${liveCount > 0 ? `${liveCount} عروض متاحة الآن في ${state.selectedCity}` : `استكشفي أحدث باقات وعروض ${state.selectedCity}`}</div>
              </div>
            </div>
            <span style="font-size: 11px; font-weight: 900; background: rgba(255,255,255,0.15); padding: 5px 10px; border-radius: 10px; white-space: nowrap;">اكتشفي ˂</span>
          </div>
        `;
      })()}

      <!-- Card 2: Coming Soon Teaser (Figma Frame 02 Exact Asset) -->
      <div class="glow-card" style="margin-top: 14px; padding: 0; overflow: hidden; cursor: default; position: relative; border-radius: 20px; border: none; box-shadow: 0 8px 24px rgba(60, 15, 45, 0.25), 0 0 16px rgba(255, 172, 19, 0.15);" onclick="showToast('قسم مخصص للإطلاقات القادمة قريباً بإذن الله ⏳', 'info')">
        <img src="assets/extracted/home_card2_figma.png" alt="أقسام قادمة قريباً" style="width: 100%; height: auto; display: block; border-radius: 20px;">
      </div>

      <!-- Intentional Calming Pink Breathing Space before Bottom Navigation (Figma Spec 74-2: gap 79px) -->
      <div style="height: 48px;"></div>
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 3: SALONS DIRECTORY (salons_list.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'salons') {
    const salons = getFilteredSalons();
    c.innerHTML = `
      <!-- Unified Top Header & Spa Hero Banner (Figma Frame 03 Exact Asset with Interactive Buttons) -->
      <div class="salons-hero-container" style="position: relative; width: 100%; overflow: hidden; margin-bottom: 6px; line-height: 0;">
        <img src="assets/extracted/salons_header_banner_figma.jpg" alt="المشاغل والصالونات النسائية الذكية" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive 'الخرج' Location Button (Figma Image Exact Design) -->
        <button type="button" class="btn-salons-header-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})" style="position: absolute; left: 2.5%; top: 4.5%; width: 22%; height: 18%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease; z-index: 5;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">${renderHeaderCityOverlay()}</button>

        <!-- Interactive 'SAYH I' Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 28%; top: 2%; width: 45%; height: 26%; cursor: pointer;"></div>

        <!-- Interactive Notifications Bell Button -->
        <button type="button" class="btn-salons-header-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات" style="position: absolute; left: 85.5%; top: 4.5%; width: 12.5%; height: 19%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.93)'" onmouseup="this.style.transform='scale(1)'"></button>
      </div>

      <!-- Search Filter Bar (Preserving Search & Empty-State Task) -->
      <div style="padding: 8px 14px 2px 14px;">
        <div style="position: relative;">
          <input type="text" class="form-control" value="${state.salonSearchQuery}" placeholder="ابحثي باسم المشغل أو الحي في ${state.selectedCity}..." oninput="state.salonSearchQuery = this.value; renderMobile();" style="padding-right: 34px; border-radius: 20px; background: rgba(255,255,255,0.92); font-size: 12px;">
          <i class="fa-solid fa-magnifying-glass" style="position: absolute; right: 12px; top: 11px; color: var(--primary); font-size: 13px;"></i>
        </div>
      </div>

      ${salons.length === 0 ? `
        <div class="glow-card" style="text-align: center; padding: 28px 16px;">
          <div style="font-size: 36px; margin-bottom: 8px;">🏙️</div>
          <h4 style="font-size: 14px; font-weight: 900; color: var(--text-heading);">لا توجد مشاغل في ${state.selectedCity} حالياً</h4>
          <p style="font-size: 11.5px; color: var(--text-muted); margin: 6px 0 14px 0;">يمكنك تسجيل مشغل جديد في هذه المدينة من لوحة الإدارة، أو اختيار مدينة أخرى.</p>
          <button class="btn-glow-outline" onclick="openCityModal()">تغيير المدينة 📍</button>
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${salons.map(s => {
            const figmaCardMap = {
              taj_al_aroos: 'assets/extracted/salon_card_taj_figma.png',
              qasr_zumurrud: 'assets/extracted/salon_card_qasr_figma.png',
              jamilati: 'assets/extracted/salon_card_jamilati_figma.png',
              mirat_sharq: 'assets/extracted/salon_card_mirat_figma.png'
            };
            const figmaCardImg = figmaCardMap[s.id];

            if (figmaCardImg) {
              return `
                <div class="salon-card-figma glow-card" style="margin: 6px 14px; padding: 0; overflow: hidden; cursor: pointer; position: relative; border-radius: 20px; border: none; box-shadow: 0 4px 16px rgba(180, 50, 90, 0.08), 0 0 12px rgba(255, 172, 19, 0.15);" onclick="selectSalonToBook('${s.id}')">
                  <img src="${figmaCardImg}" alt="${s.name}" style="width: 100%; height: auto; display: block; border-radius: 20px;">
                  <!-- Interactive Clickable 'حجز' Button -->
                  <button type="button" class="btn-glow btn-salon-booking-action" onclick="event.stopPropagation(); selectSalonToBook('${s.id}')" aria-label="حجز في ${s.name}" title="حجز في ${s.name}" style="position: absolute; left: 4.2%; top: 34%; width: 22%; height: 32%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
                    <span class="sr-only" style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0;">حجز</span>
                  </button>
                </div>
              `;
            }

            return `
              <div class="glow-card" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; margin: 6px 14px;" onclick="selectSalonToBook('${s.id}')">
                <div style="position: relative; width: 105px; height: 68px; flex-shrink: 0;">
                  <img src="${s.image}" style="width: 100%; height: 100%; border-radius: 14px; object-fit: cover; box-shadow: 0 3px 10px rgba(0,0,0,0.08);">
                  ${!s.hasEmbeddedBadge && s.badge ? `
                    <div style="position: absolute; top: -4px; right: -4px; width: 24px; height: 24px; border-radius: 50%; background: #2D0C1E; color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; border: 1.5px solid #FF9018;">
                      ${s.badge}
                    </div>
                  ` : ''}
                </div>

                <div style="flex: 1; min-width: 0; text-align: right; padding: 0 8px;">
                  <h4 style="font-size: 15px; font-weight: 900; color: #2D0C1E;">${s.name}</h4>
                  <div style="font-size: 11.5px; color: var(--text-body); font-weight: 700; display: flex; align-items: center; gap: 4px; margin-top: 3px;">
                    <i class="fa-solid fa-location-dot" style="color: var(--primary); font-size: 11px;"></i>
                    <span>${s.city}</span>
                    ${s.district ? `<span style="color: var(--text-muted); font-size: 10.5px;">• ${s.district}</span>` : ''}
                  </div>
                </div>

                <!-- Crisp Vertical Divider Line matching Image 1 exactly -->
                <div style="width: 1.5px; height: 38px; background: rgba(74, 21, 40, 0.45); border-radius: 1px; margin: 0 8px; flex-shrink: 0;"></div>

                <!-- 3D Glossy Pill Booking Button shifted slightly to the right (inwards) per user request -->
                <div style="display: flex; align-items: center; justify-content: center; margin: 0 4px 0 10px; flex-shrink: 0;">
                  <button type="button" class="btn-salon-booking-pill" style="background: none; border: none; padding: 0; cursor: pointer; outline: none; transition: transform 0.15s ease, filter 0.15s ease; display: block;" onclick="event.stopPropagation(); selectSalonToBook('${s.id}')" aria-label="حجز في ${s.name}" title="حجز في ${s.name}" onmouseenter="this.style.filter='drop-shadow(0 0 8px rgba(255, 120, 0, 0.7))'" onmouseleave="this.style.filter='none'" onmousedown="this.style.transform='scale(0.93)'" onmouseup="this.style.transform='scale(1)'">
                    <img src="assets/extracted/salon_booking_btn_pill_transparent.png" alt="حجز" style="height: 34px; width: auto; display: block;">
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div style="text-align: center; margin: 14px 0 24px 0; display: flex; justify-content: center;">
          <button type="button" class="btn-salons-more" onclick="showToast('تم عرض جميع المشاغل المعتمدة (${salons.length}) حسب أولوية الباقات PRO -> VIP -> Plus 🌸', 'info')" style="background: none; border: none; padding: 0; cursor: pointer; outline: none; transition: all 0.2s ease; display: inline-block;" onmouseenter="this.style.filter='drop-shadow(0 0 10px rgba(255, 172, 19, 0.6))'" onmouseleave="this.style.filter='none'" onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
            <img src="assets/extracted/salon_btn_more_figma.png" alt="عرض المزيد" style="width: 195px; height: auto; display: block;">
          </button>
        </div>
      `}
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 4 & 6 & 7: SALON DETAIL, PORTFOLIO, SERVICES & DUAL BOOKING ENGINE
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'detail') {
    const s = state.salons.find(x => x.id === state.selectedSalonId) || state.salons[0];
    const isFav = state.favorites.includes(s.id);
    const checkedServices = state.services.filter(x => x.checked);
    const totalPrice = getSelectedServicesTotal();
    const portfolioPhotos = [
      'assets/extracted/salon_gallery_main.jpg',
      'assets/extracted/salon_taj_al_aroos.jpg',
      'assets/extracted/salon_qasr_zumurrud.jpg',
      'assets/extracted/salon_mirat_sharq.jpg',
      'assets/extracted/salon_jamilati.jpg',
      'assets/extracted/home_spa_banner.jpg'
    ];

    c.innerHTML = `
      <!-- 1. Detail Screen Unified Header (Figma Exact Asset with Interactive Buttons) -->
      <div class="detail-header-container" style="position: relative; width: 100%; overflow: hidden; line-height: 0; background: #2A091A; margin-bottom: 6px;">
        <img src="assets/extracted/detail_header_figma.png" alt="سيح" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive Back Arrow Button -->
        <button type="button" class="btn-detail-back" onclick="goBackMobile()" aria-label="الرجوع" title="الرجوع" style="position: absolute; left: 1.4%; top: 12.3%; width: 8.2%; height: 73.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الرجوع</span>
        </button>

        <!-- Interactive Al-Kharj Location Button -->
        <button type="button" class="btn-detail-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})" style="position: absolute; left: 11.9%; top: 16.9%; width: 20.9%; height: 66.2%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          ${renderHeaderCityOverlay()}
          <span class="sr-only">اختيار المدينة</span>
        </button>

        <!-- Interactive SAYH Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 36.8%; top: 7.7%; width: 45.7%; height: 84.6%; cursor: pointer;"></div>

        <!-- Interactive Notification Bell Button -->
        <button type="button" class="btn-detail-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات" style="position: absolute; left: 89.1%; top: 12.3%; width: 9.3%; height: 73.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الإشعارات</span>
        </button>
      </div>

      <!-- 2. Salon Profile Card (Figma Exact Asset with Interactive Heart, Location, and Call Buttons) -->
      <div class="detail-card-container glow-card" style="position: relative; margin: 4px 12px 8px 12px; padding: 0; overflow: hidden; border-radius: 24px; border: none; box-shadow: 0 4px 16px rgba(180, 50, 90, 0.08), 0 0 12px rgba(255, 172, 19, 0.15); line-height: 0;">
        <img src="assets/extracted/detail_salon_card_figma.jpg" alt="${s.name}" style="width: 100%; height: auto; display: block; border-radius: 24px;">

        <!-- Interactive Heart Favorite Button -->
        <button type="button" class="btn-detail-fav" onclick="toggleSalonFavorite('${s.id}')" aria-label="${isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" title="${isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" style="position: absolute; left: 3.3%; top: 9.3%; width: 8.2%; height: 21.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(225, 29, 72, 0.8)'" onmouseleave="this.style.boxShadow='none'" onmousedown="this.style.transform='scale(0.9)'" onmouseup="this.style.transform='scale(1)'">
          ${isFav ? '<i class="fa-solid fa-heart" style="color: #E11D48; font-size: 14px; filter: drop-shadow(0 0 4px rgba(225,29,72,0.8));"></i>' : '<span class="sr-only">المفضلة</span>'}
        </button>

        <!-- Interactive Location 'الموقع' Button (Direct Google Maps Launch) -->
        <button type="button" class="btn-detail-location" onclick="openSalonLocation(${s.lat || 24.1485}, ${s.lng || 47.3090}, '${s.mapUrl || ''}', '${s.name}', '${s.district || ''}', '${s.city || ''}')" aria-label="الموقع" title="عرض موقع ${s.name} على خرائط Google 📍" style="position: absolute; left: 59.2%; top: 65.3%; width: 18.4%; height: 22.3%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الموقع</span>
        </button>

        <!-- Interactive Call 'اتصال' Button (Direct Native tel: Dialer Launch) -->
        <button type="button" class="btn-detail-call" onclick="callSalonPhone('${s.phone || '0551100221'}', '${s.name}')" aria-label="اتصال" title="اتصال بمشغل ${s.name} (${s.phone || '0551100221'}) 📞" style="position: absolute; left: 79.0%; top: 65.3%; width: 18.4%; height: 22.3%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">اتصال</span>
        </button>
      </div>

      ${(s.isTemporarilyClosed || s.isOpen === false) ? `
        <div id="customerSalonClosedBanner" style="margin: 4px 12px 8px 12px; padding: 10px 14px; border-radius: 16px; background: #FEF2F2; border: 1.5px solid #FECACA; color: #991B1B; font-size: 12px; font-weight: 900; text-align: center;">
          🔴 استقبال مغلق مؤقتًا — المشغل مغلق مؤقتًا ولا يستقبل حجوزات حاليًا
        </div>
      ` : ''}

      ${(() => {
        const selOffer = state.selectedOfferId ? (state.offers || []).find(o => o.id === state.selectedOfferId && o.salonId === s.id && o.isLiveNow !== false) : null;
        if (!selOffer) return '';
        const disc = selOffer.discountPercent || (selOffer.oldPrice > selOffer.price ? Math.round(((selOffer.oldPrice - selOffer.price) / selOffer.oldPrice) * 100) : 0);
        const srvList = Array.isArray(selOffer.services) ? selOffer.services : [];
        return `
          <div id="selectedOfferDetailBanner" class="glow-card" style="margin: 4px 12px 8px 12px; padding: 12px; background: linear-gradient(135deg, #FFF8FA, #FFFBEB); border: 1.5px solid #F59E0B; border-radius: 16px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <div style="font-size: 11px; font-weight: 800; color: #B45309;">🏷️ تفاصيل العرض المختار ${disc > 0 ? `• خصم ${disc}%` : ''}</div>
                <div style="font-size: 14px; font-weight: 900; color: #2D0C1E; margin-top: 2px;">${selOffer.isFeatured ? '⭐ ' : ''}${selOffer.title}</div>
                ${selOffer.description ? `<div style="font-size: 11.5px; color: var(--text-muted); margin-top: 3px;">${selOffer.description}</div>` : ''}
                ${srvList.length ? `<div style="font-size: 11px; color: #72082B; margin-top: 4px; font-weight: 700;">الخدمات المشمولة: ${srvList.join(' • ')}</div>` : ''}
                ${selOffer.expiresAt ? `<div style="font-size: 10.5px; color: #059669; margin-top: 3px; font-weight: 700;">ينتهي في: ${new Date(selOffer.expiresAt).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })}</div>` : ''}
              </div>
              <div style="text-align: left; flex-shrink: 0;">
                <div style="font-size: 15px; font-weight: 900; color: var(--primary);">${selOffer.price} ريال</div>
                ${selOffer.oldPrice && Number(selOffer.oldPrice) > Number(selOffer.price) ? `<div style="font-size: 11px; text-decoration: line-through; color: #94A3B8;">${selOffer.oldPrice} ريال</div>` : ''}
                <button type="button" onclick="state.selectedOfferId = null; renderMobile();" style="margin-top:4px; border:none; background:#F1F5F9; color:#475569; border-radius:8px; padding:2px 7px; font-size:10px; cursor:pointer;">إخفاء</button>
              </div>
            </div>
          </div>
        `;
      })()}

      ${(() => {
        const salonLiveOffers = typeof getLiveEligibleOffers === 'function'
          ? getLiveEligibleOffers(true).filter(o => o.salonId === s.id && o.id !== state.selectedOfferId)
          : (state.offers || []).filter(o => o && o.salonId === s.id && o.isLiveNow !== false && o.active !== false && o.status === 'active' && o.id !== state.selectedOfferId);
        if (!salonLiveOffers.length || s.isTemporarilyClosed || s.isOpen === false) return '';
        return `
          <div id="salonDetailOffersSection" style="margin: 4px 12px 8px 12px;">
            <div style="font-size: 12px; font-weight: 900; color: #491023; margin-bottom: 6px; display:flex; align-items:center; justify-content:space-between;">
              <span>🏷️ العروض المتاحة في ${s.name} (${salonLiveOffers.length})</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${salonLiveOffers.map(o => {
                const disc = o.discountPercent || (o.oldPrice > o.price ? Math.round(((o.oldPrice - o.price) / o.oldPrice) * 100) : 0);
                return `
                  <div class="glow-card" onclick="typeof openOfferDetailsModal === 'function' ? openOfferDetailsModal('${o.id}') : null" style="margin:0; padding:10px 12px; border-radius:14px; background:linear-gradient(135deg, #FFF8FA 0%, #FFFDF7 100%); border:1.5px solid #F4C6D7; display:flex; justify-content:space-between; align-items:center; gap:8px; cursor:pointer;">
                    <div style="min-width:0;">
                      <div style="font-size:12.5px; font-weight:900; color:#2D0C1E;">${o.isFeatured ? '⭐ ' : ''}${o.title} ${disc > 0 ? `<span style="font-size:10px; background:#FEE2E2; color:#B91C1C; padding:1px 6px; border-radius:8px; margin-right:4px;">-${disc}%</span>` : ''}</div>
                      ${o.description ? `<div style="font-size:10.5px; color:var(--text-muted); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${o.description}</div>` : ''}
                    </div>
                    <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                      <div style="text-align:left;">
                        <div style="font-size:13px; font-weight:900; color:var(--primary);">${o.price} ر.س</div>
                        ${Number(o.oldPrice) > Number(o.price) ? `<div style="font-size:10px; text-decoration:line-through; color:#94A3B8;">${o.oldPrice}</div>` : ''}
                      </div>
                      <button type="button" class="btn-glow" style="padding:5px 10px; font-size:10.5px; border-radius:10px;" onclick="event.stopPropagation(); typeof openOfferDetailsModal === 'function' ? openOfferDetailsModal('${o.id}') : null">احجز العرض</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      })()}

      <!-- 3. Functional Segmented Tabs (Services / Gallery / Info - Figma Exact Asset) -->
      <div class="detail-tabs-container" style="position: relative; margin: 4px 12px 10px 12px; line-height: 0;">
        <img src="assets/extracted/detail_tabs_figma.png" alt="أقسام المشغل" style="width: 100%; height: auto; display: block; border-radius: 24px;">

        <!-- Active Tab Dynamic Glow Overlay if Gallery or Info is selected -->
        ${state.salonDetailTab === 'gallery' ? `
          <div style="position: absolute; left: 34.9%; top: 9.4%; width: 28.9%; height: 81.2%; background: linear-gradient(180deg, #FFAC13 0%, #FF4900 100%); border-radius: 20px; box-shadow: 0 0 12px rgba(255, 172, 19, 0.85); display: flex; align-items: center; justify-content: center; color: white; font-size: 11.5px; font-weight: 900; pointer-events: none; gap: 5px;">
            <i class="fa-regular fa-image"></i> معرض الأعمال
          </div>
        ` : state.salonDetailTab === 'info' ? `
          <div style="position: absolute; left: 1.0%; top: 9.4%; width: 32.9%; height: 81.2%; background: linear-gradient(180deg, #FFAC13 0%, #FF4900 100%); border-radius: 24px; box-shadow: 0 0 12px rgba(255, 172, 19, 0.85); display: flex; align-items: center; justify-content: center; color: white; font-size: 11.5px; font-weight: 900; pointer-events: none; gap: 5px;">
            <i class="fa-solid fa-circle-info"></i> معلومات المشغل
          </div>
        ` : ''}

        <!-- Interactive 'معلومات المشغل' Button -->
        <button type="button" class="btn-tab-info" onclick="state.salonDetailTab = 'info'; renderMobile();" aria-label="معلومات المشغل" title="معلومات المشغل" style="position: absolute; left: 1.0%; top: 9.4%; width: 32.9%; height: 81.2%; border: none; background: transparent; cursor: pointer; border-radius: 24px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.6)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">معلومات المشغل</span>
        </button>

        <!-- Interactive 'معرض الأعمال' Button -->
        <button type="button" class="btn-tab-gallery" onclick="state.salonDetailTab = 'gallery'; renderMobile();" aria-label="معرض الأعمال" title="معرض الأعمال" style="position: absolute; left: 34.9%; top: 9.4%; width: 28.9%; height: 81.2%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.6)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">معرض الأعمال</span>
        </button>

        <!-- Interactive 'الخدمات والأسعار' Button -->
        <button type="button" class="btn-tab-services" onclick="state.salonDetailTab = 'services'; renderMobile();" aria-label="الخدمات والأسعار" title="الخدمات والأسعار" style="position: absolute; left: 65.1%; top: 9.4%; width: 33.7%; height: 81.2%; border: none; background: transparent; cursor: pointer; border-radius: 24px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الخدمات والأسعار</span>
        </button>
      </div>

      ${state.salonDetailTab === 'gallery' ? `
        <div class="glow-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <h4 style="font-size: 13.5px; font-weight: 900; margin: 0; color: #2D0C1E;">معرض أعمال ${s.name} ✨</h4>
            <span style="font-size: 10.5px; color: var(--text-muted); font-weight: 800;">أعمال وخدمات معتمدة ✔</span>
          </div>

          ${(() => {
            // Strictly fetch only items where status === 'approved' for this salon (Moderation Security)
            const approvedItems = (state.portfolio || []).filter(item => 
              item.salonId === s.id && item.status === 'approved'
            );

            if (approvedItems.length === 0) {
              return `
                <div style="text-align: center; padding: 26px 14px; background: #FFF8F9; border-radius: 14px; border: 1px dashed #F8D3DF;">
                  <i class="fa-regular fa-images" style="font-size: 28px; color: #D1A5B8; margin-bottom: 6px;"></i>
                  <div style="font-size: 12.5px; font-weight: 800; color: #4B071D;">لا يوجد أعمال معتمدة منشورة حالياً</div>
                  <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">سيتم نشر أعمال وتجهيزات جديدة لهذا المشغل قريباً 🌸</div>
                </div>
              `;
            }

            return `
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                ${approvedItems.map(item => `
                  <div class="customer-portfolio-item" onclick="openPortfolioLightbox('${item.id}')" style="position: relative; border-radius: 14px; overflow: hidden; cursor: pointer; border: 1.5px solid rgba(255,175,145,0.6); box-shadow: 0 2px 8px rgba(0,0,0,0.06); background: #0A0207; height: 115px; transition: transform 0.2s;" onmouseenter="this.style.transform='scale(1.02)'" onmouseleave="this.style.transform='scale(1)'">
                    <img src="${item.thumbnail || item.url}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover; display: block;">
                    
                    ${item.type === 'video' ? `
                      <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center;">
                        <div style="width: 32px; height: 32px; border-radius: 50%; background: #E11D48; color: white; display: flex; align-items: center; justify-content: center; font-size: 13px; box-shadow: 0 2px 8px rgba(0,0,0,0.4);">
                          <i class="fa-solid fa-play"></i>
                        </div>
                      </div>
                    ` : ''}

                    <div style="position: absolute; top: 5px; right: 5px; background: rgba(20,5,15,0.78); color: white; font-size: 9px; padding: 2px 6px; border-radius: 6px; font-weight: 800; display: flex; align-items: center; gap: 3px;">
                      ${item.type === 'video' ? '<i class=\"fa-brands fa-youtube\" style=\"color:#FF0000;\"></i> فيديو' : '<i class=\"fa-regular fa-image\"></i> صورة'}
                    </div>

                    <div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(0deg, rgba(20,5,15,0.92) 0%, rgba(20,5,15,0) 100%); color: white; font-size: 10px; font-weight: 800; padding: 8px 6px 4px 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: right;">
                      ${item.title}
                    </div>
                  </div>
                `).join('')}
              </div>
            `;
          })()}
        </div>
      ` : state.salonDetailTab === 'info' ? `
        <div class="glow-card" style="line-height: 1.9; font-size: 12.5px;">
          <h4 style="font-size: 14px; font-weight: 900; margin-bottom: 6px;">نبذة ومعلومات ${s.name}</h4>
          <p style="color: var(--text-body); margin-bottom: 10px;">${s.bio || 'صالون نسائي متكامل بخدمات احترافية.'}</p>
          <div style="background: #FFF7F9; border-radius: 14px; padding: 10px; border: 1px solid #F9D5DF;">
            <div><strong>أوقات العمل:</strong> ${s.hours || '1:00 م - 10:00 م'}</div>
            <div><strong>المدينة والحي:</strong> ${s.city} — ${s.district || 'حي الخزامى'}</div>
            <div><strong>سياسة الإلغاء:</strong> إلغاء مباشر وفوري مجاناً بدون موافقة المشغل (V164) 🛡️</div>
          </div>
        </div>
      ` : `
        <!-- Services Checklist (Exact Figma Cards with Interactive Functional Checkboxes) -->
        <div class="services-list-container" style="display: flex; flex-direction: column; gap: 7px; padding: 0 10px;">
          ${state.services.filter(srv => (!srv.salonId || srv.salonId === (state.selectedSalonId || 'taj_al_aroos')) && srv.available !== false && srv.status !== 'deleted').map((srv, idx) => {
            const map = {
              'srv_1': { checked: 'assets/extracted/service_haircut_checked.png', unchecked: 'assets/extracted/service_haircut_unchecked.png' },
              'srv_2': { checked: 'assets/extracted/service_dye_checked.png', unchecked: 'assets/extracted/service_dye_unchecked.png' },
              'srv_3': { checked: 'assets/extracted/service_manicure_checked.png', unchecked: 'assets/extracted/service_manicure_unchecked.png' },
              'srv_4': { checked: 'assets/extracted/service_pedicure_checked.png', unchecked: 'assets/extracted/service_pedicure_unchecked.png' },
              'srv_5': { checked: 'assets/extracted/service_spa_checked.png', unchecked: 'assets/extracted/service_spa_unchecked.png' }
            };
            const pair = map[srv.id];
            if (!pair) {
              return `
                <div class="service-figma-card" onclick="toggleServiceCheck('${srv.id}')" data-service-id="${srv.id}" style="position: relative; width: 100%; border-radius: 9999px; padding: 2.5px; background: linear-gradient(180deg, #F5A3C1 0%, #EB7CA5 100%); box-shadow: 0 3px 10px rgba(220,90,130,0.18); cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; direction: rtl; box-sizing: border-box;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 4px 3px 12px; border-radius: 9999px; background: linear-gradient(180deg, #FFE9F1 0%, #FFD6E6 52%, #FFC4DC 100%); border: 1px solid rgba(255,255,255,0.75); box-shadow: inset 0 2px 3px rgba(255,255,255,0.85), inset 0 -2px 3px rgba(230,135,170,0.35); min-height: 44px; box-sizing: border-box;">
                    <!-- Right: Pill Service Image -->
                    <img src="${srv.image || 'assets/extracted/service_haircut.jpg'}" alt="${srv.name}" style="width: 74px; height: 36px; border-radius: 9999px; object-fit: cover; flex-shrink: 0; box-shadow: 0 1px 4px rgba(120,40,75,0.18);">
                    <!-- Center-Right: Service Name -->
                    <span style="flex: 1; font-weight: 900; font-size: 13.5px; color: #240917; font-family: 'Cairo', 'Tajawal', sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: right; padding-right: 4px;">${srv.name}</span>
                    <!-- Center-Left: Price Capsule -->
                    <div style="background: linear-gradient(180deg, #FFE4EE 0%, #FFCCE0 100%); border: 1px solid #F3A9C5; border-radius: 9999px; padding: 3px 11px; box-shadow: 0 2px 5px rgba(200,80,125,0.18), inset 0 1px 1px rgba(255,255,255,0.9); flex-shrink: 0;">
                      <span style="font-weight: 800; font-size: 12.5px; color: #240917; font-family: 'Cairo', 'Tajawal', sans-serif; white-space: nowrap;">${srv.price} ريال</span>
                    </div>
                    <!-- Left: Checkbox -->
                    <button type="button" class="btn-service-checkbox" onclick="event.stopPropagation(); toggleServiceCheck('${srv.id}')"
                      title="${srv.checked ? 'إلغاء اختيار ' + srv.name : 'اختيار ' + srv.name}"
                      aria-label="${srv.name} (${srv.price} ريال)"
                      aria-checked="${srv.checked ? 'true' : 'false'}"
                      role="checkbox"
                      style="width: 22px; height: 22px; border-radius: 6px; border: ${srv.checked ? 'none' : '1.8px solid #6E2346'}; background: ${srv.checked ? 'linear-gradient(135deg, #FF7A00 0%, #FF4D00 100%)' : 'rgba(255,235,243,0.75)'}; box-shadow: ${srv.checked ? '0 2px 6px rgba(255,77,0,0.4)' : 'inset 0 1px 2px rgba(110,35,70,0.12)'}; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 12px; cursor: pointer; flex-shrink: 0; margin-left: 2px;">
                      ${srv.checked ? '<i class="fa-solid fa-check"></i>' : ''}
                    </button>
                  </div>
                </div>
              `;
            }
            const imgSrc = srv.checked ? pair.checked : pair.unchecked;
            return `
              <div class="service-figma-card" onclick="toggleServiceCheck('${srv.id}')" data-service-id="${srv.id}" style="position: relative; width: 100%; border-radius: 20px; overflow: hidden; line-height: 0; cursor: pointer; box-shadow: 0 3px 10px rgba(220,90,130,0.12); transition: transform 0.15s ease, box-shadow 0.15s ease;">
                <img src="${imgSrc}" alt="${srv.name}" style="width: 100%; height: auto; display: block; border-radius: 20px;">
                <!-- Functional Checkbox Button Overlay -->
                <button type="button" class="btn-service-checkbox" onclick="event.stopPropagation(); toggleServiceCheck('${srv.id}')"
                  title="${srv.checked ? 'إلغاء اختيار ' + srv.name : 'اختيار ' + srv.name}"
                  aria-label="${srv.name} (${srv.price} ريال)"
                  aria-checked="${srv.checked ? 'true' : 'false'}"
                  role="checkbox"
                  style="position: absolute; left: 3%; top: 12%; width: 14%; height: 76%; background: transparent; border: none; cursor: pointer; z-index: 10; border-radius: 8px;">
                </button>
              </div>
            `;
          }).join('')}
        </div>

        ${(s.isTemporarilyClosed || s.isOpen === false) ? `
          <div id="customerSalonClosedBookingBlock" class="glow-card" style="margin: 12px 12px 16px 12px; padding: 22px 18px; border-radius: 24px; background: linear-gradient(135deg, #FFF5F7 0%, #FFFBF9 100%); border: 1.5px solid #FECDD3; text-align: center; direction: rtl; box-shadow: 0 8px 24px rgba(190, 18, 60, 0.08);">
            <div style="width: 52px; height: 52px; margin: 0 auto 12px auto; border-radius: 50%; background: #FFE4E6; color: #E11D48; display: flex; align-items: center; justify-content: center; font-size: 22px;">
              <i class="fa-solid fa-store-slash"></i>
            </div>
            <div style="font-size: 16px; font-weight: 900; color: #881337; margin-bottom: 8px;">نعتذر لك ❤️</div>
            <div style="font-size: 13.5px; font-weight: 800; color: #4C0519; line-height: 1.75;">
              المشغل مغلق حاليًا ولا يمكن استقبال حجوزات في الوقت الحالي.<br>
              يمكنك العودة لاحقًا لحجز موعدك، ونسعد بخدمتك دائمًا.
            </div>
            ${s.reopenAt ? `<div style="margin-top: 10px; display: inline-block; background: #FFF1F2; border: 1px solid #FECDD3; color: #9F1239; font-size: 12px; font-weight: 800; padding: 5px 12px; border-radius: 12px;">🕒 موعد العودة المتوقع: ${s.reopenAt}</div>` : ''}
          </div>
        ` : `
        <!-- Booking Kind Toggle (Figma Design Exact - Replaces Old Summary Bar) -->
        <div class="booking-type-toggle-container" style="text-align: center; margin: 10px 12px 6px 12px;">
          <div style="font-size: 13.5px; font-weight: 900; color: #2D0C1E; margin-bottom: 8px;">اختر نوع الحجز</div>
          <div style="display: flex; gap: 10px;">
            <!-- احجزي دورك Button -->
            <button type="button" class="btn-toggle-booking-kind ${state.bookingMode === 'live_turn' ? 'btn-glow' : 'btn-glow-outline'}" onclick="setBookingMode('live_turn')"
              style="flex: 1; padding: 10px 14px; font-size: 13.5px; font-weight: 900; border-radius: 26px; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; transition: all 0.2s ease; ${state.bookingMode === 'live_turn' ? 'background: linear-gradient(135deg, #FF6F00 0%, #FF9500 50%, #FF5500 100%); color: white; border: none; box-shadow: 0 4px 12px rgba(255,110,0,0.3);' : 'background: white; color: #2D0C1E; border: 1.5px solid #F1D2DB;'}">
              <i class="fa-solid fa-users"></i>
              <span>احجزي دورك</span>
              ${state.bookingMode === 'live_turn' ? '<i class="fa-solid fa-circle-check" style="font-size: 13px;"></i>' : ''}
            </button>

            <!-- حجز مسبق Button -->
            <button type="button" class="btn-toggle-booking-kind ${state.bookingMode === 'advance' ? 'btn-glow' : 'btn-glow-outline'}" onclick="setBookingMode('advance')"
              style="flex: 1; padding: 10px 14px; font-size: 13.5px; font-weight: 900; border-radius: 26px; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; transition: all 0.2s ease; ${state.bookingMode === 'advance' ? 'background: linear-gradient(135deg, #FF6F00 0%, #FF9500 50%, #FF5500 100%); color: white; border: none; box-shadow: 0 4px 12px rgba(255,110,0,0.3);' : 'background: white; color: #2D0C1E; border: 1.5px solid #F1D2DB;'}">
              <i class="fa-regular fa-calendar-days"></i>
              <span>حجز مسبق</span>
              ${state.bookingMode === 'advance' ? '<i class="fa-solid fa-circle-check" style="font-size: 13px;"></i>' : ''}
            </button>
          </div>
        </div>

        <!-- Deposit / Prepayment Summary for Customer (Based on Salon Policy) -->
        ${(() => {
          const checkedSrvs = state.services.filter(sv => sv.checked);
          const emp = (state.employees || []).find(e => e.name === state.selectedStaff && (e.salonId || 'taj_al_aroos') === (state.selectedSalonId || 'taj_al_aroos'));
          const srvSum = checkedSrvs.reduce((sum, x) => sum + (Number(x.price) || 0), 0);
          const totalAmt = srvSum + (emp ? Number(emp.fee || 0) : 0);
          const pol = s.depositPolicy || { type: 'none', amount: 0, percentage: 0 };
          let reqDep = 0;
          if (pol.type === 'fixed') reqDep = Math.min(totalAmt, Math.max(0, Number(pol.amount) || 0));
          else if (pol.type === 'percentage') reqDep = Math.round((totalAmt * Math.min(100, Math.max(0, Number(pol.percentage) || 0)) / 100) * 100) / 100;
          else if (pol.type === 'full') reqDep = totalAmt;
          const remAmt = Math.max(0, Math.round((totalAmt - reqDep) * 100) / 100);
          const policyMsg = reqDep === 0
            ? 'يمكنك دفع قيمة الحجز عند حضورك'
            : (reqDep >= totalAmt && totalAmt > 0 ? 'يجب دفع كامل قيمة الحجز مقدمًا' : `يجب دفع مبلغ ${reqDep} ريال مقدمًا لتأكيد الحجز`);

          return `
            <div id="customerPrepaymentSummary" style="margin: 8px 12px 6px 12px; padding: 10px 12px; border-radius: 18px; background: rgba(255,255,255,0.95); border: 1.5px solid #FFD0E2; direction: rtl; font-size: 11.5px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <strong style="color: #4B071D; font-size: 12px;">💳 تفاصيل الدفع المسبق</strong>
                <div style="display: flex; gap: 4px; align-items: center;">
                  <span style="font-size: 10px; font-weight: 800; color: #72082B; background: #FCE7F3; padding: 2px 8px; border-radius: 8px;">⏱️ ${checkedSrvs.reduce((s, x) => s + (Number(x.duration) || 30), 0)} دقيقة</span>
                  <span style="font-size: 10px; font-weight: 800; color: #9A3412; background: #FFF7ED; padding: 2px 8px; border-radius: 8px;">${reqDep === 0 ? 'بدون مقدم' : (reqDep >= totalAmt && totalAmt > 0 ? 'دفع كامل' : 'مقدم جزئي')}</span>
                </div>
              </div>
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; text-align: center; background: #FFF8FA; padding: 6px; border-radius: 12px; margin-bottom: 6px;">
                <div><span style="color:#8A526E; font-size:10px; display:block;">إجمالي الحجز</span><strong style="color:#2D0C1E;">${totalAmt} ريال</strong></div>
                <div><span style="color:#8A526E; font-size:10px; display:block;">المطلوب مقدمًا</span><strong style="color:#FF5500;">${reqDep} ريال</strong></div>
                <div><span style="color:#8A526E; font-size:10px; display:block;">المتبقي</span><strong style="color:#15803D;">${remAmt} ريال</strong></div>
              </div>
              <div style="font-size: 11px; color: #63394D; font-weight: 800; text-align: center;">
                ${policyMsg} • <span style="color:#8A526E;">طريقة الدفع: تحويل بنكي / عند الحضور</span>
              </div>
            </div>
          `;
        })()}

        ${state.bookingMode === 'live_turn' ? `
          <!-- Queue Information Card (Figma Exact Image 4 with Interactive Buttons) -->
          <div class="detail-queue-container" style="position: relative; width: 100%; border-radius: 24px; overflow: hidden; line-height: 0; margin-top: 6px; box-shadow: 0 4px 16px rgba(220,90,130,0.12);">
            <img src="assets/extracted/detail_queue_card_figma.jpg" alt="معلومات الدور الحالي" style="width: 100%; height: auto; display: block;">
            
            ${state.selectedStaff && state.selectedStaff !== 'سارة' ? `
              <!-- Dynamic Staff Overlay when changed from default سارة -->
              <div style="position: absolute; left: 3%; top: 51.3%; width: 94%; height: 18.2%; display: flex; align-items: center; justify-content: space-between; background: linear-gradient(180deg, #FFF0F4 0%, #FFE8EF 100%); border-radius: 24px; padding: 0 12px; pointer-events: none; z-index: 5;">
                <div style="display: flex; align-items: center; gap: 6px; color: #4A1525; font-size: 12px; font-weight: 900;">
                  <i class="fa-regular fa-user"></i>
                  <span>اختر الموظفة (اختياري)</span>
                </div>
                <div style="background: rgba(255,255,255,0.95); border: 1.5px solid #F7C0D0; border-radius: 20px; padding: 3px 10px; display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 900; color: #3A0B1A;">
                  <img src="/assets/extracted/figma_staff_avatar_head.png" alt="staff" style="width: 18px; height: 18px; border-radius: 50%; object-fit: cover; display: inline-block;" />
                  <span>${state.selectedStaff}</span>
                  <i class="fa-solid fa-chevron-down" style="font-size: 10px;"></i>
                </div>
                <span style="background: #FFDDE6; color: #A01B4C; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 900;">
                  ${((state.employees || []).find(e => e.name === state.selectedStaff)?.fee) ? `+ ${((state.employees || []).find(e => e.name === state.selectedStaff).fee)} ريال` : '0 ريال'}
                </span>
              </div>
            ` : ''}

            <!-- Staff Selection Trigger Button -->
            <button type="button" class="btn-detail-staff-select" onclick="openStaffPickerModal()"
              style="position: absolute; left: 3%; top: 51.3%; width: 94%; height: 18.2%; background: transparent; border: none; cursor: pointer; z-index: 10; border-radius: 24px;"
              title="اختر الموظفة" aria-label="اختر الموظفة">
            </button>

            <!-- Submit Turn Request Button -->
            <button type="button" class="btn-detail-submit-turn" ${(s.isTemporarilyClosed || s.isOpen === false) ? 'disabled' : ''} onclick="${(s.isTemporarilyClosed || s.isOpen === false) ? "showToast('المشغل مغلق مؤقتًا ولا يستقبل حجوزات حاليًا','warning')" : "submitBooking('live_turn')"}"
              style="position: absolute; left: 18.5%; top: 74.1%; width: 63%; height: 17.2%; background: ${(s.isTemporarilyClosed || s.isOpen === false) ? 'rgba(148,163,184,0.65)' : 'transparent'}; border: none; cursor: ${(s.isTemporarilyClosed || s.isOpen === false) ? 'not-allowed' : 'pointer'}; z-index: 10; border-radius: 28px;"
              title="${(s.isTemporarilyClosed || s.isOpen === false) ? 'المشغل مغلق مؤقتًا' : 'إرسال طلب الدور'}" aria-label="إرسال طلب الدور">
            </button>
          </div>
        ` : `
          <!-- Screen 11: Advance Booking (Figma Design Exact - Image 2) -->
          <div class="advance-booking-figma-card" style="background: linear-gradient(180deg, #FFE7EE 0%, #FFDCE6 100%); border: 1.5px solid #FFD0DD; border-radius: 26px; padding: 14px 12px; margin-top: 6px; box-shadow: 0 4px 20px rgba(230, 100, 140, 0.12);">
            
            <!-- 1. Date Header (Right: 'اختر التاريخ', Left: '(حتى 14 يوماً قادمة)') -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 900; color: #3A0B1A;">
                <span style="color: #E11D48; font-size: 15px;"><i class="fa-regular fa-calendar-days"></i></span>
                <span>اختر التاريخ</span>
              </div>
              <span style="font-size: 11px; font-weight: 800; color: #8A4058;">(حتى 14 يوماً قادمة)</span>
            </div>

            <!-- Date Selector Row (Dynamic Days from Salon Timezone Asia/Riyadh) -->
            ${(() => {
              const all14Days = ensureAdvanceDateInitialized(s.id);
              const winStart = Math.max(0, Math.min(all14Days.length - 5, state.advanceDateWindowStart || 0));
              const visibleDays = all14Days.slice(winStart, winStart + 5);
              const selIdx = all14Days.findIndex(d => d.isoDate === state.selectedAdvanceIsoDate);
              const selectedDayObj = all14Days[selIdx >= 0 ? selIdx : 0];
              const canGoPrev = selIdx > 0;
              const canGoNext = selIdx < all14Days.length - 1;
              const salonSlotInfo = state.salonSlotsById && state.salonSlotsById[s.id];
              const daySlots = (selectedDayObj && Array.isArray(selectedDayObj.slots)) ? selectedDayObj.slots : [];

              return `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px;">
              <button type="button" onclick="navigateAdvanceDate(-1)" ${!canGoPrev ? 'disabled' : ''} style="background: none; border: none; font-size: 16px; font-weight: 900; color: #4A1525; opacity: ${canGoPrev ? '1' : '0.3'}; cursor: ${canGoPrev ? 'pointer' : 'not-allowed'}; padding: 0 4px;" title="اليوم السابق">
                <i class="fa-solid fa-chevron-right"></i>
              </button>

              <div style="display: flex; gap: 5px; flex: 1; justify-content: space-between;">
                ${visibleDays.map(d => {
                  const isSelected = state.selectedAdvanceIsoDate === d.isoDate;
                  const sDay = salonSlotInfo && salonSlotInfo.dates ? salonSlotInfo.dates.find(x => x.isoDate === d.isoDate) : null;
                  const isClosed = !!(d.isClosedDay || (sDay && (sDay.isClosedDay || sDay.isHoliday || sDay.isEmpOff || !sDay.hasAvailableSlots)));
                  const unavailTitle = sDay && sDay.isHoliday ? 'إجازة' : (sDay && sDay.isClosedDay ? 'مغلق' : 'غير متاح');
                  return `
                    <div class="date-slot-item ${isSelected ? 'selected' : ''}" onclick="${isClosed ? `showToast('هذا اليوم (${unavailTitle}) لا تتوفر فيه مواعيد للحجز','warning')` : `selectAdvanceDate('${d.full}', '${d.isoDate}')`}"
                      style="flex: 1; padding: 6px 4px; text-align: center; border-radius: 12px; cursor: ${isClosed ? 'not-allowed' : 'pointer'}; opacity: ${isClosed ? '0.48' : '1'}; transition: all 0.2s ease; ${isSelected && !isClosed
                        ? 'background: linear-gradient(135deg, #FF6F00 0%, #FF9500 50%, #FF5500 100%); border: 1.5px solid #FFE0B2; box-shadow: 0 2px 8px rgba(255,110,0,0.35);'
                        : 'background: linear-gradient(180deg, #FFFFFF 0%, #FFF5F8 100%); border: 1px solid #F9D0DC;'}">
                      <div style="font-size: 11px; font-weight: 900; color: ${isSelected && !isClosed ? '#FFFFFF' : '#2D0C1E'}; line-height: 1.2;">${d.day}</div>
                      <div style="font-size: 9.5px; font-weight: 800; color: ${isSelected && !isClosed ? '#FFFFFF' : '#6E3B4E'}; margin-top: 3px; line-height: 1.1;">${isClosed ? unavailTitle : d.date}</div>
                    </div>
                  `;
                }).join('')}
              </div>

              <button type="button" onclick="navigateAdvanceDate(1)" ${!canGoNext ? 'disabled' : ''} style="background: none; border: none; font-size: 16px; font-weight: 900; color: #4A1525; opacity: ${canGoNext ? '1' : '0.3'}; cursor: ${canGoNext ? 'pointer' : 'not-allowed'}; padding: 0 4px;" title="اليوم التالي">
                <i class="fa-solid fa-chevron-left"></i>
              </button>
            </div>

            <!-- 2. Time Slots Header & Legend (Right: 'اختر الوقت المتاح', Left: 'متاح • محجوز') -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 900; color: #3A0B1A;">
                <span style="color: #6E3B4E; font-size: 15px;"><i class="fa-regular fa-clock"></i></span>
                <span>اختر الوقت المتاح</span>
              </div>

              <div style="display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 800; color: #6E3B4E;">
                <span style="display: inline-flex; align-items: center; gap: 4px;">
                  <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #4CAF50;"></span>
                  <span>متاح</span>
                </span>
                <span style="display: inline-flex; align-items: center; gap: 4px;">
                  <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #A0AAB8;"></span>
                  <span>محجوز</span>
                </span>
              </div>
            </div>

            <!-- Time Slots Row (Real Slots for Selected Date) -->
            ${state.salonSlotsLoading ? `
              <div style="text-align: center; padding: 14px; font-size: 12px; font-weight: 800; color: #8A526E;">⏳ جاري تحميل المواعيد المتاحة فعلياً...</div>
            ` : state.salonSlotsError ? `
              <div style="text-align: center; padding: 12px; background: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; font-size: 11.5px; font-weight: 800; color: #991B1B;">
                ⚠️ ${state.salonSlotsError}
                <div style="margin-top: 6px;"><button type="button" class="btn-glow-outline" style="padding: 4px 12px; font-size: 11px;" onclick="loadSalonAvailableSlots('${s.id}')">إعادة المحاولة</button></div>
              </div>
            ` : (!salonSlotInfo) ? `
              <div style="text-align: center; padding: 12px; font-size: 12px; font-weight: 800; color: #8A526E;">جاري تحميل المواعيد المتاحة...</div>
            ` : (salonSlotInfo.isClosed || salonSlotInfo.employeeUnavailable || (selectedDayObj && selectedDayObj.isClosedDay)) ? `
              <div style="text-align: center; padding: 12px; background: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; font-size: 12px; font-weight: 800; color: #991B1B;">
                ${salonSlotInfo.isClosed ? 'المشغل مغلق مؤقتًا ولا تتوفر مواعيد حاليًا' : (salonSlotInfo.employeeUnavailable ? 'الموظفة المختارة غير متاحة حالياً — يرجى اختيار موظفة أخرى' : 'المشغل لا يستقبل حجوزات في هذا اليوم')}
              </div>
            ` : daySlots.filter(sl => sl.available).length === 0 ? `
              <div style="text-align: center; padding: 12px; background: #FFF8FA; border: 1px solid #F9D0DC; border-radius: 12px; font-size: 12px; font-weight: 800; color: #8A526E;">
                لا توجد مواعيد متاحة في هذا اليوم، جرّب اختيار يوم آخر.
              </div>
            ` : `
              ${state.selectedTimeSlot ? `
                <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 10px; padding: 6px 10px; margin-bottom: 8px; font-size: 11px; color: #166534; font-weight: 800; display: flex; justify-content: space-between; align-items: center;">
                  <span>📅 الموعد المختار: ${state.selectedAdvanceDate || ''} — ${state.selectedTimeSlot}</span>
                  <span>⏱️ ${salonSlotInfo.durationMinutes || 30} دقيقة</span>
                </div>
              ` : ''}
              <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; align-items: center;">
                ${daySlots.map(slot => {
                  const isSelected = state.selectedTimeSlot === slot.full;
                  if (slot.status === 'booked' || !slot.available) {
                    return `
                      <div class="time-slot-item booked" onclick="showToast('هذا الموعد (${slot.full}) محجوز مسبقاً، يرجى اختيار موعد متاح 🔒', 'warning')"
                        style="padding: 6px 4px; text-align: center; border-radius: 12px; background: #EAEBF0; border: 1px solid #D8DCE4; color: #4A5568; opacity: 0.85; cursor: not-allowed;">
                        <div style="font-size: 12px; font-weight: 900; line-height: 1.2;">${slot.time} <i class="fa-solid fa-lock" style="font-size: 9px;"></i></div>
                        <div style="font-size: 9.5px; font-weight: 800; margin-top: 2px;">${slot.period}</div>
                      </div>
                    `;
                  }
                  return `
                    <div class="time-slot-item ${isSelected ? 'selected' : 'available'}" onclick="state.selectedTimeSlot='${slot.full}'; renderMobile();"
                      style="padding: 6px 4px; text-align: center; border-radius: 12px; cursor: pointer; position: relative; transition: all 0.2s ease; ${isSelected
                        ? 'background: linear-gradient(135deg, #1B7A24 0%, #2E9B39 100%); border: 1.5px solid #81C784; color: #FFFFFF; box-shadow: 0 2px 8px rgba(46,155,57,0.35);'
                        : 'background: #EAF7EC; border: 1px solid #C8E6C9; color: #1B5E20;'}">
                      ${isSelected ? '<i class="fa-solid fa-check" style="position: absolute; top: 4px; left: 4px; font-size: 9px; color: white;"></i>' : ''}
                      <div style="font-size: 12px; font-weight: 900; line-height: 1.2;">${slot.time}</div>
                      <div style="font-size: 9.5px; font-weight: 800; margin-top: 2px;">${slot.period}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}`;
            })()}

            <!-- 3. Staff Selector Row (Figma Image 2 Exact) -->
            <div onclick="openStaffPickerModal()" class="advance-staff-row" role="button" aria-label="اختر الموظفة"
              style="margin-top: 12px; position: relative; width: 100%; cursor: pointer; border-radius: 26px; overflow: hidden; transition: transform 0.15s ease;"
              onmousedown="this.style.transform='scale(0.99)'" onmouseup="this.style.transform='scale(1)'">
              
              <!-- Exact Figma Image 2 Base Asset -->
              <img src="/assets/extracted/advance_staff_row_figma_clean.png" alt="اختر الموظفة"
                style="width: 100%; height: auto; display: block;" />

              <!-- Overlay when staff is changed from default سارة -->
              ${state.selectedStaff && state.selectedStaff !== 'سارة' ? `
                <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; background: linear-gradient(180deg, #FFF0F4 0%, #FFE8EF 100%); border: 1.5px solid #F8D0DC; border-radius: 26px; pointer-events: none;">
                  <!-- Right: Label with User Icon -->
                  <div style="display: flex; align-items: center; gap: 5px; color: #3A0B1A; font-size: 11.5px; font-weight: 900; white-space: nowrap;">
                    <i class="fa-regular fa-user" style="font-size: 13px; color: #3A0B1A;"></i>
                    <span>اختر الموظفة (اختياري)</span>
                  </div>

                  <!-- Center: Interactive Staff Pill -->
                  <div style="background: rgba(255, 255, 255, 0.95); border: 1.5px solid #F7C0D0; border-radius: 20px; padding: 3px 10px; display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 900; color: #3A0B1A; box-shadow: 0 2px 6px rgba(220, 100, 140, 0.1); white-space: nowrap;">
                    <img src="/assets/extracted/figma_staff_avatar_head.png" alt="staff" style="width: 18px; height: 18px; border-radius: 50%; object-fit: cover; display: inline-block; vertical-align: middle;" />
                    <span>${state.selectedStaff}</span>
                    <i class="fa-solid fa-chevron-down" style="font-size: 9px; color: #6E3B4E;"></i>
                  </div>

                  <!-- Left: Fee Badge -->
                  <span style="background: #FFDDE6; color: #8A1840; padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: 900; white-space: nowrap;">
                    ${((state.employees || []).find(e => e.name === state.selectedStaff)?.fee) ? `+ ${((state.employees || []).find(e => e.name === state.selectedStaff).fee)} ريال` : '0 ريال'}
                  </span>
                </div>
              ` : ''}

              <!-- Transparent Clickable Button overlay ensuring full interactivity -->
              <button type="button" class="btn-advance-staff-picker" onclick="event.stopPropagation(); openStaffPickerModal();"
                style="position: absolute; inset: 0; width: 100%; height: 100%; background: transparent; border: none; cursor: pointer; z-index: 5;"
                title="اختر الموظفة" aria-label="اختر الموظفة">
              </button>
            </div>

            <!-- 4. Submit Button (Figma Image 2 Exact) -->
            <button type="button" class="btn-advance-submit-booking" ${(s.isTemporarilyClosed || s.isOpen === false) ? 'disabled' : ''} onclick="${(s.isTemporarilyClosed || s.isOpen === false) ? "showToast('المشغل مغلق مؤقتًا ولا يستقبل حجوزات حاليًا','warning')" : "submitBooking('advance')"}"
              style="width: 100%; border: none; background: transparent; padding: 0; cursor: ${(s.isTemporarilyClosed || s.isOpen === false) ? 'not-allowed' : 'pointer'}; opacity: ${(s.isTemporarilyClosed || s.isOpen === false) ? '0.45' : '1'}; margin-top: 12px; display: flex; justify-content: center; align-items: center; transition: transform 0.15s ease;"
              onmousedown="this.style.transform='scale(0.98)'" onmouseup="this.style.transform='scale(1)'"
              title="${(s.isTemporarilyClosed || s.isOpen === false) ? 'المشغل مغلق مؤقتًا' : 'إرسال طلب الحجز'}" aria-label="إرسال طلب الحجز">
              <img src="/assets/extracted/figma_submit_button_new_cropped.png" alt="إرسال طلب الحجز" style="width: 100%; max-width: 300px; height: auto; display: block;" />
            </button>

            <!-- 5. Footnote -->
            <div style="font-size: 10.5px; color: #6E3B4E; text-align: center; margin-top: 8px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px;">
              <span>سيتم إشعارك عند موافقة المشغل على الحجز</span>
              <i class="fa-regular fa-bell"></i>
            </div>
          </div>
        `}
        `}
      `}
      <div style="height: 16px;"></div>
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 5: ACTIVE QUEUE TRACKER (queue_active_tracker.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'queue') {
    const fallbackBooking = !state._initialSyncDone
      ? { id: 'loading', code: '...', salonName: 'جاري التحميل...', turnNumber: '…', currentServingNumber: null, waitingAhead: null, status: 'loading', services: [] }
      : (state._syncError
        ? { id: 'sync_error', code: '—', salonName: 'تعذر التحميل', turnNumber: '—', currentServingNumber: null, waitingAhead: null, status: 'sync_error', services: [] }
        : ((state.myBookingsList && state.myBookingsList[0]) || { id: 'empty', code: '—', salonName: (state.salons[0] && state.salons[0].name) || 'المشغل', turnNumber: '—', currentServingNumber: null, waitingAhead: null, status: 'empty', services: [] }));
    const targetQueueId = state.selectedQueueBookingId || (state.activeBooking && state.activeBooking.id);
    const freshBooking = targetQueueId ? (state.myBookingsList || []).find(x => String(x.id) === String(targetQueueId) || String(x.code) === String(targetQueueId)) : null;
    const b = freshBooking || state.activeBooking || fallbackBooking;
    const s = state.salons.find(x => x.id === b.salonId || x.name === b.salonName || x.id === state.selectedSalonId) || state.salons[0];
    const isFav = s ? state.favorites.includes(s.id) : false;
    const isConfirmed = b.status === 'confirmed';
    const isInService = b.status === 'in_service';
    const isSkipped = b.status === 'skipped';
    const isCancelled = b.status === 'cancelled';
    const isCompleted = b.status === 'completed';
    const isPending = b.status === 'pending' || b.status === 'pending_approval';
    const isRejected = b.status === 'rejected';
    const isTurnNow = (isConfirmed && b.waitingAhead === 0) || isInService;
    const currentTab = state.queueActiveTab || 'services';

    function getServicePhoto(srv) {
      if (srv && srv.image) return srv.image;
      const n = (srv && srv.name) ? srv.name : (typeof srv === 'string' ? srv : '');
      if (n.includes('منكير') || n.includes('أظافر')) return 'assets/extracted/service_manicure.jpg';
      if (n.includes('قص') || n.includes('شعر')) return 'assets/extracted/service_haircut.jpg';
      if (n.includes('بدكير') || n.includes('قدم')) return 'assets/extracted/service_pedicure.jpg';
      if (n.includes('سبا') || n.includes('مساج')) return 'assets/extracted/service_spa.jpg';
      if (n.includes('صبغ')) return 'assets/extracted/service_dye.jpg';
      return 'assets/extracted/service_haircut.jpg';
    }

    let waitingNote = 'جاري تحميل حالة الدور...';
    if (!state._initialSyncDone || b.status === 'loading') {
      waitingNote = 'جاري تحميل حالة الدور...';
    } else if (state._syncError || b.status === 'sync_error') {
      waitingNote = 'تعذر تحميل قائمة الانتظار — يرجى التحديث';
    } else if (isSkipped) {
      waitingNote = 'تم تخطي دورك مؤقتًا، وسيتم استدعاؤك لاحقًا';
    } else if (isInService) {
      waitingNote = 'حان دورك الآن — جاري تقديم الخدمة';
    } else if (isCompleted) {
      waitingNote = 'تم إكمال الخدمة';
    } else if (isCancelled) {
      waitingNote = 'تم إلغاء الحجز';
    } else if (isRejected) {
      waitingNote = 'نأسف، لم تتم الموافقة على الحجز';
    } else if (isPending) {
      waitingNote = 'بانتظار موافقة المشغل على الحجز';
    } else if (isTurnNow) {
      waitingNote = 'حان دورك الآن';
    } else if (typeof b.waitingAhead === 'number') {
      waitingNote = `أمامك ${b.waitingAhead} عملاء في الانتظار`;
    } else {
      waitingNote = 'حالة الدور غير متاحة حالياً';
    }

    const portfolioPhotos = [
      'assets/extracted/salon_gallery_main.jpg',
      'assets/extracted/salon_taj_al_aroos.jpg',
      'assets/extracted/salon_qasr_zumurrud.jpg',
      'assets/extracted/salon_mirat_sharq.jpg',
      'assets/extracted/salon_jamilati.jpg',
      'assets/extracted/home_spa_banner.jpg'
    ];

    // Stepper dynamic status computation (reflects actual booking + queue states)
    const step2Active = isPending;
    const step2Done = !isPending && !isRejected && !isCancelled && b.status !== 'loading' && b.status !== 'sync_error' && b.status !== 'empty';
    const step3Active = isConfirmed && typeof b.waitingAhead === 'number' && b.waitingAhead > 0;
    const step3Done = isCompleted || isTurnNow;
    const step4Active = isTurnNow && !isCompleted;
    const step4Done = isCompleted;

    let stepperLineWidth = 0;
    if (isRejected || isCancelled) {
      stepperLineWidth = 33;
    } else if (isSkipped) {
      stepperLineWidth = 66;
    } else if (step4Active || step4Done) {
      stepperLineWidth = 100;
    } else if (step3Active || step3Done) {
      stepperLineWidth = 66;
    } else if (step2Active || step2Done) {
      stepperLineWidth = 33;
    }

    window.showBookingDetailsModal = function(bookingId) {
      const bk = (state.activeBooking && (!bookingId || state.activeBooking.id === bookingId)) ? state.activeBooking : ((state.myBookingsList || []).find(x => x.id === bookingId) || state.activeBooking || state.myBookingsList[0] || b);
      if (!bk) {
        showToast('لا توجد تفاصيل متاحة حالياً', 'info');
        return;
      }
      const statusArabic = bk.status === 'confirmed' ? 'تم تأكيد دوركِ ✅' : (bk.status === 'pending' ? 'بانتظار موافقة المشغل ⏳' : (bk.status === 'rejected' ? 'مرفوض ❌' : (bk.status === 'completed' ? 'مكتمل ✨' : 'ملغي ❌')));
      const statusColor = bk.status === 'confirmed' ? '#059669' : (bk.status === 'rejected' ? '#DC2626' : (bk.status === 'pending' ? '#D97706' : '#6B7280'));
      const existing = document.getElementById('bookingDetailsModalOverlay');
      if (existing) existing.remove();

      const servicesHtml = (bk.services || []).map(s => {
        const sName = typeof s === 'string' ? s : (s.name || 'خدمة');
        const sPrice = (typeof s === 'object' && s.price) ? `${s.price} ريال` : '';
        return `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 5px 0; border-bottom: 1px dashed #FCE7F3;">
            <span style="font-weight: 700; color: #374151;">${sName}</span>
            ${sPrice ? `<span style="font-weight: 800; color: #FF5500;">${sPrice}</span>` : ''}
          </div>
        `;
      }).join('');

        const modalHtml = `
          <div id="bookingDetailsModalOverlay" style="position: fixed; inset: 0; background: rgba(0,0,0,0.55); backdrop-filter: blur(5px); z-index: 999999; display: flex; align-items: center; justify-content: center; padding: 16px; animation: fadeIn 0.2s ease;">
            <div style="background: #FFFFFF; border-radius: 26px; width: 100%; max-width: 350px; padding: 22px; box-shadow: 0 20px 45px rgba(0,0,0,0.25); direction: rtl; font-family: 'Cairo', 'Tajawal', sans-serif; border: 1.5px solid #FFD0E2;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-bottom: 1px solid #FFE4EE; padding-bottom: 10px;">
                <h3 style="margin: 0; font-size: 16px; font-weight: 900; color: #2D0A1E; display: flex; align-items: center; gap: 8px;">
                  <i class="fa-solid fa-rectangle-list" style="color: #FF5500;"></i> تفاصيل الحجز
                </h3>
                <button type="button" onclick="document.getElementById('bookingDetailsModalOverlay').remove()" style="border: none; background: #FFF0F6; width: 30px; height: 30px; border-radius: 50%; color: #9D174D; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 900;">✕</button>
              </div>
              <div style="font-size: 13px; line-height: 2; color: #374151;">
                <div style="display: flex; justify-content: space-between;"><strong>المشغل:</strong> <span style="font-weight: 800; color: #2D0A1E;">${bk.salonName}</span></div>
                <div style="display: flex; justify-content: space-between;"><strong>رقم الحجز:</strong> <span style="font-weight: 900; color: #2563EB; font-family: monospace; font-size: 14px;">${String(bk.code || 'SAYH4587').startsWith('#') ? bk.code : '#' + (bk.code || 'SAYH4587')}</span></div>
                <div style="display: flex; justify-content: space-between;"><strong>رقم دوركِ:</strong> <span style="font-weight: 900; color: #FF5500; font-size: 15px;">${bk.turnNumber}</span></div>
                <div style="display: flex; justify-content: space-between;"><strong>الموظفة:</strong> <span style="font-weight: 800; color: #7C3AED;">${bk.employeeName || 'أي موظفة متاحة'}</span></div>
                <div style="display: flex; justify-content: space-between;"><strong>الحالة:</strong> <span style="font-weight: 800; color: ${statusColor};">${statusArabic}</span></div>
                ${bk.status === 'rejected' && bk.rejectionReason ? `
                  <div style="margin: 6px 0; padding: 6px 10px; background: #FEF2F2; border: 1px solid #FECACA; border-radius: 10px; color: #DC2626; font-size: 11.5px; font-weight: 700; line-height: 1.4;">
                    <strong>سبب الرفض:</strong> ${bk.rejectionReason}
                  </div>
                ` : ''}
                <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #FFE4EE;">
                  <div style="font-weight: 800; color: #2D0A1E; margin-bottom: 4px;">الخدمات المختارة:</div>
                  ${servicesHtml}
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 14px;">
                  <strong style="color: #2D0A1E;">المجموع الإجمالي:</strong>
                  <span style="font-weight: 900; color: #E11D48; font-size: 15px;">${bk.totalPrice} ريال</span>
                </div>
              </div>
              <button type="button" onclick="document.getElementById('bookingDetailsModalOverlay').remove()" style="width: 100%; margin-top: 16px; height: 42px; border-radius: 9999px; background: linear-gradient(135deg, #FF5500, #FF7B00); border: none; color: white; font-weight: 900; font-size: 13.5px; cursor: pointer; box-shadow: 0 4px 12px rgba(255, 85, 0, 0.35);">إغلاق</button>
            </div>
          </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
      };

    c.innerHTML = `
      <!-- 1. Queue Screen Unified Header (Figma Image 2 Exact Asset with Interactive Buttons) -->
      <div class="queue-header-container" style="position: relative; width: 100%; overflow: hidden; line-height: 0; background: #2A091A; margin-bottom: 6px;">
        <img src="assets/extracted/queue_header_figma.png" alt="سيح" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive Back Arrow Button -->
        <button type="button" class="btn-queue-back" onclick="goBackMobile()" aria-label="الرجوع" title="الرجوع"
          style="position: absolute; left: 1.4%; top: 12.3%; width: 8.2%; height: 73.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الرجوع</span>
        </button>

        <!-- Interactive Al-Kharj Location Button -->
        <button type="button" class="btn-queue-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})"
          style="position: absolute; left: 11.9%; top: 16.9%; width: 20.9%; height: 66.2%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          ${renderHeaderCityOverlay()}
          <span class="sr-only">اختيار المدينة</span>
        </button>

        <!-- Interactive SAYH Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 36.8%; top: 7.7%; width: 45.7%; height: 84.6%; cursor: pointer;"></div>

        <!-- Interactive Notification Bell Button -->
        <button type="button" class="btn-queue-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات"
          style="position: absolute; left: 89.1%; top: 12.3%; width: 9.3%; height: 73.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الإشعارات</span>
        </button>
      </div>

      <!-- 2. Queue Salon Card (Figma Image 4 Exact Asset with Interactive Buttons & Tabs) -->
      <div class="queue-salon-card-container glow-card" style="position: relative; margin: 4px 10px 8px 10px; padding: 0; overflow: hidden; border-radius: 24px; border: none; box-shadow: 0 4px 16px rgba(180, 50, 90, 0.08), 0 0 12px rgba(255, 172, 19, 0.15); line-height: 0;">
        <img src="assets/extracted/queue_salon_card_figma.jpg" alt="${s.name}" style="width: 100%; height: auto; display: block; border-radius: 24px;">

        <!-- Interactive Heart Favorite Button -->
        <button type="button" class="btn-queue-fav" onclick="toggleSalonFavorite('${s.id}')" aria-label="${isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" title="${isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}"
          style="position: absolute; left: 4.5%; top: 6.5%; width: 8.5%; height: 21.0%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 12px rgba(225, 29, 72, 0.8)'" onmouseleave="this.style.boxShadow='none'"
          onmousedown="this.style.transform='scale(0.9)'" onmouseup="this.style.transform='scale(1)'">
          ${isFav ? '<i class="fa-solid fa-heart" style="color: #E11D48; font-size: 14px; filter: drop-shadow(0 0 4px rgba(225,29,72,0.8));"></i>' : '<span class="sr-only">المفضلة</span>'}
        </button>

        <!-- Interactive Location 'الموقع' Button (Direct Google Maps Launch) -->
        <button type="button" class="btn-queue-location" onclick="openSalonLocation(${s.lat || 24.1485}, ${s.lng || 47.3090}, '${s.mapUrl || ''}', '${s.name}', '${s.district || ''}', '${s.city || ''}')" aria-label="الموقع" title="عرض موقع ${s.name} على خرائط Google 📍"
          style="position: absolute; left: 58.5%; top: 48.0%; width: 19.5%; height: 20.5%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الموقع</span>
        </button>

        <!-- Interactive Call 'اتصال' Button (Direct Native tel: Dialer Launch) -->
        <button type="button" class="btn-queue-call" onclick="callSalonPhone('${s.phone || '0551100221'}', '${s.name}')" aria-label="اتصال" title="اتصال بمشغل ${s.name} (${s.phone || '0551100221'}) 📞"
          style="position: absolute; left: 78.8%; top: 48.0%; width: 19.5%; height: 20.5%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">اتصال</span>
        </button>

        <!-- Dynamic Highlighting Overlays when Info or Gallery is active -->
        ${currentTab === 'gallery' ? `
          <!-- Inactive overlay over Services -->
          <div style="position: absolute; left: 66.2%; top: 73.5%; width: 30.5%; height: 19.0%; background: #FFDDE6; border: 1px solid #FFCCD8; border-radius: 20px; display: flex; align-items: center; justify-content: center; color: #7A2E46; font-size: 11px; font-weight: 800; pointer-events: none; gap: 4px;">
            <span>الخدمات والأسعار</span> <i class="fa-solid fa-scissors" style="font-size: 10px;"></i>
          </div>
          <!-- Active glowing overlay over Gallery -->
          <div style="position: absolute; left: 36.2%; top: 73.5%; width: 29.5%; height: 19.0%; background: linear-gradient(180deg, #FFAC13 0%, #FF4900 100%); border-radius: 20px; box-shadow: 0 0 12px rgba(255, 172, 19, 0.85); display: flex; align-items: center; justify-content: center; color: white; font-size: 11px; font-weight: 900; pointer-events: none; gap: 4px;">
            <i class="fa-regular fa-image"></i> <span>معرض الأعمال</span>
          </div>
        ` : currentTab === 'info' ? `
          <!-- Inactive overlay over Services -->
          <div style="position: absolute; left: 66.2%; top: 73.5%; width: 30.5%; height: 19.0%; background: #FFDDE6; border: 1px solid #FFCCD8; border-radius: 20px; display: flex; align-items: center; justify-content: center; color: #7A2E46; font-size: 11px; font-weight: 800; pointer-events: none; gap: 4px;">
            <span>الخدمات والأسعار</span> <i class="fa-solid fa-scissors" style="font-size: 10px;"></i>
          </div>
          <!-- Active glowing overlay over Info -->
          <div style="position: absolute; left: 3.5%; top: 73.5%; width: 32.0%; height: 19.0%; background: linear-gradient(180deg, #FFAC13 0%, #FF4900 100%); border-radius: 20px; box-shadow: 0 0 12px rgba(255, 172, 19, 0.85); display: flex; align-items: center; justify-content: center; color: white; font-size: 11px; font-weight: 900; pointer-events: none; gap: 4px;">
            <i class="fa-solid fa-circle-info"></i> <span>معلومات المشغل</span>
          </div>
        ` : ''}

        <!-- Interactive 'معلومات المشغل' Button -->
        <button type="button" class="btn-queue-tab-info" onclick="state.queueActiveTab = 'info'; renderMobile();" aria-label="معلومات المشغل" title="معلومات المشغل"
          style="position: absolute; left: 3.5%; top: 73.5%; width: 32.0%; height: 19.0%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.6)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">معلومات المشغل</span>
        </button>

        <!-- Interactive 'معرض الأعمال' Button -->
        <button type="button" class="btn-queue-tab-gallery" onclick="state.queueActiveTab = 'gallery'; renderMobile();" aria-label="معرض الأعمال" title="معرض الأعمال"
          style="position: absolute; left: 36.2%; top: 73.5%; width: 29.5%; height: 19.0%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.6)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">معرض الأعمال</span>
        </button>

        <!-- Interactive 'الخدمات والأسعار' Button -->
        <button type="button" class="btn-queue-tab-services" onclick="state.queueActiveTab = 'services'; renderMobile();" aria-label="الخدمات والأسعار" title="الخدمات والأسعار"
          style="position: absolute; left: 66.2%; top: 73.5%; width: 30.5%; height: 19.0%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الخدمات والأسعار</span>
        </button>
      </div>

      ${currentTab === 'gallery' ? `
        <!-- Salon Gallery View in Queue -->
        <div class="glow-card" style="margin: 6px 10px 14px 10px; padding: 12px;">
          <h4 style="font-size: 13.5px; font-weight: 900; margin-bottom: 10px; color: #2D0C1E;">معرض أعمال ${s.name} ✨</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${portfolioPhotos.map(img => `
              <img src="${img}" style="width: 100%; height: 95px; border-radius: 14px; object-fit: cover; border: 1.5px solid rgba(255,175,145,0.6);">
            `).join('')}
          </div>
        </div>
      ` : currentTab === 'info' ? `
        <!-- Salon Info View in Queue -->
        <div class="glow-card" style="margin: 6px 10px 14px 10px; padding: 14px 12px;">
          <h4 style="font-size: 13.5px; font-weight: 900; margin-bottom: 8px; color: #2D0C1E;">معلومات المشغل ℹ️</h4>
          <div style="font-size: 11.5px; line-height: 1.7; color: #4A1A2A;">
            <p style="margin: 0 0 6px 0;"><strong>📍 العنوان:</strong> ${s.district || 'حي الخزامى'} — ${s.city || 'الخرج'}</p>
            <p style="margin: 0 0 6px 0;"><strong>⏰ أوقات العمل:</strong> يومياً من 12:00 ظهراً حتى 10:00 مساءً</p>
            <p style="margin: 0 0 6px 0;"><strong>📞 الهاتف:</strong> ${s.phone || '0551100221'}</p>
            <p style="margin: 0 0 6px 0;"><strong>✨ التقييم:</strong> ⭐ 4.9 (أكثر من 500 تقييم معتمد)</p>
            <p style="margin: 0;"><strong>☕ المزايا:</strong> ضيافة مجانية، واي فاي سريع، منطقة انتظار VIP مريحة</p>
          </div>
        </div>
      ` : `
        <!-- Figma Image 1 (3D Master Artwork) Interactive Queue Card -->
        <div class="queue-figma-3d-card" style="position: relative; width: calc(100% - 16px); margin: 4px 8px 10px 8px; line-height: 0; border-radius: 26px; overflow: hidden; box-shadow: 0 8px 28px rgba(180, 50, 90, 0.14), 0 0 20px rgba(255, 172, 19, 0.15);">
          <!-- Base 3D Figma Artwork (Extracted from Image 1 with clean base) -->
          <img src="assets/extracted/queue_ticket_card_base_clean.jpg" alt="بطاقة حجز دوركِ" style="width: 100%; height: auto; display: block; border-radius: 26px;">

          <!-- 1. Dynamic Turn Number inside Golden Halo Ring -->
          <div id="liveTicketCircle" style="position: absolute; left: 50.2%; top: 44.1%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 5;">
            <span class="ticket-number" style="font-size: 38px; font-weight: 900; color: #FFFFFF; line-height: 1; text-shadow: 0 0 16px rgba(255, 230, 160, 0.95), 0 2px 6px rgba(0, 0, 0, 0.6); font-family: 'Cairo', 'Tajawal', sans-serif;">
              ${b.turnNumber}
            </span>
          </div>

          <!-- 2. Dynamic Status Pill (Overlay when pending, in_service, skipped, turn now, cancelled, or completed) -->
          ${b.status !== 'confirmed' || isTurnNow ? `
            <div id="queueStatusBadge" style="position: absolute; left: 69.3%; top: 28.0%; width: 27.6%; height: 11.5%; border-radius: 14px; background: ${isCancelled ? '#FEE2E2' : (isCompleted ? '#DCFCE7' : (isSkipped ? '#FFEDD5' : (isInService ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : (isTurnNow ? 'linear-gradient(135deg, #FF6B00 0%, #FFA500 100%)' : (b.status === 'rejected' ? '#FEE2E2' : 'linear-gradient(180deg, #FEF9C3 0%, #FEF08A 100%)')))))}; color: ${isCancelled ? '#991B1B' : (isCompleted ? '#15803D' : (isSkipped ? '#C2410C' : ((isInService || isTurnNow) ? '#FFFFFF' : (b.status === 'rejected' ? '#991B1B' : '#854D0E'))))}; border: 1.5px solid ${isCancelled ? '#FECACA' : (isCompleted ? '#86EFAC' : (isSkipped ? '#FDBA74' : (isInService ? '#6EE7B7' : (isTurnNow ? '#FDBA74' : (b.status === 'rejected' ? '#FECACA' : '#FDE047')))))}; box-shadow: ${(isTurnNow || isInService) ? '0 0 16px rgba(255, 107, 0, 0.8)' : '0 2px 8px rgba(0,0,0,0.06)'}; display: flex; align-items: center; justify-content: center; gap: 4px; font-size: 9.5px; font-weight: 900; z-index: 6; font-family: 'Cairo', 'Tajawal', sans-serif;">
              ${isCancelled ? '<span>تم الإلغاء</span> <span>❌</span>' : (isCompleted ? '<span>انتهت الخدمة</span> <span>✅</span>' : (isSkipped ? '<span>تخطي مؤقت</span> <span>⏭️</span>' : (isInService ? '<span>جاري الخدمة</span> <span>✨</span>' : (isTurnNow ? '<span>دوركِ الآن!</span> <span>🔔</span>' : (b.status === 'rejected' ? '<span>مرفوض</span> <span>❌</span>' : '<span>بانتظار القبول</span> <span>⏳</span>')))))}
            </div>
          ` : `
            <!-- Clickable tooltip/feedback over Confirmed Badge -->
            <div id="queueStatusBadge" onclick="showToast('تم تأكيد حجز دوركِ بنجاح ✅', 'success')" style="position: absolute; left: 69.3%; top: 28.0%; width: 27.6%; height: 11.5%; cursor: pointer; z-index: 6;" title="تم تأكيد دورك">
              <span class="sr-only">تم تأكيد دورك</span>
            </div>
          `}

          <!-- 3. Dynamic Booking Code Box -->
          <div onclick="navigator.clipboard?.writeText('${b.code}'); showToast('تم نسخ رقم الحجز ${b.code} 📋', 'info');" style="position: absolute; left: 79.6%; top: 54.8%; transform: translate(-50%, -50%); width: 22%; height: 8%; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 6;" title="انقر لنسخ رقم الحجز ${b.code}">
            <strong style="color: #2D0C1E; font-size: 11.5px; font-weight: 900; direction: ltr; letter-spacing: 0.3px; font-family: 'Cairo', 'Tajawal', sans-serif;">
              ${b.code}
            </strong>
          </div>

          <!-- 4. Dynamic Current Serving Number (الدور الحالي) -->
          <div id="queueCurrentServingVal" style="position: absolute; left: 69.6%; top: 84.8%; transform: translate(-50%, -50%); width: 9%; height: 10%; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 5;">
            <span class="split-metric-val" style="font-size: 19px; font-weight: 900; color: #FF5500; font-family: 'Cairo', 'Tajawal', sans-serif; line-height: 1;">
              ${!state._initialSyncDone ? '…' : (state._syncError ? '!' : (typeof (b.currentServingNumber ?? b.currentServing) === 'number' ? (b.currentServingNumber ?? b.currentServing) : '—'))}
            </span>
          </div>

          <!-- 5. Dynamic Waiting Ahead Number (المتبقي أمامك — strictly from backend active queue order) -->
          <div id="queueWaitingAheadVal" style="position: absolute; left: 26.1%; top: 84.8%; transform: translate(-50%, -50%); width: 12%; height: 10%; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 5;">
            <span class="split-metric-val" style="font-size: ${(isTurnNow || isSkipped || state._syncError) ? '12.5px' : '19px'}; font-weight: 900; color: ${state._syncError ? '#DC2626' : (isSkipped ? '#C2410C' : ((b.waitingAhead === 0 || isTurnNow) ? '#10B981' : '#16A34A'))}; font-family: 'Cairo', 'Tajawal', sans-serif; line-height: 1;">
              ${!state._initialSyncDone ? '…' : (state._syncError ? 'خطأ' : (isTurnNow ? 'الآن' : (isSkipped ? 'متخطى' : (isConfirmed && typeof b.waitingAhead === 'number' ? b.waitingAhead : '—'))))}
            </span>
          </div>
        </div>
      `}

      ${b.status === 'rejected' ? `
        <div style="margin: 0 14px 12px 14px; padding: 12px 14px; background: #FEF2F2; border: 1.5px solid #FECACA; border-radius: 18px; color: #991B1B; font-size: 12px; display: flex; align-items: flex-start; gap: 10px; box-shadow: 0 2px 8px rgba(220,38,38,0.08);">
          <i class="fa-solid fa-circle-exclamation" style="font-size: 18px; color: #DC2626; margin-top: 2px;"></i>
          <div style="flex: 1;">
            <div style="font-weight: 900; font-size: 13px; color: #7F1D1D; margin-bottom: 3px;">نأسف، لم تتم الموافقة على طلب الحجز</div>
            <div style="font-size: 11.5px; font-weight: 700; color: #991B1B; line-height: 1.4;">السبب: ${b.rejectionReason || 'نعتذر، المشغل مكتمل حالياً ولا يمكن استقبال أدوار إضافية'}</div>
          </div>
        </div>
      ` : ''}

      <!-- 1. Dynamic Stepper Progress Bar (Figma Screen 06 Exact Matching Image 2) -->
      <div class="queue-stepper-box" style="margin: 4px 14px 14px 14px; direction: rtl;">
        <!-- 4-Step Progress Track -->
        <div style="position: relative; width: 100%; padding: 0 10px;">
          <!-- Background Inactive Track Line -->
          <div style="position: absolute; top: 13px; right: 28px; left: 28px; height: 3px; background: #E7C9D6; z-index: 1;"></div>
          <!-- Active Glowing Orange Track Line -->
          <div style="position: absolute; top: 13px; right: 28px; width: ${stepperLineWidth === 0 ? '0%' : (stepperLineWidth === 33 ? '33%' : (stepperLineWidth === 66 ? '66%' : 'calc(100% - 56px)'))}; height: 3.5px; background: linear-gradient(270deg, #FF5500, #FFAA00); box-shadow: 0 0 8px rgba(255, 85, 0, 0.6); z-index: 2; transition: width 0.4s ease;"></div>

          <!-- Nodes Container -->
          <div style="position: relative; z-index: 3; display: flex; align-items: flex-start; justify-content: space-between;">
            <!-- Step 1 (Right): تم إرسال الطلب -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 68px;">
              <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FF7B00; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(255, 85, 0, 0.4);">
                <i class="fa-solid fa-check" style="color: #FFFFFF; font-size: 11px;"></i>
              </div>
              <span style="font-size: 11px; font-weight: 800; color: #4A1D2B; margin-top: 6px; white-space: nowrap; font-family: 'Cairo', 'Tajawal', sans-serif;">تم إرسال الطلب</span>
            </div>

            <!-- Step 2: تمت الموافقة -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 68px;">
              ${b.status === 'rejected' ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #DC2626; border: 2px solid #EF4444; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(220, 38, 38, 0.4);">
                  <i class="fa-solid fa-xmark" style="color: #FFFFFF; font-size: 11px;"></i>
                </div>
              ` : step2Active ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FFAA00; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 3.5px rgba(255, 170, 0, 0.45), 0 0 10px rgba(255, 85, 0, 0.7);">
                  <span style="color: #FFFFFF; font-size: 11px;">⏳</span>
                </div>
              ` : `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FF7B00; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(255, 85, 0, 0.4);">
                  <i class="fa-solid fa-check" style="color: #FFFFFF; font-size: 11px;"></i>
                </div>
              `}
              <span style="font-size: 11px; font-weight: ${step2Active || b.status === 'rejected' ? '900' : '800'}; color: ${b.status === 'rejected' ? '#DC2626' : (step2Active ? '#FF5500' : '#4A1D2B')}; margin-top: 6px; white-space: nowrap; font-family: 'Cairo', 'Tajawal', sans-serif;">
                ${b.status === 'rejected' ? 'تم الرفض' : (b.status === 'pending' ? 'بانتظار الموافقة' : 'تمت الموافقة')}
              </span>
            </div>

            <!-- Step 3: في الإنتظار / متخطى / ملغي -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 68px;">
              ${isSkipped ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #EA580C; border: 2px solid #FDBA74; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(234, 88, 12, 0.4);">
                  <span style="color: #FFFFFF; font-size: 11px;">⏭</span>
                </div>
              ` : isCancelled ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #DC2626; border: 2px solid #EF4444; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(220, 38, 38, 0.4);">
                  <i class="fa-solid fa-xmark" style="color: #FFFFFF; font-size: 11px;"></i>
                </div>
              ` : step3Active ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FFAA00; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 3.5px rgba(255, 170, 0, 0.45), 0 0 12px rgba(255, 85, 0, 0.8);">
                  <span style="color: #FFFFFF; font-size: 13px; line-height: 1; font-weight: 900;">✦</span>
                </div>
              ` : step3Done ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FF7B00; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(255, 85, 0, 0.4);">
                  <i class="fa-solid fa-check" style="color: #FFFFFF; font-size: 11px;"></i>
                </div>
              ` : `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FFF5F8; border: 2px solid #D1B3C4; display: flex; align-items: center; justify-content: center;"></div>
              `}
              <span style="font-size: 11px; font-weight: ${(step3Active || isSkipped || isCancelled) ? '900' : (step3Done ? '800' : '700')}; color: ${isCancelled ? '#DC2626' : (isSkipped ? '#C2410C' : (step3Active ? '#FF5500' : (step3Done ? '#4A1D2B' : '#734F60')))}; margin-top: 6px; white-space: nowrap; font-family: 'Cairo', 'Tajawal', sans-serif; ${step3Active ? 'text-shadow: 0 0 6px rgba(255, 85, 0, 0.35);' : ''}">
                ${isSkipped ? 'تم التخطي' : (isCancelled ? 'تم الإلغاء' : 'في الإنتظار')}
              </span>
            </div>

            <!-- Step 4 (Left): جاء دورك -->
            <div style="display: flex; flex-direction: column; align-items: center; width: 68px;">
              ${step4Done ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FF7B00; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(255, 85, 0, 0.4);">
                  <i class="fa-solid fa-check" style="color: #FFFFFF; font-size: 11px;"></i>
                </div>
              ` : step4Active ? `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FF5500; border: 2px solid #FFAA00; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 4px rgba(255, 170, 0, 0.5), 0 0 14px rgba(255, 85, 0, 0.9);">
                  <i class="fa-solid fa-bell" style="color: #FFFFFF; font-size: 11px;"></i>
                </div>
              ` : `
                <div style="width: 26px; height: 26px; border-radius: 50%; background: #FFF5F8; border: 2px solid #D1B3C4; display: flex; align-items: center; justify-content: center;"></div>
              `}
              <span style="font-size: 11px; font-weight: ${step4Active ? '900' : (step4Done ? '800' : '700')}; color: ${step4Active ? '#FF5500' : (step4Done ? '#4A1D2B' : '#734F60')}; margin-top: 6px; white-space: nowrap; font-family: 'Cairo', 'Tajawal', sans-serif; ${step4Active ? 'text-shadow: 0 0 8px rgba(255, 85, 0, 0.4);' : ''}">
                ${step4Active ? 'جاء دورك!' : 'جاء دورك'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Services in Queue Card (Figma Exact 3D Capsule Matching Image 2) -->
      <div class="queue-services-card" style="background: linear-gradient(180deg, #FFEBF3 0%, #FFDFEB 100%); border: 1px solid #FFD0E2; border-radius: 24px; padding: 12px 14px; margin: 0 14px 12px 14px; box-shadow: 0 4px 14px rgba(236, 72, 153, 0.08), inset 0 1px 2px #FFFFFF; direction: rtl;">
        <!-- Card Header with Scissors Icon -->
        <div style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; margin-bottom: 10px;">
          <i class="fa-solid fa-scissors" style="color: #FF5500; font-size: 16px; transform: rotate(-45deg);"></i>
          <span style="font-size: 14px; font-weight: 900; color: #2D0A1E; font-family: 'Cairo', 'Tajawal', sans-serif;">خدماتك في الدور</span>
        </div>

        <!-- Dynamic Service Capsule Rows -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${(b.services && b.services.length > 0 ? b.services : [{ name: 'قص الشعر', price: 150 }, { name: 'منكير', price: 80 }]).map(srv => `
            <div class="queue-service-capsule" style="background: #FFFFFF; border-radius: 9999px; display: flex; align-items: center; justify-content: space-between; padding: 4px 6px; box-shadow: 0 3px 8px rgba(236, 72, 153, 0.08), inset 0 1px 1px #FFFFFF;">
              <!-- Right: Circular Image Thumbnail + Service Name -->
              <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${getServicePhoto(srv)}" alt="${srv.name}" style="width: 38px; height: 38px; border-radius: 50%; object-fit: cover; display: block; border: 1.5px solid #FFDFEB; box-shadow: 0 2px 4px rgba(0,0,0,0.06);">
                <span style="font-size: 14px; font-weight: 800; color: #2D0A1E; font-family: 'Cairo', 'Tajawal', sans-serif;">${srv.name}</span>
              </div>
              
              <!-- Left: 3D Pill Price Badge -->
              <div style="background: linear-gradient(180deg, #FFF0F6 0%, #FFDFEB 100%); border: 1px solid #FFCCD9; border-radius: 9999px; padding: 4px 14px; font-size: 13px; font-weight: 900; color: #2D0A1E; box-shadow: inset 0 1px 2px #FFFFFF; font-family: 'Cairo', 'Tajawal', sans-serif; display: flex; align-items: center; justify-content: center; min-width: 68px;">
                ${srv.price} ريال
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 3. Warm Peach Notification Chime Alert Card (Figma Screen Matching Image 2) -->
      <div class="queue-alert-card" style="background: linear-gradient(180deg, #FFF7EE 0%, #FFEDDD 100%); border: 1px solid #FCD9BD; border-radius: 20px; padding: 10px 14px; margin: 0 14px 12px 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: 0 3px 10px rgba(249, 115, 22, 0.08), inset 0 1px 2px #FFFFFF; direction: rtl;">
        <!-- Right side (first in RTL): Outlined Orange Bell -->
        <div style="font-size: 22px; color: #EA580C; flex-shrink: 0; display: flex; align-items: center; justify-content: center; margin-right: 2px;">
          <i class="fa-regular fa-bell"></i>
        </div>

        <!-- Left / Center: Dynamic Text -->
        <div style="flex: 1; text-align: center; font-family: 'Cairo', 'Tajawal', sans-serif;">
          <div style="font-size: 12.5px; font-weight: 900; color: #431407; margin-bottom: 2px;">
            <span id="queueWaitingNoteVal">${waitingNote}</span>
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #9A3412;">
            ${isSkipped ? 'رقم دورك الأصلي محفوظ ولا يلغى حجزك ⏭️' : (isInService ? 'نتمنى لكِ تجربة مميزة في المشغل ✨' : 'تحديث تلقائي مباشر لقائمة الانتظار 🔔')}
          </div>
        </div>
      </div>

      <!-- 4. Interactive 3D Pill Action Buttons (Figma Screen Matching Image 2) -->
      <div style="display: flex; gap: 8px; margin: 4px 14px 22px 14px; direction: rtl;">
        ${isCompleted ? `
          <button type="button" class="btn-glow" style="flex: 1; height: 44px; border-radius: 9999px; font-size: 13.5px; font-weight: 900;" onclick="navMobile('salons')">
            <i class="fa-solid fa-plus"></i> حجز دور جديد
          </button>
        ` : !isCancelled ? `
          <!-- Button 1 (Right): تفاصيل الحجز -->
          <button type="button" class="btn-queue-details" onclick="showBookingDetailsModal('${b.id}')"
            style="flex: 1; height: 42px; border-radius: 9999px; background: linear-gradient(180deg, #FFFFFF 0%, #FFE8F1 100%); border: 1px solid #FFD3E3; box-shadow: 0 4px 10px rgba(236, 72, 153, 0.12), inset 0 1px 2px #FFFFFF; color: #3B0E23; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-family: 'Cairo', 'Tajawal', sans-serif; transition: all 0.2s ease; outline: none;"
            onmouseenter="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 14px rgba(236, 72, 153, 0.2), inset 0 1px 2px #FFFFFF;'"
            onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 10px rgba(236, 72, 153, 0.12), inset 0 1px 2px #FFFFFF;'"
            onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
            <i class="fa-regular fa-rectangle-list" style="font-size: 14px; color: #3B0E23;"></i>
            <span>تفاصيل الحجز</span>
          </button>

          <!-- Button 2 (Center): تعديل الطلب -->
          <button type="button" class="btn-queue-edit" onclick="openEditBookingModal('${b.id}')"
            style="flex: 1; height: 42px; border-radius: 9999px; background: linear-gradient(180deg, #FFFFFF 0%, #FFE8F1 100%); border: 1px solid #FFD3E3; box-shadow: 0 4px 10px rgba(236, 72, 153, 0.12), inset 0 1px 2px #FFFFFF; color: #3B0E23; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-family: 'Cairo', 'Tajawal', sans-serif; transition: all 0.2s ease; outline: none;"
            onmouseenter="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 14px rgba(236, 72, 153, 0.2), inset 0 1px 2px #FFFFFF;'"
            onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 10px rgba(236, 72, 153, 0.12), inset 0 1px 2px #FFFFFF;'"
            onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
            <i class="fa-regular fa-pen-to-square" style="font-size: 13.5px; color: #3B0E23;"></i>
            <span>تعديل الطلب</span>
          </button>

          <!-- Button 3 (Left): إلغاء الطلب -->
          <button type="button" class="btn-queue-cancel" onclick="openCancelBookingModal('${b.id}')"
            style="flex: 1; height: 42px; border-radius: 9999px; background: linear-gradient(180deg, #FFFFFF 0%, #FFE8F1 100%); border: 1px solid #FFCCD9; box-shadow: 0 4px 10px rgba(236, 72, 153, 0.12), inset 0 1px 2px #FFFFFF; color: #DC2626; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-family: 'Cairo', 'Tajawal', sans-serif; transition: all 0.2s ease; outline: none;"
            onmouseenter="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 14px rgba(220, 38, 38, 0.2), inset 0 1px 2px #FFFFFF;'"
            onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 10px rgba(236, 72, 153, 0.12), inset 0 1px 2px #FFFFFF;'"
            onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
            <i class="fa-solid fa-xmark" style="font-size: 14px; color: #DC2626;"></i>
            <span>إلغاء الطلب</span>
          </button>
        ` : `
          <button type="button" class="btn-glow" style="flex: 1; height: 44px; border-radius: 9999px; font-size: 13.5px; font-weight: 900;" onclick="navMobile('salons')">حجز دور جديد</button>
        `}
      </div>
      <div style="height: 38px;"></div>
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 8: MY BOOKINGS & GIFTS INBOX (my_bookings.jpeg + my_bookings_actions.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'bookings') {
    window.cyclePastBookings = function() {
      state.pastBookingIndex = ((state.pastBookingIndex || 0) + 1);
      renderMobile();
    };
    const activeBookings = state.myBookingsList.filter(b => b.status !== 'completed' && b.status !== 'cancelled');
    const historyBookings = [
      ...state.myBookingsList.filter(b => b.status === 'completed' || b.status === 'cancelled'),
      ...state.pastBookingsList
    ];

    const currentBooking = activeBookings[0] || state.myBookingsList[0];
    const bookedSalon = (currentBooking && state.salons.find(s => s.name === currentBooking.salonName || s.id === currentBooking.salonId)) || state.salons[0] || {
      id: 'taj_al_aroos',
      name: 'تاج العروس',
      type: 'صالون نسائي',
      city: 'الخرج',
      image: 'assets/extracted/salon_taj_al_aroos_figma.png',
      phone: '0551100221',
      district: 'حي الخزامى'
    };
    const salonImg = (bookedSalon.id === 'taj_al_aroos' || bookedSalon.name === 'تاج العروس')
      ? 'assets/extracted/salon_taj_al_aroos_figma.png'
      : (bookedSalon.image || 'assets/extracted/salon_taj_al_aroos_figma.png');
    const isBookedFav = state.favorites.includes(bookedSalon.id);
    const subTab = state.mobileSubTab || 'bookings';

    c.innerHTML = `
      <!-- 1. Unified Bookings Hero Banner (Figma Image 2 Exact Asset with Interactive Buttons) -->
      <div class="bookings-hero-banner-container" style="position: relative; width: 100%; overflow: hidden; line-height: 0; background: #2A091A; margin-bottom: 8px;">
        <img src="assets/extracted/bookings_header_hero_figma.jpg" alt="حجوزاتي — تاج العروس" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive Back Arrow Button -->
        <button type="button" class="btn-bookings-back" onclick="goBackMobile()" aria-label="الرجوع" title="الرجوع"
          style="position: absolute; left: 1.88%; top: 1.66%; width: 8.28%; height: 15.56%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الرجوع</span>
        </button>

        <!-- Interactive Al-Kharj Location Button -->
        <button type="button" class="btn-bookings-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})"
          style="position: absolute; left: 12.19%; top: 3.31%; width: 21.88%; height: 13.25%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          ${renderHeaderCityOverlay()}
          <span class="sr-only">اختيار المدينة</span>
        </button>

        <!-- Interactive SAYH Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 35.94%; top: 1.32%; width: 48.44%; height: 16.89%; cursor: pointer;"></div>

        <!-- Interactive Notification Bell Button -->
        <button type="button" class="btn-bookings-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات"
          style="position: absolute; left: 88.28%; top: 1.66%; width: 9.38%; height: 15.56%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الإشعارات</span>
        </button>

        <!-- Interactive Heart Favorite Button on Salon Photo -->
        <button type="button" class="btn-salon-fav" onclick="toggleSalonFavorite('${bookedSalon.id}')" aria-label="${isBookedFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" title="${isBookedFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}"
          style="position: absolute; left: 3.13%; top: 28.15%; width: 8.59%; height: 18.21%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(225, 29, 72, 0.75)'" onmouseleave="this.style.boxShadow='none'"
          onmousedown="this.style.transform='scale(0.9)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">المفضلة</span>
        </button>

        <!-- Interactive Location Button 'الموقع' (Direct Google Maps Launch) -->
        <button type="button" class="btn-salon-location" onclick="openSalonLocation(${bookedSalon.lat || 24.1485}, ${bookedSalon.lng || 47.3090}, '${bookedSalon.mapUrl || ''}', '${bookedSalon.name}', '${bookedSalon.district || ''}', '${bookedSalon.city || ''}')" aria-label="الموقع" title="عرض موقع ${bookedSalon.name} على خرائط Google 📍"
          style="position: absolute; left: 54.69%; top: 66.23%; width: 21.09%; height: 19.87%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الموقع</span>
        </button>

        <!-- Interactive Call Button 'اتصال' (Direct Native tel: Dialer Launch) -->
        <button type="button" class="btn-salon-call" onclick="callSalonPhone('${bookedSalon.phone || '0551100221'}', '${bookedSalon.name}')" aria-label="اتصال" title="اتصال بمشغل ${bookedSalon.name} (${bookedSalon.phone || '0551100221'}) 📞"
          style="position: absolute; left: 77.34%; top: 66.23%; width: 20.31%; height: 19.87%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">اتصال</span>
        </button>
      </div>

      <!-- 3. Segmented Switch / Tabs (Figma Image 2 Exact Frosted 3D Glass Design: حجوزاتي on Right, الهدايا on Left) -->
      <div class="bookings-segmented-tabs" style="margin: 4px 14px 10px 14px; height: 52px; background: rgba(255, 255, 255, 0.42); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1.5px solid rgba(255, 255, 255, 0.9); border-radius: 32px; padding: 4px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 16px rgba(210, 80, 120, 0.1), inset 0 1px 2px rgba(255, 255, 255, 0.95); direction: rtl; box-sizing: border-box;">
        
        <!-- Right: حجوزاتي Button -->
        <button type="button" class="tab-btn-bookings" onclick="state.mobileSubTab='bookings'; renderMobile();"
          style="flex: 1; height: 100%; border-radius: 26px; padding: 0 14px; font-size: 15px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.25s ease; box-sizing: border-box; outline: none; ${subTab === 'bookings' 
            ? 'background: linear-gradient(180deg, #FFA229 0%, #FF6000 55%, #EB4D00 100%); border: 1.5px solid rgba(255, 240, 215, 0.95); box-shadow: 0 2px 10px rgba(255, 90, 0, 0.45), inset 0 1.5px 2px rgba(255, 255, 255, 0.85), inset 0 -2px 3px rgba(180, 40, 0, 0.25); color: #FFFFFF;' 
            : 'background: transparent; border: none; box-shadow: none; color: #2D0A1E;'}"
          onmouseenter="${subTab !== 'bookings' ? 'this.style.backgroundColor=\"rgba(255,255,255,0.4)\"' : ''}"
          onmouseleave="${subTab !== 'bookings' ? 'this.style.backgroundColor=\"transparent\"' : ''}">
          <span>حجوزاتي</span>
          <i class="fa-regular fa-calendar-check" style="font-size: 16px; ${subTab === 'bookings' ? 'color: #FFFFFF;' : 'color: #2D0A1E;'}"></i>
        </button>

        <!-- Left: الهدايا Button (Replacing الخدمات as requested) -->
        <button type="button" class="tab-btn-gifts" onclick="state.mobileSubTab='gifts'; renderMobile();"
          style="flex: 1; height: 100%; border-radius: 26px; padding: 0 14px; font-size: 15px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.25s ease; box-sizing: border-box; outline: none; ${subTab === 'gifts' 
            ? 'background: linear-gradient(180deg, #FFA229 0%, #FF6000 55%, #EB4D00 100%); border: 1.5px solid rgba(255, 240, 215, 0.95); box-shadow: 0 2px 10px rgba(255, 90, 0, 0.45), inset 0 1.5px 2px rgba(255, 255, 255, 0.85), inset 0 -2px 3px rgba(180, 40, 0, 0.25); color: #FFFFFF;' 
            : 'background: transparent; border: none; box-shadow: none; color: #2D0A1E;'}"
          onmouseenter="${subTab !== 'gifts' ? 'this.style.backgroundColor=&#39;rgba(255,255,255,0.4)&#39;' : ''}"
          onmouseleave="${subTab !== 'gifts' ? 'this.style.backgroundColor=&#39;transparent&#39;' : ''}">
          <span>الهدايا</span>
          <i class="fa-solid fa-gift" style="font-size: 16px; ${subTab === 'gifts' ? 'color: #FFFFFF;' : 'color: #2D0A1E;'}"></i>
        </button>

      </div>

      ${subTab === 'gifts' ? `
        <div style="padding: 0 14px;">
          <h3 style="font-size: 14px; font-weight: 900; margin-bottom: 8px;">إدارة الهدايا الواردة والصادرة 🎁</h3>
          ${state.giftsList.length === 0 ? `
            <div class="glow-card" style="text-align: center; padding: 20px;">
              <p style="font-size: 12.5px; color: var(--text-muted); margin-bottom: 10px;">لا توجد هدايا مسجلة حالياً</p>
              <button class="btn-glow" onclick="state.giftStep=1; navMobile('gifts');">فاجئ من تحب 🎁</button>
            </div>
          ` : state.giftsList.map(g => {
            const shareLink = g.shareUrl ? (window.location.origin + g.shareUrl) : `${window.location.origin}/?gift=${g.id}&token=${g.shareToken || ''}`;
            const senderDisplay = (g.senderName || '').trim() || 'شخص غالي';
            const waText = encodeURIComponent(`سيح 1 | فاجئ من تحب\n\n🎁 عندك هدية حلوة من شخص غالي! 💕\n\nأهداكِ: ${senderDisplay}\n\nافتحي سيح1 واكتشفي هديتك 🎁\n${shareLink}`);
            const waPhone = (g.recipientPhone || '').replace(/^0/, '966');
            const waHref = `https://wa.me/${waPhone}?text=${waText}`;
            const isRejected = g.recipientStatus === 'declined' || g.recipientStatus === 'rejected';
            const isPaid = g.paymentStatus === 'paid' || g.paymentStatus === 'confirmed';
            const isCompleted = g.paymentStatus === 'completed' || g.giftStatus === 'completed';
            const isUnderReview = g.paymentStatus === 'payment_under_review' || g.paymentStatus === 'pending_verification' || g.paymentStatus === 'transfer_reported' || (g.transferReported && !isPaid && !isCompleted);

            let statusText = 'بانتظار موافقة المستفيدة ⏳';
            let statusBg = '#FEF3C7';
            let statusColor = '#B45309';
            if (isRejected) {
              statusText = 'مرفوضة من المستفيدة ❌';
              statusBg = '#FEE2E2';
              statusColor = '#991B1B';
            } else if (isCompleted) {
              statusText = 'مكتملة التنفيذ ✅';
              statusBg = '#DCFCE7';
              statusColor = '#15803D';
            } else if (isPaid) {
              statusText = 'تم الدفع ✅';
              statusBg = '#DCFCE7';
              statusColor = '#15803D';
            } else if (isUnderReview) {
              statusText = 'الدفع تحت المراجعة ⏳';
              statusBg = '#FFEDD5';
              statusColor = '#C2410C';
            } else if (g.recipientStatus === 'accepted') {
              statusText = 'وافقت المستفيدة — في انتظار الدفع 💳';
              statusBg = '#E0F2FE';
              statusColor = '#0369A1';
            }

            return `
            <div class="glow-card" style="margin: 8px 0; padding: 14px;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F9D5DF; padding-bottom: 6px; margin-bottom: 8px; gap: 6px;">
                <strong style="font-size: 13px; color: #2D0C1E;">🎁 ${g.salonName} (${g.code})</strong>
                <span style="font-size: 10px; font-weight: 800; padding: 3px 9px; border-radius: 10px; background: ${statusBg}; color: ${statusColor}; white-space: nowrap;">
                  ${statusText}
                </span>
              </div>
              <div style="font-size: 12px; color: var(--text-body); line-height: 1.7;">
                <div><strong>من المُهدي:</strong> ${g.senderName} &nbsp;|&nbsp; <strong>للمستفيدة:</strong> ${g.recipientName}</div>
                <div><strong>الخدمات:</strong> ${g.serviceLabel} &nbsp;|&nbsp; <strong>الموعد:</strong> ${g.date} ${g.time}</div>
                <div style="font-size: 11px; color: var(--accent-magenta); margin-top: 3px;">💌 "${g.notes}"</div>
              </div>

              <!-- Step 2: WhatsApp Share Link & Recipient Preview (Before Recipient Accepts/Rejects) -->
              ${g.recipientStatus === 'pending_recipient' ? `
                <div style="margin-top: 10px; background: #FFF8FA; border: 1px dashed #F9A8D4; border-radius: 12px; padding: 9px;">
                  <div style="font-size: 11px; font-weight: 800; color: #831843; margin-bottom: 6px;">🔗 رابط الهدية الخاص بالمستفيدة:</div>
                  <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                    <a href="${waHref}" target="_blank" class="btn-glow" style="flex: 1.4; padding: 7px 10px; font-size: 11px; background: #16A34A; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 5px;">
                      <i class="fa-brands fa-whatsapp"></i> إرسال عبر واتساب
                    </a>
                    <button type="button" class="btn-glow-outline" style="flex: 1; padding: 7px 8px; font-size: 11px;" onclick="openRecipientGiftLink(${g.id}, '${g.shareToken || ''}')">
                      فتح رابط المستفيدة 👁️
                    </button>
                  </div>
                </div>
              ` : ''}

              ${g.rescheduleStatus === 'pending_approval' ? `
                <div style="margin-top: 8px; background: #FFF7ED; border: 1.5px solid #FDBA74; border-radius: 12px; padding: 9px;">
                  <div style="font-size: 11.5px; font-weight: 900; color: #9A3412; margin-bottom: 4px;">📅 طلب تغيير موعد من المستفيدة:</div>
                  <div style="font-size: 11px; color: #4B1E2D; margin-bottom: 6px;">الموعد المطلوب: <strong>${g.requestedDate} — ${g.requestedTime}</strong> (بدلاً من ${g.date} — ${g.time})</div>
                  <div style="display: flex; gap: 6px;">
                    <button type="button" class="btn-glow" style="flex: 1.3; padding: 6px; font-size: 11px; background: #16A34A;" onclick="decideGiftReschedule(${g.id}, 'approve')">موافقة على الموعد ✔</button>
                    <button type="button" class="btn-glow-outline" style="flex: 1; padding: 6px; font-size: 11px; color: #DC2626; border-color: #FCA5A5;" onclick="decideGiftReschedule(${g.id}, 'reject')">رفض التغيير ✖</button>
                  </div>
                </div>
              ` : ''}

              <!-- Step 5: Sender Payment Panel (Unlocked ONLY after recipient approval) -->
              ${g.recipientStatus === 'accepted' && !isPaid && !isCompleted ? `
                <div style="margin-top: 10px; background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 12px; padding: 10px;">
                  <div style="font-size: 11px; font-weight: 900; color: #166534; margin-bottom: 4px;">💳 إتمام دفع الهدية (للمُهدي فقط):</div>
                  <div style="font-size: 11px; color: #14532D;">${g.bankName || 'مصرف الراجحي'} — <strong>${g.iban || 'SA4480000201608010000001'}</strong></div>
                  <div style="font-size: 12.5px; font-weight: 900; color: var(--primary); margin: 4px 0;">إجمالي المبلغ المطلوب: ${g.totalPrice} ريال</div>
                  ${!isUnderReview ? `
                    <div style="margin-top: 6px; margin-bottom: 6px;">
                      <label style="display: block; font-size: 11px; font-weight: 800; color: #166534; margin-bottom: 4px;">📎 إرفاق صورة إيصال التحويل (اختياري/موصى به):</label>
                      <input type="file" accept="image/*" id="giftReceiptInp_${g.id}" onchange="handleGiftReceiptUpload(${g.id}, this)" style="width: 100%; font-size: 11px; background: white; padding: 4px; border-radius: 8px; border: 1px solid #BBF7D0;">
                      <div id="giftReceiptPreview_${g.id}" style="margin-top: 4px;"></div>
                    </div>
                    <button class="btn-glow" style="width: 100%; margin-top: 4px; background: #16A34A; font-size: 11.5px; padding: 8px;" onclick="notifyGiftTransferSent(${g.id})">
                      تأكيد التحويل وإرسال الإيصال للمشغل 💳
                    </button>
                  ` : `
                    <div style="font-size: 11px; font-weight: 800; color: #C2410C; margin-top: 6px; background: #FFF7ED; padding: 6px 8px; border-radius: 8px; border: 1px solid #FDBA74;">
                      ⏳ الدفع تحت المراجعة — بانتظار تأكيد المشغل استلام المبلغ
                    </div>
                  `}
                </div>
              ` : ''}
            </div>
          `;
          }).join('')}
        </div>
      ` : `
        <div style="padding: 0 14px;">
          <!-- 4. Dynamic Heading with Real Active Bookings Count (Image 1 Exact Design) -->
          <div style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; direction: rtl; margin: 12px 2px 10px 2px;">
            <span style="font-size: 16px; font-weight: 900; color: #2D0A1E;">حجوزاتي الحالية</span>
            <span class="badge-bookings-count" style="width: 24px; height: 24px; border-radius: 50%; background: linear-gradient(135deg, #FFA000, #FF5500); color: white; display: inline-flex; align-items: center; justify-content: center; font-size: 12.5px; font-weight: 900; box-shadow: 0 2px 6px rgba(255, 85, 0, 0.4);">${activeBookings.length}</span>
          </div>

          ${activeBookings.length === 0 ? `
            <div class="glow-card" style="text-align: center; padding: 20px;">
              <p style="font-size: 12.5px; color: var(--text-muted); margin-bottom: 10px;">لا توجد حجوزات نشطة حالياً</p>
              <button class="btn-glow" onclick="navMobile('salons')">حجز دور جديد</button>
            </div>
          ` : activeBookings.map(b => `
            <!-- Live Booking Card (Figma Image 2 Exact Frosted 3D Glowing Card) -->
            <div class="live-booking-card" style="margin: 6px 2px 14px 2px; background: linear-gradient(180deg, #FFF9FB 0%, #FFFFFF 100%); border-radius: 26px; border: 1.6px solid #FFAB80; box-shadow: 0 4px 20px rgba(220, 80, 120, 0.12), 0 0 16px rgba(255, 160, 100, 0.18), inset 0 1px 2px rgba(255, 255, 255, 0.95); padding: 12px 14px; position: relative;">
              
              <!-- 1. Top Bar: Status Badge (Left) & Title + People Icon (Right) -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; direction: rtl;">
                <!-- Right: Title -->
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="font-size: 15px; font-weight: 900; color: #2D0A1E;">${b.title}</span>
                  <i class="fa-solid ${b.kind === 'turn' ? 'fa-users' : 'fa-calendar-days'}" style="color: #2D0A1E; font-size: 14px;"></i>
                </div>

                <!-- Left: Status Badge -->
                <div style="background: ${b.status === 'confirmed' ? '#E8F5E9' : '#FEF3C7'}; border: 1.2px solid ${b.status === 'confirmed' ? '#A5D6A7' : '#FCD34D'}; border-radius: 16px; padding: 2px 10px; font-size: 11px; font-weight: 900; color: ${b.status === 'confirmed' ? '#15803D' : '#B45309'}; display: inline-flex; align-items: center; gap: 4px;">
                  ${b.status === 'confirmed' 
                    ? '<i class="fa-solid fa-circle-check" style="color: #16A34A; font-size: 12px;"></i> <span>مؤكد</span>' 
                    : '<span style="font-size: 10px;">⏳</span> <span>بانتظار الموافقة</span>'}
                </div>
              </div>

              <!-- 2. Middle Row: Ticket Circle (Left) & Service + Queue Stats (Right) -->
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; direction: ltr;">
                
                <!-- Left: 3D Ticket Circle (رقم دورك) with Golden Halo -->
                ${b.kind === 'turn' ? `
                  <div onclick="openBookingQueueDetails('${b.id}')" title="عرض تفاصيل الدور في الطابور"
                    style="cursor: pointer; width: 108px; height: 108px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #5A2012 0%, #2A0C08 70%, #150503 100%); border: 2.5px solid #FF9800; box-shadow: 0 0 16px rgba(255, 152, 0, 0.65), inset 0 0 10px rgba(255, 180, 50, 0.3); display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; color: white; transition: all 0.2s ease;"
                    onmouseenter="this.style.transform='scale(1.04)'" onmouseleave="this.style.transform='scale(1)'">
                    <span style="font-size: 10.5px; font-weight: 800; color: #FFE4CC; margin-bottom: 2px;">رقم دورك</span>
                    <span style="font-size: 34px; font-weight: 900; color: #FFFFFF; line-height: 1; text-shadow: 0 0 8px rgba(255, 200, 100, 0.5);">${b.turnNumber}</span>
                    <div style="font-size: 13px; margin-top: 3px; line-height: 1; color: #FFE0B2;"><i class="fa-solid fa-ticket" style="font-size: 13px;"></i></div>
                  </div>
                ` : `
                  <div onclick="openBookingQueueDetails('${b.id}')" title="عرض تفاصيل الحجز"
                    style="cursor: pointer; width: 108px; height: 108px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #5A2012 0%, #2A0C08 70%, #150503 100%); border: 2.5px solid #FF9800; box-shadow: 0 0 16px rgba(255, 152, 0, 0.65), inset 0 0 10px rgba(255, 180, 50, 0.3); display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; color: white; transition: all 0.2s ease;"
                    onmouseenter="this.style.transform='scale(1.04)'" onmouseleave="this.style.transform='scale(1)'">
                    <span style="font-size: 10.5px; font-weight: 800; color: #FFE4CC; margin-bottom: 2px;">حجز مسبق</span>
                    <i class="fa-regular fa-calendar-check" style="font-size: 28px; color: #FFE8C2; margin: 4px 0;"></i>
                    <span style="font-size: 9px; font-weight: 800; color: #FFE4CC;">${String(b.code || 'SAYH').startsWith('#') ? b.code : '#' + (b.code || 'SAYH')}</span>
                  </div>
                `}

                <!-- Right: Service Pill + Stats Pill -->
                <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; direction: rtl;">
                  
                  <!-- Upper Pill: Service Name & Image (Image on Right, Text on Left matching Image 2) -->
                  <div style="background: #FFFFFF; border-radius: 20px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); padding: 4px 6px 4px 14px; display: flex; align-items: center; justify-content: space-between; direction: rtl; cursor: pointer;" onclick="openBookingQueueDetails('${b.id}')">
                    <img src="${b.image || (b.serviceName && b.serviceName.includes('قص') ? 'assets/extracted/service_haircut.jpg' : 'assets/extracted/im2_nails_thumbnail.png')}" alt="${b.serviceName}" style="width: 70px; height: 38px; border-radius: 14px; object-fit: cover; flex-shrink: 0; box-shadow: 0 2px 6px rgba(0,0,0,0.08);">
                    <span style="font-size: 16px; font-weight: 900; color: #2D0A1E; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-left: 8px;">${b.serviceName}</span>
                  </div>

                  <!-- Lower Pill: Queue Stats or Appointment -->
                  ${b.kind === 'turn' ? `
                    <div style="background: #FFFFFF; border-radius: 20px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); padding: 6px 10px; display: flex; align-items: center; justify-content: space-around; direction: rtl; text-align: center;">
                      <!-- Column 1: الدور الحالي -->
                      <div style="flex: 1; border-left: 1px solid #F0D5DE; padding-left: 4px;">
                        <div style="font-size: 11px; font-weight: 800; color: #2D0A1E; margin-bottom: 2px;">الدور الحالي</div>
                        <div style="font-size: 19px; font-weight: 900; color: #FF5500; display: flex; align-items: center; justify-content: center; gap: 5px; direction: rtl;">
                          <i class="fa-solid fa-users" style="font-size: 13px; color: #FF5500;"></i>
                          <span>${typeof (b.currentServingNumber ?? b.currentServing) === 'number' ? (b.currentServingNumber ?? b.currentServing) : '—'}</span>
                        </div>
                      </div>
                      <!-- Column 2: المتبقي أمامك -->
                      <div style="flex: 1; padding-right: 4px;">
                        <div style="font-size: 11px; font-weight: 800; color: #2D0A1E; margin-bottom: 2px;">المتبقي أمامك</div>
                        <div style="font-size: ${(b.status === 'in_service' || (b.status === 'confirmed' && b.waitingAhead === 0) || b.status === 'skipped') ? '13px' : '19px'}; font-weight: 900; color: ${b.status === 'skipped' ? '#C2410C' : '#16A34A'}; display: flex; align-items: center; justify-content: center; gap: 5px; direction: rtl;">
                          <i class="fa-solid fa-users" style="font-size: 13px; color: ${b.status === 'skipped' ? '#C2410C' : '#16A34A'};"></i>
                          <span>${(b.status === 'in_service' || (b.status === 'confirmed' && b.waitingAhead === 0)) ? 'الآن' : (b.status === 'skipped' ? 'متخطى' : (b.status === 'confirmed' && typeof b.waitingAhead === 'number' ? b.waitingAhead : '—'))}</span>
                        </div>
                      </div>
                    </div>
                  ` : `
                    <div style="background: #FFFFFF; border-radius: 20px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); padding: 7px 10px; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; font-weight: 800; color: #2D0A1E; direction: rtl;">
                      <i class="fa-regular fa-calendar-check" style="color: #FF5500; font-size: 14px;"></i>
                      <span>${b.appointment || 'الأحد 22 نوفمبر — 4:00 م'}</span>
                    </div>
                  `}

                </div>
              </div>

              <!-- Booking Payment Status & Deposit Action -->
              ${(() => {
                const totAmt = Number(b.totalAmount ?? b.totalPrice ?? 0);
                const reqDep = Number(b.requiredDeposit || 0);
                const paidAmt = Number(b.amountPaid || 0);
                const remAmt = b.remainingAmount !== undefined ? Number(b.remainingAmount) : Math.max(0, totAmt - paidAmt);
                const pStatus = b.paymentStatus || (reqDep > 0 ? 'awaiting_payment' : 'not_required');
                if (!totAmt && !reqDep) return '';
                const isVerified = pStatus === 'paid_verified' || pStatus === 'paid';
                const isPendingReview = pStatus === 'payment_pending_review' || pStatus === 'pending_verification';
                const isRejectedPay = pStatus === 'payment_rejected';
                const canUploadProof = reqDep > 0 && (pStatus === 'awaiting_payment' || pStatus === 'unpaid' || isRejectedPay);
                const pLabel = isVerified ? 'تم تأكيد دفع المقدم ✅'
                  : (pStatus === 'partially_paid' ? `مدفوع ${paidAmt} ر • المتبقي ${remAmt} ر`
                  : (isPendingReview ? 'إثبات الدفع قيد المراجعة ⏳'
                  : (isRejectedPay ? 'تم رفض إثبات الدفع ⚠️'
                  : (reqDep > 0 ? `مطلوب مقدم ${reqDep} ر` : 'الدفع عند الحضور'))));
                return `
                  <div style="margin-bottom: 10px; background: rgba(255,255,255,0.92); border: 1.5px solid ${isRejectedPay ? '#FECACA' : '#F9D5DF'}; border-radius: 14px; padding: 8px 10px; direction: rtl; font-size: 11px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
                      <div>
                        <strong style="color:${isRejectedPay ? '#B91C1C' : '#4B071D'};">💳 ${pLabel}</strong>
                        <div style="font-size:10px; color:#8A526E;">الإجمالي: ${totAmt} ر • المتبقي: ${remAmt} ر</div>
                      </div>
                      ${canUploadProof ? `
                        <button type="button" class="btn-glow" style="padding: 6px 10px; font-size: 10.5px; background: #16A34A; flex-shrink: 0;" onclick="openBookingDepositPaymentModal('${b.id}')">
                          ${isRejectedPay ? 'إعادة رفع الإثبات 💳' : `رفع إثبات الدفع (${reqDep} ر) 💳`}
                        </button>
                      ` : ''}
                    </div>
                    ${isRejectedPay && b.paymentRejectionReason ? `
                      <div style="margin-top:5px; padding:5px 8px; border-radius:8px; background:#FEF2F2; color:#B91C1C; font-size:10.5px; font-weight:800;">
                        السبب: ${b.paymentRejectionReason}
                      </div>
                    ` : ''}
                  </div>
                `;
              })()}

              <!-- 3. Bottom Row: Action Buttons (تعديل الحجز وإلغاء الحجز) -->
              ${b.pendingAmendment ? `
                <div style="margin-bottom: 8px; padding: 7px 10px; border-radius: 12px; background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E; font-size: 11px; font-weight: 800; direction: rtl;">
                  ⏳ طلب تعديل بانتظار موافقة المشغل (${b.pendingAmendment.newSnapshot?.servicesSummary || b.pendingAmendment.servicesSummary || ''} • ${b.pendingAmendment.priceBreakdown?.newTotal ?? ''} ر)
                </div>
              ` : (Array.isArray(b.amendmentHistory) && b.amendmentHistory.length ? `
                <div style="margin-bottom: 8px; padding: 6px 10px; border-radius: 12px; background: ${b.amendmentHistory[0].approvalStatus === 'approved' ? '#F0FDF4' : '#FEF2F2'}; border: 1px solid ${b.amendmentHistory[0].approvalStatus === 'approved' ? '#BBF7D0' : '#FECACA'}; color: ${b.amendmentHistory[0].approvalStatus === 'approved' ? '#166534' : '#991B1B'}; font-size: 10.5px; font-weight: 800; direction: rtl;">
                  ${b.amendmentHistory[0].approvalStatus === 'approved' ? '✅ تم اعتماد آخر تعديل على الحجز' : `⚠️ تم رفض طلب التعديل: ${b.amendmentHistory[0].rejectionReason || ''}`}
                </div>
              ` : '')}
              <div style="display: flex; gap: 10px; direction: rtl;">
                <!-- Right Button: تعديل الحجز -->
                <button type="button" class="btn-booking-edit" ${['cancelled', 'rejected', 'completed'].includes(b.status) ? 'disabled' : ''} onclick="openEditBookingModal('${b.id}')"
                  style="flex: 1.2; background: #FFF9F3; border: 1.4px solid #FFBA88; border-radius: 20px; padding: 8px 12px; font-size: 13px; font-weight: 900; color: #2D0A1E; cursor: ${['cancelled', 'rejected', 'completed'].includes(b.status) ? 'not-allowed' : 'pointer'}; opacity: ${['cancelled', 'rejected', 'completed'].includes(b.status) ? '0.45' : '1'}; display: flex; align-items: center; justify-content: center; gap: 6px; box-shadow: 0 2px 8px rgba(255, 138, 0, 0.15); transition: all 0.2s ease;"
                  onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 138, 0, 0.45)'; this.style.backgroundColor='#FFF2E5'"
                  onmouseleave="this.style.boxShadow='0 2px 8px rgba(255, 138, 0, 0.15)'; this.style.backgroundColor='#FFF9F3'"
                  onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
                  <i class="fa-solid fa-pen" style="color: #8C4010; font-size: 12px;"></i>
                  <span>تعديل الحجز</span>
                </button>

                <!-- Left Button: إلغاء الحجز -->
                <button type="button" class="btn-booking-cancel" onclick="openCancelBookingModal('${b.id}')"
                  style="flex: 1; background: #FFFFFF; border: 1.4px solid #FFCCD8; border-radius: 20px; padding: 8px 12px; font-size: 13px; font-weight: 900; color: #B91C1C; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; box-shadow: 0 2px 6px rgba(0,0,0,0.03); transition: all 0.2s ease;"
                  onmouseenter="this.style.boxShadow='0 0 10px rgba(225, 29, 72, 0.35)'; this.style.backgroundColor='#FFF5F5'"
                  onmouseleave="this.style.boxShadow='0 2px 6px rgba(0,0,0,0.03)'; this.style.backgroundColor='#FFFFFF'"
                  onmousedown="this.style.transform='scale(0.96)'" onmouseup="this.style.transform='scale(1)'">
                  <i class="fa-solid fa-xmark" style="color: #B91C1C; font-size: 13px;"></i>
                  <span>إلغاء الحجز</span>
                </button>
              </div>

            </div>
          `).join('')}

          <!-- 5. Previous Bookings Section (Figma Image 4 Exact Design with Interactive Flip Button) -->
          <div style="display: flex; align-items: center; gap: 8px; margin: 16px 2px 8px 2px; direction: rtl;">
            <span style="font-size: 16px; font-weight: 900; color: #2D0A1E;">حجوزاتي السابقة</span>
            <i class="fa-solid fa-clock-rotate-left" style="color: #2D0A1E; font-size: 16px;"></i>
          </div>

          ${(() => {
            const allPast = historyBookings || [];
            if (allPast.length === 0) {
              return `<div style="margin: 6px 2px 14px 2px; background: rgba(255,255,255,0.75); border-radius: 18px; padding: 14px; text-align: center; font-size: 12px; color: var(--text-muted); font-weight: 700;">لا توجد حجوزات سابقة حالياً</div>`;
            }
            const pIdx = (state.pastBookingIndex || 0) % allPast.length;
            const currentPast = allPast[pIdx];
            const pastImg = currentPast.image || (currentPast.serviceName && currentPast.serviceName.includes('قص') ? 'assets/extracted/service_haircut.jpg' : 'assets/extracted/im4_spa_thumbnail.png');
            const pastDate = currentPast.date || (currentPast.appointment ? currentPast.appointment.split('—')[0].trim() : 'الثلاثاء 18 نوفمبر');
            const pastTime = currentPast.time || (currentPast.appointment && currentPast.appointment.includes('—') ? currentPast.appointment.split('—')[1].trim() : '6:30 م');

            return `
              <div class="past-booking-card" style="margin: 6px 2px 14px 2px; background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-radius: 24px; border: 1.5px solid rgba(255, 255, 255, 0.95); box-shadow: 0 4px 18px rgba(220, 100, 140, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.9); padding: 12px 16px; direction: rtl; display: flex; flex-direction: column; gap: 10px;">
                
                <!-- Top Row: Service Name & Image (Right) and Completed Status (Left) -->
                <div style="display: flex; justify-content: space-between; align-items: center; direction: rtl;">
                  <!-- Right: Service Image + Name (Image on Far Right matching Image 4) -->
                  <div style="display: flex; align-items: center; gap: 10px; direction: rtl;">
                    <img src="${pastImg}" alt="${currentPast.serviceName}" style="width: 72px; height: 38px; border-radius: 14px; object-fit: cover; box-shadow: 0 2px 6px rgba(0,0,0,0.08);">
                    <span style="font-size: 17px; font-weight: 900; color: #2D0A1E;">${currentPast.serviceName}</span>
                  </div>

                  <!-- Left: مكتمل ✔ Pill -->
                  <div style="background: #FFFFFF; border: 1.2px solid #E5E7EB; border-radius: 18px; padding: 3px 8px 3px 10px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 1px 4px rgba(0,0,0,0.04); direction: rtl;">
                    <div style="width: 18px; height: 18px; border-radius: 50%; background: #4B5563; color: white; display: flex; align-items: center; justify-content: center; font-size: 10px;">
                      <i class="fa-solid fa-check"></i>
                    </div>
                    <span style="font-size: 12.5px; font-weight: 800; color: #374151;">${currentPast.status === 'cancelled' ? 'ملغى' : 'مكتمل'}</span>
                  </div>
                </div>

                <!-- Bottom Row: Date & Time (Right) and Arrow Button (Left) -->
                <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 2px; direction: rtl;">
                  <!-- Right: Date and Time -->
                  <div style="display: flex; align-items: center; gap: 12px; font-size: 12.5px; font-weight: 800; color: #2D0A1E; direction: rtl;">
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <i class="fa-regular fa-calendar-check" style="font-size: 14px; color: #2D0A1E;"></i>
                      <span>${pastDate}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <i class="fa-regular fa-clock" style="font-size: 14px; color: #2D0A1E;"></i>
                      <span>${pastTime}</span>
                    </div>
                  </div>

                  <!-- Left: Interactive Flip Arrow Button (points right matching Image 4) -->
                  <button type="button" class="btn-past-bookings-flip" onclick="cyclePastBookings()" aria-label="عرض الحجز السابق التالي" title="تقليب الحجوزات السابقة"
                    style="width: 32px; height: 32px; border-radius: 50%; background: #FDE8EF; border: 1.2px solid #FBCFE8; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #2D0A1E; transition: all 0.2s ease; outline: none; box-shadow: 0 2px 6px rgba(210, 80, 120, 0.1);"
                    onmouseenter="this.style.backgroundColor='#FCE0E9'; this.style.transform='scale(1.08)'"
                    onmouseleave="this.style.backgroundColor='#FDE8EF'; this.style.transform='scale(1)'"
                    onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
                    <i class="fa-solid fa-chevron-right" style="font-size: 12px; color: #2D0A1E;"></i>
                  </button>
                </div>

              </div>
            `;
          })()}
        </div>
      `}
      <div style="height: 16px;"></div>
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 9: GIFTS 4-STEP FLOW (gifts_flow_4steps.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'gifts') {
    if (state.giftStep === 0) {
      c.innerHTML = `
        <div style="text-align: center; padding: 0 0 16px 0; position: relative; display: flex; flex-direction: column; min-height: 100%; box-sizing: border-box;">
          
          <!-- Unified Top Header & Gifts Hero Banner (Figma Frame 12 Exact Asset with Interactive Buttons) -->
          <div class="gifts-hero-container" style="position: relative; width: 100%; overflow: hidden; margin-bottom: 0; line-height: 0;">
            <img src="assets/extracted/gifts_header_hero_figma.jpg" alt="هدايا سيح — فاجئ من تحب" style="width: 100%; height: auto; display: block;">
            
            <!-- Interactive 'الخرج' Location Button -->
            <button type="button" class="btn-gifts-header-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})" style="position: absolute; left: 1.5%; top: 3.5%; width: 26%; height: 7.5%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">${renderHeaderCityOverlay()}</button>

            <!-- Interactive 'SAYH I' Brand Logo Link to Home -->
            <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 29.5%; top: 2.0%; width: 51%; height: 9.5%; cursor: pointer;"></div>

            <!-- Interactive Notifications Bell Button -->
            <button type="button" class="btn-gifts-header-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات" style="position: absolute; left: 85.0%; top: 2.8%; width: 14%; height: 8.5%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.93)'" onmouseup="this.style.transform='scale(1)'"></button>
          </div>

          ${state.giftsPaused ? `
            <div class="glow-card" style="background: #FEF2F2; border-color: #FCA5A5; color: #991B1B; font-size: 12px; font-weight: 800; margin: 6px 14px 10px 14px;">
              ⚠️ تم إيقاف استقبال طلبات الهدايا الجديدة مؤقتاً من قبل المشغل.
            </div>
          ` : ''}

          <!-- Lower Section: Action Button & Flowers Artwork (Figma Frame 12 with Interactive 'فاجئ من تحب' Button) -->
          <div class="gifts-action-container" style="position: relative; width: 100%; overflow: hidden; margin: 0 0 16px 0; line-height: 0;">
            <img src="assets/extracted/gifts_footer_action_figma.jpg" alt="فاجئ من تحب" style="width: 100%; height: auto; display: block;">

            <!-- Interactive Clickable 'فاجئ من تحب' Button -->
            <button type="button" class="btn-glow btn-gifts-cta-figma" onclick="state.giftStep = 1; renderMobile();" aria-label="فاجئ من تحب" title="فاجئ من تحب — ابدأ إهداء الخدمة" style="position: absolute; left: 2.6%; top: 9.5%; width: 94.8%; height: 26.5%; border: none; background: transparent; cursor: pointer; border-radius: 45px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 16px rgba(255, 172, 19, 0.9)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.98)'" onmouseup="this.style.transform='scale(1)'">
              <span class="sr-only">فاجئ من تحب</span>
            </button>
          </div>
        </div>
      `;
      return;
    }

    window.cycleGiftSalon = function(dir = 1) {
      const citySalons = state.salons.filter(s => !state.selectedCity || s.city === state.selectedCity);
      const list = citySalons.length ? citySalons : state.salons;
      if (!list || !list.length) return;
      const currentId = state.giftForm.salonId || list[0].id;
      const currentIndex = list.findIndex(s => s.id === currentId);
      const nextIndex = (currentIndex + dir + list.length) % list.length;
      state.giftForm.salonId = list[nextIndex].id;
      renderMobile();
    };

    if (!state.giftForm.salonId && state.salons.length) {
      state.giftForm.salonId = state.salons[0].id;
    }
    const giftSalonId = state.giftForm.salonId || 'taj_al_aroos';
    const giftSlotCache = state.salonSlotsById && state.salonSlotsById[giftSalonId];
    if (!giftSlotCache && typeof loadSalonAvailableSlots === 'function' && !state._loadingGiftSlots) {
      state._loadingGiftSlots = true;
      loadSalonAvailableSlots(giftSalonId).finally(() => { state._loadingGiftSlots = false; });
    }
    const availGiftDays = (giftSlotCache && Array.isArray(giftSlotCache.dates))
      ? giftSlotCache.dates.filter(d => !d.isClosedDay && d.hasAvailableSlots)
      : getDynamic14DaysCairo(giftSalonId).map(d => ({ isoDate: d.isoDate, label: d.full, slots: [] }));

    window.cycleGiftDate = function() {
      if (!availGiftDays.length) return;
      const curIso = state.giftForm.isoDate || '';
      const idx = availGiftDays.findIndex(d => (curIso && d.isoDate === curIso) || d.label === state.giftForm.date);
      const nextDay = availGiftDays[(idx + 1) % availGiftDays.length];
      state.giftForm.date = nextDay.label;
      state.giftForm.isoDate = nextDay.isoDate;
      const firstAvailSlot = (nextDay.slots || []).find(sl => sl.available);
      if (firstAvailSlot) state.giftForm.time = firstAvailSlot.full;
      renderMobile();
    };
    if (!state.giftForm.date && availGiftDays[0]) {
      state.giftForm.date = availGiftDays[0].label;
      state.giftForm.isoDate = availGiftDays[0].isoDate;
    }

    window.cycleGiftTime = function() {
      const curDay = availGiftDays.find(d => (state.giftForm.isoDate && d.isoDate === state.giftForm.isoDate) || d.label === state.giftForm.date) || availGiftDays[0];
      const availSlots = curDay && Array.isArray(curDay.slots) ? curDay.slots.filter(sl => sl.available).map(sl => sl.full) : [];
      if (!availSlots.length) {
        showToast('لا توجد مواعيد متاحة في هذا اليوم — جرّبي يوماً آخر', 'warning');
        return;
      }
      const cur = state.giftForm.time || availSlots[0];
      const idx = availSlots.indexOf(cur);
      const nextIdx = (idx + 1) % availSlots.length;
      state.giftForm.time = availSlots[nextIdx];
      if (window.playChimeSound) playChimeSound('select');
      renderMobile();
    };
    const activeGiftDay = availGiftDays.find(d => (state.giftForm.isoDate && d.isoDate === state.giftForm.isoDate) || d.label === state.giftForm.date) || availGiftDays[0];
    const activeAvailTimes = activeGiftDay && Array.isArray(activeGiftDay.slots) ? activeGiftDay.slots.filter(sl => sl.available).map(sl => sl.full) : [];
    if (activeAvailTimes.length > 0 && !activeAvailTimes.includes(state.giftForm.time)) {
      state.giftForm.time = activeAvailTimes[0];
    }

    const gSalon = state.salons.find(x => x.id === state.giftForm.salonId) || state.salons[0] || {
      id: 'taj_al_aroos',
      name: 'تاج العروس',
      type: 'صالون نسائي',
      city: 'الخرج',
      image: 'assets/extracted/salon_taj_al_aroos_figma.png'
    };
    const salonImg = (gSalon.id === 'taj_al_aroos' || gSalon.name === 'تاج العروس') 
      ? 'assets/extracted/salon_taj_al_aroos_figma.png' 
      : (gSalon.image || 'assets/extracted/salon_taj_al_aroos_figma.png');

    const giftServicesList = [
      { id: 'srv_1', name: 'قص الشعر', price: 150, icon: 'fa-solid fa-scissors' },
      { id: 'srv_3', name: 'منكير', price: 80, icon: 'fa-solid fa-pen-nib' },
      { id: 'srv_5', name: 'سبا', price: 300, icon: 'fa-solid fa-spa' }
    ];
    const gServices = giftServicesList.filter(x => state.giftForm.selectedServiceIds.includes(x.id));
    const gTotal = gServices.reduce((sum, x) => sum + x.price, 0);

    const stepper = `
      <!-- 1. Unified Figma Top Header (Figma Image 2 Exact Asset with Interactive Buttons) -->
      <div class="gifts-top-header-container" style="position: relative; width: 100%; overflow: hidden; line-height: 0; background: #2A091A; margin-bottom: 2px;">
        <img src="assets/extracted/gifts_flow_header_figma.png" alt="سيح" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive Back Arrow Button -->
        <button type="button" class="btn-gift-back" onclick="state.giftStep = Math.max(0, state.giftStep - 1); renderMobile();" aria-label="الرجوع" title="الرجوع"
          style="position: absolute; left: 1.5%; top: 12%; width: 13.5%; height: 76%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.9)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الرجوع</span>
        </button>

        <!-- Interactive SAYH Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 28%; top: 10%; width: 44%; height: 80%; cursor: pointer;"></div>

        <!-- Interactive Notifications Bell Button -->
        <button type="button" class="btn-gift-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات"
          style="position: absolute; left: 85%; top: 12%; width: 13.5%; height: 76%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.9)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الإشعارات</span>
        </button>
      </div>

      <!-- Slanted Border Divider between Header & Content using CSS border-width (Matching Figma Image 2 exact slant) -->
      <div class="header-slant-border" style="width: 100%; height: 0; border-style: solid; border-width: 0 42px 14px 42px; border-color: transparent transparent #FFF5F9 transparent; margin-top: -14px; position: relative; z-index: 4; box-sizing: border-box;"></div>

      <!-- 2. Screen Title & Reactive Dynamic 3-Step Progress Bar (Figma Image 2) -->
      <div class="gifts-stepper-wrapper" style="padding: 6px 18px 12px 18px; text-align: center; position: relative; background: #FFF5F9; border-radius: 0 0 24px 24px; box-shadow: 0 4px 14px rgba(210, 80, 120, 0.05); margin-bottom: 8px;">
        <!-- Title matching Image 2 (Centered with Gift Icon on right) -->
        <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin: 2px 0 14px 0; direction: ltr;">
          <span style="font-size: 19px; font-weight: 900; color: #2D0A1E;">فاجئ من تحب</span>
          <span style="font-size: 24px;">🎁</span>
        </div>

        <!-- Interactive Dynamic 3-Step Bar (Figma Image 2: Step 1 on Right, Step 2 in Middle, Step 3 on Left) -->
        <div style="position: relative; margin: 6px 16px 12px 16px;">
          <!-- Gray background track line between center of Step 3 and Step 1 -->
          <div style="position: absolute; top: 16px; left: 16px; right: 16px; height: 3px; background: #ECD0DC; z-index: 1; border-radius: 2px;"></div>

          <!-- Active filled orange line (RTL: fills from right Step 1 towards left) -->
          <div style="position: absolute; top: 16px; right: 16px; width: ${state.giftStep === 1 ? '0%' : (state.giftStep === 2 ? '50%' : 'calc(100% - 32px)')}; height: 3px; background: linear-gradient(90deg, #FF5500, #FFAA00); z-index: 2; transition: width 0.35s ease; border-radius: 2px; box-shadow: 0 0 8px rgba(255, 85, 0, 0.65);"></div>

          <!-- Step Nodes (RTL order: Step 1 on right, Step 2 in middle, Step 3 on left) -->
          <div style="position: relative; display: flex; justify-content: space-between; align-items: flex-start; z-index: 3;">
            
            <!-- Step 1 (Right in RTL): الخدمة -->
            <button type="button" class="btn-step-node" onclick="state.giftStep = 1; renderMobile();" aria-label="الخطوة 1: الخدمة" title="الخطوة 1: الخدمة" style="background: none; border: none; padding: 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; outline: none; transition: transform 0.2s ease;" onmouseenter="this.style.transform='scale(1.08)'" onmouseleave="this.style.transform='scale(1)'">
              <div style="width: 33px; height: 33px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14.5px; font-weight: 900; transition: all 0.3s ease; ${state.giftStep === 1 ? 'background: linear-gradient(135deg, #FFA000, #FF5500); color: white; box-shadow: 0 0 0 3.5px rgba(255, 160, 0, 0.35), 0 0 12px rgba(255, 85, 0, 0.85);' : 'background: #FF5500; color: white;'}">
                1
              </div>
              <div style="margin-top: 6px; font-size: 13px; font-weight: 800; color: ${state.giftStep === 1 ? '#FF5500' : '#2D0A1E'}; transition: color 0.3s ease;">الخدمة</div>
            </button>

            <!-- Step 2 (Center in RTL): المستفيدة -->
            <button type="button" class="btn-step-node" onclick="state.giftStep = 2; renderMobile();" aria-label="الخطوة 2: المستفيدة" title="الخطوة 2: المستفيدة" style="background: none; border: none; padding: 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; outline: none; transition: transform 0.2s ease;" onmouseenter="this.style.transform='scale(1.08)'" onmouseleave="this.style.transform='scale(1)'">
              <div style="width: 33px; height: 33px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14.5px; font-weight: 900; transition: all 0.3s ease; ${state.giftStep === 2 ? 'background: linear-gradient(135deg, #FFA000, #FF5500); color: white; box-shadow: 0 0 0 3.5px rgba(255, 160, 0, 0.35), 0 0 12px rgba(255, 85, 0, 0.85);' : (state.giftStep > 2 ? 'background: #FF5500; color: white;' : 'background: #FFF4F8; color: #7B3E5C; border: 1.5px solid #FFD0E2;')}">
                2
              </div>
              <div style="margin-top: 6px; font-size: 13px; font-weight: 800; color: ${state.giftStep === 2 ? '#FF5500' : '#2D0A1E'}; transition: color 0.3s ease;">المستفيدة</div>
            </button>

            <!-- Step 3 (Left in RTL): المراجعة -->
            <button type="button" class="btn-step-node" onclick="state.giftStep = 3; renderMobile();" aria-label="الخطوة 3: المراجعة" title="الخطوة 3: المراجعة" style="background: none; border: none; padding: 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; outline: none; transition: transform 0.2s ease;" onmouseenter="this.style.transform='scale(1.08)'" onmouseleave="this.style.transform='scale(1)'">
              <div style="width: 33px; height: 33px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14.5px; font-weight: 900; transition: all 0.3s ease; ${state.giftStep >= 3 ? 'background: linear-gradient(135deg, #FFA000, #FF5500); color: white; box-shadow: 0 0 0 3.5px rgba(255, 160, 0, 0.35), 0 0 12px rgba(255, 85, 0, 0.85);' : 'background: #FFF4F8; color: #7B3E5C; border: 1.5px solid #FFD0E2;'}">
                3
              </div>
              <div style="margin-top: 6px; font-size: 13px; font-weight: 800; color: ${state.giftStep === 3 ? '#FF5500' : '#2D0A1E'}; transition: color 0.3s ease;">المراجعة</div>
            </button>

          </div>
        </div>
      </div>
    `;

    if (state.giftStep === 1) {
      c.innerHTML = `
        ${stepper}
        <div style="padding: 0 14px;">
          <!-- Salon Selector Card (Figma Image 4 Exact Design with Interactive Button to Cycle Salons) -->
          <div class="gift-salon-card-wrapper" style="background: linear-gradient(180deg, #FFF0F5 0%, #FEE8F0 100%); border-radius: 20px; padding: 7px 12px; margin: 2px 0 6px 0; border: 1.5px solid #FFD0E2; box-shadow: 0 4px 14px rgba(210, 80, 120, 0.08);">
            
            <!-- Header matching Image 4 (اختر المشغل with Gift Icon on the RIGHT) -->
            <div style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; margin-bottom: 5px; direction: rtl; text-align: right;">
              <span style="font-size: 14.5px; font-weight: 900; color: #2D0A1E;">اختر المشغل</span>
              <span style="font-size: 18px;">🎁</span>
            </div>

            <!-- Inner Capsule matching Image 4 (Chevron Arrow on Right, Details in Middle, Wider Photo on Left) -->
            <div style="background: #FFFFFF; border-radius: 16px; padding: 5px 8px; display: flex; align-items: center; justify-content: space-between; border: 1.2px solid #FFE0EC; box-shadow: 0 2px 8px rgba(0,0,0,0.03); direction: ltr;">
              
              <!-- Left in LTR: Wider Salon Image Thumbnail close to text -->
              <div style="flex-shrink: 0; line-height: 0;">
                <img src="${salonImg}" alt="${gSalon.name}" style="width: 146px; height: 72px; border-radius: 12px; object-fit: cover; display: block; border: 1.2px solid #FFE4ED; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
              </div>

              <!-- Center: Salon Details (Close to image, aligned right) -->
              <div style="flex: 1; padding: 0 4px 0 8px; text-align: right; direction: rtl;">
                <div style="font-size: 14.5px; font-weight: 900; color: #2D0A1E; line-height: 1.2; margin-bottom: 2px; white-space: nowrap;">${gSalon.name}</div>
                <div style="font-size: 11.5px; font-weight: 700; color: #4A1A30; margin-bottom: 2px;">${gSalon.type || 'صالون نسائي'}</div>
                <div>
                  <button type="button" class="btn-salon-city-pill" onclick="if(window.openCityModal) openCityModal();" aria-label="اختيار المدينة" title="اختيار المدينة"
                    style="background: #FFF0F5; border: 1px solid #FFD0E2; border-radius: 10px; padding: 1.5px 7px; font-size: 11px; font-weight: 800; color: #E64A19; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; transition: all 0.2s ease; outline: none;"
                    onmouseenter="this.style.backgroundColor='#FFE4EE'; this.style.borderColor='#FF6A00';"
                    onmouseleave="this.style.backgroundColor='#FFF0F5'; this.style.borderColor='#FFD0E2';">
                    <i class="fa-solid fa-location-dot" style="font-size: 10.5px; color: #FF5500;"></i>
                    <span>${gSalon.city || 'الخرج'}</span>
                  </button>
                </div>
              </div>

              <!-- Right in LTR: Arrow Button for cycling salons (Figma Chevron >) -->
              <button type="button" class="btn-cycle-gift-salon" onclick="cycleGiftSalon(1)" aria-label="المشغل التالي" title="المشغل التالي"
                style="background: #FFF4F8; border: 1.5px solid #FFD0E2; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #5B112B; flex-shrink: 0; transition: all 0.2s ease; outline: none; margin-right: 2px;"
                onmouseenter="this.style.transform='scale(1.1)'; this.style.backgroundColor='#FFE4EE'; this.style.boxShadow='0 0 10px rgba(255, 106, 0, 0.4)';"
                onmouseleave="this.style.transform='scale(1)'; this.style.backgroundColor='#FFF4F8'; this.style.boxShadow='none';"
                onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
                <i class="fa-solid fa-chevron-right" style="font-size: 16px; font-weight: 900; color: #5B112B;"></i>
              </button>

            </div>
          </div>

          <!-- Services Section (Image 2 Exact Design: Pill Rows on Pink Background) -->
          <div style="margin-top: 6px;">
            <div style="display: flex; align-items: center; justify-content: flex-start; gap: 6px; margin: 8px 2px 5px 2px; direction: rtl; text-align: right;">
              <span style="font-size: 15px; font-weight: 900; color: #2D0A1E;">اختر الخدمات</span>
              <span style="font-size: 18px;">🎁</span>
            </div>

            ${giftServicesList.map(srv => {
              const chk = state.giftForm.selectedServiceIds.includes(srv.id);
              return `
                <div class="gift-service-pill" onclick="toggleGiftService('${srv.id}')"
                  style="background: #FFFFFF; border-radius: 26px; padding: 9px 16px; margin-bottom: 6px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03); display: flex; align-items: center; justify-content: space-between; direction: ltr; cursor: pointer; transition: all 0.2s ease;"
                  onmouseenter="this.style.transform='translateY(-1px)'; this.style.borderColor='#FFB4CC';"
                  onmouseleave="this.style.transform='none'; this.style.borderColor='#FFE2ED';">
                  
                  <!-- Left: Checkbox -->
                  <div style="flex-shrink: 0; line-height: 0;">
                    ${chk ? `
                      <div style="width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(135deg, #FFA000, #FF5500); color: white; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; box-shadow: 0 0 8px rgba(255, 85, 0, 0.65);">
                        <i class="fa-solid fa-check"></i>
                      </div>
                    ` : `
                      <div style="width: 20px; height: 20px; border-radius: 6px; border: 2px solid #E8A8B8; background: #FFFFFF; box-sizing: border-box;"></div>
                    `}
                  </div>

                  <!-- Center: Price -->
                  <div style="font-size: 14px; font-weight: 900; color: #2D0A1E; direction: rtl; margin: 0 10px;">
                    ${srv.price} ريال
                  </div>

                  <!-- Right: Name + Maroon Icon -->
                  <div style="display: flex; align-items: center; gap: 8px; direction: rtl;">
                    <span style="font-size: 14.5px; font-weight: 900; color: #2D0A1E;">${srv.name}</span>
                    <i class="${srv.icon}" style="color: #6C1D45; font-size: 16px; width: 18px; text-align: center;"></i>
                  </div>

                </div>
              `;
            }).join('')}
          </div>

          <!-- Date & Time Picker Section (Image 2 Exact Design: Button Pills) -->
          <div style="margin-top: 8px;">
            <div style="display: flex; align-items: center; justify-content: flex-start; gap: 6px; margin: 8px 2px 5px 2px; direction: rtl; text-align: right;">
              <span style="font-size: 15px; font-weight: 900; color: #2D0A1E;">تحديد الموعد</span>
              <span style="font-size: 18px;">🎁</span>
            </div>

            <!-- Date Button Pill -->
            <button type="button" class="btn-gift-picker-row" onclick="cycleGiftDate()" aria-label="تحديد التاريخ: ${state.giftForm.date || 'الأحد 22 نوفمبر'}" title="انقر لتغيير التاريخ"
              style="width: 100%; background: #FFFFFF; border-radius: 26px; padding: 10px 16px; margin-bottom: 6px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03); display: flex; align-items: center; justify-content: space-between; direction: ltr; cursor: pointer; outline: none; transition: all 0.2s ease;"
              onmouseenter="this.style.transform='translateY(-1px)'; this.style.borderColor='#FFB4CC';"
              onmouseleave="this.style.transform='none'; this.style.borderColor='#FFE2ED';">
              <i class="fa-solid fa-chevron-left" style="font-size: 14px; font-weight: 900; color: #5B112B;"></i>
              <div style="display: flex; align-items: center; gap: 8px; direction: rtl;">
                <span style="font-size: 14.5px; font-weight: 900; color: #2D0A1E;">${state.giftForm.date || 'الأحد 22 نوفمبر'}</span>
                <i class="fa-regular fa-calendar-days" style="color: #6C1D45; font-size: 17px;"></i>
              </div>
            </button>

            <!-- Time Button Pill -->
            <button type="button" class="btn-gift-picker-row" onclick="cycleGiftTime()" aria-label="تحديد الساعة: ${state.giftForm.time || '4:00 م'}" title="انقر لتغيير الساعة"
              style="width: 100%; background: #FFFFFF; border-radius: 26px; padding: 10px 16px; margin-bottom: 6px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03); display: flex; align-items: center; justify-content: space-between; direction: ltr; cursor: pointer; outline: none; transition: all 0.2s ease;"
              onmouseenter="this.style.transform='translateY(-1px)'; this.style.borderColor='#FFB4CC';"
              onmouseleave="this.style.transform='none'; this.style.borderColor='#FFE2ED';">
              <i class="fa-solid fa-chevron-left" style="font-size: 14px; font-weight: 900; color: #5B112B;"></i>
              <div style="display: flex; align-items: center; gap: 8px; direction: rtl;">
                <span style="font-size: 14.5px; font-weight: 900; color: #2D0A1E;">${state.giftForm.time || '4:00 م'}</span>
                <i class="fa-regular fa-clock" style="color: #6C1D45; font-size: 17px;"></i>
              </div>
            </button>
          </div>

          <!-- Next Button (Image 4 Exact Design: Chunky Glowing Orange Pill with Arrow on Left and التالي on Right) -->
          <button type="button" class="btn-gift-next-step" onclick="if(!state.giftForm.selectedServiceIds.length){showToast('يرجى اختيار خدمة واحدة على الأقل 🎁','warning');return;} state.giftStep = 2; renderMobile();" aria-label="التالي" title="التالي"
            style="width: 100%; margin: 12px 0 16px 0; height: 50px; border-radius: 32px; background: linear-gradient(180deg, #FFA000 0%, #FF5500 100%); border: 2.2px solid #FFFFFF; box-shadow: 0 6px 20px rgba(255, 85, 0, 0.45), 0 0 10px rgba(255, 160, 0, 0.25); display: flex; align-items: center; justify-content: center; gap: 14px; cursor: pointer; transition: all 0.2s ease; outline: none; direction: ltr;"
            onmouseenter="this.style.transform='scale(1.02)'; this.style.boxShadow='0 8px 24px rgba(255, 85, 0, 0.6)';"
            onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 6px 20px rgba(255, 85, 0, 0.45), 0 0 10px rgba(255, 160, 0, 0.25)';"
            onmousedown="this.style.transform='scale(0.97)'" onmouseup="this.style.transform='scale(1)'">
            <i class="fa-solid fa-arrow-left" style="font-size: 20px; font-weight: 900; color: #FFFFFF;"></i>
            <span style="font-size: 21px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.5px;">التالي</span>
          </button>
        </div>
      `;
      return;
    }

    if (state.giftStep === 2) {
      const remainingChars = 150 - (state.giftForm.message ? state.giftForm.message.length : 0);
      c.innerHTML = `
        ${stepper}
        <div style="padding: 0 14px;">
          
          <!-- Header (بيانات الهدية with Gift Icon on the RIGHT) -->
          <div style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; margin: 10px 2px 8px 2px; direction: rtl; text-align: right;">
            <span style="font-size: 16px; font-weight: 900; color: #2D0A1E;">بيانات الهدية</span>
            <span style="font-size: 20px;">🎁</span>
          </div>

          <!-- Field 1: اسم مُرسل الهدية * -->
          <div style="margin-bottom: 8px;">
            <div style="text-align: right; direction: rtl; font-size: 14px; font-weight: 800; color: #2D0A1E; margin: 6px 2px 5px 2px;">اسم مُرسل الهدية *</div>
            <div style="background: #FFFFFF; border-radius: 26px; padding: 10px 16px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; align-items: center; direction: rtl; gap: 10px;">
              <i class="fa-regular fa-user" style="color: #6C1D45; font-size: 18px; flex-shrink: 0;"></i>
              <input type="text" id="gift_sender_inp" value="${state.giftForm.senderName || ''}" placeholder="اكتب اسمك كما تحب أن يظهر للمستفيدة"
                oninput="state.giftForm.senderName = this.value;"
                style="flex: 1; border: none; outline: none; background: transparent; font-size: 13.5px; font-weight: 700; color: #2D0A1E; direction: rtl; font-family: inherit;">
            </div>
          </div>

          <!-- Field 2: اسم المستفيدة * -->
          <div style="margin-bottom: 8px;">
            <div style="text-align: right; direction: rtl; font-size: 14px; font-weight: 800; color: #2D0A1E; margin: 6px 2px 5px 2px;">اسم المستفيدة *</div>
            <div style="background: #FFFFFF; border-radius: 26px; padding: 10px 16px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; align-items: center; direction: rtl; gap: 10px;">
              <i class="fa-regular fa-user" style="color: #6C1D45; font-size: 18px; flex-shrink: 0;"></i>
              <input type="text" id="gift_rec_inp" value="${state.giftForm.recipientName || ''}" placeholder="أدخل اسم المستفيدة"
                oninput="state.giftForm.recipientName = this.value;"
                style="flex: 1; border: none; outline: none; background: transparent; font-size: 13.5px; font-weight: 700; color: #2D0A1E; direction: rtl; font-family: inherit;">
            </div>
          </div>

          <!-- Field 3: رقم جوال المستفيدة * -->
          <div style="margin-bottom: 8px;">
            <div style="text-align: right; direction: rtl; font-size: 14px; font-weight: 800; color: #2D0A1E; margin: 6px 2px 5px 2px;">رقم جوال المستفيدة *</div>
            <div style="background: #FFFFFF; border-radius: 26px; padding: 10px 16px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; align-items: center; direction: rtl; gap: 10px;">
              <i class="fa-solid fa-phone" style="color: #6C1D45; font-size: 17px; flex-shrink: 0;"></i>
              <input type="tel" id="gift_phone_inp" value="${state.giftForm.recipientPhone || ''}" placeholder="05XXXXXXXX" maxlength="10"
                oninput="state.giftForm.recipientPhone = this.value;"
                style="flex: 1; border: none; outline: none; background: transparent; font-size: 14.5px; font-weight: 800; color: #2D0A1E; direction: rtl; text-align: right; font-family: inherit; letter-spacing: 0.5px;">
            </div>
          </div>

          <!-- Field 4: رسالتك للمستفيدة (اختيارية) -->
          <div style="margin-bottom: 8px;">
            <div style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; margin: 8px 2px 5px 2px; direction: rtl; text-align: right;">
              <i class="fa-regular fa-envelope" style="color: #6C1D45; font-size: 18px;"></i>
              <span style="font-size: 14px; font-weight: 800; color: #2D0A1E;">رسالتك للمستفيدة (اختيارية)</span>
            </div>
            <div style="background: #FFFFFF; border-radius: 20px; padding: 12px 16px 8px 16px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); position: relative;">
              <textarea id="gift_msg_inp" rows="3" maxlength="150" placeholder="اكتب كلماتك الجميلة...&#10;وخلي هديتك تتكلم عنك 🌸💕"
                oninput="state.giftForm.message = this.value; document.getElementById('gift_msg_count').innerText = (150 - this.value.length) + ' / حرفاً';"
                style="width: 100%; border: none; outline: none; background: transparent; resize: none; font-size: 13.5px; font-weight: 700; color: #2D0A1E; direction: rtl; line-height: 1.6; font-family: inherit;">${state.giftForm.message || ''}</textarea>
              <div id="gift_msg_count" style="text-align: left; direction: rtl; font-size: 11.5px; font-weight: 700; color: #8C6A7B; margin-top: 2px;">
                ${remainingChars} / حرفاً
              </div>
            </div>
          </div>

          <!-- Next Button (Image 4 Exact Design: Chunky Glowing Orange Pill with Arrow on Left and التالي on Right) -->
          <button type="button" class="btn-gift-next-step" onclick="saveGiftStep2AndNext()" aria-label="التالي" title="التالي"
            style="width: 100%; margin: 12px 0 16px 0; height: 50px; border-radius: 32px; background: linear-gradient(180deg, #FFA000 0%, #FF5500 100%); border: 2.2px solid #FFFFFF; box-shadow: 0 6px 20px rgba(255, 85, 0, 0.45), 0 0 10px rgba(255, 160, 0, 0.25); display: flex; align-items: center; justify-content: center; gap: 14px; cursor: pointer; transition: all 0.2s ease; outline: none; direction: ltr;"
            onmouseenter="this.style.transform='scale(1.02)'; this.style.boxShadow='0 8px 24px rgba(255, 85, 0, 0.6)';"
            onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 6px 20px rgba(255, 85, 0, 0.45), 0 0 10px rgba(255, 160, 0, 0.25)';"
            onmousedown="this.style.transform='scale(0.97)'" onmouseup="this.style.transform='scale(1)'">
            <i class="fa-solid fa-arrow-left" style="font-size: 20px; font-weight: 900; color: #FFFFFF;"></i>
            <span style="font-size: 21px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.5px;">التالي</span>
          </button>

        </div>
      `;
      return;
    }

    if (state.giftStep === 3) {
      c.innerHTML = `
        ${stepper}
        <div style="padding: 0 14px;">
          
          <!-- Header matching Image 2 (مراجعة تفاصيل الهدية with Gift Icon on the RIGHT) -->
          <div style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; margin: 10px 2px 8px 2px; direction: rtl; text-align: right;">
            <span style="font-size: 16px; font-weight: 900; color: #2D0A1E;">مراجعة تفاصيل الهدية</span>
            <span style="font-size: 20px;">🎁</span>
          </div>

          <!-- Card 1: Review Card matching Image 2 -->
          <div style="background: #FFFFFF; border-radius: 20px; padding: 10px 14px; border: 1.2px solid #FFE2ED; box-shadow: 0 2px 8px rgba(0,0,0,0.03); margin-bottom: 10px;">
            
            <!-- Salon Header Capsule -->
            <div style="display: flex; align-items: center; justify-content: space-between; direction: ltr; padding: 2px 0 8px 0;">
              
              <!-- Left in LTR: Salon Image -->
              <div style="flex-shrink: 0; line-height: 0;">
                <img src="${salonImg}" alt="${gSalon.name}" style="width: 140px; height: 72px; border-radius: 12px; object-fit: cover; display: block; border: 1.2px solid #FFE4ED; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
              </div>

              <!-- Center: Salon Details -->
              <div style="flex: 1; padding: 0 6px 0 10px; text-align: right; direction: rtl;">
                <div style="font-size: 15px; font-weight: 900; color: #2D0A1E; line-height: 1.2; margin-bottom: 2px; white-space: nowrap;">${gSalon.name}</div>
                <div style="font-size: 12px; font-weight: 700; color: #4A1A30; margin-bottom: 2px;">${gSalon.type || 'صالون نسائي'}</div>
                <div style="font-size: 11.5px; font-weight: 800; color: #E64A19; display: flex; align-items: center; gap: 4px;">
                  <i class="fa-solid fa-location-dot" style="font-size: 11px; color: #FF5500;"></i>
                  <span>${gSalon.city || 'الخرج'}</span>
                </div>
              </div>

              <!-- Right in LTR: Chevron Arrow -->
              <div style="flex-shrink: 0; padding-right: 2px;">
                <i class="fa-solid fa-chevron-right" style="font-size: 16px; font-weight: 900; color: #5B112B;"></i>
              </div>

            </div>

            <!-- Divider -->
            <div style="border-bottom: 1.2px solid #FFE4ED; margin: 4px 0 10px 0;"></div>

            <!-- Details Rows matching Image 2 -->
            <div style="padding: 2px 4px 6px 4px;">
              
              <!-- Services Row -->
              <div style="display: flex; align-items: center; justify-content: flex-start; gap: 10px; margin-bottom: 8px; direction: rtl; text-align: right;">
                <i class="fa-solid fa-scissors" style="color: #6C1D45; font-size: 17px; width: 22px; text-align: center; flex-shrink: 0;"></i>
                <div style="font-size: 14.5px; font-weight: 800; color: #2D0A1E;">
                  <span>الخدمات:</span> <span style="font-weight: 900;">${gServices.map(s => s.name).join('، ') || 'قص الشعر'}</span>
                </div>
              </div>

              <!-- Appointment Row -->
              <div style="display: flex; align-items: center; justify-content: flex-start; gap: 10px; margin-bottom: 8px; direction: rtl; text-align: right;">
                <i class="fa-regular fa-calendar-days" style="color: #6C1D45; font-size: 17px; width: 22px; text-align: center; flex-shrink: 0;"></i>
                <div style="font-size: 14.5px; font-weight: 800; color: #2D0A1E;">
                  <span>الموعد:</span> <span style="font-weight: 900;">${state.giftForm.date || 'الأحد 22 نوفمبر'} - ${state.giftForm.time || '4:00 م'}</span>
                </div>
              </div>

              <!-- Total Price Row -->
              <div style="display: flex; align-items: center; justify-content: flex-start; gap: 10px; direction: rtl; text-align: right;">
                <i class="fa-solid fa-coins" style="color: #6C1D45; font-size: 17px; width: 22px; text-align: center; flex-shrink: 0;"></i>
                <div style="font-size: 14.5px; font-weight: 800; color: #2D0A1E;">
                  <span>المبلغ الإجمالي:</span> <span style="font-weight: 900; color: #FF5500;">${gTotal} ريال</span>
                </div>
              </div>

            </div>

          </div>

          <!-- Card 2: Important Note Card matching Image 2 -->
          <div style="background: #FFFDF0; border: 1.2px solid #FDE68A; border-radius: 18px; padding: 12px 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.02); margin-top: 8px; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between; direction: rtl; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 18px;">🎁</span>
                <span style="font-size: 14px; font-weight: 900; color: #78350F;">معلومة مهمة قبل إرسال هديتك</span>
              </div>
              <i class="fa-solid fa-circle-info" style="color: #8B3A0F; font-size: 20px;"></i>
            </div>
            <div style="font-size: 13.5px; font-weight: 800; color: #78350F; line-height: 1.6; text-align: center; direction: rtl; padding: 0 4px;">
              هديتك لن تكتمل إلا بعد موافقة المستفيدة والمشغل.<br>
              لا تحوّل أي مبلغ الآن، سنعرض لك بيانات التحويل البنكي بعد اكتمال الموافقات.
            </div>
          </div>

          ${(gSalon.isTemporarilyClosed || gSalon.isOpen === false) ? `
            <div style="background: #FEF2F2; border: 1.5px solid #FECACA; color: #991B1B; padding: 10px 12px; border-radius: 14px; font-size: 12px; font-weight: 900; text-align: center; margin-bottom: 8px;">
              🔴 المشغل مغلق مؤقتًا ولا يستقبل طلبات الهدايا حاليًا
            </div>
          ` : ''}

          <!-- Submit Button matching Image 4 (Chunky Glowing Orange Pill with 'إرسال طلب الهدية' centered) -->
          <button type="button" class="btn-gift-submit-final" ${(gSalon.isTemporarilyClosed || gSalon.isOpen === false) ? 'disabled' : ''} onclick="${(gSalon.isTemporarilyClosed || gSalon.isOpen === false) ? "showToast('المشغل مغلق مؤقتًا ولا يستقبل طلبات الهدايا حاليًا','warning')" : `submitGiftFinalRequest(${gTotal})`}" aria-label="إرسال طلب الهدية" title="إرسال طلب الهدية"
            style="width: 100%; margin: 10px 0 16px 0; height: 50px; border-radius: 32px; background: ${(gSalon.isTemporarilyClosed || gSalon.isOpen === false) ? '#CBD5E1' : 'linear-gradient(180deg, #FFA000 0%, #FF5500 100%)'}; border: 2.2px solid #FFFFFF; box-shadow: 0 6px 20px rgba(255, 85, 0, 0.45), 0 0 10px rgba(255, 160, 0, 0.25); display: flex; align-items: center; justify-content: center; cursor: ${(gSalon.isTemporarilyClosed || gSalon.isOpen === false) ? 'not-allowed' : 'pointer'}; transition: all 0.2s ease; outline: none;"
            onmouseenter="this.style.transform='scale(1.02)'; this.style.boxShadow='0 8px 24px rgba(255, 85, 0, 0.6)';"
            onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 6px 20px rgba(255, 85, 0, 0.45), 0 0 10px rgba(255, 160, 0, 0.25)';"
            onmousedown="this.style.transform='scale(0.97)'" onmouseup="this.style.transform='scale(1)'">
            <span style="font-size: 21px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.5px;">إرسال طلب الهدية</span>
          </button>

        </div>
      `;
      return;
    }
  }

  // --------------------------------------------------------------------------
  // SCREEN 9B: RECIPIENT GIFT ACCEPTANCE VIEW (Romantic Surprise + Voice + Accept/Reject/Reschedule)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'gift_recipient') {
    const view = state.recipientGiftView || {};
    if (view.loading) {
      c.innerHTML = `<div style="padding: 60px 20px; text-align: center; direction: rtl;"><i class="fa-solid fa-spinner fa-spin" style="font-size: 28px; color: var(--primary);"></i><div style="margin-top: 12px; font-weight: 800; color: #4B071D;">جاري تجهيز مفاجأتك... 🎁</div></div>`;
      return;
    }
    if (view.error || !view.giftData) {
      c.innerHTML = `
        <div style="padding: 40px 18px; text-align: center; direction: rtl;">
          <div class="glow-card" style="padding: 24px 16px;">
            <div style="font-size: 38px; margin-bottom: 10px;">🔒</div>
            <h3 style="font-size: 16px; font-weight: 900; color: #991B1B; margin-bottom: 8px;">تعذر الوصول إلى الهدية</h3>
            <p style="font-size: 12.5px; color: #4B1E2D; margin-bottom: 16px;">${view.error || 'رابط الهدية غير صالح أو منتهي الصلاحية'}</p>
            <button class="btn-glow" onclick="window.history.replaceState({}, '', '/'); navMobile('home');">العودة للرئيسية</button>
          </div>
        </div>
      `;
      return;
    }

    const gd = view.giftData;
    const srvList = Array.isArray(gd.services) ? gd.services : [];

    // STAGE 1 & 2: Closed Gift Box Surprise Screen + Opening Animation (Before Details Revealed)
    if (!view.opened) {
      c.innerHTML = `
        <div style="position: relative; min-height: 520px; padding: 36px 18px; direction: rtl; text-align: center; background: radial-gradient(circle at 50% 25%, #FFF8EC 0%, #FFE4EE 48%, #F9D2E2 100%); border-radius: 24px; margin: 8px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: inset 0 0 40px rgba(255, 195, 110, 0.3);">
          <!-- Animated Petals & Hearts -->
          <span class="gift-petal-particle" style="left: 12%; animation-delay: 0s; font-size: 18px;">🌸</span>
          <span class="gift-petal-particle" style="left: 34%; animation-delay: 1.1s; font-size: 15px;">✨</span>
          <span class="gift-petal-particle" style="left: 58%; animation-delay: 0.6s; font-size: 18px;">🌹</span>
          <span class="gift-petal-particle" style="left: 78%; animation-delay: 1.8s; font-size: 15px;">💖</span>
          <span class="gift-petal-particle" style="left: 90%; animation-delay: 2.3s; font-size: 16px;">🌸</span>

          <div style="position: relative; z-index: 2; width: 100%;">
            <div style="display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 20px; background: rgba(255,255,255,0.9); border: 1px solid #FDE68A; color: #72082B; font-size: 11.5px; font-weight: 900; margin-bottom: 18px;">
              <span>سيح 1 | فاجئ من تحب</span>
              <span style="color: #9A3412; font-size: 10px; font-weight: 800;">• الآن</span>
            </div>

            <div class="gift-surprise-box ${view.openingAnim ? 'opening' : ''}" style="width: 145px; height: 145px; margin: 0 auto 20px auto; border-radius: 32px; background: linear-gradient(135deg, #FFFDF7 0%, #FFE5EC 100%); border: 2px solid #FCD34D; display: flex; align-items: center; justify-content: center; box-shadow: 0 14px 36px rgba(219, 39, 119, 0.2), 0 0 28px rgba(251, 191, 36, 0.35);">
              <span style="font-size: 74px; line-height: 1;">🎁</span>
            </div>

            ${view.openingAnim ? `
              <div style="font-size: 18px; font-weight: 900; color: #831843; margin-bottom: 8px;">🌸💖 جاري فتح هديتك... ✨</div>
            ` : `
              ${(() => {
                const senderDisplay = (gd.senderName || '').trim() || 'شخص غالي';
                return `
                  <h2 style="font-size: 19px; font-weight: 900; color: #4B071D; line-height: 1.5; margin: 0 0 10px 0;">
                    🎁 عندك هدية حلوة من شخص غالي! 💕
                  </h2>
                  <div style="display: inline-block; padding: 6px 16px; border-radius: 14px; background: rgba(255,255,255,0.88); border: 1px solid #F5D0DD; font-size: 14px; font-weight: 900; color: #72082B; margin: 0 0 10px 0;">
                    أهداكِ: ${senderDisplay}
                  </div>
                  <p style="font-size: 13px; font-weight: 800; color: #7B3E5C; margin: 0 0 24px 0;">
                    افتحي سيح1 واكتشفي هديتك 🎁
                  </p>
                `;
              })()}
              <button type="button" id="btnOpenGiftSurprise" class="btn-glow" onclick="openGiftBoxSurprise()"
                style="padding: 14px 34px; font-size: 16px; font-weight: 900; border-radius: 30px; background: linear-gradient(135deg, #FF9800 0%, #E11D48 100%); border: 2px solid #FEF3C7; box-shadow: 0 8px 24px rgba(225, 29, 72, 0.35); cursor: pointer;">
                🎁 افتح هديتك ✨
              </button>
            `}
          </div>
        </div>
      `;
      return;
    }

    // STAGE 3 & 4: Opened Luxury Gift Card + Voice Controls + 3 Choices
    const emotionalText = getGiftEmotionalMessageText(gd);
    const recLabel = gd.recipientStatus === 'accepted' ? 'تم القبول ❤️' : (gd.recipientStatus === 'rejected' || gd.recipientStatus === 'declined' ? 'مرفوضة' : 'بانتظار ردك');
    const reschedLabel = gd.rescheduleStatus === 'pending_approval' ? 'قيد المراجعة 📅' : (gd.rescheduleStatus === 'approved' ? 'تم اعتماد الموعد الجديد ✅' : (gd.rescheduleStatus === 'rejected' ? 'مرفوض التغيير' : 'لا يوجد طلب تغيير'));
    const payLabel = gd.paymentStatus === 'paid' ? 'تم الدفع ✅' : (gd.paymentStatus === 'pending_verification' ? 'قيد التحقق ⏳' : 'غير مدفوعة بعد');
    const srvLabel = gd.serviceStatus === 'completed' ? 'مكتملة ✅' : (gd.serviceStatus === 'in_progress' ? 'جاري التنفيذ' : (gd.serviceStatus === 'cancelled' ? 'ملغاة' : 'في الانتظار'));

    c.innerHTML = `
      <div class="gift-card-reveal" style="padding: 14px 12px 28px 12px; direction: rtl; background: linear-gradient(180deg, #FFF8FB 0%, #FFFDF8 100%); min-height: 100%;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 12px;">
          <div style="font-size: 30px; margin-bottom: 2px;">🌸🎁✨</div>
          <h2 style="font-size: 18px; font-weight: 900; color: #4B071D; margin: 0;">هدية خاصة لكِ</h2>
          <div style="font-size: 12px; color: #8A526E; font-weight: 800; margin-top: 2px;">من: <strong style="color: #E11D48;">${gd.senderName}</strong></div>
        </div>

        <!-- Emotional Message + Warm Arabic Voice Player -->
        <div style="background: linear-gradient(135deg, #FFFDF2 0%, #FFF0F6 100%); border: 1.5px solid #FCD34D; border-radius: 20px; padding: 14px; margin-bottom: 12px; box-shadow: 0 4px 16px rgba(251, 191, 36, 0.14);">
          <div style="font-size: 11px; font-weight: 900; color: #92400E; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center;">
            <span>💌 رسالة المُهدي لكِ</span>
            <span>${gd.code}</span>
          </div>
          <div style="font-size: 13.5px; font-weight: 800; color: #4B071D; line-height: 1.75; text-align: center; padding: 4px 2px;">
            "${emotionalText}"
          </div>
          <div style="display: flex; justify-content: center; gap: 8px; margin-top: 10px; border-top: 1px dashed #FDE68A; padding-top: 8px;">
            <button type="button" onclick="toggleGiftEmotionalVoice()" style="border: 1px solid #F59E0B; background: white; color: #92400E; border-radius: 16px; padding: 5px 12px; font-size: 11px; font-weight: 800; cursor: pointer;">
              ${(view.voicePlaying && !view.voicePaused) ? '⏸️ إيقاف مؤقت' : '▶️ تشغيل الصوت'}
            </button>
            <button type="button" onclick="playGiftEmotionalVoice()" style="border: 1px solid #F9A8D4; background: white; color: #9D174D; border-radius: 16px; padding: 5px 12px; font-size: 11px; font-weight: 800; cursor: pointer;">
              🔁 إعادة سماع
            </button>
            ${view.voicePlaying ? `
              <button type="button" onclick="stopGiftEmotionalVoice(); renderMobile();" style="border: 1px solid #E2E8F0; background: white; color: #64748B; border-radius: 16px; padding: 5px 10px; font-size: 11px; font-weight: 800; cursor: pointer;">
                ⏹️ إيقاف
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Gift Details Card (No sensitive payment/IBAN info shown to recipient) -->
        <div class="glow-card" style="padding: 14px; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #F9D5DF; padding-bottom: 10px; margin-bottom: 10px;">
            <img src="${gd.salonImage || 'assets/extracted/salon_gallery_main.jpg'}" alt="${gd.salonName}" style="width: 54px; height: 54px; border-radius: 14px; object-fit: cover; border: 1.5px solid #FFD0E2;">
            <div>
              <div style="font-size: 15px; font-weight: 900; color: #2D0C1E;">${gd.salonName}</div>
              <div style="font-size: 11.5px; color: #8A526E; font-weight: 700;">${gd.salonCity || 'الخرج'} • ${gd.salonClosed ? '🔴 مغلق مؤقتاً' : '🟢 متاح'}</div>
            </div>
          </div>

          <div style="font-size: 12px; font-weight: 900; color: #4B071D; margin-bottom: 7px;">الخدمات المقدمة لكِ:</div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
            ${srvList.map(s => {
              const name = s.name || s;
              const img = (typeof getReceptionServicePhoto === 'function') ? getReceptionServicePhoto(name) : 'assets/extracted/service_spa.jpg';
              return `
                <div style="flex: 1; min-width: 115px; background: #FFF8FA; border: 1px solid #F6DDE4; border-radius: 12px; padding: 6px 8px; display: flex; align-items: center; gap: 7px;">
                  <img src="${img}" alt="${name}" style="width: 36px; height: 36px; border-radius: 8px; object-fit: cover;">
                  <span style="font-size: 12px; font-weight: 800; color: #2D0C1E;">${name}</span>
                </div>
              `;
            }).join('')}
          </div>

          <div style="font-size: 12px; color: #4B1E2D; line-height: 1.8; background: #FFFDF9; border: 1px solid #F4E2E7; border-radius: 12px; padding: 8px 10px;">
            <div><i class="fa-regular fa-calendar" style="color: var(--primary); margin-left: 5px;"></i> <strong>الموعد المقترح:</strong> ${gd.date} — ${gd.time}</div>
            ${gd.rescheduleStatus === 'pending_approval' ? `
              <div style="color: #B45309; font-weight: 800; font-size: 11.5px;">⏳ طلب تغيير موعد قيد المعالجة إلى: <strong>${gd.requestedDate} — ${gd.requestedTime}</strong></div>
            ` : ''}
            <div style="font-size: 11px; color: #63394D; margin-top: 4px;">✨ تعليمات الاستفادة: بعد قبولك للهدية وتأكيد الدفع من المُهدي، يمكنك التوجه للمشغل في الموعد المحدد وإبراز رقم الهدية (${gd.code}).</div>
          </div>

          <!-- 4 Separated Status Indicators -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; font-size: 10.5px;">
            <div style="background: #FFF8FA; border: 1px solid #F9D5DF; border-radius: 10px; padding: 5px 8px;"><strong>القبول:</strong> ${recLabel}</div>
            <div style="background: #FFF8FA; border: 1px solid #F9D5DF; border-radius: 10px; padding: 5px 8px;"><strong>الموعد:</strong> ${reschedLabel}</div>
            <div style="background: #FFF8FA; border: 1px solid #F9D5DF; border-radius: 10px; padding: 5px 8px;"><strong>الدفع:</strong> ${payLabel}</div>
            <div style="background: #FFF8FA; border: 1px solid #F9D5DF; border-radius: 10px; padding: 5px 8px;"><strong>الخدمة:</strong> ${srvLabel}</div>
          </div>
        </div>

        <!-- Reschedule Date & Slot Picker Panel -->
        ${view.rescheduleMode ? `
          <div class="glow-card" style="padding: 14px; margin-bottom: 12px; border: 1.5px solid #FDBA74; background: #FFFBF5;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <strong style="font-size: 13.5px; color: #9A3412;">📅 اختيار موعد آخر متاح</strong>
              <button type="button" onclick="state.recipientGiftView.rescheduleMode=false; renderMobile();" style="border: none; background: none; font-size: 16px; color: #94A3B8; cursor: pointer;">&times;</button>
            </div>
            <div style="font-size: 11.5px; color: #63394D; margin-bottom: 8px;">الموعد الأصلي: <strong>${gd.date} — ${gd.time}</strong></div>
            ${view.slotsLoading ? `<div style="text-align:center; padding: 14px; font-size: 12px;">جاري تحميل المواعيد المتاحة...</div>` :
              (view.availableDates || []).length === 0 ? `<div style="text-align:center; padding: 12px; color: #991B1B; font-size: 12px; font-weight: 800;">لا توجد مواعيد متاحة حالياً (قد يكون المشغل مغلقاً مؤقتاً)</div>` : `
              <div style="font-size: 11.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 5px;">الأيام المتاحة:</div>
              <div style="display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 8px;">
                ${view.availableDates.map(d => `
                  <button type="button" onclick="state.recipientGiftView.selectedNewIsoDate='${d.isoDate}'; state.recipientGiftView.selectedNewDate='${d.label}'; const fa=(state.recipientGiftView.availableDates.find(x=>x.isoDate==='${d.isoDate}')?.slots||[]).find(s=>s.available); state.recipientGiftView.selectedNewTime=fa?fa.time:''; renderMobile();"
                    style="padding: 6px 10px; border-radius: 12px; font-size: 11px; font-weight: 800; white-space: nowrap; cursor: pointer; border: 1px solid ${view.selectedNewIsoDate === d.isoDate ? '#FF5500' : '#F1D2DB'}; background: ${view.selectedNewIsoDate === d.isoDate ? 'linear-gradient(135deg, #FFAC13, #FF4900)' : 'white'}; color: ${view.selectedNewIsoDate === d.isoDate ? 'white' : '#2D0C1E'};">
                    ${d.label}
                  </button>
                `).join('')}
              </div>
              <div style="font-size: 11.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 5px;">الأوقات المتاحة:</div>
              <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px;">
                ${((view.availableDates.find(d => d.isoDate === view.selectedNewIsoDate) || {}).slots || []).map(sl => `
                  <button type="button" ${!sl.available ? 'disabled' : ''} onclick="state.recipientGiftView.selectedNewTime='${sl.time}'; renderMobile();"
                    style="padding: 6px 4px; border-radius: 10px; font-size: 11px; font-weight: 800; cursor: ${sl.available ? 'pointer' : 'not-allowed'}; border: 1px solid ${!sl.available ? '#E2E8F0' : (view.selectedNewTime === sl.time ? '#15803D' : '#BBF7D0')}; background: ${!sl.available ? '#F1F5F9' : (view.selectedNewTime === sl.time ? '#16A34A' : '#F0FDF4')}; color: ${!sl.available ? '#94A3B8' : (view.selectedNewTime === sl.time ? 'white' : '#166534')};">
                    ${sl.time} ${!sl.available ? '🔒' : ''}
                  </button>
                `).join('')}
              </div>
              ${view.selectedNewDate && view.selectedNewTime ? `
                <div style="background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 10px; padding: 7px 10px; font-size: 11.5px; color: #166534; font-weight: 800; margin-bottom: 8px;">
                  الموعد الجديد المختار: <strong>${view.selectedNewDate} — ${view.selectedNewTime}</strong>
                </div>
              ` : ''}
              <button type="button" class="btn-glow" style="width: 100%; padding: 10px; font-size: 13px;" onclick="submitGiftRescheduleRequest(${gd.id}, '${view.token}')">
                تأكيد طلب تغيير الموعد 📅
              </button>
            `}
          </div>
        ` : ''}

        <!-- Confirmation Dialogs (Accept / Gentle Reject) -->
        ${view.confirmStep === 'accept' ? `
          <div class="glow-card" style="padding: 14px; margin-bottom: 12px; border: 1.5px solid #86EFAC; background: #F0FDF4; text-align: center;">
            <div style="font-size: 13.5px; font-weight: 900; color: #166534; margin-bottom: 10px;">هل ترغبين بتأكيد قبول هذه الهدية الجميلة؟ ❤️</div>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn-glow-outline" style="flex: 1; padding: 9px;" onclick="state.recipientGiftView.confirmStep=null; renderMobile();">تراجع</button>
              <button type="button" class="btn-glow" style="flex: 1.5; padding: 9px; background: #16A34A;" onclick="submitRecipientGiftDecision(${gd.id}, '${view.token}', 'accept')">تأكيد القبول ❤️✔</button>
            </div>
          </div>
        ` : view.confirmStep === 'reject' ? `
          <div class="glow-card" style="padding: 14px; margin-bottom: 12px; border: 1.5px solid #F9D5DF; background: #FFF8FA;">
            <div style="font-size: 13px; font-weight: 900; color: #4B071D; margin-bottom: 6px;">هل تودين الاعتذار عن الهدية بلطف؟ 💌</div>
            <input type="text" placeholder="سبب الاعتذار (اختياري — مثلاً: الوقت لا يناسبني حالياً)" value="${view.rejectReason || ''}" oninput="state.recipientGiftView.rejectReason=this.value;"
              style="width: 100%; padding: 8px 10px; border: 1px solid #F1D2DB; border-radius: 10px; font-size: 12px; margin-bottom: 10px; box-sizing: border-box;">
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn-glow-outline" style="flex: 1; padding: 8px;" onclick="state.recipientGiftView.confirmStep=null; renderMobile();">تراجع</button>
              <button type="button" class="btn-glow-outline" style="flex: 1.4; padding: 8px; color: #9F1239; border-color: #FDA4AF;" onclick="submitRecipientGiftDecision(${gd.id}, '${view.token}', 'reject', state.recipientGiftView.rejectReason)">تأكيد الاعتذار</button>
            </div>
          </div>
        ` : ''}

        <!-- 3 Action Buttons or Final State Message -->
        ${(gd.recipientStatus === 'pending_recipient' || gd.recipientStatus === 'awaiting_recipient') ? `
          <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px;">
            <button type="button" class="btn-glow" style="width: 100%; background: linear-gradient(135deg, #16A34A, #15803D); padding: 12px; font-size: 14.5px; font-weight: 900; border-radius: 22px;" onclick="state.recipientGiftView.confirmStep='accept'; state.recipientGiftView.rescheduleMode=false; renderMobile();">
              قبول الهدية ❤️
            </button>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn-glow-outline" style="flex: 1.2; padding: 10px; font-size: 12.5px; font-weight: 800; border-radius: 20px; border-color: #FDBA74; color: #9A3412;" onclick="openGiftReschedulePanel('${gd.salonId}')" ${gd.rescheduleStatus === 'pending_approval' ? 'disabled' : ''}>
                📅 تغيير الموعد
              </button>
              <button type="button" class="btn-glow-outline" style="flex: 1; padding: 10px; font-size: 12.5px; font-weight: 800; border-radius: 20px; color: #881337; border-color: #FBCFE8; background: #FFF5F7;" onclick="state.recipientGiftView.confirmStep='reject'; state.recipientGiftView.rescheduleMode=false; renderMobile();">
                اعتذار بلطف
              </button>
            </div>
          </div>
        ` : gd.recipientStatus === 'accepted' ? `
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="background: #DCFCE7; border: 1px solid #86EFAC; color: #15803D; padding: 13px; border-radius: 16px; text-align: center; font-weight: 900; font-size: 13px;">
              تم قبول هديتك بنجاح، نتمنى لك تجربة سعيدة ❤️
            </div>
            ${gd.rescheduleStatus !== 'pending_approval' ? `
              <button type="button" class="btn-glow-outline" style="width: 100%; padding: 9px; font-size: 12px; border-color: #FDBA74; color: #9A3412;" onclick="openGiftReschedulePanel('${gd.salonId}')">
                📅 طلب تغيير الموعد إلى وقت آخر
              </button>
            ` : ''}
          </div>
        ` : `
          <div style="background: #FFF1F2; border: 1px solid #FECDD3; color: #881337; padding: 14px; border-radius: 16px; text-align: center; font-weight: 800; font-size: 13px;">
            💌 تم تسجيل اعتذاركِ بلطف وإشعار المُهدي. شكراً لكِ!
          </div>
        `}

        <button type="button" class="btn-glow-outline" style="width: 100%; margin-top: 12px; padding: 9px; font-size: 12px;" onclick="stopGiftEmotionalVoice(); window.history.replaceState({}, '', '/'); navMobile('bookings');">
          الانتقال إلى صندوق الهدايا والحجوزات
        </button>
      </div>
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 10: FAVORITES (Real Interactive Screen with Figma Assets)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'favorites') {
    const favSalons = state.salons.filter(s => state.favorites.includes(s.id));
    c.innerHTML = `
      <!-- Unified Top Header & Spa Hero Banner (Figma Exact Asset with Interactive Buttons) -->
      <div class="salons-hero-container" style="position: relative; width: 100%; overflow: hidden; margin-bottom: 6px; line-height: 0;">
        <img src="assets/extracted/salons_header_banner_figma.jpg" alt="المشاغل والصالونات النسائية الذكية" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive 'الخرج' Location Button (Figma Image Exact Design) -->
        <button type="button" class="btn-salons-header-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})" style="position: absolute; left: 2.5%; top: 4.5%; width: 22%; height: 18%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease; z-index: 5;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">${renderHeaderCityOverlay()}</button>

        <!-- Interactive 'SAYH I' Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 28%; top: 2%; width: 45%; height: 26%; cursor: pointer;"></div>

        <!-- Interactive Notifications Bell Button -->
        <button type="button" class="btn-salons-header-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات" style="position: absolute; left: 85.5%; top: 4.5%; width: 12.5%; height: 19%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.93)'" onmouseup="this.style.transform='scale(1)'"></button>
      </div>

      <!-- Title & Saved Count -->
      <div style="padding: 10px 16px 6px 16px; display: flex; justify-content: space-between; align-items: center;">
        <h3 style="font-size: 15px; font-weight: 900; color: #2D0C1E; margin: 0;">
          ❤️ المشاغل المفضلة (${favSalons.length})
        </h3>
        <span style="font-size: 11px; font-weight: 700; color: var(--text-muted);">
          ${favSalons.length} مشاغل محفوظة
        </span>
      </div>

      ${favSalons.length === 0 ? `
        <div class="glow-card" style="text-align: center; padding: 28px 16px; margin: 14px;">
          <div style="font-size: 36px; margin-bottom: 8px;">🤍</div>
          <h4 style="font-size: 14px; font-weight: 900; color: var(--text-heading);">قائمة المفضلة فارغة حالياً</h4>
          <p style="font-size: 11.5px; color: var(--text-muted); margin: 6px 0 14px 0;">يمكنكِ إضافة المشاغل المفضلة بسهولة بالضغط على أيقونة القلب في تفاصيل المشغل.</p>
          <button class="btn-glow" onclick="navMobile('salons')">استكشاف المشاغل في ${state.selectedCity}</button>
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 4px; padding-bottom: 24px;">
          ${favSalons.map(s => {
            const figmaCardMap = {
              taj_al_aroos: 'assets/extracted/salon_card_taj_figma.png',
              qasr_zumurrud: 'assets/extracted/salon_card_qasr_figma.png',
              jamilati: 'assets/extracted/salon_card_jamilati_figma.png',
              mirat_sharq: 'assets/extracted/salon_card_mirat_figma.png'
            };
            const figmaCardImg = figmaCardMap[s.id];

            if (figmaCardImg) {
              return `
                <div class="salon-card-figma glow-card" style="margin: 6px 14px; padding: 0; overflow: hidden; cursor: pointer; position: relative; border-radius: 20px; border: none; box-shadow: 0 4px 16px rgba(180, 50, 90, 0.08), 0 0 12px rgba(255, 172, 19, 0.15);" onclick="selectSalonToBook('${s.id}')">
                  <img src="${figmaCardImg}" alt="${s.name}" style="width: 100%; height: auto; display: block; border-radius: 20px;">
                  
                  <!-- Interactive Clickable 'حجز' Button -->
                  <button type="button" class="btn-glow btn-salon-booking-action" onclick="event.stopPropagation(); selectSalonToBook('${s.id}')" aria-label="حجز في ${s.name}" title="حجز في ${s.name}" style="position: absolute; left: 4.2%; top: 34%; width: 22%; height: 32%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.boxShadow='0 0 12px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'" onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
                    <span class="sr-only" style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0;">حجز</span>
                  </button>

                  <!-- Interactive Clickable 'زر القلب' (Remove from Favorites) -->
                  <button type="button" class="btn-fav-toggle-heart" onclick="event.stopPropagation(); toggleSalonFavorite('${s.id}')" aria-label="إزالة ${s.name} من المفضلة" title="إزالة من المفضلة" style="position: absolute; left: 26.5%; top: 37%; width: 22px; height: 22px; border-radius: 50%; background: #FFFFFF; border: 1.5px solid rgba(255, 172, 19, 0.7); box-shadow: 0 2px 6px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; cursor: pointer; color: #E11D48; font-size: 10px; outline: none; transition: all 0.2s ease;" onmouseenter="this.style.transform='scale(1.15)'; this.style.boxShadow='0 0 10px rgba(225, 29, 72, 0.5)'" onmouseleave="this.style.transform='scale(1)'; this.style.boxShadow='0 2px 6px rgba(0,0,0,0.15)'" onmousedown="this.style.transform='scale(0.9)'" onmouseup="this.style.transform='scale(1)'">
                    <i class="fa-solid fa-heart"></i>
                  </button>
                </div>
              `;
            }

            return `
              <div class="glow-card" style="margin: 8px 14px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;" onclick="selectSalonToBook('${s.id}')">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <img src="${s.image}" style="width: 64px; height: 48px; border-radius: 12px; object-fit: cover;">
                  <div>
                    <strong style="font-size: 14px;">${s.name}</strong>
                    <div style="font-size: 11px; color: var(--text-muted);">${s.city} • ${s.district}</div>
                  </div>
                </div>
                <div style="display: flex; gap: 6px; align-items: center;">
                  <button class="btn-glow-outline" style="padding: 6px 10px; color: var(--danger);" onclick="event.stopPropagation(); toggleSalonFavorite('${s.id}')"><i class="fa-solid fa-heart"></i></button>
                  <div style="width: 1.5px; height: 32px; background: rgba(74, 21, 40, 0.55); border-radius: 1px; margin: 0 4px;"></div>
                  <button type="button" class="btn-salon-booking-pill" style="background: none; border: none; padding: 0; cursor: pointer; outline: none; transition: transform 0.15s ease, filter 0.15s ease; flex-shrink: 0;" onclick="event.stopPropagation(); selectSalonToBook('${s.id}')" aria-label="حجز في ${s.name}" title="حجز في ${s.name}" onmouseenter="this.style.filter='drop-shadow(0 0 8px rgba(255, 120, 0, 0.7))'" onmouseleave="this.style.filter='none'" onmousedown="this.style.transform='scale(0.93)'" onmouseup="this.style.transform='scale(1)'">
                    <img src="assets/extracted/salon_booking_btn_pill_transparent.png" alt="حجز" style="height: 32px; width: auto; display: block;">
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
    return;
  }

  // --------------------------------------------------------------------------
  // SCREEN 11: OFFERS BAR & MORE HUB (Preserves Weekly Offers + Sound Settings)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'offers' || state.mobileScreenName === 'more') {
    c.innerHTML = `
      <!-- 1. More Screen Unified Header (Figma Image 2 Exact Asset with Interactive Buttons) -->
      <div class="more-header-container" style="position: relative; width: 100%; overflow: hidden; line-height: 0; background: #2A091A; margin-bottom: 6px;">
        <img src="assets/extracted/more_bookings_header_figma.png" alt="سيح" style="width: 100%; height: auto; display: block;">
        
        <!-- Interactive Back Arrow Button -->
        <button type="button" class="btn-more-back" onclick="goBackMobile()" aria-label="الرجوع" title="الرجوع"
          style="position: absolute; left: 1.4%; top: 12.3%; width: 8.5%; height: 73.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الرجوع</span>
        </button>

        <!-- Interactive Al-Kharj Location Button -->
        <button type="button" class="btn-more-city" onclick="openCityModal()" aria-label="اختيار المدينة: ${state.selectedCity}" title="اختيار المدينة (${state.selectedCity})"
          style="position: absolute; left: 11.5%; top: 16.0%; width: 22.0%; height: 68.0%; border: none; background: transparent; padding: 0; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          ${renderHeaderCityOverlay()}
          <span class="sr-only">اختيار المدينة</span>
        </button>

        <!-- Interactive SAYH Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 36.8%; top: 7.7%; width: 45.7%; height: 84.6%; cursor: pointer;"></div>

        <!-- Interactive Notification Bell Button -->
        <button type="button" class="btn-more-notif" onclick="openNotificationsModal('customer')" aria-label="الإشعارات" title="عرض الإشعارات"
          style="position: absolute; left: 88.5%; top: 12.3%; width: 9.8%; height: 73.8%; border: none; background: transparent; cursor: pointer; border-radius: 50%; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.85)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.92)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الإشعارات</span>
        </button>
      </div>

      ${renderOffersMarketplaceSection()}

      ${state.mobileScreenName === 'more' ? `
      <div style="padding: 0 14px 16px 14px;">
        <h3 style="font-size: 14px; font-weight: 900; margin-bottom: 8px; color: var(--text-heading);">القائمة والخدمات السريعة</h3>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
          <button class="btn-glow" style="padding: 12px 8px; font-size: 12px;" onclick="navMobile('bookings')">
            <i class="fa-regular fa-calendar-check"></i> حجوزاتي وهداياي
          </button>
          <button class="btn-glow-outline" style="padding: 12px 8px; font-size: 12px;" onclick="navMobile('splash')">
            <i class="fa-solid fa-rotate-left"></i> إعادة شاشة الترحيب
          </button>
        </div>

        <!-- Notification & Audio Controls -->
        <div class="glow-card" style="margin: 8px 0; padding: 12px; font-size: 12px;">
          <strong style="display: block; margin-bottom: 8px;">🔔 إعدادات التنبيهات والنغمات (V164)</strong>
          <label style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <span>تفعيل صوت الإشعارات وتحديثات الدور</span>
            <input type="checkbox" ${state.soundSettings.bookingChimeEnabled !== false ? 'checked' : ''} onchange="saveSoundSettings({ bookingChimeEnabled: this.checked });" style="accent-color: var(--primary);">
          </label>
          <label style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span>نغمة العروض المجمّعة (حد إشعارين أسبوعياً)</span>
            <input type="checkbox" ${state.soundSettings.offersAlertEnabled !== false ? 'checked' : ''} onchange="saveSoundSettings({ offersAlertEnabled: this.checked });" style="accent-color: var(--primary);">
          </label>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; padding-top: 6px; border-top: 1px dashed #F4E2E7;">
            <span style="white-space: nowrap;">🔊 مستوى الصوت:</span>
            <input type="range" min="0" max="1" step="0.1" value="${typeof state.soundSettings.volume === 'number' ? state.soundSettings.volume : 0.7}" onchange="saveSoundSettings({ volume: parseFloat(this.value) }); playChimeSound('booking', true);" style="flex: 1; accent-color: var(--primary);">
            <button type="button" class="btn-glow-outline" style="padding: 3px 8px; font-size: 10.5px;" onclick="playChimeSound('booking', true)">تجربة 🎵</button>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 6px; border-top: 1px dashed #F4E2E7;">
            <span>إشعارات المتصفح الخارجية</span>
            <button type="button" class="btn-glow-outline" style="padding: 4px 10px; font-size: 11px;" onclick="requestBrowserNotificationPermission()">
              ${('Notification' in window && Notification.permission === 'granted') ? 'مفعّلة ✅' : 'تفعيل الإذن 🔔'}
            </button>
          </div>
        </div>

        <div style="margin: 10px 0;">
          ${renderLivePackagesShowcase({ context: 'mobile' })}
        </div>

        <button class="btn-glow-outline" style="width: 100%; margin-top: 8px;" onclick="openPartnerJoinModal()">
          <i class="fa-brands fa-whatsapp" style="color: #16A34A;"></i> انضمي كصالون شريك في سيح
        </button>
      </div>
      ` : ''}
    `;
  }
}

// Mobile UI Action Controllers (Backed by Node REST API)
function openOfferDetail(offerId, salonId) {
  state.selectedOfferId = offerId || null;
  state.selectedSalonId = salonId;
  state.selectedStaff = '';
  state.salonDetailTab = 'services';
  navMobile('detail');
}

function selectSalonToBook(salonId) {
  state.selectedOfferId = null;
  state.selectedSalonId = salonId;
  state.selectedStaff = '';
  state.salonDetailTab = 'services';
  navMobile('detail');
}

function toggleServiceCheck(srvId) {
  const s = state.services.find(x => x.id === srvId);
  if (s) {
    s.checked = !s.checked;
    if (state.bookingMode === 'advance') {
      loadSalonAvailableSlots(state.selectedSalonId || 'taj_al_aroos');
    }
    renderMobile();
  }
}

function setBookingMode(mode) {
  state.bookingMode = mode;
  if (mode === 'advance') {
    loadSalonAvailableSlots(state.selectedSalonId || 'taj_al_aroos');
  }
  renderMobile();
}

async function toggleSalonFavorite(salonId) {
  try {
    const res = await apiRequest('/api/favorites/toggle', 'POST', { salonId });
    if (res && res.favorites) {
      state.favorites = res.favorites;
    } else {
      const idx = state.favorites.indexOf(salonId);
      if (idx === -1) state.favorites.push(salonId);
      else state.favorites.splice(idx, 1);
    }
    showToast(res.isFavorite ? 'تمت الإضافة إلى المفضلة ❤️' : 'تمت الإزالة من المفضلة 🤍', 'info');
    renderMobile();
  } catch (err) {
    showToast(err.message, 'danger');
    if (kind === 'advance') {
      loadSalonAvailableSlots(state.selectedSalonId || 'taj_al_aroos');
    }
  }
}

async function submitBooking(kind) {
  const selectedIds = state.services.filter(x => x.checked).map(x => x.id);
  if (selectedIds.length === 0) {
    showToast('يرجى اختيار خدمة واحدة على الأقل', 'warning');
    return;
  }
  if (kind === 'advance') {
    ensureAdvanceDateInitialized();
    if (!state.selectedAdvanceDate || !state.selectedTimeSlot) {
      showToast('يرجى اختيار تاريخ ووقت متاح للحجز المسبق', 'warning');
      return;
    }
  }
  try {
    const res = await apiRequest('/api/bookings', 'POST', {
      salonId: state.selectedSalonId || 'taj_al_aroos',
      customerName: 'سارة العتيبي',
      customerPhone: '0551122334',
      serviceIds: selectedIds,
      employeeName: state.selectedStaff || null,
      kind,
      date: state.selectedAdvanceDate,
      isoDate: state.selectedAdvanceIsoDate,
      time: state.selectedTimeSlot
    });
    if (res.booking) {
      state.activeBooking = res.booking;
    }
    showToast(kind === 'live_turn' ? `تم إرسال طلب الدور بنجاح (${res.booking.code}) 🌸` : 'تم إرسال طلب الحجز المسبق بانتظار موافقة المشغل 📅', 'success');
    renderAllViews();
    navMobile(kind === 'live_turn' ? 'queue' : 'bookings');
    if (res.booking && Number(res.booking.requiredDeposit || 0) > 0) {
      openBookingDepositPaymentModal(res.booking.id);
    }
  } catch (err) {
    showToast(err.message, 'danger');
    if (err.message && err.message.includes('مغلق')) {
      if (typeof loadBackendState === 'function') await loadBackendState();
      renderAllViews();
    }
  }
}

function toggleGiftService(srvId) {
  const idx = state.giftForm.selectedServiceIds.indexOf(srvId);
  if (idx === -1) {
    state.giftForm.selectedServiceIds.push(srvId);
  } else {
    state.giftForm.selectedServiceIds.splice(idx, 1);
  }
  if (window.playChimeSound) playChimeSound('select');
  renderMobile();
}

function saveGiftStep2AndNext() {
  const s = (document.getElementById('gift_sender_inp')?.value || state.giftForm.senderName || '').trim();
  const r = (document.getElementById('gift_rec_inp')?.value || state.giftForm.recipientName || '').trim();
  const p = (document.getElementById('gift_phone_inp')?.value || state.giftForm.recipientPhone || '').trim();
  const m = (document.getElementById('gift_msg_inp')?.value || state.giftForm.message || '').trim();
  if (!s || !r || !/^05\d{8}$/.test(p)) {
    showToast('يرجى إدخال أسماء صحيحة ورقم جوال سعودي يبدأ بـ 05 (10 أرقام)', 'danger');
    return;
  }
  state.giftForm.senderName = s;
  state.giftForm.recipientName = r;
  state.giftForm.recipientPhone = p;
  state.giftForm.message = m;
  state.giftStep = 3;
  if (window.playChimeSound) playChimeSound('select');
  renderMobile();
}

async function submitGiftFinalRequest(totalPrice) {
  const gSalon = state.salons.find(x => x.id === state.giftForm.salonId) || state.salons[0];
  const srvNames = state.services.filter(x => state.giftForm.selectedServiceIds.includes(x.id)).map(x => x.name);
  try {
    const res = await apiRequest('/api/gifts', 'POST', {
      salonId: gSalon.id,
      salonName: gSalon.name,
      serviceIds: state.giftForm.selectedServiceIds || [],
      services: srvNames,
      date: state.giftForm.date,
      isoDate: state.giftForm.isoDate || '',
      time: state.giftForm.time,
      totalPrice,
      senderName: state.giftForm.senderName,
      recipientName: state.giftForm.recipientName,
      recipientPhone: state.giftForm.recipientPhone,
      message: state.giftForm.message
    });
    const shareLink = window.location.origin + (res.shareUrl || `/?gift=${res.gift.id}&token=${res.gift.shareToken}`);
    const senderDisplay = (state.giftForm.senderName || '').trim() || 'شخص غالي';
    const waText = encodeURIComponent(`سيح 1 | فاجئ من تحب\n\n🎁 عندك هدية حلوة من شخص غالي! 💕\n\nأهداكِ: ${senderDisplay}\n\nافتحي سيح1 واكتشفي هديتك 🎁\n${shareLink}`);
    const waPhone = (state.giftForm.recipientPhone || '').replace(/^0/, '966');
    const waUrl = `https://wa.me/${waPhone}?text=${waText}`;

    showToast('تم إنشاء الهدية وحفظها بنجاح! أرسلي الرابط عبر واتساب للمستفيدة 🎁', 'success');
    playChimeSound('booking');
    state.giftStep = 0;
    state.mobileSubTab = 'gifts';
    renderAllViews();
    navMobile('bookings');
    try { window.open(waUrl, '_blank'); } catch (e) {}
  } catch (err) {
    showToast(err.message, 'danger');
    if (err.message && err.message.includes('مغلق')) {
      if (typeof loadBackendState === 'function') await loadBackendState();
      renderAllViews();
    }
  }
}

window._giftReceiptImages = window._giftReceiptImages || {};

function handleGiftReceiptUpload(giftId, inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    window._giftReceiptImages[giftId] = e.target.result;
    const prev = document.getElementById(`giftReceiptPreview_${giftId}`);
    if (prev) {
      prev.innerHTML = `<img src="${e.target.result}" alt="إيصال التحويل" style="max-height: 75px; border-radius: 8px; border: 1px solid #86EFAC; cursor: zoom-in;" onclick="event.stopPropagation(); openReceiptLightbox(this.src, 'معاينة إيصال التحويل البنكي')">`;
    }
  };
  reader.readAsDataURL(file);
}

async function handleRecipientGiftAction(giftId, action) {
  try {
    await apiRequest(`/api/gifts/${giftId}/recipient-action`, 'POST', { action });
    const msgs = {
      accept: 'تم قبول الهدية 🌸! ظهرت الآن بيانات الدفع للمُهدي فقط.',
      reschedule: 'تم إرسال طلب تغيير الموعد إلى المشغل 📅',
      decline: 'تم رفض الهدية وإيقاف الطلب'
    };
    showToast(msgs[action] || 'تم التحديث', action === 'decline' ? 'warning' : 'success');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
    if (err.message && err.message.includes('مغلق')) {
      if (typeof loadBackendState === 'function') await loadBackendState();
      renderAllViews();
    }
  }
}

function copyPaymentField(val, label) {
  if (!val) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val);
    }
    showToast(`تم نسخ ${label} بنجاح 📋`, 'success');
  } catch (_) {
    showToast(`تم تحديد ${label}`, 'info');
  }
}

function openBookingDepositPaymentModal(bookingId) {
  const b = (state.myBookingsList || []).find(x => String(x.id) === String(bookingId) || x.code === bookingId)
    || (state.activeBooking && (String(state.activeBooking.id) === String(bookingId) || state.activeBooking.code === bookingId) ? state.activeBooking : null);
  if (!b) return;
  const existing = document.getElementById('modalBookingDepositPayment');
  if (existing) existing.remove();

  const salon = (state.salons || []).find(s => s.id === b.salonId) || {};
  const snap = b.paymentPolicySnapshot || {};
  const payDetails = snap.paymentDetails || salon.paymentSettings || {};
  const totAmt = Number(b.totalAmount ?? b.totalPrice ?? 0);
  const reqDep = Number(b.requiredDeposit || snap.requiredDeposit || 0);
  const remAmt = Math.max(0, totAmt - reqDep);
  const policyText = snap.type === 'full' ? 'دفع كامل قيمة الحجز (100%)'
    : (snap.type === 'percentage' ? `نسبة ${snap.percentage || b.depositPercentage || 0}% من إجمالي الحجز`
    : (snap.type === 'fixed' ? `مبلغ ثابت (${reqDep} ريال)` : 'مقدم مطلوب'));
  const isConfigured = !!(payDetails.isConfigured || (payDetails.accountHolder && (payDetails.iban || payDetails.accountNumber || payDetails.otherMethodDetails)));

  window._bookingProofDraft = { bookingId: b.id, receiptUrl: '', previewDataUrl: '', uploading: false, fileName: '' };

  const modal = document.createElement('div');
  modal.id = 'modalBookingDepositPayment';
  modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(30,10,20,0.62);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;';
  modal.innerHTML = `
    <div style="background:white;border-radius:22px;max-width:440px;width:100%;max-height:90vh;overflow-y:auto;padding:18px;border:2px solid #F6DDE4;box-shadow:0 16px 40px rgba(0,0,0,0.25);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;font-size:15.5px;font-weight:900;color:#491023;">💳 سداد مقدم الحجز ورفع الإثبات</h3>
        <button type="button" onclick="document.getElementById('modalBookingDepositPayment')?.remove()" style="border:none;background:#FFF1F5;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900;">✕</button>
      </div>

      <div style="background:#FFF8FA;border:1px solid #F1D2DB;border-radius:14px;padding:10px 12px;font-size:11.5px;line-height:1.8;margin-bottom:10px;">
        <div><strong>المشغل:</strong> ${b.salonName || salon.name || ''}</div>
        <div><strong>سياسة المقدم:</strong> ${policyText}</div>
        <div style="display:flex;justify-content:space-between;border-top:1px dashed #F1D2DB;margin-top:4px;padding-top:4px;">
          <span>إجمالي الحجز: <strong>${totAmt} ريال</strong></span>
          <span style="color:#FF5500;">المطلوب تحويله الآن: <strong>${reqDep} ريال</strong></span>
        </div>
        <div>المتبقي عند الحضور: <strong>${remAmt} ريال</strong></div>
      </div>

      ${!isConfigured ? `
        <div style="background:#FEF2F2;border:1.5px solid #FECACA;border-radius:14px;padding:12px;color:#991B1B;font-size:12px;font-weight:800;text-align:center;">
          ⚠️ بيانات التحويل البنكي الخاصة بهذا المشغل غير مكتملة حالياً، ولا يمكن إرسال إثبات دفع قبل ضبطها من المشغل.
        </div>
      ` : `
        <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:10px 12px;font-size:11.5px;line-height:1.8;margin-bottom:12px;">
          <div style="font-weight:900;color:#491023;margin-bottom:4px;">🏦 بيانات التحويل المعتمدة</div>
          ${payDetails.bankName ? `<div>البنك: <strong>${payDetails.bankName}</strong></div>` : ''}
          <div>اسم صاحب الحساب: <strong>${payDetails.accountHolder || '—'}</strong></div>
          ${payDetails.iban ? `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:3px;">
              <span>IBAN: <strong dir="ltr">${payDetails.iban}</strong></span>
              <button type="button" class="btn-glow-outline" style="padding:2px 8px;font-size:10px;border-radius:8px;" onclick="copyPaymentField('${payDetails.iban}', 'رقم الآيبان')">نسخ IBAN 📋</button>
            </div>
          ` : ''}
          ${payDetails.accountNumber ? `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:3px;">
              <span>رقم الحساب: <strong dir="ltr">${payDetails.accountNumber}</strong></span>
              <button type="button" class="btn-glow-outline" style="padding:2px 8px;font-size:10px;border-radius:8px;" onclick="copyPaymentField('${payDetails.accountNumber}', 'رقم الحساب')">نسخ الحساب 📋</button>
            </div>
          ` : ''}
          ${payDetails.otherMethodDetails ? `<div>بيانات وسيلة الدفع: <strong>${payDetails.otherMethodDetails}</strong></div>` : ''}
          ${payDetails.instructions ? `<div style="color:#9A3412;margin-top:4px;font-size:11px;">📌 ${payDetails.instructions}</div>` : ''}
        </div>

        <div style="border:1.5px dashed #F4C6D7;border-radius:14px;padding:12px;text-align:center;margin-bottom:12px;background:#FFFDFE;">
          <input type="file" id="bk_proof_file_inp" accept="image/jpeg,image/png,image/webp" style="display:none;" onchange="handleBookingProofFileSelect(this, '${b.id}', '${b.salonId || salon.id || 'taj_al_aroos'}', '${(b.customerPhone || '').replace(/'/g, '')}')">
          <button type="button" class="btn-glow-outline" style="padding:8px 16px;font-size:12px;border-radius:12px;" onclick="document.getElementById('bk_proof_file_inp').click()">
            📎 رفع إثبات الدفع
          </button>
          <div id="bk_proof_status" style="font-size:11px;color:var(--text-muted);margin-top:6px;">اختر صورة الإيصال (JPG / PNG / WEBP)</div>
          <div id="bk_proof_preview_wrap" style="display:none;margin-top:8px;">
            <img id="bk_proof_preview_img" src="" alt="معاينة الإثبات" style="max-width:100%;max-height:150px;border-radius:10px;border:1px solid #F1D2DB;object-fit:contain;">
            <div style="margin-top:4px;">
              <button type="button" style="border:none;background:none;color:#72082B;font-size:11px;font-weight:800;cursor:pointer;text-decoration:underline;" onclick="document.getElementById('bk_proof_file_inp').click()">تغيير الصورة</button>
            </div>
          </div>
        </div>

        <button type="button" id="btn_submit_bk_proof" class="btn-glow" style="width:100%;padding:10px;border-radius:14px;font-size:13px;" onclick="submitBookingPaymentReceipt('${b.id}', ${reqDep})">
          إرسال إثبات الدفع للمراجعة ✅
        </button>
      `}
    </div>
  `;
  document.body.appendChild(modal);
}

function handleBookingProofFileSelect(inputEl, bookingId, salonId, customerPhone) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowed.includes((file.type || '').toLowerCase())) {
    showToast('صيغة الملف غير مدعومة! يرجى اختيار صورة JPG أو PNG أو WEBP', 'danger');
    inputEl.value = '';
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast('حجم الصورة يتجاوز الحد الأقصى (10 ميجابايت)', 'danger');
    inputEl.value = '';
    return;
  }
  const statusEl = document.getElementById('bk_proof_status');
  const wrapEl = document.getElementById('bk_proof_preview_wrap');
  const imgEl = document.getElementById('bk_proof_preview_img');
  if (statusEl) statusEl.textContent = 'جاري رفع صورة الإثبات إلى الخادم... ⏳';
  window._bookingProofDraft = { bookingId, receiptUrl: '', uploading: true, fileName: file.name, customerPhone };

  const reader = new FileReader();
  reader.onload = async () => {
    const dataUrl = reader.result;
    if (imgEl) imgEl.src = dataUrl;
    if (wrapEl) wrapEl.style.display = 'block';
    try {
      const upRes = await apiRequest('/api/upload', 'POST', {
        purpose: 'booking_receipt',
        salonId,
        bookingId,
        customerPhone,
        fileName: file.name,
        fileType: file.type,
        fileData: dataUrl
      });
      window._bookingProofDraft = {
        bookingId,
        receiptUrl: upRes.url,
        uploading: false,
        fileName: upRes.fileName,
        customerPhone
      };
      if (statusEl) statusEl.innerHTML = '<span style="color:#15803D;font-weight:800;">✔ تم رفع صورة الإثبات بنجاح</span>';
    } catch (err) {
      window._bookingProofDraft = { bookingId, receiptUrl: '', uploading: false, fileName: '', customerPhone };
      if (statusEl) statusEl.innerHTML = `<span style="color:#DC2626;font-weight:800;">❌ فشل الرفع: ${err.message}</span>`;
      showToast(err.message, 'danger');
    }
  };
  reader.readAsDataURL(file);
}

async function submitBookingPaymentReceipt(bookingId, amount) {
  const draft = window._bookingProofDraft || {};
  if (draft.uploading) {
    showToast('يرجى الانتظار حتى يكتمل رفع الصورة', 'warning');
    return;
  }
  if (!draft.receiptUrl || draft.bookingId !== bookingId) {
    showToast('يرجى رفع صورة إثبات الدفع أولاً قبل الإرسال', 'warning');
    return;
  }
  try {
    const res = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/payment-submit`, 'POST', {
      amount,
      paymentMethod: 'bank_transfer',
      receiptUrl: draft.receiptUrl,
      customerPhone: draft.customerPhone || ''
    });
    if (res.state) applyServerState(res.state);
    document.getElementById('modalBookingDepositPayment')?.remove();
    window._bookingProofDraft = null;
    showToast(`تم إرسال إثبات دفع مبلغ ${amount} ريال — الدفع في انتظار مراجعة المشغل ⏳`, 'info');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function notifyGiftTransferSent(giftId) {
  try {
    const transferImage = (window._giftReceiptImages && window._giftReceiptImages[giftId]) || '';
    await apiRequest(`/api/gifts/${giftId}/transfer-notify`, 'POST', { transferImage });
    showToast('تم إرسال إشعار التحويل والإيصال إلى المشغل — الدفع تحت المراجعة ⏳', 'info');
    playChimeSound('booking');
    renderAllViews();
  } catch (err) {
    showToast(err.message, 'danger');
    if (err.message && err.message.includes('مغلق')) {
      if (typeof loadBackendState === 'function') await loadBackendState();
      renderAllViews();
    }
  }
}
