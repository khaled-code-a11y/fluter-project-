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

        # Ensure splash screen is active at slide 0
        print("Opening splash screen at slide 0...")
        await page.evaluate("""() => {
            state.splashSlideIdx = 0;
            navMobile('splash');
        }""")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 1. Verify Full Artwork Image (cropped, no black corners)
        full_img = page.locator("img[src*='welcome_screen_full_figma.jpg']")
        assert await full_img.is_visible(), "Full welcome screen image should be visible"
        print("PASS: Full welcome artwork image is rendered!")

        # 2. Verify ONLY Skip Button is at top
        btn_skip = page.locator(".btn-welcome-skip")
        assert await btn_skip.is_visible(), "Skip button should be visible"
        assert await btn_skip.inner_text() == "تخطي", "Skip button text should be تخطي"
        print("PASS: Skip button (تخطي) is active at the top!")

        # 3. Verify Slide 0 Initial State
        await phone.screenshot(path="Testing_Reports/welcome_slide0_verified.png")
        print("Screenshot welcome_slide0_verified.png captured (Slide 0)")

        btn_next = page.locator(".btn-welcome-next")
        assert await btn_next.is_visible(), "Next button should be visible"

        # 4. Advance to Slide 1
        print("Clicking 'التالي' to move to Slide 1...")
        await btn_next.click()
        await page.wait_for_timeout(600)
        curr_slide = await page.evaluate("state.splashSlideIdx")
        assert curr_slide == 1, f"Expected slide 1, got {curr_slide}"
        print("PASS: Advanced to Slide 1!")
        await phone.screenshot(path="Testing_Reports/welcome_slide1_verified.png")
        print("Screenshot welcome_slide1_verified.png captured (Slide 1)")

        # 5. Advance to Slide 2
        print("Clicking 'التالي' to move to Slide 2...")
        await btn_next.click()
        await page.wait_for_timeout(600)
        curr_slide = await page.evaluate("state.splashSlideIdx")
        assert curr_slide == 2, f"Expected slide 2, got {curr_slide}"
        print("PASS: Advanced to Slide 2 (Final Slide with 'ابدأ')!")
        await phone.screenshot(path="Testing_Reports/welcome_slide2_verified.png")
        print("Screenshot welcome_slide2_verified.png captured (Slide 2)")

        # 6. Click 'ابدأ' on Slide 2 to enter app
        print("Clicking 'ابدأ' to enter app...")
        await btn_next.click()
        await page.wait_for_timeout(1000)
        curr_screen = await page.evaluate("state.mobileScreenName")
        assert curr_screen == "home", f"Expected home screen, got {curr_screen}"
        print("PASS: Successfully entered application home screen after final slide!")
        await phone.screenshot(path="Testing_Reports/welcome_after_start_home_verified.png")

        # 7. Test Skip button directly from splash
        print("Testing Skip button from splash...")
        await page.evaluate("""() => {
            state.splashSlideIdx = 0;
            navMobile('splash');
        }""")
        await page.wait_for_timeout(600)
        await btn_skip.click()
        await page.wait_for_timeout(600)
        curr_screen = await page.evaluate("state.mobileScreenName")
        assert curr_screen == "home", f"Expected home after skip, got {curr_screen}"
        print("PASS: Skip button directly navigates to home!")

        await browser.close()
        print("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(main())
