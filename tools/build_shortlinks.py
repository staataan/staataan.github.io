# Builds /tiktok/ and /instagram/ as full copies of the homepage (no redirect,
# because TikTok's in-app browser blocks pages reached through a redirect).
# Run after every change to index.html:  python3 tools/build_shortlinks.py
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "index.html").read_text(encoding="utf-8")
for name in ["tiktok", "instagram"]:
    html = src
    head = '<base href="/">\n<meta name="robots" content="noindex, follow">\n'
    html = html.replace("<head>", "<head>\n" + head, 1)
    html = re.sub(r'href="#', f'href="/{name}/#', html)
    out = root / name / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(root))
