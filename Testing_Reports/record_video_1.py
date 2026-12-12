import os
import sys
from playwright.sync_api import sync_playwright
from recorder_common import (
    CHROME_PATH, REPORTS_DIR, TEMP_VIDEO_DIR,
    convert_webm_to_mp4, inject_visual_cursor, smooth_move_and_click
)

def record_full_application():
    print("\n--- [1/6] Recording: 01_full_application_test.mp4 ---")
    output_mp4 = os.path.join(REPORTS_DIR, "01_full_application_test.mp4")
    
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
        page.wait_for_timeout(2000)
        
        # 1. Inspect Top Bar & Header
        smooth_move_and_click(page, "text=منصة سيح ون | SAYH Ⅰ — بيئة الاختبار المباشرة", delay=0.4)
        page.wait_for_timeout(1000)
        
        # 2. View Live Queue Pulse & Counter Card
        pulse_btn = page.locator("text=عرض شاشة العداد ونبض الدور الكاملة").first
        if pulse_btn.is_visible():
            smooth_move_and_click(page, pulse_btn, delay=0.5)
            page.wait_for_timeout(2500)
            # Close Pulse Modal
            close_btn = page.locator("#queueTrackerModalOverlay button:has-text('إغلاق')").first
            if close_btn.is_visible():
                smooth_move_and_click(page, close_btn, delay=0.5)
            else:
                page.keyboard.press("Escape")
            page.wait_for_timeout(1000)
            
        # 3. Explore Salons Tab
        salons_nav = page.locator("#nav-salons, .nav-item:has-text('المشاغل')").first
        if salons_nav.is_visible():
            smooth_move_and_click(page, salons_nav, delay=0.5)
            page.wait_for_timeout(1500)
            
        # 4. Search Filter Test
        search_input = page.locator("input[placeholder*='ابحثي']").first
        if search_input.is_visible():
            search_input.click()
            search_input.type("لافندر", delay=100)
            page.wait_for_timeout(1500)
            search_input.fill("")
            page.wait_for_timeout(1000)
            
        # 5. Service Catalogue & Selection
        service_items = page.locator("input[type='checkbox']")
        count = service_items.count()
        if count >= 2:
            smooth_move_and_click(page, service_items.nth(1), delay=0.4)
            page.wait_for_timeout(1000)
            if count >= 3:
                smooth_move_and_click(page, service_items.nth(2), delay=0.4)
                page.wait_for_timeout(1000)
                
        # 6. Employee & Slot Selector
        emp_sel = page.locator("select").filter(has_text="أخصائية").first
        if emp_sel.is_visible():
            emp_sel.select_option(index=1)
            page.wait_for_timeout(1000)
            
        # 7. Luxury Gift Voucher Section («فاجئ من تحب 🎁»)
        gifts_nav = page.locator("#nav-gifts, .nav-item:has-text('الهدايا')").first
        if gifts_nav.is_visible():
            smooth_move_and_click(page, gifts_nav, delay=0.5)
            page.wait_for_timeout(2000)
            
            # Type custom recipient message
            msg_inp = page.locator("input[value*='سارة'], input[id*='Gift'], input[id*='gift']").first
            if msg_inp.is_visible():
                smooth_move_and_click(page, msg_inp, delay=0.3)
                page.wait_for_timeout(1000)
                
        # 8. My Bookings Tab
        bookings_nav = page.locator("#nav-bookings, .nav-item:has-text('حجوزاتي')").first
        if bookings_nav.is_visible():
            smooth_move_and_click(page, bookings_nav, delay=0.5)
            page.wait_for_timeout(2000)
            
        # 9. Return to Home Tab
        home_nav = page.locator("#nav-home, .nav-item:has-text('الرئيسية')").first
        if home_nav.is_visible():
            smooth_move_and_click(page, home_nav, delay=0.5)
            page.wait_for_timeout(1500)
            
        context.close()
        video_path = page.video.path()
        browser.close()
        
        convert_webm_to_mp4(video_path, output_mp4)
        print("Done: 01_full_application_test.mp4")

if __name__ == "__main__":
    record_full_application()
