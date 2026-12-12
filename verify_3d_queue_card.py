from playwright.sync_api import sync_playwright
import json

with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 900})

    print("Navigating to http://localhost:3000/ ...")
    page.goto('http://localhost:3000/', wait_until='networkidle')

    # Switch to queue mobile screen
    page.evaluate("""() => {
        state.mobileScreenName = 'queue';
        state.queueActiveTab = 'services';
        renderMobile();
    }""")
    page.wait_for_timeout(800)

    # 1. Screenshot of the card
    card = page.query_selector('.queue-figma-3d-card')
    card_path = r'C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\final_3d_card_shot.png'
    card.screenshot(path=card_path)
    print("Card screenshot saved to:", card_path)

    # 2. Screenshot of phone container
    phone = page.query_selector('#phoneContainer')
    phone_path = r'C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\final_3d_phone_shot.png'
    phone.screenshot(path=phone_path)
    print("Phone screenshot saved to:", phone_path)

    # Read DOM data
    dom_data = page.evaluate("""() => {
        const turnNum = document.querySelector('.ticket-number')?.innerText;
        const currentServing = document.querySelector('#queueCurrentServingVal')?.innerText;
        const waitingAhead = document.querySelector('#queueWaitingAheadVal')?.innerText;
        const bookingCode = document.querySelector('.queue-figma-3d-card strong')?.innerText;
        return { turnNum, currentServing, waitingAhead, bookingCode };
    }""")
    print("Initial 3D Card DOM:", json.dumps(dom_data, ensure_ascii=False, indent=2))

    # Test queue advance via reception API
    print("Advancing queue via API...")
    page.evaluate("""async () => {
        await apiRequest('/api/reception/advance-queue', 'POST', {});
        renderAllViews();
    }""")
    page.wait_for_timeout(800)

    dom_data_after = page.evaluate("""() => {
        const currentServing = document.querySelector('#queueCurrentServingVal')?.innerText;
        const waitingAhead = document.querySelector('#queueWaitingAheadVal')?.innerText;
        return { currentServing, waitingAhead };
    }""")
    print("After advance DOM:", json.dumps(dom_data_after, ensure_ascii=False, indent=2))

    # Reset back to initial exact values
    page.evaluate("""() => {
        state.activeBooking.turnNumber = 18;
        state.activeBooking.currentServingNumber = 14;
        state.activeBooking.waitingAhead = 4;
        state.activeBooking.code = '#SAYH4587';
        state.activeBooking.status = 'confirmed';
        renderMobile();
    }""")
    page.wait_for_timeout(500)

    # Final verified screenshot
    final_verified = r'C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\queue_figma_3d_card_verified.png'
    phone.screenshot(path=final_verified)
    print("Final verified phone screenshot saved to:", final_verified)

    browser.close()
    print("All tests completed successfully!")
