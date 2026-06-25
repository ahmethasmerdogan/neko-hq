#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NEKO HQ — Claude CLI'yi canli, buyuk ve tatli bir piksel kedi kafesine baglar.

Her Claude oturumu = bir ajan = bir kedi. Soru sordukca / araclar calistikca
kediler calisir; sessizlikte uyurlar. Kedi isimleri ve kurkleri
~/.neko-hq/config.json'dan ozellestirilebilir.

Tek komut (kurulum + baslat + tarayicida ac):
    python3 neko_hq.py

Diger:
    python3 neko_hq.py --install     # sadece hook'lari kur (Claude acilinca oto-acilma)
    python3 neko_hq.py --serve       # sadece sunucu (hook kurmadan)
    python3 neko_hq.py --uninstall   # hook'lari kaldir
    python3 neko_hq.py --port 4321
    python3 neko_hq.py --no-open

Gereksinim: Python 3.7+ (yalnizca standart kutuphane). macOS / Linux / Warp.
Cikis: Ctrl+C
"""

import os
import sys
import json
import time
import re
import shutil
import shlex
import argparse
import threading
import subprocess
import webbrowser
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BASE = os.path.dirname(os.path.abspath(__file__))
SELF = os.path.abspath(__file__)
PY = sys.executable or "python3"

HOME = os.path.expanduser("~")
APP_DIR = os.path.join(HOME, ".neko-hq")
LOG = os.path.join(APP_DIR, "activity.log")
CONFIG = os.path.join(APP_DIR, "config.json")
PORTFILE = os.path.join(APP_DIR, "port")
PIDFILE = os.path.join(APP_DIR, "server.pid")
SETTINGS = os.path.join(HOME, ".claude", "settings.json")
MARK = "# neko-hq"

# ------------------------------------------------------------------ config
DEFAULT_FURS = [
    {"F": "#f0a64b", "d": "#d4842f", "l": "#ffc878", "B": "#fce3c2", "I": "#f3a9bb", "N": "#e07a92", "iris": "#caa24a", "s": "#d4842f"},
    {"F": "#9aa3b2", "d": "#7c8698", "l": "#bcc4d2", "B": "#e6ebf2", "I": "#f3a9bb", "N": "#d97f96", "iris": "#6fae9a", "s": "#7c8698"},
    {"F": "#3a3e48", "d": "#272b34", "l": "#565b6b", "B": "#f1f2f4", "I": "#e79aa8", "N": "#d97f96", "iris": "#6cae6a", "s": None},
    {"F": "#efe6d3", "d": "#d6ccb4", "l": "#fbf6ea", "B": "#fffaf0", "I": "#f3a9bb", "N": "#e07a92", "iris": "#caa24a", "s": "#d6ccb4"},
    {"F": "#e8c88f", "d": "#c79a55", "l": "#f7e2b0", "B": "#fff7ea", "I": "#f3a9bb", "N": "#e07a92", "iris": "#7faf6a", "s": "#9a6b3a"},
    {"F": "#33343c", "d": "#23242b", "l": "#4e4f5a", "B": "#caccd4", "I": "#e79aa8", "N": "#d97f96", "iris": "#9bd06a", "s": None},
]
DEFAULT_CFG = {
    "office_name": "NEKO HQ",
    "max_cats": 8,
    "names": ["Pamuk", "Zeytin", "Boncuk", "Şanslı", "Mırnav", "Duman", "Tarçın", "Karamel"],
    "furs": DEFAULT_FURS,
}
_cfg_cache = {"mtime": None, "data": DEFAULT_CFG}


def ensure_config():
    os.makedirs(APP_DIR, exist_ok=True)
    if not os.path.exists(CONFIG):
        with open(CONFIG, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_CFG, f, indent=2, ensure_ascii=False)
            f.write("\n")


def load_cfg():
    try:
        st = os.stat(CONFIG)
    except OSError:
        return DEFAULT_CFG
    if _cfg_cache["mtime"] == st.st_mtime:
        return _cfg_cache["data"]
    try:
        with open(CONFIG, "r", encoding="utf-8") as f:
            data = json.load(f)
        merged = dict(DEFAULT_CFG)
        for k, v in data.items():
            if v:
                merged[k] = v
        if not merged.get("furs"):
            merged["furs"] = DEFAULT_FURS
        if not merged.get("names"):
            merged["names"] = DEFAULT_CFG["names"]
        _cfg_cache["mtime"] = st.st_mtime
        _cfg_cache["data"] = merged
        return merged
    except Exception:
        return DEFAULT_CFG


# ------------------------------------------------------------------ activity store
TOOL_TASKS = {
    "Bash": "terminalde komut çalışıyor",
    "Read": "dosya okunuyor",
    "Edit": "kod yazılıyor",
    "Write": "kod yazılıyor",
    "MultiEdit": "kod düzenleniyor",
    "NotebookEdit": "defter güncelleniyor",
    "Grep": "kodda aranıyor",
    "Glob": "dosyalar taranıyor",
    "WebSearch": "web’de araştırılıyor",
    "WebFetch": "sayfa getiriliyor",
    "Task": "alt-ajan görevlendirildi",
    "TodoWrite": "görev listesi yazılıyor",
}


def srv_headline(ev, tool, pr):
    if pr:
        return "yeni görev geldi!"
    if ev in ("Stop", "StopFailure", "SubagentStop"):
        return "iş tamamlandı, kediler nefes alıyor"
    t = TOOL_TASKS.get(tool)
    if t:
        return t
    if tool:
        return str(tool) + " çalışıyor"
    return "kafe sakin — kediler uyukluyor"


class Store:
    def __init__(self, path):
        self.path = path
        self.offset = 0
        self.buf = b""
        self.sessions = {}
        self.glob = []
        self.counter = 0

    def poll(self, now):
        try:
            st = os.stat(self.path)
        except OSError:
            return
        if st.st_size < self.offset:
            self.offset = 0
            self.buf = b""
        if st.st_size != self.offset:
            try:
                with open(self.path, "rb") as f:
                    f.seek(self.offset)
                    data = f.read()
                    self.offset = f.tell()
                self.buf += data
                parts = self.buf.split(b"\n")
                self.buf = parts.pop()
                for ln in parts:
                    self._parse(ln, now)
            except OSError:
                pass

    def _parse(self, ln, now):
        if not ln.strip():
            return
        s = ln.decode("utf-8", "ignore")
        ts = now
        rest = s
        sp = s.find(" ")
        if sp > 0 and s[:sp].isdigit():
            try:
                ts = int(s[:sp])
            except ValueError:
                ts = now
            rest = s[sp + 1:]
        sid = ev = tool = None
        try:
            d = json.loads(rest)
            sid = d.get("session_id")
            ev = d.get("hook_event_name")
            tool = d.get("tool_name")
        except Exception:
            m = re.search(r'"session_id"\s*:\s*"([^"]+)"', rest)
            sid = m.group(1) if m else None
            m = re.search(r'"hook_event_name"\s*:\s*"([^"]+)"', rest)
            ev = m.group(1) if m else None
            m = re.search(r'"tool_name"\s*:\s*"([^"]+)"', rest)
            tool = m.group(1) if m else None
        sid = sid or "default"
        sess = self.sessions.get(sid)
        if sess is None:
            sess = {"first": ts, "slot": self.counter, "events": []}
            self.counter += 1
            self.sessions[sid] = sess
        sess["events"].append((ts, ev or "?", tool))
        self.glob.append((ts, ev or "?", tool))

    def prune(self, now):
        for sid in list(self.sessions):
            evs = [e for e in self.sessions[sid]["events"] if e[0] >= now - 130]
            if not evs:
                del self.sessions[sid]
            else:
                self.sessions[sid]["events"] = evs
        self.glob = [e for e in self.glob if e[0] >= now - 60]

    def agents(self, now, cfg):
        names = cfg["names"]
        furs = cfg["furs"]
        maxc = int(cfg.get("max_cats", 8))
        out = []
        for sid, sess in sorted(self.sessions.items(), key=lambda kv: (kv[1]["first"], kv[0])):
            evs = sess["events"]
            if not evs or evs[-1][0] < now - 130:
                continue
            busy = max(0, min(5, sum(1 for e in evs if e[0] >= now - 8)))
            tool = None
            for ts, ev, tl in evs:
                if ts >= now - 5 and tl:
                    tool = tl
            slot = sess["slot"]
            out.append({"name": names[slot % len(names)],
                        "fur": furs[slot % len(furs)],
                        "busy": busy, "tool": tool})
            if len(out) >= maxc:
                break
        return out

    def headline_prompt(self, now):
        pr = any(ev == "UserPromptSubmit" and ts >= now - 4 for ts, ev, _ in self.glob)
        best = None
        for ts, ev, tool in self.glob:
            if ts >= now - 5 and (best is None or ts >= best[0]):
                best = (ts, ev, tool)
        ev, tool = (best[1], best[2]) if best else (None, None)
        return srv_headline(ev, tool, pr), pr


store = Store(LOG)
slock = threading.Lock()


def state_json():
    now = time.time()
    cfg = load_cfg()
    with slock:
        store.poll(now)
        store.prune(now)
        agents = store.agents(now, cfg)
        hl, pr = store.headline_prompt(now)
    busy = max([a["busy"] for a in agents], default=0)
    return {"office": cfg.get("office_name", "NEKO HQ"), "agents": agents,
            "headline": hl, "prompt": bool(pr), "busy": busy, "now": now}


# ------------------------------------------------------------------ hooks
HOOK_CMD = ('mkdir -p "$HOME/.neko-hq" && '
            '{ printf \'%s \' "$(date +%s)"; cat | tr -d \'\\n\'; printf \'\\n\'; } '
            '>> "$HOME/.neko-hq/activity.log" ' + MARK)
LAUNCH_CMD = shlex.quote(PY) + " " + shlex.quote(SELF) + " --ensure " + MARK

OURS = [
    ("UserPromptSubmit", HOOK_CMD, False),
    ("PreToolUse", HOOK_CMD, True),
    ("Stop", HOOK_CMD, False),
    ("SubagentStop", HOOK_CMD, False),
    ("SessionStart", LAUNCH_CMD, False),
]


def _block(cmd, needs):
    if needs:
        return {"matcher": "", "hooks": [{"type": "command", "command": cmd}]}
    return {"hooks": [{"type": "command", "command": cmd}]}


def _event_has_ours(lst):
    for b in lst:
        for h in b.get("hooks", []):
            if MARK in (h.get("command") or ""):
                return True
    return False


def _load_settings():
    if not os.path.exists(SETTINGS):
        return {}
    try:
        with open(SETTINGS, "r", encoding="utf-8") as f:
            txt = f.read().strip()
            return json.loads(txt) if txt else {}
    except Exception as e:
        print("UYARI: %s okunamadı (%s)." % (SETTINGS, e))
        return None


def _save_settings(data):
    os.makedirs(os.path.dirname(SETTINGS), exist_ok=True)
    if os.path.exists(SETTINGS):
        shutil.copyfile(SETTINGS, SETTINGS + ".bak")
    with open(SETTINGS, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")


def install_hooks():
    data = _load_settings()
    if data is None:
        print("• Hook kurulumu atlandı (ayar dosyası okunamadı).")
        return
    hooks = data.setdefault("hooks", {})
    added = 0
    for ev, cmd, needs in OURS:
        lst = hooks.setdefault(ev, [])
        if not _event_has_ours(lst):
            lst.append(_block(cmd, needs))
            added += 1
    if added == 0:
        print("• Hook'lar zaten kurulu.")
        return
    _save_settings(data)
    print("• Hook'lar kuruldu (%d olay). Yedek: %s.bak" % (added, SETTINGS))
    print("  Claude Code açıksa yeniden başlat (ya da içinde /hooks ile doğrula).")
    print("  Artık Claude'u her açtığında kafe otomatik açılır.")


def remove_hooks():
    data = _load_settings()
    if data is None or "hooks" not in data:
        print("Kaldırılacak hook bulunamadı.")
        return
    hooks = data["hooks"]
    removed = 0
    for ev, _, _ in OURS:
        if ev not in hooks:
            continue
        new = [b for b in hooks[ev] if not _event_has_ours([b])]
        removed += len(hooks[ev]) - len(new)
        if new:
            hooks[ev] = new
        else:
            del hooks[ev]
    if not hooks:
        data.pop("hooks", None)
    if removed == 0:
        print("Kaldırılacak NEKO HQ hook'u bulunamadı.")
        return
    _save_settings(data)
    print("NEKO HQ hook'ları kaldırıldı (%d)." % removed)


# ------------------------------------------------------------------ web server
STATIC = {
    "/": ("office.html", "text/html; charset=utf-8"),
    "/index.html": ("office.html", "text/html; charset=utf-8"),
    "/engine.js": ("engine.js", "application/javascript; charset=utf-8"),
}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(body)
        except Exception:
            pass

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/state":
            self._send(200, json.dumps(state_json()).encode("utf-8"), "application/json")
            return
        if path in STATIC:
            fn, ctype = STATIC[path]
            try:
                with open(os.path.join(BASE, fn), "rb") as f:
                    self._send(200, f.read(), ctype)
            except OSError:
                self._send(404, b"missing file", "text/plain; charset=utf-8")
            return
        if path == "/favicon.ico":
            self._send(204, b"", "image/x-icon")
            return
        self._send(404, b"not found", "text/plain; charset=utf-8")


def server_alive(port):
    try:
        with urllib.request.urlopen("http://127.0.0.1:%d/state" % port, timeout=0.5) as r:
            return r.status == 200
    except Exception:
        return False


def read_port():
    try:
        with open(PORTFILE, "r") as f:
            return int(f.read().strip())
    except Exception:
        return None


def start_server(port):
    last = None
    for prt in range(port, port + 12):
        try:
            return ThreadingHTTPServer(("127.0.0.1", prt), Handler), prt
        except OSError as e:
            last = e
    raise last


def serve(port, open_browser):
    ensure_config()
    os.makedirs(APP_DIR, exist_ok=True)
    try:
        open(LOG, "w").close()  # fresh office each launch
    except OSError:
        pass
    httpd, prt = start_server(port)
    try:
        with open(PORTFILE, "w") as f:
            f.write(str(prt))
        with open(PIDFILE, "w") as f:
            f.write(str(os.getpid()))
    except OSError:
        pass
    url = "http://127.0.0.1:%d/" % prt
    print("• Kafe hazır: %s" % url)
    print("• Warp'ta başka bir panede 'claude' çalıştır, soru sor — kediler canlanır.")
    print("• Durdurmak için Ctrl+C.")
    if open_browser:
        try:
            webbrowser.open(url)
        except Exception:
            pass
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nKapatılıyor…")
    finally:
        httpd.server_close()
        for f in (PORTFILE, PIDFILE):
            try:
                os.remove(f)
            except OSError:
                pass


def ensure(port):
    """SessionStart hook bunu çağırır: sunucu yoksa arka planda başlat."""
    prt = read_port() or port
    if server_alive(prt):
        return
    args = [PY, SELF, "--serve", "--port", str(port)]
    if os.environ.get("NEKO_HQ_NO_OPEN"):
        args.append("--no-open")
    try:
        out = open(os.path.join(APP_DIR, "server.out"), "a")
    except OSError:
        out = subprocess.DEVNULL
    try:
        subprocess.Popen(args, stdout=out, stderr=subprocess.STDOUT,
                         start_new_session=True, close_fds=True)
    except Exception as e:
        print("ensure: sunucu başlatılamadı:", e)


def main():
    ap = argparse.ArgumentParser(description="NEKO HQ — Claude CLI piksel kedi kafesi")
    ap.add_argument("--port", type=int, default=4317)
    ap.add_argument("--no-open", action="store_true")
    ap.add_argument("--install", action="store_true", help="sadece hook'ları kur")
    ap.add_argument("--serve", action="store_true", help="sadece sunucu (hook kurmadan)")
    ap.add_argument("--ensure", action="store_true", help="sunucu yoksa arka planda başlat")
    ap.add_argument("--uninstall", action="store_true", help="hook'ları kaldır")
    args = ap.parse_args()

    if args.uninstall:
        print("=== NEKO HQ ===")
        remove_hooks()
        return
    if args.ensure:
        ensure(args.port)
        return
    if args.install:
        print("=== NEKO HQ ===")
        ensure_config()
        install_hooks()
        print("• İstersen şimdi kafeyi aç: python3 neko_hq.py --serve")
        return
    if args.serve:
        serve(args.port, not args.no_open)
        return

    # default: kur + başlat + aç
    print("=== NEKO HQ ===")
    ensure_config()
    install_hooks()
    serve(args.port, not args.no_open)


if __name__ == "__main__":
    main()
