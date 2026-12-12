import os
from playwright.sync_api import sync_playwright
from recorder_common import (
    CHROME_PATH, REPORTS_DIR, TEMP_VIDEO_DIR,
    convert_webm_to_mp4, inject_visual_cursor, smooth_move_and_click
)

def record_admin_owner():
    print("\n--- [3/6] Recording: 03_admin_owner_test.mp4 ---")
    output_mp4 = os.path.join(REPORTS_DIR, "03_admin_owner_test.mp4")
    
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
        
        # 1. Switch to Owner / Admin Central Dashboard
        owner_btn = page.locator("button:has-text('لوحة المالك')").first
        smooth_move_and_click(page, owner_btn, delay=0.6)
        page.wait_for_timeout(2000)
        
        # 2. Inspect KPI metric cards
        kpi_salons = page.locator("text=المشاغل المسجلة (الخرج)").first
        if kpi_salons.is_visible():
            smooth_move_and_click(page, kpi_salons, delay=0.4)
            page.wait_for_timeout(1000)
            
        kpi_revenue = page.locator("text=إيرادات الاشتراكات الشهرية").first
        if kpi_revenue.is_visible():
            smooth_move_and_click(page, kpi_revenue, delay=0.4)
            page.wait_for_timeout(1000)
            
        # 3. Pending Subscriptions & Manual Approval (V164 Rule)
        sub_heading = page.locator("text=طلبات اشتراك وترقية باقات المشاغل").first
        if sub_heading.is_visible():
            sub_heading.scroll_into_view_if_needed()
            page.wait_for_timeout(1500)
            
        approve_sub_btn = page.locator("button:has-text('قبول المشغل واعتماد انضمامه للمنصة')").first
        if approve_sub_btn.is_visible():
            smooth_move_and_click(page, approve_sub_btn, delay=0.6)
            page.wait_for_timeout(2500)
            
        # 4. Registered Salons Management Table
        salons_table_heading = page.locator("text=المشاغل المسجلة بالمنصة").first
        if salons_table_heading.is_visible():
            salons_table_heading.scroll_into_view_if_needed()
            page.wait_for_timeout(2000)
            
        # 5. Smart Geographic Expansion Plan (Clause 3 & 10)
        expansion_heading = page.locator("text=خطة التوسع الجغرافي الذكي").first
        if expansion_heading.is_visible():
            expansion_heading.scroll_into_view_if_needed()
            page.wait_for_timeout(1500)
            
            # Simulate launch for Riyadh
            launch_riyadh_btn = page.locator("button:has-text('محاكاة تفعيل المدينة')").first
            if launch_riyadh_btn.is_visible():
                smooth_move_and_click(page, launch_riyadh_btn, delay=0.6)
                page.wait_for_timeout(2500)
                
        page.wait_for_timeout(1500)
        context.close()
        video_path = page.video.path()
        browser.close()
        
        convert_webm_to_mp4(video_path, output_mp4)
        print("Done: 03_admin_owner_test.mp4")

if __name__ == "__main__":
    record_admin_owner()
