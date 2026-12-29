"""The opened building cut free from the ground of its render, so that it stands on the colour of the page (used by pictures.py here and by tools/pictures/floors.py)"""
import numpy as np, cv2
from PIL import Image
def free(src, ratio, w, paper=(242, 238, 227), pad=.03, alpha=False):
    """ratio None = the whole frame of the render, uncropped (the floors of the website lie exactly over each other); alpha = on nothing instead of on the paper"""
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]; g0 = np.median(np.concatenate([a[:14].reshape(-1, 3), a[-14:].reshape(-1, 3), a[:, :14].reshape(-1, 3), a[:, -14:].reshape(-1, 3)]), 0)
    d = np.abs(a - g0).max(2); near = (d < 13).astype(np.uint8); lab = cv2.connectedComponents(near, connectivity=4)[1]; ground = np.isin(lab, np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) & (near > 0)
    # the ground is not quite even: a soft surface through its pixels, divided out
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X = xx / W - .5; Y = yy / H - .5; A = np.stack([np.ones_like(X), X, Y, X * Y, X * X, Y * Y], -1); q = cv2.erode(ground.astype(np.uint8), np.ones((9, 9))) > 0; s = np.random.default_rng(1).choice(np.flatnonzero(q.ravel()), 40000); M = A.reshape(-1, 6)[s]; k = np.array(paper, np.float32); b = np.empty_like(a)
    for c in range(3): co = np.linalg.lstsq(M, a[..., c].ravel()[s], rcond=None)[0]; b[..., c] = a[..., c] * k[c] / np.maximum(A @ co, 1)
    e = np.abs(b - k).max(2)
    # the soft shade beside the tower belongs to the ground as well
    ys, xs = np.where(d > 34); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); r = cv2.connectedComponents((e < 60).astype(np.uint8), connectivity=4)[1]; o = np.isin(r, np.unique(np.concatenate([r[0], r[-1], r[:, 0], r[:, -1]]))) & (e < 60)
    zone = np.zeros((H, W), bool); zone[round(y0 + .35 * (y1 - y0)):round(y0 + .76 * (y1 - y0)), :round(x0 + .128 * (x1 - x0))] = True; e = np.where(o & zone, 0, e)
    m = np.clip((e - 2.5) / 6, 0, 1)[..., None]
    if alpha:                                                            # nothing far from the building: faint unevenness of the ground would show as a smear
        assert ratio is None; core = cv2.dilate(cv2.morphologyEx((m[..., 0] > .4).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))), np.ones((41, 41))); m = m * core[..., None]
        b = np.dstack([np.clip(b, 0, 255) * (m > .01), m * 255]); return Image.fromarray((b + .5).astype(np.uint8), 'RGBA').resize((w, round(w * H / W)), Image.LANCZOS)
    b = np.clip(b * m + k * (1 - m), 0, 255)
    if ratio is None: return Image.fromarray((b + .5).astype(np.uint8)).resize((w, round(w * H / W)), Image.LANCZOS)
    X0, X1, Y0, Y1 = x0 - pad * W, x1 + pad * W, y0 - pad * H, y1 + pad * H; cw, ch = X1 - X0, Y1 - Y0; cw, ch = (ch * ratio, ch) if cw / ch < ratio else (cw, cw / ratio); cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2
    x_, y_ = round(cx - cw / 2), round(cy - ch / 2); out = np.empty((round(ch), round(cw), 3), np.float32); out[:] = k; ax, ay = max(0, -x_), max(0, -y_); bx, by = max(0, x_), max(0, y_); ww, hh = min(W - bx, out.shape[1] - ax), min(H - by, out.shape[0] - ay); out[ay:ay + hh, ax:ax + ww] = b[by:by + hh, bx:bx + ww]
    return Image.fromarray((out + .5).astype(np.uint8)).resize((w, round(w / ratio)), Image.LANCZOS)
