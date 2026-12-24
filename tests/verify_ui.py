#!/usr/bin/env python3
"""Playwright verification for WeChat-fakechat UI & dual watermark round-trip."""
import http.server
import os
import socketserver
import threading
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

WWW_DIR = Path(__file__).resolve().parent.parent / "app/src/main/assets/www"
OUT_DIR = Path(__file__).resolve().parent / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WWW_DIR), **kwargs)

    def log_message(self, format, *args):
        pass


def main():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
        page.on("console", lambda msg: errors.append(f"CONSOLE {msg.type}: {msg.text}") if msg.type == "error" else None)

        page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
        page.wait_for_timeout(400)

        # 1. Disclaimer gate screenshot
        page.screenshot(path=str(OUT_DIR / "01_disclaimer.png"))
        page.check("#dg-check")
        page.click("#dg-accept")
        page.wait_for_timeout(300)

        # 2. Main Chat List (Pinned + Collapsed Pinned + Subscription Folder + Folded Chats)
        page.screenshot(path=str(OUT_DIR / "02_chats_list.png"))

        # Test expanding collapsed pinned chat strip
        if page.locator(".pinned-collapse-row").count() > 0:
            page.locator(".pinned-collapse-row").click()
            page.wait_for_timeout(200)
            page.screenshot(path=str(OUT_DIR / "02b_chats_expanded_pinned.png"))

        # 3. Chat Room (Private: Alice with voice, transfer, quote, recall)
        page.locator(".chat-row", has_text="陈小雨").click()
        page.wait_for_timeout(350)
        page.screenshot(path=str(OUT_DIR / "03_chat_room_private.png"))

        # 4. Long-press context menu on a message (right-click trigger)
        page.locator(".msg-hit-target").first.click(button="right")
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT_DIR / "04_msg_context_menu.png"))
        page.click("#ctx-backdrop")
        page.wait_for_timeout(150)

        # 5. Export Canvas & verify BOTH visible & invisible LSB watermark round-trip!
        result = page.evaluate("""async () => {
            const chat = window.WxStore.getChat('chat_alice');
            const state = window.WxStore.getState();
            const { canvas, payload } = await window.WxExport.renderChatToCanvas(chat, state);
            const ctx = canvas.getContext('2d');
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const extracted = window.WxWatermark.extractLsbFromImageData(imgData);
            return {
                payload,
                extracted,
                dataUrl: canvas.toDataURL('image/png'),
                w: canvas.width,
                h: canvas.height,
            };
        }""")
        assert result["extracted"]["found"], f"LSB watermark NOT found: {result['extracted']}"
        assert result["extracted"]["crcValid"], f"LSB watermark CRC failed: {result['extracted']}"
        assert result["extracted"]["payload"] == result["payload"], "LSB payload mismatch!"
        png_bytes = base64.b64decode(result["dataUrl"].split(",")[1])
        (OUT_DIR / "05_exported_watermarked_chat.png").write_bytes(png_bytes)
        print(f"OK LSB watermark verified ({result['w']}x{result['h']}): {result['payload']}")

        # Pop back and open Group Chat (Work Group with 7-member collage, link card, names)
        page.click("#cr-back")
        page.wait_for_timeout(250)
        page.locator(".chat-row", has_text="相亲相爱一家人").click()
        page.wait_for_timeout(300)
        page.screenshot(path=str(OUT_DIR / "06_chat_room_group.png"))
        page.click("#cr-back")
        page.wait_for_timeout(250)

        # 6. Official Account Folder (订阅号消息)
        page.locator(".chat-row", has_text="订阅号消息").click()
        page.wait_for_timeout(350)
        page.screenshot(path=str(OUT_DIR / "07_official_folder.png"))
        page.click("#oa-back")
        page.wait_for_timeout(250)

        # 7. Folded Chats Page (折叠的聊天)
        page.locator(".chat-row", has_text="折叠的聊天").click()
        page.wait_for_timeout(300)
        page.screenshot(path=str(OUT_DIR / "08_folded_chats.png"))
        page.click("#fp-back")
        page.wait_for_timeout(250)

        # 8. Contacts, Discover, Me Tabs
        page.click('[data-tab="contacts"]')
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT_DIR / "09_contacts.png"))

        page.click('[data-tab="discover"]')
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT_DIR / "10_discover.png"))

        page.click('[data-tab="me"]')
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT_DIR / "11_me_tab.png"))

        # 9. Bulk Generator Modal
        page.locator(".wx-cell", has_text="批量生成聊天").click()
        page.wait_for_timeout(300)
        page.screenshot(path=str(OUT_DIR / "12_bulk_modal.png"))
        page.click("#modal-close-btn")
        page.wait_for_timeout(200)

        # 10. Settings / Watermark Enforcement
        page.locator(".wx-cell", has_text="设置与免责声明").click()
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT_DIR / "13_settings_watermark.png"))

        browser.close()

    httpd.shutdown()
    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print("  ", e)
        raise SystemExit(1)
    print("ALL PLAYWRIGHT CHECKS PASSED (0 console/page errors).")


if __name__ == "__main__":
    main()
