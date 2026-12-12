import asyncio
from playwright.async_api import async_playwright
import os

async def run():
    artifact_dir = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124"
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='msedge', headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 960})
        print("Navigating to http://localhost:3000/ ...")
        await page.goto('http://localhost:3000/')
        await page.wait_for_timeout(1000)

        # Set gifts step 1
        await page.evaluate("""() => {
            state.welcomeStep = 4;
            state.mobileScreenName = 'gifts';
            state.giftStep = 1;
            state.giftForm.selectedServiceIds = ['srv_1'];
            state.giftForm.date = 'الأحد 22 نوفمبر';
            state.giftForm.time = '4:00 م';
            renderMobile();
        }""")
        await page.wait_for_timeout(500)

        phone = await page.query_selector('#phoneContainer') or page
        shot1 = os.path.join(artifact_dir, "shot_gifts_step1_exact.png")
        await phone.screenshot(path=shot1)
        print("Screenshot 1 saved:", shot1)

        # 1. Test clicking 'منكير' service pill
        pills = await page.query_selector_all(".gift-service-pill")
        print(f"Found {len(pills)} service pills")
        if len(pills) >= 2:
            await pills[1].click()
            print("Clicked 2nd service (منكير)")
            await page.wait_for_timeout(400)

        # 2. Test clicking date button
        date_btn = await page.query_selector("button.btn-gift-picker-row:has-text('نوفمبر')")
        if date_btn:
            await date_btn.click()
            print("Clicked date button")
            await page.wait_for_timeout(400)

        # 3. Test clicking time button
        time_btn = await page.query_selector("button.btn-gift-picker-row:has-text('م')")
        if time_btn:
            await time_btn.click()
            print("Clicked time button")
            await page.wait_for_timeout(400)

        shot2 = os.path.join(artifact_dir, "shot_gifts_step1_interactive.png")
        await phone.screenshot(path=shot2)
        print("Screenshot 2 saved:", shot2)

        # 4. Test clicking next button
        next_btn = await page.query_selector("button.btn-gift-next-step")
        if next_btn:
            await next_btn.click()
            print("Clicked next button")
            await page.wait_for_timeout(600)

        shot3 = os.path.join(artifact_dir, "shot_gifts_step2_verified.png")
        await phone.screenshot(path=shot3)
        print("Screenshot 3 saved:", shot3)

        await browser.close()
        print("Done!")

if __name__ == '__main__':
    asyncio.run(run())
