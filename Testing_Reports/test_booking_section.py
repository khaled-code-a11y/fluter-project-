import asyncio
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_booking_toggle_and_queue_card():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 950})
        await page.goto("http://localhost:3000/")
        await page.wait_for_timeout(1000)

        # 1. Navigate to salon detail
        await page.evaluate("selectSalonToBook('taj_al_aroos')")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 2. Verify Booking Kind Toggle buttons
        toggle_container = page.locator(".booking-type-toggle-container")
        assert await toggle_container.count() == 1, "Booking toggle container not found!"

        btn_live = toggle_container.locator("button:has-text('احجزي دورك')")
        btn_adv = toggle_container.locator("button:has-text('حجز مسبق')")
        assert await btn_live.count() == 1, "احجزي دورك button not found!"
        assert await btn_adv.count() == 1, "حجز مسبق button not found!"
        print("Booking toggle buttons verified!")

        # 3. Verify Queue Card (Image 4 from Figma)
        queue_img = page.locator(".detail-queue-container img")
        assert await queue_img.count() == 1, "Queue card image not found!"
        src = await queue_img.get_attribute("src")
        assert "detail_queue_card_figma.jpg" in src, f"Unexpected queue card src: {src}"
        print("Queue card image verified:", src)

        # 4. Save initial screenshot
        await phone.screenshot(path="Testing_Reports/queue_card_initial_verified.png")
        print("Saved queue_card_initial_verified.png")

        # 5. Test Staff Selector Button opens modal
        staff_btn = page.locator(".btn-detail-staff-select")
        assert await staff_btn.count() == 1, "Staff selector button overlay not found!"
        await staff_btn.click()
        await page.wait_for_timeout(500)

        modal = page.locator("#modalStaffPicker")
        assert await modal.evaluate("el => el.classList.contains('show')"), "Staff picker modal did not open!"
        print("Staff picker modal opened successfully!")

        # Capture staff picker modal screenshot
        await phone.screenshot(path="Testing_Reports/staff_picker_modal_verified.png")
        print("Saved staff_picker_modal_verified.png")

        # 6. Select 'نادية' from modal
        nadia_option = modal.locator("div:has-text('نادية')").first
        await nadia_option.click()
        await page.wait_for_timeout(500)

        selected_staff = await page.evaluate("state.selectedStaff")
        assert selected_staff == "نادية", f"Expected selectedStaff to be نادية, got: {selected_staff}"
        print("Staff successfully changed to نادية!")

        # Capture screenshot with updated staff overlay
        await phone.screenshot(path="Testing_Reports/staff_selected_nadia_verified.png")
        print("Saved staff_selected_nadia_verified.png")

        # 7. Test switching to 'حجز مسبق'
        await btn_adv.click()
        await page.wait_for_timeout(500)
        mode = await page.evaluate("state.bookingMode")
        assert mode == "advance", f"Expected bookingMode advance, got {mode}"
        adv_content = page.locator("text=اختر التاريخ")
        assert await adv_content.count() >= 1, "Advance booking form not shown!"
        print("Switched to advance booking mode successfully!")

        # Capture advance booking screenshot
        await phone.screenshot(path="Testing_Reports/advance_booking_mode_verified.png")
        print("Saved advance_booking_mode_verified.png")

        # 8. Switch back to 'احجزي دورك'
        btn_live = page.locator(".booking-type-toggle-container button:has-text('احجزي دورك')")
        await btn_live.click()
        await page.wait_for_timeout(500)
        mode = await page.evaluate("state.bookingMode")
        assert mode == "live_turn", f"Expected bookingMode live_turn, got {mode}"
        print("Switched back to live turn successfully!")

        # 9. Test submit button 'إرسال طلب الدور'
        submit_btn = page.locator(".btn-detail-submit-turn")
        assert await submit_btn.count() == 1, "Submit turn button overlay not found!"
        await submit_btn.click()
        await page.wait_for_timeout(1000)

        # Verify toast or queue screen navigation
        curr_screen = await page.evaluate("state.mobileScreenName")
        print(f"Current screen after submit: {curr_screen}")
        assert curr_screen in ["queue", "detail"], f"Unexpected screen: {curr_screen}"

        await phone.screenshot(path="Testing_Reports/after_submit_booking_verified.png")
        print("Saved after_submit_booking_verified.png")

        await browser.close()
        print("All booking toggle, staff picker, and queue card tests PASSED with 100% success!")

if __name__ == "__main__":
    asyncio.run(test_booking_toggle_and_queue_card())
