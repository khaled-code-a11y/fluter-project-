import os
from playwright.sync_api import sync_playwright
from recorder_common import (
    CHROME_PATH, REPORTS_DIR, TEMP_VIDEO_DIR,
    convert_webm_to_mp4, inject_visual_cursor, smooth_move_and_click
)

def record_dashboards():
    print("\n--- [2/6] Recording: 02_dashboards_test.mp4 ---")
    output_mp4 = os.path.join(REPORTS_DIR, "02_dashboards_test.mp4")
    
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
        
        # 1. Switch to Operator Reception Tablet Dashboard
        reception_btn = page.locator("button:has-text('لوحة استقبال المشغل')").first
        smooth_move_and_click(page, reception_btn, delay=0.6)
        page.wait_for_timeout(2000)
        
        # 2. Inspect Salon Header & Operational Mode
        header_text = page.locator("text=نظام إدارة الأدوار واعتماد الحجوزات").first
        if header_text.is_visible():
            smooth_move_and_click(page, header_text, delay=0.3)
            page.wait_for_timeout(1000)
            
        # 3. Call Next Ticket (#17)
        call_btn = page.locator("button:has-text('استدعاء الدور'), button:has-text('استدعاء')").first
        if call_btn.is_visible():
            smooth_move_and_click(page, call_btn, delay=0.6)
            page.wait_for_timeout(2500) # Listen to chime / see alert banner
            
        # 4. Complete Service (تمت الخدمة بنجاح ✅)
        complete_btn = page.locator("button:has-text('تمت الخدمة'), button:has-text('إتمام الخدمة')").first
        if complete_btn.is_visible():
            smooth_move_and_click(page, complete_btn, delay=0.6)
            page.wait_for_timeout(2500)
            
        # 5. Direct Kiosk Tablet Link Preview
        kiosk_links = page.locator("button:has-text('فتح التابلت'), a:has-text('فتح التابلت')").first
        if kiosk_links.is_visible():
            smooth_move_and_click(page, kiosk_links, delay=0.5)
            page.wait_for_timeout(1500)
            
        page.wait_for_timeout(1500)
        context.close()
        video_path = page.video.path()
        browser.close()
        
        convert_webm_to_mp4(video_path, output_mp4)
        print("Done: 02_dashboards_test.mp4")

if __name__ == "__main__":
    record_dashboards()
