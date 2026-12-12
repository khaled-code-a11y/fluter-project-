from playwright.sync_api import sync_playwright
import os

html = """
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@700;800;900&display=swap" rel="stylesheet">
<style>
  body { margin: 0; padding: 20px; background: #2A091A; display: flex; justify-content: center; font-family: 'Cairo', sans-serif; }
  .card-container {
    position: relative;
    width: 358px;
    line-height: 0;
    border-radius: 26px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  }
  .card-bg { width: 100%; height: auto; display: block; }
  .turn-num {
    position: absolute;
    left: 50.2%;
    top: 44.1%;
    transform: translate(-50%, -50%);
    font-size: 38px;
    font-weight: 900;
    color: #FFFFFF;
    line-height: 1;
    text-shadow: 0 0 16px rgba(255, 230, 160, 0.95), 0 2px 6px rgba(0,0,0,0.6);
  }
  .metric-current {
    position: absolute;
    left: 69.1%;
    top: 82.2%;
    transform: translate(-50%, -50%);
    font-size: 19px;
    font-weight: 900;
    color: #FF5500;
    line-height: 1;
  }
  .metric-ahead {
    position: absolute;
    left: 25.9%;
    top: 82.2%;
    transform: translate(-50%, -50%);
    font-size: 19px;
    font-weight: 900;
    color: #16A34A;
    line-height: 1;
  }
  .booking-code {
    position: absolute;
    left: 80.6%;
    top: 52.5%;
    transform: translate(-50%, -50%);
    font-size: 11.5px;
    font-weight: 900;
    color: #2D0C1E;
    direction: ltr;
  }
</style>
</head>
<body>
  <div class="card-container">
    <img class="card-bg" src="source/sayh_v164_project/web_runner/assets/extracted/queue_ticket_card_base_clean.jpg">
    <div class="turn-num">18</div>
    <div class="metric-current">14</div>
    <div class="metric-ahead">4</div>
    <div class="booking-code">#SAYH4587</div>
  </div>
</body>
</html>
"""

with open('test_preview_card.html', 'w', encoding='utf-8') as f:
    f.write(html)

with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', headless=True)
    page = b.new_page(viewport={'width': 600, 'height': 500})
    abs_path = os.path.abspath('test_preview_card.html').replace('\\', '/')
    page.goto('file:///' + abs_path)
    page.wait_for_timeout(800)
    card = page.query_selector('.card-container')
    card.screenshot(path=r'C:\Users\Khaled\.gemini\antigravity\brain\b397676c-bd12-413e-a287-2f921fc48124\test_preview_card_shot.png')
    b.close()
    print('Preview screenshot saved!')
