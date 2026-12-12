import os
import time
import av
from playwright.sync_api import sync_playwright

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
REPORTS_DIR = os.path.abspath("Testing_Reports")
TEMP_VIDEO_DIR = os.path.join(REPORTS_DIR, "temp_recordings")

os.makedirs(REPORTS_DIR, exist_ok=True)
os.makedirs(TEMP_VIDEO_DIR, exist_ok=True)

def convert_webm_to_mp4(webm_path, mp4_path):
    print(f"Transcoding {os.path.basename(webm_path)} -> {os.path.basename(mp4_path)}...")
    container_in = av.open(webm_path)
    container_out = av.open(mp4_path, mode='w')
    
    stream_in = container_in.streams.video[0]
    fps = stream_in.average_rate or 25
    stream_out = container_out.add_stream('libx264', rate=fps)
    stream_out.width = stream_in.width
    stream_out.height = stream_in.height
    stream_out.pix_fmt = 'yuv420p'
    stream_out.options = {'crf': '20', 'preset': 'medium'}
    
    for frame in container_in.decode(stream_in):
        packet = stream_out.encode(frame)
        container_out.mux(packet)
        
    for packet in stream_out.encode():
        container_out.mux(packet)
        
    container_in.close()
    container_out.close()
    
    size_mb = os.path.getsize(mp4_path) / (1024 * 1024)
    print(f"Generated {mp4_path} ({size_mb:.2f} MB)")
    
    # Clean up temp webm
    try:
        os.remove(webm_path)
    except Exception:
        pass

def inject_visual_cursor(page):
    script = """
    if (!document.getElementById('__demo_cursor')) {
        const cursor = document.createElement('div');
        cursor.id = '__demo_cursor';
        cursor.style = 'position:fixed;width:24px;height:24px;border-radius:50%;background:rgba(249,115,22,0.7);border:2px solid #FFFFFF;box-shadow:0 0 12px rgba(249,115,22,0.9);pointer-events:none;z-index:9999999;transition:transform 0.08s ease;transform:translate(-50%,-50%);top:-100px;left:-100px;';
        document.body.appendChild(cursor);
        window.addEventListener('mousemove', e => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });
        window.addEventListener('mousedown', () => {
            cursor.style.transform = 'translate(-50%,-50%) scale(1.6)';
            cursor.style.background = 'rgba(234,88,12,0.95)';
        });
        window.addEventListener('mouseup', () => {
            cursor.style.transform = 'translate(-50%,-50%) scale(1.0)';
            cursor.style.background = 'rgba(249,115,22,0.7)';
        });
    }
    """
    page.evaluate(script)

def smooth_move_and_click(page, locator_or_selector, delay=0.5):
    try:
        if isinstance(locator_or_selector, str):
            loc = page.locator(locator_or_selector).first
        else:
            loc = locator_or_selector.first
            
        if not loc.is_visible():
            return
            
        try:
            loc.scroll_into_view_if_needed(timeout=2000)
        except Exception:
            pass
            
        box = loc.bounding_box()
        if box:
            target_x = box['x'] + box['width'] / 2
            target_y = box['y'] + box['height'] / 2
            page.mouse.move(target_x, target_y, steps=8)
        page.wait_for_timeout(int(delay * 400))
        loc.click(timeout=3000)
        page.wait_for_timeout(int(delay * 800))
    except Exception as e:
        print(f"Notice during click: {e}")
