/**
 * Crow preloader: SVG + CSS + JavaScript, no dependencies.
 *
 * The iris is 15 segments in 5 groups of 3. Each trio peels off the eye,
 * becomes three feathers, and those become one crow: a body and two wings.
 * Every shape shares the same point layout, so one outline flows into the next.
 */

/* ---------- Tuning (seconds) ---------- */
const TIMING = {
  open: [0.5, 1.35],   // eyelids part
  leave: 1.65,         // earliest moment the eye may dissolve
  reveal: 1.15,        // after leaving starts: homepage begins to fade in
  end: 2.15,           // after leaving starts: everything is gone
};

// One entry per crow. turn: how far it veers (deg). reach: flight distance.
// size / grow: scale, and scale at the end (>1 nears the viewer, <1 recedes).
const CROWS = [
  { delay: 0.10, turn: -16, reach: 1.00, size: 1.00, grow: 1.30, beat: 2.7, phase: 0.2 },
  { delay: 0.24, turn: 20,  reach: 0.98, size: 0.80, grow: 0.80, beat: 3.1, phase: 1.9 },
  { delay: 0.04, turn: 12,  reach: 1.08, size: 1.10, grow: 1.42, beat: 2.5, phase: 3.4 },
  { delay: 0.30, turn: -22, reach: 0.98, size: 0.74, grow: 0.72, beat: 3.2, phase: 4.6 },
  { delay: 0.17, turn: 15,  reach: 0.94, size: 0.90, grow: 1.05, beat: 2.8, phase: 5.5 },
];

/* ---------- Maths ---------- */
const NS = 'http://www.w3.org/2000/svg';
const TAU = Math.PI * 2;
const K = 24; // points per side of every outline
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const span = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const easeOut = (t) => 1 - (1 - t) ** 3;
const f = (n) => n.toFixed(2);

// Evenly walk a list of vertices, landing on each one exactly.
function walk(v) {
  const out = [];
  for (let i = 0; i <= K; i++) {
    const p = (i / K) * (v.length - 1);
    const j = Math.min(v.length - 2, Math.floor(p));
    out.push(v[j].map((n, a) => mix(n, v[j + 1][a], p - j)));
  }
  return out;
}

/* ---------- Shapes: { a, b } = two sides, running root to tip ---------- */
const PUPIL = 0.34;

function segment(r, half) {
  const side = (s) => Array.from({ length: K + 1 }, (_, i) => {
    const u = i / K;
    const rad = r * mix(PUPIL, 1, Math.min(1, u / 0.8));
    const ang = s * half * (u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1);
    return [Math.cos(ang) * rad, Math.sin(ang) * rad];
  });
  return { a: side(-1), b: side(1) };
}

function feather(len, width, bend) {
  const side = (s) => Array.from({ length: K + 1 }, (_, i) => {
    const u = i / K;
    const vane = span(u, 0.14, 0.42);
    let w = 0.012 + vane ** 0.7 * (1 - Math.max(0, (u - 0.5) / 0.5) ** 2.6);
    if (u === 1) w = 0;
    if (s > 0 && i === 16) w *= 0.6; // a natural split in the vane
    return [len * (u - 0.45), s * width * w * (s > 0 ? 1.15 : 0.8) + bend * len * (u - 0.45) ** 2];
  });
  return { a: side(-1), b: side(1) };
}

// Crow, facing +x, half wingspan = 1.
const BODY = walk([
  [-0.56, 0.115], [-0.47, 0.11], [-0.36, 0.07], [-0.25, 0.06], [-0.1, 0.09], [0.05, 0.105],
  [0.17, 0.095], [0.26, 0.066], [0.33, 0.066], [0.385, 0.052], [0.42, 0.026], [0.47, 0.014], [0.51, 0],
]);
const WING_LEAD = walk([
  [0.17, 0.04], [0.21, 0.16], [0.27, 0.3], [0.28, 0.43], [0.23, 0.58], [0.15, 0.74], [0.06, 0.88], [-0.03, 0.98], [-0.07, 1.0],
]);
const WING_TRAIL = walk([
  [-0.2, 0.04], [-0.25, 0.18], [-0.25, 0.32], [-0.28, 0.46], [-0.25, 0.53], [-0.36, 0.66], [-0.21, 0.66],
  [-0.33, 0.82], [-0.14, 0.77], [-0.22, 0.94], [-0.07, 0.86], [-0.1, 0.99], [-0.07, 1.0],
]);

// Beat the wing in 3D (the tip trails the shoulder), then tilt it to the camera.
function wingPoint([x, y], side, beat, roll) {
  const inner = 0.1 + 0.5 * Math.sin(beat);
  const outer = inner * 0.35 + 0.55 * Math.sin(beat - 1.05);
  const near = Math.min(y, 0.42);
  const far = Math.max(0, y - 0.42);
  const lat = Math.cos(inner) * near + Math.cos(outer) * far;
  const up = Math.sin(inner) * near + Math.sin(outer) * far;
  const sweep = far * 0.35 * (0.5 + 0.5 * Math.cos(beat));
  return [x - sweep, side * lat * Math.cos(roll) - up * Math.sin(roll)];
}

/* ---------- Iris markings, drawn in segment space (u along, v across) ---------- */
function markings(part) {
  const lean = part * 0.2;
  const from = part === 0 ? 0.03 : 0.17;
  const to = part === 0 ? 0.95 : 0.8;
  const wide = part === 0 ? 0.36 : 0.31;
  const mid = (q) => 0.5 + lean * Math.sin(q * Math.PI * 0.8);
  const half = (q) => wide * Math.sin(Math.PI * q ** 0.8) ** 0.75;
  const at = (q, s) => [mix(from, to, q), mid(q) + s * half(q)];
  const n = 16;
  const blade = [];
  for (let i = 0; i <= n; i++) blade.push(at(i / n, -1));
  for (let i = n - 1; i > 0; i--) blade.push(at(i / n, 1));
  // Hairline slits sweep outwards from the quill, like barbs.
  const barbs = [];
  for (let i = 2; i <= 9; i++) {
    const q = i / 12;
    [-1, 1].forEach((s) => barbs.push([[mix(from, to, q), mid(q)], at(q + 0.13, s * 0.86)]));
  }
  const quill = Array.from({ length: 9 }, (_, i) => [mix(from + 0.02, to - 0.02, i / 8), mid(i / 8)]);
  return { blade, barbs, quill };
}

/* ---------- Path output ---------- */
function outline({ a, b }) {
  const p = a.concat(b.slice(0, K).reverse());
  const last = p[p.length - 1];
  let d = `M${f((last[0] + p[0][0]) / 2)} ${f((last[1] + p[0][1]) / 2)}`;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + q[0]) / 2)} ${f((p[i][1] + q[1]) / 2)}`;
  }
  return `${d}Z`;
}
function within({ a, b }, list, close) {
  return list.map(([u, v], n) => {
    const p = clamp(u) * K;
    const i = Math.min(K - 1, Math.floor(p));
    const t = p - i;
    const x = mix(mix(a[i][0], a[i + 1][0], t), mix(b[i][0], b[i + 1][0], t), v);
    const y = mix(mix(a[i][1], a[i + 1][1], t), mix(b[i][1], b[i + 1][1], t), v);
    return `${n ? 'L' : 'M'}${f(x)} ${f(y)}`;
  }).join('') + (close ? 'Z' : '');
}

const each = (s, fn) => ({ a: s.a.map(fn), b: s.b.map(fn) });
function place(shape, x, y, angle, scale = 1) {
  const c = Math.cos(angle) * scale;
  const s = Math.sin(angle) * scale;
  return each(shape, ([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
}
function blend(s1, s2, t) {
  const side = (k) => s1[k].map((p, i) => [mix(p[0], s2[k][i][0], t), mix(p[1], s2[k][i][1], t)]);
  return { a: side('a'), b: side('b') };
}
const nearest = (from, to) => from + ((((to - from + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

function el(name, attrs, parent) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(node);
  return node;
}

/* ---------- Public API ---------- */
let uid = 0;

/**
 * @param {object}   [o]
 * @param {Element}  [o.root]     Existing .crow-preloader element (server rendered). Created if omitted.
 * @param {Promise}  [o.ready]    Resolves when the page may be shown. Default: window load + fonts.
 * @param {number}   [o.maxWait]  Never hold longer than this (ms). Default 8000.
 * @param {string|Element} [o.content]    Page wrapper, made inert while covered.
 * @param {boolean|null} [o.reducedMotion] null follows the device, false always plays in full.
 * @param {Function} [o.onReveal] Homepage starts to appear.
 * @param {Function} [o.onDone]   Preloader has finished.
 * @returns {{ track: Function, skip: Function, destroy: Function }} track(promise) also holds the page.
 */
export function createCrowPreloader(o = {}) {
  const owned = !o.root;
  const root = o.root || document.body.appendChild(document.createElement('div'));
  root.className = 'crow-preloader';
  root.innerHTML = '<div class="crow-preloader__backdrop"></div><div class="crow-preloader__glow"></div>'
    + '<span class="crow-preloader__label" role="status">Loading</span>';
  root.dataset.state = 'running'; // stops the CSS failsafe: the script has arrived
  document.documentElement.classList.add('crow-preloader-lock');
  const content = typeof o.content === 'string' ? document.querySelector(o.content) : o.content;
  if (content) content.inert = true;

  const reduced = o.reducedMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) root.classList.add('is-reduced');

  // All light is set from the same clock as the eyelids and crows. As separate CSS
  // animations these ran ahead whenever a busy page slowed the script down.
  const glow = root.querySelector('.crow-preloader__glow');
  const backdrop = root.querySelector('.crow-preloader__backdrop');
  const light = { level: 0, size: 0.45 };
  const setLight = (level, size) => {
    light.level = level;
    light.size = size;
    glow.style.opacity = level.toFixed(3);
    glow.style.transform = `scale(${size.toFixed(4)})`;
  };
  let held = null; // the light at the moment the eye lets go

  /* Scene, centred on 0,0 in CSS pixels */
  const id = `crow${++uid}`;
  const svg = el('svg', { class: 'crow-preloader__stage', 'aria-hidden': 'true' }, root);
  const defs = el('defs', {}, svg);
  let W, H, R;
  const measure = () => {
    W = root.clientWidth || window.innerWidth;
    H = root.clientHeight || window.innerHeight;
    svg.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`);
  };
  measure();
  R = clamp(Math.min(W, H) * 0.115, 46, 116);

  const gradient = (name, r, stops) => {
    const g = el('radialGradient', { id: id + name, gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r }, defs);
    stops.forEach(([offset, color, op = 1]) => el('stop', { offset, 'stop-color': color, 'stop-opacity': op }, g));
    return `url(#${id}${name})`;
  };
  const irisFill = gradient('i', R, [
    [0.32, '#3a0209'], [0.42, '#8f0c1d'], [0.62, '#c3142b'], [0.82, '#86091a'], [0.95, '#2c0207'], [1, '#0a0001'],
  ]);
  const whiteFill = gradient('w', R * 2, [[0.4, '#2a0308'], [0.75, '#120103'], [1, '#000']]);
  const shade = el('linearGradient', { id: `${id}s`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [[0, 0.9], [0.32, 0.38], [0.6, 0], [1, 0.3]].forEach(([offset, a]) => el('stop', { offset, 'stop-color': '#000', 'stop-opacity': a }, shade));
  const clip = el('path', {}, el('clipPath', { id: `${id}c` }, defs));

  const eye = el('g', { class: 'crow-preloader__eye', opacity: 0 }, svg);
  const opening = el('g', { 'clip-path': `url(#${id}c)` }, eye);
  const sclera = el('rect', { x: -R * 2.2, y: -R * 1.8, width: R * 4.4, height: R * 3.6, fill: whiteFill }, opening);
  const iris = el('g', { class: 'crow-preloader__iris' }, opening);

  const segments = [];
  const flock = [];
  const HALF = TAU / 30;
  const wedge = segment(R, HALF * 1.03);
  const pieces = el('g', {}, iris);
  const base = el('circle', { r: R * 0.995, fill: irisFill }, null);
  pieces.before(base);
  CROWS.forEach((crow, c) => [-1, 1, 0].forEach((part) => {
    if (part === -1) flock.push(el('g', {}, pieces));
    const bird = flock[c];
    // Rims sit beneath all three fills, so a crow reads as one silhouette.
    const rim = el('path', { fill: 'none', stroke: '#9c1024', 'stroke-width': 1.5, 'stroke-opacity': 0 });
    bird.insertBefore(rim, bird.firstChild);
    const g = el('g', {}, bird);
    const m = markings(part);
    segments.push({
      crow, c, part, m,
      angle: ((c * 3 + 1 + part) / 15) * TAU - TAU / 4,
      rim,
      black: el('path', { fill: '#000' }, g),
      red: el('path', { fill: irisFill }, g),
      blade: el('path', { fill: '#050001' }, g),
      barbs: el('path', { fill: 'none', stroke: '#a81025', 'stroke-width': Math.max(0.4, R * 0.0065), 'stroke-opacity': 0.75 }, g),
      quill: el('path', { fill: 'none', stroke: '#d01a31', 'stroke-width': Math.max(0.6, R * 0.011), 'stroke-linecap': 'round' }, g),
      plume: feather(R * (part ? 1.08 : 1.2), R * 0.125, part ? part * 0.32 : 0.14),
    });
  }));

  /* Fine detail that belongs to the whole eye: fibres, rim, pupil edge */
  const detail = el('g', {}, iris);
  let fibres = '';
  let ticks = '';
  for (let i = 0; i < 150; i++) {
    const a = (i / 150) * TAU;
    const n = Math.sin(i * 12.9898) * 43758.5453;
    const rnd = n - Math.floor(n);
    const p = (r, off) => `${f(Math.cos(a + off) * r * R)} ${f(Math.sin(a + off) * r * R)}`;
    fibres += `M${p(0.36 + rnd * 0.06, 0)}Q${p(0.58, (rnd - 0.5) * 0.06)} ${p(0.66 + rnd * 0.24, 0)}`;
    if (i % 2) ticks += `M${p(0.93, 0)}L${p(i % 10 === 5 ? 0.85 : 0.9, 0)}`;
  }
  el('path', { d: fibres, fill: 'none', stroke: '#e0283f', 'stroke-width': R * 0.007, 'stroke-opacity': 0.34 }, detail);
  el('path', { d: ticks, fill: 'none', stroke: '#000', 'stroke-width': R * 0.012, 'stroke-opacity': 0.8 }, detail);
  el('circle', { r: R * 0.935, fill: 'none', stroke: '#000', 'stroke-width': R * 0.014 }, detail);
  el('circle', { r: R * 0.975, fill: 'none', stroke: '#050001', 'stroke-width': R * 0.06 }, detail);
  const pupil = el('g', {}, opening);
  el('circle', { r: R * 0.345, fill: '#000' }, pupil);
  el('circle', { r: R * 0.365, fill: 'none', stroke: '#a81025', 'stroke-width': R * 0.012, 'stroke-opacity': 0.8 }, pupil);
  const lidShade = el('path', { fill: `url(#${id}s)` }, opening);
  const lids = el('path', { fill: '#a30f22' }, eye);

  const drawSegment = (s, shape, marked = true) => {
    const d = outline(shape);
    s.rim.setAttribute('d', d);
    s.black.setAttribute('d', d);
    if (!marked) return; // colour and markings have already faded
    s.red.setAttribute('d', d);
    s.blade.setAttribute('d', within(shape, s.m.blade, true));
    s.barbs.setAttribute('d', s.m.barbs.map((b) => within(shape, b, false)).join(''));
    s.quill.setAttribute('d', within(shape, s.m.quill, false));
  };
  segments.forEach((s) => drawSegment(s, place(wedge, 0, 0, s.angle)));

  // The eye opening. The lid line is the sliver between two nearly equal curves.
  function drawLids(open) {
    const w = R * 1.95;
    const up = R * 1.16 * open;
    const dn = R * 1.0 * open;
    const curve = (e) => [
      `C${f(-w * 0.52)} ${f(-up - e)} ${f(w * 0.4)} ${f(-up * 1.12 - e)} ${f(w)} ${f(-R * 0.1)}`,
      `C${f(w * 0.56)} ${f(dn * 0.86 + e * 0.6)} ${f(-w * 0.3)} ${f(dn * 1.16 + e * 0.6)} ${f(-w)} ${f(R * 0.1)}Z`,
    ];
    const start = `M${f(-w)} ${f(R * 0.1)}`;
    const inner = start + curve(0).join('');
    clip.setAttribute('d', inner);
    lidShade.setAttribute('d', inner);
    lids.setAttribute('d', inner + start + curve(R * 0.055).join(''));
  }
  lids.setAttribute('fill-rule', 'evenodd');
  drawLids(0.05);

  /* ---------- Eye to feathers to crows ---------- */
  let turned = 0; // iris rotation at the moment it lets go
  let flights = [];

  const turn = (time) => (reduced ? 0 : (time * TAU) / 24);

  function release() {
    turned = turn(t);
    iris.removeAttribute('transform'); // segments carry the rotation from here on
    detail.setAttribute('transform', `rotate(${(turned * 180) / Math.PI})`);
    const far = Math.hypot(W, H) * 0.5;
    flights = CROWS.map((c, i) => {
      const out = ((i * 3 + 1) / 15) * TAU - TAU / 4 + turned;
      const head = out + (c.turn * Math.PI) / 180;
      // Reach further along the long side of the screen, less along the short one.
      const edge = 1 / Math.hypot(Math.cos(head) / (W * 0.5), Math.sin(head) / (H * 0.5));
      const dist = mix(edge, far, 0.25) * c.reach + R * 0.6;
      return {
        ...c, out,
        p0: [Math.cos(out) * R * 0.9, Math.sin(out) * R * 0.9],
        p1: [Math.cos(out) * dist * 0.45, Math.sin(out) * dist * 0.45],
        p2: [Math.cos(head) * dist, Math.sin(head) * dist],
        // Keep each bird's back towards the top of the screen.
        roll: 0.5 * (Math.cos(head) >= 0 ? 1 : -1),
        span: R * 1.3 * c.size,
      };
    });
  }

  function crowPose(c, t) {
    const q = span(t, 0.32, 1.9);
    const e = q ** 1.6;
    const at = (k) => (1 - e) ** 2 * c.p0[k] + 2 * e * (1 - e) * c.p1[k] + e * e * c.p2[k];
    const to = (k) => 2 * (1 - e) * (c.p1[k] - c.p0[k]) + 2 * e * (c.p2[k] - c.p1[k]);
    const beat = c.phase + t * c.beat * TAU;
    return {
      x: at(0), y: at(1) - Math.sin(beat - 0.6) * c.span * 0.05,
      angle: Math.atan2(to(1), to(0)),
      scale: c.span * mix(1, c.grow, q), beat,
    };
  }

  function crowPart(c, pose, part) {
    let shape;
    if (part === 0) {
      shape = { a: BODY.map(([x, y]) => [x, -y]), b: BODY.map(([x, y]) => [x, y]) };
    } else {
      const bend = (p) => wingPoint(p, part, pose.beat, c.roll);
      // The left wing swaps sides so both wings wind the same way as the feathers.
      shape = part > 0
        ? { a: WING_TRAIL.map(bend), b: WING_LEAD.map(bend) }
        : { a: WING_LEAD.map(bend), b: WING_TRAIL.map(bend) };
      if (part > 0) shape = { a: shape.b, b: shape.a };
    }
    return place(shape, pose.x, pose.y, pose.angle, pose.scale);
  }

  function drawFlight(t) {
    const widen = smooth(span(t, 0, 0.34));
    if (t < 0.5) drawLids(1 + widen * 0.75);
    if (widen >= 1 && opening.hasAttribute('clip-path')) opening.removeAttribute('clip-path');
    const gone = 1 - smooth(span(t, 0.08, 0.42));
    lids.setAttribute('opacity', gone);
    lidShade.setAttribute('opacity', 1 - smooth(span(t, 0, 0.3)));
    sclera.setAttribute('opacity', gone);
    detail.setAttribute('opacity', gone);
    base.setAttribute('opacity', 1 - smooth(span(t, 0.1, 0.36)));
    pupil.setAttribute('opacity', 1 - smooth(span(t, 0.2, 0.55)));

    segments.forEach((s, i) => {
      const c = flights[s.c];
      const own = t - c.delay - (s.part === 0 ? 0 : 0.05 + (i % 2) * 0.05);
      const loose = easeOut(span(own, 0.02, 0.8));
      const shed = smooth(span(own, 0.02, 0.5));       // segment becomes feather
      const join = smooth(span(t - c.delay, 0.36, 0.88)); // feather becomes crow
      const angle = s.angle + turned;

      // Drift out with a slight swirl, tipping like something with no weight.
      const drift = angle + loose * 0.3;
      const rad = R * (0.68 + loose * (0.85 + (i % 3) * 0.13));
      const tilt = angle + loose * (0.3 + s.part * 0.55) + Math.sin(own * 4 + i) * 0.16 * shed;
      let shape = place(wedge, Math.cos(angle) * R * 0.2 * loose, Math.sin(angle) * R * 0.2 * loose, angle);
      if (shed > 0) {
        shape = blend(shape, place(s.plume, Math.cos(drift) * rad, Math.sin(drift) * rad, tilt), shed);
      }
      if (join > 0) {
        const pose = crowPose(c, t - c.delay);
        const part = crowPart(c, pose, s.part);
        if (join >= 1) shape = part;
        else {
          // Turn while morphing, so outlines swing open rather than collapse.
          const axis = (q) => Math.atan2(q.a[K][1] - q.a[0][1], q.a[K][0] - q.a[0][0]);
          const a1 = axis(shape);
          const a2 = nearest(a1, axis(part));
          const o1 = shape.a[0];
          const o2 = part.a[0];
          const local = (q, org, ang) => {
            const cs = Math.cos(-ang); const sn = Math.sin(-ang);
            return each(q, ([x, y]) => [(x - org[0]) * cs - (y - org[1]) * sn, (x - org[0]) * sn + (y - org[1]) * cs]);
          };
          shape = place(blend(local(shape, o1, a1), local(part, o2, a2), join),
            mix(o1[0], o2[0], join), mix(o1[1], o2[1], join), mix(a1, a2, join));
        }
      }
      drawSegment(s, shape, own < 0.5 || join < 0.5);
      s.red.setAttribute('opacity', 1 - smooth(span(own, 0.06, 0.5)));
      s.rim.setAttribute('stroke-opacity', 0.7 * shed);
      s.blade.setAttribute('opacity', 1 - shed);
      s.barbs.setAttribute('opacity', 1 - shed);
      s.quill.setAttribute('opacity', mix(1, 0.55, shed) * clamp(1 - join * 2.5));
    });
    flock.forEach((g, i) => g.setAttribute('opacity', 1 - smooth(span(t - flights[i].delay * 0.4, 1.55, 2.08))));
  }

  /* ---------- Clock ---------- */
  const maxWait = o.maxWait ?? 8000;
  let waiting = 0;
  let forced = false;
  // A failed asset still counts as finished: it must never hold the page.
  const track = (promise) => {
    waiting += 1;
    const settle = () => { waiting -= 1; };
    Promise.resolve(promise).then(settle, settle);
    return promise;
  };
  if (o.ready) track(o.ready);
  else {
    if (document.readyState !== 'complete') track(new Promise((r) => window.addEventListener('load', r, { once: true })));
    if (document.fonts) track(document.fonts.ready);
  }
  // Timers, not frames, because frames stop in background tabs.
  const guard = setTimeout(() => { forced = true; }, maxWait);
  const failsafe = setTimeout(() => finish(), maxWait + 6500);

  let raf = 0;
  let last = 0;
  let t = 0;
  let left = -1;
  let skipped = false;
  let revealed = false;
  let dead = false;

  const uncover = () => {
    document.documentElement.classList.remove('crow-preloader-lock');
    if (content) content.inert = false;
  };
  function reveal() {
    if (revealed) return;
    revealed = true;
    root.classList.add('is-revealing');
    uncover();
    o.onReveal?.();
  }
  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(guard);
    clearTimeout(failsafe);
    window.removeEventListener('resize', measure);
    window.removeEventListener('keydown', onKey);
    uncover();
    if (owned) root.remove();
    else root.replaceChildren();
  }
  function finish() {
    if (dead) return;
    try { reveal(); } finally {
      destroy();
      root.style.display = 'none';
      o.onDone?.();
    }
  }
  const skip = () => { skipped = true; };
  function onKey(e) { if (e.key === 'Escape') skip(); }

  function frame(now) {
    try { advance(now); } catch (error) {
      // A drawing error must never cost anyone the page.
      console.error('[crow-preloader]', error);
      finish();
    }
  }
  function advance(now) {
    // Capped step: a busy main thread slows the film instead of skipping it.
    t += last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    // SVG transform attributes always pivot on 0,0, which is the exact centre of
    // the screen. CSS transform-origin does not, so the eye is never moved by CSS.
    eye.setAttribute('opacity', smooth(span(t, 0, 0.65)).toFixed(3));
    eye.setAttribute('transform', `scale(${mix(0.86, 1, smooth(span(t, 0, 1.5))).toFixed(4)})`);
    if (left < 0) {
      iris.setAttribute('transform', `rotate(${((turn(t) * 180) / Math.PI).toFixed(2)})`);
      const open = smooth(span(t, TIMING.open[0], TIMING.open[1]));
      drawLids(mix(0.05, 1, open));
      // Light spills out exactly as far as the lids have parted, then breathes.
      const breath = 0.5 - 0.5 * Math.cos((Math.max(0, t - TIMING.open[1]) * TAU) / 6.4);
      setLight(open * (0.75 + 0.25 * breath), mix(0.45, 0.8, open) + 0.08 * breath);
      if (skipped || (t >= TIMING.leave && (forced || waiting === 0))) {
        left = t;
        held = { ...light };
        if (!reduced) release();
      }
    }
    if (left >= 0) {
      const s = t - left;
      if (!reduced) {
        drawFlight(s);
        // Swells behind the feathers, then dies away as the crows leave.
        const rise = smooth(span(s, 0, 1));
        const fall = smooth(span(s, 0.95, 2.1));
        setLight(mix(held.level, 1, rise) * (1 - fall), mix(held.size, 1.9, smooth(span(s, 0, 2.1))));
        backdrop.style.opacity = (1 - smooth(span(s, TIMING.reveal, TIMING.reveal + 0.95))).toFixed(3);
      }
      if (!revealed && s >= (reduced ? 0 : TIMING.reveal)) reveal();
      if (s >= (reduced ? 0.55 : TIMING.end)) { finish(); return; }
    }
    raf = requestAnimationFrame(frame);
  }
  window.addEventListener('resize', measure);
  window.addEventListener('keydown', onKey);
  raf = requestAnimationFrame(frame);

  return { track, skip, destroy };
}
