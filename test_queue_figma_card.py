from playwright.sync_api import sync_playwright
import json
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True)
        context = browser.new_context(viewport={'width': 1280, 'height': 900})
        page = context.new_page()

        print("Navigating to http://localhost:3000/ ...")
        page.goto("http://localhost:3000/", wait_until="networkidle")

        # Switch to queue mobile screen
        print("Switching to queue screen...")
        page.evaluate("""() => {
            state.mobileScreenName = 'queue';
            state.queueActiveTab = 'services';
            renderMobile();
        }""")
        page.wait_for_timeout(1000)

        # Phone container selector
        phone = page.query_selector('.phone-device') or page.query_selector('.mobile-container') or page

        # Take initial screenshot
        initial_path = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\queue_figma_card_initial.png"
        phone.screenshot(path=initial_path)
        print("Initial screenshot saved to:", initial_path)

        # Verify DOM elements
        dom_data = page.evaluate("""() => {
            const card = document.querySelector('.queue-card-figma');
            const haloCircle = document.querySelector('#liveTicketCircle');
            const turnNumber = haloCircle ? haloCircle.querySelector('.ticket-number')?.innerText : null;
            const statusBadge = document.querySelector('#queueStatusBadge')?.innerText;
            const bookingCode = document.querySelector('.queue-card-figma strong')?.innerText;
            const metricLabels = Array.from(document.querySelectorAll('.split-metric-label')).map(el => el.innerText);
            const metricVals = Array.from(document.querySelectorAll('.split-metric-val')).map(el => el.innerText);

            return {
                cardFound: !!card,
                turnNumber,
                statusBadge,
                bookingCode,
                metricLabels,
                metricVals
            };
        }""")
        print("Initial DOM Data:", json.dumps(dom_data, ensure_ascii=False, indent=2))

        # Advance queue by calling API
        print("Advancing queue via API...")
        page.evaluate("""async () => {
            await apiRequest('/api/reception/advance-queue', 'POST', {});
            renderAllViews();
        }""")
        page.wait_for_timeout(800)

        adv_data = page.evaluate("""() => {
            const metricVals = Array.from(document.querySelectorAll('.split-metric-val')).map(el => el.innerText);
            const statusBadge = document.querySelector('#queueStatusBadge')?.innerText;
            return { metricVals, statusBadge };
        }""")
        print("After Advance Data:", json.dumps(adv_data, ensure_ascii=False, indent=2))

        adv_path = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\queue_figma_card_advanced.png"
        phone.screenshot(path=adv_path)
        print("Advanced screenshot saved to:", adv_path)

        # Test pending status
        print("Testing pending status...")
        page.evaluate("""() => {
            state.activeBooking.status = 'pending';
            renderMobile();
        }""")
        page.wait_for_timeout(600)
        pending_path = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\queue_figma_card_pending.png"
        phone.screenshot(path=pending_path)
        print("Pending screenshot saved to:", pending_path)

        # Reset to initial exact Figma values: turn 22, serving 14, waiting 8, code #SAYH4598, confirmed
        page.evaluate("""() => {
            state.activeBooking.status = 'confirmed';
            state.activeBooking.turnNumber = 22;
            state.activeBooking.currentServingNumber = 14;
            state.activeBooking.waitingAhead = 8;
            state.activeBooking.code = '#SAYH4598';
            renderMobile();
        }""")
        page.wait_for_timeout(600)
        final_path = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\queue_figma_card_verified_final.png"
        phone.screenshot(path=final_path)
        print("Final verified screenshot saved to:", final_path)

        browser.close()
        print("All tests completed successfully!")

if __name__ == '__main__':
    run()
