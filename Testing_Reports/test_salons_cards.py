import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_salons_cards():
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
        
        # Check cards exist
        cards = page.locator('.salon-card-figma')
        card_count = await cards.count()
        print(f"Figma salon cards count: {card_count}")
        assert card_count == 4, f"Expected 4 cards, found {card_count}"
        
        # Check booking buttons exist
        btns = page.locator('.btn-salon-booking-action')
        btn_count = await btns.count()
        print(f"Booking buttons count: {btn_count}")
        assert btn_count == 4, f"Expected 4 booking buttons, found {btn_count}"
        
        # Screenshot salons screen top & bottom
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salons_cards_updated.png')
        print("Captured salons_cards_updated.png")
        
        # Scroll down in mobileContent to see all 4 cards and more button
        await page.evaluate("document.getElementById('mobileContent').scrollTop = 220")
        await page.wait_for_timeout(400)
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salons_cards_scrolled.png')
        print("Captured salons_cards_scrolled.png")
        
        # Click the 'حجز' button on the first card (Taj Al-Aroos)
        first_btn = btns.first
        await first_btn.click()
        await page.wait_for_timeout(600)
        
        curr_screen = await page.evaluate("state.mobileScreenName")
        selected_salon = await page.evaluate("state.selectedSalonId")
        print(f"Current screen after clicking حجز: {curr_screen}, selected salon: {selected_salon}")
        assert curr_screen == 'detail', f"Expected detail, got {curr_screen}"
        assert selected_salon == 'taj_al_aroos', f"Expected taj_al_aroos, got {selected_salon}"
        
        await page.locator('#phoneContainer').screenshot(path='Testing_Reports/salon_detail_after_booking_click.png')
        print("Successfully navigated to salon detail!")
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(test_salons_cards())
