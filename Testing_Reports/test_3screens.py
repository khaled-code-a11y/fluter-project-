import os
from playwright.sync_api import sync_playwright
from recorder_common import CHROME_PATH, REPORTS_DIR

def test_3screens():
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME_PATH,
            headless=True,
            args=["--disable-web-security"]
        )
        page = browser.new_page(viewport={"width": 1920, "height": 1020})
        page.goto("http://localhost:3000", wait_until="networkidle")
        
        # Inject Multi-Screen layout
        page.evaluate("""
            () => {
                // Adjust workspace for 3 screens
                const topBar = document.querySelector('.top-bar');
                if (topBar) {
                    topBar.innerHTML = `
                        <div style="display: flex; align-items: center; gap: 12px; font-weight: bold; font-size: 15px;">
                            <span style="font-size: 22px;">⚡</span>
                            <span>منظومة سيح ون (SAYH Ⅰ) — المزامنة اللحظية الشاملة بين الشاشات الثلاث في وقت واحد</span>
                        </div>
                        <div style="display: flex; gap: 14px; font-size: 12px; font-weight: bold;">
                            <span style="background: #F97316; color: white; padding: 4px 12px; border-radius: 20px;">📱 تطبيق موبايل العميلة</span>
                            <span style="background: #0284C7; color: white; padding: 4px 12px; border-radius: 20px;">👩‍💼 تابلت استقبال المشغل</span>
                            <span style="background: #4F46E5; color: white; padding: 4px 12px; border-radius: 20px;">👑 لوحة تحكم الإدارة والمالك</span>
                        </div>
                    `;
                }

                const ws = document.querySelector('.workspace');
                ws.style.display = 'flex';
                ws.style.flexDirection = 'row';
                ws.style.justifyContent = 'flex-start';
                ws.style.alignItems = 'stretch';
                ws.style.gap = '16px';
                ws.style.padding = '16px';

                // Screen 1: Mobile Phone
                const phone = document.getElementById('phoneContainer');
                phone.style.display = 'flex';
                phone.style.width = '390px';
                phone.style.minWidth = '390px';
                phone.style.height = '880px';
                phone.style.margin = '0';

                // Screen 2: Operator Reception Tablet
                let recDash = document.getElementById('dashboardReception');
                if (!recDash) {
                    recDash = document.createElement('div');
                    recDash.id = 'dashboardReception';
                    recDash.className = 'dashboard-wrapper active';
                    recDash.style.display = 'flex';
                    recDash.style.flex = '1';
                    recDash.style.height = '880px';
                    recDash.style.borderRadius = '24px';
                    recDash.style.border = '3px solid #0284C7';
                    recDash.style.boxShadow = '0 10px 30px rgba(2, 132, 199, 0.2)';
                    recDash.style.overflowY = 'auto';
                    ws.appendChild(recDash);
                }

                // Screen 3: Admin / Owner Dashboard
                let ownDash = document.getElementById('dashboardOwner');
                if (!ownDash) {
                    ownDash = document.createElement('div');
                    ownDash.id = 'dashboardOwner';
                    ownDash.className = 'dashboard-wrapper active';
                    ownDash.style.display = 'flex';
                    ownDash.style.flex = '1.15';
                    ownDash.style.height = '880px';
                    ownDash.style.borderRadius = '24px';
                    ownDash.style.border = '3px solid #4F46E5';
                    ownDash.style.boxShadow = '0 10px 30px rgba(79, 70, 229, 0.2)';
                    ownDash.style.overflowY = 'auto';
                    ws.appendChild(ownDash);
                }

                // Remove original dashboardContainer if needed
                const origDash = document.getElementById('dashboardContainer');
                if (origDash) origDash.style.display = 'none';

                // Hijack renderReceptionDashboard & renderOwnerDashboard
                const origRenderRec = window.renderReceptionDashboard;
                const origRenderOwn = window.renderOwnerDashboard;
                const origRenderMob = window.renderMobile;

                window.renderReceptionDashboard = function() {
                    const temp = document.getElementById('dashboardContainer');
                    const origId = temp ? temp.id : null;
                    const rec = document.getElementById('dashboardReception');
                    if (temp) temp.id = 'dashboardContainer_hidden';
                    if (rec) rec.id = 'dashboardContainer';
                    origRenderRec();
                    if (rec) rec.id = 'dashboardReception';
                    if (temp) temp.id = 'dashboardContainer';
                };

                window.renderOwnerDashboard = function() {
                    const temp = document.getElementById('dashboardContainer');
                    const origId = temp ? temp.id : null;
                    const own = document.getElementById('dashboardOwner');
                    if (temp) temp.id = 'dashboardContainer_hidden';
                    if (own) own.id = 'dashboardContainer';
                    origRenderOwn();
                    if (own) own.id = 'dashboardOwner';
                    if (temp) temp.id = 'dashboardContainer';
                };

                // Reactive hook: when one renders, all update
                window.renderAllScreens = function() {
                    window.renderMobile();
                    window.renderReceptionDashboard();
                    window.renderOwnerDashboard();
                };

                // Initial render of all 3
                window.renderAllScreens();
            }
        """)
        
        page.wait_for_timeout(2000)
        screenshot_path = os.path.join(REPORTS_DIR, "test_3screens.png")
        page.screenshot(path=screenshot_path)
        print("Screenshot saved:", screenshot_path)
        browser.close()

if __name__ == "__main__":
    test_3screens()
