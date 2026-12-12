/* 《鸟笼效应》(14 大定律系列 14 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.50, zh: '本来只是买一件打折上衣，为什么最后把裤子、鞋子和包{!全换了一遍}？', en: 'Bought one discounted shirt—why replace {!pants, shoes, and bag}?' },
    { id: 'B02', a: 4.75, b: 10.60, zh: '家里越买越满、工资月月光，消费雪球往往始于一只“{!空鸟笼}”。', en: 'Paychecks vanish starting from one innocent {!empty birdcage}.' },
    { id: 'B03', a: 10.85, b: 16.00, zh: '为了配齐小东西背上一整套负担，心理学叫这{鸟笼效应}。', en: 'Buying a lifestyle to match one item: {The Birdcage Effect}.', big: 1 },
    { id: 'B04', a: 16.25, b: 20.60, zh: '心理学家詹姆斯·卡尔森曾跟朋友打过一个{有趣的赌}。', en: 'Psychologist James Carlson once made a {clever bet}.' },
    { id: 'B05', a: 20.85, b: 26.20, zh: '他挑了一只精致的空鸟笼送给朋友，挂在客厅正中央。', en: 'He gifted an ornate empty cage to hang in the living room.' },
    { id: 'B06', a: 26.45, b: 32.50, zh: '不到一个月，朋友忍不住买了只鸟，又配齐鸟食、鸟架与清洁工具。', en: 'Within a month, his friend bought a bird—plus seed, perches, and gear.' },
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
    { t: 0,           no: '01', zh: L('凑单引爆全套消费', 'One Shirt, Full Overhaul') },
    { t: bt('B03').a, no: '02', zh: L('鸟笼效应', 'The Birdcage Effect') },
    { t: bt('B04').a, no: '03', zh: L('空鸟笼赌约', 'Empty Cage Bet') },
    { t: bt('B08').a, no: '04', zh: L('狄德罗红睡袍', 'Diderot Scarlet Gown') },
    { t: bt('B15').a, no: '05', zh: L('清理空鸟笼', 'Toss Empty Cages') },
  ];

  /* Scene 1 (B01): ¥99 Shirt triggers ¥399 Pants -> ¥699 Shoes -> ¥1299 Bag chain */
  function drawB01(fr, t, a, b01) {
    const k = clamp((t - b01.a) / Math.max(1.5, b01.b - b01.a - 0.3), 0, 1);
    const items = [
      { name: L('打折上衣', 'Sale Shirt'), price: L('¥ 99', '$19'), col: PAL.goldHi },
      { name: L('配新裤子', 'New Pants'), price: L('¥ 399', '$69'), col: PAL.gold },
      { name: L('换新皮鞋', 'New Shoes'), price: L('¥ 699', '$119'), col: PAL.red },
      { name: L('配新背包', 'New Bag'), price: L('¥ 1,299', '$199'), col: PAL.red },
    ];
    const shown = Math.min(4, Math.floor(k * 4.5) + 1);
    fr.g({ a }, () => {
      fr.text(L('连环配套消费链 · 省小钱变花大钱', 'Matching Consumption Chain · Small Bargain, Big Bill'), W / 2, 225, { font: 'serifm', size: 32, color: PAL.dim });
      for (let i = 0; i < shown; i++) {
        const ix = 420 + i * 360;
        K.nakedMetric(fr, ix, 445, items[i].price, items[i].name, {
          size: isEn ? 78 : undefined, color: items[i].col, accent: items[i].col, a: 1,
        });
        if (i < shown - 1) fr.line(ix + 115, 445, ix + 245, 445, { w: 2.2, color: PAL.goldLo });
      }
    });
  }

  /* Scene 2 (B02): Ornate golden empty birdcage swaying gently */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const sway = Math.sin(lt * 2.2) * 0.045;
    fr.g({ a }, () => {
      fr.text(L('客厅正中央的“空鸟笼” · 心里总觉得缺了点什么', 'An Empty Birdcage in the Living Room · An Itch to Fill It'), W / 2, 220, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      fr.g({ at: [W / 2, 440], rot: sway }, () => {
        fr.line(0, -150, 0, -108, { w: 2.2, color: PAL.gold });
        fr.arc(0, -45, 82, Math.PI, 0, { w: 2.8, color: PAL.goldHi });
        fr.rect(-82, -45, 164, 138, { color: PAL.gold, w: 2.5, fill: '#120C07' });
        for (let b = -48; b <= 48; b += 24) {
          fr.line(b, -45, b, 93, { w: 1.2, color: PAL.goldLo });
        }
        fr.text(L('空', 'EMPTY'), 0, 24, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 28 : 44, color: PAL.red });
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'BIRDCAGE EFFECT';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · DIDEROT EFFECT',
      zh: L('鸟笼效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('警惕看似“免费”的礼物 · 它常是长账单的入场券', 'FREE GIFTS OFTEN TRIGGER LONG BILLS'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Diderot (1769) · McCracken (1988)', L('狄德罗效应与鸟笼效应', 'Diderot & Birdcage Effect'), 'BIRDCAGE EFFECT', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Carlson Bet — Empty cage attracting bird -> seed -> perch -> cleaner */
  function drawB04to07(fr, t, a, b04, b06, b07) {
    const kFill = ss(t, b06.a, b07.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    const extras = isEn ? ['Buy a Bird', 'Birdseed', 'Perches', 'Cleaning Gear'] : ['买一只鸟', '买鸟食', '买站架', '清洁工具'];
    fr.g({ a }, () => {
      K.citation(fr, 'James Carlson · Living Room Cage Bet', L('空鸟笼心理刺痒', 'Empty Cage Pull'), 'EMPTY CAGE PULL', a);
      fr.text(kFill > 0.35
        ? L('每位客人都问“你的鸟呢？” · 不到一个月自动配齐整套', 'Guests Ask “Where’s the Bird?” · Bought the Whole Setup in a Month')
        : L('卡尔森赌约 · 客厅正中央挂一只精致空鸟笼', 'Carlson’s Bet · Hang One Ornate Empty Cage in the Living Room'),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      fr.rect(W / 2 - 86, 330, 172, 180, { r: 10, color: PAL.gold, w: 2.5, fill: '#171008' });
      fr.text(L('空鸟笼', 'EMPTY CAGE'), W / 2, 420, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 22 : 30, color: PAL.goldHi });
      fr.glow(W / 2, 420, 110 + pulse * 18, PAL.gold, 0.12);
      extras.forEach((ex, i) => {
        const rx = W / 2 + (i < 2 ? -350 : 350);
        const ry = 365 + (i % 2) * 130;
        fr.line(W / 2 + (i < 2 ? -86 : 86), 420, rx + (i < 2 ? 95 : -95), ry, { w: 1.8, color: PAL.red, a: 0.55 + 0.45 * kFill });
        fr.text(ex, rx, ry, { font: 'serifm', size: 28, color: PAL.red, a: 0.55 + 0.45 * kFill });
      });
    });
  }

  /* Scene 5 (B08-B13): 1769 Diderot Scarlet Gown Cascade + Razor-and-Blades Hook Trap */
  function drawB08to13(fr, t, a, b08, b09, b11, b12) {
    const hookK = ss(t, b11.a, b12.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      K.citation(fr, 'Denis Diderot (1769) · Regrets on Parting', L('狄德罗红睡袍', "Diderot's Scarlet Gown"), 'DIDEROT CASCADE', a);
      fr.text(hookK > 0.35
        ? L('现代商家钩子：低价卖打印机，天价墨盒把钱成倍赚走', 'Modern Hook: Cheap Printer Upfront, Sky-High Ink Refills Forever')
        : L('1769 狄德罗获赠一件猩红睡袍 → 嫌旧家具配不上 → 换光全屋积蓄', '1769: Gifted a Scarlet Gown → Replaced Rug, Desk & Art → Broke'),
        W / 2, 195, { font: 'serifm', size: isEn ? 27 : 28, color: PAL.red });

      const chain = isEn
        ? ['Scarlet Gown (Gift)', 'New Persian Rug', 'New Solid Oak Desk', 'Chairs & Art → Broke']
        : ['华丽红睡袍（赠）', '换新波斯地毯', '换新实木书桌', '换齐挂画椅子 → 破产'];
      for (let i = 0; i < 4; i++) {
        const bx = 390 + i * 380;
        const c = i === 0 ? PAL.goldHi : PAL.red;
        fr.rect(bx - 130, 395, 260, 100, { r: 10, fill: i === 0 ? '#1B1308' : '#220B07', color: c, w: 2.2 });
        fr.text(chain[i], bx, 445, { font: 'serifm', size: isEn ? 21 : 22, color: c });
        if (i < 3) fr.line(bx + 130, 445, bx + 250, 445, { w: 2.5, color: PAL.goldLo });
      }
      fr.glow(960, 445, 160 + pulse * 20, PAL.red, 0.12 * hookK);
      fr.text(L('你不是需要那只鸟 · 你只是受不了“不配套”的别扭感', 'You Don’t Want the Bird · You Just Hate an Unmatched Empty Cage'), W / 2, 625, { font: 'serifm', size: isEn ? 27 : 28, color: PAL.goldHi });
    });
  }

  /* Scene 6 (B14-B16): Price Total Matching Cost & Toss Empty Cages */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const clearK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * clearK);
      fr.text(L('真正的奢侈不是配套齐全 · 而是不被物品反过来奴役', 'True Luxury Is Never Serving Your Stuff'), W / 2, 195, { font: 'serifm', size: 32, color: PAL.goldHi });

      K.nakedMetric(fr, 560, 475, L('先算隐形成本', 'Price Hidden Costs'), L('买前先算清配套时间、金钱与维护精力', 'Count Matching Time, Money & Upkeep First'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 52 : 70, labelSize: isEn ? 23 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('算', '$'), a,
      });
      K.nakedMetric(fr, 1360, 475, L('扔掉空鸟笼', 'Toss Empty Cages'), L('拒绝不合时宜的赠品 · 拿回钱包与时间主权', 'Decline Unneeded Gifts · Reclaim Your Wallet'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 52 : 70, labelSize: isEn ? 23 : 26, color: PAL.gold, accent: PAL.red, badge: L('断', '✕'), a: 0.4 + 0.6 * clearK,
      });
      if (clearK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['清', '理', '空', '笼'], ['FR', 'EE']), (clearK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '鸟笼效应',
      enTitle: 'The Birdcage Effect',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '鸟笼效应',
      exportEn: 'Birdcage_Effect',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b06 = bt('B06'), b07 = bt('B07');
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
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b06, b07);
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b09, b11, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'tock', { gain: 0.6 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.2, 'rise', { gain: 0.65 });
      fr.sfx(b11.a, 'thud', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
