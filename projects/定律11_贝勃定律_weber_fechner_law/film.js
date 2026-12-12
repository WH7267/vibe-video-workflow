/* 《贝勃定律》(14 大定律系列 11 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '为什么一开始掏心掏肺给到{一百分}，最后反而{!最不被珍惜}？', en: 'Give {100%} from day one—why get {!taken for granted}?' },
    { id: 'B02', a: 4.35, b: 10.60, zh: '天天秒回有求必应，有天太累只给{八十分}，对方就觉得你{!变心了}。', en: 'Drop to {80%} just once, and they feel {!betrayed}.' },
    { id: 'B03', a: 10.85, b: 16.00, zh: '感受很容易被高起点麻痹，心理学叫这{贝勃定律}。', en: 'High baselines numb feeling: {Weber-Fechner Law}.', big: 1 },
    { id: 'B04', a: 16.25, b: 20.60, zh: '先看一个消费里的怪现象：晚上点一份{二十块}的外卖，', en: 'Watch this spending oddity: ordering a {twenty-yuan} meal,' },
    { id: 'B05', a: 20.85, b: 26.20, zh: '如果配送费涨两块钱，你气得直接{!关掉软件}。', en: 'a two-yuan delivery hike makes you {!close the app}.' },
    { id: 'B06', a: 26.45, b: 32.00, zh: '可买几百万的房子多花两千手续费，你却{连眼都不眨}。', en: 'Yet buying a million-yuan home, a two-thousand fee {barely registers}.' },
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
    { t: 0,           no: '01', zh: L('满分起步的代价', 'Cost of Starting at 100') },
    { t: bt('B03').a, no: '02', zh: L('贝勃定律', 'Weber-Fechner Law') },
    { t: bt('B04').a, no: '03', zh: L('2 元 vs 2000 元', '¥2 vs ¥2,000') },
    { t: bt('B08').a, no: '04', zh: L('5000 手机与买菜 5 块', '¥5,000 Phone vs ¥5 Veggies') },
    { t: bt('B15').a, no: '05', zh: L('留三分余地升温', 'Keep 30% Room to Grow') },
  ];

  /* Scene 1 (B01): 100 -> 80 feels like downgrade vs 60 -> 90 feels like delight */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.3, b01.a + 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 660, { w: 1.2, color: PAL.faint });
      K.nakedMetric(fr, W / 2 - 330, 445, '100 → 80', L('起点拉满 · 稍微回落即被怨', 'Start Maxed · Any Dip Sparks Blame'), {
        color: PAL.red, accent: PAL.red, badge: L('降', '↓'), barPct: lerp(1.0, 0.8, k), barColor: PAL.red, a,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, '60 → 90', L('留有余地 · 每次惊喜都加分', 'Keep Margin · Every Rise Delights'), {
        color: PAL.goldHi, accent: PAL.gold, badge: L('升', '↑'), barPct: lerp(0.6, 0.9, k), barColor: PAL.goldHi, a,
      });
    });
  }

  /* Scene 2 (B02): Threshold line raised to 100 -> 80 falls below line */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = ss(lt, 0.4, 2.0);
    fr.g({ a }, () => {
      fr.text(L('把你的倾尽所有当成了“默认起步价”', 'Your All-Out 100% Becomes Their Expected Baseline'), W / 2, 225, { font: 'serifm', size: 32, color: PAL.dim });
      fr.line(440, 355, 1480, 355, { w: 2, color: PAL.gold, dash: [8, 6] });
      fr.text(L('被拉高的习惯基准线 = 100 分', 'Inflated Baseline = 100%'), 1480, 325, { font: 'serifr', size: 22, color: PAL.gold, align: 'r' });
      const curY = lerp(355, 495, k);
      fr.circle(W / 2, curY, 32, { color: PAL.red, w: 3, fill: '#240B07' });
      fr.text('80', W / 2, curY + 2, { font: 'mono', size: 24, color: PAL.red });
      fr.text(L('低于基准线 = 被判定为敷衍', 'Below Baseline = Judged as Neglect'), W / 2, 605, { font: 'serifm', size: 28, color: PAL.red, a: k });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'WEBER-FECHNER LAW';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · WEBER-FECHNER LAW',
      zh: L('贝勃定律', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('最忌讳一上来给满 · 留三分余地才能细水长流', 'NEVER PEAK ON DAY ONE · LEAVE 30% ROOM'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Elemente der Psychophysik (1860)', L('韦伯-费希纳定律', 'Weber-Fechner Law'), 'DIMINISHING SENSITIVITY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): ¥2 delivery fee hike (+10%) vs ¥2,000 house fee (+0.1%) */
  function drawB04to07(fr, t, a, b04, b05, b06) {
    const k2 = ss(t, b05.a, b05.a + 1.0);
    const k3 = ss(t, b06.a, b06.a + 1.2);
    fr.g({ a }, () => {
      fr.text(L('相对比例麻痹效应 · 同样的钱，痛感天差地别', 'Relative Contrast Effect · Same Cash, Vastly Different Pain'), W / 2, 215, { font: 'serifm', size: isEn ? 29 : 32, color: PAL.goldHi });
      fr.line(W / 2, 260, W / 2, 660, { w: 1.2, color: PAL.faint });
      K.nakedMetric(fr, W / 2 - 330, 445, '+ ¥ 2', L('¥20 外卖涨 10% · 气得退单', '+10% on ¥20 Meal · Close the App'), {
        color: PAL.red, accent: PAL.red, badge: L('痛', '!'), a: 0.35 + 0.65 * k2,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, '+ ¥ 2,000', L('¥200 万买房仅 0.1% · 毫无感觉', '0.1% on Million-Yuan Home · Barely Blink'), {
        color: PAL.goldHi, accent: PAL.gold, badge: L('麻', '~'), a: 0.25 + 0.75 * k3,
      });
    });
  }

  /* Scene 5 (B08-B13): 10kg+1kg Weight + Phone Case ¥50 vs Veggie Stall ¥5 */
  function drawB08to13(fr, t, a, b08, b09, b11, b12) {
    const shopK = ss(t, b11.a, b11.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      K.citation(fr, 'ΔI / I = Constant (Weber, 1834)', L('相对增量心理锚', 'Relative Ratio Anchor'), 'ANCHOR SHIFTING', a);
      fr.text(L('强刺激会把价格心理底线瞬间拉高 · 往后小钱全无感', 'Big Shocks Push Your Baseline Skyward · Small Shifts Feel Invisible'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      fr.line(W / 2, 240, W / 2, 660, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 560, 480, L('¥5,000 买手机', '¥5,000 Phone'), L('顺手花 ¥50 买壳连眼都不眨', '¥50 Screen Guard Feels Effortless'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 60 : 70, labelSize: isEn ? 24 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('麻', '~'), a,
      });
      K.nakedMetric(fr, 1360, 480, L('去菜场买菜', 'Veggie Stall'), L('摊主多算 ¥5 都要讲半天价', 'Bargain Fiercely Over Just ¥5 Extra'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 60 : 70, labelSize: isEn ? 24 : 28, color: PAL.red, accent: PAL.red, badge: L('抠', '!'), a: 0.4 + 0.6 * shopK,
      });
      fr.glow(1360, 480, 120 + pulse * 18, PAL.red, 0.12 * shopK);
    });
  }

  /* Scene 6 (B14-B16): Gradual Generosity — Keep 30% in Reserve & Trend Upward */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const riseK = E.out3(ss(t, b15.a, b16.b));
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * riseK);
      fr.text(L('长久相处之道：永远保留三分余地，让付出呈阶梯式上升', 'Lasting Warmth: Hold 30% Back So Effort Trends Steadily Up'), W / 2, 195, { font: 'serifm', size: isEn ? 29 : 32, color: PAL.goldHi });

      // Ascending warm step curve vs flat 100 ceiling
      const pts = [[360, 560], [640, 500], [920, 435], [1220, 365], [1500, 295]];
      K.luminaBranch(fr, pts, 0.35 + 0.65 * riseK, { color: PAL.goldHi, w: 4 });
      K.nakedMetric(fr, 1180, 545, L('保留 30% 余地', 'Hold 30% Back'), L('保护不被透支的自己 · 给关系留出升温空间', 'Protect Your Energy · Leave Room for Delight'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 68, labelSize: isEn ? 23 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('暖', '+'), a: 0.4 + 0.6 * riseK,
      });
      if (riseK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['留', '有', '余', '地'], ['PA', 'CE']), (riseK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '贝勃定律',
      enTitle: 'Weber-Fechner Law',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '贝勃定律',
      exportEn: 'Weber_Fechner_Law',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b08 = bt('B08'), b09 = bt('B09'), b11 = bt('B11'), b12 = bt('B12');
      const b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b08.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b05, b06);
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b09, b11, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.4, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.2, 'rise', { gain: 0.65 });
      fr.sfx(b11.a, 'tock', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
