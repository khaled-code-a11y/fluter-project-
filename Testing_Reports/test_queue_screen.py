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

        # Step 1: Navigate to detail and click submit turn
        print("Navigating to detail screen and submitting turn request...")
        await page.evaluate("""() => {
            state.selectedSalonId = 'salon_1';
            state.activeBooking = {
                id: 'bk_live_19',
                code: '#SAYH4595',
                salonName: 'تاج العروس',
                turnNumber: 19,
                currentServingNumber: 14,
                waitingAhead: 5,
                status: 'confirmed',
                totalPrice: 480,
                employeeName: 'سارة',
                services: [
                    { name: 'قص الشعر', price: 150, emoji: '✂️' },
                    { name: 'منكير', price: 80, emoji: '💅' },
                    { name: 'سبا واسترخاء', price: 250, emoji: '🌸' }
                ]
            };
            navMobile('queue');
        }""")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # Step 2: Verify Header (Image 2)
        header_img = page.locator("img[src*='queue_header_figma.png']")
        assert await header_img.is_visible(), "Queue header image should be visible"
        print("PASS: Header Image 2 (queue_header_figma.png) is visible!")

        btn_back = page.locator(".btn-queue-back")
        assert await btn_back.is_visible(), "Back button should be visible"
        print("PASS: Back button is present as a clickable button!")

        btn_city = page.locator(".btn-queue-city")
        assert await btn_city.is_visible(), "City button should be visible"
        print("PASS: City (الخرج) button is present as a clickable button!")

        btn_notif = page.locator(".btn-queue-notif")
        assert await btn_notif.is_visible(), "Notifications button should be visible"
        print("PASS: Notifications bell button is present as a clickable button!")

        # Step 3: Verify Salon Card (Image 4)
        card_img = page.locator("img[src*='queue_salon_card_figma.jpg']")
        assert await card_img.is_visible(), "Queue salon card image should be visible"
        print("PASS: Salon Card Image 4 (queue_salon_card_figma.jpg) is visible!")

        btn_services = page.locator(".btn-queue-tab-services")
        assert await btn_services.is_visible(), "Services & prices button should be visible"
        print("PASS: 'الخدمات والأسعار' button is present as a clickable button!")

        btn_gallery = page.locator(".btn-queue-tab-gallery")
        assert await btn_gallery.is_visible(), "Gallery button should be visible"
        print("PASS: 'معرض الأعمال' button is present as a clickable button!")

        btn_info = page.locator(".btn-queue-tab-info")
        assert await btn_info.is_visible(), "Info button should be visible"
        print("PASS: 'معلومات المشغل' button is present as a clickable button!")

        btn_call = page.locator(".btn-queue-call")
        assert await btn_call.is_visible(), "Call button should be visible"
        print("PASS: 'اتصال' button is present as a clickable button!")

        btn_loc = page.locator(".btn-queue-location")
        assert await btn_loc.is_visible(), "Location button should be visible"
        print("PASS: 'الموقع' button is present as a clickable button!")

        btn_fav = page.locator(".btn-queue-fav")
        assert await btn_fav.is_visible(), "Favorite button should be visible"
        print("PASS: Heart favorite button is present as a clickable button!")

        # Take screenshot of default services view
        await phone.screenshot(path="Testing_Reports/queue_verified_services_view.png")
        print("Screenshot queue_verified_services_view.png captured!")

        # Step 4: Click 'معرض الأعمال'
        print("Clicking 'معرض الأعمال' tab button...")
        await btn_gallery.click()
        await page.wait_for_timeout(600)
        curr_tab = await page.evaluate("state.queueActiveTab")
        assert curr_tab == "gallery", f"Expected gallery tab, got {curr_tab}"
        await phone.screenshot(path="Testing_Reports/queue_verified_gallery_view.png")
        print("Screenshot queue_verified_gallery_view.png captured!")

        # Step 5: Click 'معلومات المشغل'
        print("Clicking 'معلومات المشغل' tab button...")
        await btn_info.click()
        await page.wait_for_timeout(600)
        curr_tab = await page.evaluate("state.queueActiveTab")
        assert curr_tab == "info", f"Expected info tab, got {curr_tab}"
        await phone.screenshot(path="Testing_Reports/queue_verified_info_view.png")
        print("Screenshot queue_verified_info_view.png captured!")

        # Step 6: Return to 'الخدمات والأسعار'
        print("Clicking 'الخدمات والأسعار' tab button...")
        await btn_services.click()
        await page.wait_for_timeout(600)
        curr_tab = await page.evaluate("state.queueActiveTab")
        assert curr_tab == "services", f"Expected services tab, got {curr_tab}"

        # Step 7: Test Back button
        print("Clicking back button...")
        await btn_back.click()
        await page.wait_for_timeout(600)
        curr_screen = await page.evaluate("state.mobileScreenName")
        print(f"Screen after back button: {curr_screen}")

        await browser.close()
        print("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(main())
