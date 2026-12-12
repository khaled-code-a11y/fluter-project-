import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_salon_detail_screen():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 900})
        await page.goto("http://localhost:3000/")
        await page.wait_for_timeout(1000)

        # 1. Navigate to salon detail
        await page.evaluate("selectSalonToBook('taj_al_aroos')")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 2. Verify Header and its buttons
        hdr_img = page.locator(".detail-header-container img")
        assert await hdr_img.count() == 1, "Detail header image not found!"
        hdr_src = await hdr_img.get_attribute("src")
        assert "detail_header_figma.png" in hdr_src, f"Unexpected header src: {hdr_src}"
        print("Header image verified:", hdr_src)

        back_btn = page.locator(".btn-detail-back")
        assert await back_btn.count() == 1, "Back button not found!"
        city_btn = page.locator(".btn-detail-city")
        assert await city_btn.count() == 1, "Al-Kharj button not found!"
        notif_btn = page.locator(".btn-detail-notif")
        assert await notif_btn.count() == 1, "Notification bell button not found!"
        print("Header buttons (Back, City, Notif) verified!")

        # 3. Verify Salon Card and its buttons
        card_img = page.locator(".detail-card-container img")
        assert await card_img.count() == 1, "Detail salon card image not found!"
        card_src = await card_img.get_attribute("src")
        assert "detail_salon_card_figma.jpg" in card_src, f"Unexpected card src: {card_src}"
        print("Salon card image verified:", card_src)

        call_btn = page.locator(".btn-detail-call")
        assert await call_btn.count() == 1, "Call button not found on card!"
        loc_btn = page.locator(".btn-detail-location")
        assert await loc_btn.count() == 1, "Location button not found on card!"
        fav_btn = page.locator(".btn-detail-fav")
        assert await fav_btn.count() == 1, "Heart button not found on card!"
        print("Card buttons (Call, Location, Heart) verified!")

        # 4. Verify Tabs Bar and its buttons
        tabs_img = page.locator(".detail-tabs-container img")
        assert await tabs_img.count() == 1, "Detail tabs image not found!"
        tabs_src = await tabs_img.get_attribute("src")
        assert "detail_tabs_figma.png" in tabs_src, f"Unexpected tabs src: {tabs_src}"
        print("Tabs image verified:", tabs_src)

        tab_srv = page.locator(".btn-tab-services")
        assert await tab_srv.count() == 1, "Services tab button not found!"
        tab_gal = page.locator(".btn-tab-gallery")
        assert await tab_gal.count() == 1, "Gallery tab button not found!"
        tab_inf = page.locator(".btn-tab-info")
        assert await tab_inf.count() == 1, "Info tab button not found!"
        print("Tab buttons (Services, Gallery, Info) verified!")

        # Capture main detail screen screenshot
        await phone.screenshot(path="Testing_Reports/detail_screen_figma_verified.png")
        print("Saved detail_screen_figma_verified.png")

        # 5. Test Al-Kharj button opens city modal
        await city_btn.click()
        await page.wait_for_timeout(500)
        city_modal = page.locator("#modalCityPicker")
        assert await city_modal.evaluate("el => el.classList.contains('show')"), "City modal did not open!"
        await phone.screenshot(path="Testing_Reports/detail_city_modal_verified.png")
        print("Saved detail_city_modal_verified.png")
        await page.evaluate("closeModal('modalCityPicker')")
        await page.wait_for_timeout(400)

        # 6. Test Notification button opens notif modal
        await notif_btn.click()
        await page.wait_for_timeout(500)
        notif_modal = page.locator("#modalNotifications")
        assert await notif_modal.evaluate("el => el.classList.contains('show')"), "Notifications modal did not open!"
        await phone.screenshot(path="Testing_Reports/detail_notif_modal_verified.png")
        print("Saved detail_notif_modal_verified.png")
        await page.evaluate("closeModal('modalNotifications')")
        await page.wait_for_timeout(400)

        # 7. Test Call and Location buttons show toast
        await call_btn.click()
        await page.wait_for_timeout(300)
        toast = page.locator("#inAppToast")
        assert await toast.evaluate("el => el.classList.contains('show')"), "Toast not shown on call click!"
        print("Call button toast verified!")

        await loc_btn.click()
        await page.wait_for_timeout(300)
        assert await toast.evaluate("el => el.classList.contains('show')"), "Toast not shown on location click!"
        print("Location button toast verified!")

        # 8. Test Heart button toggles favorite
        await fav_btn.click()
        await page.wait_for_timeout(500)
        await phone.screenshot(path="Testing_Reports/detail_heart_fav_toggled.png")
        print("Saved detail_heart_fav_toggled.png")

        # 9. Test Gallery Tab click
        await tab_gal.click()
        await page.wait_for_timeout(500)
        gal_content = page.locator("text=معرض أعمال")
        assert await gal_content.count() >= 1, "Gallery content not shown!"
        await phone.screenshot(path="Testing_Reports/detail_gallery_tab_verified.png")
        print("Saved detail_gallery_tab_verified.png")

        # 10. Test Info Tab click
        await tab_inf.click()
        await page.wait_for_timeout(500)
        info_content = page.locator("text=نبذة ومعلومات")
        assert await info_content.count() >= 1, "Info content not shown!"
        await phone.screenshot(path="Testing_Reports/detail_info_tab_verified.png")
        print("Saved detail_info_tab_verified.png")

        # 11. Test Services Tab click to switch back
        await tab_srv.click()
        await page.wait_for_timeout(500)
        srv_content = page.locator("text=إجمالي السعر")
        assert await srv_content.count() >= 1, "Services content not shown!"
        print("Services tab switched back successfully!")

        # 12. Test Back arrow button navigates back to salons
        await back_btn.click()
        await page.wait_for_timeout(600)
        screen_name = await page.evaluate("state.mobileScreenName")
        assert screen_name == "salons", f"Expected salons screen after back, got: {screen_name}"
        print("Back arrow button verified: successfully navigated back to salons!")

        await browser.close()
        print("All salon detail screen tests PASSED with 100% success!")

if __name__ == "__main__":
    asyncio.run(test_salon_detail_screen())
