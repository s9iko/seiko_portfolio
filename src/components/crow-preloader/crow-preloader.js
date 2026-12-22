/**
 * Crow preloader: a crimson eye whose iris is assembled from feathers.
 * Framework-free, no dependencies, no image assets.
 *
 *   const loader = createCrowPreloader(rootElement, { onReveal, onDone });
 *   loader.track(fetch('/api/projects'));   // optional: wait for your own work
 *   loader.destroy();                       // safe to call at any time
 *
 * Timeline
 *   load   progress 0 to 1   lids part, feathers seat, crows orbit
 *   exit   0.00 - 0.55 s     the stare: pupil contracts, everything slows
 *          0.55 - 1.30 s     feathers lift off and unfold into crows
 *          1.20 - 2.70 s     the pupil opens onto the page underneath
 */

const DEFAULTS = {
  minDuration: 3600,   // ms. Shortest gathering phase, so the sequence can be read
  repeatDuration: 900, // ms. Same, for later loads in one browser session
  maxWait: 8000,       // ms. After this the page opens, whatever is still pending
  content: null,       // element or selector made inert while covered
  autoTrack: true,     // follow document load, fonts and images
  reducedMotion: null, // true or false overrides the system setting
  storageKey: 'crow-preloader-seen', // null: always play the full version
  onReveal: null,      // the page starts to show: start your hero entrance here
  onDone: null,        // overlay finished
};

const TAU = Math.PI * 2;
const EXIT = { release: 0.55, open: 1.2, end: 2.75 };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const outCubic = (t) => 1 - (1 - t) ** 3;

/** Small seeded generator, so the choreography is the same on every load. */
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Loading: turns real page work into one number from 0 to 1           */
/* ------------------------------------------------------------------ */

function createProgress(autoTrack) {
  let total = 0;
  let done = 0;
  let forced = false;
  const cleanups = [];

  const track = (promise, weight = 1) => {
    total += weight;
    // A failed asset still counts as finished: it must never hold the page.
    const settle = () => { done += weight; };
    Promise.resolve(promise).then(settle, settle);
    return promise;
  };

  const once = (target, names) => new Promise((resolve) => {
    names.forEach((n) => target.addEventListener(n, resolve, { once: true }));
    cleanups.push(() => names.forEach((n) => target.removeEventListener(n, resolve)));
  });

  if (autoTrack) {
    track(document.readyState === 'complete' ? null : once(window, ['load']), 2);
    if (document.fonts) track(document.fonts.ready);
    document.querySelectorAll('img').forEach((img) => {
      if (img.loading !== 'lazy' && !img.complete) track(once(img, ['load', 'error']));
    });
  }

  return {
    track,
    force() { forced = true; },
    get value() { return forced || total === 0 ? 1 : done / total; },
    dispose() { cleanups.forEach((fn) => fn()); },
  };
}

/* ------------------------------------------------------------------ */
/* Crow: one silhouette, wings posed in 3D and projected               */
/* ------------------------------------------------------------------ */

// Unit space: beak at +x. Segments are quadratic: [controlX, controlY, x, y].
const BODY = [
  [1.12, -0.07, 0.98, -0.13], [0.84, -0.19, 0.68, -0.13], [0.3, -0.27, -0.3, -0.13],
  [-0.7, -0.1, -1.22, -0.3], [-1.2, -0.2, -1.32, -0.13], [-1.26, -0.05, -1.36, 0.02],
  [-1.27, 0.08, -1.31, 0.17], [-1.2, 0.2, -1.2, 0.3], [-0.7, 0.1, -0.3, 0.13],
  [0.3, 0.27, 0.68, 0.13], [0.84, 0.17, 0.98, 0.09], [1.1, 0.03, 1.3, 0.02],
];
// Second value is distance out along the wing. Tips and notches are the primaries.
const WING = [
  [0.72, 0.5, 0.66, 0.95], [0.62, 1.7, 0.26, 2.32], [0.3, 1.95, 0.2, 1.7],
  [0.12, 2.1, -0.06, 2.34], [0.04, 1.9, 0.02, 1.58], [-0.1, 1.95, -0.32, 2.14],
  [-0.16, 1.75, -0.13, 1.42], [-0.28, 1.7, -0.5, 1.84], [-0.3, 1.5, -0.25, 1.24],
  [-0.38, 1.4, -0.56, 1.46], [-0.44, 1.2, -0.38, 1.02], [-0.5, 0.95, -0.5, 0.78],
  [-0.4, 0.4, -0.36, 0.06],
];
const WRIST = 0.92;

let bodyPath; // the body never changes shape, so one path serves every crow
function drawBody() {
  const path = new Path2D();
  path.moveTo(1.3, 0.02);
  BODY.forEach((s) => path.quadraticCurveTo(s[0], s[1], s[2], s[3]));
  path.closePath();
  return path;
}

function crowPath(heading, phase, amp, spread) {
  // Tilt follows heading, so "wings up" is always up on screen and never flips.
  const tilt = 0.98 * Math.cos(heading);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const inner = 0.16 + 0.72 * amp * Math.sin(phase);
  const outer = inner * 0.6 + 0.62 * amp * Math.sin(phase - 1.15);
  const ci = Math.cos(inner), si = Math.sin(inner), co = Math.cos(outer), so = Math.sin(outer);

  // Separate shapes: in one path, the mirrored wing would cut a gap in the body
  const parts = [bodyPath ??= drawBody()];

  for (const side of [-1, 1]) {
    const path = new Path2D();
    const project = (x, span) => {
      const s = span * spread;
      const a = Math.min(s, WRIST);
      const b = Math.max(0, s - WRIST);
      const flat = a * ci + b * co;
      const lift = a * si + b * so;
      return [x - (1 - spread) * span * 0.55, side * flat * ct - lift * st];
    };
    path.moveTo(...project(0.46, 0));
    for (const s of WING) path.quadraticCurveTo(...project(s[0], s[1]), ...project(s[2], s[3]));
    path.closePath();
    parts.push(path);
  }
  return parts;
}

/* ------------------------------------------------------------------ */
/* Sprites: drawn once per resize, then only moved                     */
/* ------------------------------------------------------------------ */

function sprite(w, h, dpr, draw) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * dpr));
  c.height = Math.max(1, Math.ceil(h * dpr));
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  draw(g, w, h);
  return { c, w, h };
}

/** A feather lying along +x: quill at the left edge, tip at the right. */
function featherSprite(len, wid, dpr, stops, seed) {
  const rand = seeded(seed);
  return sprite(len, wid * 1.3, dpr, (g, w, h) => {
    const m = h / 2;
    g.translate(0, m);
    g.beginPath();
    g.moveTo(w * 0.03, 0);
    g.bezierCurveTo(w * 0.2, -wid * 0.62, w * 0.72, -wid * 0.6, w * 0.985, -wid * 0.04);
    g.bezierCurveTo(w * 0.86, wid * 0.42, w * 0.3, wid * 0.56, w * 0.03, 0);
    g.closePath();
    const fill = g.createLinearGradient(0, 0, w, 0);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    g.fillStyle = fill;
    g.fill();

    g.save();
    g.clip();
    // Barbs
    g.lineWidth = Math.max(0.5, wid * 0.012);
    for (let x = w * 0.08; x < w; x += Math.max(1.6, w * 0.02)) {
      const lean = w * 0.16;
      g.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,.34)' : 'rgba(255,110,100,.13)';
      g.beginPath();
      g.moveTo(x + lean, -wid * 0.6);
      g.quadraticCurveTo(x + lean * 0.3, -wid * 0.14, x, 0);
      g.quadraticCurveTo(x + lean * 0.3, wid * 0.14, x + lean, wid * 0.6);
      g.stroke();
    }
    // One half falls into shade, which separates neighbours without outlines
    const shade = g.createLinearGradient(0, -wid * 0.5, 0, wid * 0.5);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(0.48, 'rgba(0,0,0,.05)');
    shade.addColorStop(0.56, 'rgba(0,0,0,.45)');
    shade.addColorStop(1, 'rgba(0,0,0,.82)');
    g.fillStyle = shade;
    g.fillRect(0, -m, w, h);
    g.restore();

    // Splits in the vane
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 3; i++) {
      const x = w * (0.45 + rand() * 0.38);
      const s = i % 2 ? 1 : -1;
      g.beginPath();
      g.moveTo(x, s * wid * 0.1);
      g.lineTo(x + w * 0.13, s * wid * 0.7);
      g.lineTo(x + w * 0.165, s * wid * 0.7);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';

    // Shaft
    const shaft = g.createLinearGradient(0, 0, w, 0);
    shaft.addColorStop(0, 'rgba(255,196,186,.75)');
    shaft.addColorStop(1, 'rgba(255,120,110,0)');
    g.fillStyle = shaft;
    g.beginPath();
    g.moveTo(0, -wid * 0.022);
    g.lineTo(w * 0.95, 0);
    g.lineTo(0, wid * 0.022);
    g.fill();
  });
}

function radialSprite(radius, dpr, stops) {
  return sprite(radius * 2, radius * 2, dpr, (g) => {
    const grad = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
    stops.forEach(([at, color]) => grad.addColorStop(at, color));
    g.fillStyle = grad;
    g.fillRect(0, 0, radius * 2, radius * 2);
  });
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function createScene(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1, art = null;
  let dprCap = 2;
  const gaze = { x: 0, y: 0, tx: 0, ty: 0, active: false };

  // Cast. Everything is a fixed list: nothing is allocated as "particles".
  const rand = seeded(41);
  const feathers = [];
  const ring = (count, kind) => {
    for (let i = 0; i < count; i++) {
      feathers.push({
        kind,
        seat: (i / count) * TAU - Math.PI / 2,
        at: (i + 0.5) / count,
        landed: 0,
        jitter: (rand() - 0.5) * 0.07,
        delay: kind === 'outer' ? rand() * 0.55 : 0.3 + rand() * 0.45,
        depth: rand(),
        phase: rand() * TAU,
        bias: rand(),
      });
    }
  };
  ring(27, 'outer');
  ring(15, 'inner');

  const flock = Array.from({ length: 13 }, (_, i) => ({
    at: 0.03 + (i / 13) * 0.72,
    entered: 0,
    angle: i * 2.399 + 0.6,
    orbit: 2.05 + rand() * 1.35,
    squash: 0.36 + rand() * 0.2,
    lean: -0.2 + (rand() - 0.5) * 0.24,
    speed: 0.42 + rand() * 0.2,
    size: 0.17 + rand() * 0.13,
    phase: rand() * TAU,
    beat: 7 + rand() * 3,
    bias: rand(),
    depth: rand(),
  }));

  const drift = Array.from({ length: 5 }, (_, i) => ({
    x: (i - 2) * 0.95 + (rand() - 0.5) * 0.6,
    y: rand(),
    fall: 0.045 + rand() * 0.03,
    sway: rand() * TAU,
    size: 0.6 + rand() * 0.5,
  }));

  function resize() {
    const box = canvas.getBoundingClientRect();
    W = box.width || window.innerWidth;
    H = box.height || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    R = Math.min(W * 0.208, H * 0.205);
    cx = W / 2;
    cy = H * 0.47;
    art = {
      outer: [1, 2, 3].map((s) => featherSprite(R * 0.74, R * 0.27, dpr, [
        [0, '#ff4a3f'], [0.28, '#d3142c'], [0.62, '#8a0a1b'], [1, '#33040b'],
      ], s)),
      inner: [4, 5].map((s) => featherSprite(R * 0.46, R * 0.17, dpr, [
        [0, '#ffd0c0'], [0.3, '#ff5a45'], [0.7, '#c81229'], [1, '#6d0817'],
      ], s)),
      loose: featherSprite(R * 0.4, R * 0.1, dpr, [[0, '#5c0813'], [0.4, '#1c0306'], [1, '#080102']], 9),
      halo: radialSprite(R * 3.9, 0.4, [
        [0, 'rgba(214,20,46,.95)'], [0.25, 'rgba(178,14,36,.78)'], [0.48, 'rgba(118,9,25,.55)'],
        [0.72, 'rgba(58,4,12,.26)'], [0.88, 'rgba(22,1,5,.09)'], [1, 'rgba(0,0,0,0)'],
      ]),
      iris: radialSprite(R * 1.08, dpr, [
        [0, '#7a0a18'], [0.4, '#57070f'], [0.8, '#260307'], [0.94, '#0c0102'], [1, 'rgba(0,0,0,0)'],
      ]),
      vignette: radialSprite(R * 1.12, dpr, [
        [0, 'rgba(0,0,0,0)'], [0.62, 'rgba(0,0,0,0)'], [0.86, 'rgba(4,0,1,.6)'],
        [0.94, 'rgba(2,0,0,.94)'], [1, 'rgba(0,0,0,0)'],
      ]),
      pupil: radialSprite(R, dpr, [
        [0, '#000'], [0.82, '#000'], [0.93, 'rgba(6,0,1,.75)'], [1, 'rgba(0,0,0,0)'],
      ]),
    };
  }

  const blit = (s, x, y, scale = 1) =>
    ctx.drawImage(s.c, x - (s.w * scale) / 2, y - (s.h * scale) / 2, s.w * scale, s.h * scale);

  function lids(open, grow = 0) {
    const w = R * 2.12;
    const up = R * (1.44 * open + grow);
    const lo = R * (1.2 * open + grow);
    const l = [cx - w, cy + R * 0.2];
    const r = [cx + w, cy - R * 0.12];
    return {
      l, r,
      upper: [cx - w * 0.46, cy + R * 0.1 - up, cx + w * 0.34, cy - R * 0.06 - up],
      lower: [cx + w * 0.42, cy + R * 0.06 + lo, cx - w * 0.5, cy + R * 0.22 + lo],
    };
  }

  function eyeShape(e) {
    const p = new Path2D();
    p.moveTo(...e.l);
    p.bezierCurveTo(...e.upper, ...e.r);
    p.bezierCurveTo(...e.lower, ...e.l);
    return p;
  }

  /** The lit edge of each lid: a sliver that is thickest near the middle. */
  function lidEdges(e, alpha, open) {
    if (alpha <= 0.003) return;
    const grad = ctx.createLinearGradient(e.l[0], 0, e.r[0], 0);
    grad.addColorStop(0, 'rgba(190,16,38,0)');
    grad.addColorStop(0.2, 'rgba(214,22,44,.75)');
    grad.addColorStop(0.52, 'rgba(255,128,112,1)');
    grad.addColorStop(0.8, 'rgba(214,22,44,.75)');
    grad.addColorStop(1, 'rgba(190,16,38,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    const t = Math.max(1.1, R * 0.03);
    const [a, b, c, d] = e.upper;
    ctx.beginPath();
    ctx.moveTo(...e.l);
    ctx.bezierCurveTo(a, b, c, d, ...e.r);
    ctx.bezierCurveTo(c, d - t * 1.7, a, b - t * 1.7, ...e.l);
    ctx.fill();
    ctx.globalAlpha = alpha * 0.45 * open;
    const [f, g, h, i] = e.lower;
    ctx.beginPath();
    ctx.moveTo(...e.r);
    ctx.bezierCurveTo(f, g, h, i, ...e.l);
    ctx.bezierCurveTo(h, i + t, f, g + t, ...e.r);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** Black silhouette with a crimson edge on whichever side faces the eye. */
  function drawCrow(x, y, size, heading, phase, amp, spread, light, warm = 0) {
    const reach = size * 2.6;
    if (x < -reach || x > W + reach || y < -reach || y > H + reach) return;
    const parts = crowPath(heading, phase, amp, spread);
    const dx = cx - x;
    const dy = cy - y;
    const d = Math.hypot(dx, dy) || 1;
    const c = Math.cos(heading) * size;
    const s = Math.sin(heading) * size;
    const put = (ox, oy) =>
      ctx.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, (x + ox) * dpr, (y + oy) * dpr);
    if (light > 0.02) {
      // The lit edge
      const off = Math.min(2.6, Math.max(0.8, size * 0.045));
      put((dx / d) * off, (dy / d) * off);
      ctx.globalAlpha = clamp(light);
      ctx.fillStyle = '#e0223a';
      parts.forEach((p) => ctx.fill(p));
      ctx.globalAlpha = 1;
    }
    put(0, 0);
    ctx.fillStyle = warm > 0
      ? `rgb(${Math.round(mix(4, 130, warm))},${Math.round(mix(1, 10, warm))},${Math.round(mix(2, 24, warm))})`
      : '#040102';
    parts.forEach((p) => ctx.fill(p));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFeather(f, x, y, angle, alpha, scale = 1, squeeze = 1) {
    if (alpha <= 0.004) return;
    const set = art[f.kind];
    const s = set[Math.floor(f.bias * set.length)];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale * squeeze);
    ctx.drawImage(s.c, 0, -s.h / 2, s.w, s.h);
    ctx.restore();
  }

  const spin = { outer: 0, inner: 0 };
  const seatOf = (f, ix, iy, pupil) => {
    const a = f.seat + spin[f.kind];
    const root = f.kind === 'outer' ? R * 0.33 + pupil * 0.2 : pupil * 0.82;
    const twist = f.kind === 'outer' ? 0.42 : -0.36;
    return { a, x: ix + Math.cos(a) * root, y: iy + Math.sin(a) * root, dir: a + twist + f.jitter };
  };

  /** Radius of the opening pupil during the exit. Zero until it starts. */
  function holeAt(t) {
    const u = clamp((t - EXIT.open) / (EXIT.end - EXIT.open - 0.1));
    return u ** 2 * Math.hypot(W, H) * 0.86;
  }

  /** A crow leaving the eye: spirals out just ahead of the opening pupil. */
  function flight(k, t, r0, a0, bias) {
    const r = r0 + R * (0.55 * k + 0.62 * k * k * (0.5 + bias)) + holeAt(t) * (0.74 + bias * 0.42);
    const a = a0 + (0.75 + bias * 0.9) * (1 - Math.exp(-k * 1.7)) * 1.5;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.94];
  }

  /**
   * @param s.time     seconds since start
   * @param s.dt       seconds since last frame
   * @param s.progress displayed progress, 0 to 1
   * @param s.exit     seconds into the exit, or -1
   * @param s.still    reduced motion: one quiet, motionless composition
   */
  function draw(s) {
    const { time, dt, progress, still } = s;
    const t = s.exit;
    const leaving = t >= 0;
    const stare = leaving ? smooth(0, 0.3, t) : 0;
    const undo = leaving ? smooth(EXIT.release, EXIT.open + 0.2, t) : 0;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    // Lids: a seam first, then opening with progress. One blink on the way.
    const seam = still ? 1 : smooth(0.1, 0.9, time);
    const wake = still ? 1 : smooth(0.55, 1.7, time);
    const blink = still || leaving ? 0 : Math.max(0, 1 - Math.abs(time - 2.55) / 0.13);
    const open = wake * mix(0.68, 1, smooth(0, 0.7, progress)) * (1 - blink * 0.94) * mix(1, 0.86, stare * (1 - undo));
    const presence = 1 - undo;
    const breath = still ? 0 : Math.sin(time * 1.5) * 0.05;

    // Halo: the only light in the scene
    const halo = 0.86 * seam * mix(0.12, 1, wake * mix(0.55, 1, progress)) * (1 + breath) * mix(1, 0.72, stare)
      * (leaving ? 1 - smooth(EXIT.open + 0.1, EXIT.end - 0.5, t) * 0.95 : 1);
    ctx.globalAlpha = clamp(halo);
    blit(art.halo, cx, cy, 1 + undo * 0.35);
    ctx.globalAlpha = 1;

    // Orbiting flock, split into behind and in front of the eye
    const slow = 1 - stare * 0.75;
    const front = [];
    if (!still) {
      for (const b of flock) {
        if (progress < b.at && !leaving) continue;
        b.entered += dt;
        b.angle += dt * b.speed * slow;
        b.phase += dt * b.beat * mix(1, 0.7, stare) * (leaving && t > EXIT.release ? 1.5 : 1);
        const arrive = outCubic(clamp(b.entered / 2.2));
        const orbit = R * b.orbit * mix(2.3, 1, arrive);
        const cl = Math.cos(b.lean);
        const sl = Math.sin(b.lean);
        const on = (ang) => {
          const ex = Math.cos(ang) * orbit;
          const ey = Math.sin(ang) * orbit * b.squash;
          return [cx + ex * cl - ey * sl, cy + ex * sl + ey * cl];
        };
        let [x, y] = on(b.angle);
        let [nx, ny] = on(b.angle + 0.02);
        const near = Math.sin(b.angle);
        let size = R * b.size * (1 + near * 0.38);
        const k = t - EXIT.release - b.bias * 0.3;
        if (leaving && k > 0) {
          const r0 = Math.hypot(x - cx, y - cy);
          const a0 = Math.atan2(y - cy, x - cx);
          [x, y] = flight(k, t, r0, a0, b.bias);
          [nx, ny] = flight(k + 0.03, t + 0.03, r0, a0, b.bias);
          size *= 1 + (holeAt(t) / R) * (0.2 + b.depth * 0.35);
        }
        const amp = 0.35 + 0.65 * smooth(-0.5, 0.4, Math.sin(b.phase * 0.17 + b.bias * 9));
        const far = Math.hypot(x - cx, y - cy) / (R * 3.6);
        const job = [x, y, size, Math.atan2(ny - y, nx - x), b.phase, amp, 1,
          clamp(1.05 - far) * clamp(halo) * 0.85];
        if (near > 0 || k > 0) front.push(job);
        else drawCrow(...job);
      }
    }

    // Gaze: follows the pointer, otherwise wanders very slightly
    if (!still) {
      if (!gaze.active) {
        gaze.tx = Math.sin(time * 0.7) * 0.35 + Math.sin(time * 1.9) * 0.1;
        gaze.ty = Math.sin(time * 0.53 + 1) * 0.25;
      }
      const pull = 1 - Math.exp(-dt * 5);
      gaze.x += ((leaving ? 0 : gaze.tx) - gaze.x) * pull;
      gaze.y += ((leaving ? 0 : gaze.ty) - gaze.y) * pull;
      spin.outer += dt * 0.16 * slow;
      spin.inner -= dt * 0.24 * slow;
    }
    const ix = cx + gaze.x * R * 0.2;
    const iy = cy + gaze.y * R * 0.1;
    const pupil = R * (mix(0.36, 0.3, progress) + breath * 0.12) * mix(1, 0.6, stare) * mix(1, 1.5, undo);

    // Feathers: seated ones live inside the lids, arriving ones cross into them
    const lid = lids(open, undo * 0.5);
    const shape = eyeShape(lid);
    const landing = [];
    const flying = [];
    const seated = [];
    for (const f of feathers) {
      if (progress >= f.at || leaving) f.landed = still ? 1 : Math.min(1, f.landed + dt / 0.95);
      if (f.landed <= 0) continue;
      const seat = seatOf(f, ix, iy, pupil);
      const k = leaving ? t - EXIT.release - f.delay : -1;
      if (k > 0) flying.push([f, seat, k]);
      else if (f.landed < 1) landing.push([f, seat, outCubic(f.landed)]);
      else seated.push([f, seat]);
    }
    const approach = ([f, seat, u], alpha) => {
      const out = (1 - u) * R * 1.7;
      const a = seat.a - (1 - u) * 1.3;
      drawFeather(f, seat.x + Math.cos(a) * out, seat.y + Math.sin(a) * out, seat.dir - (1 - u) * 2.2, alpha, mix(0.7, 1, u));
    };

    if (open > 0.01) {
      ctx.save();
      ctx.clip(shape);
      if (presence > 0.01) {
        const white = ctx.createRadialGradient(ix, iy, R * 0.7, cx, cy, R * 2.1);
        white.addColorStop(0, '#3d0610');
        white.addColorStop(0.45, '#1b0207');
        white.addColorStop(1, '#060001');
        ctx.globalAlpha = presence;
        ctx.fillStyle = white;
        ctx.fillRect(cx - R * 2.3, cy - R * 2.2, R * 4.6, R * 4.4);
        blit(art.iris, ix, iy);
      }
      ctx.globalAlpha = 1;
      for (const kind of ['outer', 'inner']) {
        for (const [f, seat] of seated) if (f.kind === kind) drawFeather(f, seat.x, seat.y, seat.dir, 1);
        for (const l of landing) if (l[0].kind === kind) approach(l, smooth(0.35, 0.9, l[2]));
      }
      if (presence > 0.01) {
        ctx.globalAlpha = presence;
        blit(art.vignette, ix, iy);
      }
      ctx.globalAlpha = 1;
      blit(art.pupil, ix, iy, (pupil * 1.12) / R);

      if (presence > 0.01) {
        // Shadow of the upper lid, then one fixed highlight in cool white
        const shadow = ctx.createLinearGradient(0, cy - R * 1.05 * open, 0, cy + R * 0.1);
        shadow.addColorStop(0, 'rgba(0,0,0,.88)');
        shadow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = presence;
        ctx.fillStyle = shadow;
        ctx.fillRect(cx - R * 2.3, cy - R * 2, R * 4.6, R * 2.2);
        ctx.globalAlpha = presence * wake * 0.85;
        ctx.fillStyle = '#fff4f2';
        ctx.beginPath();
        ctx.ellipse(ix + R * 0.27, iy - R * 0.33, R * 0.085, R * 0.05, -0.6, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = presence * wake * 0.3;
        ctx.beginPath();
        ctx.ellipse(ix - R * 0.24, iy + R * 0.33, R * 0.035, R * 0.022, -0.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    lidEdges(lid, seam * presence, open);
    for (const l of landing) approach(l, smooth(0, 0.25, l[2]) * (1 - smooth(0.4, 0.85, l[2])) * presence);

    // Loose feathers, falling through the light
    if (!still) {
      for (const d of drift) {
        d.y = (d.y + dt * d.fall * slow) % 1;
        const x = cx + d.x * R * 1.15 + Math.sin(time * 0.8 + d.sway) * R * 0.22;
        const y = cy + (d.y * 2 - 1) * R * 2.6;
        ctx.save();
        ctx.globalAlpha = clamp(halo) * Math.sin(d.y * Math.PI) * presence * 0.9;
        ctx.translate(x, y);
        ctx.rotate(0.9 + Math.sin(time * 0.8 + d.sway + 1) * 0.7);
        ctx.scale(d.size, d.size * (0.55 + 0.45 * Math.sin(time * 1.1 + d.sway)));
        ctx.drawImage(art.loose.c, -art.loose.w / 2, -art.loose.h / 2, art.loose.w, art.loose.h);
        ctx.restore();
      }
    }

    // The pupil opens: cut a real hole, so the live page shows through
    const hole = leaving && t > EXIT.open ? pupil * 0.95 + holeAt(t) : 0;
    if (hole > 0.5) {
      const cut = ctx.createRadialGradient(cx, cy, 0, cx, cy, hole);
      const through = smooth(EXIT.open, EXIT.open + 0.2, t);
      cut.addColorStop(0, `rgba(0,0,0,${through})`);
      cut.addColorStop(0.72, `rgba(0,0,0,${through})`);
      cut.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = cut;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const ember = 0.6 * smooth(EXIT.open, EXIT.open + 0.45, t) * (1 - smooth(EXIT.open + 0.5, EXIT.end - 0.25, t));
      if (ember > 0.01) {
        const edge = ctx.createRadialGradient(cx, cy, hole * 0.62, cx, cy, hole * 1.75 + R * 0.4);
        edge.addColorStop(0, 'rgba(190,14,36,0)');
        edge.addColorStop(0.3, `rgba(200,18,40,${ember})`);
        edge.addColorStop(0.6, `rgba(120,9,25,${ember * 0.45})`);
        edge.addColorStop(1, 'rgba(60,4,12,0)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // Front crows, and the feathers that have become crows
    front.forEach((job) => drawCrow(...job));
    flying.sort((a, b) => a[0].depth - b[0].depth);
    for (const [f, seat, k] of flying) {
      const len = R * (f.kind === 'outer' ? 0.37 : 0.23);
      const x0 = seat.x + Math.cos(seat.dir) * len - cx;
      const y0 = seat.y + Math.sin(seat.dir) * len - cy;
      const r0 = Math.hypot(x0, y0);
      const a0 = Math.atan2(y0, x0);
      const [x, y] = flight(k, t, r0, a0, f.bias);
      const [nx, ny] = flight(k + 0.03, t + 0.03, r0, a0, f.bias);
      // Turn from the way the feather lay to the way the crow is flying
      const travel = Math.atan2(ny - y, nx - x);
      const turn = Math.atan2(Math.sin(travel - seat.dir), Math.cos(travel - seat.dir));
      const heading = seat.dir + turn * smooth(0, 0.35, k);
      const fade = 1 - smooth(0.06, 0.3, k);
      drawFeather(f, x - Math.cos(heading) * len, y - Math.sin(heading) * len, heading, fade, 1, mix(0.35, 1, fade));
      const spread = outCubic(clamp((k - 0.05) / 0.42));
      if (spread > 0) {
        const size = R * mix(0.15, 0.24, f.depth) * mix(0.75, 1, spread) * (1 + k * k * 0.3 + (hole / R) * (0.2 + f.depth ** 2 * 0.55));
        const far = Math.hypot(x - cx, y - cy) / Math.max(R * 3.4, hole * 1.9);
        drawCrow(x, y, size, heading, f.phase + k * 13, 1, spread,
          clamp(1.1 - far) * (1 - smooth(EXIT.end - 0.6, EXIT.end, t)), 1 - smooth(0.1, 0.5, k));
      }
    }
    ctx.globalAlpha = 1;
  }

  return {
    draw,
    resize,
    look(x, y) {
      gaze.active = true;
      gaze.tx = clamp((x - cx) / (W * 0.4), -1, 1);
      gaze.ty = clamp((y - cy) / (H * 0.4), -1, 1);
    },
    lowerQuality() {
      if (dprCap <= 1) return;
      dprCap = 1;
      resize();
    },
    get eyeRadius() { return R; },
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export function createCrowPreloader(root, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const canvas = root.querySelector('canvas');
  const count = root.querySelector('[data-crow-count]');
  const skipButton = root.querySelector('[data-crow-skip]');
  const content = typeof o.content === 'string' ? document.querySelector(o.content) : o.content;
  const html = document.documentElement;
  const still = o.reducedMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let seen = false;
  try {
    seen = !!o.storageKey && sessionStorage.getItem(o.storageKey) === '1';
  } catch { /* storage blocked: play the full version */ }
  const minDuration = still ? 0 : seen ? o.repeatDuration : o.minDuration;

  const progress = createProgress(o.autoTrack);
  const timers = [];
  const off = [];
  const listen = (target, name, fn, opts) => {
    target.addEventListener(name, fn, opts);
    off.push(() => target.removeEventListener(name, fn, opts));
  };

  let frame = 0, last = 0, time = 0, exit = -1, shown = 0;
  let revealed = false, finished = false, skipped = false;
  let slowFrames = 0;
  let scene = null;

  const uncover = () => {
    if (revealed) return;
    revealed = true;
    html.classList.remove('crow-preloader-lock');
    if (content) content.inert = false;
    root.dataset.state = 'revealing';
    o.onReveal?.();
  };

  /** Every route out ends here, exactly once. */
  const cleanup = () => {
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
    off.forEach((fn) => fn());
    progress.dispose();
    html.classList.remove('crow-preloader-lock');
    if (content) content.inert = false;
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    try { if (o.storageKey) sessionStorage.setItem(o.storageKey, '1'); } catch { /* storage blocked */ }
    try { uncover(); } finally {
      cleanup();
      root.dataset.state = 'done';
      o.onDone?.();
    }
  };

  const setCount = (value) => {
    root.style.setProperty('--crow-progress', value.toFixed(4));
    const n = String(Math.floor(value * 100 + 1e-6));
    if (count && count.textContent !== n) {
      count.textContent = n;
      root.setAttribute('aria-valuenow', n);
    }
  };

  function tick(now) {
    if (finished) return;
    frame = requestAnimationFrame(tick);
    try {
      const raw = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      // Real time down to 10 fps, so slow devices drop frames instead of running late
      const dt = Math.min(raw, 0.1);
      time += dt;

      // Drop to 1x resolution if the device cannot keep up
      slowFrames = raw > 0.026 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
      if (slowFrames > 24) { slowFrames = -Infinity; scene.lowerQuality(); }

      // Shown progress is real progress, paced so it never outruns the scene
      const pace = skipped || minDuration === 0 ? 1 : clamp((time * 1000 - 350) / (minDuration - 350));
      const target = skipped ? 1 : Math.min(progress.value, pace);
      if (target > shown) shown = Math.min(target, shown + dt * (skipped || seen ? 2.6 : 0.9));
      setCount(shown);

      if (shown >= 1) exit = exit < 0 ? 0 : exit + dt;
      if (exit >= 0) root.dataset.state = revealed ? 'revealing' : 'leaving';
      scene.draw({ time, dt, progress: shown, exit, still: false });
      if (exit >= EXIT.open) uncover();
      if (exit >= EXIT.end) finish();
    } catch (error) {
      // A drawing error must never cost anyone the page
      console.error('[crow-preloader]', error);
      finish();
    }
  }

  /** Reduced motion: the finished eye, held still, then a plain cross-fade. */
  function runStill() {
    const paint = () => {
      if (finished) return;
      shown = Math.max(shown, skipped ? 1 : progress.value);
      setCount(shown);
      scene.draw({ time: 0, dt: 0, progress: shown, exit: -1, still: true });
      if (shown < 1) timers.push(setTimeout(paint, 100));
      else timers.push(setTimeout(() => {
        uncover();
        root.dataset.state = 'fading';
        timers.push(setTimeout(finish, 450));
      }, 350));
    };
    paint();
  }

  try {
    root.dataset.state = 'loading';
    html.classList.add('crow-preloader-lock');
    if (content) content.inert = true;
    scene = createScene(canvas);
    const fit = () => {
      scene.resize();
      root.style.setProperty('--crow-eye', `${scene.eyeRadius}px`);
      if (still) scene.draw({ time: 0, dt: 0, progress: shown, exit: -1, still: true });
    };
    fit();
    listen(window, 'resize', fit);
    listen(window, 'pointermove', (e) => scene.look(e.clientX, e.clientY), { passive: true });
    const skip = () => { skipped = true; };
    listen(window, 'keydown', (e) => { if (e.key === 'Escape') skip(); });
    if (skipButton) listen(skipButton, 'click', skip);

    // Two timers that do not depend on requestAnimationFrame, which stops in
    // background tabs: one ends the waiting, one ends everything.
    timers.push(setTimeout(() => progress.force(), o.maxWait));
    timers.push(setTimeout(finish, Math.max(o.maxWait, minDuration) + EXIT.end * 1000 + 2500));

    if (still) runStill();
    else frame = requestAnimationFrame(tick);
  } catch (error) {
    console.error('[crow-preloader]', error);
    finish();
  }

  return {
    /** Hold the page for your own work. Rejections count as finished. */
    track: progress.track,
    skip() { skipped = true; },
    destroy() {
      if (finished) return;
      finished = true;
      cleanup();
    },
  };
}
