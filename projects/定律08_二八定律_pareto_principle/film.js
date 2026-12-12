/* 《二八定律》(14 大定律系列 08 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '手机装了几十个软件，为什么每天真打开的永远只有{两三个}？', en: 'Dozens of apps on your phone—why open the same {three or four} daily?' },
    { id: 'B02', a: 4.35, b: 10.60, zh: '衣柜挂满二十件衣服常穿四件；努力亦然，八成汗水其实{!几乎白费}。', en: 'Twenty outfits, four worn—just like {!80% of hustle} barely counts.' },
    { id: 'B03', a: 10.85, b: 15.80, zh: '八成结果只来自两成关键动作，这铁律叫{二八定律}。', en: '80% of outcomes come from 20% of key moves: {The Pareto Principle}.', big: 1 },
    { id: 'B04', a: 16.05, b: 21.40, zh: '1896 年，意大利经济学家帕累托先在{自家花园}发现奇特规律。', en: 'In 1896, Vilfredo Pareto noticed a strange pattern in {his garden}.' },
    { id: 'B05', a: 21.65, b: 26.80, zh: '约八成豌豆粒竟来自两成{饱满豆荚}；其余八成瘦瘪豆荚只结两成。', en: 'Roughly {80% of peas} came from {20% of plump pods}; 80% skinny pods yielded little.' },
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
    { t: 0,           no: '01', zh: L('闲置的大多数', 'The Idle Majority') },
    { t: bt('B03').a, no: '02', zh: L('二八定律', 'Pareto Principle') },
    { t: bt('B04').a, no: '03', zh: L('饱满豆荚 vs 土地账本', 'Plump Pods & Land Ledger') },
    { t: bt('B08').a, no: '04', zh: L('低水平勤奋', 'Low-Value Hustle') },
    { t: bt('B14').a, no: '05', zh: L('减法聚焦 20%', 'Subtract & Focus 20%') },
  ];

  /* Scene 1 (B01): 20 app grid where 16 stay dark and only 4 glow bright */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 2.0));
    fr.g({ a }, () => {
      fr.text(L('手机里的 20 个常用软件 · 真实使用率', '20 Apps on Your Phone · Real Daily Usage'), W / 2, 215, { font: 'serifm', size: 32, color: PAL.dim });
      for (let i = 0; i < 20; i++) {
        const col = i % 5, row = Math.floor(i / 5);
        const ax = W / 2 - 220 + col * 110;
        const ay = 305 + row * 85;
        const isActive = i < 4;
        fr.rect(ax - 32, ay - 26, 64, 52, {
          r: 12, color: isActive ? PAL.goldHi : PAL.faint, w: isActive ? 2.6 : 1.2,
          fill: isActive ? '#261B0A' : '#0E0A07', glow: isActive ? 14 * k : 0, glowColor: PAL.gold,
        });
      }
      fr.text(L('80% 几乎闲置 · 仅 20% 天天打开', '80% Sit Idle · Only 20% Opened Daily'), W / 2, 635, { font: 'serifm', size: 28, color: PAL.goldHi, a: k });
    });
  }

  /* Scene 2 (B02): 80% effort wasted vs 20% high-leverage yield */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = E.out3(seg(lt, 0.3, 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 660, { w: 1.2, color: PAL.faint });
      K.nakedMetric(fr, W / 2 - 330, 445, '80%', L('低价值重复忙碌 · 产出极微', 'Low-Value Busywork · Tiny Yield'), {
        color: PAL.red, accent: PAL.red, badge: L('忙', '-'), barPct: 0.8 * k, barColor: PAL.red, a,
      });
      K.nakedMetric(fr, W / 2 + 330, 445, '20%', L('关键动作 · 产出占绝大部分', 'Key Moves · Drive Most Results'), {
        color: PAL.goldHi, accent: PAL.gold, badge: L('核', '+'), barPct: 0.2 * k, barColor: PAL.goldHi, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'PARETO PRINCIPLE';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · POWER LAW',
      zh: L('二八定律', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('真正的高效 · 是只做最值钱的那 20%', 'DO ONLY THE 20% THAT TRULY PAYS OFF'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, "Cours d'économie politique (1896)", L('维尔弗雷多·帕累托', 'Vilfredo Pareto'), '80 / 20 RULE', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Plump 20% Pea Pods vs Skinny 80% Pods + National Land Ledger */
  function drawB04to07(fr, t, a, b04, b05, b06, b07) {
    const open = clamp((t - b05.a) / 2.0, 0.35, 1);
    const taxK = ss(t, b06.a, b07.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      K.citation(fr, 'Vilfredo Pareto (1896) · Power Law', L('帕累托观察记录', "Pareto's Field Notes"), 'PLUMP PODS & LAND LEDGER', a);
      fr.text(taxK > 0.35
        ? L('查全国税收与土地账本：20% 人口稳握 80%+ 土地财富', 'National Tax & Land Ledgers: 20% Held 80%+ of All Wealth')
        : L('两成最饱满豌豆荚剥出八成豌豆 · 其余八成瘦瘪豆荚只结两成', '20% Plump Pea Pods Yielded 80% of Peas · 80% Skinny Pods Yielded Little'),
        W / 2, 195, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi });

      if (taxK < 0.35) {
        // 10 Pea Pods: 2 plump golden pods packed with peas vs 8 skinny thin pods
        for (let i = 0; i < 10; i++) {
          const px = 420 + i * 120;
          const isPlump = i < 2;
          const rx = isPlump ? 36 : 14;
          const ry = isPlump ? 74 : 46;
          fr.ellipse(px, 415, rx, ry, {
            color: isPlump ? PAL.goldHi : PAL.faint, w: isPlump ? 3 : 1.5,
            fill: isPlump ? '#2B1D0A' : '#0E0A07',
          });
          if (isPlump) {
            for (let p = 0; p < 4; p++) {
              fr.circle(px, 372 + p * 28, 10, { fill: PAL.goldHi, glow: 10 + pulse * 4, glowColor: PAL.gold, a: open });
            }
          } else {
            fr.circle(px, 415, 4, { fill: PAL.mute, a: 0.65 });
          }
        }
        fr.text(L('2 颗饱满豆荚 → 80% 豌豆', '2 Plump Pods → 80% Peas'), 480, 535, { font: 'serifm', size: 24, color: PAL.goldHi });
        fr.text(L('8 颗瘦瘪豆荚 → 仅 20%', '8 Skinny Pods → Only 20%'), 1180, 535, { font: 'serifm', size: 24, color: PAL.dim });
      } else {
        K.nakedMetric(fr, 560, 480, L('20% 人口', '20% People'), L('稳握全国八成以上土地与财富', 'Held Over 80% of Land & Wealth'), {
          font: isEn ? 'latinm' : undefined, size: isEn ? 64 : 86, labelSize: isEn ? 24 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('富', '$'), barPct: 0.2, barColor: PAL.goldHi, a,
        });
        K.nakedMetric(fr, 1360, 480, L('80%+ 财富', '80%+ Wealth'), L('冷酷幂律不等式从不平均分布', 'A Ruthless Power-Law Distribution'), {
          font: isEn ? 'latinm' : undefined, size: isEn ? 64 : 86, labelSize: isEn ? 24 : 28, color: PAL.red, accent: PAL.red, badge: L('集', '%'), barPct: 0.85, barColor: PAL.red, a: 0.4 + 0.6 * taxK,
        });
      }
    });
  }

  /* Scene 5 (B08-B13): Low-Value Busywork Flood vs Exhausted Core 20% */
  function drawB08to13(fr, t, a, b08, b09, b10, b12) {
    const k = ss(t, b09.a, b12.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      fr.text(L('别用战术上的疯狂忙碌，掩盖战略上的懒惰', 'Never Use Frantic Busyness to Hide Strategic Laziness'), W / 2, 195, { font: 'serifm', size: 32, color: PAL.red });
      fr.line(W / 2, 240, W / 2, 660, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 560, 480, L('80% 精力喂杂事', '80% on Noise'), L('排版笔记 · 回无关消息 · 死抠边角', 'Formatting Notes · Pings · Minor Polish'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 56 : 64, labelSize: isEn ? 23 : 26, color: PAL.red, accent: PAL.red, badge: L('耗', '-'), barPct: 0.8, barColor: PAL.red, a,
      });
      K.nakedMetric(fr, 1360, 480, L('20% 留残羹剩饭', '20% Gets Scraps'), L('决定收入与突破的核心大事反而倦怠', 'Exhausted Scraps for High-Leverage Work'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 56 : 64, labelSize: isEn ? 23 : 26, color: PAL.dim, accent: PAL.dim, badge: L('缺', '!'), barPct: 0.2, barColor: PAL.dim, a: 0.4 + 0.6 * k,
      });
      fr.glow(560, 480, 120 + pulse * 18, PAL.red, 0.12);
    });
  }

  /* Scene 6 (B14-B16): Master of Subtraction — Daily Top 1–2 Tasks at Peak 2 Hours */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const cutK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * cutK);
      fr.text(L('做一回人生“减法大师” · 早晨只圈最值钱的 1–2 件事', 'Master Ruthless Subtraction · Circle 1–2 Top Tasks Every Morning'), W / 2, 195, { font: 'serifm', size: isEn ? 29 : 32, color: PAL.goldHi });

      K.nakedMetric(fr, 560, 480, L('黄金前 2 小时', 'Peak 2 Hours'), L('精力巅峰只攻克那两成核心大事', 'Hit Highest-Leverage 20% at Peak Energy'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 74, labelSize: isEn ? 23 : 26, color: PAL.goldHi, accent: PAL.gold, badge: L('攻', '+'), a,
      });
      K.nakedMetric(fr, 1360, 480, L('放过 80% 杂事', 'Cut 80% Noise'), L('理直气壮做减法 · 核心竞争力才能冒头', 'Drop Busywork Guiltlessly · Real Edge Shines'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 74, labelSize: isEn ? 23 : 26, color: PAL.dim, accent: PAL.goldLo, badge: L('舍', '-'), a: 0.4 + 0.6 * cutK,
      });
      if (cutK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['精', '准', '聚', '焦'], ['80', '20']), (cutK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '二八定律',
      enTitle: 'The Pareto Principle',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '二八定律',
      exportEn: 'Pareto_Principle',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b07 = bt('B07');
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
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b05, b06, b07);
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b09, b10, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.4, 'shimmer', { gain: 0.7 });
      fr.sfx(b09.a, 'tock', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
