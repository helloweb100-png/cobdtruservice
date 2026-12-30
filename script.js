/* Construservice — «Del plano a la llave». JS puro + anime.js 3.2.2 (solo conteos, con respaldo). */
"use strict";

/* Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos). Vacío = se ocultan botón y envío. */
const WHATSAPP_NUMBER = "525612922152";

(function () {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn("[construservice]", e); } };
  const waUrl = (t) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(t);
  const rand = (a, b) => a + Math.random() * (b - a);
  const irand = (a, b) => Math.floor(rand(a, b + 1));

  let heroGo = false;
  const scrollFns = [];

  /* ---------- WhatsApp ---------- */
  safe(function () {
    if (!WHATSAPP_NUMBER) {
      root.classList.add("no-wa");
      $$("[data-wa],.wa-fab,.wa-only").forEach((e) => { e.hidden = true; });
      return;
    }
    $$("[data-wa]").forEach((a) => {
      a.href = waUrl(a.getAttribute("data-wa"));
      a.target = "_blank";
      a.rel = "noopener";
    });
  });

  /* ---------- Imágenes: reserva si falla ---------- */
  safe(function () {
    $$("img[data-fb]").forEach((img) => {
      img.addEventListener("error", function once() {
        const fb = img.getAttribute("data-fb");
        img.removeEventListener("error", once);
        if (fb) {
          img.addEventListener("error", () => { img.style.visibility = "hidden"; }, { once: true });
          img.src = ["https:", "", "images.unsplash.com", "photo-" + fb].join("/") + "?auto=format&fit=crop&w=1200&q=75";
        }
      });
    });
  });

  /* ---------- Cargador ---------- */
  function startHero() {
    if (heroGo) return;
    heroGo = true;
    revealGeometry();
  }
  safe(function () {
    const L = $("#loader");
    if (!L) { startHero(); return; }
    const bar = $("#ldBar"), num = $("#ldNum");
    const t0 = performance.now();
    let loaded = document.readyState === "complete", done = false;
    window.addEventListener("load", () => { loaded = true; });
    function finish() {
      if (done) return; done = true;
      L.classList.add("open");
      setTimeout(() => { L.classList.add("gone"); startHero(); }, 620);
    }
    function tick(now) {
      const el = now - t0;
      const p = clamp(el / 1800);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(2, "0");
      if (el >= 1500 && loaded || el >= 1800) { if (num) num.textContent = "100"; finish(); return; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(finish, 2100);
    setTimeout(startHero, 2900);
  });

  /* ---------- Revelado + respaldo por geometría ---------- */
  const revSel = ".rv,.rv-l,.rv-mask,.rv-clip";
  function revealGeometry() {
    const vh = window.innerHeight;
    $$(revSel).forEach((el) => {
      if (el.classList.contains("in")) return;
      if (!heroGo && el.closest(".hero")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) el.classList.add("in");
    });
  }
  safe(function () {
    const targets = $$(revSel);
    if (reduce || !("IntersectionObserver" in window)) { targets.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        if (!heroGo && e.target.closest(".hero")) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach((t) => io.observe(t));
    setTimeout(revealGeometry, 2000);
    setTimeout(revealGeometry, 3500);
  });
  window.addEventListener("resize", () => requestAnimationFrame(revealGeometry));

  /* ---------- Header / menú ---------- */
  safe(function () {
    const b = $("#burger"), m = $("#menu");
    if (!b || !m) return;
    function set(open) {
      root.classList.toggle("menu-open", open);
      m.classList.toggle("on", open);
      m.setAttribute("aria-hidden", String(!open));
      b.setAttribute("aria-expanded", String(open));
      b.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.style.overflow = open ? "hidden" : "";
    }
    b.addEventListener("click", () => set(!m.classList.contains("on")));
    m.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("on")) { set(false); b.focus(); } });
    window.matchMedia("(min-width:1100px)").addEventListener("change", (e) => { if (e.matches) set(false); });
  });

  /* ---------- Manifiesto: palabra por palabra ---------- */
  let manifWords = [], manifEl = null;
  safe(function () {
    manifEl = $("[data-words]");
    if (!manifEl) return;
    const txt = manifEl.textContent.trim();
    manifEl.setAttribute("aria-label", txt);
    manifEl.textContent = "";
    txt.split(/\s+/).forEach((w, i, arr) => {
      const s = document.createElement("span");
      s.className = "wd"; s.textContent = w; s.setAttribute("aria-hidden", "true");
      manifEl.appendChild(s);
      if (i < arr.length - 1) manifEl.appendChild(document.createTextNode(" "));
      manifWords.push(s);
    });
    root.classList.add("scrub-ok");
  });
  scrollFns.push(function (vh) {
    if (!manifEl || !manifWords.length) return;
    const r = manifEl.getBoundingClientRect();
    const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.3));
    const n = Math.round(p * manifWords.length * 1.05);
    manifWords.forEach((w, i) => w.classList.toggle("lit", i < n));
  });

  /* ---------- Geometría isométrica ---------- */
  const iso = (x, y, z) => [320 + (x - y) * 34.64, 230 + (x + y) * 20 - z * 40];
  const P = (a) => a.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const poly = (pts, cls, extra) => '<polygon class="' + cls + '" points="' + P(pts) + '" ' + (extra || "") + "/>";
  function faces(x0, y0, z0, x1, y1, z1) {
    return {
      top: [iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)],
      left: [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)],
      right: [iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)]
    };
  }
  const line = (a, b, cls, extra) => '<path class="' + cls + '" d="M' + a[0].toFixed(1) + " " + a[1].toFixed(1) + "L" + b[0].toFixed(1) + " " + b[1].toFixed(1) + '" ' + (extra || "") + "/>";
  const pathD = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");

  /* ---------- Edificio del hero ---------- */
  safe(function () {
    const svg = $("#heroBld");
    if (!svg) return;
    const H = 1.1, FL = 4;
    const top = FL * H;
    let h = '<defs><clipPath id="hbClip"><polygon points="' + P([iso(0, 4, 0), iso(6, 4, 0), iso(6, 0, 0), iso(6, 0, top), iso(0, 0, top), iso(0, 4, top)]) + '"/></clipPath>' +
      '<linearGradient id="scanG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB000" stop-opacity="0"/><stop offset=".85" stop-color="#FFB000" stop-opacity=".45"/><stop offset="1" stop-color="#FFE29A" stop-opacity=".9"/></linearGradient></defs>';
    h += '<ellipse class="orb" cx="355" cy="335" rx="285" ry="135"/>';
    for (let i = 0; i < FL; i++) {
      const z0 = i * H, z1 = z0 + H, f = faces(0, 0, z0, 6, 4, z1);
      h += '<g class="fl" style="--i:' + i + '">' + poly(f.left, "f-l") + poly(f.right, "f-r") + poly(f.top, "f-t");
      for (let w = 0; w < 4; w++) {
        const a = 0.65 + w * 1.3, b = a + 0.8;
        h += poly([iso(a, 4, z0 + 0.3), iso(b, 4, z0 + 0.3), iso(b, 4, z1 - 0.25), iso(a, 4, z1 - 0.25)], "win", 'style="--k:' + (i * 4 + w) + '"');
      }
      for (let w = 0; w < 2; w++) {
        const a = 0.7 + w * 1.7, b = a + 0.9;
        h += poly([iso(6, a, z0 + 0.3), iso(6, b, z0 + 0.3), iso(6, b, z1 - 0.25), iso(6, a, z1 - 0.25)], "win", 'style="--k:' + (i * 4 + w + 2) + '"');
      }
      h += "</g>";
    }
    h += '<g clip-path="url(#hbClip)"><rect class="scan" x="120" y="0" width="420" height="60"/></g>';
    const a1 = iso(0, 4.8, 0), a2 = iso(6, 4.8, 0), b1 = iso(6.8, 0, 0), b2 = iso(6.8, 4, 0);
    h += '<path class="cot-l" d="M' + a1[0] + " " + a1[1] + "L" + a2[0] + " " + a2[1] + '"/><path class="cot-t" d="M' + (a1[0] - 5) + " " + (a1[1] - 8) + "l10 16M" + (a2[0] - 5) + " " + (a2[1] - 8) + 'l10 16"/>';
    h += '<path class="cot-l" d="M' + b1[0] + " " + b1[1] + "L" + b2[0] + " " + b2[1] + '"/><path class="cot-t" d="M' + (b1[0] - 5) + " " + (b1[1] - 8) + "l10 16M" + (b2[0] - 5) + " " + (b2[1] - 8) + 'l10 16"/>';
    h += '<text class="cot-x" x="' + (a1[0] + 40) + '" y="' + (a1[1] + 48) + '">6.00 m</text><text class="cot-x" x="' + (b1[0] + 20) + '" y="' + ((b1[1] + b2[1]) / 2 + 4) + '">4.00 m</text>';
    svg.innerHTML = h;
  });

  /* ---------- Canvas: red de conductos ---------- */
  safe(function () {
    const cv = $("#net");
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    const G = 48;
    let W = 0, H = 0, dpr = 1, routes = [], parts = [], pings = [], off = null, running = false, visible = true, last = 0;
    const AMB = "255,176,0", WAT = "56,189,248";

    function build() {
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const mob = W < 720, n = mob ? 8 : 14;
      const cols = Math.max(4, Math.floor(W / G)), rows = Math.max(4, Math.floor(H / G));
      routes = []; pings = [];
      for (let i = 0; i < n; i++) {
        let cx = irand(1, cols - 1), cy = irand(1, rows - 1), horiz = Math.random() < 0.5;
        const pts = [[cx * G, cy * G]], segs = irand(4, 8);
        for (let s = 0; s < segs; s++) {
          const len = irand(2, 6) * (Math.random() < 0.5 ? -1 : 1);
          if (horiz) { const nx = clamp(cx + len, 0, cols); if (nx === cx) { horiz = !horiz; continue; } cx = nx; }
          else { const ny = clamp(cy + len, 0, rows); if (ny === cy) { horiz = !horiz; continue; } cy = ny; }
          pts.push([cx * G, cy * G]); horiz = !horiz;
        }
        if (pts.length < 3) continue;
        const lens = []; let total = 0;
        for (let k = 1; k < pts.length; k++) { const l = Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]); lens.push(l); total += l; }
        const pulses = [];
        const np = Math.random() < 0.5 ? 2 : 1;
        for (let q = 0; q < np; q++) pulses.push({ d: -rand(0, total), sp: rand(120, 220), c: Math.random() < 0.5 ? AMB : WAT });
        routes.push({ pts, lens, total, pulses });
      }
      off = document.createElement("canvas");
      off.width = cv.width; off.height = cv.height;
      const o = off.getContext("2d");
      o.scale(dpr, dpr);
      o.strokeStyle = "rgba(120,170,230,.22)"; o.lineWidth = 1; o.fillStyle = "rgba(120,170,230,.45)";
      routes.forEach((rt) => {
        o.beginPath(); rt.pts.forEach((p, i) => (i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1]))); o.stroke();
        rt.pts.forEach((p) => { o.beginPath(); o.arc(p[0], p[1], 2.4, 0, 6.283); o.fill(); });
      });
      const pn = mob ? 24 : 40;
      parts = [];
      for (let i = 0; i < pn; i++) parts.push({ x: rand(0, W), y: rand(0, H), r: rand(0.6, 1.8), v: rand(8, 26), ph: rand(0, 6.28), s: rand(0.8, 2) });
    }
    function at(rt, d) {
      let acc = 0;
      for (let k = 0; k < rt.lens.length; k++) {
        if (d <= acc + rt.lens[k]) {
          const t = (d - acc) / rt.lens[k], a = rt.pts[k], b = rt.pts[k + 1];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
        acc += rt.lens[k];
      }
      const e = rt.pts[rt.pts.length - 1]; return [e[0], e[1]];
    }
    function frame(now, still) {
      if (!W) return;
      const dt = still ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (off) ctx.drawImage(off, 0, 0, W, H);
      routes.forEach((rt) => rt.pulses.forEach((pu) => {
        pu.d += pu.sp * dt;
        if (pu.d > rt.total) { const e = rt.pts[rt.pts.length - 1]; pings.push({ x: e[0], y: e[1], r: 4, a: 0.8, c: pu.c }); pu.d = -rand(0, 240); }
        if (pu.d <= 0) return;
        const t0 = Math.max(0, pu.d - 60);
        ctx.lineWidth = 2; ctx.lineCap = "round";
        const N = 10;
        for (let i = 0; i < N; i++) {
          const a = at(rt, t0 + (pu.d - t0) * i / N), b = at(rt, t0 + (pu.d - t0) * (i + 1) / N);
          ctx.strokeStyle = "rgba(" + pu.c + "," + ((i + 1) / N * 0.85).toFixed(2) + ")";
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        const h = at(rt, pu.d);
        ctx.fillStyle = "rgba(" + pu.c + ",.25)"; ctx.beginPath(); ctx.arc(h[0], h[1], 7, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(" + pu.c + ",1)"; ctx.beginPath(); ctx.arc(h[0], h[1], 2.6, 0, 6.283); ctx.fill();
      }));
      for (let i = pings.length - 1; i >= 0; i--) {
        const p = pings[i]; p.r += 46 * dt; p.a -= 0.9 * dt;
        if (p.a <= 0) { pings.splice(i, 1); continue; }
        ctx.strokeStyle = "rgba(" + p.c + "," + p.a.toFixed(2) + ")"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.stroke();
      }
      parts.forEach((q) => {
        q.y -= q.v * dt; q.ph += q.s * dt;
        if (q.y < -4) { q.y = H + 4; q.x = rand(0, W); }
        ctx.fillStyle = "rgba(200,225,255," + (0.15 + 0.35 * (0.5 + 0.5 * Math.sin(q.ph))).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
      });
    }
    function loop(now) { if (!running) return; frame(now); requestAnimationFrame(loop); }
    function play() { if (running || reduce || !visible || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    function stop() { running = false; }
    build();
    if (reduce) { frame(0, true); }
    else {
      play();
      if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? play() : stop(); }).observe(cv);
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
    }
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { build(); if (reduce) frame(0, true); }, 200); });
  });

  /* ---------- Parallax + tilt del hero ---------- */
  safe(function () {
    if (!fine || reduce) return;
    const hero = $(".hero"), tilt = $("#bldTilt"), layers = $$("[data-depth]", hero);
    if (!hero) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!run) { run = true; requestAnimationFrame(step); }
    });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!run) { run = true; requestAnimationFrame(step); } });
    function step() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach((l) => { const d = parseFloat(l.dataset.depth) || 0; l.style.transform = "translate(" + (cx * d * 3).toFixed(2) + "px," + (cy * d * 3).toFixed(2) + "px)"; });
      if (tilt) tilt.style.transform = "perspective(1200px) rotateY(" + (cx * 12).toFixed(2) + "deg) rotateX(" + (-cy * 12).toFixed(2) + "deg)";
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) requestAnimationFrame(step); else run = false;
    }
  });

  /* ---------- Servicios apilados ---------- */
  const svcs = $$(".svc");
  scrollFns.push(function (vh) {
    if (!svcs.length) return;
    const wide = window.innerWidth >= 768;
    svcs.forEach((c, i) => {
      const next = svcs[i + 1];
      if (next) {
        const nTop = next.getBoundingClientRect().top;
        const stick = 84 + (i + 1) * 16;
        const q = clamp(1 - (nTop - stick) / (vh * 0.75));
        c.style.setProperty("--sc", (1 - 0.06 * q).toFixed(4));
        c.style.setProperty("--dim", (q * 0.35).toFixed(3));
      }
      const img = $(".svc-img", c);
      if (img) {
        const r = c.getBoundingClientRect();
        const p = clamp((vh - r.top) / (vh + r.height));
        img.style.setProperty("--py", ((0.5 - p) * 12).toFixed(2) + "%");
        img.style.setProperty("--sz", (1.12 - 0.12 * clamp(p * 1.6)).toFixed(3));
      }
    });
  });

  /* ---------- Método: edificio que se construye con el scroll ---------- */
  const metodo = $("#metodo"), metSvg = $("#metSvg");
  safe(function () {
    if (!metSvg) return;
    let h = '<defs></defs>';
    const sl = faces(-0.4, -0.4, -0.3, 6.4, 4.4, 0);
    h += '<g class="cim">' + poly(sl.left, "slab-l") + poly(sl.right, "slab-r") + poly(sl.top, "slab-t");
    for (let x = 0; x <= 6; x++) h += line(iso(x, 0, 0), iso(x, 4, 0), "gl", 'pathLength="1"');
    for (let y = 0; y <= 4; y++) h += line(iso(0, y, 0), iso(6, y, 0), "gl", 'pathLength="1"');
    h += "</g>";
    for (let f = 0; f < 3; f++) {
      const z0 = f * 1.5, z1 = z0 + 1.5, fc = faces(0, 0, z0, 6, 4, z1);
      h += '<g class="flr" style="--f:var(--f' + f + ')">' + poly(fc.left, "wl") + poly(fc.right, "wl");
      [[0, 4], [3, 4], [6, 4], [6, 0], [6, 2]].forEach((c) => { h += line(iso(c[0], c[1], z0), iso(c[0], c[1], z1), "col"); });
      h += poly(fc.top, "wt") + "</g>";
    }
    /* instalaciones */
    h += '<g class="inst">';
    const p1 = [iso(1.1, 4.06, 0), iso(1.1, 4.06, 4.1)], p2 = [iso(4.9, 4.06, 0), iso(4.9, 4.06, 2.3), iso(1.1, 4.06, 2.3)];
    [p1, p2, [iso(2.9, 4.06, 2.3), iso(2.9, 4.06, 3.8), iso(4.9, 4.06, 3.8)]].forEach((pp) => { const d = pathD(pp); h += '<path class="pipe-base" d="' + d + '"/><path class="pipe-flow" d="' + d + '"/>'; });
    const c1 = [iso(6.06, 0.8, 0), iso(6.06, 0.8, 3.2), iso(6.06, 3.2, 3.2), iso(6.06, 3.2, 0.3)], c2 = [iso(6.06, 2, 0), iso(6.06, 2, 1.4), iso(6.06, 3.6, 1.4)];
    [c1, c2].forEach((pp) => { const d = pathD(pp); h += '<path class="cab-base" d="' + d + '"/><path class="cab-pulse" pathLength="100" d="' + d + '"/>'; });
    h += "</g>";
    /* ventanas y puerta */
    h += '<g class="vent">';
    let k = 0;
    for (let f = 0; f < 3; f++) {
      const z0 = f * 1.5;
      for (let w = 0; w < 3; w++) {
        if (f === 0 && w === 1) continue;
        const a = 0.45 + w * 1.9, b = a + 1.1;
        h += poly([iso(a, 4.04, z0 + 0.45), iso(b, 4.04, z0 + 0.45), iso(b, 4.04, z0 + 1.2), iso(a, 4.04, z0 + 1.2)], "glass-w", 'style="--k:' + k++ + '"');
      }
      for (let w = 0; w < 2; w++) {
        const a = 0.5 + w * 1.7, b = a + 1;
        h += poly([iso(6.04, a, z0 + 0.45), iso(6.04, b, z0 + 0.45), iso(6.04, b, z0 + 1.2), iso(6.04, a, z0 + 1.2)], "glass-w", 'style="--k:' + k++ + '"');
      }
    }
    h += poly([iso(2.4, 4.05, 0), iso(3.6, 4.05, 0), iso(3.6, 4.05, 1.1), iso(2.4, 4.05, 1.1)], "door");
    h += "</g>";
    /* entrega */
    const rf = faces(-0.2, -0.2, 4.5, 6.2, 4.2, 4.72);
    h += '<g class="roof">' + poly(rf.left, "wl") + poly(rf.right, "wl") + poly(rf.top, "wt") + "</g>";
    [[1.1, 0.9], [2.9, 2.3], [4.7, 3.1]].forEach((c) => { const p = iso(c[0], 4.05, c[1]); h += '<circle class="light" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5"/>'; });
    h += '<g class="seal"><g><rect x="-86" y="-20" width="172" height="40" rx="8"/><text x="0" y="6">ENTREGADO</text></g></g>';
    metSvg.innerHTML = h;
  });

  /* ---------- Scrub: método y zoom ---------- */
  const zoom = $("#proyecto"), zoomTxt = $("#zoomTxt");
  const steps = $$("#steps .step"), rail = $$(".rail li"), metCta = $("#metCta");
  let scrubReady = false;
  safe(function () {
    if (reduce) { root.classList.remove("scrub-ok"); return; }
    root.classList.add("scrub-ok");
    scrubReady = true;
  });
  if (reduce) { /* sin scrub: sin clase, método completo y apilado */ }
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  let lastStep = -1;
  scrollFns.push(function (vh) {
    if (!scrubReady) return;
    if (metodo && metSvg) {
      const r = metodo.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const s = metSvg.style;
      s.setProperty("--c", seg(p, 0, 0.2).toFixed(3));
      s.setProperty("--f0", seg(p, 0.2, 0.3).toFixed(3));
      s.setProperty("--f1", seg(p, 0.3, 0.38).toFixed(3));
      s.setProperty("--f2", seg(p, 0.38, 0.45).toFixed(3));
      s.setProperty("--i", seg(p, 0.45, 0.7).toFixed(3));
      s.setProperty("--v", seg(p, 0.7, 0.88).toFixed(3));
      s.setProperty("--e", seg(p, 0.88, 1).toFixed(3));
      metSvg.classList.toggle("done", p > 0.97);
      const idx = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.7 ? 2 : p < 0.88 ? 3 : 4;
      if (idx !== lastStep) {
        lastStep = idx;
        steps.forEach((el, i) => el.classList.toggle("on", i === idx));
        rail.forEach((el, i) => { el.classList.toggle("on", i === idx); el.classList.toggle("done", i < idx); });
      }
      if (metCta) metCta.classList.toggle("show", p > 0.9);
    }
    if (zoom) {
      const r = zoom.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const q = clamp(p / 0.6);
      zoom.style.setProperty("--p", q.toFixed(4));
      if (zoomTxt) zoomTxt.classList.toggle("show", q > 0.6);
    }
  });
  /* Sin scrub, texto del zoom y CTA del método visibles (CSS ya lo garantiza). */

  /* ---------- Marquesina reactiva al scroll ---------- */
  const marqIn = $("#marqIn");
  let lastY = window.scrollY, skew = 0;
  scrollFns.push(function () {
    if (!marqIn || reduce) return;
    const y = window.scrollY, v = clamp((y - lastY) / 40, -1, 1);
    lastY = y;
    skew += (v * -8 - skew) * 0.2;
    marqIn.style.transform = "skewX(" + skew.toFixed(2) + "deg)";
  });

  /* ---------- Paneles de instalaciones ---------- */
  safe(function () {
    const ps = $$(".pnl");
    ps.forEach((p) => {
      p.addEventListener("click", (e) => { if (e.target.closest("a")) return; ps.forEach((o) => o.classList.toggle("open", o === p && !p.classList.contains("open"))); });
      p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { if (e.target === p) { e.preventDefault(); p.click(); } } });
    });
  });

  /* ---------- Tilt 3D de las tarjetas del bento ---------- */
  safe(function () {
    if (!fine || reduce) return;
    $$(".tilt").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 16).toFixed(2) + "deg) rotateX(" + (-y * 16).toFixed(2) + "deg)";
      });
      c.addEventListener("pointerleave", () => { c.style.transform = ""; });
    });
  });

  /* ---------- Antes y después ---------- */
  safe(function () {
    const box = $("#cmp"), hd = $("#cmpH");
    if (!box || !hd) return;
    let pos = 50, touched = false, vis = false;
    function set(v) {
      pos = clamp(v, 2, 98);
      box.style.setProperty("--pos", pos.toFixed(2) + "%");
      hd.setAttribute("aria-valuenow", String(Math.round(pos)));
    }
    function fromEvent(e) { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    box.addEventListener("pointerdown", (e) => { touched = true; box.setPointerCapture(e.pointerId); fromEvent(e); });
    box.addEventListener("pointermove", (e) => { if (box.hasPointerCapture && box.hasPointerCapture(e.pointerId)) fromEvent(e); });
    hd.addEventListener("keydown", (e) => {
      const k = e.key;
      if (k === "ArrowLeft" || k === "ArrowDown") { touched = true; set(pos - 5); e.preventDefault(); }
      else if (k === "ArrowRight" || k === "ArrowUp") { touched = true; set(pos + 5); e.preventDefault(); }
      else if (k === "Home") { touched = true; set(2); e.preventDefault(); }
      else if (k === "End") { touched = true; set(98); e.preventDefault(); }
    });
    if (reduce) return;
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(box); else vis = true;
    const t0 = performance.now();
    (function loop(now) {
      if (!touched && vis) set(50 + 42 * Math.sin((now - t0) / 8000 * Math.PI * 2));
      requestAnimationFrame(loop);
    })(t0);
  });

  /* ---------- Contadores (anime.js con respaldo) ---------- */
  safe(function () {
    const nums = $$(".num[data-count]");
    if (!nums.length || reduce || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target, end = parseInt(el.dataset.count, 10) || 0;
        if (window.anime) {
          const o = { v: 0 };
          window.anime({ targets: o, v: end, round: 1, duration: 1600, easing: "easeOutExpo", update: () => { el.textContent = o.v; }, complete: () => { el.textContent = end; } });
        } else {
          const t0 = performance.now();
          (function s(now) { const p = clamp((now - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(s); })(t0);
        }
        setTimeout(() => { el.textContent = end; }, 2400);
      });
    }, { threshold: 0.5 });
    nums.forEach((n) => io.observe(n));
  });

  /* ---------- FAQ ---------- */
  safe(function () {
    const bs = $$(".acc-b");
    bs.forEach((b) => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") === "true";
      bs.forEach((o) => o.setAttribute("aria-expanded", "false"));
      b.setAttribute("aria-expanded", String(!open));
    }));
  });

  /* ---------- Formulario por pasos ---------- */
  safe(function () {
    const f = $("#qform");
    if (!f) return;
    const stepsEl = $$(".qs", f), prev = $("#qprev"), next = $("#qnext"), send = $("#qsend");
    const bar = $("#qbar"), lbl = $("#qlbl"), err = $("#qerr"), stat = $("#qstat");
    let cur = 0;
    function show(i) {
      cur = i;
      stepsEl.forEach((s, k) => s.classList.toggle("is-on", k === i));
      bar.style.width = ((i + 1) / 3 * 100).toFixed(2) + "%";
      lbl.textContent = "PASO " + (i + 1) + " / 3";
      prev.hidden = i === 0;
      next.hidden = i === 2;
      send.hidden = i !== 2 || !WHATSAPP_NUMBER;
      err.textContent = "";
    }
    function valid(i) {
      err.textContent = "";
      $$("input", f).forEach((x) => x.removeAttribute("aria-invalid"));
      if (i === 0 && !$$('input[name="svc"]:checked', f).length) { err.textContent = "Elige al menos un servicio para continuar."; return false; }
      if (i === 1 && !$('input[name="esp"]:checked', f)) { err.textContent = "Elige el tipo de espacio para continuar."; return false; }
      if (i === 2) {
        const n = $("#qn"), c = $("#qc");
        if (!n.value.trim()) { n.setAttribute("aria-invalid", "true"); err.textContent = "Escribe tu nombre."; n.focus(); return false; }
        if (!c.value.trim()) { c.setAttribute("aria-invalid", "true"); err.textContent = "Escribe tu ciudad o zona."; c.focus(); return false; }
      }
      return true;
    }
    next.addEventListener("click", () => { if (valid(cur)) show(cur + 1); });
    prev.addEventListener("click", () => show(cur - 1));
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && cur < 2) { e.preventDefault(); next.click(); } });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      if (!valid(2)) return;
      const svc = $$('input[name="svc"]:checked', f).map((x) => x.value).join(", ");
      const esp = ($('input[name="esp"]:checked', f) || {}).value || "";
      const det = $("#qd").value.trim();
      const msg = "Hola, soy " + $("#qn").value.trim() + ". Quiero cotizar: " + svc + ". Espacio: " + esp + ". Ciudad o zona: " + $("#qc").value.trim() + (det ? ". Detalles: " + det : "") + ".";
      const url = waUrl(msg);
      stat.innerHTML = "";
      stat.append("Abriendo WhatsApp… Si no se abre, ");
      const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "toca aquí para continuar";
      stat.appendChild(a); stat.append(".");
      window.open(url, "_blank", "noopener");
    });
    show(0);
  });

  /* ---------- Pie: palabra que se rellena ---------- */
  const fw = $("#footWord");
  scrollFns.push(function (vh) {
    if (!fw || !scrubReady) return;
    const r = fw.getBoundingClientRect();
    fw.style.setProperty("--fp", clamp((vh - r.top) / (r.height * 1.4 + vh * 0.2)).toFixed(3));
  });

  /* ---------- Progreso, header y burbuja ---------- */
  const pbar = $("#pbar"), hdr = $("#hdr"), bubble = $("#bubble");
  scrollFns.push(function (vh) {
    const y = window.scrollY, max = Math.max(1, document.documentElement.scrollHeight - vh), p = clamp(y / max);
    if (pbar) pbar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (hdr) {
      hdr.classList.toggle("sc", y > 80);
      hdr.style.setProperty("--sp", p.toFixed(4));
    }
  });

  /* ---------- Bucle de scroll ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = window.innerHeight;
      scrollFns.forEach((fn) => safe(() => fn(vh)));
      revealGeometry();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  onScroll();

  /* ---------- WhatsApp flotante: burbuja ---------- */
  safe(function () {
    const b = $("#waBub");
    if (!b || !WHATSAPP_NUMBER) return;
    setTimeout(() => { b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 6000); }, 4000);
  });

  /* ---------- Botones magnéticos ---------- */
  safe(function () {
    if (!fine || reduce) return;
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  });

  /* ---------- Cursor retícula ---------- */
  safe(function () {
    const c = $("#cur");
    if (!c || !fine || reduce) return;
    let x = 0, y = 0, tx = 0, ty = 0, on = false;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!on) { on = true; x = tx; y = ty; c.classList.add("vis"); requestAnimationFrame(loop); }
      const t = e.target.closest ? e.target : null;
      const ver = t && t.closest("[data-cur='ver']");
      const big = t && t.closest("a,button,.chip,.rcard,.pnl,.cmp");
      c.classList.toggle("ver", !!ver);
      c.classList.toggle("big", !ver && !!big);
    }, { passive: true });
    document.addEventListener("pointerleave", () => c.classList.remove("vis"));
    function loop() {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      requestAnimationFrame(loop);
    }
  });
})();
