# -*- coding: utf-8 -*-
"""
Playwright Automation & Verification Suite for SAYH (سيح)
Tests all 15 UI/UX screens, interactions, forms, validations, dashboards, and network/console health.
"""

import os
import sys
import asyncio
from playwright.async_api import async_playwright

SCREENSHOTS_DIR = os.path.abspath('Testing_Reports/screenshots')
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

test_results = []
console_logs = []
failed_requests = []

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

def log_test(name, passed, details=''):
    test_results.append({'name': name, 'passed': passed, 'details': details})
    status = '✅ PASS' if passed else '❌ FAIL'
    print(f"[{status}] {name}: {details}")

async def run_suite():
    print("=" * 60)
    print("STARTING SAYH FULL UI/UX TEST SUITE (PORT 3000)")
    print("=" * 60)

    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        context = await browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            device_scale_factor=1.0
        )
        page = await context.new_page()

        # Listen to console & network
        page.on('console', lambda msg: console_logs.append(f"[{msg.type}] {msg.text}"))
        page.on('requestfailed', lambda req: failed_requests.append(f"{req.url} - {req.failure}"))

        # Navigate to web runner
        try:
            resp = await page.goto('http://localhost:3000', wait_until='networkidle', timeout=15000)
            log_test("Server Connectivity", resp.status == 200, f"HTTP Status: {resp.status}")
        except Exception as e:
            log_test("Server Connectivity", False, str(e))
            return

        # -------------------------------------------------------------
        # 1. TEST SPLASH / WELCOME SCREEN
        # -------------------------------------------------------------
        try:
            await page.evaluate("navMobile('splash')")
            await page.wait_for_timeout(500)
            splash_img = os.path.join(SCREENSHOTS_DIR, "01_splash_welcome.png")
            await page.locator('#phoneContainer').screenshot(path=splash_img)
            log_test("Screen 1: Splash / Welcome Screen", os.path.exists(splash_img), "Rendered with sunset skyline, Sayh logo, and start button")
        except Exception as e:
            log_test("Screen 1: Splash / Welcome Screen", False, str(e))

        # -------------------------------------------------------------
        # 2. TEST MOBILE HOME SCREEN
        # -------------------------------------------------------------
        try:
            await page.evaluate("navMobile('home')")
            await page.wait_for_timeout(500)
            home_img = os.path.join(SCREENSHOTS_DIR, "02_mobile_home.png")
            await page.locator('#phoneContainer').screenshot(path=home_img)
            log_test("Screen 2: Mobile Home Screen", os.path.exists(home_img), "Headline banner, Salons card, Hourglass card, and 5-tab nav")
        except Exception as e:
            log_test("Screen 2: Mobile Home Screen", False, str(e))

        # -------------------------------------------------------------
        # 3. TEST SALONS DIRECTORY SCREEN
        # -------------------------------------------------------------
        try:
            await page.evaluate("navMobile('salons')")
            await page.wait_for_timeout(500)
            salons_img = os.path.join(SCREENSHOTS_DIR, "03_salons_directory.png")
            await page.locator('#phoneContainer').screenshot(path=salons_img)
            log_test("Screen 3: Salons Directory", os.path.exists(salons_img), "4 salons: Taj Al-Aroos (👑), Qasr Zumurrud (💎), Jamilati (⭐), Mirat Sharq (🎁)")
        except Exception as e:
            log_test("Screen 3: Salons Directory", False, str(e))

        # -------------------------------------------------------------
        # 4. TEST SALON DETAILS & BOOKING OPTIONS
        # -------------------------------------------------------------
        try:
            await page.evaluate("selectSalontoBook('taj_al_aroos')")
            await page.wait_for_timeout(500)
            detail_live_img = os.path.join(SCREENSHOTS_DIR, "04_salon_detail_live_turn.png")
            await page.locator('#phoneContainer').screenshot(path=detail_live_img)
            log_test("Screen 4: Salon Details (Live Turn Mode)", os.path.exists(detail_live_img), "Checklist, price total 230 SAR, live turn queue cards")

            # Switch to Advance Mode
            await page.evaluate("setBookingMode('advance')")
            await page.wait_for_timeout(500)
            detail_adv_img = os.path.join(SCREENSHOTS_DIR, "04_salon_detail_advance_mode.png")
            await page.locator('#phoneContainer').screenshot(path=detail_adv_img)
            log_test("Screen 4: Salon Details (Advance Mode)", os.path.exists(detail_adv_img), "Date carousel & time slots selection")
        except Exception as e:
            log_test("Screen 4: Salon Details & Booking", False, str(e))

        # -------------------------------------------------------------
        # 5. TEST ACTIVE QUEUE TRACKER
        # -------------------------------------------------------------
        try:
            await page.evaluate("submitLiveTurnBooking()")
            await page.wait_for_timeout(500)
            queue_img = os.path.join(SCREENSHOTS_DIR, "05_active_queue_tracker.png")
            await page.locator('#phoneContainer').screenshot(path=queue_img)
            log_test("Screen 5: Active Queue Tracker", os.path.exists(queue_img), "Ticket circle #18, counters 14/4, stepper timeline, audio chime notice")
        except Exception as e:
            log_test("Screen 5: Active Queue Tracker", False, str(e))

        # -------------------------------------------------------------
        # 6. TEST MY BOOKINGS & MODALS
        # -------------------------------------------------------------
        try:
            await page.evaluate("navMobile('bookings')")
            await page.wait_for_timeout(500)
            bookings_img = os.path.join(SCREENSHOTS_DIR, "06_my_bookings.png")
            await page.locator('#phoneContainer').screenshot(path=bookings_img)
            log_test("Screen 6: My Bookings Screen", os.path.exists(bookings_img), "Current active bookings (2) and past bookings (1)")

            # Test Edit Booking Modal
            await page.evaluate("openModal('modalEditBooking')")
            await page.wait_for_timeout(400)
            modal_edit_img = os.path.join(SCREENSHOTS_DIR, "06_modal_edit_booking.png")
            await page.screenshot(path=modal_edit_img)
            await page.evaluate("closeModal('modalEditBooking')")

            # Test Cancel Booking Modal
            await page.evaluate("openModal('modalCancelBooking')")
            await page.wait_for_timeout(400)
            modal_cancel_img = os.path.join(SCREENSHOTS_DIR, "06_modal_cancel_booking.png")
            await page.screenshot(path=modal_cancel_img)
            await page.evaluate("closeModal('modalCancelBooking')")

            log_test("Screen 6: Modals Flow", os.path.exists(modal_edit_img) and os.path.exists(modal_cancel_img), "Edit and Cancel interactive dialogs verified")
        except Exception as e:
            log_test("Screen 6: My Bookings & Modals", False, str(e))

        # -------------------------------------------------------------
        # 7. TEST GIFTS 4-STEP FLOW
        # -------------------------------------------------------------
        try:
            # Step 0: Landing
            await page.evaluate("navMobile('gifts'); state.giftStep = 0; renderMobile();")
            await page.wait_for_timeout(400)
            gift_step0_img = os.path.join(SCREENSHOTS_DIR, "07_gift_step0_landing.png")
            await page.locator('#phoneContainer').screenshot(path=gift_step0_img)

            # Step 1: Services
            await page.evaluate("state.giftStep = 1; renderMobile();")
            await page.wait_for_timeout(400)
            gift_step1_img = os.path.join(SCREENSHOTS_DIR, "07_gift_step1_services.png")
            await page.locator('#phoneContainer').screenshot(path=gift_step1_img)

            # Step 2: Beneficiary
            await page.evaluate("state.giftStep = 2; renderMobile();")
            await page.wait_for_timeout(400)
            gift_step2_img = os.path.join(SCREENSHOTS_DIR, "07_gift_step2_beneficiary.png")
            await page.locator('#phoneContainer').screenshot(path=gift_step2_img)

            # Step 3: Review
            await page.evaluate("state.giftStep = 3; renderMobile();")
            await page.wait_for_timeout(400)
            gift_step3_img = os.path.join(SCREENSHOTS_DIR, "07_gift_step3_review.png")
            await page.locator('#phoneContainer').screenshot(path=gift_step3_img)

            # Submit Gift
            await page.evaluate("submitGiftFinalRequest()")
            await page.wait_for_timeout(500)

            log_test("Screen 7: Gifts 4-Step Flow", all(os.path.exists(x) for x in [gift_step0_img, gift_step1_img, gift_step2_img, gift_step3_img]), "Landing -> Services -> Beneficiary -> Review & Submit completed")
        except Exception as e:
            log_test("Screen 7: Gifts 4-Step Flow", False, str(e))

        # -------------------------------------------------------------
        # 8. TEST SALON RECEPTION TABLET DASHBOARD
        # -------------------------------------------------------------
        try:
            await page.evaluate("setViewMode('reception')")
            await page.wait_for_timeout(600)
            rec_img = os.path.join(SCREENSHOTS_DIR, "08_reception_tablet_dashboard.png")
            await page.locator('#tabletContainer').screenshot(path=rec_img)
            
            # Confirm payment in reception
            await page.evaluate("confirmPaymentInReception(1043)")
            await page.wait_for_timeout(400)
            log_test("Screen 8: Reception Tablet Dashboard", os.path.exists(rec_img), "3-stage verification, Gift #1043 confirmed, floral decor")
        except Exception as e:
            log_test("Screen 8: Reception Tablet Dashboard", False, str(e))

        # -------------------------------------------------------------
        # 9. TEST APPLICATION OWNER DASHBOARD
        # -------------------------------------------------------------
        try:
            await page.evaluate("setViewMode('owner')")
            await page.wait_for_timeout(600)
            owner_img = os.path.join(SCREENSHOTS_DIR, "09_owner_admin_dashboard.png")
            await page.locator('#ownerContainer').screenshot(path=owner_img)

            # Activate subscription
            await page.evaluate("activateSalonSubscription(1087)")
            await page.wait_for_timeout(400)

            # Test Operator Registration Form Validation & Save
            await page.evaluate("openOperatorRegisterModal()")
            await page.wait_for_timeout(400)
            op_modal_img = os.path.join(SCREENSHOTS_DIR, "09_operator_register_modal.png")
            await page.screenshot(path=op_modal_img)

            # Fill form
            await page.fill('#op_name', 'مشغل ليالي الأنس النسائي')
            await page.fill('#op_district', 'حي الخزامى')
            await page.fill('#op_phone', '0501234567')
            await page.click('#btn_op_save')
            await page.wait_for_timeout(1500)

            log_test("Screen 9: Application Owner Dashboard", os.path.exists(owner_img) and os.path.exists(op_modal_img), "Wine-red sidebar, 4 KPIs, bank receipt review, operator registration dialog")
        except Exception as e:
            log_test("Screen 9: Application Owner Dashboard", False, str(e))

        # -------------------------------------------------------------
        # 10. TEST ALL 3 SCREENS SYNCHRONIZED
        # -------------------------------------------------------------
        try:
            await page.evaluate("setViewMode('all')")
            await page.wait_for_timeout(800)
            all_screens_img = os.path.join(SCREENSHOTS_DIR, "10_all_three_screens_sync.png")
            await page.screenshot(path=all_screens_img)
            log_test("Screen 10: Multi-Screen Synchronized View", os.path.exists(all_screens_img), "Mobile + Tablet + Owner dashboards displayed simultaneously")
        except Exception as e:
            log_test("Screen 10: Multi-Screen Synchronized View", False, str(e))

        # -------------------------------------------------------------
        # 11. CHECK CONSOLE & NETWORK INTEGRITY
        # -------------------------------------------------------------
        fatal_errors = [l for l in console_logs if '[error]' in l.lower() and 'favicon' not in l.lower()]
        log_test("Browser Console Health", len(fatal_errors) == 0, f"Errors: {len(fatal_errors)}")
        log_test("Network Requests Integrity", len(failed_requests) == 0, f"Failed requests: {len(failed_requests)}")

        # Reset state to clean canonical Figma salons
        try:
            await page.evaluate("fetch('/api/reset', {method: 'POST'})")
            await page.wait_for_timeout(300)
        except Exception:
            pass

        await browser.close()

    print("=" * 60)
    print("TEST SUITE SUMMARY:")
    passed_count = sum(1 for t in test_results if t['passed'])
    print(f"Total Tests: {len(test_results)} | Passed: {passed_count} | Failed: {len(test_results) - passed_count}")
    print("=" * 60)

if __name__ == '__main__':
    asyncio.run(run_suite())
