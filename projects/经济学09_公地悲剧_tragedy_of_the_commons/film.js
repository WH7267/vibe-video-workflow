/* 《公地悲剧》(经济学生活化系列 09 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.60, zh: '免费的草地，为什么总是被{!最先啃光}？', en: 'Why is a free public pasture always {!stripped bare first}?' },
    { id: 'B02', a: 3.85, b: 9.80, zh: '小区门口宣布免费停车，不出三天必被僵尸车和杂物{!彻底堵死}。', en: 'Free parking lots turn jammed with {!abandoned cars} within three days.' },
    { id: 'B03', a: 10.05, b: 15.80, zh: '人人精明却联手毁掉资源，经济学管这叫{公地悲剧}。', en: 'Smart folks triggering collective ruin: {Tragedy of the Commons}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('零门槛草地被啃光', 'Free Pasture Stripped') },
    { t: bt('B03').a, no: '02', zh: L('公地悲剧', 'Tragedy of Commons') },
    { t: bt('B04').a, no: '03', zh: L('茶水间零食扫空', 'Office Fridge Raid') },
    { t: bt('B07').a, no: '04', zh: L('加勒特·哈丁牧场寓言', "Hardin's Pasture") },
    { t: bt('B12').a, no: '05', zh: L('产权与按量定价', 'Usage Pricing') },
  ];

  /* Scene 1 (B01): Sculpted Public Meadow with grass blades & shrinking pasture (NO cryptic abbreviations!) */
  function drawB01(fr, t, a, b01) {
    const k = clamp((t - b01.a) / Math.max(1.5, b01.b - b01.a - 0.3), 0, 1);
    const rOuter = lerp(200, 48, E.in2(k));
    const col = mix(PAL.goldHi, PAL.red, k);
    fr.g({ a }, () => {
      fr.ellipse(W / 2, 435, 340, 165, { color: PAL.faint, w: 1.8 });
      fr.ellipse(W / 2, 435, rOuter * 1.6, rOuter * 0.78, { color: col, w: 3, fill: mix('#1D180B', '#240B07', k), glow: 16, glowColor: col });
      // Grass tuft blades fading down as pasture gets stripped
      for (let i = -4; i <= 4; i++) {
        const bx = W / 2 + i * 52;
        const bh = lerp(42, 6, k);
        fr.line(bx, 415, bx - 6, 415 - bh, { w: 2.2, color: col, a: 1 - k * 0.5 });
      }
      fr.text(L(`公共草地剩余：${Math.round((1 - k) * 100)}%`, `Public Grass Left: ${Math.round((1 - k) * 100)}%`), W / 2, 470, { font: 'serifm', size: isEn ? 28 : 32, color: col });
      fr.text(L('完全免费开放 · 零标准无门槛', 'Free & Open · Zero Usage Limit'), W / 2, 665, { font: 'serifm', size: 30, color: PAL.dim });
    });
  }

  /* Scene 2 (B02): Free parking 6 spacious bays jammed within 3 days */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const filled = Math.min(6, Math.floor(clamp(lt / 2.8, 0, 1) * 6.5));
    const day = Math.min(3, Math.floor(clamp(lt / 2.8, 0, 1) * 3) + 1);
    fr.g({ a }, () => {
      fr.text(L(`免费停车牌立起 · 第 ${day} 天`, `Free Parking Lot · Day ${day}`), W / 2, 200, { font: 'serifm', size: 34, color: filled >= 6 ? PAL.red : PAL.goldHi });
      for (let i = 0; i < 6; i++) {
        const x = 410 + i * 220;
        const isFull = i < filled;
        fr.rect(x - 82, 330, 164, 240, { r: 8, color: PAL.faint, w: 2, fill: isFull ? '#1C0B07' : '#0E0A07' });
        if (isFull) {
          fr.rect(x - 54, 375, 108, 150, { r: 12, fill: '#2B0D08', color: PAL.red, w: 2.5 });
          fr.text(L('占满', 'FULL'), x, 450, { font: 'serifm', size: isEn ? 24 : 28, color: PAL.red });
        } else {
          fr.text(L('空车位', 'OPEN'), x, 450, { font: 'serifr', size: isEn ? 24 : 26, color: PAL.mute });
        }
      }
      if (filled >= 6) {
        K.stampSeal(fr, 1540, 265, L(['全', '员', '堵', '死'], ['FU', 'LL']), ss(lt, 2.4, 3.2), { hw: 38 });
      }
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'TRAGEDY OF COMMONS';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · COLLECTIVE DILEMMA',
      zh: L('公地悲剧', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('好处归自己 · 代价归大家 · 聪明人也会造就毁灭', 'Private Gain · Shared Cost · Ruin'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Tragedy of the Commons (1968)', L('加勒特·哈丁', 'Garrett Hardin'), 'COMMONS DILEMMA', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B06): Shared Office Pantry Snacks Emptied in 1 Hour */
  function drawB04to06(fr, t, a, b04, b05, b06) {
    const drainK = clamp((t - b05.a) / Math.max(2, b06.b - b05.a - 0.5), 0, 1);
    const level = lerp(1, 0, E.out2(drainK));
    fr.g({ a }, () => {
      fr.text(L('茶水间免费零食冰箱 · “我不拿就亏了”', 'Office Free-Snack Fridge · "Grab Before It\'s Gone"'), W / 2, 200, { font: 'serifm', size: isEn ? 30 : 34, color: PAL.goldHi });
      K.nakedMetric(fr, W / 2, 470, `${Math.round(level * 100)}%`, drainK > 0.7
        ? L('1 小时被扫空 → 一半放进抽屉过期', 'Emptied in 1 hr → Half expires in drawers')
        : L('所有人抢先拿走囤在抽屉', 'Everyone grabs and hoards first'), {
        size: 118, labelSize: 28, color: mix(PAL.goldHi, PAL.red, drainK), accent: PAL.red,
        barPct: level, barW: 480, barColor: mix(PAL.gold, PAL.red, drainK),
      });
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        fr.line(W / 2 + i * 165, 265, W / 2 + i * 42, 340, { w: 2.5, color: PAL.goldLo, a: 0.4 + 0.5 * drainK });
      }
    });
  }

  /* Scene 5 (B07-B11): Garrett Hardin Village Pasture — Private Profit (+100%) vs Shared Cost (1/N) */
  function drawB07to11(fr, t, a, b07, b09, b10, b11) {
    const ruinK = ss(t, b11.a, b11.b - 0.3);
    const sheepCnt = Math.round(lerp(100, 240, ruinK));
    fr.g({ a }, () => {
      K.citation(fr, 'Garrett Hardin · Science (1968)', L('公共牧场寓言', 'Hardin Pasture Parable'), 'PRIVATE GAIN VS SOCIAL COST', a);
      fr.text(ruinK > 0.3
        ? L('每户抢着拼命加羊 → 草地啃秃成荒漠，全村羊群饿死', 'Every Herder Adds Sheep → Grass Dies, Whole Herd Starves')
        : L('草量极限 100 只羊 · 每位牧民心里的算盘：', "Capacity: 100 Sheep · Each Herder's Math:"),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: ruinK > 0.3 ? PAL.red : PAL.goldHi });

      fr.line(W / 2, 250, W / 2, 610, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 445, '+100%', L('多放 1 只羊卖钱：收益全归我自己', '+1 Sheep Profit: 100% Mine'), {
        size: 106, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, badge: L('赚', '+'),
      });
      K.nakedMetric(fr, 1380, 445, '1 / 30', L('草地被啃坏一点：全村三十户均摊', 'Overgrazing Cost: Split 30 Ways'), {
        size: 106, labelSize: 26, color: PAL.red, accent: PAL.red, badge: L('摊', '%'),
      });
      fr.text(L(`牧场现存羊数：${sheepCnt} 只（承载极限：100 只）`, `Herd Size: ${sheepCnt} Sheep (Sustainable Limit: 100)`), W / 2, 680, {
        font: 'serifm', size: isEn ? 28 : 32, color: ruinK > 0.2 ? PAL.red : PAL.gold,
      });
    });
  }

  /* Scene 6 (B12-B16): Metered Parking & Clear Ownership Boundaries */
  function drawB12to16(fr, t, a, b12, b15, b16) {
    const fixK = ss(t, b15.a, b16.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(1360, 450, 220 + pulse * 20, PAL.gold, 0.16 * fixK);
      fr.text(L('保护公共资源从不靠喊口号 · 而是让每个人付清自己那份代价', 'Signs Never Save Commons · Make Every User Feel the True Cost'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });
      fr.line(W / 2, 250, W / 2, 680, { w: 1.4, color: PAL.faint });

      K.nakedMetric(fr, 540, 470, L('靠标语觉悟', 'Polite Signs'), L('属于所有人 = 没一个人真正爱惜', 'Owned by all = Cared for by none'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: 25, color: PAL.red, accent: PAL.red, badge: L('乱', '!'),
      });

      // Right: Bespoke Parking Meter Silhouette + Clear Boundaries
      fr.g({ at: [1380, 440] }, () => {
        fr.line(0, 120, 0, -20, { w: 6, color: PAL.goldLo });
        fr.arc(0, -45, 55, Math.PI, 0, { fill: '#1C1309', color: PAL.goldHi, w: 3 });
        fr.rect(-55, -45, 110, 45, { fill: '#1C1309', color: PAL.goldHi, w: 3 });
        fr.text(L('¥/h 计费', '$/hr'), 0, -35, { font: 'serifm', size: isEn ? 24 : 22, color: PAL.goldHi });
        fr.text(L('明确产权 · 按量计费', 'Clear Ownership · Usage Pricing'), 0, 165, { font: 'serifm', size: isEn ? 26 : 30, color: PAL.goldHi });
      });

      if (fixK > 0.5) {
        K.stampSeal(fr, 1545, 260, L(['产', '权', '边', '界'], ['RU', 'LE']), (fixK - 0.5) * 2, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '公地悲剧',
      enTitle: 'Tragedy of the Commons',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '公地悲剧',
      exportEn: 'Tragedy_of_the_Commons',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b07 = bt('B07'), b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11');
      const b12 = bt('B12'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b07.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b07.a - 0.15, b12.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b12.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to06(fr, t, a4, b04, b05, b06);
      if (a5 > 0.01) drawB07to11(fr, t, a5, b07, b09, b10, b11);
      if (a6 > 0.01) drawB12to16(fr, t, a6, b12, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 2.4, 'stamp', { gain: 0.7 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a, 'thud', { gain: 0.65 });
      fr.sfx(b11.a, 'thud', { gain: 0.75 });
      fr.sfx(b16.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
