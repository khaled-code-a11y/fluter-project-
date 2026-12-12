import asyncio
from playwright.async_api import async_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

async def test_advance_booking_figma():
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = await browser.new_page(viewport={"width": 1280, "height": 950})
        await page.goto("http://localhost:3000/")
        await page.wait_for_timeout(1000)

        # 1. Navigate to salon detail
        await page.evaluate("selectSalonToBook('taj_al_aroos')")
        await page.wait_for_timeout(800)

        phone = page.locator("#phoneContainer")

        # 2. Switch to 'حجز مسبق'
        btn_adv = page.locator(".booking-type-toggle-container button:has-text('حجز مسبق')")
        await btn_adv.click()
        await page.wait_for_timeout(600)

        # 3. Verify Advance Booking card exists
        card = page.locator(".advance-booking-figma-card")
        assert await card.count() == 1, "Advance booking card not found!"
        print("Advance booking card found!")

        # Capture initial advance booking view
        await phone.screenshot(path="Testing_Reports/advance_figma_initial_verified.png")
        print("Saved advance_figma_initial_verified.png")

        # 4. Verify and test Date selection
        date_items = card.locator(".date-slot-item")
        assert await date_items.count() == 5, f"Expected 5 date boxes, found {await date_items.count()}"
        print("Found all 5 date boxes!")

        # Click 'الخميس 19 نوفمبر'
        await date_items.nth(1).click()
        await page.wait_for_timeout(400)
        curr_date = await page.evaluate("state.selectedAdvanceDate")
        assert curr_date == "الخميس 19 نوفمبر", f"Expected الخميس 19 نوفمبر, got {curr_date}"
        print("Date selection verified: successfully selected الخميس 19 نوفمبر!")

        # Click 'الأحد 22 نوفمبر'
        await page.locator(".advance-booking-figma-card .date-slot-item:has-text('الأحد')").click()
        await page.wait_for_timeout(400)
        curr_date = await page.evaluate("state.selectedAdvanceDate")
        assert curr_date == "الأحد 22 نوفمبر", f"Expected الأحد 22 نوفمبر, got {curr_date}"
        print("Date selection verified: successfully selected الأحد 22 نوفمبر!")

        # Capture screenshot with selected date
        await phone.screenshot(path="Testing_Reports/advance_figma_date_selected_verified.png")
        print("Saved advance_figma_date_selected_verified.png")

        # 5. Verify and test Time Slots selection
        time_items = card.locator(".time-slot-item")
        assert await time_items.count() == 5, f"Expected 5 time slot boxes, found {await time_items.count()}"
        print("Found all 5 time slot boxes!")

        # Click available slot '3:00 عصرًا'
        slot_3pm = card.locator(".time-slot-item:has-text('3:00')")
        await slot_3pm.click()
        await page.wait_for_timeout(400)
        curr_time = await page.evaluate("state.selectedTimeSlot")
        assert curr_time == "3:00 عصرًا", f"Expected 3:00 عصرًا, got {curr_time}"
        print("Time slot selection verified: successfully selected 3:00 عصرًا!")

        # Click booked slot '1:00 ظهرًا' -> should trigger toast warning
        slot_booked = card.locator(".time-slot-item.booked:has-text('1:00')")
        await slot_booked.click()
        await page.wait_for_timeout(300)
        toast = page.locator("#inAppToast")
        assert await toast.evaluate("el => el.classList.contains('show')"), "Toast warning not shown for booked slot!"
        print("Booked slot toast warning verified!")

        # Capture screenshot with selected time
        await phone.screenshot(path="Testing_Reports/advance_figma_time_selected_verified.png")
        print("Saved advance_figma_time_selected_verified.png")

        # 6. Test Staff Picker from Advance Booking Card
        staff_row = card.locator(".advance-staff-row")
        assert await staff_row.count() == 1, "Advance staff row not found!"
        await staff_row.click()
        await page.wait_for_timeout(500)

        modal = page.locator("#modalStaffPicker")
        assert await modal.evaluate("el => el.classList.contains('show')"), "Staff modal did not open from advance booking!"
        print("Staff modal opened from advance booking!")

        # Select 'ريم' (+30 ريال)
        reem_option = page.locator("#staffOptionsContainer > div:has-text('ريم')")
        await reem_option.click()
        await page.wait_for_timeout(500)

        selected_staff = await page.evaluate("state.selectedStaff")
        assert selected_staff == "ريم", f"Expected staff ريم, got {selected_staff}"
        print("Staff selection verified: successfully selected ريم!")

        # Capture screenshot with selected staff
        await phone.screenshot(path="Testing_Reports/advance_figma_staff_reem_verified.png")
        print("Saved advance_figma_staff_reem_verified.png")

        # 7. Test Submit Advance Booking Button
        submit_btn = page.locator(".btn-advance-submit-booking")
        assert await submit_btn.count() == 1, "Submit advance booking button not found!"
        await submit_btn.click()
        await page.wait_for_timeout(1000)

        curr_screen = await page.evaluate("state.mobileScreenName")
        print(f"Current screen after submit: {curr_screen}")
        assert curr_screen in ["bookings", "detail"], f"Unexpected screen: {curr_screen}"

        await phone.screenshot(path="Testing_Reports/after_advance_submit_verified.png")
        print("Saved after_advance_submit_verified.png")

        await browser.close()
        print("All Advance Booking Figma tests PASSED with 100% success!")

if __name__ == "__main__":
    asyncio.run(test_advance_booking_figma())
