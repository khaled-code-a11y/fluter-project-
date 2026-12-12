import asyncio
import os
import json
import urllib.request
from playwright.async_api import async_playwright

ARTIFACT_DIR = r"C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="msedge", headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page = await context.new_page()

        print("Navigating to http://localhost:3000...")
        await page.goto("http://localhost:3000", wait_until="networkidle")
        await page.wait_for_timeout(1000)

        # 1. Switch to Reception View (لوحة استقبال المشغل)
        print("1. Switching to Reception Dashboard...")
        await page.click("#btn-view-reception")
        await page.wait_for_timeout(800)

        shot_rec_initial = os.path.join(ARTIFACT_DIR, "shot_reception_initial_taj.png")
        await page.screenshot(path=shot_rec_initial)
        print(f"Captured initial reception screenshot: {shot_rec_initial}")

        # 2. Click Store Selector Button in Header
        print("2. Clicking store selector button in reception header...")
        await page.click(".btn-reception-header-store")
        await page.wait_for_timeout(600)

        modal_visible = await page.is_visible("#modalSalonSwitcher")
        print(f"Modal #modalSalonSwitcher visible: {modal_visible}")
        assert modal_visible, "Salon Switcher Modal should be visible"

        shot_modal = os.path.join(ARTIFACT_DIR, "shot_modal_salon_switcher.png")
        await page.screenshot(path=shot_modal)
        print(f"Captured salon switcher modal screenshot: {shot_modal}")

        # 3. Switch to 'قصر الزمرد'
        print("3. Switching to 'قصر الزمرد'...")
        await page.click("button[onclick*=\"switchOperatorSalon('qasr_zumurrud')\"]")
        await page.wait_for_timeout(800)

        shot_qasr = os.path.join(ARTIFACT_DIR, "shot_reception_qasr_zumurrud.png")
        await page.screenshot(path=shot_qasr)
        print(f"Captured Qasr Zumurrud reception dashboard: {shot_qasr}")

        # Verify Qasr Zumurrud is active in UI
        active_name = await page.inner_text("#tabletScreen")
        assert "قصر الزمرد" in active_name, "Qasr Zumurrud should be the active salon in reception"
        print("Verified: 'قصر الزمرد' is active!")

        # 4. Open 'الموقع والبيانات' (info tab) for Qasr Zumurrud
        print("4. Opening 'الموقع والبيانات' tab...")
        await page.click("div[onclick*=\"state.receptionTab='info'\"]")
        await page.wait_for_timeout(600)

        shot_info = os.path.join(ARTIFACT_DIR, "shot_qasr_location_info_tab.png")
        await page.screenshot(path=shot_info)
        print(f"Captured Qasr Zumurrud Location & Phone info tab: {shot_info}")

        # 5. Open 'معرض الأعمال' (portfolio tab) for Qasr Zumurrud
        print("5. Opening 'معرض الأعمال' tab...")
        await page.click("div[onclick*=\"state.receptionTab='portfolio'\"]")
        await page.wait_for_timeout(600)

        shot_portfolio = os.path.join(ARTIFACT_DIR, "shot_qasr_portfolio_tab.png")
        await page.screenshot(path=shot_portfolio)
        print(f"Captured Qasr Zumurrud Portfolio tab: {shot_portfolio}")

        # 6. Switch to Admin Dashboard (Screen 3: لوحة مالك التطبيق -> المشاغل)
        print("6. Switching to Admin Owner Dashboard...")
        await page.click("#btn-view-owner")
        await page.wait_for_timeout(800)

        await page.click("button.owner-nav-btn[onclick*=\"salons\"]")
        await page.wait_for_timeout(600)

        shot_admin_salons = os.path.join(ARTIFACT_DIR, "shot_admin_salons_management.png")
        await page.screenshot(path=shot_admin_salons)
        print(f"Captured Admin Salons Management table screenshot: {shot_admin_salons}")

        # 7. Test direct Dashboard Access from Admin Table for 'مرآة الشرق'
        print("7. Testing direct 'دخول للوحة' button from Admin for 'مرآة الشرق'...")
        await page.click("button[onclick*=\"openSalonDashboardFromAdmin('mirat_sharq')\"]")
        await page.wait_for_timeout(800)

        shot_mirat = os.path.join(ARTIFACT_DIR, "shot_reception_mirat_sharq.png")
        await page.screenshot(path=shot_mirat)
        print(f"Captured Mirat Sharq reception dashboard: {shot_mirat}")
        tablet_text = await page.inner_text("#tabletScreen")
        assert "مرآة الشرق" in tablet_text, "Mirat Sharq should be active after clicking from Admin table"
        print("Verified: 'مرآة الشرق' opened successfully from Admin table!")

        # 8. Test Production Security Mode (Backend 403 enforcement)
        print("8. Testing Production Mode Security & 403 Enforcement...")
        # Toggle testing mode to false (Production)
        req = urllib.request.Request('http://localhost:3000/api/admin/toggle-testing-mode', 
                                     data=json.dumps({'isTestingMode': False}).encode('utf-8'),
                                     headers={'Content-Type': 'application/json'})
        resp = json.loads(urllib.request.urlopen(req).read().decode('utf-8'))
        print("Toggle to Production mode result:", resp['isTestingMode'])
        assert resp['isTestingMode'] == False

        # Now simulate non-admin operator attempting unauthorized cross-salon access
        unauthorized_req = urllib.request.Request('http://localhost:3000/api/operator/switch-salon',
                                                  data=json.dumps({'salonId': 'taj_al_aroos'}).encode('utf-8'),
                                                  headers={
                                                      'Content-Type': 'application/json',
                                                      'x-operator-role': 'operator',
                                                      'x-operator-salon-id': 'qasr_zumurrud'
                                                  })
        try:
            urllib.request.urlopen(unauthorized_req)
            print("ERROR: Unauthorized access was not blocked!")
            assert False, "Should have returned 403"
        except urllib.error.HTTPError as e:
            print(f"SUCCESS: Cross-salon unauthorized access correctly blocked with HTTP {e.code}: {e.read().decode('utf-8')}")
            assert e.code == 403

        # Toggle back to testing mode for development
        req_dev = urllib.request.Request('http://localhost:3000/api/admin/toggle-testing-mode', 
                                         data=json.dumps({'isTestingMode': True}).encode('utf-8'),
                                         headers={'Content-Type': 'application/json'})
        resp_dev = json.loads(urllib.request.urlopen(req_dev).read().decode('utf-8'))
        print("Toggled back to testing mode:", resp_dev['isTestingMode'])
        assert resp_dev['isTestingMode'] == True

        # Refresh page and capture final state
        await page.reload(wait_until="networkidle")
        await page.wait_for_timeout(800)
        await page.click("#btn-view-reception")
        await page.wait_for_timeout(600)

        shot_final = os.path.join(ARTIFACT_DIR, "shot_reception_final_ready.png")
        await page.screenshot(path=shot_final)
        print(f"Captured final ready screenshot: {shot_final}")

        await browser.close()
        print("\nALL VERIFICATIONS PASSED SUCCESSFULLY!")

asyncio.run(main())
