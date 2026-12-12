/* 《机会成本》(经济学生活化系列 01 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Pure deterministic seek(t) — full-length animated documentary from 0s to end.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';
  const isEn = LANG === 'en';
  const L = (zh, en) => (isEn ? en : zh);
  const BPM = 112.9;

  const PAL = {
    ink: '#F2ECE1',
    gold: '#E5C67E',
    goldHi: '#F7E7BD',
    goldLo: '#B38C45',
    red: '#D9583C',
    dim: '#BFB5A7',
    mute: '#8F8579',
    faint: '#524A42',
    ivory: '#F5EFE4',
  };

  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.35, b: 3.54, zh: '你以为{免费}的东西，其实{!最贵}。', en: 'What looks {free} often costs {!the most}.' },
    { id: 'B02', a: 3.79, b: 10.27, zh: '省五块优惠券凑单半小时，你其实亏掉一笔{!隐形巨款}。', en: 'Spending 30 minutes to save $5 loses a {!hidden fortune}.' },
    { id: 'B03', a: 10.52, b: 16.16, zh: '世界从没有免费午餐，经济学叫做{机会成本}。', en: 'Nothing is free; economists call this {Opportunity Cost}.', big: 1 },
    { id: 'B04', a: 16.41, b: 20.60, zh: '周末顶着太阳排队两小时，领了一杯{零元奶茶}。', en: 'Imagine queuing two hours for a {zero-dollar milk tea}.' },
    { id: 'B05', a: 20.85, b: 26.00, zh: '表面上一分钱没花，账单清清楚楚写着{零元}。', en: 'On paper, you spent nothing—the receipt says {zero}.' },
    { id: 'B06', a: 26.25, b: 33.25, zh: '可这两小时拿去接副业或休息，原本值{两百块}。', en: 'Yet those two hours could have earned {far more}.' },
    { id: 'B07', a: 33.50, b: 40.70, zh: '省下十五块奶茶，却亲手划掉{!两百块的可能}。', en: 'Saving a cheap drink erased a {!bigger option}.' },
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
    { t: 0,           no: '01', zh: L('隐形扣款', 'HIDDEN BILL') },
    { t: bt('B03').a, no: '02', zh: L('机会成本', 'OPPORTUNITY COST') },
    { t: bt('B04').a, no: '03', zh: L('免费奶茶账本', 'FREE TEA LEDGER') },
    { t: bt('B08').a, no: '04', zh: L('最高价值标尺', 'BEST OPTION LOST') },
    { t: bt('B10').a, no: '05', zh: L('大炮与黄油', 'GUNS VS. BUTTER') },
    { t: bt('B14').a, no: '06', zh: L('看懂另一扇门', 'THE OTHER DOOR') },
  ];

  /* Scene 1 (B01): Large center-stage ¥0 / $0 coin -> laser scan -> clean -30 min life bill */
  function drawB01(fr, t, a, b01) {
    const scanK = E.out3(seg(t, b01.a + 0.55, b01.a + 1.45));
    const shock = ss(t, b01.a + 1.05, b01.a + 1.65);
    fr.g({ a }, () => {
      const coinX = lerp(W / 2, 540, scanK);
      K.giltCoin(fr, coinX, 430, 134, { a, rot: Math.sin(t * 1.4) * 0.04 });
      fr.text(L('¥ 0', '$ 0'), coinX, 432, { font: 'latinm', size: 88, color: '#2B1D0A', a });
      fr.text(L('表面标价', 'PRICE TAG'), coinX, 615, { font: 'serifm', size: 30, track: 4, color: PAL.dim, a });

      if (scanK > 0.05) {
        const rx = 1310;
        fr.line(700, 430, lerp(700, 1020, scanK), 430, { w: 2, dash: [8, 8], color: PAL.gold, a: 0.65 * scanK });
        fr.line(rx - 190, 265, rx + 190, 265, { w: 2.2, color: PAL.gold, a: scanK });
        fr.text(L('隐形时间扣款单', 'HIDDEN TIME INVOICE'), rx, 240, { font: 'serifm', size: 22, track: 3, color: PAL.gold, a: scanK });
        if (shock > 0.08) {
          K.nakedMetric(fr, rx, 485, L('-30 分钟', '-30 MIN'), L('实际扣除的生命时间', 'Actual Life Time Spent'), {
            color: PAL.red, accent: PAL.red, size: 112, labelSize: 26, a: shock, badge: L('隐', '!'),
          });
        }
      }
      if (t >= b01.a + 0.45 && t <= b01.a + 1.35) {
        const ly = lerp(295, 565, (t - b01.a - 0.45) / 0.9);
        fr.line(coinX - 150, ly, coinX + 150, ly, { w: 3, color: PAL.red, glow: 16, glowColor: PAL.red, a: 0.9 });
      }
    });
  }

  /* Scene 2 (B02): Wide ¥5 / $5 coin vs Sculpted 30-min Golden Hourglass on balance beam */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const tilt = lerp(0, -0.20, E.out3(seg(lt, 0.7, 2.2)));
    const stampK = ss(lt, 2.2, 2.9);
    const sandProg = clamp(0.2 + lt * 0.14, 0.2, 0.85);
    fr.g({ a }, () => {
      fr.poly([[W / 2 - 30, 685], [W / 2, 625], [W / 2 + 30, 685]], { close: true, color: PAL.goldLo, w: 2.4, fill: '#1A1108' });
      fr.g({ at: [W / 2, 625], rot: tilt }, () => {
        fr.line(-490, 0, 490, 0, { w: 3.5, color: PAL.gold, glow: 12, glowColor: PAL.goldLo });
        fr.g({ at: [-380, -108], rot: -tilt }, () => {
          K.giltCoin(fr, 0, 0, 84, { a });
          fr.text(L('¥ 5', '$ 5'), 0, 2, { font: 'latinm', size: 54, color: '#2B1D0A' });
          fr.text(L('省下的优惠券', 'Coupon Saved'), 0, -124, { font: 'serifm', size: 28, color: PAL.dim });
        });
        fr.g({ at: [380, -182], rot: -tilt }, () => {
          K.hourglass(fr, 0, -10, 1.22, sandProg, { color: PAL.red, a });
          fr.text(L('30 分钟', '30 MIN'), 0, 148, { font: 'serifm', size: 42, color: PAL.red, glow: 10, glowColor: PAL.red });
          fr.text(L('你花掉的黄金时间', 'Prime Hours Spent'), 0, -162, { font: 'serifm', size: 28, color: PAL.dim });
        });
      });
      if (stampK > 0.02) {
        K.stampSeal(fr, W / 2 + 540, 250, L(['隐', '形', '巨', '亏'], ['CO', 'ST']), stampK, { hw: 38 });
      }
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · MICROECONOMICS',
      zh: L('机会成本', 'OPPORTUNITY COST'),
      size: isEn ? 104 : 174,
      track: isEn ? 7 : 26,
      tag: L('世上没有免费的午餐 · 放弃的价值才是真实标价', 'NO FREE LUNCH · REAL COST IS WHAT YOU GIVE UP'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Theorie der gesellschaftlichen Wirtschaft (1914)', L('维塞尔 · 弗里德曼', 'Wieser · Milton Friedman'), 'OPPORTUNITY COST', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Large Sculpted Milk Tea Cup ($0) vs Tall Hourglass (Forgone Value) */
  function drawB04to07(fr, t, a, b04, b06, b07) {
    const revealCost = E.out3(ss(t, b06.a + 0.3, b06.a + 1.5));
    const crossK = ss(t, b07.a + 0.2, b07.a + 1.2);
    const sandProg = clamp(0.25 + (t - b04.a) * 0.07, 0.25, 0.88);

    fr.g({ a }, () => {
      fr.line(W / 2, 200, W / 2, 740, { w: 1.4, color: PAL.faint, a: 0.75 });
      const lx = 540;
      fr.text(L('选项 A · 周末排队 2 小时', 'OPTION A · 2H SUN QUEUE'), lx, 185, { font: 'serifm', size: 32, track: 2, color: PAL.dim });
      K.milkTeaCup(fr, lx, 395, 1.38, { a });
      K.nakedMetric(fr, lx, 650, L('¥ 0', '$ 0'), L('账面支出 · 省下 ¥15 奶茶', 'Receipt Cost · One Free Tea'), { color: PAL.goldHi, size: 106, labelSize: 26, a });

      const rx = 1380;
      fr.text(L('选项 B · 同等 2 小时价值', 'OPTION B · SAME 2 HOURS'), rx, 185, { font: 'serifm', size: 32, track: 2, color: PAL.gold });
      K.hourglass(fr, rx, 395, 1.32, sandProg, { color: crossK > 0.2 ? PAL.red : PAL.gold, a });

      if (revealCost > 0.02) {
        K.nakedMetric(fr, rx, 650, L('¥ 200', '$ 60+'), L('接副业 / 深度休息的真实价值', 'Side Income or Deep Recovery'), {
          color: crossK > 0.2 ? PAL.red : PAL.gold, accent: crossK > 0.2 ? PAL.red : PAL.gold,
          size: 106, labelSize: 26, a: revealCost,
        });
      }
      if (crossK > 0.05) {
        fr.line(rx - 155, 695, lerp(rx - 155, rx + 155, crossK), lerp(695, 608, crossK), {
          w: 5, color: PAL.red, glow: 14, glowColor: PAL.red, a: crossK,
        });
      }
    });
  }

  /* Scene 5 (B08-B09): Core Definition — Cash Out vs Best Alternative Forgone */
  function drawB08to09(fr, t, a, b08, b09) {
    const revK = E.out3(ss(t, b09.a, b09.a + 1.4));
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    fr.g({ a }, () => {
      fr.text(L('经济学核心公式 · 什么是真正的代价？', 'CORE PRINCIPLE · WHAT IS THE REAL PRICE?'), W / 2, 200, { font: 'serifm', size: 34, color: PAL.dim });
      // Left faded cash price
      K.nakedMetric(fr, 500, 470, L('现金花销', 'CASH OUT'), L('表面可见的价格账单', 'Visible Receipt Expense'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: 26, color: PAL.mute, a: 0.72,
      });
      fr.line(350, 470, 650, 470, { w: 3.5, color: PAL.red, a: 0.85 * revK });

      // Arrow -> Right illuminated highest forgone option
      K.luminaBranch(fr, [[740, 470], [1020, 470]], 0.3 + 0.7 * revK, { color: PAL.goldHi, w: 2.5, keepHead: true });
      fr.glow(1370, 470, 210 + pulse * 24, PAL.gold, 0.14 * revK);
      K.nakedMetric(fr, 1370, 470, L('放弃的最高价值', 'BEST OPTION LOST'), L('为了当前选择而失去的最优可能', 'Highest Alternative Given Up'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 76, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, badge: L('真', '$'), a: revK,
      });
      if (revK > 0.5) {
        K.stampSeal(fr, 1590, 275, L(['机', '会', '成', '本'], ['CO', 'ST']), (revK - 0.5) * 2, { hw: 38 });
      }
    });
  }

  /* Scene 6 (B10-B13): Guns vs Butter — Resource Pool Shift -> Bread Shortage & Price Surge */
  function drawB10to13(fr, t, a, b10, b12, b13) {
    const shift = E.io3(ss(t, b12.a + 0.3, b12.b - 0.3));
    const surge = ss(t, b13.a + 0.2, b13.b - 0.5);
    const cannonRatio = lerp(0.25, 0.85, shift);
    const butterRatio = 1 - cannonRatio;

    fr.g({ a }, () => {
      K.citation(fr, 'Guns vs. Butter · Production Possibility Frontier', L('大炮与黄油模型', 'Guns vs. Butter Model'), 'NATIONAL SCARCITY', a);
      fr.text(L('全国工人 · 钢铁 · 财政预算总量固定（100%）', 'FIXED NATIONAL POOL: WORKERS · STEEL · BUDGET (100%)'), W / 2, 195, { font: 'serifm', size: 32, color: PAL.goldHi });

      // Top shared resource allocation bar spanning center
      const bx0 = 380, bw = 1160;
      const splitX = bx0 + bw * cannonRatio;
      fr.rect(bx0, 240, bw, 22, { r: 11, fill: '#1C140C', color: PAL.faint, w: 1.5 });
      fr.rect(bx0, 240, splitX - bx0, 22, { r: 11, fill: PAL.red, fa: 0.78 });
      fr.rect(splitX, 240, bx0 + bw - splitX, 22, { r: 11, fill: PAL.gold, fa: 0.72 });

      // Left: Bespoke Cannon illustration (wheeled barrel + steel shell)
      const cx = 530, cy = 465;
      fr.g({ at: [cx, cy], s: lerp(0.92, 1.18, shift) }, () => {
        // Cannon barrel tilted upward-right
        fr.g({ at: [-10, -25], rot: -0.35 }, () => {
          fr.poly([[-80, -24], [115, -16], [115, 16], [-80, 24]], { close: true, fill: '#2B1612', color: PAL.red, w: 2.8, glow: 12, glowColor: PAL.red });
          fr.rect(-94, -14, 16, 28, { r: 8, fill: '#1C0B07', color: PAL.red, w: 2 });
        });
        // Carriage & large spoked wheel
        fr.line(0, 10, -110, 56, { w: 8, color: PAL.goldLo, cap: 'round' });
        fr.circle(-18, 22, 46, { fill: '#140C07', color: PAL.gold, w: 3 });
        fr.circle(-18, 22, 10, { fill: PAL.goldHi });
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + shift * 1.4;
          fr.line(-18, 22, -18 + Math.cos(ang) * 44, 22 + Math.sin(ang) * 44, { w: 2, color: PAL.goldLo });
        }
      });
      K.nakedMetric(fr, cx, 665, `${Math.round(cannonRatio * 100)}%`, L('调去造大炮的人手与资金', 'Workers & Budget Diverted to Guns'), {
        size: 86, labelSize: 25, color: PAL.red, accent: PAL.red, a,
      });

      // Center flow arrow showing drain
      fr.line(780, 465, 1100, 465, { w: 2.5, dash: [8, 8], color: PAL.red, a: 0.75 });
      fr.text(L('抽走工人与面粉预算 →', 'Drains Workers & Grain →'), 940, 425, { font: 'serifm', size: 22, color: PAL.red });

      // Right: Bespoke Bakery Bread Loaf + Butter Pat shrinking & price spiking
      const rx = 1380, ry = 465;
      fr.g({ at: [rx, ry], s: lerp(1.12, 0.72, shift) }, () => {
        // Wooden cutting board
        fr.rect(-140, 40, 280, 18, { r: 6, fill: '#2B1D0A', color: PAL.goldLo, w: 2 });
        // Scored artisanal loaf dome
        fr.arc(-20, 40, 92, Math.PI, 0, { fill: '#4A3110', color: PAL.goldHi, w: 2.6 });
        fr.line(-55, -24, -30, 8, { w: 2.5, color: PAL.gold });
        fr.line(-15, -28, 10, 8, { w: 2.5, color: PAL.gold });
        // Butter block front right
        fr.rect(52, 8, 62, 32, { r: 4, fill: '#DFBA6B', color: '#FFF5D6', w: 2 });
      });
      if (surge > 0.1) {
        fr.text(L('食品厂停工减产 · 物价暴涨！', 'Bakeries Shrink · Prices Surge!'), rx, 325, { font: 'serifm', size: 28, color: PAL.red, a: surge });
      }
      K.nakedMetric(fr, rx, 665, `${Math.round(butterRatio * 100)}%`, L('餐桌上仅剩的面包与黄油', 'Bread & Butter Left on Tables'), {
        size: 86, labelSize: 25, color: PAL.goldHi, accent: PAL.gold, a,
      });
    });
  }

  /* Scene 7 (B14-B17): Life Clock Check vs Two Doors (Price Tag Door vs Forgone Opportunity Door) */
  function drawB14to17(fr, t, a, b14, b16, b17) {
    const showDoors = ss(t, b16.a - 0.1, b16.a + 0.8);
    const hlRight = ss(t, b17.a, b17.a + 1.0);
    const handAng = -Math.PI / 2 + t * 0.85;

    fr.g({ a }, () => {
      K.citation(fr, 'Milton Friedman (1975) · No Free Lunch', L('天下没有免费的午餐', 'There Is No Free Lunch'), 'TIME LEDGER', a);

      if (showDoors < 0.99) {
        const subA = (1 - showDoors) * a;
        fr.g({ a: subA }, () => {
          if (showDoors < 0.45) {
            fr.text(L('“免费”从不刷银行卡 · 它直接从你的时间账户扣款', '“Free” Never Hits Your Card · It Charges Your Time Ledger'), W / 2, 195, { font: 'serifm', size: 32, color: PAL.goldHi, a: 1 - showDoors / 0.45 });
          }
          // Clock dial
          fr.circle(W / 2, 470, 170, { fill: '#120C07', color: PAL.gold, w: 3, glow: 14, glowColor: PAL.gold });
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            fr.line(W / 2 + Math.cos(ang) * 145, 470 + Math.sin(ang) * 145,
              W / 2 + Math.cos(ang) * 162, 470 + Math.sin(ang) * 162, { w: 2.5, color: PAL.gold });
          }
          fr.line(W / 2, 470, W / 2 + Math.cos(handAng) * 125, 470 + Math.sin(handAng) * 125, { w: 4, color: PAL.red });
          fr.circle(W / 2, 470, 8, { fill: PAL.goldHi });
          fr.text(L('收银台跳过 ¥0 · 时间账户 -3 小时', 'Register $0 · Time Ledger -3 Hours'), W / 2, 705, { font: 'serifm', size: 30, color: PAL.red });
        });
      }

      if (showDoors > 0.02) {
        fr.g({ a: showDoors }, () => {
          fr.text(L('省小钱的人盯着标价 · 聪明人盯紧被关上的另一扇门', 'Price Watchers Count Cash · Wise Minds Watch the Closed Door'), W / 2, 190, { font: 'serifm', size: 32, color: PAL.goldHi });
          // Left Door: Saving cash via 3h price comparison
          const lx = 560;
          fr.arc(lx, 410, 130, Math.PI, 0, { color: PAL.faint, w: 3 });
          fr.rect(lx - 130, 410, 260, 260, { color: PAL.faint, w: 3, fill: '#0E0906', fa: 0.75 });
          K.nakedMetric(fr, lx, 510, L('省 ¥20', 'SAVE $5'), L('耗掉 3 小时全网比价', '3H Hunting Deals'), { size: isEn ? 60 : 78, labelSize: 24, color: PAL.mute });

          // Right Door: Illuminated Opportunity Door
          const rx = 1360;
          fr.glow(rx, 470, 240, PAL.gold, 0.22 * hlRight);
          fr.arc(rx, 410, 130, Math.PI, 0, { color: mix(PAL.goldLo, PAL.goldHi, hlRight), w: 3.5 });
          fr.rect(rx - 130, 410, 260, 260, { color: mix(PAL.goldLo, PAL.goldHi, hlRight), w: 3.5, fill: '#1C1308', fa: 0.85 });
          K.nakedMetric(fr, rx, 510, L('另一扇门', 'OTHER DOOR'), L('3 小时自由、睡眠与长期复利', 'Freedom, Rest & Upside'), {
            font: isEn ? 'latinm' : 'serif', size: isEn ? 38 : 68, labelSize: 24, color: PAL.goldHi, accent: PAL.gold,
          });
        });
      }
    });
  }

  /* Scene 8 (B18-B19): Closing Takeaway */
  function drawB18to19(fr, t, a, b18, b19) {
    const lt = Math.max(0, t - b18.a);
    const k2 = ss(t, b19.a, b19.a + 1.0);
    const glowR = 260 + 28 * Math.sin(t * 2.0);
    fr.g({ a }, () => {
      fr.glow(W / 2, 440, glowR, PAL.gold, 0.16);
      fr.text(L('下次做任何决定前，别再只问它要花多少钱', 'Before Choosing, Stop Asking Only What It Costs in Cash'), W / 2, 345, { font: 'serifm', size: 36, track: isEn ? 1.5 : 3, color: PAL.dim });
      K.luminaBranch(fr, [[420, 430], [1500, 430]], ss(lt, 0.2, 1.4), { color: PAL.gold, w: 2 });
      K.nakedMetric(fr, W / 2, 545, L('为了拿到它，我到底放弃了什么？', 'WHAT DID I GIVE UP FOR THIS?'), L('Ask what highest option you had to give up', 'Every Yes Means Saying No to Your Best Alternative'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 64, labelSize: 22, color: PAL.goldHi, accent: PAL.gold, a: k2,
      });
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '机会成本',
      enTitle: 'Opportunity Cost',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '机会成本',
      exportEn: 'Opportunity_Cost',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);

      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b06 = bt('B06'), b07 = bt('B07'), b08 = bt('B08');
      const b09 = bt('B09'), b10 = bt('B10'), b12 = bt('B12'), b13 = bt('B13');
      const b14 = bt('B14'), b16 = bt('B16'), b17 = bt('B17'), b18 = bt('B18'), b19 = bt('B19');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b08.a - 0.15, b10.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b10.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a7 = fade(t, b14.a - 0.15, b18.a + 0.15, 0.3, 0.35);
      const a8 = fade(t, b18.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b06, b07);
      if (a5 > 0.01) drawB08to09(fr, t, a5, b08, b09);
      if (a6 > 0.01) drawB10to13(fr, t, a6, b10, b12, b13);
      if (a7 > 0.01) drawB14to17(fr, t, a7, b14, b16, b17);
      if (a8 > 0.01) drawB18to19(fr, t, a8, b18, b19);

      fr.sfx(b01.a + 1.1, 'stamp', { gain: 0.7 });
      fr.sfx(b02.a + 0.7, 'thud', { gain: 0.75 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b04.a + 0.3, 'tick', { gain: 0.6 });
      fr.sfx(b06.a + 0.3, 'rise', { gain: 0.65 });
      fr.sfx(b07.a + 0.2, 'stamp', { gain: 0.7 });
      fr.sfx(b09.a + 0.2, 'shimmer', { gain: 0.7 });
      fr.sfx(b12.a + 0.2, 'thud', { gain: 0.7 });
      fr.sfx(b14.a + 0.2, 'tick', { gain: 0.6 });
      fr.sfx(b17.a + 0.2, 'shimmer', { gain: 0.7 });
      fr.sfx(b18.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
