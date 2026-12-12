/* 《破窗效应》(14 大定律系列 09 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '为什么只要破例熬了一次夜，接下来一整周都会{!跟着失控}？', en: 'Stay up late just once—why does your {!entire week spiral}?' },
    { id: 'B02', a: 4.35, b: 10.60, zh: '房间只要有一个角落堆乱，不出三天整个屋子就会变成{!垃圾场}。', en: 'Leave one corner messy, and in three days the whole room turns to {!chaos}.' },
    { id: 'B03', a: 10.85, b: 15.80, zh: '放任小漏洞引爆全面崩溃，心理学叫这{破窗效应}。', en: 'Letting one crack trigger collapse: {The Broken Windows Theory}.', big: 1 },
    { id: 'B04', a: 16.05, b: 21.40, zh: '1969 年，心理学家津巴多做过震撼人心的{无主汽车实验}。', en: 'In 1969, Philip Zimbardo ran his famous {abandoned-car experiment}.' },
    { id: 'B05', a: 21.65, b: 27.60, zh: '治安良好的街边停一辆完好轿车，整整七天居然{连道划痕都没有}。', en: 'Parked on a safe street, an intact car went a full week with {zero scratches}.' },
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
    { t: 0,           no: '01', zh: L('一夜破例全周失控', 'One Slip, Week Spirals') },
    { t: bt('B03').a, no: '02', zh: L('破窗效应', 'Broken Windows') },
    { t: bt('B04').a, no: '03', zh: L('津巴多砸窗离开', 'Zimbardo Car Test') },
    { t: bt('B08').a, no: '04', zh: L('无人管信号扩散', 'Permission Signal') },
    { t: bt('B15').a, no: '05', zh: L('五分钟微修复', '5-Min Repair Rule') },
  ];

  /* Scene 1 (B01): 7-day grid — Day 1 cracks red, Days 2..7 cascade red */
  function drawB01(fr, t, a, b01) {
    const k = clamp((t - b01.a) / Math.max(1.5, b01.b - b01.a - 0.3), 0, 1);
    const broken = Math.min(7, Math.floor(k * 7.5) + 1);
    fr.g({ a }, () => {
      fr.text(L('7 天自律防线 · 一次“算了”引发的连锁崩溃', '7-Day Discipline Chain · One Late Night Triggers Collapse'), W / 2, 225, { font: 'serifm', size: 32, color: PAL.dim });
      for (let i = 0; i < 7; i++) {
        const dx = W / 2 - 420 + i * 140;
        const isRed = i < broken;
        const col = isRed ? PAL.red : PAL.gold;
        fr.rect(dx - 48, 340, 96, 175, { r: 12, color: col, w: 2.2, fill: isRed ? '#240B07' : '#171008' });
        fr.text(isEn ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] : `周${['一', '二', '三', '四', '五', '六', '日'][i]}`, dx, 398, { font: 'serifm', size: 24, color: col });
        fr.text(isRed ? L('失控', 'SLIP') : L('守住', 'HELD'), dx, 460, { font: 'serifm', size: 22, color: col });
      }
    });
  }

  /* Scene 2 (B02): Small crack webbing outward across a glass pane */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const web = E.out2(seg(lt, 0.3, 3.0));
    fr.g({ a }, () => {
      fr.text(L('第一道裂缝没人修 · 整面玻璃迅速崩碎', 'Leave One Corner Unfixed · The Whole Pane Shatters'), W / 2, 220, { font: 'serifm', size: 32, color: PAL.dim });
      fr.rect(W / 2 - 220, 295, 440, 310, { r: 8, color: mix(PAL.gold, PAL.red, web), w: 2.5, fill: '#120C08' });
      K.luminaBranch(fr, [[W / 2 - 210, 315], [W / 2 - 90, 405], [W / 2 + 40, 455], [W / 2 + 210, 585]], web, { color: PAL.red, w: 3 });
      K.luminaBranch(fr, [[W / 2 - 90, 405], [W / 2 - 150, 565]], web, { color: PAL.red, w: 2 });
      K.luminaBranch(fr, [[W / 2 + 40, 455], [W / 2 + 170, 325]], web, { color: PAL.red, w: 2 });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'BROKEN WINDOWS';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · ENVIRONMENTAL CUES',
      zh: L('破窗效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('混乱会传染 · 秩序同样会传染', 'CHAOS IS CONTAGIOUS · SO IS ORDER'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Zimbardo (1969) · Wilson & Kelling (1982)', L('津巴多与破窗理论', 'Zimbardo, Wilson & Kelling'), 'BROKEN WINDOWS', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Zimbardo smashes 1 corner window & leaves -> Battery gone -> Stripped bare */
  function drawB04to07(fr, t, a, b04, b06, b07) {
    const smash = ss(t, b06.a, b06.a + 0.9);
    const strip = ss(t, b07.a, b07.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      K.citation(fr, 'Philip Zimbardo (1969) · Palo Alto Car', L('无主汽车实验', 'Abandoned-Car Experiment'), 'ABANDONED CAR SIGNAL', a);
      fr.text(strip > 0.35
        ? L('未修补 → 路人当成无主废车，电瓶与零件被拆空', 'Unfixed Crack → Read as Abandoned: Battery & Parts Stripped Bare')
        : L('1969 津巴多实验：砸碎一角后转身离开，故意留着不修', '1969 Zimbardo Test: Smashed One Corner Window & Walked Away'),
        W / 2, 195, { font: 'serifm', size: isEn ? 27 : 30, color: smash > 0.3 ? PAL.red : PAL.goldHi });

      // Car silhouette + corner glass fracture
      fr.poly([[520, 450], [570, 375], [730, 365], [840, 310], [1120, 310], [1235, 370], [1390, 385], [1410, 450]], {
        close: true, color: mix(PAL.goldHi, PAL.red, smash), w: 2.8, fill: '#140E09',
      });
      // Window crack
      if (smash > 0.1) {
        K.luminaBranch(fr, [[840, 315], [890, 345], [860, 375]], smash, { color: PAL.red, w: 3 });
      }
      fr.circle(720, 455, 44, { color: strip > 0.6 ? PAL.faint : PAL.gold, w: strip > 0.6 ? 1.5 : 3, dash: strip > 0.6 ? [6, 6] : null, fill: '#0A0705' });
      fr.circle(1220, 455, 44, { color: strip > 0.6 ? PAL.faint : PAL.gold, w: strip > 0.6 ? 1.5 : 3, dash: strip > 0.6 ? [6, 6] : null, fill: '#0A0705' });

      fr.glow(960, 410, 140 + pulse * 20, PAL.red, 0.12 * smash);
      K.nakedMetric(fr, W / 2, 635,
        strip > 0.35 ? L('拆成空壳', 'STRIPPED BARE') : (smash > 0.3 ? L('一角碎裂 · 未修', 'ONE CRACK UNFIXED') : L('7 天 · 0 划痕', '7 DAYS · 0 SCRATCHES')),
        strip > 0.35 ? L('第一名路人拆走电瓶 → 众人蜂拥拆光整车', 'Battery Stolen First → Crowd Stripped the Entire Car') : L('只要没人修，秩序信号就崩塌', 'One Unfixed Window Breaks the Order Signal'), {
          font: isEn ? 'latinm' : undefined, size: isEn ? 58 : 72, labelSize: isEn ? 24 : 26, color: smash > 0.3 ? PAL.red : PAL.goldHi, accent: PAL.red,
        });
    });
  }

  /* Scene 5 (B08-B13): Permission Signal Broadcast ("Nobody cares -> Anything goes") */
  function drawB08to13(fr, t, a, b08, b09, b10, b12) {
    const wave = ss(t, b10.a, b12.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    fr.g({ a }, () => {
      K.citation(fr, 'Wilson & Kelling (1982) · Atlantic Monthly', L('威尔逊与凯林', 'Wilson & Kelling'), 'BROKEN WINDOWS SIGNAL', a);
      fr.text(L('一扇不修的破窗，正在无声广播：“这里没人管，怎么搞都行”', 'One Unfixed Window Broadcasts: “Nobody Cares — Anything Goes”'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.red });

      const items = isEn
        ? ['First Uncleaned Graffiti on Wall', 'First Clutter Pile Left on Desk', 'Tolerating 5-Min Meeting Tardiness', '“Skip Making the Bed Just Once”']
        : ['墙上第一块未擦涂鸦', '书桌第一堆未归位杂物', '开会容忍迟到的 5 分钟', '睡前“算了不叠被子”'];
      for (let i = 0; i < 4; i++) {
        const bx = i < 2 ? 560 : 1360;
        const by = 365 + (i % 2) * 145;
        fr.rect(bx - 240, by - 44, 480, 88, { r: 10, fill: '#1B0B08', color: PAL.red, w: 2 });
        fr.text(items[i], bx, by, { font: 'serifm', size: isEn ? 23 : 26, color: PAL.ink });
      }
      fr.glow(W / 2, 650, 110 + pulse * 18, PAL.red, 0.14 * wave);
      fr.text(L('全面崩溃，全始于一句“就这一次，算了”', 'Every Total Collapse Starts With “Whatever, Just This Once”'), W / 2, 655, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
    });
  }

  /* Scene 6 (B14-B16): 5-Minute Micro-Repair & Contagious Order */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const fixK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * fixK);
      fr.text(L('混乱会传染，秩序同样会传染 · 守住第一扇完好玻璃', 'Chaos Is Contagious, and So Is Order · Guard the First Pane'), W / 2, 195, { font: 'serifm', size: isEn ? 29 : 32, color: PAL.goldHi });

      K.nakedMetric(fr, 560, 480, L('5 分钟微修复', '5-Min Repair Rule'), L('水渍顺手擦 · 杂物立刻归位不过夜', 'Wipe Spills Immediately · Never Sleep on a Crack'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 56 : 74, labelSize: isEn ? 23 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('修', '+'), a,
      });
      K.nakedMetric(fr, 1360, 480, L('秩序正循环', 'Order Loops Back'), L('收拾好一张书桌 = 向大脑宣告掌控感', 'Tidying One Desk Signals You Are in Command'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 56 : 74, labelSize: isEn ? 23 : 26, color: PAL.gold, accent: PAL.goldLo, badge: L('稳', '✓'), a: 0.4 + 0.6 * fixK,
      });
      if (fixK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['守', '住', '秩', '序'], ['SA', 'FE']), (fixK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '破窗效应',
      enTitle: 'The Broken Windows Theory',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '破窗效应',
      exportEn: 'Broken_Windows_Theory',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b06 = bt('B06'), b07 = bt('B07');
      const b08 = bt('B08'), b09 = bt('B09'), b10 = bt('B10'), b12 = bt('B12');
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
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b06, b07);
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b09, b10, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.7 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.1, 'thud', { gain: 0.75 });
      fr.sfx(b10.a, 'tock', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
