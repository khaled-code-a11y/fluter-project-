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

        # Select Taj Al-Aroos and advance booking
        print("Selecting Taj Al-Aroos and advance booking mode...")
        await page.evaluate("""() => {
            selectSalonToBook('taj_al_aroos');
        }""")
        await page.wait_for_timeout(800)

        # Switch to advance booking mode and select service
        await page.evaluate("""() => {
            setBookingMode('advance');
            if (state.services && state.services.length > 0) {
                state.services[0].checked = true;
            }
            renderMobile();
        }""")
        await page.wait_for_timeout(600)

        phone = page.locator("#phoneContainer")

        # Verify button with Image 2
        submit_btn = page.locator(".btn-advance-submit-booking")
        assert await submit_btn.is_visible(), "Submit button should be visible"
        submit_img = submit_btn.locator("img[src*='figma_submit_button_new_cropped.png']")
        assert await submit_img.is_visible(), "New Image 2 submit button should be visible"
        print("PASS: New Image 2 submit button is rendered cleanly!")

        # Screenshot Advance booking view with new button
        await phone.screenshot(path="Testing_Reports/submit_button_image2_rendered.png")
        print("Screenshot submit_button_image2_rendered.png captured")

        # Click submit button
        print("Clicking submit button...")
        await submit_btn.click()
        await page.wait_for_timeout(1500)

        # Check bookings list
        current_screen = await page.evaluate("state.mobileScreenName")
        print(f"Current screen after submit: {current_screen}")
        assert current_screen in ["bookings", "detail"], f"Unexpected screen: {current_screen}"
        print("PASS: Advance booking submitted via new button!")

        await phone.screenshot(path="Testing_Reports/submit_button_image2_after_booking.png")
        print("Screenshot submit_button_image2_after_booking.png captured")

        await browser.close()
        print("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(main())
