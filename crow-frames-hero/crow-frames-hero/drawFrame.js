const BG = '#a00210';

// Cuts every separate crow and feather out of a frame, using the frame's own pixels.
export function cutSprites(img) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = BG; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, w, h).data;
  const seen = new Uint8Array(w * h), out = [];
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || px[start * 4] > 90) continue;
    const stack = [start], points = []; seen[start] = 1;
    let x0 = w, x1 = 0, y0 = h, y1 = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i / w) | 0;
      points.push(i);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < w * h && !seen[j] && px[j * 4] <= 90) { seen[j] = 1; stack.push(j); }
    }
    if (points.length < 60) continue;
    const sw = x1 - x0 + 5, sh = y1 - y0 + 5;
    const s = document.createElement('canvas'); s.width = sw; s.height = sh;
    const sg = s.getContext('2d'), data = sg.createImageData(sw, sh);
    for (const i of points) {
      // include a 2px rim so the edges stay smooth
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const x = (i % w) + dx, y = ((i / w) | 0) + dy;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const k = ((y - y0 + 2) * sw + (x - x0 + 2)) * 4, r = px[(y * w + x) * 4];
        data.data.set([14, 5, 6, Math.max(0, Math.min(255, ((150 - r) / 130) * 255))], k);
      }
    }
    sg.putImageData(data, 0, 0);
    out.push({ img: s, x: (x0 + x1) / 2 / w, y: (y0 + y1) / 2 / h, w: sw / w, h: sh / h,
      left: x0 < 3, right: x1 > w - 4, size: points.length / (w * h) });
  }
  return out;
}

const rand = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const FIRST_CROW_FRAME = 5;

// p is scroll progress (0..1). Everything is derived from it, so it reverses exactly.
export function drawFrame(ctx, W, H, p, frames, sprites) {
  const pos = p * (frames.length - 1), i = Math.floor(pos);
  const mix = Math.max(0, (pos - i - 0.6) / 0.4);
  const wide = W > H, s = wide ? H / 390 : Math.min(W * 1.35 / 439, H * 0.85 / 390);
  const w = 439 * s, h = 390 * s;
  const x = (W - w) / 2, y = H - h;

  const sprite = (sp, cx, cy, scale, flip) => {
    const dw = sp.w * w * scale, dh = sp.h * h * scale;
    ctx.save(); ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(sp.img, -dw / 2, -dh / 2, dw, dh); ctx.restore();
  };
  // A crow frame, spread over the whole width.
  const flock = (n, alpha) => {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
    sprites[n].forEach((sp, k) => {
      const dw = sp.w * w;
      // crows cut off by the GIF's border go to the screen edge, hiding the cut
      const cx = sp.left && !sp.right ? dw / 2 : sp.right && !sp.left ? W - dw / 2 : sp.x * W;
      sprite(sp, cx, y + sp.y * h, 1, false);
      if (!sp.left && !sp.right) // a smaller mirrored echo fills the extra room
        sprite(sp, ((sp.x + 0.37 + rand(k) * 0.26) % 1) * W, y + ((sp.y + 0.3 + rand(k + 7) * 0.4) % 1) * h, 0.55, true);
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  };
  const portrait = (n, alpha) => {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha; ctx.drawImage(frames[n], x, y, w, h);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  };
  const fade = (x0, y0, x1, y1, rx, ry, rw, rh) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
    ctx.globalCompositeOperation = 'source-over';
  };

  ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  if (i >= FIRST_CROW_FRAME) {
    flock(i, i + 1 < frames.length ? 1 - mix : 1);
    if (mix && i + 1 < frames.length) flock(i + 1, mix);
    return;
  }
  const out = i + 1 === FIRST_CROW_FRAME ? 1 - mix : 1;
  portrait(i, i + 1 < FIRST_CROW_FRAME ? 1 - mix : out);
  if (mix && i + 1 < FIRST_CROW_FRAME) portrait(i + 1, mix);
  const e = w * (0.12 + 0.14 * Math.min(1, p * 4));
  fade(x, 0, x + e, 0, x - 1, y, e + 1, h);
  fade(x + w, 0, x + w - e, 0, x + w - e, y, e + 1, h);
  if (!wide) fade(0, y, 0, y + e, x, y - 1, w, e + 1);

  // crows fly out sideways from behind him to both edges of the screen
  const pool = sprites[6].concat(sprites[7]).filter((sp) => !sp.left && !sp.right && sp.size < 0.03);
  pool.forEach((sp, k) => {
    const t = Math.min(1, Math.max(0, (p - 0.06 - rand(k + 3) * 0.3) / 0.3));
    if (!t) return;
    const side = k % 2 ? 1 : -1, e2 = 1 - (1 - t) ** 2;
    const from = W / 2 + side * w * 0.2;
    const to = W / 2 + side * W * (0.18 + rand(k + 1) * 0.3);
    sprite(sp, from + (to - from) * e2, H * (0.55 + (rand(k + 2) - 0.6) * 0.8 * e2), Math.min(1, t * 3) * 0.85 * out, side < 0);
  });
  if (mix && i + 1 === FIRST_CROW_FRAME) flock(i + 1, mix);
}
