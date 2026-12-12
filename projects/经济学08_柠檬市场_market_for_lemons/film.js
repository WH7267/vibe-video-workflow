/* 《柠檬市场》(经济学生活化系列 08 · 完整版)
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
  const BPM = 112.9;

  const PAL = {
    ink: '#F2ECE1', gold: '#E5C67E', goldHi: '#F7E7BD', goldLo: '#B38C45',
    red: '#D9583C', dim: '#BFB5A7', mute: '#8F8579', faint: '#524A42',
  };

  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.35, b: 3.80, zh: '为什么真诚老实的好人，反而总被套路{!逼出局}？', en: 'Why do honest, reliable people keep getting pushed out by {!hype}?' },
    { id: 'B02', a: 4.05, b: 10.00, zh: '你想卖成色极好的二手手机，买家却只肯按翻新机{!一半价}收。', en: 'You sell a mint phone, yet buyers only offer {!half price}.' },
    { id: 'B03', a: 10.25, b: 15.80, zh: '好货被迫退出、满街只剩次品，经济学管这叫{柠檬市场}。', en: 'Good sellers walk out leaving junk: {The Market for Lemons}.', big: 1 },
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
    { t: 0,           no: '01', zh: '外表看不出真假' },
    { t: bt('B03').a, no: '02', zh: '柠檬市场' },
    { t: bt('B04').a, no: '03', zh: '水货简历踩踏' },
    { t: bt('B07').a, no: '04', zh: '二手车柠檬模型' },
    { t: bt('B13').a, no: '05', zh: '拿出硬核质保' },
  ];

  /* Scene 1 (B01): Sculpted Smartphone cards — Honest Mint vs Packaged Junk looking identical outside */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 700, { w: 1.4, color: PAL.faint });
      const drawPhone = (cx, label, sub, col, alpha) => {
        fr.g({ at: [cx, 440], a: alpha }, () => {
          fr.rect(-115, -145, 230, 290, { r: 22, fill: '#150F09', color: PAL.goldHi, w: 3 });
          fr.line(-28, -125, 28, -125, { w: 3, color: PAL.mute });
          fr.text(label, 0, -10, { font: 'serifm', size: 32, color: col });
          fr.text('外观看起来一模一样', 0, 42, { font: 'serifr', size: 19, color: PAL.dim });
          fr.text(sub, 0, 200, { font: 'serifm', size: 28, color: col });
        });
      };
      drawPhone(540, '真材实料', '老实卖家 · 极品好货', PAL.goldHi, 1);
      drawPhone(1380, '外表同款', '包装套路 · 暗藏翻新', PAL.red, k);
    });
  }

  /* Scene 2 (B02): Phone price slashed ¥3,000 -> ¥1,500 -> Honest Seller Exits (plain language stamp!) */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const slashK = E.out3(seg(lt, 0.8, 2.0));
    const price = Math.round(lerp(3000, 1500, slashK));
    fr.g({ a }, () => {
      fr.text('极品二手手机挂牌 · 买家怕踩雷只按半价还价', W / 2, 200, { font: 'serifm', size: 34, color: PAL.dim });
      K.nakedMetric(fr, W / 2, 480, `¥ ${price}`, slashK > 0.4 ? '按翻新机半价狠砍 → 好卖家被迫撤走' : '原装无拆无修真实估值', {
        size: 118, labelSize: 28, color: mix(PAL.goldHi, PAL.red, slashK), accent: PAL.red, badge: slashK > 0.4 ? '砍' : '好',
      });
      if (slashK > 0.5) {
        K.stampSeal(fr, 1490, 275, ['好', '货', '撤', '场'], (slashK - 0.5) * 2, { hw: 38 });
      }
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · INFORMATION ASYMMETRY',
      zh: '柠檬市场',
      size: 172,
      track: 26,
      tag: '当真假难辨 · 坏东西就会把好东西挤出市场',
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Market for "Lemons" (1970)', '乔治·阿克洛夫', 'ADVERSE SELECTION', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B06): Identical Resumes -> Flat Base Pay -> Real Talent Leaves */
  function drawB04to06(fr, t, a, b04, b05, b06) {
    const kBase = ss(t, b05.a, b05.a + 1.0);
    const kExit = E.out3(ss(t, b06.a, b06.a + 1.5));
    fr.g({ a }, () => {
      fr.text('简历全写“精通抗压” → 面试官分不清真假，只能拉平底薪', W / 2, 200, { font: 'serifm', size: 32, color: PAL.goldHi });
      for (let i = 0; i < 4; i++) {
        const rx = 435 + i * 350;
        const isReal = i === 0;
        const exitShift = isReal ? -kExit * 130 : 0;
        const exitAlpha = isReal ? 1 - kExit * 0.72 : 1;
        fr.g({ at: [rx, 430 + exitShift], a: exitAlpha }, () => {
          fr.rect(-115, -105, 230, 210, { r: 10, fill: '#140E09', color: isReal ? PAL.goldHi : PAL.faint, w: 2 });
          fr.text(isReal ? '真高手简历' : '注水简历', 0, -55, { font: 'serifm', size: 22, color: isReal ? PAL.gold : PAL.mute });
          fr.text('“精通业务”', 0, 4, { font: 'serifm', size: 28, color: PAL.ink });
          fr.text('“抗压极强”', 0, 50, { font: 'serifr', size: 24, color: PAL.dim });
        });
      }
      if (kBase > 0.05) {
        fr.text('顶尖人才觉得委屈直接退出 → 池子里最后只剩水货', W / 2, 650, {
          font: 'serifm', size: 32, color: kExit > 0.2 ? PAL.red : PAL.gold, a: kBase,
        });
      }
    });
  }

  /* Scene 5 (B07-B12): Akerlof 1970 Used Cars — Gem ($20k) vs Lemon ($10k) -> Market Collapse */
  function drawB07to12(fr, t, a, b07, b09, b10, b11, b12) {
    const midK = ss(t, b10.a, b10.b);
    const gemExit = ss(t, b11.a, b11.b);
    const collapse = ss(t, b12.a, b12.b - 0.3);
    const offer = collapse > 0.2 ? Math.round(lerp(15000, 10000, collapse)) : Math.round(lerp(20000, 15000, midK));

    fr.g({ a }, () => {
      K.citation(fr, 'George Akerlof (1970) · Nobel Prize 2001', '阿克洛夫二手车模型', 'AVERAGE BID SPIRAL', a);
      fr.text(collapse > 0.2 ? '好车撤走 → 坏车比例飙升 → 买家继续压价，市场烂光' :
        midK > 0.2 ? '买家只愿出均价 ¥15,000 → 好车车主转身撤下架' :
          '二手车市场里：一半好车值 2 万，一半柠檬烂车只值 1 万',
        W / 2, 195, { font: 'serifm', size: 30, color: collapse > 0.2 ? PAL.red : PAL.goldHi });

      // Left: Good Car Sedan (exits upward/fades at B11)
      fr.g({ at: [520, 420 - gemExit * 75], a: 1 - gemExit * 0.78 }, () => {
        fr.poly([[-120, 20], [-100, -35], [-40, -68], [50, -68], [95, -24], [125, 20]], {
          close: true, fill: '#2B1D0A', color: PAL.goldHi, w: 2.8,
        });
        fr.circle(-68, 28, 22, { fill: '#120C07', color: PAL.gold, w: 3 });
        fr.circle(68, 28, 22, { fill: '#120C07', color: PAL.gold, w: 3 });
        fr.text('精品好车 ¥20,000', 0, 88, { font: 'serifm', size: 28, color: PAL.goldHi });
      });

      // Right: Sour Lemon Car
      fr.g({ at: [1400, 420] }, () => {
        fr.poly([[-120, 20], [-100, -35], [-40, -68], [50, -68], [95, -24], [125, 20]], {
          close: true, fill: '#260C08', color: PAL.red, w: 2.8,
        });
        fr.circle(-68, 28, 22, { fill: '#120C07', color: PAL.red, w: 3 });
        fr.circle(68, 28, 22, { fill: '#120C07', color: PAL.red, w: 3 });
        fr.text('🍋 柠檬坏车 ¥10,000', 0, 88, { font: 'serifm', size: 28, color: PAL.red });
      });

      K.nakedMetric(fr, W / 2, 650, `买家出价 ¥${offer.toLocaleString()}`, collapse > 0.2 ? '只剩坏车成交' : '平均防踩雷出价', {
        size: 74, labelSize: 24, color: collapse > 0.2 ? PAL.red : PAL.goldHi, accent: PAL.red,
      });
    });
  }

  /* Scene 6 (B13-B16): Costly Proof & Ironclad Guarantee */
  function drawB13to16(fr, t, a, b13, b15, b16) {
    const fixK = ss(t, b16.a, b16.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      fr.glow(1360, 440, 220 + pulse * 20, PAL.gold, 0.16 * fixK);
      fr.text('老实人不是败给骗子 · 而是败给买家的怀疑', W / 2, 195, { font: 'serifm', size: 34, color: PAL.goldHi });
      fr.line(W / 2, 250, W / 2, 680, { w: 1.4, color: PAL.faint });

      K.nakedMetric(fr, 540, 470, '空口自夸', '“我绝对靠谱”→ 零伪造成本，无人信', {
        font: 'serif', size: 78, labelSize: 25, color: PAL.red, accent: PAL.red, badge: '虚',
      });
      K.nakedMetric(fr, 1380, 470, '硬核证明', '拿真实作品 + 白纸黑字兜底质保', {
        font: 'serif', size: 78, labelSize: 25, color: PAL.goldHi, accent: PAL.gold, badge: '实', a: 0.4 + 0.6 * fixK,
      });
      if (fixK > 0.4) {
        K.stampSeal(fr, 1525, 260, ['兜', '底', '质', '保'], (fixK - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '柠檬市场',
      enTitle: 'The Market for Lemons',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '柠檬市场',
      exportEn: 'Market_for_Lemons',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b07 = bt('B07'), b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b12 = bt('B12');
      const b13 = bt('B13'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b07.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b07.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to06(fr, t, a4, b04, b05, b06);
      if (a5 > 0.01) drawB07to12(fr, t, a5, b07, b09, b10, b11, b12);
      if (a6 > 0.01) drawB13to16(fr, t, a6, b13, b15, b16);

      fr.sfx(b01.a + 0.2, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.8, 'stamp', { gain: 0.7 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a, 'thud', { gain: 0.65 });
      fr.sfx(b12.a, 'thud', { gain: 0.75 });
      fr.sfx(b16.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
