with open('source/sayh_v164_project/web_runner/js/mobile-ui.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update hasUnifiedHeader
old_header_check = """  const hasUnifiedHeader = state.mobileScreenName === 'home' || state.mobileScreenName === 'salons' || state.mobileScreenName === 'favorites' || state.mobileScreenName === 'detail' || (state.mobileScreenName === 'gifts' && (state.giftStep === 0 || !state.giftStep));
  if (header) header.style.display = (isSplash || hasUnifiedHeader || state.mobileScreenName === 'gifts' || state.mobileScreenName === 'detail') ? 'none' : 'flex';"""

new_header_check = """  const hasUnifiedHeader = state.mobileScreenName === 'home' || state.mobileScreenName === 'salons' || state.mobileScreenName === 'favorites' || state.mobileScreenName === 'detail' || state.mobileScreenName === 'queue' || (state.mobileScreenName === 'gifts' && (state.giftStep === 0 || !state.giftStep));
  if (header) header.style.display = (isSplash || hasUnifiedHeader || state.mobileScreenName === 'gifts' || state.mobileScreenName === 'detail' || state.mobileScreenName === 'queue') ? 'none' : 'flex';"""

assert old_header_check in content, "old_header_check not found!"
content = content.replace(old_header_check, new_header_check, 1)

# 2. Update state.mobileScreenName === 'queue'
old_queue_start = """  // --------------------------------------------------------------------------
  // SCREEN 5: ACTIVE QUEUE TRACKER (queue_active_tracker.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'queue') {
    const b = state.activeBooking || {
      id: 'bk_live_18', code: '#SAYH4587', salonName: 'تاج العروس', turnNumber: 18,
      currentServingNumber: 14, waitingAhead: 4, status: 'confirmed',
      services: [{ name: 'منكير', price: 80, emoji: '💅' }, { name: 'قص الشعر', price: 150, emoji: '✂️' }]
    };
    const isConfirmed = b.status === 'confirmed';
    const isCancelled = b.status === 'cancelled';
    const isCompleted = b.status === 'completed';
    const isTurnNow = isConfirmed && b.waitingAhead === 0;

    c.innerHTML = `
      <div style="text-align: center; margin-top: 8px;">
        <span class="btn-glow" style="padding: 5px 22px; font-size: 13px; border-radius: 20px;">
          <i class="fa-solid fa-circle-check"></i> حجزي الحالي
        </span>
      </div>

      <div class="glow-card" style="padding: 14px 12px; margin-top: 8px;">"""

new_queue_start = """  // --------------------------------------------------------------------------
  // SCREEN 5: ACTIVE QUEUE TRACKER (queue_active_tracker.jpeg)
  // --------------------------------------------------------------------------
  if (state.mobileScreenName === 'queue') {
    const b = state.activeBooking || {
      id: 'bk_live_18', code: '#SAYH4587', salonName: 'تاج العروس', turnNumber: 18,
      currentServingNumber: 14, waitingAhead: 4, status: 'confirmed',
      services: [{ name: 'منكير', price: 80, emoji: '💅' }, { name: 'قص الشعر', price: 150, emoji: '✂️' }]
    };
    const s = state.salons.find(x => x.name === b.salonName || x.id === state.selectedSalonId) || state.salons[0];
    const isFav = state.favorites.includes(s.id);
    const isConfirmed = b.status === 'confirmed';
    const isCancelled = b.status === 'cancelled';
    const isCompleted = b.status === 'completed';
    const isTurnNow = isConfirmed && b.waitingAhead === 0;
    const currentTab = state.queueActiveTab || 'services';

    const portfolioPhotos = [
      'assets/extracted/salon_gallery_main.jpg',
      'assets/extracted/salon_taj_al_aroos.jpg',
      'assets/extracted/salon_qasr_zumurrud.jpg',
      'assets/extracted/salon_mirat_sharq.jpg',
      'assets/extracted/salon_jamilati.jpg',
      'assets/extracted/home_spa_banner.jpg'
    ];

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
          style="position: absolute; left: 11.9%; top: 16.9%; width: 20.9%; height: 66.2%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 138, 0, 0.75)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">اختيار المدينة</span>
        </button>

        <!-- Interactive SAYH Brand Logo Link to Home -->
        <div onclick="navMobile('home')" title="الرئيسية" style="position: absolute; left: 36.8%; top: 7.7%; width: 45.7%; height: 84.6%; cursor: pointer;"></div>

        <!-- Interactive Notification Bell Button -->
        <button type="button" class="btn-queue-notif" onclick="openNotificationsModal()" aria-label="الإشعارات" title="عرض الإشعارات"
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

        <!-- Interactive Location 'الموقع' Button -->
        <button type="button" class="btn-queue-location" onclick="showToast('فتح موقع ${s.name} (${s.district || 'حي الخزامى'} — ${s.city}) عبر خرائط Google 📍', 'info')" aria-label="الموقع" title="عرض الموقع"
          style="position: absolute; left: 58.5%; top: 48.0%; width: 19.5%; height: 20.5%; border: none; background: transparent; cursor: pointer; border-radius: 20px; outline: none; transition: all 0.2s ease;"
          onmouseenter="this.style.boxShadow='0 0 10px rgba(255, 172, 19, 0.7)'; this.style.backgroundColor='rgba(255,255,255,0.1)'"
          onmouseleave="this.style.boxShadow='none'; this.style.backgroundColor='transparent'"
          onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
          <span class="sr-only">الموقع</span>
        </button>

        <!-- Interactive Call 'اتصال' Button -->
        <button type="button" class="btn-queue-call" onclick="showToast('جاري الاتصال بـ ${s.name} (${s.phone || '0551100221'}) 📞', 'info')" aria-label="اتصال" title="اتصال بالمشغل"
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
        <!-- Live Queue Status & Ticket Details -->
        <div class="glow-card" style="padding: 14px 12px; margin: 4px 10px 8px 10px;">"""

assert old_queue_start in content, "old_queue_start not found!"
content = content.replace(old_queue_start, new_queue_start, 1)

# Also ensure closing backtick matches
# Let's check where the queue screen ends
old_queue_end = """      <div style="display: flex; gap: 6px; margin: 8px 14px 20px 14px;">
        ${isCompleted ? `
          <button class="btn-glow" style="flex: 1; font-size: 13px;" onclick="navMobile('salons')">
            <i class="fa-solid fa-plus"></i> حجز دور جديد
          </button>
        ` : !isCancelled ? `
          <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 8px 6px;" onclick="showToast('حجز ${b.salonName} • الموظفة: ${b.employeeName || 'سارة'} • ${b.totalPrice} ريال 🌸', 'info')">
            <i class="fa-solid fa-list-check"></i> تفاصيل الحجز
          </button>
          <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 8px 6px;" onclick="openEditBookingModal('${b.id}')">
            <i class="fa-solid fa-pen"></i> تعديل الطلب
          </button>
          <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 8px 6px; color: var(--danger); border-color: #FCA5A5;" onclick="openCancelBookingModal('${b.id}')">
            <i class="fa-solid fa-xmark"></i> إلغاء الطلب
          </button>
        ` : `
          <button class="btn-glow" style="flex: 1;" onclick="navMobile('salons')">حجز دور جديد</button>
        `}
      </div>
    `;
    return;
  }"""

new_queue_end = """      <div style="display: flex; gap: 6px; margin: 8px 14px 20px 14px;">
        ${isCompleted ? `
          <button class="btn-glow" style="flex: 1; font-size: 13px;" onclick="navMobile('salons')">
            <i class="fa-solid fa-plus"></i> حجز دور جديد
          </button>
        ` : !isCancelled ? `
          <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 8px 6px;" onclick="showToast('حجز ${b.salonName} • الموظفة: ${b.employeeName || 'سارة'} • ${b.totalPrice} ريال 🌸', 'info')">
            <i class="fa-solid fa-list-check"></i> تفاصيل الحجز
          </button>
          <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 8px 6px;" onclick="openEditBookingModal('${b.id}')">
            <i class="fa-solid fa-pen"></i> تعديل الطلب
          </button>
          <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 8px 6px; color: var(--danger); border-color: #FCA5A5;" onclick="openCancelBookingModal('${b.id}')">
            <i class="fa-solid fa-xmark"></i> إلغاء الطلب
          </button>
        ` : `
          <button class="btn-glow" style="flex: 1;" onclick="navMobile('salons')">حجز دور جديد</button>
        `}
      </div>
      `}
    `;
    return;
  }"""

assert old_queue_end in content, "old_queue_end not found!"
content = content.replace(old_queue_end, new_queue_end, 1)

with open('source/sayh_v164_project/web_runner/js/mobile-ui.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("Applied queue screen updates successfully!")
