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

        # Ensure splash screen is active
        print("Navigating to welcome/splash screen...")
        await page.evaluate("""() => {
            navMobile('splash');
        }""")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 1. Verify Image 2 Logo
        logo_img = page.locator("img[src*='welcome_logo_figma.png']")
        assert await logo_img.is_visible(), "Image 2 (welcome_logo_figma.png) should be visible"
        print("PASS: Image 2 (Sayh 3D Logo from Figma) is rendered!")

        # 2. Verify Image 4 Bottom Card
        bottom_img = page.locator("img[src*='welcome_bottom_card_figma.jpg']")
        assert await bottom_img.is_visible(), "Image 4 (welcome_bottom_card_figma.jpg) should be visible"
        print("PASS: Image 4 (Welcome Bottom Card from Figma) is rendered!")

        # 3. Verify Button
        btn_next = page.locator(".btn-welcome-next")
        assert await btn_next.is_visible(), "Button should be visible"
        print("PASS: Action button overlay is active and ready!")

        # Capture welcome screen screenshot
        await phone.screenshot(path="Testing_Reports/welcome_screen_figma_verified.png")
        print("Screenshot welcome_screen_figma_verified.png captured")

        # 4. Click the button to advance into the app
        print("Clicking the action button (التالي / ابدأ)...")
        await btn_next.click()
        await page.wait_for_timeout(1000)

        # Verify transition to home
        curr_screen = await page.evaluate("state.mobileScreenName")
        print(f"Current screen after button click: {curr_screen}")
        assert curr_screen == "home", f"Expected home screen, got {curr_screen}"
        print("PASS: Action button works and navigated to home screen successfully!")

        # Capture home screen after navigation
        await phone.screenshot(path="Testing_Reports/welcome_screen_after_click_home.png")
        print("Screenshot welcome_screen_after_click_home.png captured")

        await browser.close()
        print("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(main())
