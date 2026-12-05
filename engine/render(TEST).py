# -*- coding: utf-8 -*-
"""Deterministic 1920x1080 frame renderer using Chrome/Edge CDP (zero extra browser deps) or Playwright.

Usage:
  python engine/render.py <project>                     Render full video -> renders/raw.mp4
  python engine/render.py <project> --jobs 4            Parallel render + lossless concat
  python engine/render.py <project> --stills 2.5 8.5    Capture PNG stills -> review/s_*.png
  python engine/render.py <project> --sheet [16]        Uniform 16-frame contact sheet -> review/sheet.jpg
  python engine/render.py <project> --sheet 3.5 9 21.5  Contact sheet at specific timestamps
  python engine/render.py <project> --motion 8 10 [12]  Transition strip -> review/motion_8-10.jpg
  python engine/render.py <project> --clip 0 12 [name]  Render partial clip -> renders/<name>.mp4
  python engine/render.py <project> --events            Export audio/events.json
  python engine/render.py <project> --det               Verify out-of-order seek determinism
  python engine/render.py <project> --serve             Start local preview server at http://127.0.0.1:8765/?play
"""
import argparse
import asyncio
import base64
import hashlib
import http.server
import io
import json
import math
import os
import random
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path
from urllib.parse import unquote, urlsplit

ENGINE = Path(__file__).resolve().parent
ASSET_CHUNK_SIZE = 64 * 1024
BROWSER_ARGS = [
    "--headless=new",
    "--disable-lcd-text",
    "--run-all-compositor-stages-before-draw",
    "--force-color-profile=srgb",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-dev-shm-usage",
    "--window-size=1920,1080",
]
if os.name != "nt" and hasattr(os, "geteuid") and os.geteuid() == 0:
    BROWSER_ARGS.append("--no-sandbox")


def find_browser(preference="auto"):
    candidates = []
    if os.name == "nt":
        chrome_paths = [
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("LocalAppData", "")) / "Google/Chrome/Application/chrome.exe",
        ]
        edge_paths = [
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Microsoft/Edge/Application/msedge.exe",
        ]
        if preference == "edge":
            candidates = edge_paths + chrome_paths
        else:
            candidates = chrome_paths + edge_paths
    else:
        for name in ("google-chrome", "chromium", "chromium-browser", "microsoft-edge"):
            found = shutil.which(name)
            if found:
                candidates.append(Path(found))
    for p in candidates:
        if p and p.exists():
            return str(p)
    return None


class Handler(http.server.SimpleHTTPRequestHandler):
    proj = None

    def translate_path(self, path):
        path = unquote(urlsplit(path).path)
        if "\x00" in path or "\\" in path:
            raise PermissionError("Invalid asset path")
        if path.startswith("/engine/"):
            root, relative = ENGINE.resolve(), path[len("/engine/"):]
        else:
            root, relative = self.proj.resolve(), path.lstrip("/") or "index.html"
        target = (root / relative).resolve()
        if not target.is_relative_to(root):
            raise PermissionError("Asset path escapes its root")
        return str(target)

    def send_head(self):
        try:
            return super().send_head()
        except PermissionError:
            self.send_error(403, "Forbidden")
            return None

    def copyfile(self, source, outputfile):
        shutil.copyfileobj(source, outputfile, length=ASSET_CHUNK_SIZE)

    def do_GET(self):
        if urlsplit(self.path).path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


def serve(proj, port=0):
    handler = type("ProjectHandler", (Handler,), {"proj": Path(proj).resolve()})
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_address[1]}/"


def page_url(base_url, lang=None):
    return f"{base_url}?lang={lang}" if lang else base_url


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


_NVENC_AVAILABLE = None


def has_nvenc():
    """Return True only if ffmpeg can actually encode a frame via h264_nvenc on this host."""
    global _NVENC_AVAILABLE
    if _NVENC_AVAILABLE is None:
        try:
            r = subprocess.run(
                ["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.04",
                 "-c:v", "h264_nvenc", "-f", "null", "-"],
                capture_output=True, timeout=8,
            )
            _NVENC_AVAILABLE = (r.returncode == 0)
        except Exception:
            _NVENC_AVAILABLE = False
    return _NVENC_AVAILABLE


def video_encode_args(encoder="auto"):
    use_nvenc = (encoder == "nvenc") or (encoder == "auto" and has_nvenc())
    if use_nvenc:
        return ["-c:v", "h264_nvenc", "-pix_fmt", "yuv420p", "-preset", "p4", "-rc", "vbr", "-cq", "16", "-b:v", "0"]
    return ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "14", "-preset", "medium"]


class CDPPage:
    """Minimal synchronous-looking wrapper over Chrome DevTools Protocol via aiohttp."""

    def __init__(self, url, browser_pref="auto"):
        import aiohttp  # noqa: F401
        self.url = url
        self.browser_pref = browser_pref
        self._loop = asyncio.new_event_loop()
        self._proc = None
        self._tmpdir = None
        self._session = None
        self._ws = None
        self._msg_id = 0
        self._errors = []
        self._loop.run_until_complete(self._start())

    async def _start(self):
        import aiohttp
        exe = find_browser(self.browser_pref)
        if not exe:
            raise RuntimeError("No Chrome or Edge executable found. Install Chrome/Edge or Playwright.")
        port = free_port()
        self._tmpdir = tempfile.TemporaryDirectory(prefix="vks_cdp_")
        cmd = [
            exe,
            *BROWSER_ARGS,
            f"--remote-debugging-port={port}",
            f"--user-data-dir={self._tmpdir.name}",
            "about:blank",
        ]
        self._proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self._session = aiohttp.ClientSession()

        ws_url = None
        deadline = time.time() + 15
        while time.time() < deadline:
            if self._proc.poll() is not None:
                raise RuntimeError(f"Headless browser exited early with code {self._proc.returncode}")
            try:
                async with self._session.get(f"http://127.0.0.1:{port}/json/list", timeout=aiohttp.ClientTimeout(total=1.5)) as resp:
                    targets = await resp.json()
                    for t in targets:
                        if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                            ws_url = t["webSocketDebuggerUrl"]
                            break
                    if ws_url:
                        break
            except Exception:
                await asyncio.sleep(0.15)
        if not ws_url:
            raise RuntimeError("Timed out waiting for Chrome DevTools target")

        self._ws = await self._session.ws_connect(ws_url, max_msg_size=64 * 1024 * 1024)
        await self._call("Page.enable")
        await self._call("Runtime.enable")
        await self._call("Emulation.setDeviceMetricsOverride", {
            "width": 1920,
            "height": 1080,
            "deviceScaleFactor": 1,
            "mobile": False,
        })
        await self._call("Page.navigate", {"url": self.url})

        ready_deadline = time.time() + 60
        while time.time() < ready_deadline:
            state = await self._eval("({ ready: window.READY === true, err: window.READY_ERROR || null })")
            if state and state.get("err"):
                raise RuntimeError(f"Project initialization failed: {state['err']}")
            if state and state.get("ready"):
                break
            if self._errors:
                raise RuntimeError("Page runtime error: " + "; ".join(self._errors[-5:]))
            await asyncio.sleep(0.05)
        else:
            raise RuntimeError("Timed out waiting for window.READY === true")

    async def _call(self, method, params=None):
        self._msg_id += 1
        mid = self._msg_id
        await self._ws.send_json({"id": mid, "method": method, "params": params or {}})
        while True:
            msg = await self._ws.receive_json()
            if "id" in msg and msg["id"] == mid:
                if "error" in msg:
                    raise RuntimeError(f"CDP {method} failed: {msg['error']}")
                return msg.get("result", {})
            if msg.get("method") == "Runtime.exceptionThrown":
                desc = msg.get("params", {}).get("exceptionDetails", {}).get("text", "JS exception")
                self._errors.append(desc)

    async def _eval(self, expr):
        res = await self._call("Runtime.evaluate", {
            "expression": expr,
            "returnByValue": True,
            "awaitPromise": False,
        })
        if "exceptionDetails" in res:
            ex = res["exceptionDetails"]
            raise RuntimeError(ex.get("exception", {}).get("description") or ex.get("text", "JS eval error"))
        return res.get("result", {}).get("value")

    def evaluate(self, expr):
        return self._loop.run_until_complete(self._eval(expr))

    def shot(self, t, fmt="png", quality=96):
        async def _shot():
            await self._eval(f"window.seek({float(t):.6f})")
            params = {"format": "jpeg", "quality": quality} if fmt == "jpeg" else {"format": "png"}
            res = await self._call("Page.captureScreenshot", params)
            return base64.b64decode(res["data"])
        return self._loop.run_until_complete(_shot())

    def close(self):
        async def _close():
            if self._ws is not None:
                await self._ws.close()
            if self._session is not None:
                await self._session.close()
        try:
            self._loop.run_until_complete(_close())
        except Exception:
            pass
        if self._proc and self._proc.poll() is None:
            self._proc.terminate()
            try:
                self._proc.wait(timeout=4)
            except subprocess.TimeoutExpired:
                self._proc.kill()
                try:
                    self._proc.wait(timeout=2)
                except subprocess.TimeoutExpired:
                    pass
        if self._tmpdir:
            try:
                self._tmpdir.cleanup()
            except OSError:
                shutil.rmtree(self._tmpdir.name, ignore_errors=True)
        self._loop.close()


class PlaywrightPage:
    def __init__(self, url, browser_pref="auto"):
        from playwright.sync_api import sync_playwright
        self._ctx = sync_playwright().start()
        launch_args = [a for a in BROWSER_ARGS if a != "--headless=new"]
        launch = {"args": launch_args}
        if browser_pref in ("chrome", "edge"):
            launch["channel"] = "msedge" if browser_pref == "edge" else "chrome"
        self._browser = self._ctx.chromium.launch(**launch)
        self._page = self._browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        self._errors = []
        self._page.on("pageerror", lambda e: self._errors.append(str(e)))
        self._page.goto(url)
        self._page.wait_for_function("window.READY === true || Boolean(window.READY_ERROR)", timeout=60000)
        err = self._page.evaluate("window.READY_ERROR || null")
        if err:
            raise RuntimeError(f"Project init error: {err}")

    def evaluate(self, expr):
        return self._page.evaluate(expr)

    def shot(self, t, fmt="png", quality=96):
        self._page.evaluate("(t) => window.seek(t)", float(t))
        if self._errors:
            raise RuntimeError("; ".join(self._errors[-5:]))
        if fmt == "jpeg":
            return self._page.screenshot(type="jpeg", quality=quality)
        return self._page.screenshot(type="png")

    def close(self):
        try:
            self._browser.close()
        finally:
            self._ctx.stop()


def with_page(proj, fn, backend="auto", browser="auto", lang=None):
    server, url = serve(proj)
    url = page_url(url, lang)
    try:
        use_pw = backend == "playwright"
        if backend == "auto":
            try:
                import playwright  # noqa: F401
                use_pw = True
            except ImportError:
                use_pw = False
        page = PlaywrightPage(url, browser) if use_pw else CDPPage(url, browser)
        try:
            return fn(page)
        finally:
            page.close()
    finally:
        server.shutdown()
        server.server_close()


def timeline(page):
    end, fps = page.evaluate("END"), page.evaluate("FPS")
    if not isinstance(end, (int, float)) or end <= 0 or not isinstance(fps, (int, float)) or fps <= 0:
        raise ValueError(f"Invalid END={end} or FPS={fps}")
    return float(end), float(fps)


def stills(proj, ts, backend="auto", browser="auto", lang=None):
    (proj / "review").mkdir(exist_ok=True)
    tag = f"_{lang}" if lang else ""
    def go(page):
        end, _ = timeline(page)
        for t in ts:
            if not 0 <= t <= end:
                raise ValueError(f"Time {t} out of [0, {end}]")
            (proj / f"review/s{tag}_{t:07.2f}.png").write_bytes(page.shot(t))
    with_page(proj, go, backend, browser, lang)
    print("stills:", len(ts))


def sheet(proj, args, name="sheet", backend="auto", browser="auto", lang=None):
    from PIL import Image, ImageDraw, ImageFont
    (proj / "review").mkdir(exist_ok=True)
    def go(page):
        end, _ = timeline(page)
        if len(args) > 1:
            ts = [float(v) for v in args]
        else:
            count = int(args[0]) if args else 16
            ts = [(i + 0.5) * end / count for i in range(count)]
        cols = 4 if len(ts) > 6 else 2 if len(ts) > 1 else 1
        w = 1920 // cols
        h = w * 9 // 16
        out = Image.new("RGB", (cols * w, math.ceil(len(ts) / cols) * h), (20, 20, 20))
        draw = ImageDraw.Draw(out)
        try:
            font = ImageFont.truetype(str(ENGINE / "fonts/JetBrainsMono.ttf"), 18)
        except OSError:
            font = ImageFont.load_default()
        for i, t in enumerate(ts):
            with Image.open(io.BytesIO(page.shot(t))) as frame:
                thumb = frame.convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
            x, y = (i % cols) * w, (i // cols) * h
            out.paste(thumb, (x, y))
            draw.rectangle([x, y + h - 24, x + 84, y + h], fill=(0, 0, 0))
            draw.text((x + 6, y + h - 22), f"{t:.2f}", font=font, fill=(255, 230, 0))
        dest = proj / f"review/{name}.jpg"
        out.save(dest, quality=92)
        print("sheet:", dest, len(ts))
    with_page(proj, go, backend, browser, lang)


def frames(proj, out, a=0.0, b=None, backend="auto", browser="auto", lang=None, encoder="auto", img_fmt="jpeg"):
    def go(page):
        end, fps = timeline(page)
        bb = end if b is None else min(b, end)
        n0, n1 = round(a * fps), round(bb * fps)
        in_vcodec = "mjpeg" if img_fmt == "jpeg" else "png"
        enc_args = video_encode_args(encoder)
        cmd = [
            "ffmpeg", "-v", "error", "-y",
            "-f", "image2pipe", "-vcodec", in_vcodec, "-framerate", str(fps), "-i", "-",
            *enc_args,
            "-movflags", "+faststart", str(out),
        ]
        ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        try:
            for i in range(n0, n1):
                ff.stdin.write(page.shot(i / fps, fmt=img_fmt, quality=96))
                if (i - n0) % 120 == 0:
                    print(f"  {i - n0}/{n1 - n0}", flush=True)
            ff.stdin.close()
            rc = ff.wait()
            if rc != 0:
                raise RuntimeError(f"ffmpeg exited with code {rc}")
        except BaseException:
            if ff.poll() is None:
                ff.kill()
                ff.wait()
            raise
        print("done", out, f"{bb - a:.2f}s", f"[{enc_args[1]}/{img_fmt}]")
    with_page(proj, go, backend, browser, lang)


def frames_parallel(proj, out, jobs, backend="auto", browser="auto", lang=None, encoder="auto", img_fmt="jpeg"):
    end, fps = with_page(proj, timeline, backend, browser, lang)
    resolved_enc = "nvenc" if (encoder == "nvenc" or (encoder == "auto" and has_nvenc())) else "x264"
    total = round(end * fps)
    cuts = [round(total * i / jobs) for i in range(jobs + 1)]
    parts, procs = [], []
    tag = f"_{lang}" if lang else ""
    for i in range(jobs):
        name = f"_part{tag}_{i:02d}"
        parts.append(proj / f"renders/{name}.mp4")
        cmd = [
            sys.executable, str(Path(__file__).resolve()), str(proj),
            "--clip", repr(cuts[i] / fps), repr(cuts[i + 1] / fps), name,
            "--backend", backend, "--browser", browser,
            "--encoder", resolved_enc, "--format", img_fmt,
        ]
        if lang:
            cmd += ["--lang", lang]
        procs.append(subprocess.Popen(cmd, stdout=subprocess.DEVNULL if i else None))
    if any(p.wait() for p in procs):
        sys.exit("One or more parallel render workers failed")
    lst = proj / f"renders/_parts{tag}.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
         "-c", "copy", "-movflags", "+faststart", str(out)],
        check=True,
    )
    for p in parts + [lst]:
        p.unlink(missing_ok=True)
    print("done", out, f"{end:.2f}s", f"({jobs} workers, {resolved_enc}/{img_fmt})")


def events(proj, backend="auto", browser="auto", lang=None):
    (proj / "audio").mkdir(exist_ok=True)
    def go(page):
        ev = page.evaluate("events()")
        meta = page.evaluate("({ end: END, fps: FPS, meta: META })")
        with open(proj / "audio/events.json", "w", encoding="utf-8") as f:
            json.dump({"end": meta["end"], "fps": meta["fps"], "meta": meta["meta"], "events": ev},
                      f, ensure_ascii=False, indent=2)
        print("events:", len(ev))
    with_page(proj, go, backend, browser, lang)


def det(proj, n=12, backend="auto", browser="auto", lang=None):
    def go(page):
        end, _ = timeline(page)
        r = random.Random(7)
        ts = [round(r.uniform(0, end), 3) for _ in range(n)]
        h1 = {t: hashlib.md5(page.shot(t)).hexdigest() for t in ts}
        order = ts[:]
        r.shuffle(order)
        bad = [t for t in order if hashlib.md5(page.shot(t)).hexdigest() != h1[t]]
        if bad:
            print(f"NOT deterministic at {bad}")
            sys.exit(1)
        print(f"deterministic ({n}/{n} frames identical)")
    with_page(proj, go, backend, browser, lang)


def main():
    parser = argparse.ArgumentParser(description="Vibe Knowledge Studio Renderer")
    parser.add_argument("project", help="Project directory containing film.js")
    parser.add_argument("--serve", action="store_true")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--stills", nargs="+", type=float)
    parser.add_argument("--sheet", nargs="*")
    parser.add_argument("--motion", nargs="+", type=float)
    parser.add_argument("--clip", nargs="+")
    parser.add_argument("--events", action="store_true")
    parser.add_argument("--det", action="store_true")
    parser.add_argument("--jobs", type=int, default=0, help="Worker count (0=auto up to 8)")
    parser.add_argument("--lang", help="Optional language query parameter (e.g. zh or en)")
    parser.add_argument("--backend", default="auto", choices=("auto", "cdp", "playwright"))
    parser.add_argument("--browser", default="auto", choices=("auto", "chrome", "edge"))
    parser.add_argument("--encoder", default="auto", choices=("auto", "nvenc", "x264"))
    parser.add_argument("--format", dest="img_fmt", default="jpeg", choices=("jpeg", "png"))
    args = parser.parse_args()

    jobs = args.jobs if args.jobs > 0 else min(8, max(2, (os.cpu_count() or 4) // 2))

    proj = Path(args.project).resolve()
    if not (proj / "film.js").exists():
        sys.exit(f"Missing film.js in {proj}")
    (proj / "renders").mkdir(exist_ok=True)
    tag = f"_{args.lang}" if args.lang else ""

    if args.serve:
        srv, url = serve(proj, args.port)
        q = f"?play&lang={args.lang}" if args.lang else "?play"
        print("Preview:", url + q, "(Ctrl+C to stop)")
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            srv.shutdown()
    elif args.stills:
        stills(proj, args.stills, args.backend, args.browser, args.lang)
    elif args.sheet is not None:
        sheet(proj, args.sheet, f"sheet{tag}", args.backend, args.browser, args.lang)
    elif args.motion:
        t0, t1 = args.motion[0], args.motion[1]
        n = int(args.motion[2]) if len(args.motion) > 2 else 12
        ts = [repr(round(t0 + (t1 - t0) * k / max(1, n - 1), 3)) for k in range(n)]
        sheet(proj, ts, f"motion{tag}_{t0:g}-{t1:g}", args.backend, args.browser, args.lang)
    elif args.clip:
        t0, t1 = float(args.clip[0]), float(args.clip[1])
        name = args.clip[2] if len(args.clip) > 2 else "_clip"
        frames(proj, proj / f"renders/{name}.mp4", t0, t1, args.backend, args.browser, args.lang, args.encoder, args.img_fmt)
    elif args.events:
        events(proj, args.backend, args.browser, args.lang)
    elif args.det:
        det(proj, 12, args.backend, args.browser, args.lang)
    elif jobs > 1:
        frames_parallel(proj, proj / f"renders/raw{tag}.mp4", jobs, args.backend, args.browser, args.lang, args.encoder, args.img_fmt)
    else:
        frames(proj, proj / f"renders/raw{tag}.mp4", 0.0, None, args.backend, args.browser, args.lang, args.encoder, args.img_fmt)


if __name__ == "__main__":
    main()
