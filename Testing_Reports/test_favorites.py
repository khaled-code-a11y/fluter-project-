import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_favorites():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        await page.goto('http://localhost:3000/')
        await page.wait_for_timeout(1000)
        
        # Reset server to initial state
        await page.evaluate("fetch('/api/reset', {method: 'POST'})")
        await page.wait_for_timeout(400)
        
        # Navigate to favorites
        await page.evaluate("navMobile('favorites')")
        await page.wait_for_timeout(600)
        
        # Verify header buttons exist on favorites
        city_btn = page.locator('.btn-salons-header-city')
        assert await city_btn.count() == 1, "City button not found on favorites header!"
        notif_btn = page.locator('.btn-salons-header-notif')
        assert await notif_btn.count() == 1, "Notification button not found on favorites header!"
        
        # Verify cards and buttons
        cards = page.locator('.salon-card-figma')
        card_count = await cards.count()
        print(f"Figma cards count on favorites initially: {card_count}")
        assert card_count == 2, f"Expected 2 cards initially (taj_al_aroos, mirat_sharq), found {card_count}"
        
        booking_btns = page.locator('.btn-salon-booking-action')
        heart_btns = page.locator('.btn-fav-toggle-heart')
        assert await booking_btns.count() == 2, "Expected 2 booking buttons"
        assert await heart_btns.count() == 2, "Expected 2 heart buttons"
        
        # Capture screenshot of favorites screen
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/favorites_screen_updated.png')
        print("Captured favorites_screen_updated.png")
        
        # Test adding 'jamilati' to favorites to test user scenario
        print("Adding 'jamilati' to favorites...")
        await page.evaluate("toggleSalonFavorite('jamilati')")
        await page.wait_for_timeout(600)
        
        card_count_after = await page.locator('.salon-card-figma').count()
        print(f"Cards count after adding jamilati: {card_count_after}")
        assert card_count_after == 3, f"Expected 3 cards, got {card_count_after}"
        
        # Capture screenshot showing jamilati added with its Figma card and heart button
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/favorites_with_jamilati.png')
        print("Captured favorites_with_jamilati.png")
        
        # Test booking button navigation
        await page.locator('.btn-salon-booking-action').first.click()
        await page.wait_for_timeout(600)
        curr = await page.evaluate("state.mobileScreenName")
        print(f"Current screen after clicking حجز on favorite card: {curr}")
        assert curr == 'detail', f"Expected detail, got {curr}"
        
        # Clean up by resetting state
        await page.evaluate("fetch('/api/reset', {method: 'POST'})")
        await page.wait_for_timeout(300)
        
        print("All favorites tests passed successfully!")
        await browser.close()

if __name__ == '__main__':
    asyncio.run(test_favorites())
