import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_salons_buttons():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        await page.goto('http://localhost:3000/')
        await page.wait_for_timeout(1000)
        
        # Navigate to salons
        await page.evaluate("navMobile('salons')")
        await page.wait_for_timeout(600)
        
        # Screenshot of salons screen with new unified header banner
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salons_screen_updated.png')
        print("Captured salons_screen_updated.png")
        
        # 1. Test 'الخرج' Button
        city_btn = page.locator('.btn-salons-header-city')
        assert await city_btn.count() == 1, "City button not found!"
        await city_btn.click()
        await page.wait_for_timeout(500)
        
        city_modal = page.locator('#modalCityPicker')
        is_city_shown = await city_modal.evaluate("el => el.classList.contains('show')")
        print(f"City modal shown after clicking الخرج: {is_city_shown}")
        assert is_city_shown, "City modal did not open!"
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salons_city_modal_open.png')
        
        # Close modal
        await page.evaluate("closeModal('modalCityPicker')")
        await page.wait_for_timeout(400)
        
        # 2. Test Notifications Bell Button
        notif_btn = page.locator('.btn-salons-header-notif')
        assert await notif_btn.count() == 1, "Notification button not found!"
        await notif_btn.click()
        await page.wait_for_timeout(500)
        
        notif_modal = page.locator('#modalNotifications')
        is_notif_shown = await notif_modal.evaluate("el => el.classList.contains('show')")
        print(f"Notifications modal shown after clicking bell: {is_notif_shown}")
        assert is_notif_shown, "Notifications modal did not open!"
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salons_notif_modal_open.png')
        
        # Close modal
        await page.evaluate("closeModal('modalNotifications')")
        await page.wait_for_timeout(400)
        
        print("All tests passed successfully!")
        await browser.close()

if __name__ == '__main__':
    asyncio.run(test_salons_buttons())
