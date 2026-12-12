import os
from playwright.sync_api import sync_playwright
from recorder_common import (
    CHROME_PATH, REPORTS_DIR, TEMP_VIDEO_DIR,
    convert_webm_to_mp4, inject_visual_cursor, smooth_move_and_click
)

def record_multi_screen_sync():
    print("\n--- [6/6] Recording: 06_multi_screen_realtime_sync_test.mp4 ---")
    output_mp4 = os.path.join(REPORTS_DIR, "06_multi_screen_realtime_sync_test.mp4")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        context = browser.new_context(
            record_video_dir=TEMP_VIDEO_DIR,
            record_video_size={"width": 1920, "height": 1020},
            viewport={"width": 1920, "height": 1020}
        )
        page = context.new_page()
        page.goto("http://localhost:3000", wait_until="networkidle")
        inject_visual_cursor(page)
        
        # Inject Multi-Screen simultaneous 3-screen reactive architecture
        page.evaluate("""
            () => {
                const topBar = document.querySelector('.top-bar');
                if (topBar) {
                    topBar.innerHTML = `
                        <div style="display: flex; align-items: center; gap: 12px; font-weight: bold; font-size: 15px;">
                            <span style="font-size: 24px;">⚡</span>
                            <span>منظومة سيح ون (SAYH Ⅰ) — المزامنة اللحظية الشاملة بين الشاشات الثلاث في وقت واحد</span>
                        </div>
                        <div style="display: flex; gap: 14px; font-size: 12px; font-weight: bold;">
                            <span style="background: #F97316; color: white; padding: 5px 14px; border-radius: 20px;">📱 تطبيق موبايل العميلة</span>
                            <span style="background: #0284C7; color: white; padding: 5px 14px; border-radius: 20px;">👩‍💼 تابلت استقبال المشغل</span>
                            <span style="background: #4F46E5; color: white; padding: 5px 14px; border-radius: 20px;">👑 لوحة تحكم الإدارة والمالك</span>
                        </div>
                    `;
                }

                const ws = document.querySelector('.workspace');
                ws.style.display = 'flex';
                ws.style.flexDirection = 'row';
                ws.style.justifyContent = 'flex-start';
                ws.style.alignItems = 'stretch';
                ws.style.gap = '16px';
                ws.style.padding = '16px';

                // Screen 1: Mobile Phone
                const phone = document.getElementById('phoneContainer');
                phone.style.display = 'flex';
                phone.style.width = '390px';
                phone.style.minWidth = '390px';
                phone.style.height = '880px';
                phone.style.margin = '0';

                // Screen 2: Operator Reception Tablet
                let recDash = document.getElementById('dashboardReception');
                if (!recDash) {
                    recDash = document.createElement('div');
                    recDash.id = 'dashboardReception';
                    recDash.className = 'dashboard-wrapper active';
                    recDash.style.display = 'flex';
                    recDash.style.flex = '1';
                    recDash.style.height = '880px';
                    recDash.style.borderRadius = '24px';
                    recDash.style.border = '3px solid #0284C7';
                    recDash.style.boxShadow = '0 10px 30px rgba(2, 132, 199, 0.2)';
                    recDash.style.overflowY = 'auto';
                    ws.appendChild(recDash);
                }

                // Screen 3: Admin / Owner Dashboard
                let ownDash = document.getElementById('dashboardOwner');
                if (!ownDash) {
                    ownDash = document.createElement('div');
                    ownDash.id = 'dashboardOwner';
                    ownDash.className = 'dashboard-wrapper active';
                    ownDash.style.display = 'flex';
                    ownDash.style.flex = '1.15';
                    ownDash.style.height = '880px';
                    ownDash.style.borderRadius = '24px';
                    ownDash.style.border = '3px solid #4F46E5';
                    ownDash.style.boxShadow = '0 10px 30px rgba(79, 70, 229, 0.2)';
                    ownDash.style.overflowY = 'auto';
                    ws.appendChild(ownDash);
                }

                const origDash = document.getElementById('dashboardContainer');
                if (origDash) origDash.style.display = 'none';

                const origRenderRec = window.renderReceptionDashboard;
                const origRenderOwn = window.renderOwnerDashboard;
                const origRenderMob = window.renderMobile;

                window.renderReceptionDashboard = function() {
                    const temp = document.getElementById('dashboardContainer');
                    const rec = document.getElementById('dashboardReception');
                    if (temp) temp.id = 'dashboardContainer_hidden';
                    if (rec) rec.id = 'dashboardContainer';
                    origRenderRec();
                    if (rec) rec.id = 'dashboardReception';
                    if (temp) temp.id = 'dashboardContainer';
                };

                window.renderOwnerDashboard = function() {
                    const temp = document.getElementById('dashboardContainer');
                    const own = document.getElementById('dashboardOwner');
                    if (temp) temp.id = 'dashboardContainer_hidden';
                    if (own) own.id = 'dashboardContainer';
                    origRenderOwn();
                    if (own) own.id = 'dashboardOwner';
                    if (temp) temp.id = 'dashboardContainer';
                };

                // Cross-screen auto synchronizer
                window.renderAllScreens = function() {
                    window.renderMobile();
                    window.renderReceptionDashboard();
                    window.renderOwnerDashboard();
                };

                // Hook into state actions so all 3 screens react instantly together
                const origSubmitBooking = window.submitBookingRequest;
                window.submitBookingRequest = function() {
                    origSubmitBooking();
                    window.renderReceptionDashboard();
                };

                const origReceptionApprove = window.receptionApproveRequest;
                window.receptionApproveRequest = function(id) {
                    origReceptionApprove(id);
                    window.renderMobile();
                    window.renderOwnerDashboard();
                };

                const origOwnerApproveSub = window.ownerApproveSubscription;
                window.ownerApproveSubscription = function(id) {
                    origOwnerApproveSub(id);
                    window.renderMobile();
                    window.renderReceptionDashboard();
                };

                const origSubmitJoin = window.submitSalonJoinApplication;
                window.submitSalonJoinApplication = function() {
                    origSubmitJoin();
                    window.renderOwnerDashboard();
                };

                const origSubmitNewSalon = window.submitOwnerAddSalonModal;
                window.submitOwnerAddSalonModal = function() {
                    origSubmitNewSalon();
                    setTimeout(() => {
                        window.renderMobile();
                        window.renderOwnerDashboard();
                    }, 1100);
                };

                window.renderAllScreens();
            }
        """)
        page.wait_for_timeout(2000)
        
        # --- SCENARIO 1: Live Booking Sync (Customer -> Receptionist) ---
        print("Executing Scenario 1: Customer Booking -> Reception Real-Time Sync...")
        # 1. Customer on Screen 1 navigates to salons
        salons_nav = page.locator("#phoneContainer #nav-salons").first
        smooth_move_and_click(page, salons_nav, delay=0.5)
        page.wait_for_timeout(1500)
        
        # Click on Dar Al-Ward Salon
        dar_ward_btn = page.locator("#phoneContainer button:has-text('حجز خدمة أو دور')").first
        smooth_move_and_click(page, dar_ward_btn, delay=0.5)
        page.wait_for_timeout(1500)
        
        # Select an extra service (Makeup)
        extra_service = page.locator("#phoneContainer text=مكياج سهرة VIP").first
        smooth_move_and_click(page, extra_service, delay=0.5)
        page.wait_for_timeout(1000)
        
        # Submit booking to reception
        submit_booking_btn = page.locator("#phoneContainer button:has-text('إرسال طلب الحجز للاستقبال')").first
        smooth_move_and_click(page, submit_booking_btn, delay=0.6)
        page.wait_for_timeout(2000) # Screen 1 shows pending status
        
        # 2. Receptionist on Screen 2 (center) sees request and approves it
        print("Approving request on Reception Tablet...")
        rec_approve_btn = page.locator("#dashboardReception button:has-text('قبول وتأكيد الحجز')").first
        smooth_move_and_click(page, rec_approve_btn, delay=0.6)
        page.wait_for_timeout(2500) # Observe Screen 1 updating live to confirmed ticket #19
        
        # 3. Reception calls next ticket
        rec_next_btn = page.locator("#dashboardReception #btnCallNext, #dashboardReception button:has-text('نداء التذكرة التالية')").first
        if rec_next_btn.is_visible():
            smooth_move_and_click(page, rec_next_btn, delay=0.6)
            page.wait_for_timeout(2500)
            
        # --- SCENARIO 2: Operator Partner Registration Sync (Mobile -> Admin Dashboard) ---
        print("Executing Scenario 2: Partner Registration -> Admin Sync...")
        home_nav = page.locator("#phoneContainer #nav-home").first
        smooth_move_and_click(page, home_nav, delay=0.5)
        page.wait_for_timeout(1500)
        
        # Click 'انضمي كصالون شريك'
        join_btn = page.locator("#phoneContainer button:has-text('انضمي كصالون شريك')").first
        join_btn.scroll_into_view_if_needed()
        smooth_move_and_click(page, join_btn, delay=0.6)
        page.wait_for_timeout(1500)
        
        # Type new salon name
        join_name = page.locator("#joinSalonName").first
        join_name.fill("")
        join_name.type("مركز لوتس بيوتي الخرج 🌸", delay=60)
        page.wait_for_timeout(500)
        
        # Choose PRO plan
        join_plan = page.locator("#joinSalonPlan").first
        join_plan.select_option("PRO")
        page.wait_for_timeout(600)
        
        # Submit Application
        submit_join_btn = page.locator("#salonJoinModalOverlay button:has-text('إرسال الطلب وإشعار الإدارة')").first
        smooth_move_and_click(page, submit_join_btn, delay=0.6)
        page.wait_for_timeout(2500) # Request appears live on Screen 3 (Admin)
        
        # 4. Admin on Screen 3 reviews and approves new salon
        print("Admin approving new salon on Dashboard...")
        admin_approve_btn = page.locator("#dashboardOwner button:has-text('قبول المشغل واعتماد انضمامه للمنصة')").first
        admin_approve_btn.scroll_into_view_if_needed()
        smooth_move_and_click(page, admin_approve_btn, delay=0.6)
        page.wait_for_timeout(2500) # Admin KPI updates and salon is activated
        
        # 5. Check Mobile Screen 1: Salon is now in live catalogue!
        smooth_move_and_click(page, salons_nav, delay=0.5)
        page.wait_for_timeout(2500) # Lotus Beauty now appears in salons list!
        
        # --- SCENARIO 3: Admin Direct Registration with City Filter ---
        print("Executing Scenario 3: Admin Direct Registration...")
        admin_add_btn = page.locator("#dashboardOwner button[onclick*='ownerAddNewSalonDirect'], #dashboardOwner button:has-text('تسجيل مشغل جديد')").first
        admin_add_btn.scroll_into_view_if_needed()
        smooth_move_and_click(page, admin_add_btn, delay=0.6)
        page.wait_for_timeout(1500)
        
        # Fill Direct Registration Modal
        new_name = page.locator("#ownerAddSalonModalOverlay #newSalonName").first
        new_name.fill("")
        new_name.type("مشغل جوري الفاخر 🌸", delay=60)
        page.wait_for_timeout(500)
        
        new_dist = page.locator("#ownerAddSalonModalOverlay #newSalonDistrict").first
        new_dist.fill("")
        new_dist.type("حي اليرموك", delay=60)
        page.wait_for_timeout(500)
        
        submit_new_btn = page.locator("#ownerAddSalonModalOverlay #btnSubmitNewSalon").first
        smooth_move_and_click(page, submit_new_btn, delay=0.6)
        page.wait_for_timeout(3000)
        
        # Search for 'جوري' on mobile
        search_inp = page.locator("#phoneContainer input[placeholder*='ابحثي باسم المشغل']").first
        if search_inp.is_visible():
            search_inp.click()
            search_inp.type("جوري", delay=80)
            page.wait_for_timeout(2500)
            
        page.wait_for_timeout(2000)
        context.close()
        video_path = page.video.path()
        browser.close()
        
        convert_webm_to_mp4(video_path, output_mp4)
        print("Done: 06_multi_screen_realtime_sync_test.mp4")

if __name__ == "__main__":
    record_multi_screen_sync()
