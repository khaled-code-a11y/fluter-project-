import asyncio
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 950})

        print("Navigating to http://localhost:3000/ ...")
        await page.goto("http://localhost:3000/")
        await page.wait_for_timeout(1000)

        # 1. Navigate to salon detail
        await page.evaluate("selectSalonToBook('taj_al_aroos')")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 2. Switch to 'حجز مسبق'
        btn_adv = page.locator(".booking-type-toggle-container button:has-text('حجز مسبق')")
        await btn_adv.click()
        await page.wait_for_timeout(600)

        # Screenshot initial state
        await phone.screenshot(path="Testing_Reports/advance_adjusted_initial.png")
        print("Screenshot advance_adjusted_initial.png captured")

        # 1. Check Date Header coordinates
        date_header = await page.locator(".advance-booking-figma-card span:has-text('اختر التاريخ')").bounding_box()
        sub_date = await page.locator(".advance-booking-figma-card span:has-text('(حتى 14 يوماً قادمة)')").bounding_box()
        print(f"Date header: x={date_header['x']}, sub_date: x={sub_date['x']}")
        assert date_header['x'] > sub_date['x'], "Error: 'اختر التاريخ' should be on the right of '(حتى 14 يوماً قادمة)'"
        print("PASS: 'اختر التاريخ' is on the right side!")

        # 2. Check Time Slots Header coordinates
        time_header = await page.locator(".advance-booking-figma-card span:has-text('اختر الوقت المتاح')").bounding_box()
        legend_box = await page.locator(".advance-booking-figma-card div:has(> span:has-text('محجوز'))").bounding_box()
        print(f"Time header: x={time_header['x']}, legend_box: x={legend_box['x']}")
        assert time_header['x'] > legend_box['x'], "Error: 'اختر الوقت المتاح' should be on the right of 'متاح • محجوز'"
        print("PASS: 'اختر الوقت المتاح' is on the right side and 'متاح • محجوز' is on the left side!")

        # 3. Check Staff Selector elements order
        staff_label = await page.locator(".advance-staff-row span:has-text('اختر الموظفة (اختياري)')").bounding_box()
        fee_badge = await page.locator(".advance-staff-row span:has-text('ريال')").bounding_box()
        print(f"Staff label: x={staff_label['x']}, Fee badge: x={fee_badge['x']}")
        assert staff_label['x'] > fee_badge['x'], "Error: Staff label should be on the right of fee badge"
        print("PASS: Staff row label is on the right and fee badge is on the left!")

        # 4. Test opening Staff Picker modal
        print("Clicking staff selector row...")
        await page.click(".advance-staff-row")
        await page.wait_for_timeout(600)
        modal = page.locator("#modalStaffPicker")
        assert await modal.is_visible(), "Modal staff picker should be visible"
        await phone.screenshot(path="Testing_Reports/advance_adjusted_staff_modal.png")
        print("Screenshot advance_adjusted_staff_modal.png captured")

        # Select Nadia
        print("Selecting Nadia...")
        await page.locator("#staffOptionsContainer > div:has-text('نادية')").click()
        await page.wait_for_timeout(600)
        await phone.screenshot(path="Testing_Reports/advance_adjusted_staff_nadia.png")
        print("Screenshot advance_adjusted_staff_nadia.png captured")

        # Check updated staff name
        staff_pill_text = await page.locator(".advance-staff-row").inner_text()
        print(f"Staff row text after selection: {staff_pill_text}")
        assert "نادية" in staff_pill_text, "Nadia should be selected"
        print("PASS: Staff selection works and updates UI dynamically!")

        # 5. Check submit button (Image 1)
        submit_btn = page.locator(".btn-advance-submit-booking")
        assert await submit_btn.is_visible(), "Submit button should be visible"
        submit_img = submit_btn.locator("img")
        assert await submit_img.is_visible(), "Submit button image should be visible"
        print("PASS: Submit button is rendered with Image 1 asset!")

        # 6. Click submit booking
        print("Submitting advance booking...")
        await submit_btn.click()
        await page.wait_for_timeout(1500)
        await phone.screenshot(path="Testing_Reports/advance_adjusted_submitted.png")
        print("Screenshot advance_adjusted_submitted.png captured")

        # Verify toast or navigation to bookings
        current_screen = await page.evaluate("() => state.screen")
        print(f"Current screen after submit: {current_screen}")
        assert current_screen == "bookings", "Screen should transition to bookings"
        print("PASS: Advance booking submitted successfully!")

        await browser.close()
        print("ALL TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(main())
