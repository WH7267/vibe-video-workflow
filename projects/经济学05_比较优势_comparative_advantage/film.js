/* 《比较优势》(经济学生活化系列 05 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.60, zh: '样样都比别人强，为什么还要{花钱请人干}？', en: 'If you beat everyone at everything, why still {pay someone else}?' },
    { id: 'B02', a: 3.85, b: 9.80, zh: '用精密外科手术刀去削土豆皮，看着很快，每切一刀都在{!巨亏}。', en: 'Peeling potatoes with a surgical scalpel burns {!hidden fortune}.' },
    { id: 'B03', a: 10.05, b: 15.80, zh: '全能亲力亲为反而亏钱，经济学叫这{比较优势}。', en: 'Doing it all yourself loses money: {Comparative Advantage}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('手术刀与土豆', 'Scalpel vs. Potato') },
    { t: bt('B03').a, no: '02', zh: L('比较优势', 'Comparative Advantage') },
    { t: bt('B04').a, no: '03', zh: L('律师与秘书账本', 'Lawyer & Assistant') },
    { t: bt('B08').a, no: '04', zh: L('李嘉图英葡贸易', 'Ricardo Trade Model') },
    { t: bt('B13').a, no: '05', zh: L('把长板捅破天', 'Maximize Your Edge') },
  ];

  /* Scene 1 (B01): Large S-Grade All-Star Badge facing delegation paradox */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      K.giltCoin(fr, 540, 445, 118, { a: k });
      fr.text(L('全能 S 级', 'S-Rank Pro'), 540, 447, { font: 'serifm', size: isEn ? 32 : 38, color: '#2B1D0A', a: k });
      fr.text(L('主业 · 杂活全领先所有人', 'Best at core work & chores alike'), 540, 610, { font: 'serifr', size: isEn ? 24 : 28, color: PAL.dim, a: k });

      K.luminaBranch(fr, [[690, 445], [960, 445]], k, { color: PAL.gold, w: 3, keepHead: true });
      K.nakedMetric(fr, 1340, 465, L('为何还外包？', 'Why Delegate?'), L('越全能 · 越要学会放手', 'Top talent still needs to let go'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 84, labelSize: 28, color: PAL.red, accent: PAL.red, a: ss(t, b01.a + 0.8, b01.a + 1.8),
      });
    });
  }

  /* Scene 2 (B02): Surgical scalpel peeling potato -> burning ¥2,000/h gold */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const cutK = E.out2(seg(lt, 0.3, 2.5));
    fr.g({ a }, () => {
      fr.text(L('用精密外科手术刀去削土豆皮', 'Peeling Potatoes With a Surgical Scalpel'), W / 2, 205, { font: 'serifm', size: 34, color: PAL.dim });
      const sx = lerp(380, 590, cutK);
      fr.poly([[sx, 430], [sx + 195, 402], [sx + 250, 424], [sx, 448]], { close: true, color: PAL.goldHi, w: 3, fill: '#2B2214' });
      fr.text(L('手术台黄金时薪：¥2,000/h', 'Surgical Hour Value: ¥2,000/h'), 560, 545, { font: 'serifr', size: isEn ? 24 : 28, color: PAL.gold });

      fr.line(860, 435, 1020, 435, { w: 2.5, dash: [8, 6], color: PAL.red });
      K.nakedMetric(fr, 1360, 475, L('-95% 产值', '-95% Value'), L('省了菜刀工夫 · 亏光手术台黄金时间', 'Saved a paring knife · Burned surgical hours'), {
        size: isEn ? 92 : 108, labelSize: isEn ? 24 : 26, color: PAL.red, accent: PAL.red, badge: L('亏', '-'), a: ss(lt, 0.8, 2.1),
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'COMPARATIVE ADVANTAGE';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · INTERNATIONAL TRADE',
      zh: L('比较优势', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('高手从不补短板 · 只把最锋利的长板捅破天', 'Sharpen Your Highest-Value Edge'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Principles of Political Economy and Taxation (1817)', L('大卫·李嘉图', 'David Ricardo'), 'COMPARATIVE ADVANTAGE', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Lawyer (¥2000/h) vs Assistant (¥100/h) clean math */
  function drawB04to07(fr, t, a, b04, b05, b06, b07) {
    const showAsk = ss(t, b05.a, b05.a + 0.8);
    const showMath = ss(t, b06.a + 0.2, b06.a + 1.5);
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 575, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 430, '¥ 2,000 / h', L('金牌律师接案产值（打字也更快）', 'Top Lawyer Billable Hour (Also Types 2× Faster)'), {
        size: 102, labelSize: isEn ? 22 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('律', '$'), a,
      });
      if (showAsk > 0.02) {
        K.nakedMetric(fr, 1380, 430, '¥ 100 / h', L('专业秘书打字时薪', 'Assistant Typing Rate'), {
          size: 102, labelSize: 26, color: PAL.dim, accent: PAL.goldLo, badge: L('秘', 'A'), a: showAsk,
        });
      }
      if (showMath > 0.02) {
        fr.text(L('若自己打字 1 小时：省 ¥100 − 少接案 ¥2,000 = 净亏 ¥1,900', 'Type 1 hr yourself: Save ¥100 − Lose ¥2,000 case = Net Loss ¥1,900'), W / 2, 655, {
          font: 'serifm', size: isEn ? 28 : 34, color: PAL.red, a: showMath, glow: 12, glowColor: PAL.red,
        });
        K.stampSeal(fr, 1520, 260, L(['必', '须', '外', '包'], ['HI', 'RE']), ss(t, b07.a, b07.a + 0.7), { hw: 38 });
      }
    });
  }

  /* Scene 5 (B08-B12): David Ricardo 1817 England-Portugal Wine & Cloth Model */
  function drawB08to12(fr, t, a, b08, b11, b12) {
    const tradeK = ss(t, b12.a, b12.a + 1.2);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);

    fr.g({ a }, () => {
      K.citation(fr, 'David Ricardo · On the Principles (1817)', L('英葡葡萄酒与呢绒贸易模型', 'England–Portugal Wine & Cloth'), 'RICARDO TRADE MODEL', a);
      fr.text(tradeK > 0.3
        ? L('各取相对最划算的一项专注生产 + 互相交换 → 总量双双变多！', 'Specialize & Trade → Both Nations End Up With More Wine & Cloth!')
        : L('1817 李嘉图模型：就算葡萄牙样样效率更高，为什么还跟英国换？', '1817 Ricardo Model: Even If Portugal Is Faster at Both, Why Trade?'),
        W / 2, 195, { font: 'serifm', size: isEn ? 26 : 30, color: PAL.goldHi });

      // Left: Portugal Wine Goblet (Focused on Wine)
      const lx = 540;
      fr.g({ at: [lx, 420] }, () => {
        fr.poly([[-55, -80], [55, -80], [32, -8], [-32, -8]], { close: true, fill: '#3A110C', color: PAL.goldHi, w: 2.5 });
        fr.line(0, -8, 0, 58, { w: 4, color: PAL.gold });
        fr.line(-44, 58, 44, 58, { w: 4, color: PAL.gold });
        fr.text(L('葡萄牙 · 专攻酿葡萄酒', 'Portugal · Focus on Wine'), 0, 115, { font: 'serifm', size: 28, color: PAL.goldHi });
        fr.text(tradeK > 0.3 ? L('酒与布总拥有量 ↑', 'Total Wine & Cloth ↑') : L('酿酒代价最低', 'Biggest Edge in Wine'), 0, 158, { font: 'serifr', size: 24, color: PAL.gold });
      });

      // Exchange arc arrows in center
      fr.glow(W / 2, 420, 110 + pulse * 16, PAL.gold, 0.16 * (0.4 + 0.6 * tradeK));
      K.luminaBranch(fr, [[760, 390], [1160, 390]], 0.3 + 0.7 * tradeK, { color: PAL.goldHi, w: 3, keepHead: true });
      K.luminaBranch(fr, [[1160, 450], [760, 450]], 0.3 + 0.7 * tradeK, { color: PAL.gold, w: 3, keepHead: true });
      fr.text(L('专业分工 · 互换贸易', 'Specialize & Trade'), W / 2, 330, { font: 'serifm', size: 26, color: PAL.goldHi, a: 0.4 + 0.6 * tradeK });

      // Right: England Woven Cloth Bolt (Focused on Cloth)
      const rx = 1380;
      fr.g({ at: [rx, 420] }, () => {
        fr.rect(-68, -62, 136, 98, { r: 8, fill: '#1A130C', color: PAL.goldHi, w: 2.5 });
        for (let k = -40; k <= 40; k += 20) {
          fr.line(k, -56, k, 30, { w: 1.5, color: PAL.goldLo });
        }
        fr.line(-62, -14, 62, -14, { w: 1.5, color: PAL.goldLo });
        fr.text(L('英国 · 专攻织呢绒布', 'England · Focus on Cloth'), 0, 115, { font: 'serifm', size: 28, color: PAL.goldHi });
        fr.text(tradeK > 0.3 ? L('酒与布总拥有量 ↑', 'Total Wine & Cloth ↑') : L('织布相对更划算', 'Lower Cost in Cloth'), 0, 158, { font: 'serifr', size: 24, color: PAL.gold });
      });
    });
  }

  /* Scene 6 (B13-B17): Push Sharpest Long Plate vs Outsource Low-Value Chores */
  function drawB13to17(fr, t, a, b13, b16, b17) {
    const liftK = E.out3(ss(t, b13.a + 0.2, b13.b));
    const endK = ss(t, b16.a, b17.a + 0.8);
    fr.g({ a }, () => {
      fr.text(L('别在低价值杂活里盲目“勤奋” · 把长板捅破天花板', 'Stop Grinding on Low-Value Chores · Push Your Edge Skyward'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 34, color: PAL.goldHi });
      // Bar chart where 4 small chores are delegated and 1 tall gold pillar shoots skyward
      for (let i = 0; i < 4; i++) {
        const bx = 450 + i * 145;
        fr.rect(bx - 32, 490, 64, 140, { r: 6, fill: '#140E09', color: PAL.faint, w: 2 });
      }
      fr.text(L('低价值琐事 → 外包 / 工具代劳', 'Low-Value Chores → Delegate / Automate'), 668, 675, { font: 'serifm', size: isEn ? 22 : 26, color: PAL.mute });

      // Towering golden long plate breaking ceiling line
      const px = 1320;
      fr.line(1100, 390, 1540, 390, { w: 1.6, dash: [8, 8], color: PAL.faint });
      const topY = lerp(500, 260, liftK);
      fr.rect(px - 52, topY, 104, 630 - topY, { r: 8, fill: '#3A2810', color: PAL.goldHi, w: 3, glow: 18, glowColor: PAL.gold });
      fr.text(L('你的最高产值核心战区', 'Your Highest-Value Arena'), px, 675, { font: 'serifm', size: isEn ? 24 : 28, color: PAL.goldHi });

      if (endK > 0.05) {
        K.stampSeal(fr, 1530, 270, L(['长', '板', '破', '局'], ['ED', 'GE']), endK, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '比较优势',
      enTitle: 'Comparative Advantage',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '比较优势',
      exportEn: 'Comparative_Advantage',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b07 = bt('B07');
      const b08 = bt('B08'), b11 = bt('B11'), b12 = bt('B12');
      const b13 = bt('B13'), b16 = bt('B16'), b17 = bt('B17');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b08.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b05, b06, b07);
      if (a5 > 0.01) drawB08to12(fr, t, a5, b08, b11, b12);
      if (a6 > 0.01) drawB13to17(fr, t, a6, b13, b16, b17);

      fr.sfx(b01.a + 0.2, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.2, 'stamp', { gain: 0.7 });
      fr.sfx(b12.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b16.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
