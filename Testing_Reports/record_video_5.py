import os
from playwright.sync_api import sync_playwright
from recorder_common import (
    CHROME_PATH, REPORTS_DIR, TEMP_VIDEO_DIR,
    convert_webm_to_mp4, inject_visual_cursor, smooth_move_and_click
)

def record_core_operations():
    print("\n--- [5/6] Recording: 05_core_operations_logic_test.mp4 ---")
    output_mp4 = os.path.join(REPORTS_DIR, "05_core_operations_logic_test.mp4")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        context = browser.new_context(
            record_video_dir=TEMP_VIDEO_DIR,
            record_video_size={"width": 1400, "height": 900},
            viewport={"width": 1400, "height": 900}
        )
        page = context.new_page()
        page.goto("http://localhost:3000", wait_until="networkidle")
        inject_visual_cursor(page)
        page.wait_for_timeout(1500)
        
        # 1. View Active Booking and Customer Self-Cancellation (Anti-Spam V164)
        cancel_trigger = page.locator("button:has-text('إلغاء الحجز مباشرة')").first
        if cancel_trigger.is_visible():
            smooth_move_and_click(page, cancel_trigger, delay=0.6)
            page.wait_for_timeout(1500)
            
            # Confirm modal cancellation
            confirm_cancel = page.locator("button:has-text('نعم، إلغاء الحجز')").first
            smooth_move_and_click(page, confirm_cancel, delay=0.6)
            page.wait_for_timeout(2500) # Observe red cancellation banner & 15-min cooldown
            
        # 2. Test Anti-Spam Freeze Protection
        blocked_btn = page.locator("button:has-text('الحجز مجمد مؤقتاً')").first
        if blocked_btn.is_visible():
            smooth_move_and_click(page, blocked_btn, delay=0.5)
            page.wait_for_timeout(1800) # Observe warning toast
            
            # Fast-forward cooldown for testing
            skip_cooldown = page.locator("button:has-text('تخطي وقت التجميد')").first
            if skip_cooldown.is_visible():
                smooth_move_and_click(page, skip_cooldown, delay=0.5)
                page.wait_for_timeout(1200)
                
        # 3. Direct Queue Booking Flow
        book_now = page.locator("button:has-text('ابدئي الآن (المشاغل)'), button:has-text('طلب حجز دور جديد')").first
        if book_now.is_visible():
            smooth_move_and_click(page, book_now, delay=0.5)
            page.wait_for_timeout(1500)
            
        salon_card_btn = page.locator("button:has-text('حجز خدمة أو دور')").first
        if salon_card_btn.is_visible():
            smooth_move_and_click(page, salon_card_btn, delay=0.6)
            page.wait_for_timeout(1500)
            
        # Toggle services to test dynamic price calculation
        makeup_service = page.locator("text=مكياج سهرة VIP").first
        if makeup_service.is_visible():
            smooth_move_and_click(page, makeup_service, delay=0.5)
            page.wait_for_timeout(1000)
            
        # Select specialist
        spec_btn = page.locator("button:has-text('خبيرة المكياج ريم')").first
        if spec_btn.is_visible():
            smooth_move_and_click(page, spec_btn, delay=0.5)
            page.wait_for_timeout(1000)
            
        # Submit booking request
        send_booking = page.locator("button:has-text('إرسال طلب الحجز للاستقبال')").first
        if send_booking.is_visible():
            smooth_move_and_click(page, send_booking, delay=0.6)
            page.wait_for_timeout(2500) # Observe pending state
            
        # 4. Advance Booking Test
        salons_nav = page.locator("#nav-salons, .nav-item:has-text('المشاغل')").first
        smooth_move_and_click(page, salons_nav, delay=0.5)
        page.wait_for_timeout(1200)
        
        lavender_btn = page.locator("button:has-text('حجز خدمة أو دور')").nth(1)
        if lavender_btn.is_visible():
            smooth_move_and_click(page, lavender_btn, delay=0.5)
            page.wait_for_timeout(1200)
            
            adv_tab = page.locator("button:has-text('حجز مسبق (14 يوم)')").first
            smooth_move_and_click(page, adv_tab, delay=0.5)
            page.wait_for_timeout(1000)
            
            day_btn = page.locator("button:has-text('غداً - 4:00 م')").first
            smooth_move_and_click(page, day_btn, delay=0.5)
            page.wait_for_timeout(1200)
            
        # 5. Audio Chime Alert Test
        home_nav = page.locator("#nav-home, .nav-item:has-text('الرئيسية')").first
        smooth_move_and_click(page, home_nav, delay=0.5)
        page.wait_for_timeout(1200)
        
        # Open Reception to trigger Audio Chime Notification
        rec_btn = page.locator("button:has-text('شاشة الاستقبال')").first
        smooth_move_and_click(page, rec_btn, delay=0.5)
        page.wait_for_timeout(1500)
        
        call_next = page.locator("#btnCallNext, button:has-text('نداء التذكرة التالية')").first
        smooth_move_and_click(page, call_next, delay=0.6)
        page.wait_for_timeout(2500)
        
        context.close()
        video_path = page.video.path()
        browser.close()
        
        convert_webm_to_mp4(video_path, output_mp4)
        print("Done: 05_core_operations_logic_test.mp4")

if __name__ == "__main__":
    record_core_operations()
