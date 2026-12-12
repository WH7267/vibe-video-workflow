/* 《木桶定律》(14 大定律系列 10 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '九块木板都有两米高，唯独一块只有{!二十厘米}，能装多少水？', en: 'Nine planks two meters tall, one {!twenty centimeters}—how much water?' },
    { id: 'B02', a: 4.35, b: 10.20, zh: '不管上面开多大水龙头拼命灌水，水位也永远锁死在{!二十厘米}。', en: 'Pour as hard as you want—water locks forever at {!twenty centimeters}.' },
    { id: 'B03', a: 10.45, b: 15.80, zh: '决定上限的不是最长那块，而是最短那块，这叫{木桶定律}。', en: 'Set by your weakest link, not your tallest: {The Bucket Theory}.', big: 1 },
    { id: 'B04', a: 16.05, b: 21.40, zh: '其实这个道理早在十九世纪就被德国化学家{李比希}用庄稼验证过。', en: 'In the 19th century, chemist {Justus von Liebig} proved this on crops.' },
    { id: 'B05', a: 21.65, b: 27.60, zh: '氮磷钾各种肥料就算拼命加到过量，缺了一点微量元素照样{!长不高}。', en: 'Dump extra fertilizer, yet one missing mineral caps {!all growth}.' },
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
    { t: 0,           no: '01', zh: L('2 米长板 vs 20 厘米', '2m Tall vs 20cm Short') },
    { t: bt('B03').a, no: '02', zh: L('木桶定律', 'Bucket Theory') },
    { t: bt('B04').a, no: '03', zh: L('李比希最小因子', "Liebig's Minimum Law") },
    { t: bt('B08').a, no: '04', zh: L('致命短板缺口', 'Fatal Leak Bottlenecks') },
    { t: bt('B14').a, no: '05', zh: L('补齐底线短板', 'Patch to Passing Grade') },
  ];

  /* Bespoke wooden bucket staves with metallic hoops + spilling water notch */
  function drawWoodenBucket(fr, cx, baseY, staveH, shortH, fillRatio, t, span) {
    const bw = span || 940;
    const step = bw / 9;
    for (let i = 0; i < 10; i++) {
      const px = cx - bw / 2 + i * step;
      const isShort = i === 6;
      const h = isShort ? shortH : staveH;
      fr.rect(px - 16, baseY - h, 32, h, {
        r: 4, fill: isShort ? '#2A0D08' : '#1F150B', color: isShort ? PAL.red : PAL.gold, w: isShort ? 2.8 : 2,
      });
    }
    // Iron barrel hoops
    fr.rect(cx - bw / 2 - 26, baseY - 38, bw + 52, 14, { r: 4, fill: '#2B2118', color: PAL.goldLo, w: 1.5 });
    fr.rect(cx - bw / 2 - 26, baseY - shortH + 14, bw + 52, 12, { r: 4, fill: '#2B2118', color: PAL.goldLo, w: 1.5 });
    // Water level capped at short stave notch + animated spill drops
    if (fillRatio > 0.02) {
      const waterY = lerp(baseY, baseY - shortH, fillRatio);
      fr.line(cx - bw / 2 - 14, waterY, cx + bw / 2 + 14, waterY, { w: 4, color: PAL.goldHi, glow: 12, glowColor: PAL.gold });
      if (fillRatio > 0.92) {
        const spillX = cx - bw / 2 + 6 * step;
        for (let d = 0; d < 4; d++) {
          const dy = baseY - shortH + ((t * 160 + d * 28) % 95);
          fr.circle(spillX + 8, dy, 5, { fill: PAL.goldHi, a: 0.75 });
        }
      }
    }
  }

  /* Scene 1 (B01): 10 wooden staves — 9 at 2.0m, 1 short at 20cm */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      fr.text(L('由 10 块木板组成的木桶 · 水位上限取决于谁？', 'A 10-Plank Wooden Barrel · What Sets Its Water Limit?'), W / 2, 215, { font: 'serifm', size: 32, color: PAL.dim });
      drawWoodenBucket(fr, W / 2, 585, 265 * k, 58, 0, t);
      fr.text(L('20cm 短板', '20cm Short'), W / 2 - 472 + 6 * 105, 635, { font: 'serifm', size: 24, color: PAL.red });
      fr.text(L('其余 9 块高 2 米', '9 Planks · 2m Tall'), 680, 635, { font: 'serifr', size: 24, color: PAL.dim });
    });
  }

  /* Scene 2 (B02): Water filling up and pouring out over the 20cm red notch */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const fill = clamp(lt / 2.2, 0, 1);
    fr.g({ a }, () => {
      fr.text(L('拼命往桶里灌水 · 水一漫过 20 厘米缺口就哗哗流光', 'Pour From Above · Water Spills Straight Out at 20cm'), W / 2, 215, { font: 'serifm', size: 30, color: PAL.red });
      drawWoodenBucket(fr, W / 2, 585, 265, 58, fill, t);
      K.nakedMetric(fr, 1140, 395, L('20 cm 锁死', '20 cm Cap'), L('水位永远无法超过最短那块木板', 'Water Never Rises Above the Shortest Plank'), {
        size: isEn ? 76 : undefined, labelSize: isEn ? 22 : undefined, color: PAL.red, accent: PAL.red, a: fill,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card (clean water-level wording, no crash wording) */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'THE BUCKET THEORY';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · LAW OF THE MINIMUM',
      zh: L('木桶定律', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('决定一只木桶能装多少水的 · 永远是最短那块板', 'CAPACITY IS SET BY YOUR SHORTEST PLANK'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Law of the Minimum (1840)', L('尤斯图斯·李比希', 'Justus von Liebig'), 'WOODEN BUCKET THEORY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Liebig crop nutrients N/P/K at 100% vs missing trace mineral at 18% */
  function drawB04to07(fr, t, a, b04, b05, b07) {
    const k = E.out3(ss(t, b05.a, b05.a + 1.4));
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    const items = [
      { label: L('氮肥 N', 'Nitrogen N'), pct: 0.98, col: PAL.gold },
      { label: L('磷肥 P', 'Phosphorus P'), pct: 0.95, col: PAL.gold },
      { label: L('钾肥 K', 'Potash K'), pct: 0.92, col: PAL.gold },
      { label: L('缺微量元素', 'Missing Trace'), pct: 0.18, col: PAL.red },
    ];
    fr.g({ a }, () => {
      K.citation(fr, 'Justus von Liebig (1840) · Agricultural Chemistry', L('李比希最小因子定律', "Liebig's Law of the Minimum"), 'MINIMUM NUTRIENT CEILING', a);
      fr.text(L('1840 李比希农田实验 · 只要缺一丁点微量元素，庄稼死活长不高一寸', '1840 Liebig Crop Test · One Missing Trace Mineral Caps All Growth'), W / 2, 195, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi });
      items.forEach((it, idx) => {
        const bx = W / 2 - 360 + idx * 240;
        const h = it.pct * 270 * (0.25 + 0.75 * k);
        fr.rect(bx - 28, 595 - h, 56, h, { r: 6, fill: it.col === PAL.red ? '#260B07' : '#1F160A', color: it.col, w: 2.5 });
        fr.text(it.label, bx, 635, { font: 'serifm', size: isEn ? 22 : 24, color: it.col });
      });
      const capY = 595 - 0.18 * 270;
      fr.line(420, capY, 1500, capY, { w: 2.5, color: PAL.red, dash: [10, 6], a: k });
      fr.glow(W / 2 + 360, capY, 90 + pulse * 18, PAL.red, 0.14);
    });
  }

  /* Scene 5 (B08-B13): 3 Fatal Short-Plank Leak Traps & Spilling Water */
  function drawB08to13(fr, t, a, b08, b09, b10, b11, b12) {
    const leakK = ss(t, b09.a, b12.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      fr.text(L('底部缺口没补上之前 · 长板加得再高，水照样从短板流光', 'Until the Bottom Leak Is Patched · Extra Top Effort Pours Away'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.red });
      const cards = [
        { x: 450, badge: L('怒', '!'), title: L('专业第一却情绪失控', 'Top Skill, Bad Temper'), desc: L('一点小事当场翻脸 · 亲手毁掉合作', 'One Critique Blows Up Key Deals') },
        { x: 960, badge: L('垮', '-'), title: L('赚钱极强却熬坏身体', 'High Earner, Burnout'), desc: L('长期熬夜透支 · 高压拖垮一切', 'Chronic Exhaustion Wipes All Gains') },
        { x: 1470, badge: L('哑', '?'), title: L('作品极佳却不会表达', 'Great Work, Invisible'), desc: L('死活不肯开口宣传 · 没人看见价值', 'Refuses to Share · Nobody Sees Value') },
      ];
      for (let i = 0; i < 3; i++) {
        const c = cards[i];
        const ca = ss(t, b08.a + i * 2.2, b08.a + i * 2.2 + 0.9);
        K.nakedMetric(fr, c.x, 470, c.title, c.desc, {
          font: isEn ? 'latinm' : 'serif', size: isEn ? 34 : 42, labelSize: isEn ? 20 : 24, color: PAL.red, accent: PAL.red, badge: c.badge,
          a: Math.max(0.28, ca) * a,
        });
      }
      fr.glow(960, 470, 180 + pulse * 20, PAL.red, 0.10 * leakK);
    });
  }

  /* Scene 6 (B14-B16): Raise Fatal Short Plank to Passing Grade + Fill Bucket via Tall Strengths */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const fixK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * fixK);
      fr.text(L('先补齐拖垮全局的致命短板到及格线 · 再把长板拉到极致', 'Raise Fatal Bottlenecks to Passing Grade · Let Strengths Fill the Barrel'), W / 2, 195, { font: 'serifm', size: isEn ? 27 : 30, color: PAL.goldHi });

      drawWoodenBucket(fr, 540, 585, 250, lerp(58, 195, fixK), lerp(0.85, 0.96, fixK), t, 560);
      K.nakedMetric(fr, 1360, 465, L('补短 + 扬长', 'Patch + Scale'), L('先补齐情绪/健康短板 · 再让优势装满木桶', 'Fix Bottlenecks First · Then Leverage Strengths'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 70, labelSize: isEn ? 23 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('满', '+'), a: 0.4 + 0.6 * fixK,
      });
      if (fixK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['补', '齐', '短', '板'], ['FI', 'LL']), (fixK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '木桶定律',
      enTitle: 'The Wooden Bucket Theory',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '木桶定律',
      exportEn: 'Wooden_Bucket_Theory',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b07 = bt('B07');
      const b08 = bt('B08'), b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b12 = bt('B12');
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
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b05, b07);
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b09, b10, b11, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.7 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.3, 'rise', { gain: 0.65 });
      fr.sfx(b09.a, 'tock', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
