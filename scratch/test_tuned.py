import asyncio
import os
from playwright.async_api import async_playwright
from PIL import Image

ARTIFACT_DIR = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124"

async def test_layout():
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
        
        # Test modifying the card styles directly in the DOM to inspect perfect visual harmony
        await page.evaluate("""
            (() => {
                const card = document.querySelector('.glow-card[onclick*="selectSalonToBook"]');
                if (!card) return;
                
                // Inspect children
                const imgContainer = card.children[0];
                const textContainer = card.children[1];
                const divider = card.children[2];
                const btnContainer = card.children[3];
                const btnImg = btnContainer.querySelector('img');
                
                // Apply tuned styles
                imgContainer.style.width = '105px';
                imgContainer.style.height = '68px';
                imgContainer.style.flexShrink = '0';
                
                textContainer.style.padding = '0 8px';
                textContainer.style.flex = '1';
                textContainer.style.minWidth = '0';
                
                divider.style.width = '1.5px';
                divider.style.height = '38px';
                divider.style.background = 'rgba(74, 21, 40, 0.45)';
                divider.style.margin = '0 8px';
                divider.style.flexShrink = '0';
                
                btnContainer.style.margin = '0 4px 0 10px';
                btnContainer.style.flexShrink = '0';
                
                btnImg.style.height = '34px';
                btnImg.style.width = 'auto';
            })()
        """)
        await page.wait_for_timeout(400)
        
        # Measure boxes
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
        test_shot = os.path.join(ARTIFACT_DIR, "test_tuned_card.png")
        await page.screenshot(path=test_shot)
        
        # Crop card
        im = Image.open(test_shot)
        card_crop = im.crop((int(card_box['x'] - 10), int(card_box['y'] - 10), int(card_box['x'] + card_box['width'] + 10), int(card_box['y'] + card_box['height'] + 10)))
        crop_path = os.path.join(ARTIFACT_DIR, "test_tuned_card_crop.png")
        card_crop.save(crop_path)
        print("Saved crop to:", crop_path)
        
        btn_crop = im.crop((int(btn_box['x'] - 15), int(btn_box['y'] - 10), int(divider_box['x'] + 20), int(btn_box['y'] + btn_box['height'] + 10)))
        btn_crop_path = os.path.join(ARTIFACT_DIR, "test_tuned_btn_crop.png")
        btn_crop.save(btn_crop_path)
        print("Saved btn crop to:", btn_crop_path)

        await browser.close()

asyncio.run(test_layout())
