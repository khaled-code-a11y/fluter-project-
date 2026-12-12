import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_home_header():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        await page.goto('http://localhost:3000/')
        await page.wait_for_timeout(1000)
        
        # Navigate to home
        await page.evaluate("navMobile('home')")
        await page.wait_for_timeout(600)
        
        # Check that city button and notif button exist
        city_btn = page.locator('.btn-home-header-city')
        assert await city_btn.count() == 1, "Home city button not found!"
        notif_btn = page.locator('.btn-home-header-notif')
        assert await notif_btn.count() == 1, "Home notif button not found!"
        
        # Capture screenshot of new Home Screen
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/home_screen_unified_header.png')
        print("Captured home_screen_unified_header.png")
        
        # Test clicking 'الخرج'
        await city_btn.click()
        await page.wait_for_timeout(500)
        is_city_shown = await page.locator('#modalCityPicker').evaluate("el => el.classList.contains('show')")
        print(f"City modal opened from Home: {is_city_shown}")
        assert is_city_shown, "City modal did not open from Home!"
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/home_city_modal_open.png')
        
        # Close city modal
        await page.evaluate("closeModal('modalCityPicker')")
        await page.wait_for_timeout(400)
        
        # Test clicking notification bell
        await notif_btn.click()
        await page.wait_for_timeout(500)
        is_notif_shown = await page.locator('#modalNotifications').evaluate("el => el.classList.contains('show')")
        print(f"Notif modal opened from Home: {is_notif_shown}")
        assert is_notif_shown, "Notif modal did not open from Home!"
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/home_notif_modal_open.png')
        
        # Close notif modal
        await page.evaluate("closeModal('modalNotifications')")
        await page.wait_for_timeout(400)
        
        print("All Home screen tests passed successfully!")
        await browser.close()

if __name__ == '__main__':
    asyncio.run(test_home_header())
