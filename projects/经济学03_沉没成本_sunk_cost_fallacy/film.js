/* 《沉没成本》(经济学生活化系列 03 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '买张烂电影票硬着头皮看完，其实你{!亏了两次}！', en: 'Forcing yourself to finish a bad movie makes you {!lose twice}!' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '开场二十分钟就知道是烂片，偏想“都花五十块了，总得看回本”。', en: 'Twenty minutes in you hate it—yet stay to get your ticket worth.' },
    { id: 'B03', a: 10.45, b: 15.80, zh: '越不放手越赔更多，经济学把这执念叫{沉没成本}。', en: 'Refusing to quit multiplies loss: {Sunk Cost}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('亏损加倍', 'Doubling the Loss') },
    { t: bt('B03').a, no: '02', zh: L('沉没成本', 'Sunk Cost') },
    { t: bt('B04').a, no: '03', zh: L('及时止损分岔路', 'Two Paths Forward') },
    { t: bt('B08').a, no: '04', zh: L('协和客机谬误', 'Concorde Fallacy') },
    { t: bt('B13').a, no: '05', zh: L('把过去按一次清零', 'Mental Zero Reset') },
  ];

  /* Scene 1 (B01): Large Torn ¥50 Movie Ticket + Giant -120min */
  function drawB01(fr, t, a, b01) {
    const tearK = E.out3(seg(t, b01.a + 0.35, b01.a + 1.25));
    const loss2K = E.out3(seg(t, b01.a + 1.35, b01.a + 2.25));
    fr.g({ a }, () => {
      const lx = 540;
      const gap = tearK * 34;
      fr.g({ at: [lx - gap, 440], rot: -tearK * 0.14 }, () => {
        fr.poly([[-148, -76], [0, -76], [-14, 0], [0, 76], [-148, 76]], { close: true, color: PAL.gold, w: 2.6, fill: '#171008' });
        fr.text(L('¥50', '$15'), -74, 0, { font: 'latinm', size: isEn ? 48 : 54, color: PAL.goldHi });
      });
      fr.g({ at: [lx + gap, 440], rot: tearK * 0.14 }, () => {
        fr.poly([[0, -76], [148, -76], [148, 76], [0, 76], [-14, 0]], { close: true, color: PAL.red, w: 2.6, fill: '#1C0B07' });
        fr.text(L('烂片', 'DUD'), 74, 0, { font: 'serifm', size: isEn ? 38 : 42, color: PAL.red });
      });
      fr.text(L('亏损 ① · 票钱已作废', 'Loss #1 · Ticket Already Gone'), lx, 595, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.dim });

      if (loss2K > 0.02) {
        K.nakedMetric(fr, 1380, 485, L('-120 分钟', '-120 min'), L('亏损 ② · 赔进整场好时光', 'Loss #2 · Two Hours Burned'), {
          size: isEn ? 104 : 112, labelSize: 26, color: PAL.red, accent: PAL.red, badge: L('亏', '!'), a: loss2K,
        });
      }
    });
  }

  /* Scene 2 (B02): Heavy ¥50 sunk anchor chaining timeline at 00:20 */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const prog = E.out2(seg(lt, 0.2, 2.2));
    fr.g({ a }, () => {
      fr.text(L('开场第 20 分钟发现踩雷 · 执念铁球拉住双脚', '20 Minutes In, It Stinks · Sunk Ticket Anchors You'), W / 2, 215, { font: 'serifm', size: isEn ? 30 : 34, color: PAL.dim });
      fr.line(340, 420, 1580, 420, { w: 2.5, color: PAL.faint });
      fr.line(340, 420, lerp(340, 680, prog), 420, { w: 5, color: PAL.red });
      fr.circle(680, 420, 10, { fill: PAL.red, a: prog });
      fr.text(L('00:20 警报点', '00:20 Red Flag'), 680, 370, { font: 'mono', size: 24, color: PAL.red });
      fr.line(680, 430, 680, 565, { w: 3, color: PAL.goldLo, a: prog });
      K.giltCoin(fr, 680, 645, 76, { a: prog });
      fr.text(L('¥ 50', '$15'), 680, 647, { font: 'latinm', size: 48, color: '#2B1D0A', a: prog });
      fr.text(L('“总得看回本”', '"Get my money\'s worth"'), 1180, 420, { font: 'serifm', size: isEn ? 36 : 48, color: PAL.goldHi, a: ss(lt, 1.3, 2.4) });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'SUNK COST';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · BEHAVIORAL ECONOMICS',
      zh: L('沉没成本', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('已花掉的钱叫历史 · 别让昨天继续抢劫今天', 'Past Spend Is Gone · Guard Today'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Concorde Fallacy · Arkes & Blumer (1985)', L('沉没成本谬误', 'Arkes & Blumer'), 'SUNK COST FALLACY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B05): Two Wide Branching Paths — Leave vs Stay */
  function drawB04to05(fr, t, a, b04, b05) {
    const pathK = E.out3(ss(t, b05.a + 0.1, b05.a + 1.4));
    const stampK = ss(t, b05.a + 1.6, b05.a + 2.3);
    fr.g({ a }, () => {
      fr.text(L('那 ¥50 已经无法追回 · 眼前只有两条岔路', 'That Ticket Money Is Gone · Two Paths Ahead'), W / 2, 200, { font: 'serifm', size: isEn ? 32 : 34, color: PAL.goldHi });
      K.luminaBranch(fr, [[320, 465], [640, 340], [1080, 340]], 1, { color: PAL.gold, w: 3 });
      fr.text(L('立刻起身离场', 'Walk Out Now'), 760, 295, { font: 'serifm', size: 30, color: PAL.goldHi });
      fr.text(L('仅损失 ¥50（保住 100 分钟好心情）', 'Lose only the ticket (save 2 hrs & mood)'), 1110, 340, { font: 'serifr', size: isEn ? 24 : 28, color: PAL.gold, align: 'l' });

      K.luminaBranch(fr, [[320, 465], [640, 600], [1080, 600]], pathK, { color: PAL.red, w: 3 });
      if (pathK > 0.1) {
        fr.text(L('硬坐到散场', 'Stay to End'), 760, 555, { font: 'serifm', size: 30, color: PAL.red, a: pathK });
        fr.text(L('损失 ¥50 + 再赔光两小时生命', 'Lose ticket + burn 2 hours of your life'), 1110, 600, { font: 'serifr', size: isEn ? 24 : 28, color: PAL.red, align: 'l', a: pathK });
      }
      if (stampK > 0.02) {
        K.stampSeal(fr, 1490, 260, L(['及', '时', '止', '损'], ['ST', 'OP']), stampK, { hw: 38 });
      }
    });
  }

  /* Scene 5 (B06-B07): Three Real-Life Sunk Cost Traps (Shoe, Broken Tie, Crashing Chart) */
  function drawB06to07(fr, t, a, b06, b07) {
    const k1 = ss(t, b07.a, b07.a + 0.7);
    const k2 = ss(t, b07.a + 0.7, b07.a + 1.5);
    const k3 = ss(t, b07.a + 1.5, b07.a + 2.3);
    fr.g({ a }, () => {
      fr.text(L('现实里让人死死扛着不肯退出的三大陷阱', 'Three Real-Life Sunk Cost Traps'), W / 2, 200, { font: 'serifm', size: 34, color: PAL.goldHi });

      // 1. Tight shoe silhouette
      fr.g({ at: [450, 470], a: 0.35 + 0.65 * k1 }, () => {
        fr.poly([[-90, 30], [-90, -36], [-25, -36], [10, -4], [95, 6], [102, 36], [-90, 36]], {
          close: true, fill: '#24140B', color: PAL.gold, w: 2.5,
        });
        fr.text(L('磨脚的昂贵新鞋', 'Pinching Expensive Shoes'), 0, 95, { font: 'serifm', size: isEn ? 24 : 26, color: PAL.ink });
        fr.text(L('舍不得扔 → 每天磨破脚', "Won't toss → Blisters daily"), 0, 138, { font: 'serifr', size: isEn ? 20 : 22, color: PAL.red });
      });

      // 2. Tangled cracked rings (Toxic relationship)
      fr.g({ at: [960, 470], a: 0.35 + 0.65 * k2 }, () => {
        fr.circle(-36, -6, 46, { color: PAL.goldLo, w: 3 });
        fr.circle(36, -6, 46, { color: PAL.red, w: 3, dash: [8, 6] });
        fr.line(-12, -48, 14, 38, { w: 3, color: PAL.red });
        fr.text(L('早已不合拍的关系', 'Fading Relationship'), 0, 95, { font: 'serifm', size: isEn ? 24 : 26, color: PAL.ink });
        fr.text(L('不甘心青春 → 越拖越消耗', 'Cling to past → More drain'), 0, 138, { font: 'serifr', size: isEn ? 20 : 22, color: PAL.red });
      });

      // 3. Crashing crimson stock chart
      fr.g({ at: [1470, 470], a: 0.35 + 0.65 * k3 }, () => {
        fr.poly([[-95, -52], [-40, -18], [-10, -34], [35, 16], [92, 46]], {
          w: 4, color: PAL.red, glow: 12, glowColor: PAL.red,
        });
        fr.line(-105, 0, 105, 0, { w: 1.4, dash: [6, 6], color: PAL.goldLo });
        fr.text(L('跌穿底线的烂筹码', 'Crashing Loser Stock'), 0, 95, { font: 'serifm', size: isEn ? 24 : 26, color: PAL.ink });
        fr.text(L('死拿等回本 → 深套亏损翻倍', 'Hold to break even → Deeper loss'), 0, 138, { font: 'serifr', size: isEn ? 20 : 22, color: PAL.red });
      });
    });
  }

  /* Scene 6 (B08-B12): Supersonic Concorde Jet & Billion-Dollar Trap */
  function drawB08to12(fr, t, a, b08, b09, b10, b11, b12) {
    const flightX = lerp(420, 1320, ss(t, b08.a, b11.b));
    const lossRatio = clamp(ss(t, b09.a, b11.b), 0.1, 1.0);
    const stampK = ss(t, b12.a, b12.a + 0.8);

    fr.g({ a }, () => {
      K.citation(fr, 'Concorde Supersonic Project (1962–2003)', L('协和式超音速客机', 'UK–France Concorde'), 'CONCORDE FALLACY', a);
      fr.text(L('英法政府历史级误判：已经砸了重金，宁可继续巨亏也要硬飞', 'UK & France Kept Pouring Billions Into a Doomed Supersonic Jet'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });

      // Delta-wing Concorde silhouette gliding left-to-right across upper stage
      fr.g({ at: [flightX, 345] }, () => {
        // Long needle fuselage & drooping nose
        fr.poly([[-170, 0], [140, 0], [176, 8], [140, 10], [-170, 12]], { close: true, fill: '#F5EFE4', color: PAL.goldHi, w: 2 });
        // Swept delta wing
        fr.poly([[-155, 10], [45, 10], [-145, -48]], { close: true, fill: '#2B1D0A', color: PAL.gold, w: 2 });
        // Red exhaust trail
        fr.line(-175, 6, -340, 6, { w: 3.5, color: PAL.red, glow: 14, glowColor: PAL.red });
      });

      K.nakedMetric(fr, W / 2, 575, L(`巨亏 ${(lossRatio * 10).toFixed(1)} 亿+`, `-$${(lossRatio * 2.8).toFixed(1)}B+`), L('商业已注定无解 · 为保面子不断追加研发黑洞', 'Unprofitable from the start · Kept funding to save face'), {
        size: isEn ? 88 : 96, labelSize: isEn ? 24 : 26, color: PAL.red, accent: PAL.red, barPct: lossRatio, barW: 540, barColor: PAL.red, a,
      });

      if (stampK > 0.02) {
        K.stampSeal(fr, 1520, 290, L(['协', '和', '谬', '误'], ['TR', 'AP']), stampK, { hw: 40 });
      }
    });
  }

  /* Scene 7 (B13-B17): Bottomless Well Coin Drain + Zero-Based Mental Reset */
  function drawB13to17(fr, t, a, b13, b14, b16, b17) {
    const dropK = ss(t, b14.a, b14.b);
    const resetK = ss(t, b16.a, b17.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

    fr.g({ a }, () => {
      if (resetK < 0.99) {
        fr.g({ a: 1 - resetK }, () => {
          fr.text(L('往无底洞继续扔十枚金币，救不回第一枚已经掉下去的金币', 'Ten New Coins Never Rescue the First Coin Dropped in a Well'), W / 2, 200, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });
          // Deep open-top abyss funnel outline (left wall -> floor -> right wall)
          fr.poly([[640, 320], [840, 690], [1080, 690], [1280, 320]], { close: false, w: 2.5, color: PAL.faint });
          fr.line(580, 320, 640, 320, { w: 2.5, color: PAL.goldLo });
          fr.line(1280, 320, 1340, 320, { w: 2.5, color: PAL.goldLo });
          // Coins tumbling in
          for (let i = 0; i < 6; i++) {
            const p = clamp(dropK * 1.4 - i * 0.14, 0, 1);
            if (p > 0.01) {
              K.giltCoin(fr, W / 2 + (i - 2.5) * 42, lerp(310, 650, p), 24, { a: 1 - p * 0.65 });
            }
          }
          fr.text(L('昨日付出 = 已成历史', "Yesterday's Spend = History"), W / 2, 725, { font: 'serifm', size: 28, color: PAL.red });
        });
      }

      if (resetK > 0.02) {
        fr.g({ a: resetK }, () => {
          fr.glow(W / 2, 430, 260 + pulse * 24, PAL.gold, 0.18);
          K.nakedMetric(fr, W / 2, 415, L('历史清零 · 0.00', 'Reset Past · $0.00'), L('把过去的沉没付出在心里归零重算', 'Mentally reset all sunk costs to zero'), {
            font: isEn ? 'latinm' : undefined, size: isEn ? 88 : 102, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('破', '0'),
          });
          fr.text(L('只问自己一件事：如果今天重来一次，没有任何包袱，我还会选它吗？', 'Ask one question: starting fresh today with zero history, would I still choose this?'),
            W / 2, 625, { font: 'serifm', size: isEn ? 26 : 32, color: PAL.ink, a: ss(t, b17.a, b17.a + 0.9) });
        });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '沉没成本',
      enTitle: 'Sunk Cost Fallacy',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '沉没成本',
      exportEn: 'Sunk_Cost_Fallacy',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b07 = bt('B07');
      const b08 = bt('B08'), b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b12 = bt('B12');
      const b13 = bt('B13'), b14 = bt('B14'), b16 = bt('B16'), b17 = bt('B17');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b06.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b06.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b08.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a7 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to05(fr, t, a4, b04, b05);
      if (a5 > 0.01) drawB06to07(fr, t, a5, b06, b07);
      if (a6 > 0.01) drawB08to12(fr, t, a6, b08, b09, b10, b11, b12);
      if (a7 > 0.01) drawB13to17(fr, t, a7, b13, b14, b16, b17);

      fr.sfx(b01.a + 0.35, 'thud', { gain: 0.7 });
      fr.sfx(b02.a + 0.4, 'tick', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 1.6, 'stamp', { gain: 0.7 });
      fr.sfx(b07.a + 0.2, 'tock', { gain: 0.65 });
      fr.sfx(b12.a, 'stamp', { gain: 0.75 });
      fr.sfx(b16.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b17.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
