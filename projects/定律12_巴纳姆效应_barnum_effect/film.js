/* 《巴纳姆效应》(14 大定律系列 12 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, mix, rgba } = VK;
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
    { id: 'B01', a: 0.35, b: 4.40, zh: '“外表看似坚强，其实夜深人静常感孤独”——是不是觉得{太准了}？', en: '“Strong outside, lonely late at night”—feels {eerily accurate}?' },
    { id: 'B02', a: 4.65, b: 10.80, zh: '像在脑子里装了监控，可其实这句话套在{!九成的人}身上全中。', en: 'Feels like mind-reading—yet fits {!ninety percent} of people.' },
    { id: 'B03', a: 11.05, b: 16.00, zh: '大脑爱对模糊话术自动对号入座，心理学叫这{巴纳姆效应}。', en: 'Projecting onto vague lines: {The Barnum Effect}.', big: 1 },
    { id: 'B04', a: 16.25, b: 21.40, zh: '1948 年，心理学家伯特伦·福勒在课堂做了一次{恶作剧实验}。', en: 'In 1948, Bertram Forer ran an eye-opening {classroom prank}.' },
    { id: 'B05', a: 21.65, b: 27.60, zh: '三十九名学生填完“专属性格测试”，期待收到{独一无二的分析}。', en: '39 students took a “custom test,” expecting a {unique profile}.' },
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
    { t: 0,           no: '01', zh: L('为什么觉得准', 'Why It Feels Eerily True') },
    { t: bt('B03').a, no: '02', zh: L('巴纳姆效应', 'The Barnum Effect') },
    { t: bt('B04').a, no: '03', zh: L('福勒 1948 实验', 'Forer 1948 Test') },
    { t: bt('B09').a, no: '04', zh: L('万能三配方', '3-Part Formula') },
    { t: bt('B13').a, no: '05', zh: L('撕掉人格牢笼', 'Ditch the Label Cage') },
  ];

  /* Scene 1 (B01): Large wide mirror circle (R=245, ZERO text overflow!) */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 2.0));
    fr.g({ a }, () => {
      fr.circle(W / 2, 430, 245, { color: PAL.gold, w: 2.2, fill: '#120C07', glow: 18, glowColor: PAL.goldLo });
      fr.text(L('“你外表开朗坚强”', '“You look strong outside,”'), W / 2, 395, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi, a: k });
      fr.text(L('“内心却常感孤独、渴望被认可”', '“yet feel lonely late at night”'), W / 2, 455, { font: 'serifm', size: isEn ? 24 : 26, color: PAL.dim, a: k });
      fr.text(L('仿佛在偷窥你的日记', 'Feels like someone read your diary'), W / 2, 710, { font: 'serifr', size: 26, color: PAL.gold, a: ss(t, b01.a + 1.4, b01.a + 2.4) });
    });
  }

  /* Scene 2 (B02): Zoom out — 90% of crowd nodding to the exact same vague line */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = E.out3(seg(lt, 0.3, 2.2));
    fr.g({ a }, () => {
      fr.text(L('拉远镜头 · 地球上 90% 的人都在同时点头', 'Zoom Out · 90% of People Nod to the Exact Same Line'), W / 2, 220, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.dim });
      for (let i = 0; i < 30; i++) {
        const col = i % 10, row = Math.floor(i / 10);
        const px = W / 2 - 450 + col * 100;
        const py = 325 + row * 92;
        const isHit = i < 27;
        fr.circle(px, py, 16, {
          color: isHit ? PAL.red : PAL.faint, w: 2, fill: isHit ? '#240B07' : '#0E0A07', a: 0.2 + 0.8 * k,
        });
      }
      K.nakedMetric(fr, W / 2, 645, L('90% 全中', '90% Match'), L('万能句式谁都能对号入座', 'Vague Lines Fit Almost Everyone'), {
        font: isEn ? 'latinm' : undefined, size: isEn ? 78 : undefined, color: PAL.red, accent: PAL.red, a: k,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'BARNUM EFFECT';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · COGNITIVE BIAS',
      zh: L('巴纳姆效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 146,
      track: isEn ? 6 : 22,
      tag: L('不是对方看穿了你 · 是你拿自己的故事填满了空白', 'YOU FILL IN THE BLANKS WITH YOUR LIFE'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Fallacy of Personal Validation (1949)', L('伯特伦·福勒', 'Bertram Forer'), 'BARNUM EFFECT', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): Forer 1948 Classroom — 39 identical newspaper clippings scored 4.26 / 5.0 */
  function drawB04to08(fr, t, a, b04, b05, b06, b08) {
    const k = E.out3(ss(t, b05.a, b05.a + 1.4));
    const scoreK = ss(t, b07_or_b08(b06, b08), b08.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      K.citation(fr, 'Bertram Forer (1948) · 39 Students', L('福勒课堂恶作剧', 'Forer Classroom Prank'), '4.26 / 5.0 ACCURACY', a);
      fr.text(L('1948 年福勒课堂实验 · 39 名学生的“专属性格报告”居然全班一模一样', '1948 Forer Experiment · All 39 Students Got the Exact Same Sheet'), W / 2, 195, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi });
      for (let i = 0; i < 6; i++) {
        const px = W / 2 - 375 + i * 150;
        fr.rect(px - 46, 305, 92, 130, { r: 8, fill: '#171008', color: PAL.gold, w: 2 });
        fr.text(L('专属', 'FOR YOU'), px, 370, { font: 'serifm', size: isEn ? 17 : 24, color: PAL.goldHi, a: 0.3 + 0.7 * k });
      }
      K.nakedMetric(fr, W / 2, 595,
        scoreK > 0.35 ? L('4.26 / 5.0 分', '4.26 / 5.0') : L('39 份完全相同', '39 Identical'),
        scoreK > 0.35 ? L('全班给这份报纸剪报打了高分 · 一致认为太准了', 'Class Rated That Horoscope Clipping Stunningly Accurate') : L('剪自街边旧报纸星座专栏的拼凑废话', 'Copy-Pasted Straight From a Cheap Newspaper Horoscope'), {
          font: isEn ? 'latinm' : undefined, size: isEn ? 72 : 86, labelSize: isEn ? 24 : 26, color: PAL.red, accent: PAL.red, a: ss(t, b05.a + 0.4, b05.a + 1.4),
        });
      fr.glow(W / 2, 595, 130 + pulse * 18, PAL.red, 0.12 * scoreK);
    });
  }
  function b07_or_b08(b06, b08) { return (b06.b + b08.a) * 0.5; }

  /* Scene 5 (B09-B12): 3 Rainbow-Ruse Formula Pillars + Master Skeleton Key */
  function drawB09to12(fr, t, a, b09, b10, b11, b12) {
    const keyK = ss(t, b11.a, b12.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      fr.text(L('巴纳姆语句的万能三配方 · 一把模糊钥匙打开十把不同的锁', '3-Part Barnum Formula · One Skeleton Key for Ten Different Locks'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      const cards = [
        { x: 450, badge: L('一', '1'), title: L('正反两面全包', 'Both Extremes'), desc: L('“外向热情，有时也会沉默害羞”', '“Outgoing yet sometimes quiet & shy”') },
        { x: 960, badge: L('二', '2'), title: L('夸多贬少护体', 'Flatter + Mild Flaw'), desc: L('夸奖占八成 · 顺手带个无害小缺点', '80% Praise + One Harmless Little Flaw') },
        { x: 1470, badge: L('三', '3'), title: L('高度抽象留白', 'Vague Blanks'), desc: L('诱导你自己拿经历去填满空白', 'Vague Enough to Project Your Story') },
      ];
      for (let i = 0; i < 3; i++) {
        const c = cards[i];
        const ca = ss(t, b09.a + i * 2.0, b09.a + i * 2.0 + 0.8);
        K.nakedMetric(fr, c.x, 470, c.title, c.desc, {
          font: isEn ? 'latinm' : 'serif', size: isEn ? 34 : 48, labelSize: isEn ? 20 : 24, color: PAL.goldHi, accent: PAL.gold, badge: c.badge,
          a: Math.max(0.28, ca) * a,
        });
      }
      fr.glow(960, 470, 180 + pulse * 20, PAL.gold, 0.12 * keyK);
    });
  }

  /* Scene 6 (B13-B16): Tear Up Self-Limiting Script Labels */
  function drawB13to16(fr, t, a, b13, b14, b15, b16) {
    const freeK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * freeK);
      fr.text(L('当一句话能同时形容所有人时，它其实谁也没有真正形容', 'When One Line Describes Everybody, It Describes Nobody'), W / 2, 195, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.goldHi });

      K.nakedMetric(fr, 560, 475, L('撕掉预设剧本', 'Ditch Script Labels'), L('别拿“我本来就内向 / 水逆”限制未来', 'Don’t Let “Introvert” or Star Signs Shrink You'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 52 : 70, labelSize: isEn ? 22 : 26, color: PAL.red, accent: PAL.red, badge: L('破', '✕'), a,
      });
      K.nakedMetric(fr, 1360, 475, L('用行动定义自己', 'Act, Don’t Label'), L('星座与测试图一乐就行 · 绝不关进牢笼', 'Fun Mirrors, Not Cages — Define Yourself by Action'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 52 : 70, labelSize: isEn ? 22 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('活', '✓'), a: 0.4 + 0.6 * freeK,
      });
      if (freeK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['不', '被', '定', '义'], ['RE', 'AL']), (freeK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '巴纳姆效应',
      enTitle: 'The Barnum Effect',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '巴纳姆效应',
      exportEn: 'Barnum_Effect',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b08 = bt('B08');
      const b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b12 = bt('B12');
      const b13 = bt('B13'), b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b09.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b09.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to08(fr, t, a4, b04, b05, b06, b08);
      if (a5 > 0.01) drawB09to12(fr, t, a5, b09, b10, b11, b12);
      if (a6 > 0.01) drawB13to16(fr, t, a6, b13, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.4, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.4, 'rise', { gain: 0.65 });
      fr.sfx(b10.a, 'tock', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
