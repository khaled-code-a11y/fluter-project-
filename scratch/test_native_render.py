import asyncio
import os
from playwright.async_api import async_playwright
from PIL import Image

ARTIFACT_DIR = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124"

async def test_native_render():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="msedge", headless=True)
        page = await browser.new_page(viewport={'width': 1440, 'height': 900})
        await page.goto('http://localhost:3000', wait_until='networkidle')
        await page.wait_for_timeout(1000)
        
        await page.evaluate("""
            (() => {
                state.selectedCity = 'الرياض';
                if (!state.salons.some(s => s.city === 'الرياض')) {
                    state.salons.push({
                        id: 'salon_riyadh_test',
                        name: 'مشغل لافندر الملكي',
                        city: 'الرياض',
                        district: 'حي النرجس',
                        image: 'assets/extracted/salon_taj_al_aroos.jpg',
                        plan: 'vip'
                    });
                }
                navMobile('salons');
            })()
        """)
        await page.wait_for_timeout(600)
        
        # Measure boxes of the card directly from the rendered page
        card = await page.query_selector('.glow-card[onclick*="selectSalonToBook"]')
        card_box = await card.bounding_box()
        btn = await card.query_selector('.btn-salon-booking-pill')
        btn_box = await btn.bounding_box()
        divider = await card.query_selector('div[style*="background: rgba(74, 21, 40"]')
        divider_box = await divider.bounding_box()
        
        print("Card box:", card_box)
        print("Btn box:", btn_box)
        print("Btn left offset from card left:", btn_box['x'] - card_box['x'])
        print("Distance between Btn right and Divider:", divider_box['x'] - (btn_box['x'] + btn_box['width']))
        print("Divider box:", divider_box)
        
        # Take full screenshot
        full_shot = os.path.join(ARTIFACT_DIR, "shot_final_verified_card.png")
        await page.screenshot(path=full_shot)
        
        # Crop card
        im = Image.open(full_shot)
        card_crop = im.crop((int(card_box['x'] - 10), int(card_box['y'] - 10), int(card_box['x'] + card_box['width'] + 10), int(card_box['y'] + card_box['height'] + 10)))
        crop_path = os.path.join(ARTIFACT_DIR, "shot_final_card_crop.png")
        card_crop.save(crop_path)
        print("Saved crop to:", crop_path)
        
        btn_crop = im.crop((int(btn_box['x'] - 15), int(btn_box['y'] - 10), int(divider_box['x'] + 20), int(btn_box['y'] + btn_box['height'] + 10)))
        btn_crop_path = os.path.join(ARTIFACT_DIR, "shot_final_btn_divider_crop.png")
        btn_crop.save(btn_crop_path)
        print("Saved btn crop to:", btn_crop_path)

        await browser.close()

asyncio.run(test_native_render())
