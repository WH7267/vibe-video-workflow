/* 《选择瘫痪与快乐透支》(现代心理学系列 04 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '打开外卖软件滑了整整一小时，最后怎么{!饿着肚子睡着}了？', en: 'Scrolled food apps for a full hour—why {!go to bed hungry}?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '每家都想比比，滑着滑着突然精疲力竭直接关手机。', en: 'Comparing endless options until exhaustion hits and you close the app.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '不是你太挑，而是无限选项让大脑直接{!卡死并透支快乐}。', en: 'Infinite choices freeze your brain and {!burn joy upfront}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('滑到饿着睡着', 'Scrolling Hungry') },
    { t: bt('B03').a, no: '02', zh: L('选择瘫痪', 'Choice Overload') },
    { t: bt('B04').a, no: '03', zh: L('艾扬格果酱实验', 'The Jam Study') },
    { t: bt('B08').a, no: '04', zh: L('滑动透支快乐沙漏', 'Draining Joy Hourglass') },
    { t: bt('B14').a, no: '05', zh: L('三选一规则解药', 'Rule of Three') },
  ];

  /* Scene 1 (B01): Food App Scrolling 60 mins -> 0 Orders Placed */
  function drawB01(fr, t, a, b01) {
    const k = clamp((t - b01.a) / Math.max(1.5, b01.b - b01.a - 0.3), 0, 1);
    const mins = Math.round(lerp(1, 60, k));
    fr.g({ a }, () => {
      fr.text(L('外卖软件深夜挑选现场', 'Late-Night Food App Scrolling'), W / 2, 200, { font: isEn ? 'latinm' : 'serifm', size: 34, color: PAL.dim });
      fr.line(W / 2, 260, W / 2, 680, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, `${mins} min`, L('反复对比划了整整一小时', 'Scrolled Endless Menus for 1 Hour'), {
        size: 112, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('刷', '~'), a,
      });
      K.nakedMetric(fr, 1380, 480, L('0 单', '0 Orders'), L('最后关掉手机饿着睡着', 'Locked Phone & Went to Bed Hungry'), {
        font: isEn ? 'latinm' : 'latinl', size: isEn ? 96 : 112, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('饿', '0'), a: ss(k, 0.4, 0.9),
      });
    });
  }

  /* Scene 2 (B02): 12 Option Grid exhausting brain decision energy */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = clamp(lt / 3.0, 0, 1);
    fr.g({ a }, () => {
      fr.text(L('无数备选反复横向对比 · 注意力带宽归零', 'Endless Menu Comparisons · Decision Bandwidth Crashes'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 34, color: PAL.dim });
      for (let i = 0; i < 12; i++) {
        const bx = 360 + (i % 6) * 240;
        const by = 325 + Math.floor(i / 6) * 125;
        fr.rect(bx - 92, by - 40, 184, 80, { r: 10, color: PAL.faint, w: 2, fill: '#120C08' });
        fr.text(L(`备选店 #${i + 1}`, `Option #${i + 1}`), bx, by, { font: isEn ? 'latin' : 'serifr', size: isEn ? 22 : 24, color: PAL.dim });
      }
      K.nakedMetric(fr, W / 2, 625, `${Math.round(lerp(95, 5, k))}%`, L('剩余大脑决策能量', 'Remaining Decision Energy'), {
        size: 86, labelSize: 24, color: PAL.red, accent: PAL.red, barPct: lerp(0.95, 0.05, k), barW: 440, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'CHOICE OVERLOAD';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · PARADOX OF CHOICE',
      zh: L('选择瘫痪', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('选项越多 · 在挑选路上就把快乐提前花光了', 'Too Many Choices Burn Your Joy Upfront'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Jam Study · Iyengar & Lepper (2000)', L('艾扬格果酱实验', 'Iyengar & Lepper'), 'CHOICE OVERLOAD', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Supermarket Jam Tasting Table (24 Jars = 3% Buy vs 6 Jars = 30% Buy!) */
  function drawB04to07(fr, t, a, b04, b06, b07) {
    const k6 = ss(t, b07.a, b07.a + 1.2);
    const drawJar = (jx, jy, col) => {
      fr.rect(jx - 16, jy - 28, 32, 8, { r: 2, fill: '#8F8579' });
      fr.rect(jx - 20, jy - 20, 40, 44, { r: 6, fill: '#190E08', color: col, w: 1.8 });
    };
    fr.g({ a }, () => {
      fr.text(L('2000 哥伦比亚大学“果酱实验” · 真实掏钱购买率', '2000 Columbia Jam Study · Real Purchase Rate'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      fr.line(W / 2, 240, W / 2, 720, { w: 1.4, color: PAL.faint });

      // Left: 24 Jars grid + 3%
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 6; c++) {
          drawJar(335 + c * 82, 310 + r * 72, PAL.red);
        }
      }
      K.nakedMetric(fr, 540, 560, '3%', L('摆 24 种口味（×2）→ 仅 3% 掏钱买单', '24 Jam Flavors → Only 3% Bought'), {
        size: 108, labelSize: 24, color: PAL.red, accent: PAL.red, badge: L('瘫', '!'), barPct: 0.08, barW: 320, barColor: PAL.red, a,
      });

      // Right: 6 Jars neat row + 30%
      for (let c = 0; c < 6; c++) {
        drawJar(1175 + c * 82, 345, PAL.goldHi);
      }
      K.nakedMetric(fr, 1380, 560, '30%', L('砍到只剩 6 种口味 → 购买率暴涨 10 倍', 'Cut to 6 Flavors → 30% Bought (10×)'), {
        size: 108, labelSize: 24, color: PAL.goldHi, accent: PAL.gold, badge: L('买', '+'), barPct: 0.85 * k6, barW: 320, barColor: PAL.goldHi, a: 0.3 + 0.7 * k6,
      });
    });
  }

  /* Scene 5 (B08-B13): Dopamine Anticipation Hourglass Draining & 99 Unchosen Ghosts */
  function drawB08to13(fr, t, a, b08, b10, b12, b13) {
    const drain = clamp(ss(t, b08.a, b10.b), 0.1, 0.95);
    const ghostK = ss(t, b12.a, b13.b);

    fr.g({ a }, () => {
      K.citation(fr, 'Anticipatory Dopamine · Barry Schwartz (2004)', L('寻找奖赏劫持体验奖赏', 'Barry Schwartz (2004)'), '99 GHOST REGRETS', a);
      fr.text(ghostK > 0.3
        ? L('手里端着这碗面 · 身后站着 99 个没选的美食幽灵盯着你', 'Eating Your Noodles · 99 Unchosen Meals Haunt You')
        : L('每往下划一屏，你的“期待快乐沙漏”就提前漏光一截', 'Every Swipe Drains Your Excitement Hourglass Early'),
        W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 30, color: PAL.red });

      K.hourglass(fr, 540, 475, 1.38, drain, { color: PAL.red, a });
      fr.text(isEn ? `Joy Left at Checkout: ${Math.round((1 - drain) * 100)}%` : `下单瞬间快乐余量：${Math.round((1 - drain) * 100)}%`, 540, 665, { font: isEn ? 'latinm' : 'serifm', size: 28, color: PAL.red });

      // Right: Chosen bowl vs 99 unchosen regret shadows
      K.nakedMetric(fr, 1380, 480, L('-99 次', '-99 Losses'), L('100 个选项 → 无论选谁都像亏了 99 个', '100 Options → Feels Like Losing 99 Others'), {
        font: isEn ? 'latinm' : 'latinl', size: isEn ? 92 : 104, labelSize: 26, color: PAL.goldHi, accent: PAL.red, badge: L('悔', '-'), a: 0.35 + 0.65 * ghostK,
      });
    });
  }

  /* Scene 6 (B14-B16): Cut 90% Noise -> "Rule of Three" Cure */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const ruleK = ss(t, b15.a, b16.a + 1.0);
    fr.g({ a }, () => {
      fr.text(L('把精力还给当下这口饭 · 主动关掉九成多余备选', 'Cut 90% of the Noise · Savor What You Choose'), W / 2, 195, { font: isEn ? 'latinm' : 'serifm', size: 32, color: PAL.goldHi });
      // Top 3 crisp golden picks vs blurred rest
      for (let i = 0; i < 3; i++) {
        const x = 580 + i * 380;
        fr.rect(x - 140, 320, 280, 120, { r: 14, fill: '#1C140A', color: PAL.goldHi, w: 3, glow: 12, glowColor: PAL.gold });
        fr.text(L(`备选 #${i + 1}`, `Top Pick #${i + 1}`), x, 380, { font: isEn ? 'latinm' : 'serifm', size: isEn ? 28 : 34, color: PAL.goldHi });
      }
      K.nakedMetric(fr, W / 2, 600, L('三选一规则', 'Rule of Three'), L('点餐选片只看前 3 个立刻拍板 · 找回真实满足感', 'Compare Only Your Top 3 Picks · Decide Fast & Enjoy'), {
        font: isEn ? 'latinm' : 'serif', size: 84, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('诀', '3'), a: 0.4 + 0.6 * ruleK,
      });
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '选择瘫痪与快乐透支',
      enTitle: 'Choice Overload',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '选择瘫痪与快乐透支',
      exportEn: 'Choice_Overload',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b06 = bt('B06'), b07 = bt('B07');
      const b08 = bt('B08'), b10 = bt('B10'), b12 = bt('B12'), b13 = bt('B13');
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
      if (a5 > 0.01) drawB08to13(fr, t, a5, b08, b10, b12, b13);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'tock', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b07.a, 'rise', { gain: 0.7 });
      fr.sfx(b12.a, 'thud', { gain: 0.7 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
