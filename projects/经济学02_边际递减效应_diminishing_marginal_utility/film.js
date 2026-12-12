/* 《边际递减效应》(经济学生活化系列 02 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.80, zh: '为什么第一口最香，吃到第十口却{!想吐}？', en: 'Why does bite one taste like heaven, and the tenth {!feel awful}?' },
    { id: 'B02', a: 4.05, b: 9.80, zh: '刷了三小时短视频，手机越刷越沉，心里却反而越{!空虚}。', en: 'Three hours of scrolling leaves you feeling {!emptier}.' },
    { id: 'B03', a: 10.05, b: 15.80, zh: '大脑正在偷偷对重复的快乐打折，经济学叫这{边际递减效应}。', en: 'Your brain discounts repeated pleasure: {Diminishing Marginal Utility}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('第一口的惊喜', 'First-Bite Thrill') },
    { t: bt('B03').a, no: '02', zh: L('边际递减效应', 'Diminishing Utility') },
    { t: bt('B04').a, no: '03', zh: L('炸鸡与五杯水曲线', 'Chicken & Water Curves') },
    { t: bt('B08').a, no: '04', zh: L('水与钻石悖论', 'Diamond-Water Paradox') },
    { t: bt('B14').a, no: '05', zh: L('留出八分饱余韵', 'Stop at 80% Full') },
  ];

  /* Scene 1 (B01): Large center dual contrast — Bite #1 (+100) vs Bite #10 (-20) */
  function drawB01(fr, t, a, b01) {
    const k1 = E.out3(seg(t, b01.a + 0.1, b01.a + 1.0));
    const k2 = E.out3(seg(t, b01.a + 1.15, b01.a + 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 720, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, '+100', L('第 1 口 · 极致满足', '1st Bite · Peak Joy'), {
        color: PAL.goldHi, accent: PAL.gold, size: 118, labelSize: 28, badge: '1', barPct: k1, barW: 320, barColor: PAL.gold, a: k1,
      });
      if (k2 > 0.02) {
        K.nakedMetric(fr, 1380, 480, '-20', L('第 10 口 · 腻到想吐', '10th Bite · Feels Awful'), {
          color: PAL.red, accent: PAL.red, size: 118, labelSize: 28, badge: '10', barPct: k2 * 0.25, barW: 320, barColor: PAL.red, a: k2,
        });
      }
    });
  }

  /* Scene 2 (B02): Smartphone silhouette + 5 Dopamine feedback bars draining over 3h scroll */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const step = clamp(lt / Math.max(1.5, b02.b - b02.a - 0.6), 0, 1) * 5;
    fr.g({ a }, () => {
      fr.text(L('刷短视频 3 小时 · 每半小时新增快乐电量', '3-Hour Scroll · Marginal Joy per Half-Hour'), W / 2, 205, { font: 'serifm', size: isEn ? 30 : 34, track: 3, color: PAL.dim });
      for (let i = 0; i < 5; i++) {
        const bx = 460 + i * 250;
        const lit = clamp(1 - Math.max(0, step - i) * 0.88, 0.14, 1);
        const barH = lerp(290, 46, i / 4);
        const col = i < 2 ? PAL.goldHi : (i < 4 ? PAL.goldLo : PAL.red);
        fr.line(bx, 585, bx, 585 - barH, { w: 38, color: col, a: lit, glow: lit > 0.5 ? 16 : 0, glowColor: col });
        fr.text(L(`第 ${i + 1} 轮`, `Round ${i + 1}`), bx, 635, { font: 'serifr', size: 24, color: PAL.dim });
      }
      fr.text(L('重复越多 · 新增快感越接近零', 'More Repetition · Added Joy Drops Near Zero'), W / 2, 715, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.red, a: ss(lt, 1.8, 3.0) });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'DIMINISHING UTILITY';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · GOSSEN FIRST LAW',
      zh: L('边际递减', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('为什么第一口最香 · 重复越多越打折', 'First Bite Peaks · Repeats Fade'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Entwicklung der Gesetze des menschlichen Verkehrs (1854)', L('戈森第一定律', "Gossen's First Law"), 'DIMINISHING MARGINAL UTILITY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B06): Enlarged 10-step Fried Chicken Marginal Utility Curve */
  function drawB04to06(fr, t, a, b04, b06) {
    const prog = clamp((t - b04.a) / Math.max(4, b06.b - b04.a - 0.8), 0, 1);
    const shown = Math.floor(prog * 10) + 1;
    const vals = [100, 76, 56, 40, 26, 15, 7, 2, -4, -12];
    const baseLine = 565;
    const x0 = 330, x1 = 1590;
    const pts = [];

    fr.g({ a }, () => {
      fr.text(L('每多吃 1 块炸鸡的新增满足感（边际效用曲线）', 'Extra Joy per Fried Chicken Bite (Marginal Utility)'), W / 2, 195, { font: 'serifm', size: isEn ? 30 : 34, track: 2, color: PAL.goldHi });
      fr.line(x0 - 40, baseLine, x1 + 40, baseLine, { w: 1.8, color: PAL.faint });
      fr.text(L('0 满足感临界线', '0-Joy Line'), x0 - 52, baseLine, { font: 'serifr', size: 20, color: PAL.mute, align: 'r' });

      for (let i = 0; i < 10; i++) {
        const cx = lerp(x0, x1, i / 9);
        const val = vals[i];
        const py = baseLine - val * 2.55;
        pts.push([cx, py]);
        if (i < shown) {
          const isNeg = val < 0;
          const col = isNeg ? PAL.red : mix(PAL.goldHi, PAL.goldLo, i / 7);
          fr.line(cx, baseLine, cx, py, { w: 18, color: col, glow: i === 0 ? 16 : 0, glowColor: col });
          fr.text(`${i + 1}`, cx, baseLine + 36, { font: 'mono', size: 24, color: PAL.dim });
          if (i === 0 || i === 4 || i === 9) {
            fr.text(val > 0 ? `+${val}` : `${val}`, cx, py + (isNeg ? 32 : -32), { font: 'mono', size: 24, color: col });
          }
        }
      }
      if (shown >= 2) {
        K.luminaBranch(fr, pts, prog, { color: PAL.goldHi, w: 3 });
      }
      if (t >= b06.a) {
        K.stampSeal(fr, 1460, 290, L(['边', '际', '递', '减'], ['FA', 'DE']), ss(t, b06.a, b06.a + 0.7), { hw: 38 });
      }
    });
  }

  /* Scene 5 (B07): Five Sculpted Water Glasses showing Thirst -> Overload */
  function drawB07(fr, t, a, b07) {
    const lt = Math.max(0, t - b07.a);
    const active = Math.floor(clamp(lt / Math.max(2, b07.b - b07.a - 0.5), 0, 1) * 5) + 1;
    const labels = isEn
      ? ['1st · Saves You', '2nd · Quenches', '3rd · Plain', '4th · Heavy', '5th · Burden']
      : ['第 1 杯·救命', '第 2 杯·解渴', '第 3 杯·平淡', '第 4 杯·发撑', '第 5 杯·负担'];
    const scores = ['+100%', '+60%', '+22%', '+3%', '-25%'];
    fr.g({ a }, () => {
      fr.text(L('喝水测试：同样一杯水，第 5 杯变成胃部负担', 'Water Test: Same Glass, Yet the 5th Hurts'), W / 2, 200, { font: 'serifm', size: isEn ? 32 : 34, color: PAL.goldHi });
      for (let i = 0; i < 5; i++) {
        const gx = 370 + i * 295;
        const gy = 455;
        const lit = i < active;
        const col = i === 4 ? PAL.red : mix(PAL.goldHi, PAL.goldLo, i / 3);
        const alpha = lit ? 1 : 0.22;
        fr.g({ at: [gx, gy], a: alpha }, () => {
          fr.poly([[-44, -85], [44, -85], [32, 85], [-32, 85]], { close: true, fill: '#120C07', color: col, w: 2.5 });
          // Fill level inside tumbler
          fr.poly([[-38, -28], [38, -28], [29, 80], [-29, 80]], { close: true, fill: col, fa: 0.42 });
          fr.text(scores[i], 0, -125, { font: 'latinm', size: 36, color: col });
          fr.text(labels[i], 0, 125, { font: 'serifm', size: 22, color: lit ? PAL.ink : PAL.mute });
        });
      }
    });
  }

  /* Scene 6 (B08-B13): Adam Smith Diamond-Water Paradox */
  function drawB08to13(fr, t, a, b08, b11, b12, b13) {
    const revRule = ss(t, b11.a, b11.a + 1.0);
    const hlWater = ss(t, b12.a, b12.a + 0.8);
    const hlDia = ss(t, b13.a, b13.a + 0.8);
    const glint = 0.5 + 0.5 * Math.sin(t * 3.0);

    fr.g({ a }, () => {
      K.citation(fr, 'Adam Smith · Wealth of Nations (1776)', L('水与钻石悖论', 'Diamond-Water Paradox'), 'PARADOX OF VALUE', a);
      fr.text(revRule > 0.3
        ? L('决定价格的不是总价值，而是多一单位的新增惊喜', 'Price Tracks Marginal Thrill, Not Total Usefulness')
        : L('两百年前的经济谜题：为什么救命的水比钻石便宜？', 'A 200-Year Puzzle: Why Is Vital Water Cheaper Than Diamonds?'),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });
      fr.line(W / 2, 245, W / 2, 740, { w: 1.4, color: PAL.faint });

      // Left: Water Pitcher & Abundant Droplets -> Cheap
      const lx = 540;
      fr.g({ at: [lx, 395], a: 0.6 + 0.4 * hlWater }, () => {
        // Stylized droplet + wavy surface pools
        fr.poly([[0, -76], [42, -4], [38, 34], [0, 56], [-38, 34], [-42, -4]], {
          close: true, fill: '#1A2429', color: '#84B6D9', w: 2.5, glow: 12, glowColor: '#84B6D9',
        });
        for (let r = 0; r < 3; r++) {
          fr.ellipse(0, 74 + r * 14, 96 - r * 20, 9, { color: '#648CA8', w: 1.4, a: 0.5 });
        }
      });
      K.nakedMetric(fr, lx, 625, L('白菜价', 'Near Free'), L('供应极充沛 · 多一杯新增满足 ≈ 0', 'Abundant Supply · Extra Glass ≈ 0 Joy'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: isEn ? 23 : 25, color: PAL.dim, accent: PAL.faint, badge: L('水', '-'),
      });

      // Right: Sparkling Cut Diamond -> Sky-High Price
      const rx = 1380;
      fr.glow(rx, 385, 175 + glint * 20, PAL.gold, 0.16 * (0.4 + 0.6 * hlDia));
      fr.g({ at: [rx, 385], a: 0.6 + 0.4 * hlDia }, () => {
        fr.poly([[-55, -35], [55, -35], [88, 0], [0, 82], [-88, 0]], {
          close: true, fill: '#2B1F0A', color: PAL.goldHi, w: 2.8, glow: 14, glowColor: PAL.gold,
        });
        fr.line(-88, 0, 88, 0, { w: 1.6, color: PAL.goldHi });
        fr.line(-55, -35, -32, 0, { w: 1.4, color: PAL.gold });
        fr.line(55, -35, 32, 0, { w: 1.4, color: PAL.gold });
        fr.line(-32, 0, 0, 82, { w: 1.4, color: PAL.gold });
        fr.line(32, 0, 0, 82, { w: 1.4, color: PAL.gold });
      });
      K.nakedMetric(fr, rx, 625, L('天价', 'Sky-High'), L('手里 0 颗 · 第 1 颗惊喜拉到顶点', 'Zero on Hand · First Diamond Peaks'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 72 : 86, labelSize: isEn ? 23 : 25, color: PAL.goldHi, accent: PAL.gold, badge: L('钻', '$'),
      });
    });
  }

  /* Scene 7 (B14-B18): 80% Sweet Spot Vessel vs Overflow Burnout + Closing Lesson */
  function drawB14to18(fr, t, a, b14, b16, b17, b18) {
    const overK = ss(t, b14.a + 0.2, b14.b);
    const pauseK = ss(t, b17.a, b17.a + 1.0);
    const endK = ss(t, b18.a, b18.a + 1.0);
    const sway = Math.sin(t * 2.1) * 4;

    fr.g({ a }, () => {
      fr.text(pauseK > 0.3
        ? L('懂得在八分饱停手，把热情分给新鲜体验', 'Stop at 80% Full · Save Energy for Fresh Experiences')
        : L('无节制重复与过劳，是毁掉快乐最快的方式', 'Endless Repetition & Overwork Kill Joy Fastest'),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      // Left vessel: Overflowing burnout (120% spilling crimson)
      const lx = 550;
      fr.g({ at: [lx, 440] }, () => {
        fr.rect(-92, -110, 184, 210, { r: 12, fill: '#190A08', color: PAL.red, w: 2.5, a: 0.85 });
        fr.rect(-86, lerp(-40, -104, overK), 172, lerp(134, 198, overK), { r: 8, fill: PAL.red, fa: 0.45 });
        fr.text(L('120% 麻木过载', '120% Burnout'), 0, 145, { font: 'serifm', size: 28, color: PAL.red });
      });

      // Right vessel: Golden 80% Sweet Spot with breathing headroom
      const rx = 1370;
      fr.glow(rx, 440, 190 + sway * 3, PAL.gold, 0.18 * (0.4 + 0.6 * pauseK));
      fr.g({ at: [rx, 440] }, () => {
        fr.rect(-92, -110, 184, 210, { r: 12, fill: '#140E08', color: PAL.goldHi, w: 2.8 });
        fr.rect(-86, -54, 172, 148, { r: 8, fill: PAL.gold, fa: 0.42 });
        fr.line(-108, -54, 108, -54, { w: 2, dash: [6, 6], color: PAL.goldHi });
        fr.text(L('80% 八分饱黄金区', '80% Sweet Spot'), 0, 145, { font: 'serifm', size: 28, color: PAL.goldHi });
        fr.text(L('预留惊喜空间', 'Room to Breathe'), 0, -82, { font: 'serifr', size: isEn ? 18 : 22, color: PAL.goldHi });
      });

      if (endK > 0.05) {
        K.nakedMetric(fr, W / 2, 710, L('为下一次心动留出位置', 'Save Room for Your Next Thrill'), 'Every deliberate pause preserves first-bite joy', {
          font: isEn ? 'latinm' : 'serif', size: isEn ? 38 : 46, labelSize: 20, color: PAL.goldHi, accent: PAL.gold, a: endK,
        });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '边际递减效应',
      enTitle: 'Diminishing Marginal Utility',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '边际递减效应',
      exportEn: 'Diminishing_Marginal_Utility',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b06 = bt('B06'), b07 = bt('B07'), b08 = bt('B08');
      const b11 = bt('B11'), b12 = bt('B12'), b13 = bt('B13');
      const b14 = bt('B14'), b16 = bt('B16'), b17 = bt('B17'), b18 = bt('B18');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b07.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b07.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b08.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a7 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to06(fr, t, a4, b04, b06);
      if (a5 > 0.01) drawB07(fr, t, a5, b07);
      if (a6 > 0.01) drawB08to13(fr, t, a6, b08, b11, b12, b13);
      if (a7 > 0.01) drawB14to18(fr, t, a7, b14, b16, b17, b18);

      fr.sfx(b01.a + 0.15, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.2, 'tock', { gain: 0.6 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a, 'stamp', { gain: 0.7 });
      fr.sfx(b07.a + 0.2, 'tick', { gain: 0.6 });
      fr.sfx(b11.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b17.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
