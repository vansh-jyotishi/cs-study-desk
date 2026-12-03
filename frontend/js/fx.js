// The decorative layer. Purely visual: nothing here reads or changes app data, and if anything in this file fails
// the rest of the site keeps working (every scene is drawn inside a try/catch).
//   stage    homepage hero: a warped grid floor and stars, with a planet, a moon and a few drifting rocks behind the
//            content; the camera flies forward over the grid as you scroll
//   journey  "How it works": the grid, and four floating islands, one per step; scrolling flies into each and on to the next
//   obj      on a course page, a planet in the course's colour with a ribbon of topic names travelling round it;
//            on a course tile, the course's small 3D object
//   mini     grid scene with a moon, a planet and an island beside the log in / sign up form
//   gen      grid scene with a cluster of squares inside the "Generate your own course" panel
//   deco     no canvas drawing at all: just the visuals named in data-deco, laid behind a heading or a panel
//   burst    a short burst of confetti behind a strong test result
// The visuals themselves (illustrations as inline SVG, and the small 3D course objects) are defined in js/props.js
// and styled in css/site.css. This file places them and moves them; the canvases draw the grid, the stars, the
// ribbon and the confetti with the 2D canvas API, so there is no library to load and no WebGL to fail.
// Usage: put <canvas data-fx="..." aria-hidden="true"> in the page, then call FX.scan(root).
window.FX = (() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = new Set();
  let raf = 0, nap = 0, mouseX = 0, mouseY = 0, pointerX = -1e5, pointerY = -1e5;
  addEventListener("pointermove", e => {
    mouseX = (e.clientX / innerWidth) * 2 - 1;
    mouseY = (e.clientY / innerHeight) * 2 - 1;
    pointerX = e.clientX; pointerY = e.clientY;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointerX = pointerY = -1e5; });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const hex = (h, fallback) => {
    h = String(h || "").trim().replace("#", "");
    if (h.length === 3) h = [...h].map(c => c + c).join("");
    const n = parseInt(h, 16);
    return h.length === 6 && !isNaN(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : fallback;
  };
  // Colours come from the palette block at the top of css/site.css, so the canvases always match the site.
  // MAIN, POP and PALE colour the confetti; PAPER and INK are the ribbon and its lettering; PAPER to FAR is the grid,
  // near to far. The values written here are only used if the stylesheet could not be read.
  let MAIN = [139, 108, 255], POP = [255, 176, 136], PAPER = [244, 245, 255], PALE = [69, 207, 221], INK = [11, 12, 20], FAR = [208, 112, 127];
  function loadPalette() {
    const css = getComputedStyle(document.documentElement), read = (name, old) => hex(css.getPropertyValue(name), old);
    MAIN = read("--fx-main", MAIN); POP = read("--fx-pop", POP); PAPER = read("--fx-paper", PAPER);
    PALE = read("--fx-pale", PALE); INK = read("--fx-ink", INK); FAR = read("--fx-far", FAR);
  }
  const LIGHT = (() => { const v = [-0.45, 0.75, -0.5], l = Math.hypot(...v); return v.map(n => n / l); })();
  const FONT = '600 100px "Bricolage Grotesque", "Segoe UI", system-ui, sans-serif';

  const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const paint = (c, k) => `rgb(${c.map(n => Math.round(clamp(n * k + (k > 1 ? (k - 1) * 120 : 0), 0, 255))).join(",")})`;
  // Splits text into the letters a reader sees, keeping an accent or vowel sign with the letter it belongs to.
  const segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  const glyphs = s => (segmenter ? [...segmenter.segment(s)].map(x => x.segment) : [...s]);

  /* ---------- props: the visuals from js/props.js ---------- */
  let made = 0;
  const live = new Set();
  // A prop that is off screen stops animating, so a long page does not keep a dozen illustrations running.
  const watcher = "IntersectionObserver" in window
    ? new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle("fx-off", !e.isIntersecting)), { rootMargin: "120px" })
    : null;
  const known = name => !!(window.PROPS && window.PROPS[name]);
  // One prop as an element. "name" is a key of window.PROPS. The stylesheet sizes and places it by its classes:
  // fx-prop--<slot> says where it is, fx-is-<name> says what it is.
  function prop(name, slot) {
    if (!known(name)) return null;
    const el = document.createElement("span");
    el.className = `fx-prop fx-prop--${slot} fx-is-${name}`;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = window.PROPS[name]("fx" + (++made));   // the argument keeps ids unique when a prop is on the page twice
    live.add(el);
    if (watcher) watcher.observe(el);
    return el;
  }
  // Forget props whose page has been replaced.
  function prune() {
    live.forEach(el => { if (!el.isConnected) { if (watcher) watcher.unobserve(el); live.delete(el); } });
  }
  // A layer of props laid over a canvas. "list" is [[name, slot, depth], ...]; depth says how strongly a prop answers
  // the pointer and the scroll (nearer things move more).
  function layer(canvas, kind, list) {
    const box = document.createElement("span");
    box.className = "fx-props fx-props--" + kind;
    box.setAttribute("aria-hidden", "true");
    const items = [];
    list.forEach(([name, slot, k]) => { const el = prop(name, slot); if (el) { box.append(el); items.push({ el, k: k || 1 }); } });
    canvas.after(box);
    return { box, items };
  }
  // Canvas and props share one box, so the props sit exactly over what the canvas draws wherever the page puts it.
  function wrap(canvas, kind) {
    const w = document.createElement("span");
    w.className = "fx-wrap fx-wrap--" + kind;
    canvas.replaceWith(w);
    w.append(canvas);
    return w;
  }
  // The small 3D object that stands for each course on its tile. Courses made by students with AI get the node platform.
  const COURSE_PROP = { dsa: "cube", oop: "blocks", java: "layers", "java-backend": "rack" };
  const first = (...names) => names.find(known) || null;

  // Match the canvas's bitmap to its size on the page. Returns true when the size changed.
  function fit(s) {
    const w = s.c.clientWidth, h = s.c.clientHeight;
    // The stylesheet gives every canvas its size. Without it a canvas is as big as its own bitmap, so a sharper bitmap
    // would make it grow on every frame. If the size read here is the bitmap written last time, twice in a row, the
    // page is following the bitmap: stop scaling this canvas. (Once can happen by chance, when the browser zoom changes.)
    s.grew = s.d && s.d !== 1 && w > 0 && w === s.c.width && h === s.c.height ? (s.grew || 0) + 1 : 0;
    if (s.grew >= 2) s.loose = true;
    // Sharper on dense screens, but never more than 4096 pixels on a side.
    const d = s.loose ? 1 : Math.min(devicePixelRatio || 1, w * h > 900000 ? 1.5 : 2, 4096 / Math.max(w, h, 1));
    if (w === s.w && h === s.h && d === s.d) return false;
    s.w = w; s.h = h; s.d = d;
    s.c.width = Math.round(w * d); s.c.height = Math.round(h * d);
    if (s.c2) { s.c2.width = s.c.width; s.c2.height = s.c.height; }
    return true;
  }

  /* ---------- a canvas scene: stars, the grid floor, the ribbon ---------- */
  class Scene {
    constructor(canvas, o) {
      this.c = canvas; this.ctx = canvas.getContext("2d"); this.o = o;
      this.mx = 0; this.my = 0; this.px = 0; this.py = 0; this.hot = 0;
      this.t0 = performance.now(); this.drawn = false;
    }
    // Draws one frame. Returns false when there was nothing to draw: the canvas is hidden or off screen, or motion is
    // reduced and the still picture is already up.
    frame(now, frozen) {
      const r = this.c.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight) return false;
      const resized = fit(this);
      if (frozen && this.drawn && !resized && !this.stale) return false;
      this.drawn = true; this.stale = false;
      const { ctx, w, h, o, d } = this;
      const t = frozen ? 2.4 : (now - this.t0) / 1000;
      let p = frozen || !o.progress ? 0 : o.progress();
      // A scene can ask for its scroll position to be followed gently instead of exactly, so that a mouse wheel's
      // steps become one continuous glide.
      if (o.smooth && !frozen) { this.sp = this.sp == null ? p : this.sp + (p - this.sp) * o.smooth; if (Math.abs(p - this.sp) < 0.0002) this.sp = p; p = this.sp; }
      if (!frozen) {
        this.mx += (mouseX - this.mx) * 0.06; this.my += (mouseY - this.my) * 0.06;
        // Where the pointer is over this canvas, in the canvas's own pixels ("hot" fades in and out as it enters and leaves).
        const inside = pointerX >= r.left && pointerX <= r.right && pointerY >= r.top && pointerY <= r.bottom;
        if (inside) {
          const lx = pointerX - r.left, ly = pointerY - r.top;
          if (this.hot < 0.02) { this.px = lx; this.py = ly; }
          this.px += (lx - this.px) * 0.14; this.py += (ly - this.py) * 0.14;
        }
        this.hot += ((inside ? 1 : 0) - this.hot) * 0.07;
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Focal length follows the shorter side, so the picture keeps a sensible scale on a tall phone screen.
      const f = Math.min(h, w * 0.75) * (o.fov || 0.95), cx = w / 2, cy = h * (o.horizon || 0.5);
      const cam = o.camera ? o.camera(p) : [0, 0, 0];
      cam[0] += this.mx * (o.parallax || 0); cam[1] -= this.my * (o.parallax || 0) * 0.5;
      const project = q => {
        const dz = q[2] - cam[2];
        if (dz < 0.35) return null;
        const s = f / dz;
        return [cx + (q[0] - cam[0]) * s, cy - (q[1] - cam[1]) * s, s];
      };
      const view = { cam, project, f, cx, cy, t, p, w, h };
      if (o.stars) this.stars(t);
      if (o.grid) this.grid(o.grid, view);
      if (o.ring) this.ribbon(o.ring, view);
      if (o.move) o.move(this, view, frozen);
      ctx.globalAlpha = 1;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    stars(t) {
      const { ctx, w, h } = this;
      if (!this.sky) this.sky = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random() * 1.3 + 0.4, Math.random() * 6]);
      ctx.fillStyle = "#fff";
      this.sky.forEach(s => {
        ctx.globalAlpha = 0.16 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.8 + s[3]));
        ctx.fillRect(s[0] * w - this.mx * 6 * s[2], s[1] * h * 0.66 - this.my * 4 * s[2], s[2], s[2]);
      });
      ctx.globalAlpha = 1;
    }
    // The floor: a grid that curls up at the sides, rolls in slow waves and swells where the pointer touches it.
    grid(g, view) {
      const { ctx } = this, { cam, project, f, cx, cy, t } = view;
      const sp = g.sp || 1.4, rows = g.rows || 30, half = g.half || 12;
      const base = Math.floor(cam[2] / sp) * sp;
      // Follow the pointer down to the floor: the swell sits at the spot on the grid the pointer is over.
      let swell = null;
      if (g.dent && this.hot > 0.01 && this.py > cy + 4) {
        const dz = clamp((f * (cam[1] - g.y)) / (this.py - cy), 2.5, rows * sp * 0.7);
        swell = [cam[0] + ((this.px - cx) * dz) / f, cam[2] + dz, g.dent * this.hot * clamp((this.py - cy) / 60)];
      }
      const height = (x, z) => g.y + g.curve * x * x
        + g.amp * Math.sin(x * 0.45 + t * 0.5) * Math.cos(z * 0.3 - t * 0.35)
        + (swell ? swell[2] * Math.exp(-(((x - swell[0]) ** 2) + ((z - swell[1]) ** 2)) / 20) : 0);
      const pts = [];
      for (let k = 0; k <= rows; k++) {
        const z = base + sp * (k + 1), row = [];
        for (let j = -half; j <= half; j++) { const x = j * sp; row.push(project([x, height(x, z), z])); }
        pts.push(row);
      }
      ctx.lineWidth = g.width || 1;
      for (let k = 0; k <= rows; k++) {
        const dz = base + sp * (k + 1) - cam[2], u = clamp(dz / (rows * sp));
        const a = Math.pow(1 - u, 1.7) * clamp((dz - (g.from || 1.2)) / 5) * g.alpha;   // dim right at the camera, brightest a little way in
        if (a < 0.004) continue;
        const c = g.c1.map((v, i) => Math.round(v + (g.c2[i] - v) * u));
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
        ctx.beginPath();
        let pen = false;
        pts[k].forEach(q => { if (!q) { pen = false; return; } pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; });
        if (k < rows) pts[k].forEach((q, j) => { const n = pts[k + 1][j]; if (q && n) { ctx.moveTo(q[0], q[1]); ctx.lineTo(n[0], n[1]); } });
        ctx.stroke();
      }
    }
    // A band of text travelling round the middle of the picture, like a ribbon. Letters sit on the outside of the band.
    // The far half is drawn on this canvas, behind the prop; the near half on a second canvas in front of the prop.
    ribbon(r, { cam, project, t }) {
      const { d, w, h } = this, back = this.ctx, front = this.ctx2 || this.ctx;
      const pos = [0, 0, r.z];
      const tx = r.tx + this.my * 0.1, tz = r.tz + this.mx * 0.06;
      const turn = q => rotZ(rotX(q, tx), tz);
      const at = (a, y, rad) => { const q = turn([Math.cos(a) * rad, y, Math.sin(a) * rad]); return [q[0] + pos[0], q[1] + pos[1], q[2] + pos[2]]; };
      const facing = (a, q) => { const n = turn([Math.cos(a), 0, Math.sin(a)]), v = [cam[0] - q[0], cam[1] - q[1], cam[2] - q[2]]; return dot(n, v) / Math.hypot(...v); };
      const up = turn([0, 1, 0]);
      if (!r.chars) {
        back.font = FONT;
        const unit = r.hw / 100 / r.R, gap = back.measureText("     ").width * unit;
        const words = r.text.map(s => ({ s, w: back.measureText(s).width * unit })).filter(x => x.w > 0);
        const used = []; let total = 0;
        for (let i = 0; words.length && i < 60; i++) {
          const next = words[i % words.length];
          if (total + next.w + gap > 6.2832) { if (i >= words.length) break; continue; }
          used.push(next); total += next.w + gap;
        }
        const extra = used.length ? (6.2832 - total) / used.length : 0;
        r.chars = []; let a = 0;
        used.forEach(u => {
          glyphs(u.s).forEach(ch => { const cw = back.measureText(ch).width * unit; r.chars.push([ch, a + cw / 2]); a += cw; });
          r.chars.push(["·", a + (gap + extra) / 2]); a += gap + extra;
        });
      }
      const off = -t * (r.speed || 0.16), N = 72, step = 6.2832 / N, segs = [[], []], marks = [[], []];
      for (let i = 0; i < N; i++) {
        const a0 = i * step, am = a0 + step / 2, mid = at(am, 0, r.R);
        const q = [at(a0, -r.hb, r.R), at(a0 + step, -r.hb, r.R), at(a0 + step, r.hb, r.R), at(a0, r.hb, r.R)].map(project);
        if (q.some(x => !x)) continue;
        segs[mid[2] > pos[2] ? 0 : 1].push([q, facing(am, mid) > 0, dot(turn([Math.cos(am), 0, Math.sin(am)]), LIGHT)]);
      }
      r.chars.forEach(([ch, a0]) => {
        const a = a0 + off, q = at(a, 0, r.R * 1.004), fc = facing(a, q);
        if (fc < 0.1) return;
        const s = project(q); if (!s) return;
        marks[q[2] > pos[2] ? 0 : 1].push([ch, s, turn([-Math.sin(a), 0, Math.cos(a)]), clamp((fc - 0.1) / 0.3)]);
      });
      const pass = (i, ctx) => {
        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.globalAlpha = 1; ctx.lineWidth = 0.8;
        segs[i].forEach(([q, outer, lit]) => {
          ctx.fillStyle = ctx.strokeStyle = outer ? paint(PAPER, 0.84 + 0.16 * Math.max(0, lit)) : paint(PALE, 0.5);
          ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let j = 1; j < 4; j++) ctx.lineTo(q[j][0], q[j][1]);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        });
        ctx.font = FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = paint(INK, 1);
        marks[i].forEach(([ch, s, tan, a]) => {
          const m = (r.hw / 100) * s[2] * d;
          ctx.setTransform(tan[0] * m, -tan[1] * m, -up[0] * m, up[1] * m, s[0] * d, s[1] * d);
          ctx.globalAlpha = a;
          ctx.fillText(ch, 0, 6);
        });
        ctx.globalAlpha = 1;
        ctx.setTransform(d, 0, 0, d, 0, 0);
      };
      pass(0, back);
      if (front !== back) { front.setTransform(d, 0, 0, d, 0, 0); front.clearRect(0, 0, w, h); }
      pass(1, front);
    }
  }

  /* ---------- confetti behind a strong result ---------- */
  class Burst {
    constructor(canvas) { this.c = canvas; this.ctx = canvas.getContext("2d"); }
    frame(now, frozen) {
      if (frozen) { this.done = true; return; }
      fit(this);
      const { ctx, w, h, d } = this;
      if (!w || !h) return;
      if (!this.parts) {
        this.t0 = now; this.last = now;
        const colors = [MAIN, POP, PALE, FAR];
        this.parts = Array.from({ length: 64 }, (_, i) => {
          const a = -Math.PI * (0.08 + Math.random() * 0.84), v = 260 + Math.random() * 520;
          return { x: Math.min(w * 0.5, 150), y: h * 0.5, vx: Math.cos(a) * v * (Math.random() < 0.5 ? 1.5 : 0.7), vy: Math.sin(a) * v,
            r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12, s: 6 + Math.random() * 8, c: colors[i % colors.length], arrow: i % 3 === 0 };
        });
      }
      const t = (now - this.t0) / 1000, dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (t > 2.6) { this.done = true; return; }
      this.parts.forEach(p => {
        p.vy += 900 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        ctx.save();
        ctx.globalAlpha = clamp((2.6 - t) / 0.7);
        ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.r * 1.7));
        ctx.fillStyle = paint(p.c, 1);
        if (p.arrow) {
          const s = p.s;
          ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, -s * 0.1); ctx.lineTo(s * 0.3, -s * 0.1); ctx.lineTo(s * 0.3, s);
          ctx.lineTo(-s * 0.3, s); ctx.lineTo(-s * 0.3, -s * 0.1); ctx.lineTo(-s * 0.8, -s * 0.1); ctx.closePath(); ctx.fill();
        } else ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
        ctx.restore();
      });
    }
  }

  /* ---------- the scenes ---------- */
  // The grid floor: near-white lines close to the camera, fading to the aurora's rose at the horizon.
  const floorGrid = () => ({ y: -1.7, curve: 0.022, amp: 0.34, dent: 0.8, alpha: 0.34, c1: PAPER, c2: FAR, rows: 32, half: 13 });
  // How far a pinned section has been scrolled through, 0 to 1. Stays 0 when the section is not pinned (phones, reduced motion).
  function pinProgress(el) {
    const r = el.getBoundingClientRect(), span = r.height - innerHeight;
    return span < innerHeight * 0.5 ? 0 : clamp(-r.top / span);
  }
  // Writes a style only when it has changed, so a still prop costs nothing.
  const put = (it, key, value) => { if (it[key] !== value) { it[key] = value; it.el.style[key] = value; } };

  const KINDS = {
    // The hero. The stylesheet places the visuals (.fx-props--stage); here they lean a little towards the pointer
    // and, on wide screens, rise as the hero scrolls away, the nearer ones faster.
    stage(canvas) {
      const stage = canvas.closest(".stage") || canvas;
      const { items } = layer(canvas, "stage", [["planet", "p", 0.5], ["moon", "m", 0.35], ["shard1", "s1", 1.2], ["shard2", "s2", 0.8], ["shard3", "s3", 1]]);
      return { grid: floorGrid(), stars: true, horizon: 0.6, parallax: 0.45,
        progress: () => { const r = stage.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height)); },
        camera: p => [0, p * 1.1, p * 9],
        move(scene, view, frozen) {
          const fly = innerWidth > 900 ? 150 : 0;
          items.forEach(it => {
            const x = frozen ? 0 : -scene.mx * it.k * 12, y = frozen ? 0 : -scene.my * it.k * 8 - view.p * it.k * fly;
            put(it, "transform", `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`);
          });
        } };
    },
    // "How it works". One island per step, one in view at a time. Scrolling is followed gently, and each island's
    // part is played against how far the scroll is through its step: it comes up from a little below and behind,
    // turning to face us as it fades in; it rests, still turning slowly; then it comes on towards us, turns away and
    // fades out while the next one is already arriving, so the two cross over. Where the section is not pinned
    // (phones, reduced motion) nothing is moved here and the stylesheet sets the four out in a row instead.
    journey(canvas) {
      const gap = 22, track = canvas.closest(".journey-track") || canvas;
      wrap(canvas, "journey");
      const { items } = layer(canvas, "journey", [["island1", "i1"], ["island2", "i2"], ["island3", "i3"], ["island4", "i4"]]);
      const pinned = () => track.getBoundingClientRect().height - innerHeight >= innerHeight * 0.5;
      return { grid: { ...floorGrid(), dent: 0.6 }, stars: true, horizon: 0.56, parallax: 0.3, smooth: 0.085,
        progress: () => pinProgress(track),
        camera: p => [0, 0, p * 3 * gap],      // the grid glides forward the whole way, at the pace of the scroll
        move(scene, view, frozen) {
          const fly = !frozen && pinned(), at = view.p * 4, last = items.length - 1;
          items.forEach((it, k) => {
            if (!fly) {
              if (it.far !== false) { it.far = false; it.el.classList.remove("fx-far"); }
              put(it, "transform", ""); put(it, "opacity", "");
              return;
            }
            // u: 0 when this island's step begins, 1 when the next begins. The first island is already there when
            // the section arrives and the last one stays.
            let u = at - k;
            if (k === 0) u = Math.max(u, 0);
            if (k === last) u = Math.min(u, 0.5);
            const come = ease(clamp((u + 0.5) / 0.5)), go = ease(clamp((u - 0.5) / 0.5)), rest = clamp(u / 0.5);
            // the fades are shorter than the moves, so the two islands are never both strong at once
            const alpha = ease(clamp((u + 0.38) / 0.38)) * (1 - ease(clamp((u - 0.5) / 0.32)));
            const far = alpha <= 0.01;
            if (far !== it.far) { it.far = far; it.el.classList.toggle("fx-far", far); }
            if (far) return;
            const size = 0.55 + 0.45 * come + 0.05 * rest + 1.15 * go * go;
            const turn = -38 * (1 - come) + 7 * rest + 36 * go, lean = -5 * (1 - come) + 5 * go;
            const x = -scene.mx * 14 * size, y = view.h * (0.07 * (1 - come) - 0.11 * go);
            put(it, "transform", `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1100px) rotateY(${turn.toFixed(2)}deg) rotateZ(${lean.toFixed(2)}deg) scale(${size.toFixed(3)})`);
            put(it, "opacity", alpha.toFixed(3));
          });
        } };
    },
    mini(canvas) {
      layer(canvas, "mini", [["planet", "p"], ["moon", "m"], ["island4", "i"], ["shard2", "s"]]);
      return { grid: { ...floorGrid(), rows: 24, half: 10, dent: 0.6, from: 4 }, stars: true, horizon: 0.62, parallax: 0.3 };
    },
    gen(canvas) {
      layer(canvas, "gen", [["mosaic1", "a"]]);
      return { grid: { ...floorGrid(), rows: 22, half: 12, dent: 0.6, from: 4 }, stars: true, horizon: 0.64, parallax: 0.25 };
    }
  };

  // A course's object. On a course page (the canvas carries the course's topic names) it is a planet in the course's
  // colour: the canvas draws the far half of a ribbon of the topic names behind the planet and a second canvas draws
  // the near half in front of it, so the ribbon is the planet's ring. On a course tile it is the course's small 3D
  // object and nothing is drawn. Returns a scene only when there is a ribbon to draw.
  function courseObject(canvas) {
    let text = [];
    try { text = JSON.parse(canvas.dataset.ring || "[]"); } catch (e) { /* no ribbon */ }
    text = (Array.isArray(text) ? text : []).map(s => String(s).trim()).filter(Boolean);
    const box = wrap(canvas, "obj");
    const el = text.length ? prop("planet", "orb") : prop(first(COURSE_PROP[canvas.dataset.obj], "node"), "obj");
    if (el) box.append(el);
    if (!text.length) return null;
    const scene = new Scene(canvas, { ring: { z: 6.3, R: 2.9, hb: 0.27, hw: 0.38, tx: 0.3, tz: -0.14, text }, parallax: 0.15 });
    const front = document.createElement("canvas");
    front.className = "fx-front";
    front.setAttribute("aria-hidden", "true");
    box.append(front);
    scene.c2 = front; scene.ctx2 = front.getContext("2d");
    return scene;
  }
  // A place that only wants visuals behind it, with nothing drawn on a canvas: <canvas data-fx="deco" data-deco="mosaic1 mosaic2">.
  // The visuals get the slots d1, d2, ... and the layer is named after the canvas's data-place, for the stylesheet.
  function decorate(canvas) {
    const names = (canvas.dataset.deco || "").split(/\s+/).filter(Boolean);
    layer(canvas, "deco fx-props--" + (canvas.dataset.place || "plain"), names.map((n, i) => [n, "d" + (i + 1)]));
    return null;
  }

  function tick(now) {
    let drew = false;
    scenes.forEach(s => {
      if (!s.c.isConnected || s.done) { scenes.delete(s); return; }
      // A scene that throws is dropped; the others, and the page, carry on.
      try { if (s.frame(now, still.matches) !== false) drew = true; } catch (e) { scenes.delete(s); }
    });
    // While nothing is being drawn (every canvas hidden or scrolled away, or motion is reduced) the loop rests and
    // looks again four times a second, instead of running on every frame for nothing.
    if (!scenes.size) raf = 0;
    else if (drew) raf = requestAnimationFrame(tick);
    else { raf = -1; nap = setTimeout(wake, 250); }
  }
  function wake() {
    clearTimeout(nap); nap = 0;
    raf = requestAnimationFrame(tick);
  }
  function scan(root) {
    try {
      loadPalette();
      prune();
      let added = false;
      (root || document).querySelectorAll("canvas[data-fx]").forEach(c => {
        if (c.dataset.fxOn) return;
        const kind = c.dataset.fx;
        if (kind !== "burst" && kind !== "obj" && kind !== "deco" && !KINDS[kind]) return;
        c.dataset.fxOn = "1";
        try {
          const scene = kind === "burst" ? new Burst(c) : kind === "obj" ? courseObject(c) : kind === "deco" ? decorate(c) : new Scene(c, KINDS[kind](c));
          if (scene) { scenes.add(scene); added = true; }
        } catch (e) { /* decoration only */ }
      });
      // Start the loop, or wake it at once if it was resting, so a new canvas is never left blank.
      if (scenes.size && (!raf || (nap && added))) wake();
    } catch (e) { /* decoration only: never let a canvas problem reach the app */ }
  }
  // Scrolling or resizing can bring a canvas back into view, so either one ends the rest early.
  ["scroll", "resize"].forEach(type => addEventListener(type, () => { if (nap) wake(); }, { passive: true }));
  // Ribbon text is measured with the page font, so lay it out again once the font has loaded.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => scenes.forEach(s => {
    if (s.o && s.o.ring) s.o.ring.chars = null;
    s.stale = true;
  }));
  return { scan, pinProgress };
})();
