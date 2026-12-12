import asyncio
from playwright.async_api import async_playwright

async def inspect():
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
        
        # Get bounds of the card and children
        cards = await page.query_selector_all('.glow-card[onclick*="selectSalonToBook"]')
        print(f"Total cards found: {len(cards)}")
        for idx, card in enumerate(cards):
            card_box = await card.bounding_box()
            print(f"\nCard {idx} box: {card_box}")
            
            btn = await card.query_selector('.btn-salon-booking-pill')
            if btn:
                btn_box = await btn.bounding_box()
                print(f"  Btn box: {btn_box}")
                print(f"  Btn X relative to card left: {btn_box['x'] - card_box['x']}")
                print(f"  Card width: {card_box['width']}, Btn width: {btn_box['width']}")
                if btn_box['x'] < card_box['x']:
                    print("  ⚠️ WARNING: BUTTON OVERFLOWS CARD ON THE LEFT BY:", card_box['x'] - btn_box['x'], "px!")
                else:
                    print(f"  ✅ Button is safely inside card by {btn_box['x'] - card_box['x']} px from left edge.")
                
            divider = await card.query_selector('div[style*="background: rgba(74, 21, 40"]')
            if divider:
                divider_box = await divider.bounding_box()
                print(f"  Divider box: {divider_box}")
                print(f"  Divider X relative to card left: {divider_box['x'] - card_box['x']}")

        await browser.close()

asyncio.run(inspect())
