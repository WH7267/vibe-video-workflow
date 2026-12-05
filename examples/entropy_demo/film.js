/* 《熵 · 乱的数学》 — 30s Vibe Knowledge Studio Reference Film
 * Style: night (夜曲), Mode: silent bilingual subtitles, Deterministic pure seek(t).
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rgba, mix } = VK;
  const K = VKit;

  const PROFILE = {
    id: 'night',
    name: '夜曲',
    en_name: 'Night Cinema',
    world: 'C',
    font: 'serifr',
    palette: { bg: '#03040A', ink: '#F8F9F8', accent: '#64E3F6', secondary: '#F8D893', muted: '#879399' },
    look: { bloom: 1.0, grain: 0.04 },
    motion: { duration: 2.4, fps: 30, easing: 'io3' },
  };

  const SUBS = [
    { a: 0.5,  b: 4.1,  zh: '刚收拾好的房间，东西都老实待在{角落}。', en: 'In a tidy room, everything stays in one corner.' },
    { a: 4.5,  b: 8.1,  zh: '只要抽走隔板，它们就再没自己{!回来}过。', en: 'Remove the divider, and they never return on their own.' },
    { a: 12.2, b: 15.3, zh: '它们并不讨厌整齐——我们来{亲自数}一遍。', en: "They don't hate order. Let's count the ways." },
    { a: 15.8, b: 19.5, zh: '全在左边只有 {1} 种摆法；左右散开有 {!6} 种。', en: 'Only 1 way all left; 6 ways split evenly.' },
    { a: 20.0, b: 22.9, zh: '如果是 100 颗球，整齐只占{!一百万亿亿亿分之一}。', en: 'With 100 balls, order is 1 in 1.27 × 10³⁰.' },
    { a: 23.4, b: 25.6, zh: '这就叫{熵}：不是破坏力，只是可能性太多。', en: 'Entropy is not a force — just overwhelming odds.' },
    { a: 26.1, b: 29.4, zh: '房间变乱，只是它在走{概率最大}的那条路。', en: 'A messy room simply takes the likeliest path.' },
  ];

  const MARKS = [
    { t: 0.3,  no: '01', zh: '象', en: 'PHENOMENON' },
    { t: 12.1, no: '02', zh: '数', en: 'MICROSTATES' },
    { t: 19.9, no: '03', zh: '尺', en: 'SCALE' },
    { t: 23.3, no: '04', zh: '律', en: 'BOLTZMANN · 1877' },
  ];

  /* Exact closed-form triangle-wave elastic wall reflection for deterministic seek(t) */
  function reflect(p, lo, hi) {
    const span = hi - lo;
    if (span <= 0) return lo;
    let m = (p - lo) % (2 * span);
    if (m < 0) m += 2 * span;
    return m <= span ? lo + m : hi - (m - span);
  }

  /* 16 deterministic balls inside glass container [bx, by, bw, bh] */
  const BALLS = Array.from({ length: 16 }, (_, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const ang = (hash(i * 7.1 + 3) - 0.5) * 2.4;
    const spd = 210 + hash(i * 11.3 + 5) * 180;
    return {
      gx: col, gy: row,
      vx: Math.cos(ang) * spd * (hash(i + 19) > 0.3 ? 1 : -1) + 120,
      vy: Math.sin(ang) * spd,
    };
  });

  function drawGlassBox(fr, t, a, spreadPhase) {
    if (a <= 0.01) return;
    const bx = 460, by = 225, bw = 1000, bh = 490, r = 18;
    const midX = bx + bw / 2;
    const lift = ss(t, 4.4, 5.2); // divider lifts away
    const simT = Math.max(0, t - 4.7);

    fr.g({ a }, () => {
      /* Glass box body */
      fr.rect(bx, by, bw, bh, { r: 20, fill: '#070E1D', fa: 0.78, color: '#64E3F6', a: 0.38, w: 2 });
      fr.text('ORDERED  W = 1', bx + bw * 0.25, by - 26, { font: 'mono', size: 15, track: 3, color: '#F8D893', a: 0.85 });
      fr.text('EMPTY  0%', bx + bw * 0.75, by - 26, {
        font: 'mono', size: 15, track: 3,
        color: mix('#64748B', '#64E3F6', ss(simT, 0.4, 2.0)), a: 0.85,
      });

      /* Center divider */
      const divOffset = lift * 210;
      const divAlpha = 1 - ss(t, 4.8, 5.3);
      if (divAlpha > 0.01) {
        fr.line(midX, by - divOffset + 12, midX, by + bh - divOffset - 12, {
          w: 6, color: '#F8D893', a: 0.9 * divAlpha, glow: 14, glowColor: '#F8D893',
        });
        fr.text('隔板', midX, by - 26 - divOffset, { font: 'sansm', size: 18, color: '#F8D893', a: divAlpha });
      } else {
        fr.line(midX, by + 18, midX, by + bh - 18, { w: 1.2, color: '#475569', dash: [8, 10], a: 0.45 });
      }

      /* 16 glossy balls */
      let rightCount = 0;
      const loX = bx + r + 14, hiX = bx + bw - r - 14;
      const loY = by + r + 14, hiY = by + bh - r - 14;
      BALLS.forEach((b, i) => {
        const x0 = bx + 115 + b.gx * 92;
        const y0 = by + 108 + b.gy * 92;
        const px = simT <= 0 ? x0 : reflect(x0 + b.vx * simT, loX, hiX);
        const py = simT <= 0 ? y0 : reflect(y0 + b.vy * simT, loY, hiY);
        if (px > midX) rightCount++;
        const col = simT <= 0 ? '#F8D893' : mix('#F8D893', '#64E3F6', clamp(simT / 1.4));
        fr.glow(px, py, r * 2.2, col, 0.25);
        fr.circle(px, py, r, {
          fill: fr.rgrad(px - 6, py - 6, 2, r, [[0, '#FFFFFF', 0.95], [0.35, col, 0.95], [1, '#09152B', 0.95]]),
        });
      });

      /* Live distribution gauge in top-right */
      const spreadVal = simT <= 0 ? 1 : Math.round(lerp(1, 65536, ss(simT, 0.2, 3.0)));
      K.gauge(fr, 1480, 56, 350, 118, 'MICROSTATES  W (示意)', spreadVal, 65536, {
        a: spreadPhase,
        dangerAt: 32000,
        fmt: v => (v < 10 ? '1' : v >= 60000 ? '65,536' : Math.round(v).toLocaleString('en-US')),
      });

      if (simT > 0.2) {
        fr.text(`左格 ${16 - rightCount} 颗  ·  右格 ${rightCount} 颗   (模拟 · 弹性反射)`,
          W / 2, by + bh + 38, { font: 'mono', size: 17, track: 2, color: '#94A3B8' });
      } else {
        fr.text('左格 16 颗  ·  右格 0 颗', W / 2, by + bh + 38, { font: 'mono', size: 17, track: 2, color: '#F8D893' });
      }
    });
  }

  /* Helper: draw a 2-chamber microstate card for N=4 with numbered balls */
  function drawMicroCard(fr, cx, cy, w, h, leftMask, accent, badge, a) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], a }, () => {
      fr.rect(-w / 2, -h / 2, w, h, { r: 12, fill: '#0A1222', fa: 0.9, color: accent, a: 0.65, w: 1.6 });
      fr.line(0, -h / 2 + 12, 0, h / 2 - 12, { color: '#475569', w: 1.2, dash: [4, 4] });
      let li = 0, ri = 0;
      const leftNums = [], rightNums = [];
      for (let b = 0; b < 4; b++) {
        const isLeft = (leftMask >> b) & 1;
        const px = isLeft ? -w * 0.26 + ((li % 2) - 0.5) * 38 : w * 0.26 + ((ri % 2) - 0.5) * 38;
        const py = isLeft ? (Math.floor(li / 2) - 0.5) * 34 - 2 : (Math.floor(ri / 2) - 0.5) * 34 - 2;
        if (isLeft) { li++; leftNums.push(b + 1); } else { ri++; rightNums.push(b + 1); }
        fr.circle(px, py, 14, { fill: accent, glow: 6, glowColor: accent });
        fr.text(String(b + 1), px, py + 1, { font: 'mono', size: 15, color: '#03040A' });
      }
      const combo = `[${leftNums.join(',') || '—'} | ${rightNums.join(',') || '—'}]`;
      fr.text(badge ? `${badge}  ${combo}` : combo, 0, h / 2 + 20, { font: 'mono', size: 14, color: accent });
    });
  }

  const SPLIT_6 = [0b0011, 0b0101, 0b0110, 0b1001, 0b1010, 0b1100];

  function drawFourBallLab(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const kCount = ss(t, 15.7, 18.8);
      /* Top header */
      fr.text('最小模型 · 4 颗可分辨的球', W / 2, 165, { font: 'serifm', size: 32, track: 6, color: '#CBD5E1' });

      if (t < 15.7) {
        /* Scene 4: 4 labeled balls above two empty chambers */
        const spread = ss(t, 12.2, 13.0);
        for (let i = 0; i < 4; i++) {
          const px = W / 2 + (i - 1.5) * 145 * spread;
          const py = 330 + Math.sin(t * 2.4 + i) * 6;
          fr.glow(px, py, 56, '#64E3F6', 0.28);
          fr.circle(px, py, 34, { fill: '#64E3F6' });
          fr.text(String(i + 1), px, py + 2, { font: 'mono', size: 28, color: '#03040A' });
        }
        fr.rect(520, 445, 420, 220, { r: 16, fill: '#091120', fa: 0.75, color: '#F8D893', a: 0.45, w: 2 });
        fr.rect(980, 445, 420, 220, { r: 16, fill: '#091120', fa: 0.75, color: '#64E3F6', a: 0.45, w: 2 });
        fr.text('左格 LEFT', 730, 555, { font: 'mono', size: 22, color: '#F8D893', a: 0.75 });
        fr.text('右格 RIGHT', 1190, 555, { font: 'mono', size: 22, color: '#64E3F6', a: 0.75 });
        fr.text('总摆法 = 2⁴ = 16 种', W / 2, 725, { font: 'mono', size: 22, track: 3, color: '#94A3B8', a: ss(t, 13.3, 14.2) });
      } else {
        /* Scene 5: Left (1 ordered way) vs Right (6 split ways) */
        const aLeft = ss(t, 15.8, 16.3);
        fr.rect(240, 240, 480, 460, { r: 20, fill: '#0A101D', fa: 0.75, color: '#F8D893', a: 0.35 * aLeft, w: 1.5 });
        fr.text('全在左边 · 1 种 (6.25%)', 480, 290, { font: 'sansm', size: 26, color: '#F8D893', a: aLeft });
        drawMicroCard(fr, 480, 470, 240, 140, 0b1111, '#F8D893', '#1', aLeft);

        fr.rect(780, 240, 900, 460, { r: 20, fill: '#0A101D', fa: 0.75, color: '#64E3F6', a: 0.35, w: 1.5 });
        fr.text('左右各两颗 · 6 种 (37.5%)', 1230, 290, { font: 'sansm', size: 26, color: '#64E3F6' });
        SPLIT_6.forEach((mask, idx) => {
          const col = idx % 3, row = Math.floor(idx / 3);
          const cx = 960 + col * 270, cy = 420 + row * 165;
          const ak = ss(kCount, idx * 0.14, idx * 0.14 + 0.14);
          drawMicroCard(fr, cx, cy, 200, 105, mask, '#64E3F6', `#${idx + 1}`, ak);
        });
      }
    });
  }

  function drawScaleCompare(fr, t, a) {
    if (a <= 0.01) return;
    const k = ss(t, 20.0, 21.4);
    fr.g({ a }, () => {
      fr.text('当球数从 4 颗变成 100 颗', W / 2, 175, { font: 'serifm', size: 36, track: 6, color: '#F8F9F8' });

      /* Left Card: N = 4 */
      fr.rect(250, 260, 640, 420, { r: 22, fill: '#0A1222', fa: 0.88, color: '#64E3F6', a: 0.4, w: 1.6 });
      fr.text('N = 4 颗球', 570, 325, { font: 'sans', size: 32, color: '#64E3F6' });
      fr.text('1 / 16', 570, 435, { font: 'latinm', size: 88, color: '#F8D893', glow: 12, glowColor: '#F8D893', glowA: 0.3 });
      fr.rect(340, 540, 460, 18, { r: 9, fill: '#1E293B' });
      fr.rect(340, 540, Math.max(12, 460 * 0.0625 * 4 * k), 18, { r: 9, fill: '#F8D893' });
      fr.text('概率 6.25% · 偶尔会发生', 570, 610, { font: 'mono', size: 20, color: '#CBD5E1' });

      /* Right Card: N = 100 */
      fr.rect(1030, 260, 640, 420, { r: 22, fill: '#160B14', fa: 0.9, color: '#E84B75', a: 0.55, w: 1.8 });
      fr.text('N = 100 颗球', 1350, 325, { font: 'sans', size: 32, color: '#E84B75' });
      fr.text('1 / 2¹⁰⁰', 1350, 435, { font: 'latinm', size: 88, color: '#E84B75', glow: 14, glowColor: '#E84B75', glowA: 0.35 });
      fr.rect(1120, 540, 460, 18, { r: 9, fill: '#1E293B' });
      fr.rect(1120, 540, 4, 18, { r: 2, fill: '#E84B75' });
      fr.text('概率 ≈ 7.89 × 10⁻³¹ · 宇宙年龄都等不到', 1350, 610, { font: 'mono', size: 19, color: '#FDA4AF' });
    });
  }

  function drawFormula(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - 23.3;
    fr.g({ a }, () => {
      fr.glow(W / 2, 440, 420, '#F8D893', 0.16);
      fr.text('S = k · ln W', W / 2, 420, {
        font: 'latini', size: 128, color: '#F8D893', glow: 18, glowColor: '#F8D893', glowA: 0.4,
        a: ss(lt, 0, 0.55),
      });
      fr.line(W / 2 - 280 * ss(lt, 0.2, 0.8), 515, W / 2 + 280 * ss(lt, 0.2, 0.8), 515, { color: '#B09973', w: 1.5, a: 0.55 });
      fr.text('熵  =  玻尔兹曼常数  ×  微观状态数 W 的对数', W / 2, 568, {
        font: 'serifr', size: 28, track: 3, color: '#E2E8F0', a: ss(lt, 0.45, 1.0),
      });
      fr.text('LUDWIG BOLTZMANN · VIENNA 1877', W / 2, 622, {
        font: 'mono', size: 16, track: 5, color: '#879399', a: ss(lt, 0.7, 1.3),
      });
    });
  }

  VK.film({
    dur: 30,
    fps: 30,
    world: 'C',
    meta: { root: 0, drone: 1, exportZh: '为什么房间总会变乱（玻尔兹曼熵增定律）', exportEn: 'Why Rooms Always Get Messy (Boltzmann Entropy)' },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);
      K.watermark(fr, null, 0.85);
      K.chapterMark(fr, t, MARKS, 30);

      /* Scene 1 & 2 (0 - 8.5s) and Scene 8 Return (25.8 - 30s): The Glass Room */
      const aBox1 = fade(t, 0.0, 8.6, 0.45, 0.55);
      const aBox2 = fade(t, 25.8, 30.0, 0.7, 0.6);
      if (aBox1 > 0.01) drawGlassBox(fr, t, aBox1, ss(t, 0.3, 1.2));
      if (aBox2 > 0.01) {
        drawGlassBox(fr, t, aBox2 * 0.65, 0);
        K.ruleCard(fr, W / 2, 470, 920, 210, '房间变乱，只是概率在生效', 'L. Boltzmann (1877) · S = k ln W · 模拟示意', {
          tag: 'TAKEAWAY · 结语', a: aBox2 * ss(t, 26.3, 27.0),
        });
      }

      /* Scene 3 (8.5 - 12.1s): Particle Dust Title Card */
      if (t >= 8.4 && t <= 12.1) {
        const aTitle = fade(t, 8.4, 12.1, 0.35, 0.55);
        K.titleNight(fr, t - 8.4, {
          badge: 'VIBE 知识大赏',
          zh: '熵 · 乱的数学',
          sub: '为什么房间总会变乱？',
          en: 'THE MATHEMATICS OF DISORDER · BOLTZMANN 1877',
          size: 136,
          track: 26,
          a: aTitle,
        });
      }

      /* Scene 4 & 5 (12.1 - 19.9s): 4-Ball Microstate Counting */
      if (t >= 12.0 && t <= 19.9) {
        drawFourBallLab(fr, t, fade(t, 12.0, 19.9, 0.45, 0.45));
      }

      /* Scene 6 (19.9 - 23.2s): 4 vs 100 Scale Comparison */
      if (t >= 19.8 && t <= 23.2) {
        drawScaleCompare(fr, t, fade(t, 19.8, 23.2, 0.4, 0.4));
      }

      /* Scene 7 (23.2 - 25.9s): Formula & Citation */
      if (t >= 23.2 && t <= 25.9) {
        drawFormula(fr, t, fade(t, 23.2, 25.9, 0.4, 0.45));
      }

      /* Deterministic SFX timeline */
      fr.sfx(0.4, 'chord', { root: 0 });
      fr.sfx(4.4, 'tock', { pitch: 2 });
      fr.sfx(4.9, 'shimmer', { gain: 0.9 });
      fr.sfx(8.45, 'bloom', { root: 2 });
      fr.sfx(12.2, 'soft', {});
      for (let i = 0; i < 6; i++) fr.sfx(15.8 + i * 0.45, 'tick', { pitch: i });
      fr.sfx(19.9, 'stamp', { gain: 0.9 });
      fr.sfx(23.3, 'hush', { dur: 1.4 });
      fr.sfx(23.5, 'shimmer', { gain: 0.7 });
      fr.sfx(26.0, 'chord', { root: 0 });

      VStyles.caption(fr, t, SUBS, PROFILE);
    },
  });
})();
