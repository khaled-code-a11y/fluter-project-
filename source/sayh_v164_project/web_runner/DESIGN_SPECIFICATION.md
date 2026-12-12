# SAYH (سيح) — Design Specification & Gap Analysis Document
**Reference Source:** `refrances ui ux` (15 Master High-Fidelity Design References)
**Scope:** Full Mobile App, Salon Reception Dashboard, Application Owner Dashboard, and Backend Integration.

---

## 1. Design Tokens & Visual Identity System

### A. Color Palette
| Token | Hex / Gradient | Usage |
|---|---|---|
| `--primary-orange` | `#FF6B00` | Primary CTA buttons, active state badges, key highlights |
| `--primary-gradient` | `linear-gradient(135deg, #FF8A00 0%, #FF5100 100%)` | Glowing 3D buttons, elevated action floating buttons |
| `--primary-glow` | `0 6px 20px rgba(255, 107, 0, 0.45)` | Glowing shadow on primary action buttons |
| `--bg-mobile-rose` | `linear-gradient(180deg, #FDECEF 0%, #FADCE3 50%, #F5CCD6 100%)` | Overall Mobile App background canvas |
| `--card-glass` | `linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 245, 247, 0.9) 100%)` | Card surface with glassmorphism glow |
| `--card-border-glow` | `1.5px solid rgba(255, 185, 160, 0.7)` | Neon golden/coral card outline border |
| `--card-shadow` | `0 10px 25px rgba(230, 100, 130, 0.12)` | Soft floating depth for mobile cards |
| `--text-heading` | `#2D0C1E` | Primary titles, salon names, queue counters |
| `--text-body` | `#63394D` | Secondary labels, descriptions, subtitles |
| `--text-muted` | `#936B7C` | Sub-labels, inactive tab text, timestamps |
| `--accent-pink` | `#D94680` | Accent text ("النسائية"), heart icons, delicate alerts |
| `--success-green` | `#10B981` | Confirmed status, available time slots dot, approved ticks |
| `--warning-orange` | `#F59E0B` | Pending status, hourglass alerts |
| `--danger-red` | `#EF4444` | Cancel action, error messages |
| `--reception-bg` | `linear-gradient(180deg, #FFF9F5 0%, #FFF3EC 100%)` | Reception Tablet frame & background |
| `--owner-sidebar` | `#5C0628` / `#6B072E` | Owner Admin Dashboard sidebar deep wine red |
| `--owner-bg` | `#F8F9FC` | Owner dashboard content background |

---

## 2. Comprehensive Screen Inventory & Feature Discovery

### Screen 1: Splash / Welcome Screen
- **Visuals:** Sunset waterfront promenade skyline, palm trees, Sayh 3D logo with heartbeat wave, "مرحبًا بك في سيح", "منظومة ذكية لخدمات مدينتك", 3 pagination dots, glowing button "ابدأ ->".
- **Logic:** Direct entry into Home Screen or city selector.

### Screen 2: Mobile Home Screen (الرئيسية)
- **Top Header:** Location pill "الخرج v" with dropdown, Sayh 3D Logo, Notification Bell with red badge.
- **Hero Title:** "وجهتك الذكية لخدمات الجمال والترفيه في الخرج".
- **Card 1 (Active Service):** "المشاغل والصالونات النسائية والـ SPA الذكية" with real spa photography, woman silhouette, glowing pill "دخول >".
- **Card 2 (Coming Soon):** "أقسام قادمة قريباً 📣" with 3D hourglass and city silhouette.
- **Bottom Navigation Bar:** 5 Tabs:
  1. `الرئيسية` (Home)
  2. `البحث` (Search)
  3. `المفضلة` (Favorites)
  4. `هدايا سيح` (Gifts)
  5. `المزيد` (More)

### Screen 3: Salons Directory (قائمة المشاغل)
- Header with location, logo, notification bell.
- Banner: "المشاغل والصالونات النسائية الذكية - بدون تعقيد... خلي وقتك لك 👀".
- Salon Cards with verified photos and badge indicators:
  - تاج العروس (Crown 👑)
  - قصر الزمرد (Diamond 💎)
  - جميلتي (Star ⭐)
  - مرآة الشرق (Gift 🎁)
- Each card has: Salon Name, City "الخرج", Photo with floating badge, Glowing button "حجز [calendar]".
- Footer: "عرض المزيد v".

### Screen 4: Salon Details & Service Selection (تفاصيل المشغل والخدمات)
- Salon photo gallery slider with favorite heart button and dots.
- Salon profile info: Name, Type, City, Call button, Location button.
- 3 Segmented Tabs:
  - `الخدمات والأسعار` (Services & Pricing - Active)
  - `معرض الأعمال` (Portfolio Gallery)
  - `معلومات المشغل` (Salon Info)
- Interactive Service Checklist:
  - قص الشعر (150 ريال)
  - صبغ الشعر (350 ريال)
  - منكير (80 ريال)
  - بديكير (100 ريال)
  - سبا واسترخاء (250 ريال)
  - Real-time calculation badge: `الخدمات المختارة (X) | إجمالي السعر [Y ريال]`.
- Mode Toggle (Two Distinct Booking Engines):
  - **Option A: "احجزي دورك" (Live Turn Queue)**:
    - Displays live turn counter per selected service (e.g. قص الشعر: الدور 12، انتظار 3 / منكير: الدور 6، انتظار 1).
    - Optional staff selector: "اختر الموظفة (اختياري) - سارة (+20 ريال)".
    - Action: "إرسال طلب الدور".
  - **Option B: "حجز مسبق" (Advance Scheduled Booking)**:
    - Horizontal date picker carousel (18, 19, 20 Nov, etc.).
    - Time slot chips (green available vs gray locked).
    - Optional staff selector: "سارة (+20 ريال)".
    - Action: "إرسال طلب الحجز".

### Screen 5: Active Booking Tracker (حجزي الحالي / تتبع الدور المباشر)
- Salon info header.
- Card "حجزي الحالي":
  - Large glowing circular turn ticket: `رقم دورك 18 🎟️`.
  - Confirmation status: `تم تأكيد دورك [check]`.
  - Booking code: `#SAYH4587`.
  - Queue metrics: `الدور الحالي 14 | المتبقي أمامك 4`.
  - Stepper timeline:
    - 1. تم إرسال الطلب (Checked)
    - 2. تمت الموافقة (Checked)
    - 3. في الإنتظار (Active)
    - 4. جاء دورك (Pending)
  - Services in queue chips.
  - Sweet notification alert: "سنخبرك عند اقتراب دورك (باقي 5 وأقل) ثم نرسل لك: 'يا قمر، جاء دورك! ننتظرك 🌸💖'".
  - Action buttons:
    - `تفاصيل الحجز`
    - `تعديل الطلب`
    - `إلغاء الطلب`

### Screen 6: My Bookings Screen & Modals (حجوزاتي وإدارة الحجوزات)
- Two sections:
  - `حجوزاتي الحالية (2)`:
    - Active Turn card (Turn 18, Manicure, Ahead 4) with `تعديل الحجز` and `إلغاء الحجز`.
    - Advance booking card (Haircut, 22 Nov 4:00 PM, Pending Approval) with `تعديل الطلب` and `إلغاء الطلب`.
  - `حجوزاتي السابقة`:
    - Completed booking (Spa, 18 Nov 6:30 PM, Status: مكتمل).
- 4 Integrated Modals:
  1. `تعديل الحجز`: Add service, Remove service, Change staff, Change appointment -> Send edit.
  2. `طلب تعديل مرسل`: Status badge: Awaiting approval.
  3. `تمت الموافقة على التعديل`: Summary of updated booking -> "موافق".
  4. `إلغاء الحجز`: Confirmation dialog -> Send cancellation request / Go back.

### Screen 7: "فاجئ من تحب 🎁" (Gifts System - 4 Steps Flow)
- **Step 0:** Luxury landing presentation with 3D gift box, flowers, CTA button.
- **Step 1:** Select Salon (Taj Al-Aroos), Select Services (Haircut, Manicure, Spa), Choose Date & Time.
- **Step 2:** Beneficiary details: Sender Name, Beneficiary Name, Beneficiary Phone `05XXXXXXXX`, Gift Message (up to 150 chars).
- **Step 3:** Review Details: Salon, Services, Date, Total Amount + Notice: "هديتك لن تكتمل إلا بعد موافقة المستفيدة والمشغل...". Submit button.

### Screen 8: Reception Tablet Dashboard (لوحة الاستقبال - إدارة الحجوزات والأدوار)
- **Layout:** Tablet landscape with warm cream/rose theme, luxury floral decor.
- **Sidebar:** الحجوزات (Active), إدارة الأدوار, الموظفات, الخدمات والأسعار, الإعدادات.
- **Center Stage:** Selected booking/gift card:
  - Gift `#1043 🎁`, Awaiting Bank Transfer.
  - 3-Phase Verification Matrix:
    - 1. المشغل: تمت الموافقة [check]
    - 2. المستفيدة: تمت الموافقة [check]
    - 3. الدفع والتحويل: بانتظار التحقق 🏛️
  - Expandable gift details accordion (Beneficiary, Sender, Phone, Notes).
  - Action: "تأكيد استلام المبلغ [check]" + "اتصال 📞".
- **Right Queue:** Filterable booking list (All, Bookings, Gifts 🎁), Date picker, Status badges, Daily total metrics (Total 24, Gifts 8).

### Screen 9: Application Owner Dashboard (لوحة إدارة سيح - مالك التطبيق 👑)
- **Theme:** Luxury Deep Wine-Red (`#5C0628`) sidebar, sunset skyline banner.
- **Sidebar:** الرئيسية, طلبات الاشتراك والتحويلات [badge 7], المشاغل والمنشآت, إدارة الباقات, التقارير والإحصائيات, إعدادات التطبيق, تسجيل الخروج.
- **Top KPIs:**
  - إجمالي المشاغل: 56
  - الاشتراكات المنتهية: 6
  - بانتظار المراجعة: 7 (Orange)
  - الاشتراكات النشطة: 42 (Green)
- **Data Table:** Subscription requests (#1087 Jamilati, #1086 Mir'at Al-Sharq, #1085 Qasr Al-Zumurrud, #1084 Lamsat Al-Makhmal, #1083 Taj Al-Aroos) with Plan badges (Plus, VIP, PRO), amounts, dates, status.
- **Verification Panel:** Selected subscription details with interactive Bank Transfer Receipt preview (SNB Al-Ahli bank transfer to Sayh Foundation 149.00 SAR) and "تفعيل الاشتراك" action button.
