#!/usr/bin/env python3
"""Assemble index.html from src/. Run: python3 build.py"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
A = SRC / "assets"
read = lambda p: p.read_text(encoding="utf-8")

EXTRA_ICONS = (
    '<symbol id="i-people_i" viewBox="0 0 20 20"><path d="M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0-1a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm6 2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0-1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM2 13.5C2 12.12 3.12 11 4.5 11h6c1.38 0 2.5 1.12 2.5 2.5V14c0 1.9-1.8 4-5.5 4S2 15.9 2 14v-.5Zm1 0V14c0 1.29 1.31 3 4.5 3S12 15.29 12 14v-.5c0-.83-.67-1.5-1.5-1.5h-6c-.83 0-1.5.67-1.5 1.5Zm10.47 3.49c2.73-.16 4.03-1.83 4.03-3.24v-.25c0-1.1-.9-2-2-2h-1.57c.3.29.53.63.68 1h.89c.55 0 1 .45 1 1v.25c0 .9-.96 2.1-3.14 2.24-.24.39-.53.73-.89 1Z"/></symbol>'
)

icons = read(A / "icons.svg").rstrip()
assert icons.endswith("</svg>")
icons = icons[: -len("</svg>")] + EXTRA_ICONS + "</svg>"

body = read(SRC / "body.html").replace("{{TILES}}", read(A / "tiles.html").rstrip()).replace("{{TILES_WS}}", read(A / "tiles-ws.html").rstrip())
js = (read(SRC / "app.js") + "\n" + read(SRC / "guide.js")).replace("{{SEEK_ICON}}", read(A / "seek-icon.txt").strip())

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{read(A / "head-icons.html").rstrip()}
<title>Finance and Operations – Resource setup (prototype)</title>
<style>
{read(A / "base.css").rstrip()}
{read(SRC / "app.css").rstrip()}
{read(SRC / "guide.css").rstrip()}
</style>
{read(A / "whatfix-embed.html").rstrip()}
</head>
<body>
{icons}
{read(A / "splash.html").rstrip()}
{body}
<script>
{js}
</script>
</body>
</html>
"""
(ROOT / "index.html").write_text(html, encoding="utf-8")
print(f"index.html written ({len(html) / 1e6:.2f} MB)")
