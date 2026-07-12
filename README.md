<div align="center">

# 🐾 NEKO HQ

**A live pixel-art cat cafe for your Claude Code sessions — every session becomes a cat that types, reads and runs commands while it works, and curls up to nap when the desk goes quiet.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Python 3.7+](https://img.shields.io/badge/python-3.7%2B-blue.svg)
![Platform: macOS · Linux](https://img.shields.io/badge/platform-macOS%20%C2%B7%20Linux-lightgrey.svg)
![Dependencies: none](https://img.shields.io/badge/dependencies-stdlib%20only-brightgreen.svg)

**English** · [Türkçe](README.tr.md)

</div>

---

## What is this?

NEKO HQ turns the [Claude Code](https://claude.com/claude-code) CLI into a cozy, animated pixel-art cat cafe you can watch while you work.

Each Claude session is one agent, and each agent is one cat at its own little desk. When you send a prompt or Claude runs a tool, the matching cat springs to life — typing at a laptop, poring over a book, or clacking at a terminal. When nothing is happening, the cats simply sleep. Run several `claude` sessions at once and the cafe fills up with a cat for each one, name tag and all.

Under the hood it is deliberately tiny: a single Python script (standard library only) installs Claude Code hooks, runs a small local bridge on `127.0.0.1`, and serves a browser page that renders the cafe on an HTML5 canvas.

## Features

- 🐱 **A cat per agent** — every Claude session opens its own named cat at its own desk.
- 🎬 **Live activity** — cats type, read or work a terminal based on the tool Claude just used, and sleep when idle.
- 🎨 **Customizable** — cat names and fur palettes live in `~/.neko-hq/config.json` and reload live, no restart needed.
- 🚀 **Auto-open** — once installed, the cafe opens itself in the background every time you start a `claude` session.
- ☕ **A big, cozy scene** — sunny windows, a cake counter with an espresso machine, a cat tree, a chalkboard, bunting and a rug.
- 🔒 **Local & private** — the bridge listens on `127.0.0.1` only; logs and config stay in `~/.neko-hq/` and nothing leaves your machine.
- 🪶 **Zero dependencies** — pure Python standard library. Works on macOS, Linux and Warp.

## Requirements

- Python 3.7+ (standard library only — nothing to `pip install`)
- [Claude Code](https://claude.com/claude-code) CLI
- macOS or Linux (great alongside a split pane in [Warp](https://www.warp.dev/))

## Install & run

The first command does everything:

```bash
git clone https://github.com/ahmethasmerdogan/neko-hq.git
cd neko-hq
python3 neko_hq.py
```

That single run will:

1. Install the Claude Code hooks into `~/.claude/settings.json` (it makes a `.bak` backup first, is idempotent, and leaves your existing settings intact).
2. Start the local bridge server (bound to `127.0.0.1` only).
3. Open the cafe in your browser, e.g. `http://127.0.0.1:4317/`.

> If Claude Code is already running, restart it once so the hooks load (or verify them with `/hooks` inside Claude).

Prefer to grab just the runtime files without cloning? The three files below are all you need:

```bash
mkdir neko-hq && cd neko-hq
base=https://raw.githubusercontent.com/ahmethasmerdogan/neko-hq/main
curl -fsSLO $base/neko_hq.py && curl -fsSLO $base/office.html && curl -fsSLO $base/engine.js
python3 neko_hq.py
```

## Auto-open on every session

After the first install, the cafe opens automatically **whenever a `claude` session starts**. A `SessionStart` hook runs `neko_hq.py --ensure`, which quietly starts the server in the background if it is not already up (and does nothing if it is). So you only ever need to run `python3 neko_hq.py` once to wire everything up.

To install only the hooks (set up auto-open) without opening a server in the foreground:

```bash
python3 neko_hq.py --install
```

## Using it in Warp

1. In one pane, run `python3 neko_hq.py` (or just start Claude and let it auto-open).
2. Split the pane and run `claude` in the other side.
3. Ask a question or let Claude work — the cats come alive on the side screen. Open multiple `claude` panes and each becomes its own cat.

## Customization — `~/.neko-hq/config.json`

This file is created on first run. Edit and save it and the changes apply **live** (no need to restart the server):

```jsonc
{
  "office_name": "My Cafe",          // title shown at the top
  "max_cats": 8,                      // maximum number of cats
  "names": ["Pamuk", "Zeytin", ...], // names handed to cats in order
  "furs": [ { "F": "#f0a64b", ... } ] // fur palettes (assigned in order)
}
```

Each fur palette has these fields: `F` main color, `d` shadow, `l` highlight, `B` chest/belly (light), `I` inner ear (pink), `N` nose, `iris` eye color, and `s` tabby stripe color (`null` = no stripes). As new cats appear, the next name and fur in the list are assigned; when a list runs out, it wraps around to the start.

> A copy of the default configuration ships in the repo as [`config.json`](config.json) for reference. The live config the app actually reads lives at `~/.neko-hq/config.json`.

## Options

```bash
python3 neko_hq.py                 # install + start + open the browser
python3 neko_hq.py --install       # install hooks only (auto-open)
python3 neko_hq.py --serve         # server only (no hook install)
python3 neko_hq.py --no-open       # don't open the browser
python3 neko_hq.py --port 4321     # custom port (default 4317; if busy,
                                   #   it automatically tries the next 12)
python3 neko_hq.py --uninstall     # remove the hooks
```

## How it works

Claude Code's **hooks** feature runs a small command on each event (prompt submitted, before a tool runs, stop, session start). NEKO HQ's hooks append each activity event — tagged with its `session_id` — to `~/.neko-hq/activity.log`. The local bridge reads that log and publishes it as JSON at `/state`.

The cafe page in your browser polls `/state` and turns every session into its own cat: that session's most recent tool decides the cat's pose (typing, reading, or terminal), and when there is no recent activity the cat sleeps. If the browser can't reach the bridge, the page falls back to a self-contained demo animation (shown with a grey connection dot).

The moving parts:

| File | Role |
| --- | --- |
| `neko_hq.py` | Hook installer, local `127.0.0.1` bridge server, and activity-log parser. |
| `engine.js` | The pixel-art rendering engine (`NEKO.start(canvas, overlay, getState)`) that draws the cafe and every cat. |
| `office.html` | The browser page: polls `/state`, shows the connection/activity status bar, and hosts the canvas. |
| `config.json` | A reference copy of the default names and fur palettes. |

## Privacy

The server listens on `127.0.0.1` (localhost) only; the log and config stay on your machine in `~/.neko-hq/`. Nothing is sent anywhere. The activity log is reset on every launch, so each session starts with a fresh cafe.

## Troubleshooting

- **Cats always sleeping / no cats:** the hooks may not be loaded. Check with `/hooks` inside Claude, and restart Claude Code if needed.
- **Is the log flowing?** `tail -f ~/.neko-hq/activity.log`.
- **Grey connection dot (demo mode):** is the server running, and did the browser open the right port?
- **Auto-open didn't happen:** if you moved `neko_hq.py`, the hook points at the old path — re-run `python3 neko_hq.py --install`.
- **Port in use:** pass a different port with `--port`.

## Uninstall

```bash
python3 neko_hq.py --uninstall      # remove the hooks (the .bak backup stays)
rm -rf ~/.neko-hq                    # delete the log + config (optional)
```

## License

MIT — see [LICENSE](LICENSE).

Inspired by projects like PixelHQ, pixel-agents and claude-office.

---

<div align="center">

Built with [Claude Code](https://claude.com/claude-code).

</div>
