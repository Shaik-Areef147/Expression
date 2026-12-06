"""Make the transparent cut-out used for the drone-dot portrait from ANY photo.

    pip install opencv-python-headless numpy
    python tools/make_cutout.py my_photo.jpg            # -> static/img/bindu_cutout.png
    python tools/make_cutout.py my_photo.jpg --crop 280,560,1400,2091   # x0,y0,x1,y1 (optional)

Tip: put the face roughly in the middle of the picture. If the cut-out is not perfect, no worries –
the site also works with a plain photo (static/img/bindu.jpg) using a soft oval mask.
"""
import argparse, os
import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("photo")
ap.add_argument("--crop", help="x0,y0,x1,y1 crop box in pixels")
ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "static", "img", "bindu_cutout.png"))
a = ap.parse_args()

im = cv2.imread(a.photo)
if im is None:
    raise SystemExit("Cannot read photo")
if a.crop:
    x0, y0, x1, y1 = map(int, a.crop.split(","))
    im = im[y0:y1, x0:x1]
h0, w0 = im.shape[:2]
sc = 1000.0 / max(h0, w0)
if sc < 1:
    im = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
h, w = im.shape[:2]

mask = np.full((h, w), cv2.GC_BGD, np.uint8)
probable = np.zeros((h, w), np.uint8)
cv2.ellipse(probable, (w // 2, int(h * .60)), (int(w * .50), int(h * .46)), 0, 0, 360, 255, -1)
mask[probable > 0] = cv2.GC_PR_BGD
core = np.zeros((h, w), np.uint8)
cv2.ellipse(core, (w // 2, int(h * .60)), (int(w * .30), int(h * .38)), 0, 0, 360, 255, -1)
mask[core > 0] = cv2.GC_PR_FGD
cv2.ellipse(mask, (w // 2, int(h * .42)), (int(w * .12), int(h * .12)), 0, 0, 360, cv2.GC_FGD, -1)
bg = np.zeros((1, 65)); fg = np.zeros((1, 65))
cv2.grabCut(im, mask, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
alpha = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
alpha = cv2.morphologyEx(alpha, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
alpha = cv2.GaussianBlur(alpha, (9, 9), 0)
out = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
out[:, :, 3] = alpha
out = cv2.resize(out, (720, int(h * 720 / w)), interpolation=cv2.INTER_AREA)
cv2.imwrite(a.out, out)
print("saved", os.path.abspath(a.out))
