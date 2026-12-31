"""Pictures for the last scene: the app's own SF9 PDF as ink on paper, a woven mat (banig) and the light from a window."""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

V = Path(__file__).resolve().parents[2]; TEX = V / "public" / "tex"; PDF = V / "data" / "sf9-maria.pdf"
rng = np.random.default_rng(91)

def pdf(dpi, out, box=None):
    args = ["pdftoppm", "-r", str(dpi), "-png", "-singlefile"]
    if box: x, y, w, h = [round(v * dpi / 72) for v in box]; args += ["-x", str(x), "-y", str(y), "-W", str(w), "-H", str(h)]
    tmp = V / "out" / "page"; tmp.parent.mkdir(exist_ok=True); subprocess.run(args + [str(PDF), str(tmp)], check=True); im = Image.open(f"{tmp}.png").convert("RGB"); im.save(TEX / out, quality=90); print(out, im.size)

pdf(4096 / 792 * 72, "print.jpg")
pdf(4096 / 232 * 72, "print-detail.jpg", (560, 60, 232, 140))  # the corner with 91, for the close-up

def smooth(n, size, seed):
    r = np.random.default_rng(seed); im = Image.fromarray((r.random((n, n)) * 255).astype("uint8")).resize((size, size), Image.BICUBIC); return np.asarray(im, float) / 255

def mat(size=2048, strips=40):
    """A banig: palm strips woven two over, two under, with a few dyed ones."""
    y, x = np.mgrid[0:size, 0:size].astype(float); w = size / strips; i, j = (x // w).astype(int), (y // w).astype(int); fx, fy = (x % w) / w, (y % w) / w
    over = ((i + j) % 4) < 2  # the upright strip is on top
    straw = np.array([222, 189, 130.]); dye = {3: (176, 58, 46), 4: (176, 58, 46), 11: (56, 110, 82), 18: (214, 143, 32), 19: (214, 143, 32), 26: (56, 110, 82), 33: (176, 58, 46), 34: (176, 58, 46)}
    pal = np.stack([np.array(dye.get(k, straw * (0.93 + 0.13 * rng.random()))) for k in range(strips)]).astype(float)
    grain_v = np.repeat(rng.random((1, size)) * 0.6 + smooth(256, size, 3)[:1] * 0.4, size, 0) * 0.7 + smooth(300, size, 5) * 0.3; grain_h = np.repeat(rng.random((size, 1)) * 0.6 + smooth(256, size, 4)[:, :1] * 0.4, size, 1) * 0.7 + smooth(300, size, 6) * 0.3
    def strip(col, across, along_edge, grain):
        prof = np.clip(np.sin(np.pi * np.clip(across, 0.03, 0.97)), 0, 1) ** 0.42; return pal[col] * (prof * (0.86 + 0.2 * grain) * along_edge)[..., None], prof * along_edge
    # distance to where the top strip dives under the next one
    run_v = ((i + j) % 4 + 0) ; pos_v = ((j + i) % 4 + fy) / 2; pos_h = (((i + j) % 4) - 2 + fx) / 2
    dive = lambda p: 0.62 + 0.38 * np.clip(np.sin(np.pi * np.clip(p, 0, 1)), 0, 1) ** 0.55
    cv, hv = strip(i, fx, dive(pos_v), grain_v); ch, hh = strip(j, fy, dive(pos_h), grain_h)
    rgb = np.where(over[..., None], cv, ch); h = np.where(over, hv, hh); rgb *= (0.9 + 0.2 * smooth(7, size, 9))[..., None]
    Image.fromarray(np.clip(rgb, 0, 255).astype("uint8")).save(TEX / "mat.jpg", quality=90); Image.fromarray(np.clip(h * 255, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.2)).save(TEX / "mat-height.jpg", quality=88); print("mat", size)

def window(size=1024):
    im = Image.new("L", (size, size), 0); d = ImageDraw.Draw(im); m = 70; pw, ph = (size - 2 * m) / 2, (size - 2 * m) / 3
    for a in range(2):
        for b in range(3): d.rectangle([m + a * pw + 16, m + b * ph + 16, m + (a + 1) * pw - 16, m + (b + 1) * ph - 16], fill=255)
    im.filter(ImageFilter.GaussianBlur(9)).save(TEX / "window.jpg", quality=92)
    lv = Image.new("L", (size, size), 255); d = ImageDraw.Draw(lv); r = np.random.default_rng(12)
    for x0, y0, ang in ((-40, 90, 0.42), (-60, 420, 0.16), (180, -80, 0.95), (620, -60, 1.25), (-80, 760, -0.10)):
        x, y = x0, y0
        for k in range(8):
            x += np.cos(ang) * 78; y += np.sin(ang) * 78; ang += r.uniform(-0.10, 0.12); side = 1 if k % 2 else -1
            a = ang + side * r.uniform(0.55, 0.95); L, W = r.uniform(150, 215), r.uniform(26, 38); pts = [(s * L, W * np.sin(np.pi * s ** 0.8)) for s in np.linspace(0, 1, 18)]; pts += [(px, -py) for px, py in reversed(pts)]
            d.polygon([(x + px * np.cos(a) - py * np.sin(a), y + px * np.sin(a) + py * np.cos(a)) for px, py in pts], fill=62); d.line([x, y, x - np.cos(ang) * 78, y - np.sin(ang) * 78], fill=80, width=7)
    lv.filter(ImageFilter.GaussianBlur(9)).save(TEX / "leaves.jpg", quality=92); print("light")

mat(); window()
