/* Spring Carnival 2D hero scene: a painted, storybook carnival on a canvas.
   initCarnivalScene2D(canvas, host) -> { setVisible(ride, on), isVisible(ride), dispose() }
   where ride is 'carousel', 'coaster', 'wheel' or 'tent' (tent starts hidden).
   isVisible(ride) says whether it is showing.
   No dependencies. Every piece (tent, sign, letters, rides) is drawn once to
   its own small canvas, roughened and grained by texturize(), then moved
   around each frame, so the texture costs nothing while animating.
   World units: x = 0 is the middle of the hero and the hilltop is y = 655.
   LAYOUTS holds the positions for wide screens and for phones.
   Under prefers-reduced-motion the scene holds still, but things the visitor
   sets off (clicks, hovering letters) still play.
   Drawing pauses while the hero is off screen. */
(function () {
const C = {
  skyTop: '#F6C556', skyLow: '#FCE6B0', cloud: '#FFF6DF',
  red: '#D93A2F', redDark: '#A3212A', redDeep: '#7E1724', cream: '#FFF1D2', creamDark: '#F0D6A2',
  teal: '#3FA39A', tealDark: '#2A7A78', gold: '#F2B33A', pink: '#F0A08E',
  grass: '#86A84A', grassDark: '#64893F', grassFar: '#B5B858', leaf: '#4F8A5B', leafDark: '#356B50',
  wood: '#8A5232', ink: '#3A2226'
};
const TAU = Math.PI * 2;
const GROUND = 655;
const groundY = (x) => GROUND + x * x * 0.00008;

/* Coaster circuits are closed loops, listed in the direction of travel.
   From turnR to turnL the train is on the near side, in front of the sign;
   the cars turn round at those two bends. */
const LAYOUTS = {
  wide: {
    sign: 395, tent: [-572, 0.93], carousel: [618, 0.95], wheel: [-655, 400, 0.97], doghouse: [-575, 1],
    track: [[-632, 270], [-555, 165], [-440, 130], [-335, 170], [-262, 255], [0, 335], [330, 352], [540, 330], [617, 290], [647, 215], [619, 145], [557, 118], [495, 145], [467, 215], [500, 290], [575, 335], [617, 400], [629, 475], [605, 525], [535, 562], [370, 590], [190, 608], [0, 614], [-190, 608], [-370, 590], [-540, 550], [-620, 490], [-652, 390]],
    turnR: 17, turnL: 27,
    posts: [[557, 326], [-400, 138]],
    balloons: [[-480, 215, C.teal], [300, 130, C.red], [715, 165, C.gold]],
    clouds: [[-560, 150, 1], [180, 125, 0.7], [640, 210, 0.9]],
    bushes: [[-865, 0.8, 0], [-765, 0.75, 1], [470, 0.85, 0], [775, 1.1, 1]],
    dice: [[-265, 722], [300, 722]], buggy: 758
  },
  narrow: {
    sign: 165, tent: [-285, 0.86], carousel: [290, 0.92], wheel: [-235, 480, 0.52], doghouse: [-175, 0.85],
    track: [[-415, 260], [-400, 60], [-350, -70], [-270, -90], [-150, -30], [0, -20], [170, -55], [255, -100], [275, -165], [250, -225], [190, -250], [130, -225], [105, -165], [125, -100], [210, -55], [310, -35], [375, 40], [410, 170], [415, 330], [400, 480], [375, 560], [280, 600], [100, 612], [-80, 612], [-270, 600], [-385, 560], [-410, 460]],
    turnR: 20, turnL: 26,
    posts: [],
    balloons: [[375, -150, C.teal], [330, -215, C.gold], [-40, -190, C.red]],
    clouds: [[-300, -330, 0.9], [240, -340, 1.1]],
    bushes: [[-430, 0.9, 0], [425, 0.9, 1]],
    dice: [[-70, 715], [75, 722]], buggy: 775
  }
};

/* Letters are brush strokes: centre lines in a 100-unit-tall box, plus width */
const STROKE = 28;
const LETTERS = {
  S: [56, 'M54 20C44 2 8 2 8 28C8 52 56 46 56 72C56 98 14 100 3 80'],
  P: [52, 'M4 95L4 7C68 0 68 60 4 57'],
  R: [56, 'M4 95L4 7C66 0 66 56 4 55M28 56L55 95'],
  I: [2, 'M1 5L1 95'],
  N: [56, 'M3 95L3 5L53 95L53 5'],
  G: [64, 'M58 18C42 -4 3 4 3 50C3 100 62 104 62 57L40 57'],
  C: [56, 'M54 18C40 -4 3 4 3 50C3 98 40 104 56 81'],
  A: [64, 'M3 95L32 6L61 95M15 67L49 67'],
  V: [64, 'M3 5L32 94L61 5'],
  L: [44, 'M3 5L3 95L43 95']
};

function initCarnivalScene2D(canvas, host) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is unavailable');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const cubic = (t) => 1 - Math.pow(1 - t, 3);
  const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
  let seed = 2027;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---- Paint texture ---------------------------------------------------- */
  const N = 512;
  // Smooth tiling noise in -1..1 with cells cw by ch pixels
  const noise = (cw, ch) => {
    const gw = N / cw, gh = N / ch, g = new Float32Array(gw * gh), out = new Float32Array(N * N);
    for (let i = 0; i < g.length; i++) g[i] = rnd() * 2 - 1;
    const ease = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < N; y++) {
      const gy = Math.floor(y / ch), fy = ease(y / ch - gy), y1 = (gy + 1) % gh;
      for (let x = 0; x < N; x++) {
        const gx = Math.floor(x / cw), fx = ease(x / cw - gx), x1 = (gx + 1) % gw;
        const a = g[gy * gw + gx], b = g[gy * gw + x1], c = g[y1 * gw + gx], d = g[y1 * gw + x1];
        out[y * N + x] = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
      }
    }
    return out;
  };
  const wobX = noise(16, 16), wobY = noise(16, 16), blotch = noise(128, 64), streak = noise(32, 4), fine = noise(2, 2);
  // Wobble the edges by amp pixels, then add blotches, dry-brush streaks and grain
  const texturize = (cv, amp, strength) => {
    const w = cv.width, h = cv.height, g = cv.getContext('2d');
    const src = g.getImageData(0, 0, w, h), out = g.createImageData(w, h), s = src.data, o = out.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = ((y & 511) << 9) | (x & 511);
        let sx = Math.round(x + wobX[n] * amp), sy = Math.round(y + wobY[n] * amp);
        sx = sx < 0 ? 0 : sx >= w ? w - 1 : sx; sy = sy < 0 ? 0 : sy >= h ? h - 1 : sy;
        const i = (y * w + x) * 4, j = (sy * w + sx) * 4, a = s[j + 3];
        if (!a) continue;
        const m = 1 + strength * (blotch[n] * 0.08 + streak[n] * 0.035 + fine[n] * 0.1);
        const dry = streak[n] * 0.7 + fine[n] * 0.5 > 0.68 ? 0.17 * strength : 0;
        o[i] = s[j] * m * (1 - dry) + 255 * dry;
        o[i + 1] = s[j + 1] * m * (1 - dry) + 238 * dry;
        o[i + 2] = s[j + 2] * m * (1 - dry) + 200 * dry;
        o[i + 3] = a;
      }
    }
    g.putImageData(out, 0, 0);
  };
  const RES = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
  // A painted piece covering x0..x1, y0..y1 around its own origin
  const sprite = (x0, y0, x1, y1, draw, opt) => {
    const o = Object.assign({ res: RES, amp: 1.5, strength: 1 }, opt);
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((x1 - x0) * o.res); cv.height = Math.ceil((y1 - y0) * o.res);
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.scale(o.res, o.res); g.translate(-x0, -y0); g.lineCap = g.lineJoin = 'round';
    draw(g);
    if (o.strength) texturize(cv, o.amp * o.res, o.strength);
    return { cv: cv, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  const put = (s, x, y) => ctx.drawImage(s.cv, s.x + (x || 0), s.y + (y || 0), s.w, s.h);
  const at = (x, y, rot, sc, fn) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sc !== 1) ctx.scale(sc, sc); fn(); ctx.restore(); };
  const dot = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const oval = (g, x, y, rx, ry, rot, color) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  const line = (g, pts, width, color) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
  const poly = (g, pts, color) => { g.fillStyle = color; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const box = (g, x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };

  // Closed smooth curve through pts, resampled to evenly spaced points.
  // marks[i] is how far round (0..1) control point i sits.
  const closedCurve = (pts, count) => {
    const raw = [], n = pts.length, per = 24;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let k = 0; k < per; k++) {
        const t = k / per, q = [0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t));
        raw.push(q);
      }
    }
    raw.push(raw[0]);
    const len = [0];
    for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const total = len[len.length - 1], out = [];
    for (let i = 0, j = 0; i < count; i++) {
      const d = i / count * total;
      while (len[j + 1] < d) j++;
      const f = (d - len[j]) / (len[j + 1] - len[j] || 1);
      out.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f]);
    }
    out.forEach((p, i) => { const a = out[(i + count - 1) % count], b = out[(i + 1) % count]; p[2] = Math.atan2(b[1] - a[1], b[0] - a[0]); });
    return { pts: out, total: total, marks: pts.map((p, i) => len[i * per] / total) };
  };
  const offset = (pts, d) => pts.map((p) => [p[0] - Math.sin(p[2]) * d, p[1] + Math.cos(p[2]) * d, p[2]]);

  /* ---- Painted pieces --------------------------------------------------- */
  // Sign: outline runs clockwise, so a positive offset goes inwards
  const half = [[125, -205], [230, -182], [292, -132], [328, -78], [392, -38], [430, 35], [424, 130], [366, 192], [245, 180], [120, 168]];
  const outline = closedCurve([[0, -211]].concat(half, [[0, 164]], half.slice().reverse().map((p) => [-p[0], p[1]])), 480).pts;
  const signArt = sprite(-450, -230, 450, 225, (g) => {
    g.save(); g.translate(0, 12); poly(g, outline, C.redDeep); g.restore();
    poly(g, outline, C.red);
    poly(g, offset(outline, 37), C.redDark);
    poly(g, offset(outline, 42), C.cream);
    g.save(); g.beginPath(); offset(outline, 42).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.clip();
    const glow = g.createRadialGradient(0, 0, 80, 0, 0, 400); glow.addColorStop(0, 'rgba(255,255,245,.65)'); glow.addColorStop(1, 'rgba(242,179,58,.3)');
    g.fillStyle = glow; g.fillRect(-450, -230, 900, 460); g.restore();
  });
  const bulbPts = offset(outline, 19).filter((p, i) => i % 10 === 0);
  const bulbArt = [0, 1].map((on) => sprite(-30, -30, 30, 30, (g) => {
    if (on) { const r = g.createRadialGradient(0, 0, 4, 0, 0, 28); r.addColorStop(0, 'rgba(255,226,130,.9)'); r.addColorStop(1, 'rgba(255,190,70,0)'); g.fillStyle = r; g.fillRect(-30, -30, 60, 60); }
    dot(g, 0, 0, 8.5, on ? '#FFE28A' : '#E79A3C'); dot(g, -2, -2, 4, on ? '#FFFCEB' : '#F5C060');
  }, { strength: 0 }));

  const letters = [];
  const letterArt = {};
  const addWord = (word, width, baseline) => {
    const gap = 9, units = [...word].reduce((t, ch) => t + LETTERS[ch][0] + STROKE, 0) + gap * (word.length - 1), k = width / units;
    let x = -width / 2;
    [...word].forEach((ch) => {
      const w = LETTERS[ch][0], key = ch + word.length;
      if (!letterArt[key]) {
        letterArt[key] = sprite(-65 * k, -70 * k, 65 * k, 78 * k, (g) => {
          g.scale(k, k); g.translate(-w / 2, -50); g.lineWidth = STROKE;
          const p = new Path2D(LETTERS[ch][1]);
          g.save(); g.translate(3, 7); g.strokeStyle = C.redDeep; g.stroke(p); g.restore();
          g.strokeStyle = C.red; g.stroke(p);
        }, { amp: 1.5, strength: 1.3 });
      }
      const cx = x + (w + STROKE) * k / 2;
      letters.push({ art: letterArt[key], x: cx, y: baseline + cx * cx * 0.00016, tilt: cx * 0.00022 + (rnd() - 0.5) * 0.06, hw: (w + STROKE) * k / 2, hh: 62 * k, hot: 0, spin: 0 });
      x += (w + STROKE + gap) * k;
    });
  };
  addWord('SPRING', 425, -101);
  addWord('CARNIVAL', 665, 32);

  const stripes = (g, apex, baseY, hw, bulge, count) => {
    for (let i = 0; i < count; i++) {
      const a = -hw + 2 * hw * i / count, b = -hw + 2 * hw * (i + 1) / count;
      g.fillStyle = i % 2 ? C.cream : C.red; g.beginPath(); g.moveTo(0, apex);
      g.quadraticCurveTo(a * bulge, baseY - (baseY - apex) * 0.38, a, baseY);
      g.lineTo(b, baseY); g.quadraticCurveTo(b * bulge, baseY - (baseY - apex) * 0.38, 0, apex); g.fill();
    }
  };
  const scallops = (g, y, hw, count, r, colors) => {
    for (let i = 0; i < count; i++) { g.fillStyle = colors[i % colors.length]; g.beginPath(); g.arc(-hw + 2 * hw * (i + 0.5) / count, y, r, 0, Math.PI); g.fill(); }
  };
  // Tent: origin at the middle of its base
  const tentArt = sprite(-215, -340, 215, 40, (g) => {
    for (let i = 0; i < 9; i++) { const a = -165 + 330 * i / 9; poly(g, [[a, -165], [a + 37, -165], [(a + 37) * 1.04, 30], [a * 1.04, 30]], i % 2 ? C.creamDark : C.redDark); }
    g.fillStyle = C.redDeep; g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(-12, -40, -52, 30); g.lineTo(52, 30); g.quadraticCurveTo(12, -40, 0, -150); g.fill();
    stripes(g, -325, -165, 200, 0.42, 9);
    const sh = g.createLinearGradient(-200, 0, 200, 0); sh.addColorStop(0, 'rgba(126,23,36,0)'); sh.addColorStop(0.6, 'rgba(126,23,36,0)'); sh.addColorStop(1, 'rgba(126,23,36,.32)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(-215, -340, 430, 380); g.globalCompositeOperation = 'source-over';
    scallops(g, -167, 200, 9, 23, [C.red, C.cream]);
  }, { amp: 2 });

  const R = 180;
  const wheelArt = sprite(-200, -200, 200, 200, (g) => {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, [[0, 0], [Math.cos(a) * R, Math.sin(a) * R]], 5, i % 2 ? C.creamDark : C.red); }
    g.strokeStyle = C.red; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    g.strokeStyle = C.cream; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R * 0.48, 0, TAU); g.stroke();
    for (let i = 0; i < 36; i++) dot(g, Math.cos(i / 36 * TAU) * R, Math.sin(i / 36 * TAU) * R, 3.2, '#FFE9A8');
    dot(g, 0, 0, 28, C.redDark); dot(g, 0, 0, 20, C.red); dot(g, 0, 0, 7, C.gold);
  });
  const cabinArt = [C.teal, C.gold, C.red].map((c, i) => sprite(-26, -8, 26, 52, (g) => {
    line(g, [[-14, 14], [-14, 30]], 3, C.ink); line(g, [[14, 14], [14, 30]], 3, C.ink);
    g.fillStyle = c; g.beginPath(); g.moveTo(-22, 16); g.quadraticCurveTo(0, -14, 22, 16); g.closePath(); g.fill();
    box(g, -18, 27, 36, 20, 7, [C.cream, C.teal, C.gold][i]); box(g, -20, 25, 40, 6, 3, c); dot(g, 0, 0, 4, C.gold);
  }));

  // Dog house: origin at the middle of its base
  const doghouseArt = sprite(-62, -96, 62, 14, (g) => {
    poly(g, [[-38, -50], [0, -82], [38, -50], [38, 8], [-38, 8]], C.creamDark);
    [-34, -18, -2].forEach((y) => line(g, [[-36, y], [36, y]], 1.8, '#D3A862'));
    g.fillStyle = C.ink; g.beginPath(); g.moveTo(-18, 8); g.lineTo(-18, -18); g.arc(0, -18, 18, Math.PI, 0); g.lineTo(18, 8); g.fill();
    line(g, [[-50, -40], [0, -84]], 13, C.redDark); line(g, [[0, -84], [50, -40]], 13, C.red);
    line(g, [[-8, -50], [8, -50]], 5, C.cream); [[-9, -53], [-9, -47], [9, -53], [9, -47]].forEach((b) => dot(g, b[0], b[1], 3.6, C.cream));
  }, { amp: 1 });

  const horseArt = [C.cream, C.pink, '#FFE0B8'].map((c) => sprite(-42, -78, 42, 70, (g) => {
    line(g, [[0, -76], [0, 68]], 4, C.gold);
    line(g, [[-15, 6], [-25, 22], [-18, 32]], 6, c); line(g, [[-10, 8], [-9, 30]], 6, c); line(g, [[14, 6], [27, 14], [23, 26]], 6, c); line(g, [[11, 8], [13, 29]], 6, c);
    line(g, [[-20, -4], [-33, 2], [-35, 17]], 7, C.redDark);
    oval(g, 0, 0, 22, 12, 0, c); line(g, [[15, -4], [25, -23]], 13, c); line(g, [[25, -25], [35, -17]], 10, c);
    line(g, [[10, -10], [17, -26], [24, -33]], 6, C.redDark); dot(g, 28, -25, 1.8, C.ink);
    g.fillStyle = C.teal; g.beginPath(); g.ellipse(-1, -6, 12, 9, 0, Math.PI, 0); g.lineTo(9, 3); g.lineTo(-11, 3); g.fill();
  }));
  // Carousel: origin at the middle of its base; horses go between the two pieces
  const carouselBack = sprite(-130, -185, 130, 25, (g) => {
    oval(g, 0, -2, 118, 17, 0, C.redDeep); oval(g, 0, -9, 118, 17, 0, C.gold); oval(g, 0, -12, 108, 13, 0, C.creamDark);
    box(g, -27, -180, 54, 170, 6, C.teal); box(g, -10, -180, 20, 170, 4, C.red);
    for (let y = -160; y < -20; y += 24) { dot(g, -18, y, 3.5, '#FFE9A8'); dot(g, 18, y, 3.5, '#FFE9A8'); }
  });
  const carouselTop = sprite(-145, -320, 145, -130, (g) => {
    line(g, [[0, -300], [0, -280]], 6, C.redDeep);
    g.fillStyle = C.red; g.beginPath(); g.moveTo(0, -295); g.quadraticCurveTo(12, -262, 46, -250); g.lineTo(-46, -250); g.quadraticCurveTo(-12, -262, 0, -295); g.fill();
    box(g, -40, -252, 80, 20, 4, C.teal);
    stripes(g, -262, -182, 128, 0.62, 9);
    box(g, -48, -240, 96, 9, 4, C.gold);
    box(g, -134, -186, 268, 20, 9, C.gold);
    scallops(g, -167, 132, 8, 17, [C.teal, C.red]);
    for (let i = 0; i < 13; i++) dot(g, -122 + i * 20.3, -176, 4, '#FFF6D0');
  });

  const carArt = [C.red, C.teal, C.gold].map((c, i) => sprite(-30, -46, 30, 12, (g) => {
    [-10, 10].forEach((x, j) => {
      line(g, [[x, -18], [x + 5, -33]], 4, ['#8D5524', '#F1C27D', '#C68642'][(i + j) % 3]); dot(g, x, -23, 6.5, ['#F1C27D', '#8D5524', '#E0AC69'][(i + j) % 3]);
      g.fillStyle = [C.ink, C.wood, C.redDeep][(i + j * 2) % 3]; g.beginPath(); g.arc(x, -25, 6.5, Math.PI, 0); g.fill();
    });
    g.fillStyle = c; g.beginPath(); g.moveTo(-25, -19); g.lineTo(18, -19); g.quadraticCurveTo(29, -14, 26, 0); g.lineTo(-23, 0); g.closePath(); g.fill();
    box(g, -22, -12, 42, 4, 2, C.cream); dot(g, -14, 2, 5, C.ink); dot(g, 15, 2, 5, C.ink);
  }));

  const bushArt = [[C.leaf, C.leafDark], [C.tealDark, '#1F5F63']].map((c) => sprite(-85, -95, 85, 45, (g) => {
    [[-52, -12, -0.9], [52, -12, 0.9], [-30, -38, -0.45], [30, -38, 0.45], [0, -48, 0]].forEach((l, i) => {
      oval(g, l[0], l[1], 25, 43, l[2], i % 2 ? c[1] : c[0]);
      line(g, [[l[0] * 0.5, 14], [l[0], l[1] - 14]], 2.5, 'rgba(255,231,160,.4)');
    });
    oval(g, 0, 22, 74, 24, 0, c[0]);
  }, { amp: 2 }));
  const tuftArt = sprite(-24, -34, 24, 6, (g) => { [[-16, -16, -0.7], [0, -22, 0], [16, -15, 0.7]].forEach((l) => oval(g, l[0] * 0.6, l[1] * 0.6, 4.5, 15, l[2], C.leafDark)); });
  const cloudArt = sprite(-105, -65, 105, 30, (g) => {
    [[-58, 0, 27], [-22, -20, 37], [26, -14, 32], [62, 4, 23]].forEach((b) => dot(g, b[0], b[1], b[2], C.cloud)); box(g, -86, 0, 172, 27, 13, C.cloud);
  }, { amp: 2.6, strength: 0.6 });
  const balloonArt = {};
  [C.red, C.teal, C.gold].forEach((c) => { balloonArt[c] = sprite(-32, -40, 32, 46, (g) => {
    oval(g, 0, 0, 26, 32, 0, c); poly(g, [[0, 29], [-6, 40], [6, 40]], c); g.strokeStyle = 'rgba(255,246,223,.75)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 18, -2.8, -1.9); g.stroke();
  }); });
  const buggyArt = sprite(-82, -44, 82, 20, (g) => {
    g.fillStyle = C.cream; g.beginPath(); g.moveTo(-74, 0); g.quadraticCurveTo(-58, -34, 6, -36); g.quadraticCurveTo(58, -32, 77, 0); g.quadraticCurveTo(0, 12, -74, 0); g.fill();
    g.fillStyle = C.red; g.beginPath(); g.moveTo(-72, -3); g.quadraticCurveTo(0, -18, 76, -2); g.quadraticCurveTo(0, 12, -72, -3); g.fill();
    g.fillStyle = C.tealDark; g.beginPath(); g.moveTo(14, -19); g.quadraticCurveTo(20, -32, 32, -29); g.quadraticCurveTo(46, -24, 52, -17); g.closePath(); g.fill();
    line(g, [[-74, 0], [-80, -38]], 4, C.ink);
  });
  const tyreArt = sprite(-14, -14, 14, 14, (g) => { dot(g, 0, 0, 12, C.ink); dot(g, 0, 0, 7, C.gold); line(g, [[-7, 0], [7, 0]], 2, C.ink); line(g, [[0, -7], [0, 7]], 2, C.ink); }, { amp: 0.6 });
  const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  const dieArt = [[C.cream, C.creamDark, C.red], [C.red, C.redDeep, C.cream]].map((c) => PIPS.map((pips) => sprite(-40, -40, 40, 40, (g) => {
    box(g, -25, -23, 56, 56, 13, c[1]); box(g, -31, -31, 56, 56, 13, c[0]); pips.forEach((p) => dot(g, -3 + p[0] * 15, -3 + p[1] * 15, 5.5, c[2]));
  })));

  const hillArt = sprite(-1500, 560, 1500, 1260, (g) => {
    const hill = (dy, k, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(-1500, 1260); for (let x = -1500; x <= 1500; x += 20) g.lineTo(x, GROUND + dy + x * x * k + Math.sin(x * 0.05) * 1.5); g.lineTo(1500, 1260); g.fill(); };
    hill(-22, 0.00002, C.grassFar); hill(0, 0.00008, C.grass);
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i++) {
      const x = rnd() * 3000 - 1500, y = groundY(x) + 8 + Math.pow(rnd(), 1.3) * 420;
      g.globalAlpha = 0.06 + rnd() * 0.1; oval(g, x, y, 20 + rnd() * 80, 2 + rnd() * 5, 0, rnd() < 0.55 ? C.grassDark : '#C3C864');
    }
  }, { res: 1, amp: 2.5, strength: 0.5 });

  /* ---- Layout ------------------------------------------------------------ */
  let L = null, coaster = null, sky = null, W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
  const built = {};
  const buildCoaster = (layout) => {
    const curve = closedCurve(layout.track, 1200), a = Math.round(curve.marks[layout.turnR] * 1200), b = Math.round(curve.marks[layout.turnL] * 1200);
    const seg = (from, to) => { const out = []; for (let i = from; i <= to; i++) out.push(curve.pts[i % 1200]); return out; };
    const rails = (g, pts) => {
      for (let i = 0; i < pts.length; i += 6) { const p = pts[i], nx = Math.sin(p[2]) * 7, ny = -Math.cos(p[2]) * 7; line(g, [[p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]], 2.6, C.redDark); }
      line(g, offset(pts, 7), 4.5, C.redDeep); line(g, offset(pts, -7), 4.5, C.red);
    };
    const xs = curve.pts.map((p) => p[0]), ys = curve.pts.map((p) => p[1]);
    const x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20, y0 = Math.min(...ys) - 20;
    const back = sprite(x0, y0, x1, 700, (g) => {
      layout.posts.forEach((p) => line(g, [[p[0], p[1] + 6], [p[0], 695]], 6, C.redDark));
      rails(g, seg(b, a + 1200));
    }, { amp: 0.9 });
    const front = sprite(x0, 380, x1, 720, (g) => {
      const near = seg(a, b);
      for (let x = -330; x <= 330; x += 110) {
        const p = near.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m));
        line(g, [[x, p[1] + 5], [x, groundY(x) + 22]], 6, C.redDeep);
      }
      rails(g, seg(a - 3, b + 3));
    }, { amp: 0.9 });
    return { pts: curve.pts, total: curve.total, a: a, b: b, back: back, front: front };
  };
  let balloons = [], dice = [], clouds = [];
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const narrow = w < 720, name = narrow ? 'narrow' : 'wide';
    scale = narrow ? w / 890 : Math.min(h / 860, w / 1180);
    ox = w / 2; oy = narrow ? h - 190 - GROUND * scale : (h - 860 * scale) * 0.6;
    if (L !== LAYOUTS[name]) {
      L = LAYOUTS[name];
      coaster = built[name] || (built[name] = buildCoaster(L));
      balloons = L.balloons.map((b, i) => ({ x: b[0], y: b[1], art: balloonArt[b[2]], i: i, popped: 0 }));
      dice = L.dice.map((d, i) => ({ x: d[0], y: d[1], art: dieArt[i], face: i ? 3 : 5, rest: i ? -0.16 : 0.14, roll: 0 }));
      clouds = L.clouds.map((c) => ({ x: c[0], y: c[1], s: c[2] }));
    }
    sky = sprite(0, 0, w, h, (g) => {
      const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, C.skyTop); s.addColorStop(0.85, C.skyLow);
      g.fillStyle = s; g.fillRect(0, 0, w, h);
    }, { res: 1, amp: 0, strength: 0.16 });
    if (last) draw(performance.now(), 0);
  };

  /* ---- Pointer ------------------------------------------------------------ */
  let hovered = null;
  const show = { carousel: true, coaster: true, wheel: true, tent: false };
  let wheelRot = 0.2, wheelBoost = 0, ride = 0.4, rideBoost = 0, train = 0.3, buggyT = 0.6, last = 0, raf = 0, el = 0;
  const start = performance.now();
  const bob = (b) => (reduce ? [0, 0] : [Math.sin(el * 0.7 + b.i * 2) * 8, Math.sin(el * 1.1 + b.i * 1.7) * 12]);
  const near = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r;
  const hit = (m) => {
    if (!m || !L) return null;
    const p = [(m[0] - ox) / scale, (m[1] - oy) / scale];
    for (const d of dice) if (near(p, d.x, d.y, 42)) return { kind: 'die' };
    for (const q of balloons) { const o = bob(q); if (!q.popped && near(p, q.x + o[0], q.y + o[1], 36)) return { kind: 'balloon', o: q }; }
    const c = L.carousel; if (show.carousel && Math.abs(p[0] - c[0]) < 125 * c[1] && p[1] < groundY(c[0]) + 15 && p[1] > groundY(c[0]) - 295 * c[1]) return { kind: 'carousel' };
    for (const l of letters) if (Math.abs(p[0] - l.x) < l.hw && Math.abs(p[1] - L.sign - l.y) < l.hh) return { kind: 'letter', o: l };
    if (Math.abs(p[0]) < 420 && Math.abs(p[1] - L.sign) < 190) return null;
    if (show.wheel && near(p, L.wheel[0], L.wheel[1], 205 * L.wheel[2])) return { kind: 'wheel' };
    return null;
  };
  const confetti = [];
  const burst = (x, y, n) => {
    for (let i = 0; i < n; i++) confetti.push({ x: x, y: y, vx: (Math.random() - 0.5) * 620, vy: -180 - Math.random() * 520, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 14, life: 2.4, c: [C.red, C.teal, C.gold, C.cream, C.leaf][i % 5], round: i % 3 === 0 });
    if (confetti.length > 360) confetti.splice(0, confetti.length - 360);
  };
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const onMove = (e) => {
    const h = hit(local(e)); hovered = h && h.kind === 'letter' ? h.o : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  };
  const onLeave = () => { hovered = null; };
  const onClick = (e) => {
    const m = local(e), h = hit(m), x = (m[0] - ox) / scale, y = (m[1] - oy) / scale, now = performance.now();
    if (h && h.kind === 'wheel') { wheelBoost = 4; return; }
    if (h && h.kind === 'carousel') { rideBoost = 5; return; }
    if (h && h.kind === 'die') { dice.forEach((d) => { d.roll = now; d.face = 1 + Math.floor(Math.random() * 6); }); burst(x, y, 24); return; }
    if (h && h.kind === 'balloon') { h.o.popped = now; burst(x, y, 26); return; }
    if (h && h.kind === 'letter') h.o.spin = now;
    burst(x, y, 55);
  };

  /* ---- Drawing ------------------------------------------------------------ */
  const flag = (x, y, size, color, phase) => {
    const wave = (u) => (reduce ? Math.sin(u * 5) : Math.sin(u * 5 - el * 5 + phase)) * size * 0.1 * u;
    line(ctx, [[x, y], [x, y - size * 1.35]], 5, C.redDeep); dot(ctx, x, y - size * 1.38, 5, C.gold);
    ctx.fillStyle = color; ctx.beginPath(); const top = y - size * 1.28;
    for (let i = 0; i <= 8; i++) ctx.lineTo(x + size * i / 8, top + wave(i / 8) + size * 0.06 * i / 8);
    ctx.lineTo(x + size * 0.76, top + size * 0.3 + wave(0.8));
    for (let i = 8; i >= 0; i--) ctx.lineTo(x + size * i / 8, top + size * (0.56 - 0.06 * i / 8) + wave(i / 8));
    ctx.fill();
  };
  // 1 on the far side, -1 on the near side, easing between them at the bends
  // so the cars turn round smoothly when nothing is hiding the bend
  const facing = (i) => {
    const ease = (d) => Math.sin(Math.max(-1, Math.min(1, d / 22)) * Math.PI / 2), mid = (coaster.a + coaster.b) / 2;
    return i < mid ? -ease(i - coaster.a) : ease(i - coaster.b);
  };
  const cars = (wantFront) => {
    const n = coaster.pts.length;
    for (let k = 0; k < 3; k++) {
      const i = Math.floor((((train - k * 58 / coaster.total) % 1) + 1) % 1 * n) % n, p = coaster.pts[i], front = i >= coaster.a && i < coaster.b;
      if (front !== wantFront) continue;
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]); ctx.scale(1, facing(i)); ctx.translate(0, -11); put(carArt[k]); ctx.restore();
    }
  };

  const draw = (now, dt) => {
    el = (now - start) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = ctx.lineJoin = 'round';
    ctx.drawImage(sky.cv, 0, 0, W, H);
    ctx.translate(ox, oy); ctx.scale(scale, scale);

    {
      const edge = W / scale / 2 + 130;
      clouds.forEach((c) => { if (!reduce) c.x += dt * 9 * c.s; if (c.x > edge) c.x = -edge; at(c.x, c.y, 0, c.s, () => put(cloudArt)); });
    }

    // The train slows on the climbs and speeds up on the drops
    const here = coaster.pts[Math.floor(train * coaster.pts.length) % coaster.pts.length];
    const top = L.sign - 290;
    if (!reduce) train = (train + dt * (120 + Math.max(0, here[1] - top) * 0.5) / coaster.total) % 1;
    if (show.coaster) { put(coaster.back); cars(false); }
    put(hillArt);

    {
      [-285, 285].forEach((x) => { ctx.fillStyle = C.redDeep; ctx.fillRect(x - 13, L.sign + 160, 26, groundY(x) + 16 - L.sign - 160); ctx.fillStyle = C.red; ctx.fillRect(x - 13, L.sign + 160, 17, groundY(x) + 16 - L.sign - 160); });
      [-285, 285].forEach((x) => { put(tuftArt, x - 9, groundY(x) + 22); put(tuftArt, x + 10, groundY(x) + 24); });
      ctx.save(); ctx.translate(0, L.sign);
      flag(0, -205, 48, C.teal, 0);
      put(signArt);
      // Lights chase round the sign, fading up and down
      bulbPts.forEach((b, i) => {
        ctx.globalAlpha = 1;
        put(bulbArt[0], b[0], b[1]);
        ctx.globalAlpha = reduce ? 1 : clamp(0.6 + Math.sin(el * 1.5 - i * 0.79) * 0.9);
        put(bulbArt[1], b[0], b[1]);
      });
      ctx.globalAlpha = 1;
      letters.forEach((l, i) => {
        const t = reduce ? 1 : clamp((el - 0.15 - i * 0.08) / 0.9);
        if (hovered === l && now - l.hot > 650) l.hot = now;
        let y = l.y - (1 - bounce(t)) * (L.sign + 420), rot = l.tilt + (1 - cubic(t)) * 1.2, sc = 1;
        if (!reduce) y += Math.sin(el * 2.2 - i * 0.55) * 3;
        const hk = l.hot ? clamp((now - l.hot) / 600) : 1;
        if (hk < 1) { y -= Math.sin(hk * Math.PI) * 20; rot += Math.sin(hk * Math.PI * 3) * 0.2 * (1 - hk); }
        if (l.spin) { const k = clamp((now - l.spin) / 900); rot += cubic(k) * TAU; sc = 1 + Math.sin(k * Math.PI) * 0.25; if (k >= 1) l.spin = 0; }
        at(l.x, y, rot, sc, () => put(l.art));
      });
      ctx.restore();
    }

    if (show.coaster) { put(coaster.front); cars(true); }

    // In front of the coaster, so the track passes behind the hub
    if (show.wheel) {
      const w = L.wheel, base = groundY(w[0]) + 12, foot = 112 * w[2];
      wheelBoost *= Math.pow(0.4, dt); wheelRot += dt * ((reduce ? 0 : 0.22) + wheelBoost);
      [-foot, foot].forEach((x) => line(ctx, [[w[0], w[1]], [w[0] + x, base]], 15 * w[2], '#C9853F'));
      at(w[0], w[1], wheelRot, w[2], () => put(wheelArt));
      for (let i = 0; i < 9; i++) { const a = wheelRot + i / 9 * TAU; at(w[0] + Math.cos(a) * R * w[2], w[1] + Math.sin(a) * R * w[2], reduce ? 0 : Math.sin(el * 2 + i) * 0.08, w[2], () => put(cabinArt[i % 3])); }
    }

    {
      at(L.doghouse[0], groundY(L.doghouse[0]) + 20, 0, L.doghouse[1], () => put(doghouseArt));
      const t = L.tent, ty0 = groundY(t[0]);
      if (show.tent) at(t[0], ty0, 0, t[1], () => { flag(0, -318, 44, C.red, 1.5); put(tentArt); });
      const c = L.carousel;
      rideBoost *= Math.pow(0.45, dt); ride += dt * ((reduce ? 0 : 0.6) + rideBoost);
      if (show.carousel) at(c[0], groundY(c[0]), 0, c[1], () => {
        flag(0, -290, 34, C.red, 3);
        const horses = [];
        for (let i = 0; i < 6; i++) { const a = ride + i / 6 * TAU; horses.push({ x: Math.cos(a) * 92, z: Math.sin(a), i: i }); }
        const horse = (h) => { const s = 0.86 + h.z * 0.14; ctx.save(); ctx.translate(h.x, -76 + h.z * 8 + Math.sin(ride * 4 + h.i * 2.1) * 9); ctx.scale(h.z > 0 ? -s : s, s); put(horseArt[h.i % 3]); ctx.restore(); };
        horses.sort((a, b) => a.z - b.z);
        // Far horses pass behind the centre column
        put(carouselBack); horses.filter((h) => h.z <= 0 && Math.abs(h.x) > 40).forEach(horse);
        horses.filter((h) => h.z > 0).forEach(horse);
        put(carouselTop);
      });
      L.bushes.forEach((b) => at(b[0], groundY(b[0]) + 14, reduce ? 0 : Math.sin(el * 1.2 + b[0]) * 0.02, b[1], () => put(bushArt[b[2]])));
      [[-470, 60], [-150, 48], [120, 34], [410, 70], [560, 95], [-620, 110]].forEach((g) => put(tuftArt, g[0], groundY(g[0]) + g[1]));

      dice.forEach((d) => {
        const k = d.roll ? clamp((now - d.roll) / 950) : 1;
        oval(ctx, d.x, d.y + 31, 34 - Math.sin(k * Math.PI) * 14, 6, 0, 'rgba(53,80,40,.4)');
        at(d.x, d.y - Math.abs(Math.sin(k * Math.PI * (k < 0.7 ? 1.43 : 1))) * (1 - k) * 190, d.rest + (1 - cubic(k)) * TAU * 2, 1, () => put(d.art[k < 0.75 ? 1 + Math.floor(k * 14) % 6 : d.face]));
        if (k >= 1) d.roll = 0;
      });

      if (!reduce) buggyT = (buggyT + dt * 0.075) % 1;
      const span = W / scale + 260, bx = -span / 2 + buggyT * span, by = L.buggy + bx * bx * 0.00008;
      oval(ctx, bx, by + 20, 78, 7, 0, 'rgba(53,80,40,.4)');
      at(bx, by, Math.atan(bx * 0.00016), 1, () => { put(buggyArt, 0, reduce ? 0 : Math.sin(el * 18) * 0.8); [-48, 50].forEach((x) => at(x, 8, reduce ? 0 : el * 11, 1, () => put(tyreArt))); });

      balloons.forEach((b) => {
        let rise = 0;
        if (b.popped) { const s = (now - b.popped) / 1000; if (s < 1.6) return; rise = (1 - cubic(clamp((s - 1.6) / 2.2))) * 700; if (s > 3.8) b.popped = 0; }
        const o = bob(b), x = b.x + o[0], y = b.y + o[1] + rise;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 38); ctx.bezierCurveTo(x + 12 - o[0], y + 58, x - 12 - o[0], y + 74, x - o[0] * 0.8, y + 98); ctx.stroke();
        at(x, y, o[0] * 0.012, 1, () => put(b.art));
      });
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i]; c.life -= dt; if (c.life <= 0) { confetti.splice(i, 1); continue; }
      c.vy += 760 * dt; c.vx *= 0.985; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
      ctx.save(); ctx.globalAlpha = clamp(c.life * 2); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.scale(1, 0.35 + Math.abs(Math.cos(c.r * 1.7)) * 0.65);
      if (c.round) dot(ctx, 0, 0, 5.5, c.c); else { ctx.fillStyle = c.c; ctx.fillRect(-5, -8, 10, 16); }
      ctx.restore();
    }
  };
  const loop = (now) => {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now;
    draw(now, dt);
    raf = requestAnimationFrame(loop);
  };

  resize();
  if (!L) throw new Error('The hero has no size');
  const ro = new ResizeObserver(() => { if (host.clientWidth !== W || host.clientHeight !== H) resize(); });
  ro.observe(host);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  last = performance.now(); raf = requestAnimationFrame(loop);
  // Stop drawing while the hero is scrolled out of view.
  let onScreen = true;
  const io = new IntersectionObserver((entries) => {
    const v = entries[entries.length - 1].isIntersecting;
    if (v && !onScreen) { last = performance.now(); raf = requestAnimationFrame(loop); }
    else if (!v && onScreen) cancelAnimationFrame(raf);
    onScreen = v;
  });
  io.observe(host);
  return {
    setVisible: (ride, on) => { show[ride] = on; },
    isVisible: (ride) => show[ride],
    dispose: () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('click', onClick); }
  };
}
window.initCarnivalScene2D = initCarnivalScene2D;
})();
