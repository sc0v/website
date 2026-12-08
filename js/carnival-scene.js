/* Spring Carnival 3D hero scene (Three.js r149, UMD build: window.THREE).
   initCarnivalScene(canvas, host, THREE) -> { dispose() }
   Letter outlines are Bungee (SIL OFL) glyphs for S P R I N G C A V L,
   extracted from @fontsource/bungee with opentype.js by the redesign
   handoff's tools/extract-glyphs.js. Rerun that to add letters or digits.
   Under prefers-reduced-motion the scene holds still: no bobbing letters,
   chasing lights, turning wheel, driving buggy, waving flag or parallax.
   Things the visitor sets off (clicks, rolling the dice) still play.
   Rendering pauses while the hero is off screen. */
(function () {
const GLYPHS = {"u":1000,"g":{"S":{"a":650,"o":"M 403 0 L 403 0 L 87 0 Q 51 0 51 36 L 51 36 L 51 153 Q 51 189 87 189 L 87 189 L 356 189 Q 369 189 376 198 Q 382 206 382 218 L 382 218 Q 382 235 376 243 Q 369 251 356 252 L 356 252 L 206 273 Q 136 284 94 320 Q 51 355 51 439 L 51 439 L 51 544 Q 51 630 106 675 Q 161 720 258 720 L 258 720 L 538 720 Q 574 720 574 684 L 574 684 L 574 565 Q 574 529 538 529 L 538 529 L 305 529 Q 278 529 278 499 L 278 499 Q 278 470 305 467 L 305 467 L 454 447 Q 501 440 536 423 Q 571 405 591 371 Q 610 337 610 281 L 610 281 L 610 176 Q 610 91 555 46 Q 500 0 403 0 Z"},"P":{"a":682,"o":"M 260 0 L 260 0 L 105 0 Q 69 0 69 36 L 69 36 L 69 684 Q 69 720 105 720 L 105 720 L 411 720 Q 502 720 554 696 Q 605 671 626 627 Q 647 583 647 525 L 647 525 L 647 397 Q 647 339 626 295 Q 605 251 554 227 Q 502 202 411 202 L 411 202 L 296 202 L 296 36 Q 296 0 260 0 Z M 384 533 L 294 533 L 294 382 L 384 382 Q 413 382 422 397 Q 431 412 431 431 L 431 431 L 431 484 Q 431 504 422 519 Q 413 533 384 533 L 384 533 Z"},"R":{"a":743,"o":"M 259 0 L 259 0 L 105 0 Q 69 0 69 36 L 69 36 L 69 684 Q 69 720 105 720 L 105 720 L 438 720 Q 513 720 556 699 Q 599 678 617 641 Q 635 603 635 553 L 635 553 L 635 507 Q 635 465 623 436 Q 611 407 579 393 L 579 393 Q 634 387 667 349 Q 700 311 700 248 L 700 248 L 700 36 Q 700 0 664 0 L 664 0 L 509 0 Q 473 0 473 36 L 473 36 L 473 189 Q 473 212 465 222 Q 456 232 435 232 L 435 232 L 295 232 L 295 36 Q 295 0 259 0 Z M 370 540 L 295 540 L 295 412 L 370 412 Q 396 412 405 426 Q 414 439 414 459 L 414 459 L 414 493 Q 414 513 405 527 Q 396 540 370 540 L 370 540 Z"},"I":{"a":605,"o":"M 515 0 L 89 0 Q 53 0 53 36 L 53 36 L 53 155 Q 53 191 89 191 L 89 191 L 188 191 L 188 527 L 89 527 Q 53 527 53 563 L 53 563 L 53 684 Q 53 720 89 720 L 89 720 L 515 720 Q 551 720 551 684 L 551 684 L 551 563 Q 551 527 515 527 L 515 527 L 418 527 L 418 191 L 515 191 Q 551 191 551 155 L 551 155 L 551 36 Q 551 0 515 0 L 515 0 Z"},"N":{"a":753,"o":"M 255 0 L 255 0 L 105 0 Q 69 0 69 36 L 69 36 L 69 684 Q 69 720 105 720 L 105 720 L 209 720 Q 245 720 268 693 L 268 693 L 462 471 L 462 684 Q 462 720 498 720 L 498 720 L 648 720 Q 684 720 684 684 L 684 684 L 684 36 Q 684 0 648 0 L 648 0 L 498 0 Q 462 0 462 36 L 462 36 L 462 159 L 291 366 L 291 36 Q 291 0 255 0 Z"},"G":{"a":708,"o":"M 619 0 L 619 0 L 304 0 Q 178 0 118 50 Q 58 100 58 204 L 58 204 L 58 516 Q 58 620 118 670 Q 178 720 304 720 L 304 720 L 554 720 Q 590 720 590 684 L 590 684 L 590 563 Q 590 527 554 527 L 554 527 L 346 527 Q 285 527 285 477 L 285 477 L 285 238 Q 285 189 331 189 L 331 189 L 428 189 L 428 345 Q 428 381 464 381 L 464 381 L 619 381 Q 655 381 655 345 L 655 345 L 655 36 Q 655 0 619 0 Z"},"C":{"a":628,"o":"M 548 0 L 548 0 L 304 0 Q 178 0 118 50 Q 58 100 58 204 L 58 204 L 58 515 Q 58 620 118 670 Q 178 720 304 720 L 304 720 L 548 720 Q 584 720 584 684 L 584 684 L 584 563 Q 584 527 548 527 L 548 527 L 347 527 Q 286 527 286 477 L 286 477 L 286 239 Q 286 191 347 191 L 347 191 L 548 191 Q 584 191 584 155 L 584 155 L 584 36 Q 584 0 548 0 Z"},"A":{"a":730,"o":"M 273 176 L 273 36 Q 273 0 237 0 L 237 0 L 90 0 Q 54 0 54 36 L 54 36 L 54 300 Q 54 330 64 369 Q 73 408 93 460 L 93 460 L 180 687 Q 191 720 231 720 L 231 720 L 500 720 Q 539 720 550 687 L 550 687 L 637 460 Q 657 408 667 369 Q 676 330 676 300 L 676 300 L 676 36 Q 676 0 640 0 L 640 0 L 489 0 Q 450 0 450 36 L 450 36 L 450 176 L 273 176 Z M 330 510 L 330 510 L 283 358 L 440 358 L 393 510 Q 386 527 374 527 L 374 527 L 349 527 Q 337 527 330 510 Z"},"V":{"a":730,"o":"M 495 0 L 495 0 L 235 0 Q 216 0 204 7 Q 192 14 184 33 L 184 33 L 86 278 Q 74 308 67 328 Q 60 348 57 369 Q 54 389 54 420 L 54 420 L 54 684 Q 54 720 90 720 L 90 720 L 249 720 Q 288 720 288 684 L 288 684 L 288 408 Q 288 398 290 388 Q 292 378 296 367 L 296 367 L 343 227 Q 348 210 362 210 L 362 210 L 373 210 Q 387 210 392 227 L 392 227 L 439 368 Q 443 379 445 389 Q 447 399 447 409 L 447 409 L 447 684 Q 447 720 483 720 L 483 720 L 640 720 Q 676 720 676 684 L 676 684 L 676 420 Q 676 389 673 369 Q 670 348 663 328 Q 656 308 644 278 L 644 278 L 546 33 Q 539 14 527 7 Q 515 0 495 0 Z"},"L":{"a":695,"o":"M 614 0 L 614 0 L 105 0 Q 69 0 69 36 L 69 36 L 69 684 Q 69 720 105 720 L 105 720 L 260 720 Q 296 720 296 684 L 296 684 L 296 189 L 433 189 L 433 351 Q 433 387 469 387 L 469 387 L 614 387 Q 650 387 650 351 L 650 351 L 650 36 Q 650 0 614 0 Z"}}};
function initCarnivalScene(canvas, host, T) {
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  const renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0xC41230, 21, 43);
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
  scene.add(new T.HemisphereLight(0xffffff, 0x5a0a18, 1.0));
  const sun = new T.DirectionalLight(0xfff4ec, 1.6);
  sun.position.set(4, 12, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -8 });
  scene.add(sun);
  const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.4, metalness: 0.05 }, o || {}));
  const stripeTex = (n, a, b) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 16;
    const g = cv.getContext('2d');
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / n, 0, 256 / n + 1, 16); }
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
  };
  const checkTex = () => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#C41230'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#B00F2A'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 14); t.magFilter = T.NearestFilter; return t;
  };
  const floor = new T.Mesh(new T.PlaneGeometry(56, 56), new T.MeshStandardMaterial({ map: checkTex(), roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const roundedShape = (w, h, r) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const roundedBox = (w, h, d, r) => {
    const g = new T.ExtrudeGeometry(roundedShape(w - 2 * r, h - 2 * r, Math.min(w, h) * 0.08), { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 4, curveSegments: 6 });
    g.center(); return g;
  };
  const F = GLYPHS;
  const glyphShapes = (ch) => {
    const sp = new T.ShapePath(); const t = F.g[ch].o.split(' '); let i = 0;
    while (i < t.length) {
      const c = t[i++];
      if (c === 'M') sp.moveTo(+t[i++], +t[i++]);
      else if (c === 'L') sp.lineTo(+t[i++], +t[i++]);
      else if (c === 'Q') { const a = +t[i++], b = +t[i++], x = +t[i++], y = +t[i++]; sp.quadraticCurveTo(a, b, x, y); }
      else if (c === 'C') { const a = +t[i++], b = +t[i++], c2 = +t[i++], d = +t[i++], x = +t[i++], y = +t[i++]; sp.bezierCurveTo(a, b, c2, d, x, y); }
    }
    return sp.toShapes(false);
  };
  const S = 0.00158, DEPTH = 0.42;
  const faceMat = mat(0xFFFFFF, { roughness: 0.3 });
  const sideMat = mat(0x8C0E24, { roughness: 0.45 });
  const sign = new T.Group();
  scene.add(sign);
  const letters = [];
  const lines = [['SPRING', 3.15], ['CARNIVAL', 1.55]];
  const glyphCache = {};
  lines.forEach((ln, li) => {
    const word = ln[0];
    let total = 0; for (const ch of word) total += F.g[ch].a * S;
    let x = -total / 2;
    [...word].forEach((ch, ci) => {
      if (!glyphCache[ch]) {
        const g = new T.ExtrudeGeometry(glyphShapes(ch), { depth: DEPTH / S, bevelEnabled: true, bevelThickness: 22, bevelSize: 14, bevelSegments: 3, curveSegments: 8 });
        g.scale(S, S, S); g.computeBoundingBox();
        // Read the centre first: translate() updates boundingBox in place.
        const cx = (g.boundingBox.min.x + g.boundingBox.max.x) / 2;
        g.translate(-cx, 0, -DEPTH / 2);
        glyphCache[ch] = { geo: g, cx: cx };
      }
      const gc = glyphCache[ch];
      const m = new T.Mesh(gc.geo, [faceMat, sideMat]);
      m.castShadow = true;
      const L = { mesh: m, bx: x + gc.cx, by: ln[1], idx: letters.length, hot: 0, spin: 0 };
      m.userData.letter = L;
      m.position.set(L.bx, L.by, 0.2);
      sign.add(m); letters.push(L);
      x += F.g[ch].a * S;
    });
  });
  const board = new T.Mesh(roundedBox(11.6, 3.9, 0.4, 0.1), mat(0x8C0E24, { roughness: 0.6 }));
  board.position.set(0, 2.9, -0.45); board.castShadow = true; board.receiveShadow = true; sign.add(board);
  const postMat = mat(0x1B1B1F, { roughness: 0.7 });
  [-4.6, 4.6].forEach((px) => { const p = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.95, 16), postMat); p.position.set(px, 0.475, -0.45); sign.add(p); });
  const bulbs = [];
  const bulbGeo = new T.SphereGeometry(0.1, 14, 10);
  const frame = roundedShape(11.0, 3.6, 0.7).getSpacedPoints(76);
  frame.pop();
  frame.forEach((p, i) => {
    const bm = new T.MeshStandardMaterial({ color: 0xFFF3D6, emissive: 0xFFD27A, emissiveIntensity: 1 });
    const b = new T.Mesh(bulbGeo, bm); b.position.set(p.x, p.y + 2.9, -0.2); sign.add(b); bulbs.push(bm);
  });
  const wheel = new T.Group(); wheel.position.set(9.2, 4.0, -6.5); scene.add(wheel);
  const wheelSpin = new T.Group(); wheel.add(wheelSpin);
  const white = mat(0xFFFFFF, { roughness: 0.35 });
  wheelSpin.add(new T.Mesh(new T.TorusGeometry(3.2, 0.09, 10, 80), white));
  wheelSpin.add(new T.Mesh(new T.TorusGeometry(2.6, 0.05, 8, 80), white));
  const cabins = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sp = new T.Mesh(new T.BoxGeometry(0.06, 3.2, 0.06), white);
    sp.position.set(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0); sp.rotation.z = a - Math.PI / 2; wheelSpin.add(sp);
    const cab = new T.Mesh(roundedBox(0.55, 0.5, 0.5, 0.08), mat(i % 2 ? 0xFFFFFF : 0x8C0E24));
    cab.castShadow = true; wheel.add(cab); cabins.push({ mesh: cab, a: a });
  }
  const hub = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.4, 24), mat(0x8C0E24)); hub.rotation.x = Math.PI / 2; wheelSpin.add(hub);
  [-0.8, 0.8].forEach((lx) => { const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 4.6, 10), white); leg.position.set(lx, -2.1, 0); leg.rotation.z = lx > 0 ? 0.36 : -0.36; leg.castShadow = true; wheel.add(leg); });
  const tent = new T.Group(); tent.position.set(-8.6, 0, -5.5); scene.add(tent);
  const tm = new T.MeshStandardMaterial({ map: stripeTex(16, '#FFFFFF', '#C41230'), roughness: 0.6 });
  const base = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 2.0, 32, 1, true), tm); base.position.y = 1.0; base.castShadow = true; tent.add(base);
  const roof = new T.Mesh(new T.ConeGeometry(2.6, 2.2, 32), tm); roof.position.y = 3.1; roof.castShadow = true; tent.add(roof);
  const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.8, 8), postMat); pole.position.y = 4.5; tent.add(pole);
  const flag = new T.Mesh(new T.PlaneGeometry(0.7, 0.4), mat(0xFFFFFF, { side: T.DoubleSide })); flag.position.set(0.36, 4.7, 0); tent.add(flag);
  const makeDie = (color) => {
    const g = new T.Group();
    const box = new T.Mesh(roundedBox(1, 1, 1, 0.13), mat(color, { roughness: 0.3 })); box.castShadow = true; g.add(box);
    const d = 0.24, pg = new T.SphereGeometry(0.085, 14, 10), pm = mat(color === 0xFFFFFF ? 0xC41230 : 0xFFFFFF);
    const L = { 1: [[0, 0]], 2: [[-d, -d], [d, d]], 3: [[-d, -d], [0, 0], [d, d]], 4: [[-d, -d], [d, d], [-d, d], [d, -d]], 5: [[-d, -d], [d, d], [-d, d], [d, -d], [0, 0]], 6: [[-d, -d], [d, d], [-d, d], [d, -d], [-d, 0], [d, 0]] };
    const s = 0.47;
    const faces = [[1, (u, v) => [u, v, s]], [6, (u, v) => [u, v, -s]], [2, (u, v) => [u, s, v]], [5, (u, v) => [u, -s, v]], [3, (u, v) => [s, u, v]], [4, (u, v) => [-s, u, v]]];
    faces.forEach((f) => L[f[0]].forEach((uv) => { const p = new T.Mesh(pg, pm); const q = f[1](uv[0], uv[1]); p.position.set(q[0], q[1], q[2]); g.add(p); }));
    return g;
  };
  const dice = [
    { obj: makeDie(0xFFFFFF), x: -5.2, z: 2.6, rot: [0, 0.5, 0] },
    { obj: makeDie(0x8C0E24), x: 5.0, z: 2.9, rot: [0, -0.4, 0] }
  ];
  dice.forEach((d) => { d.base = d.rot.slice(); d.obj.position.set(d.x, 0.5, d.z); d.obj.userData.die = d; scene.add(d.obj); });
  const buggy = new T.Group(); scene.add(buggy);
  const shell = new T.Mesh(new T.SphereGeometry(0.5, 32, 16), mat(0xFFFFFF, { roughness: 0.2 })); shell.scale.set(2.0, 0.55, 0.7); shell.position.y = 0.36; shell.castShadow = true; buggy.add(shell);
  const stripe = new T.Mesh(new T.SphereGeometry(0.505, 32, 16, 0, Math.PI * 2, 0.0, 0.35), mat(0xC41230)); stripe.scale.copy(shell.scale); stripe.position.copy(shell.position); buggy.add(stripe);
  const wheels = [];
  [[0.75, 0], [-0.7, 0.28], [-0.7, -0.28]].forEach((w) => { const wh = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.08, 18), postMat); wh.rotation.x = Math.PI / 2; wh.position.set(w[0], 0.16, w[1]); buggy.add(wh); wheels.push(wh); });
  const confetti = [];
  const cGeo = new T.PlaneGeometry(0.14, 0.24);
  const cMats = [mat(0xFFFFFF, { side: T.DoubleSide }), mat(0xC41230, { side: T.DoubleSide }), mat(0x1B1B1F, { side: T.DoubleSide }), mat(0xFFD27A, { side: T.DoubleSide })];
  for (let i = 0; i < 180; i++) { const c = new T.Mesh(cGeo, cMats[i % 4]); c.visible = false; scene.add(c); confetti.push({ m: c, v: new T.Vector3(), r: new T.Vector3(), life: 0 }); }
  let cIdx = 0;
  const burst = (pt) => {
    for (let k = 0; k < 60; k++) {
      const c = confetti[cIdx++ % confetti.length];
      c.m.position.copy(pt); c.m.visible = true; c.life = 2.6;
      c.v.set((Math.random() - 0.5) * 7, 4 + Math.random() * 6, (Math.random() - 0.5) * 5);
      c.r.set(Math.random() * 10, Math.random() * 10, Math.random() * 10);
    }
  };
  const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
  const cubic = (t) => 1 - Math.pow(1 - t, 3);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ray = new T.Raycaster(), ndc = new T.Vector2(-9, -9);
  const pickables = letters.map((l) => l.mesh).concat([wheelSpin], dice.map((d) => d.obj));
  let tx = 0, ty = 0, wheelBoost = 0, hovered = null;
  const findHit = () => {
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.letter && !o.userData.die && o !== wheelSpin) o = o.parent;
    return o ? { obj: o, point: hits[0].point } : null;
  };
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (!reduce) { tx = ndc.x; ty = ndc.y; }
    const h = findHit();
    hovered = h ? h.obj : null;
    if (h && h.obj.userData.letter) h.obj.userData.letter.hot = performance.now();
    const cur = h ? 'pointer' : 'default';
    canvas.style.cursor = cur;
  };
  const onLeave = () => { tx = 0; ty = 0; ndc.set(-9, -9); hovered = null; };
  const onClick = () => {
    const h = findHit();
    if (h && h.obj.userData.letter) { h.obj.userData.letter.spin = performance.now(); burst(h.point); return; }
    if (h && h.obj === wheelSpin) { wheelBoost = 4; return; }
    if (h && h.obj.userData.die) { roll(); return; }
    ray.setFromCamera(ndc, camera);
    const gp = ray.intersectObject(floor)[0];
    burst(gp ? gp.point.clone().setY(0.4) : new T.Vector3(0, 3, 0));
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 720 ? 52 : 38; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  const start = performance.now();
  let last = start, raf = 0;
  const roll = () => {
    const now = performance.now();
    dice.forEach((d) => {
      d.rollStart = now;
      const q = () => Math.floor(Math.random() * 4) * Math.PI / 2;
      d.base = [q(), d.rot[1] + q(), q()];
      d.extra = [2 + Math.floor(Math.random() * 2), 1, 2];
    });
    burst(new T.Vector3(0, 1, 2.5));
  };
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const el = (now - start) / 1000;
    const sp = reduce ? 0 : clamp((window.scrollY || 0) / Math.max(1, window.innerHeight * 0.9));
    letters.forEach((L, i) => {
      const t = reduce ? 1 : clamp((el - 0.15 - i * 0.08) / 0.9);
      let y = L.by + 6 * (1 - bounce(t));
      if (!reduce) y += Math.sin(el * 2.2 - i * 0.55) * 0.06;
      const hk = clamp((now - L.hot) / 600);
      if (L.hot && hk < 1) y += Math.sin(hk * Math.PI) * 0.45;
      let ry = (1 - cubic(t)) * Math.PI * 1.5, rz = 0;
      if (L.hot && hk < 1) rz = Math.sin(hk * Math.PI * 3) * 0.18 * (1 - hk);
      if (L.spin) { const sk = clamp((now - L.spin) / 900); ry += cubic(sk) * Math.PI * 2; if (sk >= 1) L.spin = 0; }
      if (hovered === L.mesh) L.hot = L.hot && hk < 1 ? L.hot : now;
      L.mesh.position.set(L.bx, y, 0.2);
      L.mesh.rotation.set(0, ry, rz);
    });
    bulbs.forEach((b, i) => { b.emissiveIntensity = reduce ? 1.2 : (Math.sin(el * 7 - i * 0.7) > 0.2 ? 2.2 : 0.25); });
    wheelBoost *= Math.pow(0.4, dt);
    wheelSpin.rotation.z += dt * ((reduce ? 0 : 0.25) + wheelBoost);
    cabins.forEach((c) => { const a = c.a + wheelSpin.rotation.z; c.mesh.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2 - 0.45, 0); });
    flag.rotation.y = reduce ? 0.2 : Math.sin(el * 3) * 0.3;
    const bt = reduce ? 0.68 : ((el * 0.13) % 1);
    buggy.position.set(-13 + bt * 26, 0, 4.4);
    if (!reduce) wheels.forEach((w) => { w.rotation.y += dt * 14; });
    dice.forEach((d) => {
      let y = 0.5, rx = d.base[0], ry = d.base[1], rz = d.base[2];
      if (d.rollStart) {
        const k = clamp((now - d.rollStart) / 950), e = 1 - cubic(k);
        y += Math.sin(k * Math.PI) * 2.2;
        rx += d.extra[0] * Math.PI * 2 * e; ry += d.extra[1] * Math.PI * e; rz += d.extra[2] * Math.PI * 2 * e;
        if (k >= 1) d.rollStart = 0;
      }
      d.obj.position.y = y; d.obj.rotation.set(rx, ry, rz);
    });
    confetti.forEach((c) => {
      if (c.life <= 0) return;
      c.life -= dt; c.v.y -= 9 * dt; c.v.multiplyScalar(0.985);
      c.m.position.addScaledVector(c.v, dt);
      c.m.rotation.x += c.r.x * dt; c.m.rotation.y += c.r.y * dt;
      if (c.m.position.y < 0.02) { c.m.position.y = 0.02; c.v.set(0, 0, 0); }
      if (c.life <= 0) c.m.visible = false;
    });
    sign.rotation.y += ((tx * 0.18) - sign.rotation.y) * 0.06;
    sign.rotation.x += ((-ty * 0.05) - sign.rotation.x) * 0.06;
    const narrow = host.clientWidth < 720;
    sign.scale.setScalar(narrow ? 0.55 : 1);
    camera.position.set(tx * (narrow ? 0.3 : 0.8), (narrow ? 3.0 : 3.4) + ty * 0.4 + sp * 2.2, (narrow ? 16 : 16.5) + sp * 3);
    camera.lookAt(0, (narrow ? 1.9 : 2.5) + sp * 1.2, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  // Stop drawing while the hero is scrolled out of view.
  let onScreen = true;
  const io = new IntersectionObserver((entries) => {
    const v = entries[0].isIntersecting;
    if (v && !onScreen) { last = performance.now(); raf = requestAnimationFrame(loop); }
    else if (!v && onScreen) cancelAnimationFrame(raf);
    onScreen = v;
  });
  io.observe(host);
  return {
    dispose: () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('click', onClick); renderer.dispose(); }
  };
}
window.initCarnivalScene = initCarnivalScene;
})();
