import asyncio
from playwright.async_api import async_playwright

async def check():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
        page = await b.new_page(viewport={'width': 1280, 'height': 950})
        await page.goto('http://localhost:3000/')
        await page.wait_for_timeout(500)
        await page.evaluate("() => navMobile('queue')")
        await page.wait_for_timeout(500)
        phone = page.locator('#phoneContainer')
        await phone.screenshot(path='Testing_Reports/current_queue_screen.png')
        await b.close()
        print('Captured queue screen screenshot!')

if __name__ == '__main__':
    asyncio.run(check())
