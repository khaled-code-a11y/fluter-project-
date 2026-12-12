import asyncio
import os
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_gifts_screen():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 900})
        await page.goto("http://localhost:3000/")
        await page.wait_for_timeout(1500)

        # 1. Navigate to Gifts screen directly or via navMobile
        await page.evaluate("navMobile('gifts')")
        await page.wait_for_timeout(1000)

        # Verify hero image is present
        hero_img = page.locator(".gifts-hero-container img")
        assert await hero_img.count() == 1, "Gifts hero image not found!"
        src = await hero_img.get_attribute("src")
        assert "gifts_header_hero_figma.jpg" in src, f"Unexpected image src: {src}"
        print("Hero image loaded successfully:", src)

        # Verify Al-Kharj button exists
        city_btn = page.locator(".btn-gifts-header-city")
        assert await city_btn.count() == 1, "Al-Kharj button not found on gifts header!"
        print("Al-Kharj button verified!")

        # Verify Notification bell button exists
        notif_btn = page.locator(".btn-gifts-header-notif")
        assert await notif_btn.count() == 1, "Notification bell button not found on gifts header!"
        print("Notification bell button verified!")

        # Verify default header and notch are hidden
        header = page.locator("#mobileHeader")
        notch = page.locator(".phone-notch")
        assert await header.evaluate("el => window.getComputedStyle(el).display") == "none", "mobileHeader should be hidden!"
        assert await notch.evaluate("el => window.getComputedStyle(el).display") == "none", "phone-notch should be hidden!"
        print("Header and notch properly hidden for full-bleed hero banner!")

        # Capture initial Gifts screen
        phone = page.locator("#phoneContainer")
        await phone.screenshot(path="Testing_Reports/gifts_screen_verified.png")
        print("Saved gifts_screen_verified.png")

        # Test Al-Kharj button click opens city modal
        await city_btn.click()
        await page.wait_for_timeout(500)
        city_modal = page.locator("#modalCityPicker")
        assert await city_modal.evaluate("el => el.classList.contains('show')"), "City modal did not open on Al-Kharj click!"
        await phone.screenshot(path="Testing_Reports/gifts_city_modal_open.png")
        print("Saved gifts_city_modal_open.png")

        # Close city modal
        await page.evaluate("closeModal('modalCityPicker')")
        await page.wait_for_timeout(500)

        # Test Notifications bell click opens notifications modal
        await notif_btn.click()
        await page.wait_for_timeout(500)
        notif_modal = page.locator("#modalNotifications")
        assert await notif_modal.evaluate("el => el.classList.contains('show')"), "Notifications modal did not open on Bell click!"
        await phone.screenshot(path="Testing_Reports/gifts_notif_modal_open.png")
        print("Saved gifts_notif_modal_open.png")

        # Close notifications modal
        await page.evaluate("closeModal('modalNotifications')")
        await page.wait_for_timeout(500)

        # Test clicking "فاجئ من تحب" button advances to step 1
        action_img = page.locator(".gifts-action-container img")
        assert await action_img.count() == 1, "Gifts footer action image not found!"
        action_src = await action_img.get_attribute("src")
        assert "gifts_footer_action_figma.jpg" in action_src, f"Unexpected footer src: {action_src}"
        print("Gifts footer action image verified:", action_src)

        cta_btn = page.locator(".btn-gifts-cta-figma")
        assert await cta_btn.count() == 1, "فاجئ من تحب button not found!"
        print("فاجئ من تحب button verified!")

        await phone.screenshot(path="Testing_Reports/gifts_screen_verified.png")
        await phone.screenshot(path="Testing_Reports/gifts_landing_updated.png")
        print("Saved gifts_landing_updated.png")

        await cta_btn.click()
        await page.wait_for_timeout(600)
        step1_check = page.locator("text=اختر المشغل 🎁")
        assert await step1_check.count() == 1, "Did not advance to step 1!"
        await phone.screenshot(path="Testing_Reports/gifts_step1_open.png")
        print("Saved gifts_step1_open.png")

        # Test going back to step 0
        back_step_btn = page.locator("#mobileContent button:has(.fa-chevron-right)")
        await back_step_btn.click()
        await page.wait_for_timeout(600)
        assert await page.locator(".gifts-hero-container img").count() == 1, "Did not return to hero banner at step 0!"
        print("Successfully returned to step 0!")

        await browser.close()
        print("All gifts screen tests passed with 100% success!")

if __name__ == "__main__":
    asyncio.run(test_gifts_screen())
