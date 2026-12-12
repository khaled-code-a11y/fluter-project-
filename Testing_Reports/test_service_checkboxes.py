import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_service_cards_checkboxes():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 950})
        await page.goto("http://localhost:3000/")
        await page.wait_for_timeout(1000)

        # 1. Navigate to salon detail
        await page.evaluate("selectSalonToBook('taj_al_aroos')")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 2. Verify all 5 service cards are rendered
        cards = page.locator(".service-figma-card")
        count = await cards.count()
        assert count == 5, f"Expected 5 service cards, found {count}"
        print("Found all 5 service cards!")

        # 3. Verify initial image sources
        img1 = await cards.nth(0).locator("img").get_attribute("src")
        img2 = await cards.nth(1).locator("img").get_attribute("src")
        img3 = await cards.nth(2).locator("img").get_attribute("src")
        img4 = await cards.nth(3).locator("img").get_attribute("src")
        img5 = await cards.nth(4).locator("img").get_attribute("src")

        assert "service_haircut_checked.png" in img1, f"Expected haircut checked, got {img1}"
        assert "service_dye_unchecked.png" in img2, f"Expected dye unchecked, got {img2}"
        assert "service_manicure_checked.png" in img3, f"Expected manicure checked, got {img3}"
        assert "service_pedicure_unchecked.png" in img4, f"Expected pedicure unchecked, got {img4}"
        assert "service_spa_unchecked.png" in img5, f"Expected spa unchecked, got {img5}"
        print("Initial card image states verified matching Figma:")
        print("  1. Haircut: checked")
        print("  2. Dye: unchecked")
        print("  3. Manicure: checked")
        print("  4. Pedicure: unchecked")
        print("  5. Spa: unchecked")

        # Save initial screenshot
        await phone.screenshot(path="Testing_Reports/service_cards_initial_verified.png")
        print("Saved service_cards_initial_verified.png")

        # 4. Toggle dye (srv_2) checkbox -> should become checked
        btn_dye = cards.nth(1).locator(".btn-service-checkbox")
        await btn_dye.click()
        await page.wait_for_timeout(400)

        # Refresh cards locator after re-render
        cards = page.locator(".service-figma-card")
        img2_after = await cards.nth(1).locator("img").get_attribute("src")
        assert "service_dye_checked.png" in img2_after, f"Expected dye checked after click, got {img2_after}"
        print("Dye checkbox toggle verified: successfully changed to CHECKED!")

        # 5. Toggle pedicure (srv_4) checkbox -> should become checked
        btn_pedi = cards.nth(3).locator(".btn-service-checkbox")
        await btn_pedi.click()
        await page.wait_for_timeout(400)

        cards = page.locator(".service-figma-card")
        img4_after = await cards.nth(3).locator("img").get_attribute("src")
        assert "service_pedicure_checked.png" in img4_after, f"Expected pedicure checked after click, got {img4_after}"
        print("Pedicure checkbox toggle verified: successfully changed to CHECKED!")

        # 6. Toggle spa (srv_5) checkbox -> should become checked
        btn_spa = cards.nth(4).locator(".btn-service-checkbox")
        await btn_spa.click()
        await page.wait_for_timeout(400)

        cards = page.locator(".service-figma-card")
        img5_after = await cards.nth(4).locator("img").get_attribute("src")
        assert "service_spa_checked.png" in img5_after, f"Expected spa checked after click, got {img5_after}"
        print("Spa checkbox toggle verified: successfully changed to CHECKED!")

        # 7. Toggle haircut (srv_1) checkbox -> should become unchecked
        btn_hair = cards.nth(0).locator(".btn-service-checkbox")
        await btn_hair.click()
        await page.wait_for_timeout(400)

        cards = page.locator(".service-figma-card")
        img1_after = await cards.nth(0).locator("img").get_attribute("src")
        assert "service_haircut_unchecked.png" in img1_after, f"Expected haircut unchecked after click, got {img1_after}"
        print("Haircut checkbox toggle verified: successfully changed to UNCHECKED!")

        # 8. Toggle manicure (srv_3) checkbox -> should become unchecked
        btn_mani = cards.nth(2).locator(".btn-service-checkbox")
        await btn_mani.click()
        await page.wait_for_timeout(400)

        cards = page.locator(".service-figma-card")
        img3_after = await cards.nth(2).locator("img").get_attribute("src")
        assert "service_manicure_unchecked.png" in img3_after, f"Expected manicure unchecked after click, got {img3_after}"
        print("Manicure checkbox toggle verified: successfully changed to UNCHECKED!")

        # Save toggled screenshot
        await phone.screenshot(path="Testing_Reports/service_cards_toggled_verified.png")
        print("Saved service_cards_toggled_verified.png")

        # 9. Toggle haircut back to checked
        await cards.nth(0).locator(".btn-service-checkbox").click()
        await page.wait_for_timeout(400)
        cards = page.locator(".service-figma-card")
        img1_restored = await cards.nth(0).locator("img").get_attribute("src")
        assert "service_haircut_checked.png" in img1_restored
        print("Haircut restored back to checked successfully!")

        await browser.close()
        print("All 5 service cards & checkbox toggle tests PASSED with 100% success!")

if __name__ == "__main__":
    asyncio.run(test_service_cards_checkboxes())
