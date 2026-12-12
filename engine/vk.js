/* vk.js — Deterministic 1920x1080 Canvas 2D engine for Vibe Knowledge Studio.
 * Every frame is a pure function of time `t`, allowing arbitrary seeking, parallel rendering,
 * and deterministic verification (`--det`).
 */
(function (G) {
  'use strict';
  const W = 1920, H = 1080;

  /* ---------- Time & Math ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
  const smooth = x => x * x * (3 - 2 * x);
  const ss = (t, a, b) => smooth(seg(t, a, b));
  const E = {
    lin: x => x,
    in2: x => x * x,
    out2: x => 1 - (1 - x) * (1 - x),
    in3: x => x * x * x,
    out3: x => 1 - Math.pow(1 - x, 3),
    io3: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out5: x => 1 - Math.pow(1 - x, 5),
    outExpo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    outBack: (x, s = 1.4) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  };
  const fade = (t, a, b, fin = 0.5, fout = 0.5) =>
    Math.min(ss(t, a, a + fin), 1 - ss(t, b - fout, b));

  /* ---------- Deterministic PRNG & Noise ---------- */
  const hash = n => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const rng = seed => {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const noise1 = x => {
    const i = Math.floor(x), f = x - i;
    return lerp(hash(i), hash(i + 1), smooth(f)) * 2 - 1;
  };

  /* ---------- Color Helpers ---------- */
  const hex = h => {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const rgba = (c, a = 1) => {
    if (Array.isArray(c)) return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    if (typeof c !== 'string' || c[0] !== '#') return c;
    const [r, g, b] = hex(c);
    return `rgba(${r},${g},${b},${a})`;
  };
  const mix = (c1, c2, k) => {
    const a = hex(c1), b = hex(c2);
    return '#' + [0, 1, 2].map(i => Math.round(lerp(a[i], b[i], clamp(k))).toString(16).padStart(2, '0')).join('');
  };

  /* ---------- Font Stack (OFL web fonts + Windows/macOS/Linux native fallbacks) ---------- */
  const SERIF_STACK = '"VK Serif", "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif';
  const SANS_STACK = '"VK Sans", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  const LATIN_STACK = '"VK Latin", "Cormorant Garamond", "Georgia", ' + SERIF_STACK;
  const LORA_STACK = '"VK Lora", "Lora", "Georgia", ' + SERIF_STACK;
  const MONO_STACK = '"VK Mono", "JetBrains Mono", "Consolas", "Courier New", ' + SANS_STACK;
  const TYPE_STACK = '"VK Type", "Courier Prime", "Consolas", "Courier New", monospace';
  const PIXEL_STACK = '"VK Pixel", "Fusion Pixel 12px Proportional zh_hans", "Ark Pixel 12px Proportional zh_hans", "VK Sans", monospace';

  const FONTS = {
    serif:   ['700', SERIF_STACK],
    serifm:  ['500', SERIF_STACK],
    serifr:  ['400', SERIF_STACK],
    serifl:  ['300', SERIF_STACK],
    serifx:  ['200', SERIF_STACK],
    serifh:  ['900', SERIF_STACK],
    sans:    ['700', SANS_STACK],
    sansm:   ['500', SANS_STACK],
    sansr:   ['400', SANS_STACK],
    sansh:   ['900', SANS_STACK],
    latin:   ['400', LATIN_STACK],
    latinl:  ['300', LATIN_STACK],
    latinm:  ['600', LATIN_STACK],
    latini:  ['italic 400', LATIN_STACK],
    latinim: ['italic 500', LATIN_STACK],
    lora:    ['italic 400', LORA_STACK],
    loram:   ['italic 500', LORA_STACK],
    lorab:   ['italic 600', LORA_STACK],
    lorar:   ['400', LORA_STACK],
    mono:    ['400', MONO_STACK],
    monob:   ['700', MONO_STACK],
    type:    ['400', TYPE_STACK],
    pixel:   ['400', PIXEL_STACK],
    pixelb:  ['700', PIXEL_STACK],
  };
  const fontOf = (key, size) => {
    const f = FONTS[key] || FONTS.serif;
    return `${f[0]} ${size}px ${f[1]}`;
  };

  /* ---------- Frame Drawing API ---------- */
  class Frame {
    constructor(film) {
      this.film = film;
      this.c = film.L;
      this.x = film.L.getContext('2d');
      this.w = W;
      this.h = H;
      this.t = 0;
      this.look = { bg: 'night', bgo: {}, bloom: 1, grain: 0.04, under: null, post: null };
    }

    g(o, fn) {
      const x = this.x;
      x.save();
      if (o.a != null) x.globalAlpha *= clamp(o.a);
      if (o.add) x.globalCompositeOperation = 'lighter';
      if (o.blend) x.globalCompositeOperation = o.blend;
      if (o.at) x.translate(o.at[0], o.at[1]);
      if (o.rot) x.rotate(o.rot);
      if (o.s != null) {
        const s = Array.isArray(o.s) ? o.s : [o.s, o.s];
        x.scale(s[0], s[1]);
      }
      if (o.blur) x.filter = `blur(${o.blur}px)`;
      if (o.clip) {
        x.beginPath();
        x.rect(...o.clip);
        x.clip();
      }
      fn();
      x.restore();
    }

    layer(o, fn) {
      const f = this.film, S = f.tmp(), sx = S.getContext('2d'), keep = this.x;
      sx.setTransform(1, 0, 0, 1, 0, 0);
      sx.clearRect(0, 0, W, H);
      this.x = sx;
      fn();
      this.x = keep;
      const x = this.x;
      x.save();
      x.globalAlpha *= clamp(o.a == null ? 1 : o.a);
      if (o.add) x.globalCompositeOperation = 'lighter';
      if (o.blur) x.filter = `blur(${o.blur}px)`;
      if (o.s != null || o.at || o.rot) {
        const cx = o.cx == null ? W / 2 : o.cx, cy = o.cy == null ? H / 2 : o.cy;
        x.translate(cx + (o.at ? o.at[0] : 0), cy + (o.at ? o.at[1] : 0));
        if (o.rot) x.rotate(o.rot);
        if (o.s != null) x.scale(o.s, o.s);
        x.translate(-cx, -cy);
      }
      x.drawImage(S, 0, 0);
      x.restore();
      f.untmp(S);
    }

    glow(px, py, r, color = '#fff', a = 1) {
      if (a <= 0 || r <= 0) return;
      const x = this.x;
      x.save();
      x.globalCompositeOperation = 'lighter';
      const gr = x.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, rgba(color, a));
      gr.addColorStop(0.25, rgba(color, a * 0.55));
      gr.addColorStop(0.6, rgba(color, a * 0.12));
      gr.addColorStop(1, rgba(color, 0));
      x.fillStyle = gr;
      x.fillRect(px - r, py - r, r * 2, r * 2);
      x.restore();
    }

    spark(px, py, r, color = '#F8D893', a = 1) {
      this.glow(px, py, r * 4.2, color, a * 0.34);
      this.glow(px, py, r * 1.6, color, a * 0.8);
      this.glow(px, py, r * 0.8, '#ffffff', a);
    }

    comet(px, py, len, r, color = '#DCEBFF', a = 1, ang = 0) {
      const x = this.x;
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.translate(px, py);
      x.rotate(ang);
      const gr = x.createLinearGradient(-len, 0, 0, 0);
      gr.addColorStop(0, rgba(color, 0));
      gr.addColorStop(0.7, rgba(color, a * 0.35));
      gr.addColorStop(1, rgba('#ffffff', a));
      x.strokeStyle = gr;
      x.lineWidth = r * 0.62;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(-len, 0);
      x.lineTo(0, 0);
      x.stroke();
      x.restore();
      this.spark(px, py, r, color, a);
    }

    flash(a, color = '#F2E2B8') {
      if (a <= 0) return;
      const x = this.x;
      x.save();
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = rgba(color, a);
      x.fillRect(0, 0, W, H);
      x.restore();
    }

    _stroke(o) {
      const x = this.x;
      x.lineWidth = o.w == null ? 2 : o.w;
      x.strokeStyle = rgba(o.color || '#fff', o.a == null ? 1 : o.a);
      x.lineCap = o.cap || 'round';
      x.lineJoin = o.join || 'round';
      x.setLineDash(o.dash || []);
      if (o.dashOff) x.lineDashOffset = o.dashOff;
      if (o.glow) {
        x.shadowColor = rgba(o.glowColor || o.color || '#fff', o.glowA == null ? 0.9 : o.glowA);
        x.shadowBlur = o.glow;
      }
      x.stroke();
    }

    _fill(o) {
      const x = this.x;
      x.fillStyle = typeof o.fill === 'string'
        ? rgba(o.fill, o.fa == null ? (o.a == null ? 1 : o.a) : o.fa)
        : o.fill;
      if (o.glow && !o.stroke) {
        x.shadowColor = rgba(o.glowColor || o.fill, 0.9);
        x.shadowBlur = o.glow;
      }
      x.fill();
    }

    _paint(o) {
      const x = this.x;
      if (o.fill) { x.save(); this._fill(o); x.restore(); }
      if (o.color || o.stroke) { x.save(); this._stroke(Object.assign({}, o, { color: o.color || o.stroke })); x.restore(); }
    }

    line(x1, y1, x2, y2, o = {}) {
      const x = this.x;
      x.save();
      if (o.add) x.globalCompositeOperation = 'lighter';
      x.beginPath();
      x.moveTo(x1, y1);
      x.lineTo(x2, y2);
      this._stroke(o);
      x.restore();
    }

    poly(pts, o = {}) {
      if (pts.length < 2) return;
      const x = this.x;
      x.save();
      if (o.add) x.globalCompositeOperation = 'lighter';
      const n = pts.length;
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      if (o.k != null && o.k < 1) {
        const f = clamp(o.k) * (n - 1), i = Math.floor(f), r = f - i;
        for (let j = 1; j <= i; j++) x.lineTo(pts[j][0], pts[j][1]);
        if (i < n - 1) x.lineTo(lerp(pts[i][0], pts[i + 1][0], r), lerp(pts[i][1], pts[i + 1][1], r));
      } else {
        for (let j = 1; j < n; j++) x.lineTo(pts[j][0], pts[j][1]);
        if (o.close) x.closePath();
      }
      this._paint(o);
      x.restore();
    }

    along(pts, k) {
      const f = clamp(k) * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(f)), r = f - i;
      return [
        lerp(pts[i][0], pts[i + 1][0], r),
        lerp(pts[i][1], pts[i + 1][1], r),
        Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]),
      ];
    }

    path(d, o = {}) {
      const x = this.x;
      x.save();
      if (o.add) x.globalCompositeOperation = 'lighter';
      if (o.at) x.translate(o.at[0], o.at[1]);
      if (o.rot) x.rotate(o.rot);
      if (o.s != null) x.scale(o.s, o.s);
      const p = new Path2D(d);
      if (o.fill) {
        x.fillStyle = typeof o.fill === 'string' ? rgba(o.fill, o.a == null ? 1 : o.a) : o.fill;
        x.fill(p);
      }
      if (o.color) {
        x.lineWidth = o.w == null ? 2 : o.w;
        x.strokeStyle = rgba(o.color, o.a == null ? 1 : o.a);
        x.lineJoin = 'round';
        x.lineCap = 'round';
        if (o.glow) { x.shadowColor = rgba(o.color, 0.9); x.shadowBlur = o.glow; }
        x.stroke(p);
      }
      x.restore();
    }

    circle(cx, cy, r, o = {}) { this.ellipse(cx, cy, r, r, o); }

    ellipse(cx, cy, rx, ry, o = {}) {
      if (rx <= 0 || ry <= 0) return;
      const x = this.x;
      x.save();
      if (o.add) x.globalCompositeOperation = 'lighter';
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, o.rot || 0, o.a0 == null ? 0 : o.a0, o.a1 == null ? Math.PI * 2 : o.a1);
      this._paint(o);
      x.restore();
    }

    arc(cx, cy, r, a0, a1, o = {}) {
      this.ellipse(cx, cy, r, r, Object.assign({}, o, { a0, a1 }));
    }

    rect(px, py, w, h, o = {}) {
      const x = this.x;
      x.save();
      if (o.add) x.globalCompositeOperation = 'lighter';
      x.beginPath();
      if (o.r) x.roundRect(px, py, w, h, o.r);
      else x.rect(px, py, w, h);
      this._paint(o);
      x.restore();
    }

    grad(x0, y0, x1, y1, stops) {
      const g = this.x.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(([k, c, a]) => g.addColorStop(k, rgba(c, a == null ? 1 : a)));
      return g;
    }

    rgrad(cx, cy, r0, r1, stops) {
      const g = this.x.createRadialGradient(cx, cy, r0, cx, cy, r1);
      stops.forEach(([k, c, a]) => g.addColorStop(k, rgba(c, a == null ? 1 : a)));
      return g;
    }

    _font(o) {
      const x = this.x;
      x.font = fontOf(o.font || 'serif', o.size || 48);
      if ('letterSpacing' in x) x.letterSpacing = (o.track || 0) + 'px';
      x.textBaseline = o.base || 'middle';
      if ('fontKerning' in x) x.fontKerning = 'normal';
    }

    measure(str, o = {}) {
      const x = this.x;
      x.save();
      this._font(o);
      const w = x.measureText(str).width - (o.track || 0);
      x.restore();
      return w;
    }

    text(str, px, py, o = {}) {
      const a = o.a == null ? 1 : o.a;
      if (a <= 0 || !str) return 0;
      const x = this.x;
      x.save();
      this._font(o);
      const w = x.measureText(str).width - (o.track || 0), al = o.align || 'c';
      const lx = al === 'c' ? px - w / 2 : al === 'r' ? px - w : px;
      x.textAlign = 'left';
      x.globalAlpha *= clamp(a);
      if (o.add) x.globalCompositeOperation = 'lighter';
      if (o.blur) x.filter = `blur(${o.blur}px)`;
      if (o.glow) {
        x.shadowColor = rgba(o.glowColor || o.color || '#fff', o.glowA == null ? 0.85 : o.glowA);
        x.shadowBlur = o.glow;
      } else if (o.shadow) {
        x.shadowColor = rgba('#000', o.shadow);
        x.shadowBlur = o.shadowBlur || 14;
        x.shadowOffsetY = o.shadowY || 2;
      }
      const s = o.size || 48;
      x.fillStyle = o.grad ? this.grad(0, py - s * 0.52, 0, py + s * 0.52, o.grad) : rgba(o.color || '#fff', 1);
      x.fillText(str, lx, py);
      if (o.stroke) {
        x.shadowBlur = 0;
        x.lineWidth = o.strokeW || 1;
        x.strokeStyle = rgba(o.stroke, 1);
        x.strokeText(str, lx, py);
      }
      x.restore();
      return w;
    }

    layout(str, px, o = {}) {
      const x = this.x;
      x.save();
      this._font(Object.assign({}, o, { track: 0 }));
      const tr = o.track || 0, cs = Array.from(str);
      const ws = cs.map(ch => x.measureText(ch).width);
      x.restore();
      const total = ws.reduce((a, b) => a + b, 0) + tr * Math.max(0, cs.length - 1);
      const al = o.align || 'c';
      let cur = al === 'c' ? px - total / 2 : al === 'r' ? px - total : px;
      const out = [];
      cs.forEach((ch, i) => {
        out.push({ ch, x: cur, w: ws[i], cx: cur + ws[i] / 2, i });
        cur += ws[i] + tr;
      });
      out.w = total;
      return out;
    }

    chars(str, px, py, o, per) {
      const lay = this.layout(str, px, o), x = this.x;
      lay.forEach(c => {
        const p = (per && per(c.i, c)) || {};
        const a = (p.a == null ? 1 : p.a) * (o.a == null ? 1 : o.a);
        if (a <= 0.003) return;
        x.save();
        this._font(Object.assign({}, o, { track: 0 }));
        x.textAlign = 'left';
        x.globalAlpha *= clamp(a);
        if (p.blur) x.filter = `blur(${p.blur}px)`;
        const col = p.color || o.color || '#fff';
        const gl = p.glow == null ? o.glow : p.glow;
        if (gl) {
          x.shadowColor = rgba(p.glowColor || col, o.glowA == null ? 0.85 : o.glowA);
          x.shadowBlur = gl;
        } else if (o.shadow) {
          x.shadowColor = rgba('#000', o.shadow);
          x.shadowBlur = o.shadowBlur || 14;
          x.shadowOffsetY = o.shadowY || 2;
        }
        const s = o.size || 48;
        x.fillStyle = (o.grad && !p.color)
          ? this.grad(0, py - s * 0.52, 0, py + s * 0.52, o.grad)
          : rgba(col, 1);
        if (p.s != null && p.s !== 1) {
          x.translate(c.cx, py);
          x.scale(p.s, p.s);
          x.translate(-c.cx, -py);
        }
        x.fillText(c.ch, c.x, py + (p.dy || 0));
        x.restore();
      });
      return lay;
    }
  }

  /* ---------- Backgrounds ---------- */
  function vignette(x, k) {
    const g = x.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${k})`);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }

  function dust(x, t, n, color, k) {
    if (k <= 0) return;
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const r0 = hash(i * 3.1 + 7), big = r0 > 0.82;
      const r = big ? 9 + hash(i + 40) * 9 : 2 + hash(i + 40) * 3.5;
      const sp = 6 + hash(i + 90) * 16, dir = hash(i + 5) * Math.PI * 2;
      const px = ((hash(i + 11) * W + Math.cos(dir) * sp * t + Math.sin(t * 0.23 + i) * 14) % W + W) % W;
      const py = ((hash(i + 23) * H + Math.sin(dir) * sp * t * 0.6 - t * 3 + Math.cos(t * 0.19 + i * 2) * 10) % H + H) % H;
      const a = (big ? 0.05 : 0.13) * (0.55 + 0.45 * Math.sin(t * (0.4 + hash(i + 60)) + i * 1.7)) * k;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, rgba(color, a));
      g.addColorStop(0.5, rgba(color, a * 0.5));
      g.addColorStop(1, rgba(color, 0));
      x.fillStyle = g;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    x.restore();
  }

  function stars(x, t, n, k) {
    if (k <= 0) return;
    x.save();
    x.globalCompositeOperation = 'lighter';
    const m = Math.round(n * Math.min(1.6, k));
    for (let i = 0; i < m; i++) {
      const px = hash(i * 1.37 + 3) * W, py = hash(i * 2.11 + 9) * H, s = hash(i + 77);
      const a = (0.10 + 0.42 * s * s) * (0.75 + 0.25 * Math.sin(t * (0.6 + s * 1.4) + i)) * Math.min(1, k);
      const r = s > 0.93 ? 1.5 : s > 0.6 ? 1.0 : 0.7;
      x.fillStyle = rgba(s > 0.8 ? '#CFE0FF' : '#9FB0C8', a);
      x.beginPath();
      x.arc(px, py, r, 0, 6.2832);
      x.fill();
    }
    x.restore();
  }

  const BG = {
    obsidian(x, t, o = {}) {
      x.fillStyle = '#060403';
      x.fillRect(0, 0, W, H);
      const cy = o.cy == null ? 0.44 : o.cy;
      const gx = W * (0.5 + 0.035 * Math.sin(t * 0.75));
      const gy = H * (cy + 0.025 * Math.cos(t * 0.60));
      const poolMul = (o.pool == null ? 1 : o.pool) * (1 + 0.14 * Math.sin(t * 2.1));
      const g = x.createRadialGradient(gx, gy, 0, gx, gy, W * 0.58);
      g.addColorStop(0, rgba('#1F150C', Math.min(0.95, 0.80 * poolMul)));
      g.addColorStop(0.55, rgba('#140D07', 0.30 * poolMul));
      g.addColorStop(1, rgba('#060403', 0));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      dust(x, t, 42, o.dustColor || '#DFC79A', o.dust == null ? 0.78 : o.dust);
      vignette(x, 0.68);
    },
    gilt(x, t, o = {}) {
      const warm = o.warm == null ? 1 : o.warm;
      const base = mix('#030306', '#070401', warm), mid = mix('#10131C', '#271B10', warm);
      x.fillStyle = base;
      x.fillRect(0, 0, W, H);
      let g = x.createRadialGradient(W * 0.5, H * (o.cy == null ? 0.34 : o.cy), 0, W * 0.5, H * 0.34, W * 0.62);
      g.addColorStop(0, rgba(mid, 0.95 * (o.pool == null ? 1 : o.pool)));
      g.addColorStop(0.55, rgba(mid, 0.3));
      g.addColorStop(1, rgba(mid, 0));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      const fl = o.floor || 0;
      if (fl > 0) {
        g = x.createRadialGradient(W * 0.5, H * 1.02, 0, W * 0.5, H * 1.02, W * 0.55);
        g.addColorStop(0, rgba('#4A2710', 0.85 * fl));
        g.addColorStop(0.5, rgba('#2A1609', 0.5 * fl));
        g.addColorStop(1, rgba('#2A1609', 0));
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
      }
      const hz = o.horizon || 0;
      if (hz > 0) {
        g = x.createLinearGradient(0, H * 0.705, 0, H);
        g.addColorStop(0, rgba('#2B241A', 0.5 * hz));
        g.addColorStop(0.04, rgba('#1D1810', 0.42 * hz));
        g.addColorStop(1, rgba('#0A0806', 0.2 * hz));
        x.fillStyle = g;
        x.fillRect(0, H * 0.705, W, H * 0.295);
      }
      dust(x, t, 46, o.dustColor || mix('#C9D2E4', '#E9D5AE', warm), o.dust == null ? 1 : o.dust);
      vignette(x, 0.62);
    },
    night(x, t, o = {}) {
      x.fillStyle = '#03040A';
      x.fillRect(0, 0, W, H);
      const g = x.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.46, W * 0.6);
      const c = o.tint || '#0B1830', k = o.core == null ? 1 : o.core;
      g.addColorStop(0, rgba(c, 0.68 * k));
      g.addColorStop(0.5, rgba(c, 0.25 * k));
      g.addColorStop(1, rgba(c, 0));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      stars(x, t, 420, o.stars == null ? 1 : o.stars);
      vignette(x, 0.5);
    },
    flat(x, t, o = {}) {
      x.fillStyle = o.color || '#0C0705';
      x.fillRect(0, 0, W, H);
    },
  };

  /* ---------- Preloaded Brand Watermark Logo ---------- */
  const _logoImg = new Image();
  let _logoDone = false;
  const _logoReady = new Promise(resolve => {
    const fin = () => { _logoDone = true; resolve(); };
    const onOk = () => {
      if (_logoImg.decode) _logoImg.decode().then(fin, fin);
      else fin();
    };
    _logoImg.onload = onOk;
    _logoImg.onerror = fin;
    _logoImg.src = '/engine/brand/cat_logo.png';
    if (_logoImg.complete) onOk();
  });
  const brandLogo = () => (_logoDone && _logoImg.naturalWidth > 0 ? _logoImg : null);

  /* ---------- Film Driver ---------- */
  function film(spec) {
    const cv = document.getElementById('stage');
    cv.width = W;
    cv.height = H;
    const out = cv.getContext('2d');
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const pool = [];
    const F = { L: mk(), tmp: () => pool.pop() || mk(), untmp: c => pool.push(c), spec };
    const small = document.createElement('canvas');
    small.width = W / 4;
    small.height = H / 4;
    const sx = small.getContext('2d');

    const grains = [];
    {
      const r = rng(20261006);
      for (let k = 0; k < 6; k++) {
        const c = document.createElement('canvas');
        c.width = 480;
        c.height = 270;
        const gx = c.getContext('2d'), im = gx.createImageData(480, 270);
        for (let i = 0; i < im.data.length; i += 4) {
          const v = 128 + (r() - 0.5) * 2 * 110;
          im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
          im.data[i + 3] = 255;
        }
        gx.putImageData(im, 0, 0);
        grains.push(c);
      }
    }

    const fr = new Frame(F);
    F.fr = fr;
    const fps = spec.fps || 30;
    const SFX = [];
    let collecting = false;
    fr.sfx = (t, name, p) => {
      if (collecting) SFX.push([+Number(t).toFixed(3), name, p || {}]);
    };

    function seek(t) {
      t = Math.max(0, Math.min(spec.dur, t));
      fr.t = t;
      fr.frame = Math.round(t * fps);
      fr.look = {
        bg: spec.world === 'A' ? 'gilt' : spec.world === 'B' ? 'flat' : 'night',
        bgo: {},
        bloom: spec.world === 'B' ? 0.14 : spec.world === 'A' ? 0.36 : 1.0,
        grain: 0.04,
        under: null,
        post: null,
      };
      const L = F.L, lx = L.getContext('2d');
      lx.setTransform(1, 0, 0, 1, 0, 0);
      lx.clearRect(0, 0, W, H);
      fr.x = lx;

      spec.draw(fr, t);

      out.setTransform(1, 0, 0, 1, 0, 0);
      out.clearRect(0, 0, W, H);
      const bgFn = BG[fr.look.bg] || BG.night;
      bgFn(out, t, fr.look.bgo || {});
      if (fr.look.under) {
        out.save();
        fr.look.under(out, t);
        out.restore();
      }
      out.drawImage(L, 0, 0);

      const bloom = fr.look.bloom == null ? 1 : fr.look.bloom;
      if (bloom > 0.01) {
        sx.clearRect(0, 0, small.width, small.height);
        sx.drawImage(L, 0, 0, small.width, small.height);
        out.save();
        out.globalCompositeOperation = 'lighter';
        out.globalAlpha = 0.24 * bloom;
        out.filter = 'blur(8px)';
        out.drawImage(small, 0, 0, W, H);
        out.globalAlpha = 0.16 * bloom;
        out.filter = 'blur(26px)';
        out.drawImage(small, 0, 0, W, H);
        out.restore();
      }

      if (fr.look.post) {
        out.save();
        fr.look.post(out, t);
        out.restore();
      }

      const gr = fr.look.grain == null ? 0.04 : fr.look.grain;
      if (gr > 0) {
        out.save();
        out.globalCompositeOperation = 'overlay';
        out.globalAlpha = gr;
        out.drawImage(grains[fr.frame % grains.length], 0, 0, W, H);
        out.restore();
      }
    }

    function events() {
      SFX.length = 0;
      collecting = true;
      const step = 1 / fps;
      for (let i = 0; i <= Math.round(spec.dur * fps); i++) {
        const L = F.L, lx = L.getContext('2d');
        lx.setTransform(1, 0, 0, 1, 0, 0);
        lx.clearRect(0, 0, W, H);
        fr.x = lx;
        fr.t = i * step;
        fr.frame = i;
        spec.draw(fr, fr.t);
      }
      collecting = false;
      /* Deduplicate identical events emitted at identical timestamp+name across frames */
      const seen = new Set();
      return SFX.filter(e => {
        const key = `${e[0]}|${e[1]}|${JSON.stringify(e[2])}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).sort((a, b) => a[0] - b[0]);
    }

    G.END = spec.dur;
    G.FPS = fps;
    G.META = spec.meta || {};
    G.seek = seek;
    G.render = seek;
    G.events = events;

    const finishReady = () => {
      const qs = new URLSearchParams(location.search);
      if (qs.has('play')) {
        let t0 = parseFloat(qs.get('t') || '0');
        let last = performance.now();
        const loop = now => {
          const dt = (now - last) / 1000;
          last = now;
          t0 = (t0 + dt) % spec.dur;
          seek(t0);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      } else {
        seek(parseFloat(qs.get('t') || '0'));
      }
      G.READY = true;
    };

    /* Preload all declared @font-face fonts & variants so lazy font swaps never cause --det nondeterminism */
    const fontLoadAll = Promise.all([
      ...Array.from(document.fonts || []).map(f => f.load().catch(() => null)),
      ...Object.keys(FONTS).map(k => document.fonts.load(fontOf(k, 48)).catch(() => null)),
    ]).then(() => document.fonts.ready);
    Promise.race([
      Promise.all([fontLoadAll, _logoReady]),
      new Promise(resolve => setTimeout(resolve, 5000)),
    ]).then(finishReady).catch(err => {
      G.READY_ERROR = String(err);
    });
  }

  function snapBars(contentSec, bpm = 112.9, unitBars = 1) {
    const beat = 60 / bpm;
    const bar = beat * 4;
    const step = Math.max(1, unitBars || 1);
    const bars = Math.max(step, Math.ceil(Math.max(1, contentSec) / bar / step) * step);
    return {
      bpm, beat, bar, bars,
      dur: +(bars * bar).toFixed(2),
      bT: b => b * bar,
    };
  }

  function loadTimeline(lang = 'zh') {
    const tag = lang === 'en' ? 'en' : 'zh';
    for (const url of [`audio/timeline_${tag}.json`, 'audio/timeline.json']) {
      try {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', url, false);
        xhr.send(null);
        if (xhr.status >= 200 && xhr.status < 300 && xhr.responseText) {
          return JSON.parse(xhr.responseText);
        }
      } catch (_) {}
    }
    return null;
  }

  function subsFromTimeline(tl, fallbackSubs = []) {
    if (!tl || !Array.isArray(tl.beats) || !tl.beats.length) return fallbackSubs;
    const byId = Object.fromEntries((fallbackSubs || []).filter(s => s && s.id).map(s => [s.id, s]));
    return tl.beats.map((b, i) => {
      const fb = byId[b.id] || fallbackSubs[i] || {};
      return Object.assign({}, fb, {
        id: b.id,
        a: b.start,
        b: b.end,
        zh: fb.zh || b.zh || '',
        en: fb.en || b.en || '',
      });
    });
  }

  G.VK = {
    W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rng, noise1,
    hex, rgba, mix, FONTS, fontOf, BG, film, brandLogo, snapBars,
    loadTimeline, subsFromTimeline,
  };
})(window);
