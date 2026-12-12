/* 《羊群效应》(14 大定律系列 07 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '两条完全一样的面馆并排开着，大家偏爱挤进{排队那一家}？', en: 'Two identical shops side by side—why crowd the one {with a line}?' },
    { id: 'B02', a: 4.35, b: 10.20, zh: '根本不知道好不好吃，只要前面站了五个人，路人就跟着{!往里挤}。', en: 'Without checking the menu, five people waiting pull everyone {!inside}.' },
    { id: 'B03', a: 10.45, b: 15.80, zh: '大脑自动关掉思考、只管抄别人作业，叫{羊群效应}。', en: 'Shutting off thought to copy the crowd: {Herd Mentality}.', big: 1 },
    { id: 'B04', a: 16.05, b: 22.00, zh: '抢购网红店、盲目买热点、网上跟风站队，我们以为是{自己选的}。', en: 'Viral queues, hyped buys, online mobs—we assume it’s {our choice}.' },
    { id: 'B05', a: 22.25, b: 27.60, zh: '1951 年，心理学家所罗门·阿希做过震惊世界的{线段实验}。', en: 'In 1951, Solomon Asch ran his famous {line-length experiment}.' },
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
    { t: 0,           no: '01', zh: L('为什么爱排队', 'Why Crowd Lines') },
    { t: bt('B03').a, no: '02', zh: L('羊群效应', 'Herd Mentality') },
    { t: bt('B05').a, no: '03', zh: L('阿希线段实验', 'Asch Line Study') },
    { t: bt('B09').a, no: '04', zh: L('远古合群本能', 'Savanna Instinct') },
    { t: bt('B15').a, no: '05', zh: L('十秒冷却一问', '10-Sec Pause') },
  ];

  /* Scene 1 (B01): Two identical shops — Empty A vs Queued B */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.3, b01.a + 2.0));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 660, { w: 1.2, color: PAL.faint });
      K.nakedMetric(fr, W / 2 - 330, 445, L('0 人', '0 Waiting'), L('面馆 A · 味道相同却门可罗雀', 'Shop A · Identical Food, Empty Seats'), {
        font: isEn ? 'latinm' : 'latinl', size: isEn ? 72 : 104, labelSize: isEn ? 22 : 24, color: PAL.dim, accent: PAL.faint, a,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, L(`${Math.round(5 + k * 23)} 人`, `${Math.round(5 + k * 23)} in Line`), L('面馆 B · 5 人起队引爆全街跟风', 'Shop B · 5 Strangers Trigger a Crowd'), {
        font: isEn ? 'latinm' : 'latinl', size: isEn ? 72 : 104, labelSize: isEn ? 22 : 24, color: PAL.goldHi, accent: PAL.gold, badge: L('挤', '+'), a,
      });
    });
  }

  /* Scene 2 (B02): Herd dots snapping into line automatically */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const snap = E.out3(seg(lt, 0.3, 2.8));
    fr.g({ a }, () => {
      fr.text(L('抄作业按键 · 路人自动并入队伍末尾', 'Copy-the-Crowd Switch · Strangers Snap Into Line'), W / 2, 225, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      for (let i = 0; i < 8; i++) {
        const targetX = 520 + i * 125;
        const startY = i < 5 ? 430 : lerp(280 + (i - 5) * 90, 430, snap);
        const startX = i < 5 ? targetX : lerp(targetX + 180, targetX, snap);
        fr.circle(startX, startY, 24, {
          color: i < 5 ? PAL.gold : PAL.red, w: 2.2, fill: i < 5 ? '#1B1308' : '#240B07',
        });
      }
      fr.text(L('人多 ≠ 更好，只是脑子偷了懒', 'Crowded ≠ Better · Just Lazy Brains'), W / 2, 585, { font: 'serifm', size: 28, color: PAL.red, a: ss(lt, 1.4, 2.5) });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'HERD MENTALITY';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · SOCIAL PSYCHOLOGY',
      zh: L('羊群效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('从众是大脑最省力的偷懒 · 往往也最昂贵', 'Lazy Shortcut · Most Expensive Choice'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Asch Conformity Experiments (1951)', L('所罗门·阿希', 'Solomon Asch'), 'HERD MENTALITY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): Asch Line-Length Experiment & 75% Peer Conformity */
  function drawB04to08(fr, t, a, b04, b05, b07, b08) {
    const showLines = ss(t, b05.a, b05.a + 1.2);
    const peerK = ss(t, b07.a, b08.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      K.citation(fr, 'Solomon Asch (1951) · Group Pressure', L('阿希线段实验', 'Asch Line Experiment'), '75% CONFORMITY', a);
      fr.text(L('1951 阿希线段实验 · 超过 75% 参与者违背亲眼所见跟着喊错', '1951 Asch Study · 75% Denied Their Own Eyes to Fit In'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });

      fr.line(480, 560, 480, 310, { w: 12, color: PAL.goldHi });
      fr.text(L('标准线', 'Target'), 480, 610, { font: 'serifm', size: 24, color: PAL.goldHi });

      const heights = [120, 250, 165];
      for (let i = 0; i < 3; i++) {
        const lx = 760 + i * 165;
        const match = i === 1;
        fr.line(lx, 560, lx, 560 - heights[i], { w: 12, color: match ? PAL.gold : PAL.red, a: 0.25 + 0.75 * showLines });
        fr.text(match ? L('真一样', 'Match') : L('明显短', 'Shorter'), lx, 610, { font: 'serifr', size: 22, color: match ? PAL.gold : PAL.red, a: showLines });
      }
      K.nakedMetric(fr, 1430, 460, `${Math.round(lerp(15, 75, peerK))}%`, L('被演员齐声喊错带偏的比例', 'Echoed Wrong Answer Under Pressure'), {
        size: 112, labelSize: isEn ? 23 : 26, color: PAL.red, accent: PAL.red, badge: L('从', '%'), a: 0.35 + 0.65 * peerK,
      });
      fr.glow(1430, 460, 110 + pulse * 18, PAL.red, 0.12 * peerK);
    });
  }

  /* Scene 5 (B09-B13): Ancient Survival Wiring vs Artificial Hype Cliff */
  function drawB09to13(fr, t, a, b09, b11, b13) {
    const hypeK = ss(t, b11.a, b13.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      fr.text(L('荒野里合群等于安全，现代商家却用假排队和刷单收割本能', 'Tribe = Safety Once · Today Fake Queues Harvest Instinct'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.red });
      // Cliff step illustration with rushing dots
      fr.line(320, 420, 1180, 420, { w: 4, color: PAL.gold });
      fr.line(1180, 420, 1260, 650, { w: 4, color: PAL.red });
      for (let i = 0; i < 6; i++) {
        const px = lerp(380, 1260, ((t * 0.28 + i * 0.16) % 1));
        const py = px > 1180 ? lerp(420, 630, (px - 1180) / 80) : 395;
        fr.circle(px, py, 16, { color: px > 1050 ? PAL.red : PAL.goldHi, fill: '#1C140A', w: 2.5 });
      }
      fr.text(L('蒙眼狂奔的羊群', 'Blindfolded Herd'), 740, 355, { font: 'serifm', size: 26, color: PAL.gold });
      fr.text(L('悬崖就在前方', 'Cliff Ahead'), 1420, 560, { font: 'serifm', size: 30, color: PAL.red, a: 0.4 + 0.6 * hypeK });
      fr.glow(1260, 520, 120 + pulse * 20, PAL.red, 0.14 * hypeK);
    });
  }

  /* Scene 6 (B14-B16): 10-Second Cooling Key & Ownership of the Steering Wheel */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const coolK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * coolK);
      fr.text(L('可以走在同一条路上 · 绝不把人生方向盘交给人群', 'Walk Beside the Crowd · Never Hand Over Your Wheel'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      // Steering wheel glyph left
      fr.circle(540, 470, 125, { color: PAL.goldHi, w: 4 });
      fr.circle(540, 470, 32, { color: PAL.gold, w: 3, fill: '#1B1308' });
      fr.line(415, 470, 665, 470, { w: 4, color: PAL.gold });
      fr.line(540, 470, 540, 595, { w: 4, color: PAL.gold });
      fr.text(L('拿回方向盘', 'Take the Wheel'), 540, 645, { font: 'serifm', size: 26, color: PAL.goldHi });

      K.nakedMetric(fr, 1260, 470, L('10 秒冷却键', '10-Sec Pause'), L('无人知道且无人点赞时，我还会选它吗？', 'If Nobody Knew or Applauded, Would I Still Pick It?'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: isEn ? 23 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('醒', '!'), a: 0.4 + 0.6 * coolK,
      });
      if (coolK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['独', '立', '判', '断'], ['FR', 'EE']), (coolK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '羊群效应',
      enTitle: 'The Herd Mentality',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '羊群效应',
      exportEn: 'Herd_Mentality',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b07 = bt('B07'), b08 = bt('B08');
      const b09 = bt('B09'), b11 = bt('B11'), b13 = bt('B13');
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
      if (a5 > 0.01) drawB09to13(fr, t, a5, b09, b11, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.4, 'tock', { gain: 0.6 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b07.a, 'rise', { gain: 0.65 });
      fr.sfx(b11.a, 'thud', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
