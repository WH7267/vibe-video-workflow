/* 《马太效应》(14 大定律系列 04 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '为什么所有好机会，最后都只流向了那{1%}的人？', en: 'Why do big opportunities flow straight to the {top 1%}?' },
    { id: 'B02', a: 4.15, b: 10.60, zh: '两条同款视频，一条有十人点赞就狂推百万；另一条没人点就{!石沉大海}。', en: 'Two identical videos: one gets 10 likes and explodes; the other {!vanishes}.' },
    { id: 'B03', a: 10.85, b: 16.00, zh: '强者愈强、弱者愈弱的冷酷算法，叫{马太效应}。', en: 'Winners keep winning: {The Matthew Effect}.', big: 1 },
    { id: 'B04', a: 16.25, b: 21.40, zh: '1968 年，社会学家罗伯特·莫顿在{科学界}发现了惊人一幕。', en: 'In 1968, Robert Merton uncovered this exact bias in {science}.' },
    { id: 'B05', a: 21.65, b: 27.60, zh: '诺奖得主与普通学者合著论文，读者与经费全自动流向了{名气大的人}。', en: 'Co-authoring with a laureate, credit and grants flow to the {famous name}.' },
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
    { t: 0,           no: '01', zh: L('资源向头部集中', 'Top 1% Takes All') },
    { t: bt('B03').a, no: '02', zh: L('马太效应', 'Matthew Effect') },
    { t: bt('B04').a, no: '03', zh: L('莫顿科学荣誉研究', "Merton's 1968 Study") },
    { t: bt('B09').a, no: '04', zh: L('滚雪球正反馈', 'Snowball Loop') },
    { t: bt('B14').a, no: '05', zh: L('单点爆破法则', 'One Sharp Edge') },
  ];

  /* Scene 1 (B01): 99% flat vs 1% siphoning golden resource pool */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 2.0));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 660, { w: 1.2, color: PAL.faint });
      K.nakedMetric(fr, W / 2 - 330, 445, '99%', L('平均分散 · 被遗忘的多数', 'Spread Thin · Forgotten Majority'), {
        color: PAL.dim, accent: PAL.faint, barPct: 0.12 * k, barColor: PAL.mute, a,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, '1%', L('吸走绝大多数好机会', 'Captures Most Opportunities'), {
        color: PAL.goldHi, accent: PAL.gold, barPct: 0.96 * k, barColor: PAL.goldHi, a,
      });
    });
  }

  /* Scene 2 (B02): Video A (10 early likes -> 1,000,000+) vs Video B (0 likes -> 0) */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const prog = E.out3(seg(lt, 0.4, 3.2));
    const views = Math.round(lerp(10, 1280000, prog * prog));
    fr.g({ a }, () => {
      fr.text(L('两条一模一样的视频 · 正反馈雪球差异', 'Two Identical Videos · Runaway Feedback Gap'), W / 2, 225, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      K.nakedMetric(fr, W / 2 - 330, 445, views.toLocaleString(), L('起手 10 赞 → 平台狂推破百万', '10 Early Likes → 1M+ Viral Push'), {
        color: PAL.goldHi, accent: PAL.gold, badge: L('爆', '+'), barPct: prog, barColor: PAL.goldHi, a,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, '0', L('初始无人点 → 永远石沉大海', '0 Early Likes → Buried Forever'), {
        color: PAL.red, accent: PAL.red, badge: L('沉', '-'), barPct: 0.02, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'MATTHEW EFFECT';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · CUMULATIVE ADVANTAGE',
      zh: L('马太效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('强者愈强 · 全面平庸等于全面出局', 'Winners Keep Winning · Average Loses'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Matthew Effect in Science (1968)', L('罗伯特·莫顿', 'Robert K. Merton'), 'MATTHEW EFFECT', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): Nobel Laureate magnet pulling credit & funding + Exponential Feedback Curve */
  function drawB04to08(fr, t, a, b04, b05, b07, b08) {
    const pull = E.out3(ss(t, b05.a + 0.1, b05.a + 1.8));
    const loopK = ss(t, b07.a, b08.b);
    fr.g({ a }, () => {
      K.citation(fr, 'Robert K. Merton, Science (1968)', L('科学界优势累积', 'Cumulative Advantage'), 'CUMULATIVE ADVANTAGE', a);
      fr.text(loopK > 0.3 ? L('世界从不按直线发奖励：微弱领先立刻引爆正反馈循环', 'No Linear Rewards: A Tiny Edge Triggers Runaway Loops') : L('1968 年莫顿研究 · 科学界荣誉与经费分配', '1968 Merton Study · Credit & Grant Allocation'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      K.giltCoin(fr, W / 2 - 240, 445, lerp(74, 114, pull), { a });
      fr.text(L('诺奖得主', 'Nobel Winner'), W / 2 - 240, 447, { font: 'serifm', size: isEn ? 21 : 28, color: '#2B1D0A' });

      fr.circle(W / 2 + 290, 445, 46, { color: PAL.dim, w: 1.8, fill: '#120D08' });
      fr.text(L('无名学者', 'Unknown'), W / 2 + 290, 446, { font: 'serifr', size: isEn ? 17 : 20, color: PAL.dim });

      for (let i = 0; i < 6; i++) {
        const phase = ((t * 0.45 + i * 0.16) % 1);
        const px = lerp(W / 2 + 215, W / 2 - 110, phase * clamp(pull * 1.4, 0.2, 1));
        const py = 400 + (i % 3) * 45;
        fr.circle(px, py, 5.5, { fill: PAL.goldHi, a: 0.9 * (1 - phase * 0.5) });
      }
      fr.text(L('掌声、引用与新经费全流向头部', 'Applause, Citations & Grants Flow to the Top'), W / 2, 625, { font: 'serifm', size: 28, color: PAL.gold, a: pull });
    });
  }

  /* Scene 5 (B09-B13): Rolling Snowball vs Average 10-Way Split */
  function drawB09to13(fr, t, a, b09, b10, b11, b13) {
    const splitK = ss(t, b10.a, b11.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      fr.text(splitK > 0.35 ? L('把精力平均拆成 10 份，没有一件能跨过引爆门槛', 'Split Effort 10 Ways · None Crosses the Tipping Point') : L('山顶滚下的雪球越滚越大 · 孤立雪花瞬间融化', 'Rolling Snowball Compounds · Lone Snowflakes Melt'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.red });
      if (splitK < 0.35) {
        // Rolling snowball growing down slope
        const roll = clamp((t - b09.a) / 4.2, 0, 1);
        const bx = lerp(460, 1380, roll), by = lerp(330, 560, roll), br = lerp(34, 128, roll);
        fr.line(380, 355, 1520, 665, { w: 2, color: PAL.faint });
        fr.circle(bx, by - br * 0.6, br, { color: PAL.goldHi, fill: '#22180C', w: 3, glow: 18, glowColor: PAL.gold });
        fr.text(L('雪球滚大', 'Snowball'), bx, by - br * 0.6, { font: 'serifm', size: clamp(br * (isEn ? 0.28 : 0.32), 16, 30), color: PAL.goldHi });
      } else {
        // 10 flat weak bars (10% each, none crossing tipping line)
        fr.line(340, 360, 1580, 360, { w: 2.5, dash: [10, 8], color: PAL.goldHi });
        fr.text(L('引爆正反馈门槛线', 'Tipping Point Threshold'), 1430, 330, { font: 'serifm', size: 22, color: PAL.goldHi });
        for (let i = 0; i < 10; i++) {
          const bx = 400 + i * 120;
          const bh = 72 + Math.sin(t * 2 + i) * 10;
          fr.rect(bx - 26, 580 - bh, 52, bh, { r: 6, fill: '#220C08', color: PAL.red, w: 1.8 });
        }
        fr.text(L('10 件事每件仅 10% 投入 → 全部出局', '10 Tasks at 10% Effort Each → All Fail'), W / 2, 650, { font: 'serifm', size: 28, color: PAL.red });
        fr.glow(W / 2, 480, 120 + pulse * 18, PAL.red, 0.10);
      }
    });
  }

  /* Scene 6 (B14-B16): Magnifying Glass Focusing 80% Energy on ONE Edge */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const focusK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      fr.glow(960, 560, 160 + pulse * 24, PAL.goldHi, 0.20 * focusK);
      fr.text(L('普通人唯一的破局法：把所有阳光聚在一个放大镜下', 'The Only Play: Focus Every Beam Through One Lens'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      // Converging sunbeams cleanly above the badge & headline
      for (let i = -3; i <= 3; i++) {
        fr.line(960 + i * 110, 245, 960, 445, { w: i === 0 ? 3.5 : 1.8, color: PAL.goldHi, a: 0.45 + 0.5 * focusK });
      }
      fr.circle(960, 335, 76, { color: PAL.goldHi, w: 3.5, fill: rgba('#F7E7BD', 0.08) });
      K.nakedMetric(fr, 960, 620, L('集中 80% 打爆单点', 'Pour 80% Into One Edge'), L('先有一项杀入前十名，世界的正反馈就会为你滚雪球', 'Break Into the Top Tier Once · Let the System Compound'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 68, labelSize: isEn ? 24 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('聚', '+'), a: 0.4 + 0.6 * focusK,
      });
      if (focusK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['单', '点', '破', '局'], ['PE', 'AK']), (focusK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '马太效应',
      enTitle: 'The Matthew Effect',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '马太效应',
      exportEn: 'Matthew_Effect',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b07 = bt('B07'), b08 = bt('B08');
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
      if (a4 > 0.01) drawB04to08(fr, t, a4, b04, b05, b07, b08);
      if (a5 > 0.01) drawB09to13(fr, t, a5, b09, b10, b11, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.5, 'rise', { gain: 0.7 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.3, 'shimmer', { gain: 0.65 });
      fr.sfx(b11.a, 'thud', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
