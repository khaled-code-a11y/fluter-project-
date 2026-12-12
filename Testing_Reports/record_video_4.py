import os
from playwright.sync_api import sync_playwright
from recorder_common import (
    CHROME_PATH, REPORTS_DIR, TEMP_VIDEO_DIR,
    convert_webm_to_mp4, inject_visual_cursor, smooth_move_and_click
)

def record_forms_validation():
    print("\n--- [4/6] Recording: 04_forms_validation_test.mp4 ---")
    output_mp4 = os.path.join(REPORTS_DIR, "04_forms_validation_test.mp4")
    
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
        
        # 1. Open Owner Dashboard
        owner_btn = page.locator("button:has-text('لوحة المالك')").first
        smooth_move_and_click(page, owner_btn, delay=0.5)
        page.wait_for_timeout(1500)
        
        # 2. Open Custom Operator Registration Modal
        add_btn = page.locator("button[onclick*='ownerAddNewSalonDirect'], button:has-text('تسجيل مشغل جديد')").first
        add_btn.scroll_into_view_if_needed()
        smooth_move_and_click(page, add_btn, delay=0.6)
        page.wait_for_timeout(1500)
        
        # 3. Test Empty Submission & Inline Validations
        submit_btn = page.locator("#ownerAddSalonModalOverlay #btnSubmitNewSalon").first
        smooth_move_and_click(page, submit_btn, delay=0.6)
        page.wait_for_timeout(2500) # Show red validation banners
        
        # 4. Test Cancel Action
        cancel_btn = page.locator("#ownerAddSalonModalOverlay #btnCancelNewSalon").first
        smooth_move_and_click(page, cancel_btn, delay=0.5)
        page.wait_for_timeout(1500)
        
        # 5. Re-open and Fill Valid Data
        smooth_move_and_click(page, add_btn, delay=0.5)
        page.wait_for_timeout(1200)
        
        name_inp = page.locator("#ownerAddSalonModalOverlay #newSalonName").first
        name_inp.click()
        name_inp.type("مركز لمار للجمال والتزيين 🌸", delay=70)
        page.wait_for_timeout(600)
        
        # Check active city dropdown
        city_sel = page.locator("#ownerAddSalonModalOverlay #newSalonCity").first
        city_sel.click()
        page.wait_for_timeout(1000)
        
        dist_inp = page.locator("#ownerAddSalonModalOverlay #newSalonDistrict").first
        dist_inp.click()
        dist_inp.type("حي الورود", delay=70)
        page.wait_for_timeout(600)
        
        plan_sel = page.locator("#ownerAddSalonModalOverlay #newSalonBadge").first
        plan_sel.select_option("VIP")
        page.wait_for_timeout(800)
        
        # Submit valid form
        smooth_move_and_click(page, submit_btn, delay=0.6)
        page.wait_for_timeout(3000) # Observe loading spinner & success banner & table insertion
        
        # 6. Switch to Customer View to Test Partner Intake Form
        customer_btn = page.locator("button:has-text('شاشة العميلة'), button:has-text('تطبيق الموبايل')").first
        smooth_move_and_click(page, customer_btn, delay=0.5)
        page.wait_for_timeout(1500)
        
        join_btn = page.locator("button:has-text('انضمي كصالون شريك')").first
        join_btn.scroll_into_view_if_needed()
        smooth_move_and_click(page, join_btn, delay=0.6)
        page.wait_for_timeout(2000)
        
        # Inspect intake city dropdown & plan selection
        intake_city = page.locator("#joinSalonCity").first
        intake_city.click()
        page.wait_for_timeout(1000)
        
        intake_cancel = page.locator("#salonJoinModalOverlay button:has-text('إلغاء')").first
        smooth_move_and_click(page, intake_cancel, delay=0.5)
        page.wait_for_timeout(1200)
        
        context.close()
        video_path = page.video.path()
        browser.close()
        
        convert_webm_to_mp4(video_path, output_mp4)
        print("Done: 04_forms_validation_test.mp4")

if __name__ == "__main__":
    record_forms_validation()
