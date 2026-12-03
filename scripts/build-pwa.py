"""Build PWA icons and exact offline asset inventory using the Python standard library."""
from pathlib import Path
import json, math, os, re, struct, zlib
site = Path("_site")
icons = site / "icons"
icons.mkdir(exist_ok=True)
def png(size):
    rows = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            dx, dy = (x + .5 - size/2)/size, (y + .5 - size/2)/size
            r = math.hypot(dx,dy)
            a = math.atan2(dy,dx)
            tooth = math.cos(12*a) > .1
            gear = .145 < r < (.32 if tooth else .265)
            color = (212,175,55) if gear else (11,15,20)
            # A red accent and a light central cross, both inside maskable safe area.
            if r < .095 and (abs(dx) < .019 or abs(dy) < .019):
                color = (246,211,101)
            row.extend(color)
        rows.append(b"\0"+row)
    def chunk(t,d):
        return struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d)&0xffffffff)
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",size,size,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(b"".join(rows),9))+chunk(b"IEND",b"")
for size in (192,512):
    (icons/f"icon-{size}.png").write_bytes(png(size))
rev=os.environ.get("GITHUB_SHA","local-dev")
if not re.fullmatch(r"[A-Za-z0-9-]+",rev):
    raise ValueError("Invalid build revision")
worker=site/"sw.js"
worker.write_text(worker.read_text().replace("__PM_BUILD_ID__",rev),encoding="utf-8")
version=json.loads(Path("package.json").read_text())["version"]
pages=["index.html","matrizes.html","unidade4.html","fundamentos.html","estudos.html"]
for name in pages:
    path=site/name
    html=path.read_text(encoding="utf-8")
    html,count=re.subn(r"LAB / [0-9]+(?:\.[0-9]+)+", "LAB / "+version, html, count=1)
    assert count==1, name+" missing version label"
    html=html.replace("</head>",f'<meta name="pm-release" content="{rev}"></head>',1)
    path.write_text(html,encoding="utf-8")
(site/"release.json").write_text(json.dumps({"version":version,"commit":rev,"pages":pages}),encoding="utf-8")
assets=sorted(p.relative_to(site).as_posix() for p in site.rglob("*") if p.is_file() and p.name not in ("sw.js","precache.json","release.json") and "compiler" not in p.relative_to(site).parts)
required={"index.html","matrizes.html","estudos.html","unidade4.html","fundamentos.html","src/foundations.js","src/precision.js","src/spectral.js","src/spectral-ui.js","src/adaptive.js","src/adaptive-ui.js","src/unit4.js","src/c-runtime.js","src/c-runtime-worker.js","enhancements.js","katex.min.css","manifest.webmanifest","src/academy.js","src/pwa.js","src/vault.js","icons/icon-192.png","icons/icon-512.png"}
assert required.issubset(assets), required-set(assets)
assert any(p.startswith("fonts/") for p in assets)
(site/"precache.json").write_text(json.dumps(assets),encoding="utf-8")
print(f"Offline inventory: {len(assets)} assets, revision {rev}")
