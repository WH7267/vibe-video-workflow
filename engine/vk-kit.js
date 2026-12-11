/* vk-kit.js — Reusable visual grammar primitives for Vibe Knowledge Studio:
 * - Bilingual/monolingual subtitles with {gold} / {!red} inline highlights
 * - Title cards (titleNight particle reveal, titleGilt warm/cold rays)
 * - Chapter marks, year odometer + vermilion seal, rule cards, gauge, numberLine, 3D die, citations
 */
(function (G) {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rng, rgba, mix } = G.VK;

  const PAL = {
    obsidian: {
      ink: '#F2ECE1', gold: '#E5C67E', goldHi: '#F7E7BD', goldLo: '#B38C45',
      red: '#D9583C', seal: '#C94027', dim: '#BFB5A7', mute: '#8F8579', faint: '#524A42', ivory: '#F5EFE4',
    },
    gilt: {
      ink: '#E8E3D9', gold: '#DDBD74', goldHi: '#F4E0B7', goldLo: '#B98A3E',
      red: '#D9583C', seal: '#C94027', dim: '#C4BBB1', mute: '#94908B', faint: '#5D5D5F', ivory: '#F1E8D6',
    },
    flat: {
      ink: '#FFFAEB', gold: '#EEC672', goldHi: '#FCE7C2', goldLo: '#CFA55E',
      red: '#FC593F', dim: '#D8CFBF', mute: '#A89F90', paper: '#D4CABA',
    },
    night: {
      ink: '#F8F9F8', sub: '#E5E7EB', en: '#94A3B8', label: '#879399',
      gold: '#F8D893', goldLo: '#B09973', ice: '#64E3F6', iceHi: '#94FDFF', iceLo: '#508FA6',
      rose: '#E84B75', crimson: '#CF3655', deep: '#A21224', violet: '#8477D0',
    },
  };

  function parseMark(s) {
    const out = [];
    let tone = null, i = 0;
    const cs = Array.from(s || '');
    while (i < cs.length) {
      const c = cs[i];
      if (c === '{') {
        tone = 'gold';
        if (cs[i + 1] === '!') { tone = 'red'; i++; }
      } else if (c === '}') {
        tone = null;
      } else {
        out.push({ ch: c, tone });
      }
      i++;
    }
    return out;
  }

  const SUB = {
    obsidian: { font: 'serif', size: 48, big: 62, huge: 76, enBase: 43, enBig: 50, track: 0.08, y: 914, secY: 984, secSize: 31, stagger: 0.05, rise: 0.24, shadow: 0.90 },
    gilt:  { font: 'serif',  size: 48, big: 62, huge: 76, enBase: 43, enBig: 50, track: 0.08, y: 914, secY: 984, secSize: 31, stagger: 0.05, rise: 0.26, shadow: 0.90 },
    flat:  { font: 'sans',   size: 48, big: 56, huge: 64, enBase: 42, enBig: 48, track: 0.07, y: 916, secY: 984, secSize: 31, stagger: 0.05, rise: 0.20, shadow: 0.80 },
    night: { font: 'serifr', size: 42, big: 48, huge: 54, enBase: 40, enBig: 46, track: 0.10, y: 918, secY: 984, secSize: 31, enY: 984, enSize: 31 },
  };

  function stripMarks(str) {
    return parseMark(str || '').map(c => c.ch).join('');
  }

  function subs(fr, t, list, style = 'night', opts = {}) {
    const st = SUB[style] || SUB.night, pal = PAL[style] || PAL.night;
    let qsLang = '';
    try { qsLang = new URLSearchParams(location.search).get('lang') || ''; } catch (_) {}
    const isEn = (opts.lang || qsLang) === 'en';

    for (const s of list) {
      if (t < s.a || t > s.b) continue;
      const priRaw = isEn ? (s.en || s.zh || '') : (s.zh || '');
      const secRaw = isEn ? (s.en && s.zh && s.zh !== s.en ? s.zh : (s.sec || '')) : (s.en || s.sec || '');
      const cs = parseMark(priRaw), str = cs.map(c => c.ch).join('');
      const priFont = isEn ? 'lorab' : st.font;
      let size = isEn
        ? (s.big ? (st.enBig || 50) : (st.enBase || 43))
        : (s.big === 2 ? st.huge : s.big ? st.big : st.size);
      let track = isEn ? 0.5 : size * st.track;
      const measuredW = fr.measure(str, { font: priFont, size, track });
      if (measuredW > 1640) {
        const scale = 1640 / measuredW;
        size *= scale;
        track *= scale;
      }
      const y = s.y || st.y;

      if (style === 'night') {
        const k = fade(t, s.a, s.b, 0.45, 0.42);
        fr.chars(str, W / 2, y, {
          font: priFont, size, track, color: pal.sub, a: k, shadow: 0.75, shadowBlur: 14,
        }, i => (cs[i].tone ? { color: cs[i].tone === 'red' ? pal.rose : pal.gold } : null));
      } else {
        const n = Math.max(1, cs.length), stg = Math.min(isEn ? 0.015 : st.stagger, 0.72 / n);
        const rise = isEn ? 0.26 : st.rise;
        const out = 1 - ss(t, s.b - 0.36, s.b);
        const base = s.tone === 'gold' ? pal.gold : pal.ink;
        fr.chars(str, W / 2, y, {
          font: priFont, size, track, color: base, shadow: st.shadow,
          shadowBlur: style === 'flat' ? 12 : 18, shadowY: 2,
        }, i => {
          const k = seg(t, s.a + i * stg, s.a + i * stg + rise), tone = cs[i].tone;
          return {
            a: smooth(k) * out,
            blur: style === 'gilt' ? (1 - k) * 6 + (1 - out) * 5 : 0,
            color: tone === 'red' ? pal.red : tone === 'gold' ? pal.gold : base,
          };
        });
      }

      /* Secondary translation line: ZH video EN sub +10% (31 -> 34px); EN video ZH sub stays 31px */
      const secText = stripMarks(secRaw);
      if (secText) {
        const secFont = isEn ? 'serifr' : 'lora';
        let secSize = s.secSize || (!isEn ? 34 : (st.secSize || st.enSize || 31));
        const secTrack = isEn ? secSize * 0.05 : 0.4;
        const secW = fr.measure(secText, { font: secFont, size: secSize, track: secTrack });
        if (secW > 1360) secSize *= 1360 / secW;
        const secY = s.secY || s.enY || st.secY || st.enY || 984;
        const secCol = (style === 'gilt' || style === 'obsidian') ? '#B5AAA0' : style === 'flat' ? '#D8CFBF' : pal.en;
        fr.text(secText, W / 2, secY, {
          font: secFont, size: secSize, track: secTrack, color: secCol,
          a: fade(t, s.a + 0.14, s.b, 0.36, 0.36), shadow: 0.78, shadowBlur: 10, shadowY: 2,
        });
      }
    }
  }

  /* ---------- Fixed Channel Watermark (Top-Left + Enlarged Bottom-Right Cat Emblem) ---------- */
  function watermark(fr, handle, a = 0.85, opts = {}) {
    if (a <= 0) return;
    let qsLang = '';
    try { qsLang = new URLSearchParams(location.search).get('lang') || ''; } catch (_) {}
    const isEn = opts.lang ? opts.lang === 'en' : qsLang === 'en';
    const topLabel = opts.topLabel || (isEn ? 'Vibe Catpedia · @VibeCatpedia' : '猫知大赏 · Vibe Catpedia');
    const brLabel = opts.brLabel || (isEn ? 'Vibe Catpedia' : '猫知大赏');
    const logo = G.VK.brandLogo ? G.VK.brandLogo() : null;
    const x = fr.x;

    /* Top-left compact brand bar (30px cat icon + brand handle) */
    const tlAlpha = Math.min(1, a);
    const topY = opts.topY == null ? 11 : opts.topY;
    if (logo) {
      x.save();
      x.globalAlpha = 0.82 * tlAlpha;
      x.drawImage(logo, 100, topY, 30, 30);
      x.restore();
    }
    fr.text(topLabel, logo ? 138 : 100, topY + 15, {
      font: isEn ? 'mono' : 'sansm',
      size: 17,
      track: isEn ? 1.5 : 2,
      color: '#DDBD74',
      align: 'l',
      a: 0.78 * tlAlpha,
    });

    /* Bottom-right +10% enlarged fixed watermark badge (46px icon + 20px text, right-anchored) */
    const brTextW = fr.measure(brLabel, { font: isEn ? 'mono' : 'sansm', size: 20, track: 2 });
    const rightX = 1860;
    const brY = 1018;
    const iconSize = 46;
    const iconX = rightX - brTextW - 10 - iconSize;
    if (logo) {
      x.save();
      x.globalAlpha = 0.55 * tlAlpha;
      x.drawImage(logo, iconX, brY - iconSize / 2, iconSize, iconSize);
      x.restore();
    }
    fr.text(brLabel, rightX, brY, {
      font: isEn ? 'mono' : 'sansm',
      size: 20,
      track: 2,
      color: '#E8E3D9',
      align: 'r',
      a: 0.54 * tlAlpha,
    });
  }

  function chapterMark(fr, t, marks, end = 1e9, opts = {}) {
    let i = -1;
    for (let j = 0; j < marks.length; j++) if (t >= marks[j].t) i = j;
    if (i < 0) return;
    const m = marks[i], nx = marks[i + 1] ? marks[i + 1].t : end;
    const k = fade(t, m.t, nx, 0.7, 0.5) * 0.92;
    if (k <= 0) return;
    const warm = !opts.theme || opts.theme === 'obsidian' || opts.theme === 'gilt';
    const subCol = warm ? '#8F8579' : '#64748B';
    const titleCol = warm ? '#E8DFD1' : '#CBD5E1';
    const lineCol = warm ? '#B98A3E' : '#8FA3B5';
    let x = 100;
    x += fr.text(m.no, x, 88, { font: 'mono', size: 15, track: 3, color: subCol, align: 'l', a: k }) + 18;
    x += fr.text(m.zh, x, 87, { font: 'serifr', size: 22, track: 3, color: titleCol, align: 'l', a: k }) + 16;
    fr.text(m.en, x, 88, { font: 'mono', size: 13, track: 4, color: subCol, align: 'l', a: k });
    fr.line(100, 110, 100 + 260 * ss(t, m.t, m.t + 0.9), 110, { w: 1, color: lineCol, a: 0.28 * k, cap: 'butt' });
  }

  function seal(fr, cx, cy, hw, chs, a = 1, o = {}) {
    fr.g({ at: [cx, cy], rot: o.rot || 0, a, s: o.s == null ? 1 : o.s }, () => {
      const hh = hw * (chs.length > 1 ? 1.28 : 1);
      fr.rect(-hw, -hh, hw * 2, hh * 2, { r: hw * 0.22, fill: o.fill || '#B8321F' });
      fr.rect(-hw + 3, -hh + 3, hw * 2 - 6, hh * 2 - 6, { r: hw * 0.16, color: '#F3D9C4', w: 1.2, a: 0.55 });
      chs.forEach((ch, i) => fr.text(ch, 0, (i - (chs.length - 1) / 2) * hw * 1.05, {
        font: 'serif', size: hw * 1.02, color: '#FBE9DA',
      }));
    });
  }

  function odometer(fr, x, y, from, to, k, o) {
    const size = o.size, dw = size * 0.52, cx = fr.x;
    to = String(to);
    from = String(from || '').padStart(to.length, '0');
    for (let i = 0; i < to.length; i++) {
      const a = +from[i] || 0, b = +to[i];
      const ki = E.out3(seg(k, i * 0.13, 0.42 + i * 0.19)), turns = 10;
      const p = k >= 1 ? b : a + (((b - a) % 10 + 10) % 10 + turns) * ki;
      const d0 = Math.floor(p), fr0 = p - d0, px = x + i * dw + dw / 2;
      cx.save();
      cx.beginPath();
      cx.rect(px - dw, y - size * 0.56, dw * 2, size * 1.12);
      cx.clip();
      for (const [d, off] of [[d0, -fr0], [d0 + 1, 1 - fr0]]) {
        const dy = off * size * 0.98, al = 1 - Math.min(1, Math.abs(off) * 1.25);
        if (al <= 0) continue;
        fr.text(String(((d % 10) + 10) % 10), px, y + dy, {
          font: 'latinm', size, grad: o.grad, a: al * (o.a == null ? 1 : o.a),
          glow: 14, glowColor: '#D9B15F', glowA: 0.35,
          blur: Math.abs(off) > 0.02 && k < 1 ? 1.2 : 0,
        });
      }
      cx.restore();
    }
    return to.length * dw;
  }

  function hudYear(fr, t, chapters, end = 1e9) {
    let i = -1;
    for (let j = 0; j < chapters.length; j++) if (t >= chapters[j].t) i = j;
    if (i < 0) return;
    const c = chapters[i], prev = chapters[i - 1], lt = t - c.t, pal = PAL.gilt;
    const out = 1 - ss(t, end - 0.7, end), nextT = chapters[i + 1] ? chapters[i + 1].t : end;
    const aIn = prev ? 1 : ss(lt, 0, 0.5);
    const gold = [[0, '#F6E3B4'], [0.55, '#E7C477'], [1, '#C79A4C']];
    if (c.approx) fr.text('约', 86, 86, { font: 'serifm', size: 22, color: pal.dim, a: ss(lt, 0.5, 1) * out });
    odometer(fr, 110, 95, prev ? prev.year : String(+c.year - 254), c.year, seg(lt, 0, 0.85), { size: 96, grad: gold, a: aIn * out });
    fr.line(103, 146, 103 + 337 * ss(lt, 0.1, 0.9), 146, { w: 1.2, color: '#B89B63', a: 0.32 * out, cap: 'butt' });
    const sw = prev ? ss(lt, 0.25, 0.75) : ss(lt, 0.1, 0.5);
    if (prev && sw < 1) fr.text(prev.place, 103, 183 - sw * 10, { font: 'serifm', size: 27, track: 5.5, color: pal.dim, align: 'l', a: (1 - sw) * out });
    fr.text(c.place, 103, 183 + (1 - sw) * 10, { font: 'serifm', size: 27, track: 5.5, color: pal.dim, align: 'l', a: sw * out });
    if (c.src) {
      const k = fade(lt, c.src.at == null ? 0.25 : c.src.at, c.src.until == null ? nextT - c.t : c.src.until, 0.4, 0.5) * out;
      if (k > 0) {
        fr.text(c.src.la, 1790, 66, { font: 'latini', size: 31, color: '#A9A59C', align: 'r', a: k });
        fr.text(c.src.zh, 1790, 117, { font: 'serif', size: 30, track: 1.5, color: '#C9B27A', align: 'r', a: k });
        fr.text(c.src.by, 1790, 162, { font: 'serifr', size: 20, track: 2, color: '#77756F', align: 'r', a: k });
        fr.line(1790 - 390 * k, 180, 1790, 180, { w: 1, color: '#B89B63', a: 0.22 * k, cap: 'butt' });
        seal(fr, 1840, 76, 21, ['文', '献'], k, { rot: 0.04 });
      }
    }
  }

  /* ---------- Particle Dust Text & Title Cards ---------- */
  const _dustCache = {};
  function dustPoints(str, cx, cy, o) {
    const key = [str, cx, cy, o.font, o.size, o.track, o.n].join('|');
    if (_dustCache[key]) return _dustCache[key];
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.font = G.VK.fontOf(o.font, o.size);
    if ('letterSpacing' in x) x.letterSpacing = (o.track || 0) + 'px';
    x.textBaseline = 'middle';
    x.textAlign = 'left';
    x.fillStyle = '#fff';
    const w = x.measureText(str).width - (o.track || 0);
    x.fillText(str, cx - w / 2, cy);
    const x0 = Math.max(0, Math.floor(cx - w / 2 - 12));
    const y0 = Math.max(0, Math.floor(cy - o.size * 0.75));
    const ww = Math.min(W - x0, Math.ceil(w + 24));
    const hh = Math.min(H - y0, Math.ceil(o.size * 1.5));
    const d = x.getImageData(x0, y0, ww, hh).data, pts = [], st = o.step || 2;
    for (let yy = 0; yy < hh; yy += st) {
      for (let xx = 0; xx < ww; xx += st) {
        if (d[(yy * ww + xx) * 4 + 3] > 110) pts.push([x0 + xx, y0 + yy]);
      }
    }
    const r = rng(4242);
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    const out = pts.slice(0, o.n || 4200).map(p => {
      const ang = r() * 6.2832, dist = 30 + r() * r() * 420;
      return {
        x: p[0], y: p[1],
        sx: p[0] + Math.cos(ang) * dist * 1.7,
        sy: p[1] + Math.sin(ang) * dist * 0.75,
        d: r() * 0.5, tw: r(),
      };
    });
    return (_dustCache[key] = out);
  }

  function dustText(fr, str, cx, cy, o, k, t) {
    const pts = dustPoints(str, cx, cy, o), x = fr.x;
    const col = o.dustColor || '#CFE4F4', a = o.a == null ? 1 : o.a;
    const solid = ss(k, 0.78, 1);
    x.save();
    x.globalCompositeOperation = 'lighter';
    if (solid < 1) {
      for (const p of pts) {
        const kk = E.io3(seg(k, p.d * 0.9, p.d * 0.9 + 0.5));
        const px = lerp(p.sx, p.x, kk) + Math.sin(t * 1.3 + p.tw * 9) * 6 * (1 - kk);
        const py = lerp(p.sy, p.y, kk) + Math.cos(t * 1.1 + p.tw * 7) * 6 * (1 - kk);
        const al = (0.45 + 0.5 * kk) * ss(k, 0, 0.1 + p.d * 0.25) * (1 - solid * 0.85) * a * (0.65 + 0.35 * Math.sin(t * 5 + p.tw * 20));
        x.fillStyle = rgba(col, al);
        x.fillRect(px - 1.1, py - 1.1, 2.2, 2.2);
      }
    }
    x.restore();
    if (solid > 0) fr.text(str, cx, cy, Object.assign({}, o, { a: solid * a }));
  }

  function titleNight(fr, lt, o) {
    const pal = PAL.night, a = o.a == null ? 1 : o.a, cy = o.cy || 430, ly = o.lineY || 565;
    const la = ss(lt, 0, 0.5) * a;
    if (o.badge) {
      fr.text(o.badge, W / 2, cy - 165, { font: 'mono', size: 16, track: 6, color: pal.goldLo, a: ss(lt, 0.1, 0.7) * a });
    }
    fr.line(W / 2 - 960 * ss(lt, 0.05, 0.95), ly, W / 2 + 960 * ss(lt, 0.05, 0.95), ly, { w: 1.1, color: '#7FA8C8', a: 0.32 * la, cap: 'butt' });
    for (let i = 0; i <= 16; i++) {
      const tx = 120 + i * 105;
      fr.line(tx, ly + 3, tx, ly + 8, { w: 1, color: '#7FA8C8', a: 0.24 * la * ss(lt, 0.2 + i * 0.02, 0.8 + i * 0.02), cap: 'butt' });
    }
    for (let j = 0; j < 2; j++) {
      const sp = 685, span = 2074, px = ((W / 2 + j * 1037 + Math.max(0, lt) * sp) % span) - 77;
      fr.comet(px, ly, 240, 12, '#CFE6FF', (j === 0 ? 1 : ss(lt, 0.4, 0.8)) * a);
    }
    dustText(fr, o.zh, W / 2, cy, {
      font: 'serifl', size: o.size || 156, track: o.track == null ? 42 : o.track,
      color: pal.ink, glow: 14, glowColor: '#BFD9F2', glowA: 0.35, a,
    }, seg(lt, 0.25, 2.2), lt);
    if (o.sub) fr.text(o.sub, W / 2, cy + 205, { font: 'serifm', size: 38, track: 16, color: pal.gold, a: ss(lt, 1.35, 2.05) * a, glow: 10, glowA: 0.3 });
    if (o.en) fr.text(o.en, W / 2, cy + 258, { font: 'mono', size: 15, track: 5, color: pal.label, a: ss(lt, 1.55, 2.25) * a });
  }

  function rays(fr, cx, cy, lt, a, n = 56, color = '#E7C477') {
    const x = fr.x;
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.translate(cx, cy);
    x.rotate(lt * 0.012);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + hash(i) * 0.08;
      const len = 560 + hash(i + 9) * 520, w = 0.018 + hash(i + 3) * 0.03;
      const al = (0.035 + hash(i + 5) * 0.06) * a;
      const g = x.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
      g.addColorStop(0, rgba(color, 0));
      g.addColorStop(0.18, rgba(color, al));
      g.addColorStop(1, rgba(color, 0));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(ang - w) * len, Math.sin(ang - w) * len);
      x.lineTo(Math.cos(ang + w) * len, Math.sin(ang + w) * len);
      x.closePath();
      x.fill();
    }
    x.restore();
  }

  function titleGilt(fr, lt, o) {
    const pal = PAL.gilt, a = o.a == null ? 1 : o.a, cy = o.cy || 465;
    const size = o.size || 180, track = o.track == null ? 22 : o.track;
    rays(fr, W / 2, cy + 30, lt, ss(lt, 0.1, 1.2) * a * (o.rays == null ? 0.5 : o.rays));
    fr.glow(W / 2, cy, 620, '#6B4A1C', 0.22 * ss(lt, 0, 0.8) * a);
    if (o.la) fr.text(o.la, W / 2, cy - 154, { font: 'latinl', size: 30, track: 18, color: pal.mute, a: ss(lt, 0.25, 1.0) * a });
    const gold = [[0, '#F7E8C2'], [0.38, '#E2C07A'], [0.62, '#C39A52'], [1, '#8E6A2F']];
    fr.chars(o.zh, W / 2, cy, { font: 'serifh', size, track, grad: gold, glow: 24, glowColor: '#B8873C', glowA: 0.42 }, i => {
      const k = seg(lt, 0.08 + i * 0.09, 0.08 + i * 0.09 + 0.34);
      return { a: smooth(k) * a, blur: (1 - k) * 14 };
    });
    if (o.motif) o.motif(fr, lt, a);
    if (o.tag) fr.text(o.tag, W / 2, cy + (o.tagDy || 280), { font: 'serifm', size: 34, track: 16, color: '#D4D2CC', a: ss(lt, 1.1, 1.75) * a });
  }

  /* ---------- Measurement & Analytical Instruments ---------- */
  function numberLine(fr, x0, x1, y, o) {
    const a = o.a == null ? 1 : o.a, k = o.k == null ? 1 : o.k;
    const col = o.color || '#9FB6C8', lo = o.lo, hi = o.hi;
    const X = v => lerp(x0, x1, (v - lo) / (hi - lo));
    fr.line(x0 - 30, y, lerp(x0 - 30, x1 + 30, k), y, { w: 1.5, color: col, a: 0.6 * a, cap: 'butt' });
    (o.ticks || []).forEach((v, i) => {
      const px = X(v), kk = ss(k, 0.15 + i * 0.06, 0.45 + i * 0.06);
      if (px < x0 - 31 || px > x1 + 31) return;
      fr.line(px, y - 9, px, y + 12, { w: 1.2, color: col, a: 0.65 * a * kk, cap: 'butt' });
      fr.text(String(v), px, y + 36, { font: 'mono', size: 22, color: col, a: 0.85 * a * kk });
    });
    return X;
  }

  function gauge(fr, x, y, w, h, title, val, maxVal, o = {}) {
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return;
    const danger = o.dangerAt != null && val >= o.dangerAt;
    const accent = danger ? (o.dangerColor || '#D9583C') : (o.color || '#E5C67E');
    fr.g({ a }, () => {
      if (!o.frameless) {
        fr.rect(x, y, w, h, { r: 10, fill: '#0E0A07', fa: 0.72, color: accent, a: 0.22, w: 1 });
      } else {
        fr.line(x, y + h, x + w, y + h, { color: '#3A2E22', w: 1, a: 0.5 });
      }
      fr.text(title, x + 18, y + 24, { font: 'serifm', size: 18, track: 1.5, color: '#9C9182', align: 'l' });
      const pct = clamp(val / maxVal);
      const bx = x + 18, by = y + h - 22, bw = w - 36;
      fr.rect(bx, by, bw, 5, { r: 2.5, fill: '#261D15' });
      fr.rect(bx, by, Math.max(6, bw * pct), 5, { r: 2.5, fill: accent, glow: 6, glowColor: accent });
      fr.text(o.fmt ? o.fmt(val) : String(Math.round(val)), x + 18, y + 58, {
        font: 'latinm', size: 36, color: accent, align: 'l', glow: 8, glowColor: accent, glowA: 0.35,
      });
    });
  }

  function ruleCard(fr, cx, cy, w, h, title, body, o = {}) {
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return;
    const gold = o.border || '#E5C67E';
    fr.g({ at: [cx, cy], rot: o.rot || 0, a }, () => {
      if (o.boxed) {
        fr.rect(-w / 2, -h / 2, w, h, { r: 14, fill: o.bg || '#0D0906', fa: 0.85, color: gold, a: 0.3, w: 1 });
      } else {
        fr.line(-w * 0.42, -h * 0.46, w * 0.42, -h * 0.46, { color: gold, w: 1, a: 0.35 });
        fr.line(-w * 0.42, h * 0.46, w * 0.42, h * 0.46, { color: gold, w: 1, a: 0.22 });
      }
      if (o.tag) fr.text(o.tag, 0, -h / 2 + 28, { font: 'serifm', size: 18, track: 4, color: gold, a: 0.85 });
      fr.text(title, 0, body ? -16 : 0, { font: 'serif', size: o.titleSize || 46, color: o.titleColor || '#F2ECE1', glow: 10, glowColor: gold, glowA: 0.22 });
      if (body) fr.text(body, 0, 44, { font: 'serifr', size: 26, color: '#BFB5A7' });
    });
  }

  function footnote(fr, text, a = 1) {
    if (!text || a <= 0.01) return;
    fr.text(text, W - 96, 56, { font: 'serifr', size: 16, track: 1.5, color: '#8F8579', align: 'r', a });
  }

  /* ---------- Museum-Grade Obsidian Visual Primitives (Frameless & Illuminated) ---------- */
  function giltCoin(fr, cx, cy, r, o = {}) {
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.01 || r <= 1) return;
    const x = fr.x;
    fr.g({ at: [cx, cy], rot: o.rot || 0, a }, () => {
      fr.glow(0, 0, r * 2.1, '#B38C45', 0.16);
      const grad = fr.rgrad(-r * 0.28, -r * 0.32, r * 0.08, r * 1.15, [
        [0, '#FFF5D6', 0.98],
        [0.42, '#DFBA6B', 0.96],
        [0.78, '#9C7130', 0.96],
        [1, '#4D3310', 0.98],
      ]);
      if (o.splitRatio != null && o.splitRatio > 0 && o.splitRatio < 1) {
        const ang = o.splitRatio * Math.PI * 2;
        x.save();
        x.beginPath();
        x.moveTo(0, 0);
        x.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + ang);
        x.closePath();
        x.fillStyle = grad;
        x.fill();
        x.lineWidth = 2;
        x.strokeStyle = rgba('#F7E7BD', 0.65);
        x.stroke();
        x.restore();
      } else {
        fr.circle(0, 0, r, { fill: grad, color: '#F7E7BD', w: 2.2, a: 0.78 });
        fr.circle(0, 0, r * 0.82, { color: '#4A3110', w: 1.5, a: 0.55 });
        fr.circle(0, 0, r * 0.78, { color: '#FFF3CC', w: 0.9, a: 0.35 });
        for (let i = 0; i < 8; i++) {
          const ang = (i * Math.PI) / 4;
          fr.line(Math.cos(ang) * r * 0.16, Math.sin(ang) * r * 0.16,
            Math.cos(ang) * r * 0.42, Math.sin(ang) * r * 0.42,
            { color: '#6E4A18', w: 1.6, a: 0.55 });
        }
      }
      if (o.label != null) {
        fr.text(String(o.label), 0, 2, { font: 'latinm', size: Math.round(r * 0.56), color: '#2E1D07', a: 0.9 });
      }
    });
  }

  function nakedMetric(fr, cx, cy, valueText, label, o = {}) {
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.01) return;
    const col = o.color || '#F2ECE1';
    const accent = o.accent || '#E5C67E';
    fr.g({ a }, () => {
      if (o.badge) {
        fr.circle(cx, cy - 86, 20, { color: accent, w: 1.4, a: 0.6, fill: '#120C07', fa: 0.85 });
        fr.text(o.badge, cx, cy - 85, { font: 'serifm', size: 19, color: accent });
      }
      if (label) {
        fr.text(label, cx, cy - (o.badge ? 46 : 62), { font: 'serifm', size: 22, track: 2, color: '#BFB5A7' });
      }
      fr.text(String(valueText), cx, cy + 4, {
        font: o.font || 'latinl', size: o.size || 104, color: col,
        glow: 14, glowColor: accent, glowA: 0.18,
      });
      if (o.barPct != null) {
        const bw = o.barW || 240, bx = cx - bw / 2, by = cy + 74;
        fr.rect(bx, by, bw, 4, { r: 2, fill: '#241B14' });
        fr.rect(bx, by, Math.max(4, bw * clamp(o.barPct)), 4, {
          r: 2, fill: o.barColor || accent, glow: 8, glowColor: o.barColor || accent,
        });
        if (o.barNote) {
          fr.text(o.barNote, cx, by + 22, { font: 'serifr', size: 17, color: '#8F8579' });
        }
      }
    });
  }

  function stampSeal(fr, cx, cy, chs, progress = 1, o = {}) {
    const p = clamp(progress);
    if (p <= 0.01) return;
    const slam = E.outBack(p, 1.15);
    const sc = lerp(1.55, 1.0, slam);
    seal(fr, cx, cy, o.hw || 30, chs, ss(p, 0, 0.35) * (o.a == null ? 1 : o.a), {
      rot: o.rot == null ? -0.09 : o.rot,
      s: sc,
      fill: o.fill || '#B8321F',
    });
  }

  function luminaBranch(fr, pts, k, o = {}) {
    if (!pts || pts.length < 2 || k <= 0.001) return;
    const col = o.color || '#E5C67E';
    fr.poly(pts, { k: clamp(k), w: o.w || 1.8, color: col, a: o.a == null ? 0.85 : o.a, glow: 8, glowColor: col, glowA: 0.3 });
    if (k < 0.995 || o.keepHead) {
      const [px, py] = fr.along(pts, clamp(k));
      fr.glow(px, py, o.headGlow || 24, col, 0.35 * (o.a == null ? 1 : o.a));
      fr.circle(px, py, o.headR || 3.2, { fill: '#FFF6DC', a: o.a == null ? 0.95 : o.a });
    }
  }

  function citation(fr, originalTitle, zhTitle, byline, a = 1) {
    if (a <= 0.01) return;
    if (originalTitle) fr.text(originalTitle, W - 96, 56, { font: 'latini', size: 22, color: '#9C9182', align: 'r', a });
    if (zhTitle) fr.text(zhTitle, W - 96, 88, { font: 'serif', size: 22, track: 1.5, color: '#C9B27A', align: 'r', a });
    if (byline) fr.text(byline, W - 96, 118, { font: 'serifr', size: 16, color: '#7D7468', align: 'r', a: a * 0.9 });
  }

  function bellPts(x0, x1, yBase, hgt, n = 120, sig = 0.17) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, g = Math.exp(-Math.pow((u - 0.5) / sig, 2) / 2);
      pts.push([lerp(x0, x1, u), yBase - hgt * g]);
    }
    return pts;
  }

  G.VKit = {
    PAL, SUB, parseMark, subs, watermark, chapterMark, seal, odometer, hudYear,
    dustPoints, dustText, titleNight, titleGilt, rays, numberLine, gauge, ruleCard, footnote,
    giltCoin, nakedMetric, stampSeal, luminaBranch, citation, bellPts,
  };
})(window);
