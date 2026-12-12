import os
import sys
import time
import subprocess
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORTS_DIR = BASE_DIR
TEMP_VIDEO_DIR = os.path.join(BASE_DIR, "temp_master_recordings")
os.makedirs(TEMP_VIDEO_DIR, exist_ok=True)

CHIME_WAV = os.path.join(r"C:\Users\Khaled\OneDrive\Desktop\fluter\audio", "sayh_booking_chime.wav")
ALERT_WAV = os.path.join(r"C:\Users\Khaled\OneDrive\Desktop\fluter\audio", "sayh_offers_elegant_alert_short_v6.wav")

def inject_visual_cursor(page):
    page.evaluate("""
        () => {
            if (document.getElementById('playwright-mouse-pointer')) return;
            const pointer = document.createElement('div');
            pointer.id = 'playwright-mouse-pointer';
            pointer.style.width = '22px';
            pointer.style.height = '22px';
            pointer.style.borderRadius = '50%';
            pointer.style.backgroundColor = 'rgba(249, 115, 22, 0.85)';
            pointer.style.border = '2.5px solid #FFFFFF';
            pointer.style.boxShadow = '0 0 12px rgba(249, 115, 22, 0.9)';
            pointer.style.position = 'fixed';
            pointer.style.top = '0px';
            pointer.style.left = '0px';
            pointer.style.pointerEvents = 'none';
            pointer.style.zIndex = '999999';
            pointer.style.transition = 'transform 0.08s ease-out, background-color 0.15s ease';
            pointer.style.transform = 'translate(-50%, -50%)';
            document.body.appendChild(pointer);

            window.addEventListener('mousemove', (e) => {
                pointer.style.left = e.clientX + 'px';
                pointer.style.top = e.clientY + 'px';
            });
            window.addEventListener('mousedown', () => {
                pointer.style.transform = 'translate(-50%, -50%) scale(0.7)';
                pointer.style.backgroundColor = 'rgba(220, 38, 38, 0.95)';
                const ripple = document.createElement('div');
                ripple.style.position = 'fixed';
                ripple.style.left = pointer.style.left;
                ripple.style.top = pointer.style.top;
                ripple.style.width = '24px';
                ripple.style.height = '24px';
                ripple.style.borderRadius = '50%';
                ripple.style.border = '2px solid rgba(249, 115, 22, 0.8)';
                ripple.style.transform = 'translate(-50%, -50%) scale(1)';
                ripple.style.transition = 'all 0.5s ease-out';
                ripple.style.pointerEvents = 'none';
                ripple.style.zIndex = '999998';
                document.body.appendChild(ripple);
                setTimeout(() => {
                    ripple.style.transform = 'translate(-50%, -50%) scale(3.5)';
                    ripple.style.opacity = '0';
                }, 20);
                setTimeout(() => ripple.remove(), 550);
            });
            window.addEventListener('mouseup', () => {
                pointer.style.transform = 'translate(-50%, -50%) scale(1)';
                pointer.style.backgroundColor = 'rgba(249, 115, 22, 0.85)';
            });
        }
    """)

def smooth_move_and_click(page, locator, delay_after=0.8):
    try:
        locator.scroll_into_view_if_needed(timeout=2500)
    except Exception:
        pass
    box = locator.bounding_box()
    if box:
        target_x = box["x"] + box["width"] / 2
        target_y = box["y"] + box["height"] / 2
        page.mouse.move(target_x, target_y, steps=18)
        time.sleep(0.15)
        page.mouse.down()
        time.sleep(0.12)
        page.mouse.up()
    else:
        locator.click()
    time.sleep(delay_after)

def mux_video_with_audio(raw_webm_path, output_mp4_path, audio_events):
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    print(f"\nMuxing video and audio with FFmpeg: {ffmpeg_exe}")
    
    # audio_events is a list of tuples: (timestamp_seconds, wav_file_path)
    inputs = ["-i", raw_webm_path]
    filter_parts = []
    
    for idx, (ts_sec, wav_path) in enumerate(audio_events):
        inputs.extend(["-i", wav_path])
        delay_ms = int(ts_sec * 1000)
        filter_parts.append(f"[{idx+1}:a]adelay={delay_ms}|{delay_ms}[a{idx+1}]")
    
    mix_inputs = "".join([f"[a{i+1}]" for i in range(len(audio_events))])
    filter_complex = f"{';'.join(filter_parts)};{mix_inputs}amix=inputs={len(audio_events)}:normalize=0[aout]"
    
    cmd = [
        ffmpeg_exe, "-y",
        *inputs,
        "-filter_complex", filter_complex,
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", "-crf", "19",
        "-c:a", "aac", "-b:a", "192k",
        "-shortest",
        output_mp4_path
    ]
    
    print("Executing FFmpeg command...")
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        print("FFmpeg error:", res.stderr)
        # Fallback to direct transcode without audio if filter failed
        print("Falling back to standard transcoding...")
        cmd_fallback = [
            ffmpeg_exe, "-y", "-i", raw_webm_path,
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", "-crf", "20",
            output_mp4_path
        ]
        subprocess.run(cmd_fallback, check=True)
    else:
        print(f"Successfully generated: {output_mp4_path} ({os.path.getsize(output_mp4_path) / (1024*1024):.2f} MB)")

def run_master_recording():
    print("==================================================================")
    print("🎬 STARTING MASTER SCENARIO RECORDING (SAYH V164 PLATFORM)")
    print("==================================================================")
    final_output_mp4 = os.path.join(REPORTS_DIR, "SAYH_V164_MASTER_SCENARIO_TEST.mp4")
    audio_events = []
    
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
        
        start_time = time.time()
        
        # --- Inject 3-Screen Synchronized Layout ---
        page.evaluate("""
            () => {
                const topBar = document.querySelector('.top-bar');
                if (topBar) {
                    topBar.innerHTML = `
                        <div style="display: flex; align-items: center; gap: 12px; font-weight: bold; font-size: 15px;">
                            <span style="font-size: 26px;">⚡</span>
                            <span style="letter-spacing: 0.5px;">منظومة سيح ون (SAYH Ⅰ) — سيناريو العمل المتكامل والمزامنة اللحظية الشاملة بين الشاشات الثلاث</span>
                        </div>
                        <div style="display: flex; gap: 14px; font-size: 12.5px; font-weight: bold;">
                            <span style="background: #F97316; color: white; padding: 6px 16px; border-radius: 20px; box-shadow: 0 4px 12px rgba(249,115,22,0.3);"><i class="fa-solid fa-mobile-screen"></i> 1. موبايل العميلة</span>
                            <span style="background: #0284C7; color: white; padding: 6px 16px; border-radius: 20px; box-shadow: 0 4px 12px rgba(2,132,199,0.3);"><i class="fa-solid fa-tablet-screen-button"></i> 2. تابلت المشغل</span>
                            <span style="background: #4F46E5; color: white; padding: 6px 16px; border-radius: 20px; box-shadow: 0 4px 12px rgba(79,70,229,0.3);"><i class="fa-solid fa-crown"></i> 3. لوحة المالك</span>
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
                phone.style.width = '395px';
                phone.style.minWidth = '395px';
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

                window.renderAllScreens = function() {
                    window.renderMobile();
                    window.renderReceptionDashboard();
                    window.renderOwnerDashboard();
                };

                // Reactive Inter-Dashboard Listeners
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

                window.renderAllScreens();
            }
        """)
        time.sleep(2.5)
        
        # =====================================================================
        # SCENE 1: عرض الموبايل والداش بوردين معاً واستعراض القائمة السفلية
        # =====================================================================
        print("\n--- SCENE 1: Overview and Bottom Navigation Tour ---")
        time.sleep(2.0)
        
        # In Mobile: click "المشاغل" in bottom nav
        nav_salons = page.locator("#phoneContainer #nav-salons").first
        smooth_move_and_click(page, nav_salons, delay_after=2.0)
        
        # Scroll through salons list
        page.mouse.wheel(0, 350)
        time.sleep(2.5)
        page.mouse.wheel(0, -350)
        time.sleep(1.5)
        
        # In Mobile: click "الهدايا" in bottom nav
        nav_gifts = page.locator("#phoneContainer #nav-gifts").first
        smooth_move_and_click(page, nav_gifts, delay_after=2.0)
        page.mouse.wheel(0, 300)
        time.sleep(2.5)
        page.mouse.wheel(0, -300)
        time.sleep(1.5)
        
        # In Mobile: click "حجوزاتي" in bottom nav
        nav_bookings = page.locator("#phoneContainer #nav-bookings").first
        smooth_move_and_click(page, nav_bookings, delay_after=2.0)
        page.mouse.wheel(0, 250)
        time.sleep(2.5)
        page.mouse.wheel(0, -250)
        time.sleep(1.5)
        
        # =====================================================================
        # SCENE 2: بدء الحجز، قبول المشغل، إتمام الخدمة، صوت النغمة، وحجز دور جديد
        # =====================================================================
        print("\n--- SCENE 2: Booking Lifecycle, Reception Call & Chime Sound ---")
        nav_home = page.locator("#phoneContainer #nav-home").first
        smooth_move_and_click(page, nav_home, delay_after=1.5)
        
        # Click "ابدئي الآن - مشاغل"
        btn_start_now = page.locator("#phoneContainer button:has-text('ابدئي الآن (المشاغل)')").first
        smooth_move_and_click(page, btn_start_now, delay_after=2.0)
        
        # Select "مشغل دار الورد النسائي 👑"
        btn_book_dar = page.locator("#phoneContainer button:has-text('حجز خدمة أو دور')").first
        smooth_move_and_click(page, btn_book_dar, delay_after=2.0)
        
        # Select service: "مكياج سهرة VIP"
        chk_makeup = page.locator("#phoneContainer label:has-text('مكياج سهرة VIP')").first
        smooth_move_and_click(page, chk_makeup, delay_after=1.5)
        
        # Select specialist: "خبيرة المكياج ريم"
        btn_reem = page.locator("#phoneContainer button:has-text('خبيرة المكياج ريم')").first
        smooth_move_and_click(page, btn_reem, delay_after=1.5)
        
        # Submit booking
        btn_submit_book = page.locator("#phoneContainer button:has-text('إرسال طلب الحجز للاستقبال')").first
        smooth_move_and_click(page, btn_submit_book, delay_after=2.5)
        # Mobile is now waiting for approval
        
        # Move to Screen 2 (Reception Tablet) and click "قبول وتأكيد الحجز"
        btn_rec_approve = page.locator("#dashboardReception button:has-text('قبول وتأكيد الحجز')").first
        smooth_move_and_click(page, btn_rec_approve, delay_after=3.0)
        
        # Reception progresses serving counter until reaching customer's ticket (#19)
        btn_rec_next = page.locator("#dashboardReception button:has-text('تمت الخدمة (انتقال للرقم التالي')").first
        if btn_rec_next.is_visible():
            smooth_move_and_click(page, btn_rec_next, delay_after=2.5)
        
        # Next call lands on Ticket #19! EXACT MOMENT OF CHIME!
        print("Calling customer ticket #19 - PLAYING CHIME SOUND!")
        elapsed_chime_1 = time.time() - start_time
        audio_events.append((elapsed_chime_1, CHIME_WAV))
        
        # Visual alert pulse on Mobile queue dial
        page.evaluate("""
            () => {
                const dial = document.querySelector('.queue-dial');
                if (dial) {
                    dial.style.borderColor = '#10B981';
                    dial.style.boxShadow = '0 0 35px rgba(16, 185, 129, 0.6)';
                    dial.style.transform = 'scale(1.08)';
                }
            }
        """)
        
        btn_rec_next_19 = page.locator("#dashboardReception button:has-text('تمت الخدمة (انتقال للرقم التالي'), #dashboardReception #btnCallNext").first
        if btn_rec_next_19.is_visible():
            smooth_move_and_click(page, btn_rec_next_19, delay_after=3.0)
            
        time.sleep(2.5)
        
        # Reception completes customer service
        btn_complete_serving = page.locator("#dashboardReception button:has-text('تمت الخدمة')").first
        if btn_complete_serving.is_visible():
            smooth_move_and_click(page, btn_complete_serving, delay_after=2.0)
            
        # In Mobile: click "حجز دور جديد في المشاغل"
        btn_new_booking_role = page.locator("#phoneContainer button:has-text('حجز دور جديد')").first
        if btn_new_booking_role.is_visible():
            smooth_move_and_click(page, btn_new_booking_role, delay_after=2.0)
            
        # =====================================================================
        # SCENE 3: الانضمام كصالون والتوجيه إلى واتساب مع رسالة جاهزة مرسلة
        # =====================================================================
        print("\n--- SCENE 3: Salon Intake & WhatsApp Redirection Tour ---")
        smooth_move_and_click(page, nav_home, delay_after=1.5)
        page.mouse.wheel(0, 450)
        time.sleep(1.5)
        
        # Click "انضمي كصالون شريك"
        btn_join_partner = page.locator("#phoneContainer button:has-text('انضمي كصالون شريك')").first
        btn_join_partner.scroll_into_view_if_needed()
        smooth_move_and_click(page, btn_join_partner, delay_after=2.0)
        
        # Fill salon name
        inp_join_name = page.locator("#joinSalonName").first
        inp_join_name.fill("")
        inp_join_name.type("مركز لوتس بيوتي الخرج 🌸", delay=60)
        time.sleep(0.8)
        
        # Select PRO Plan
        sel_join_plan = page.locator("#joinSalonPlan").first
        sel_join_plan.select_option("PRO")
        time.sleep(0.8)
        
        # Submit application
        btn_send_join = page.locator("#salonJoinModalOverlay button:has-text('إرسال الطلب وإشعار الإدارة')").first
        smooth_move_and_click(page, btn_send_join, delay_after=2.5)
        
        # Observe WhatsApp simulation modal with pre-filled, sent message!
        print("Viewing WhatsApp Redirection with formatted message...")
        time.sleep(5.5) # Let viewer read the complete sent message clearly
        
        # Click return from WhatsApp
        btn_ret_wa = page.locator("#btnReturnFromWhatsapp").first
        smooth_move_and_click(page, btn_ret_wa, delay_after=2.0)
        
        # =====================================================================
        # SCENE 4: إرسال هدية، حجوزاتي، ودورة التحويل البنكي
        # =====================================================================
        print("\n--- SCENE 4: Luxury Gift Flow & Bank Transfer Sync ---")
        smooth_move_and_click(page, nav_gifts, delay_after=1.5)
        page.mouse.wheel(0, 350)
        time.sleep(1.2)
        
        # Click "إرسال طلب الهدية وحفظ الدعوة 🎁"
        btn_send_gift_card = page.locator("#phoneContainer button[onclick*='submitGiftRequest'], #phoneContainer button:has-text('إرسال طلب الهدية')").first
        btn_send_gift_card.scroll_into_view_if_needed()
        smooth_move_and_click(page, btn_send_gift_card, delay_after=2.5)
        
        # After submitGiftRequest, app automatically navigates to 'bookings'
        page.mouse.wheel(0, 350)
        time.sleep(1.5)
        
        # Click "قبول الهدية 🌸"
        btn_accept_gift = page.locator("#phoneContainer button[onclick*='recipientAcceptGift'], #phoneContainer button:has-text('قبول الهدية')").first
        if btn_accept_gift.is_visible():
            smooth_move_and_click(page, btn_accept_gift, delay_after=2.5)
            
        # Highlight in Reception: "بانتظار تحويل لحساب بنكي"
        print("Reviewing pending bank transfer on Reception Tablet...")
        time.sleep(2.5)
        
        # In Mobile: click "تم التحويل البنكي وإشعار المشغل 💳"
        btn_transferred = page.locator("#phoneContainer button[onclick*='senderNotifyPayment'], #phoneContainer button:has-text('تم التحويل البنكي')").first
        if btn_transferred.is_visible():
            btn_transferred.scroll_into_view_if_needed()
            smooth_move_and_click(page, btn_transferred, delay_after=2.5)
            
        # In Reception: click "تأكيد استلام حوالة وتثبيت الحجز 🎁"
        btn_confirm_transfer = page.locator("#dashboardReception button[onclick*='confirmGiftTransfer'], #dashboardReception button:has-text('تأكيد استلام الحوالة')").first
        if btn_confirm_transfer.is_visible():
            btn_confirm_transfer.scroll_into_view_if_needed()
            smooth_move_and_click(page, btn_confirm_transfer, delay_after=3.0)
            
        # =====================================================================
        # SCENE 5: طلب انضمام كصالون، قبول المالك، رسالة القبول، إضافة مشغل يدوي
        # =====================================================================
        print("\n--- SCENE 5: Owner Partner Approval & Manual Operator Addition ---")
        smooth_move_and_click(page, nav_home, delay_after=1.5)
        
        # In Owner Dashboard (Screen 3): Click "قبول المشغل واعتماد انضمامه للمنصة ✅"
        btn_owner_approve = page.locator("#dashboardOwner button:has-text('قبول المشغل واعتماد انضمامه للمنصة')").first
        btn_owner_approve.scroll_into_view_if_needed()
        
        # Sound chime on approval!
        elapsed_chime_2 = time.time() - start_time
        audio_events.append((elapsed_chime_2, ALERT_WAV))
        smooth_move_and_click(page, btn_owner_approve, delay_after=3.5)
        
        # Highlight the acceptance notification banner on Mobile!
        time.sleep(2.5)
        
        # In Owner Dashboard: Scroll down to register a new operator manually
        btn_add_operator_manual = page.locator("#dashboardOwner button[onclick*='ownerAddNewSalonDirect'], #dashboardOwner button:has-text('تسجيل مشغل جديد')").first
        btn_add_operator_manual.scroll_into_view_if_needed()
        smooth_move_and_click(page, btn_add_operator_manual, delay_after=2.0)
        
        # Fill manual registration form
        inp_new_name = page.locator("#ownerAddSalonModalOverlay #newSalonName").first
        inp_new_name.fill("")
        inp_new_name.type("مشغل جوري الفاخر 🌸", delay=60)
        time.sleep(0.7)
        
        inp_new_dist = page.locator("#ownerAddSalonModalOverlay #newSalonDistrict").first
        inp_new_dist.fill("")
        inp_new_dist.type("حي الزاهر", delay=60)
        time.sleep(0.7)
        
        btn_save_operator = page.locator("#ownerAddSalonModalOverlay #btnSubmitNewSalon").first
        smooth_move_and_click(page, btn_save_operator, delay_after=3.5)
        
        # Notification of added operator appears on Mobile!
        time.sleep(2.5)
        
        # In Mobile: check salons and highlight that the new operator appears
        smooth_move_and_click(page, nav_salons, delay_after=1.5)
        inp_search_salon = page.locator("#phoneContainer input[placeholder*='ابحثي باسم المشغل']").first
        inp_search_salon.click()
        inp_search_salon.type("جوري", delay=70)
        time.sleep(3.0)
        
        # =====================================================================
        # SCENE 6: محاكاة تفعيل المدينة، إرسال الإشعار، وإضافة المنطقة المعتمدة
        # =====================================================================
        print("\n--- SCENE 6: City Activation Simulation & Dynamic Region Assignment ---")
        # In Owner Board: Scroll to expansion cities section
        btn_launch_riyadh = page.locator("#dashboardOwner").locator("button:has-text('محاكاة تفعيل المدينة')").first
        btn_launch_riyadh.scroll_into_view_if_needed()
        
        # Sound chime on city launch!
        elapsed_chime_3 = time.time() - start_time
        audio_events.append((elapsed_chime_3, CHIME_WAV))
        smooth_move_and_click(page, btn_launch_riyadh, delay_after=3.5)
        
        # Notification banner clearly visible on Mobile screen!
        smooth_move_and_click(page, nav_home, delay_after=2.0)
        time.sleep(2.5)
        
        # In Owner Board: Open "تسجيل مشغل جديد" and show that Riyadh is now available!
        btn_add_operator_manual.scroll_into_view_if_needed()
        smooth_move_and_click(page, btn_add_operator_manual, delay_after=2.0)
        
        # Open and inspect the city select dropdown
        sel_active_city = page.locator("#ownerAddSalonModalOverlay #newSalonCity").first
        sel_active_city.click()
        time.sleep(1.5)
        sel_active_city.select_option("الرياض")
        time.sleep(2.0)
        
        # Cancel dialog
        btn_cancel_add = page.locator("#ownerAddSalonModalOverlay #btnCancelNewSalon").first
        smooth_move_and_click(page, btn_cancel_add, delay_after=2.0)
        
        # =====================================================================
        # SCENE 7: سيناريوهات إضافية مقترحة (التحقق، القائمة الفارغة، الإلغاء)
        # =====================================================================
        print("\n--- SCENE 7: Additional Edge-Cases (Validation, Empty State, Cancellation) ---")
        # 1. Validation test: Open modal and submit empty
        smooth_move_and_click(page, btn_add_operator_manual, delay_after=1.5)
        inp_new_name.fill("")
        smooth_move_and_click(page, btn_save_operator, delay_after=2.5) # Red error banners appear
        smooth_move_and_click(page, btn_cancel_add, delay_after=1.5)
        
        # 2. Empty state test on Mobile
        smooth_move_and_click(page, nav_salons, delay_after=1.5)
        inp_search_salon.fill("")
        inp_search_salon.type("مشغل باريس الدولي غير موجود", delay=50)
        time.sleep(2.5) # Empty state is displayed
        inp_search_salon.fill("")
        time.sleep(1.5) # Restores list
        
        # 3. Direct cancellation sync & 15-minute cooldown
        smooth_move_and_click(page, nav_home, delay_after=1.5)
        time.sleep(1.0)
        # Open cancellation modal to demonstrate protection policy
        page.evaluate("openCancelModal()")
        time.sleep(2.0)
        btn_confirm_cancel = page.locator("#modalOverlay button:has-text('نعم، إلغاء الحجز')").first
        if btn_confirm_cancel.is_visible():
            smooth_move_and_click(page, btn_confirm_cancel, delay_after=3.0)
            
        # =====================================================================
        # SCENE 8: الخاتمة وحفظ الفيديو في مجلد الفيديوهات
        # =====================================================================
        print("\n--- SCENE 8: Elegant Outro Presentation & Export Confirmation ---")
        page.evaluate("""
            () => {
                const outro = document.getElementById('videoOutroOverlay');
                if (outro) outro.classList.add('show');
            }
        """)
        time.sleep(8.0) # Show outro presentation clearly
        
        total_recorded_duration = time.time() - start_time
        print(f"\nTotal raw recorded duration: {total_recorded_duration:.1f} seconds ({total_recorded_duration/60:.2f} minutes)")
        
        context.close()
        raw_video_path = page.video.path()
        browser.close()
        
        # Mux with FFmpeg adding the audio track at exact chime timestamps
        mux_video_with_audio(raw_video_path, final_output_mp4, audio_events)
        print("\n🎉 MASTER RECORDING FINISHED AND SAVED SUCCESSFULLY!")

if __name__ == "__main__":
    run_master_recording()
