/* 《帕累托最优》(经济学生活化系列 07 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Pure deterministic seek(t) — full-length animated documentary from 0s to end.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';
  const isEn = LANG === 'en';
  const L = (zh, en) => (isEn ? en : zh);
  const BPM = 112.9;

  const PAL = {
    ink: '#F2ECE1', gold: '#E5C67E', goldHi: '#F7E7BD', goldLo: '#B38C45',
    red: '#D9583C', dim: '#BFB5A7', mute: '#8F8579', faint: '#524A42',
  };

  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.35, b: 3.90, zh: '为什么你想讨好所有人，最后反而把{!所有人都得罪了}？', en: 'Why does trying to please everyone end up {!upsetting everyone}?' },
    { id: 'B02', a: 4.15, b: 9.20, zh: '就像盖一条太短的棉被：往上拉盖住肩膀，脚底立刻{!暴露在冷风里}。', en: 'Like a short blanket: pull it over shoulders, and {!your feet freeze}.' },
    { id: 'B03', a: 9.45, b: 14.90, zh: '当所有多余空间榨干，完美双赢不存在，这叫{帕累托最优}。', en: 'Once slack is gone, win-win stops: {Pareto Optimality}.', big: 1 },
  ];

  const TL = VK.loadTimeline(LANG);
  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);
  const BEAT_MAP = Object.fromEntries(SUBS.map((s, i) => [s.id || `B${String(i + 1).padStart(2, '0')}`, s]));
  const bt = id => BEAT_MAP[id] || SUBS[0];

  const LAST_BEAT_END = Math.max(0, ...SUBS.map(s => s.b), (TL && TL.total_dur) || 0);
  const CONTENT_END = LAST_BEAT_END + 3.0;
  const T = VK.snapBars(CONTENT_END, BPM, 1);
  const DUR = T.dur;

  const MARKS = [
    { t: 0,           no: '01', zh: L('短被子难题', 'Short Blanket') },
    { t: bt('B03').a, no: '02', zh: L('帕累托最优', 'Pareto Optimality') },
    { t: bt('B04').a, no: '03', zh: L('固定蛋糕零和线', 'Fixed-Cake Limit') },
    { t: bt('B06').a, no: '04', zh: L('四人宿舍顶灯冲突', '4-Roommate Light') },
    { t: bt('B09').a, no: '05', zh: L('苹果与面包交换', 'Apples & Bread') },
    { t: bt('B14').a, no: '06', zh: L('成熟即取舍', 'Rank Priorities') },
  ];

  /* Scene 1 (B01): Giant 4-axis Polygon Radar Chart */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.35, b01.a + 2.2));
    const fail = k > 0.55;
    fr.g({ a }, () => {
      fr.text(L('想讨好每一边 · 结果必然在另一端塌陷', 'Try to Please Every Side · Another Side Collapses'), W / 2, 160, { font: 'serifm', size: 32, color: PAL.dim });
      K.radarChart(fr, W / 2, 495, 200, [
        { label: L('自己独享利益', 'Personal Gain'), v: lerp(0.55, 0.96, k), fail: false },
        { label: L('满足客户挑剔', 'Client Demands'), v: lerp(0.68, 0.28, k), fail },
        { label: L('顾及家人陪伴', 'Family Time'), v: lerp(0.65, 0.24, k), fail },
        { label: L('讨好所有同事', 'Please Coworkers'), v: lerp(0.66, 0.30, k), fail },
      ], { a, labelSize: isEn ? 24 : 28, fillColor: fail ? PAL.red : PAL.gold });
    });
  }

  /* Scene 2 (B02): Enlarged Short Blanket on Bed */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const pull = Math.sin(lt * 2.2) * 0.5 + 0.5;
    const x0 = 360, x1 = 1560;
    const spanLen = 580;
    const bx = lerp(x0, x1 - spanLen, E.io3(pull));
    fr.g({ a }, () => {
      fr.text(L('短被子效应 · 固定长度永远顾此失彼', 'Short Blanket Effect · Fixed Length Forces Trade-offs'), W / 2, 220, { font: 'serifm', size: isEn ? 30 : 34, color: PAL.dim });
      fr.line(x0 - 20, 500, x1 + 20, 500, { w: 4, color: PAL.goldLo, a: 0.7 });
      fr.line(x0 - 20, 390, x0 - 20, 520, { w: 6, color: PAL.goldLo, a: 0.8 });
      fr.rect(x0 + 8, 456, 86, 38, { r: 12, fill: '#2B1D0A', color: PAL.gold, w: 1.8 });
      fr.rect(bx, 412, spanLen, 84, { r: 16, fill: '#DFBA6B', fa: 0.34, color: PAL.goldHi, w: 3, glow: 14, glowColor: PAL.gold });
      fr.text(L('固定长度短棉被', 'Fixed-Length Blanket'), bx + spanLen / 2, 454, { font: 'serifm', size: 28, color: PAL.goldHi });

      fr.text(pull < 0.4 ? L('✓ 肩膀保暖', '✓ Shoulders Warm') : L('✕ 肩膀受凉', '✕ Shoulders Cold'), x0 + 60, 585, { font: 'serifm', size: isEn ? 28 : 32, color: pull < 0.4 ? PAL.goldHi : PAL.red });
      fr.text(pull > 0.6 ? L('✓ 脚底盖住', '✓ Feet Covered') : L('✕ 脚底露在冷风里', '✕ Feet Freezing'), x1 - 90, 585, { font: 'serifm', size: isEn ? 28 : 32, color: pull > 0.6 ? PAL.goldHi : PAL.red });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'PARETO OPTIMALITY';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · WELFARE ECONOMICS',
      zh: L('帕累托最优', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 24,
      tag: L('没有不伤人的进步时 · 真正的人生选择才开始', 'When Win-Win Ends, Choices Begin'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Manuale di economia politica (1906)', L('维尔弗雷多·帕累托', 'Vilfredo Pareto'), 'PARETO OPTIMALITY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Enlarged 3D Layered Cake with Matching Proportions */
  function drawB04to05(fr, t, a, b04, b05) {
    const kShift = E.out3(ss(t, b05.a, b05.a + 1.3));
    const leftPct = Math.round(lerp(50, 72, kShift));
    const rightPct = 100 - leftPct;
    fr.g({ a }, () => {
      fr.text(L('总量死锁 100% · 蛋糕边界', 'Fixed 100% Cake · Zero-Sum Boundary'), W / 2, 200, { font: 'serifm', size: 34, color: PAL.goldHi });
      K.cakeSlice(fr, W / 2, 465, 195, leftPct / 100, 1, { a, unfair: true, sep: 16 });
      K.nakedMetric(fr, 395, 480, `${leftPct}%`, L('左边多切一寸', 'Thicker Left Slice'), { size: isEn ? 104 : 114, labelSize: isEn ? 24 : 28, color: PAL.goldHi, accent: PAL.gold, a });
      K.nakedMetric(fr, 1525, 480, `${rightPct}%`, L('右边盘子必少一块', 'Right Plate Loses'), {
        size: isEn ? 104 : 114, labelSize: isEn ? 24 : 28, color: kShift > 0.2 ? PAL.red : PAL.dim, accent: PAL.red, a,
      });
      if (t >= b05.a + 0.8) {
        K.stampSeal(fr, 1540, 260, L(['零', '和', '边', '界'], ['ZE', 'RO']), ss(t, b05.a + 0.8, b05.a + 1.5), { hw: 38 });
      }
    });
  }

  /* Scene 5 (B06-B08): Shared 4-Person Dorm Room & Single Overhead Light Switch */
  function drawB06to08(fr, t, a, b06, b07, b08) {
    const lightOn = ss(t, b07.a, b08.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      fr.text(L('四人合住同一间大学宿舍 · 头顶只有这同一盏灯开关', 'Four Roommates · One Room · One Overhead Light Switch'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      // Room floor plan frame
      fr.rect(380, 255, 1160, 425, { r: 16, color: PAL.goldLo, w: 2.2, fill: '#0E0A07', fa: 0.75 });
      // Overhead ceiling lamp in center broadcasting radial amber glow across whole room
      fr.glow(W / 2, 325, 480 + pulse * 20, PAL.goldHi, 0.24 * lightOn);
      fr.circle(W / 2, 315, 28, { fill: PAL.goldHi, color: PAL.gold, w: 2.5, glow: 20, glowColor: PAL.gold });
      fr.text(L('共 用 顶 灯（开）', 'SHARED LIGHT (ON)'), W / 2, 368, { font: 'serifm', size: 22, color: PAL.goldHi });

      // Left zone: 1 Desk studying late
      fr.rect(430, 425, 280, 175, { r: 10, fill: '#1D150C', color: PAL.gold, w: 2 });
      fr.text(L('1 号床 · 书桌', 'Desk #1'), 570, 485, { font: 'serifm', size: 28, color: PAL.goldHi });
      fr.text(L('开灯复习 +1 小时', 'Study +1 hr'), 570, 540, { font: 'serifr', size: 24, color: PAL.gold });

      // Right zone: 3 Sleep bunks losing rest
      for (let i = 0; i < 3; i++) {
        const bx = 830 + i * 230;
        fr.rect(bx, 425, 200, 175, { r: 10, fill: '#1C0B08', color: PAL.red, w: 2 });
        fr.text(L(`${i + 2} 号室友`, `Mate #${i + 2}`), bx + 100, 485, { font: 'serifm', size: isEn ? 24 : 26, color: PAL.ink });
        fr.text(L('睡眠 -1 小时 ✕', 'Sleep -1 hr ✕'), bx + 100, 540, { font: 'serifr', size: isEn ? 21 : 22, color: PAL.red });
      }
      fr.text(L('你多占 1 小时灯光 → 室友实打实少睡 1 小时觉', '1 Extra Study Hour = 1 Hour Less Sleep for Roommates'), W / 2, 725, {
        font: 'serifm', size: isEn ? 28 : 30, color: PAL.red, a: ss(t, b08.a, b08.a + 0.9),
      });
    });
  }

  /* Scene 6 (B09-B13): Pareto Apple & Bread Exchange Model (Win-Win -> Locked Optimal Boundary) */
  function drawB09to13(fr, t, a, b09, b10, b12, b13) {
    const swapK = E.out2(ss(t, b10.a, b12.a));
    const lockK = ss(t, b12.a, b12.b);
    const stealK = ss(t, b13.a, b13.b - 0.3);

    fr.g({ a }, () => {
      K.citation(fr, 'Vilfredo Pareto (1906) · Exchange Boundary', L('苹果与面包互补交换', 'Apples & Bread Trade'), 'PARETO IMPROVEMENT → OPTIMAL', a);
      fr.text(stealK > 0.2
        ? L('多余全部换完、手中无余粮再赔对方 → 多咬一口只能硬抢对方盘子', 'No Spare Left to Trade → One Extra Bite Forces the Other to Lose')
        : swapK > 0.2
          ? L('双方用各自多余的交换 → 两个人同时更开心（帕累托改进）', 'Trading Spares Makes Both Happier (Pareto Improvement)')
          : L('起初：你有多余苹果，我有多余面包', 'Start: You Have Spare Apples · I Have Spare Bread'),
        W / 2, 195, { font: 'serifm', size: isEn ? 26 : 30, color: stealK > 0.2 ? PAL.red : PAL.goldHi });

      // Left plate: Person A (Apple + Bread balance)
      const lx = 540, ry = 465;
      fr.circle(lx, ry, 130, { fill: '#140E09', color: PAL.gold, w: 2.5 });
      fr.text(L(`苹果：${Math.round(lerp(6, 3, swapK) + stealK)} 个`, `Apples: ${Math.round(lerp(6, 3, swapK) + stealK)}`), lx, ry - 24, { font: 'serifm', size: 30, color: PAL.goldHi });
      fr.text(L(`面包：${Math.round(lerp(0, 3, swapK) + stealK)} 块`, `Bread: ${Math.round(lerp(0, 3, swapK) + stealK)}`), lx, ry + 26, { font: 'serifm', size: 30, color: PAL.gold });
      fr.text(L('你的餐盘', 'Your Plate'), lx, 645, { font: 'serifm', size: 28, color: PAL.dim });

      // Right plate: Person B
      const rx = 1380;
      fr.circle(rx, ry, 130, { fill: '#140E09', color: stealK > 0.2 ? PAL.red : PAL.gold, w: 2.5 });
      fr.text(L(`苹果：${Math.round(lerp(0, 3, swapK))} 个`, `Apples: ${Math.round(lerp(0, 3, swapK))}`), rx, ry - 24, { font: 'serifm', size: 30, color: PAL.goldHi });
      fr.text(L(`面包：${Math.round(lerp(6, 3, swapK) - stealK)} 块`, `Bread: ${Math.round(lerp(6, 3, swapK) - stealK)}`), rx, ry + 26, { font: 'serifm', size: 30, color: stealK > 0.2 ? PAL.red : PAL.gold });
      fr.text(L('对方餐盘', 'Other Plate'), rx, 645, { font: 'serifm', size: 28, color: PAL.dim });

      // Center trade arrows / lock status
      fr.line(740, ry, 1180, ry, { w: 2.5, dash: [8, 6], color: stealK > 0.2 ? PAL.red : PAL.goldHi });
      fr.text(stealK > 0.2
        ? L('无余粮可换 → 硬抢对方 -1', 'Zero Spares → Forced Loss -1')
        : lockK > 0.4
          ? L('多余换尽 · 天平锁死', 'All Spares Traded · Locked')
          : L('双赢互换中 ↑', 'Win-Win Trading ↑'),
        W / 2, ry - 45, { font: 'serifm', size: isEn ? 24 : 28, color: stealK > 0.2 ? PAL.red : PAL.goldHi });

      if (lockK > 0.5) {
        K.stampSeal(fr, 1525, 270, L(['帕', '累', '托', '最', '优'].slice(0, 4), ['PE', 'AK']), ss(t, b12.a, b12.b), { hw: 38 });
      }
    });
  }

  /* Scene 7 (B14-B16): Clean Priorities Ranking & Closing */
  function drawB14to16(fr, t, a, b14, b16) {
    const rankK = ss(t, b16.a, b16.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 430, 260 + pulse * 20, PAL.gold, 0.14);
      fr.text(L('成熟，就是承认“既要、又要、还要”撞上了物理天花板', 'Maturity Means Accepting Real Ceilings Exist'), W / 2, 200, { font: 'serifm', size: 34, color: PAL.goldHi });
      K.nakedMetric(fr, 540, 470, L('1. 先做大增量', '1. Capture Gains'), L('把能双赢的帕累托改进全部拿满', 'Take every painless Pareto improvement'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 68, labelSize: 25, color: PAL.gold, accent: PAL.gold, badge: L('先', '1'),
      });
      K.nakedMetric(fr, 1380, 470, L('2. 果断排序取舍', '2. Rank Priorities'), L('无双赢空间时清醒承担代价', 'Once at the ceiling, choose cleanly'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 68, labelSize: 25, color: PAL.goldHi, accent: PAL.goldHi, badge: L('后', '2'), a: 0.4 + 0.6 * rankK,
      });
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '帕累托最优',
      enTitle: 'Pareto Optimality',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '帕累托最优',
      exportEn: 'Pareto_Optimality',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b07 = bt('B07'), b08 = bt('B08');
      const b09 = bt('B09'), b10 = bt('B10'), b12 = bt('B12'), b13 = bt('B13');
      const b14 = bt('B14'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b06.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b06.a - 0.15, b09.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b09.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a7 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to05(fr, t, a4, b04, b05);
      if (a5 > 0.01) drawB06to08(fr, t, a5, b06, b07, b08);
      if (a6 > 0.01) drawB09to13(fr, t, a6, b09, b10, b12, b13);
      if (a7 > 0.01) drawB14to16(fr, t, a7, b14, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'tock', { gain: 0.6 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.8, 'stamp', { gain: 0.7 });
      fr.sfx(b08.a, 'thud', { gain: 0.65 });
      fr.sfx(b12.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b16.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
