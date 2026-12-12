/* 《蝴蝶效应》(14 大定律系列 05 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, mix, rgba } = VK;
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '早上多按五分钟贪睡闹钟，真的能{改写整个人生}吗？', en: 'Can hitting snooze five extra minutes really {rewrite your destiny}?' },
    { id: 'B02', a: 4.15, b: 9.80, zh: '你以为微不足道的日常小偷懒，正在时间复利下暗中掀起{!一场风暴}。', en: 'Tiny casual habits quietly grow into {!massive storms} over time.' },
    { id: 'B03', a: 10.05, b: 15.20, zh: '微小偏差经过时间无限放大，科学叫这{蝴蝶效应}。', en: 'Tiny shifts amplified into storms: {The Butterfly Effect}.', big: 1 },
    { id: 'B04', a: 15.45, b: 21.00, zh: '1961 年冬天，麻省理工气象学家爱德华·洛伦兹正在跑{天气预报}。', en: 'In winter 1961, MIT’s Edward Lorenz ran a {weather simulation}.' },
    { id: 'B05', a: 21.25, b: 27.60, zh: '为了省时间，他把数据 `0.506127` 偷懒简写成 `{!0.506}`。', en: 'To save time, he rounded `0.506127` down to simply `{!0.506}`.' },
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
    { t: 0,           no: '01', zh: L('多按 5 分钟闹钟', '5-Min Snooze') },
    { t: bt('B03').a, no: '02', zh: L('蝴蝶效应', 'Butterfly Effect') },
    { t: bt('B04').a, no: '03', zh: L('洛伦兹 0.506127', 'Lorenz 0.506127') },
    { t: bt('B09').a, no: '04', zh: L('一毫米铁轨分岔', '1mm Rail Switch') },
    { t: bt('B14').a, no: '05', zh: L('每天 1% 微调', '1% Daily Shift') },
  ];

  /* Scene 1 (B01): +05:00 button tap splitting a golden life line */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.3, b01.a + 2.2));
    fr.g({ a }, () => {
      K.giltCoin(fr, W / 2 - 280, 420, 74, { a });
      fr.text('+05:00', W / 2 - 280, 422, { font: 'mono', size: 32, color: '#2B1D0A' });
      fr.text(L('多按一次贪睡', 'Hit Snooze Once'), W / 2 - 280, 535, { font: 'serifm', size: 26, color: PAL.dim });

      K.luminaBranch(fr, [[W / 2 - 190, 420], [W / 2 + 40, 420], [W / 2 + 420, 310]], k, { color: PAL.goldHi, w: 2.5 });
      K.luminaBranch(fr, [[W / 2 + 40, 420], [W / 2 + 420, 530]], k, { color: PAL.red, w: 2.5 });
      if (k > 0.6) {
        const ka = (k - 0.6) / 0.4;
        fr.text(L('贵人偶遇轨迹', 'Key Breakthrough'), W / 2 + 440, 310, { font: 'serifm', size: 24, color: PAL.goldHi, align: 'l', a: ka });
        fr.text(L('错过关键机遇', 'Missed Window'), W / 2 + 440, 530, { font: 'serifm', size: 24, color: PAL.red, align: 'l', a: ka });
      }
    });
  }

  /* Scene 2 (B02): Cascading domino blocks amplifying 1x -> 10x */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const prog = clamp(lt / 3.2, 0, 1);
    fr.g({ a }, () => {
      fr.text(L('微小选择的时间复利放大阵', 'Small Habits Compounding Over Time'), W / 2, 225, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      for (let i = 0; i < 6; i++) {
        const bx = 460 + i * 195;
        const bh = 42 + i * 38;
        const fall = clamp((prog - i * 0.14) / 0.16, 0, 1);
        const rot = fall * 0.48;
        fr.g({ at: [bx, 580], rot }, () => {
          fr.line(0, 0, 0, -bh, { w: 18 + i * 3, color: i === 5 ? PAL.red : PAL.gold, glow: i === 5 ? 16 : 0, glowColor: PAL.red });
        });
      }
      fr.text(L('第一块极小 · 最后一座掀起风暴', 'Tiny First Domino · Massive Final Storm'), W / 2, 650, { font: 'serifm', size: 28, color: PAL.goldHi, a: ss(lt, 1.4, 2.5) });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'BUTTERFLY EFFECT';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · CHAOS THEORY',
      zh: L('蝴蝶效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('决定五年后位置的 · 是每天 1% 的微小偏航', 'A 1% Daily Drift Decides Your Future'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Deterministic Nonperiodic Flow (1963)', L('爱德华·洛伦兹', 'Edward N. Lorenz'), 'BUTTERFLY EFFECT', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): 0.506127 vs 0.506 diverging trajectories + Weather Chaos */
  function drawB04to08(fr, t, a, b04, b05, b08) {
    const kRound = ss(t, b05.a + 0.4, b05.a + 1.5);
    const kDiv = E.out2(ss(t, b05.a + 1.4, b08.b));
    const wave = Math.sin(t * 2.4) * 14;
    fr.g({ a }, () => {
      K.citation(fr, 'MIT Weather Simulation (1961)', L('洛伦兹气候模型', 'Lorenz Weather Model'), 'SENSITIVE DEPENDENCE', a);
      fr.text(L('1961 年洛伦兹天气模拟 · 省掉小数点后三位引发全球级巨变', '1961 MIT Simulation · Rounding 3 Digits Changed Everything'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      fr.text(L('原数据：0.506127', 'Input: 0.506127'), W / 2 - 280, 285, { font: 'mono', size: 32, color: PAL.goldHi });
      fr.text(L('简写为：0.506', 'Rounded: 0.506'), W / 2 + 280, 285, { font: 'mono', size: 32, color: PAL.red, a: kRound });

      K.luminaBranch(fr, [[360, 490], [720, 490], [1080, 395 + wave * 0.4], [1560, 320 + wave]], 0.35 + 0.65 * kDiv, { color: PAL.goldHi, w: 3.5 });
      K.luminaBranch(fr, [[360, 490], [720, 490], [1080, 565 - wave * 0.4], [1560, 645 - wave]], 0.35 + 0.65 * kDiv, { color: PAL.red, w: 3.5 });
      fr.text(L('十天后天气彻底面目全非', 'Forecast Skies Unrecognizable Days Later'), W / 2, 690, { font: 'serifm', size: 28, color: PAL.red, a: kDiv });
    });
  }

  /* Scene 5 (B09-B13): 1mm Railway Switch Leading Two Trains to Opposite Cities */
  function drawB09to13(fr, t, a, b09, b10, b11, b13) {
    const forkK = E.out3(ss(t, b10.a, b11.b));
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      fr.text(L('起点只偏一毫米的铁道岔口 · 终点通往截然相反的两座城', 'A 1mm Rail Switch · Leading Two Trains to Opposite Cities'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      // Rail track fork
      fr.line(300, 470, 740, 470, { w: 4, color: PAL.dim });
      fr.line(740, 470, 1520, 360, { w: 4, color: PAL.goldHi });
      fr.line(740, 470, 1520, 580, { w: 4, color: PAL.red });
      // Switch indicator glow at x=740
      fr.circle(740, 470, 14 + pulse * 4, { fill: PAL.goldHi });
      fr.text(L('起点仅差 1mm', '1mm Shift'), 660, 520, { font: 'serifm', size: 24, color: PAL.dim });

      K.nakedMetric(fr, 1340, 285, L('+10 页 / 勇敢一步', '+10 Pages / Bold Step'), L('一年后推开全新世界的大门', 'Unlocks New Worlds in a Year'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 38 : 42, labelSize: isEn ? 22 : 24, color: PAL.goldHi, accent: PAL.gold, a: 0.4 + 0.6 * forkK,
      });
      K.nakedMetric(fr, 1340, 675, L('少睡半小时 / 算了吧', '-30m Sleep / "Whatever"'), L('半年后精力崩盘 · 连本带利索赔', 'Burnout Returns With Interest'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 38 : 42, labelSize: isEn ? 22 : 24, color: PAL.red, accent: PAL.red, a: 0.4 + 0.6 * forkK,
      });
    });
  }

  /* Scene 6 (B14-B16): +1% Daily Compound Trajectory */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const grow = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * grow);
      fr.text(L('别等惊天动地的大机会 · 敬畏每天 1% 的源头微调', 'Respect Tiny Daily Choices · Shift 1% Upward Today'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      K.nakedMetric(fr, 560, 475, '1.01³⁶⁵ = 37.8×', L('每天正向微调 1% 的时间复利奇迹', '+1% Better Daily · Compound Miracle'), {
        font: 'mono', size: isEn ? 58 : 68, labelSize: isEn ? 24 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('升', '+'), a,
      });
      K.nakedMetric(fr, 1360, 475, '0.99³⁶⁵ = 0.03×', L('每天随口“算了吧”的悄然归零', '-1% Slip Daily · Quiet Collapse'), {
        font: 'mono', size: isEn ? 58 : 68, labelSize: isEn ? 24 : 26, color: PAL.red, accent: PAL.red, badge: L('坠', '-'), a: 0.4 + 0.6 * grow,
      });
      if (grow > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['正', '向', '微', '调'], ['GR', 'OW']), (grow - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '蝴蝶效应',
      enTitle: 'The Butterfly Effect',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '蝴蝶效应',
      exportEn: 'Butterfly_Effect',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b08 = bt('B08');
      const b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b13 = bt('B13');
      const b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b09.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b09.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to08(fr, t, a4, b04, b05, b08);
      if (a5 > 0.01) drawB09to13(fr, t, a5, b09, b10, b11, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.4, 'rise', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.4, 'tock', { gain: 0.65 });
      fr.sfx(b10.a, 'thud', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
