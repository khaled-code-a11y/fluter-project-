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

        # Navigate to Taj Al-Aroos advance booking
        print("Selecting Taj Al-Aroos and advance booking mode...")
        await page.evaluate("selectSalonToBook('taj_al_aroos')")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")
        btn_adv = page.locator(".booking-type-toggle-container button:has-text('حجز مسبق')")
        await btn_adv.click()
        await page.wait_for_timeout(600)

        # 1. Verify Image 2 is rendered
        staff_row = page.locator(".advance-staff-row")
        assert await staff_row.is_visible(), "Staff row should be visible"
        staff_img = staff_row.locator("img[src*='advance_staff_row_figma_clean.png']")
        assert await staff_img.is_visible(), "Image 2 (advance_staff_row_figma_clean.png) should be visible"
        print("PASS: Image 2 is rendered cleanly as the staff row!")

        # Screenshot Image 2 state (default Sarah)
        await phone.screenshot(path="Testing_Reports/staff_figma_image2_default.png")
        print("Screenshot staff_figma_image2_default.png captured")

        # 2. Click to open modal
        print("Clicking staff picker button...")
        btn_picker = page.locator(".btn-advance-staff-picker")
        await btn_picker.click()
        await page.wait_for_timeout(600)

        modal = page.locator("#modalStaffPicker")
        assert await modal.is_visible(), "Staff picker modal should be visible"
        print("PASS: Staff picker modal opened successfully!")

        await phone.screenshot(path="Testing_Reports/staff_figma_image2_modal.png")
        print("Screenshot staff_figma_image2_modal.png captured")

        # 3. Select Reem (+30 ريال)
        print("Selecting Reem...")
        await page.locator("#staffOptionsContainer > div:has-text('ريم')").click()
        await page.wait_for_timeout(600)

        # Check that Reem and +30 are shown
        assert "ريم" in await staff_row.inner_text(), "Reem should be displayed"
        print("PASS: Reem selected and rendered on advance booking card!")
        await phone.screenshot(path="Testing_Reports/staff_figma_image2_reem.png")
        print("Screenshot staff_figma_image2_reem.png captured")

        # 4. Switch back to Sarah (default Image 2)
        print("Clicking to switch back to Sarah...")
        await btn_picker.click()
        await page.wait_for_timeout(600)
        await page.locator("#staffOptionsContainer > div:has-text('سارة')").click()
        await page.wait_for_timeout(600)

        assert await staff_img.is_visible(), "Figma Image 2 should be active for Sarah"
        print("PASS: Switched back to Sarah and Image 2 active!")
        await phone.screenshot(path="Testing_Reports/staff_figma_image2_sarah_returned.png")

        await browser.close()
        print("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(main())
