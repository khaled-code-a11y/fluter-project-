import asyncio
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_button():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        await page.goto('http://localhost:3000/')
        await page.wait_for_timeout(1000)
        await page.evaluate("navMobile('home')")
        await page.wait_for_timeout(500)
        
        btn = page.locator('.home-enter-btn')
        btn_count = await btn.count()
        print(f"Button exists: {btn_count}")
        assert btn_count == 1, "Button not found!"
        
        # Click the button
        await btn.click()
        await page.wait_for_timeout(600)
        
        curr_screen = await page.evaluate("state.mobileScreenName")
        print(f"Current screen after clicking button: {curr_screen}")
        assert curr_screen == 'salons', f"Expected salons but got {curr_screen}"
        
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salons_after_enter_click.png')
        print("Successfully transitioned to salons screen!")
        await browser.close()

if __name__ == '__main__':
    asyncio.run(test_button())
