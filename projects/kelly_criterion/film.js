/* 《凯利公式：为什么赢面 60% 满仓梭哈还是会破产？》
 * The Kelly Criterion: Why Betting All-In on a 60% Edge Still Leads to Ruin
 *
 * Style: gilt (鎏金暗场, world A), Mode: silent bilingual (?lang=zh | ?lang=en)
 * Duration: 119.04s (56 bars @ 112.9 BPM, 1 beat = 0.53144s, 1 bar = 2.12578s)
 * Pure deterministic seek(t) — uses VK.hash/VK.rng only, zero cross-frame mutable state.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, rgba, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';
  const BPM = 112.9;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const DUR = +(56 * BAR).toFixed(2); // 119.04s
  const bT = bar => bar * BAR;

  /* Exact 10-flip coin sequence: 6 Wins, 4 Losses (60% win rate) */
  const FLIPS = [1, 1, 0, 1, 0, 1, 1, 0, 1, 0];

  function simPath(f) {
    const out = [100];
    let v = 100;
    for (const w of FLIPS) {
      v = w ? v * (1 + f) : v * (1 - f);
      out.push(v);
    }
    return out;
  }

  const PATH_100 = simPath(1.0); // [100, 200, 400, 0, 0, ...]
  const PATH_50  = simPath(0.5); // ends at $71.19
  const PATH_20  = simPath(0.2); // ends at $122.31

  function kellyGrowth(f) {
    if (f >= 0.999) return -0.35;
    return 0.6 * Math.log(1 + f) + 0.4 * Math.log(1 - f);
  }

  const I18N = {
    zh: {
      watermark: '@VibeKnowledge · 112.9 BPM',
      titleLa: 'BELL SYSTEM TECHNICAL JOURNAL · 1956',
      titleZh: '凯利公式',
      titleTag: '为什么赢面 60% 满仓梭哈还是会破产？',
      titleSize: 176,
      titleTrack: 26,
      hookTitle: '1:1 赔率 · 胜率 60% 的偏心金币',
      winBadge: '60% 概率 · 翻倍 (+100%)',
      loseBadge: '40% 概率 · 输光本注 (-100%)',
      hookPrompt: '本金 $100 连玩 100 局 · 每局压多少？',
      choices: [
        { pct: '100%', label: '满仓梭哈' },
        { pct: '50%',  label: '半仓激进' },
        { pct: '20%',  label: '轻仓稳健' },
      ],
      raceHeader: '同台实测：完全相同的 10 局硬币结果（6 赢 4 输 · 起始 $100）',
      winChar: '赢',
      loseChar: '输',
      ruinStamp: '破产 $0',
      lanes: [
        { name: '100% 满仓梭哈', f: 1.0, path: PATH_100, color: '#D9583C', note: '第 3 局首次失手即永久归零' },
        { name: '50% 半仓重注',  f: 0.5, path: PATH_50,  color: '#E5984B', note: '赢 6 输 4 · 净值反亏 -28.8%' },
        { name: '20% 凯利最优',  f: 0.2, path: PATH_20,  color: '#F4E0B7', note: '赢 6 输 4 · 稳步复利 +22.3%' },
      ],
      trapHeader: '反直觉的根源：财富按“乘法”滚动，而不是“加法”',
      trapLeftTitle: '十枚金币起步（10 枚）',
      trapMidTitle: '先涨 +50%（变成 15 枚）',
      trapRightTitle: '再跌 -50%（砍半剩 7.5 枚）',
      trapLossNote: '净亏损 2.5 枚（-25%）· 1.5 × 0.5 = 0.75',
      trapAllInTitle: '若 100% 满仓：+100% 再 -100% = 0（永久出局）',
      curveHeader: '凯利对数复利增速曲线 G(f) = 0.6 ln(1+f) + 0.4 ln(1-f)',
      axisX: '单局下注比例 f',
      axisY: '长期复利增速',
      peakTag: '最优峰值 f* = 20% (+2.03%/局)',
      zeroTag: '39% 临界线 · 过线转负',
      overTag: '50% 重仓 (-3.34%/局)',
      ruinTag: '100% 破产深渊 (-∞)',
      halfTag: '半凯利安全区 (10%) · 对冲估算误差',
      endTag: 'KELLY (1956) · THORP (1962) · VERIFIED MATH',
      endTitle: '决定你终点的，不是单次暴利，而是永不归零的复利增速',
      endSub: 'f* = (bp - q) / b = 60% - 40% = 20% · 实战常取半凯利 (10%) 留足安全垫',
      chapters: [
        { t: 0,      year: '1956', place: '概率桌前 · 偏心金币实验', src: null },
        { t: bT(34), year: '1956', place: '新泽西 · 贝尔实验室', src: { la: 'A New Interpretation of Information Rate', zh: '《信息速率的新解释》', by: 'John L. Kelly Jr. · Bell Sys. Tech. J. · 1956' } },
        { t: bT(41), year: '1962', place: '麻省理工 · 量化实战', src: { la: 'Beat the Dealer', zh: '《击败庄家》凯利仓位实战', by: 'Edward O. Thorp · 1962' } },
      ],
      subs: [
        { a: 0.5,      b: bT(2) - 0.1,  zh: '桌面上有一枚硬币：{六成}概率翻倍，{!四成}概率输光本注。' },
        { a: bT(2),    b: bT(3.95),     zh: '如果给你 100 美元玩一百局，每一局你会压{多少}？' },
        { a: bT(8.2),  b: bT(11.4),     zh: '不凭直觉猜——我们拿同一串 {10 局}结果，让三种仓位同台跑一遍。' },
        { a: bT(11.6), b: bT(14.8),     zh: '前两局连赢，满仓一路翻倍冲上 400；可第 3 局只要输{!一次}——' },
        { a: bT(15.0), b: bT(18.6),     zh: '100% 满仓当场{!清零出局}；更反直觉的是 50% 半仓：赢了 6 局、只输 4 局……' },
        { a: bT(18.8), b: bT(21.9),     zh: '10 局结束，50% 重仓反而只剩 {!71 美元}；只有 20% 长到了 {122 美元}。' },
        { a: bT(22.2), b: bT(25.8),     zh: '为什么赢多输少还会亏？因为真实世界算的是{乘法}，不是加法。' },
        { a: bT(26.0), b: bT(29.8),     zh: '手里 10 枚金币，先涨 50% 变成 15 枚；再跌 50%，直接从顶上{!砍掉一半}。' },
        { a: bT(30.0), b: bT(33.8),     zh: '涨 50% 再跌 50% 不是回本，而是直接亏掉{!四分之一}；满仓一输更是永久清零。' },
        { a: bT(34.2), b: bT(37.6),     zh: '1956 年，贝尔实验室的约翰·凯利，用信息论算出了这道{金色山峰}。' },
        { a: bT(37.8), b: bT(41.2),     zh: '60% 胜率下，最优仓位只有 {20%}；超过 39% 曲线就会掉进{!负增长}。' },
        { a: bT(41.4), b: bT(45.8),     zh: '1962 年数学家索普把它带进 21 点与华尔街——并指出实战只需{半凯利}更稳健。' },
        { a: bT(46.2), b: bT(50.2),     zh: '赢面再大，也要给黑天鹅和误判留出{安全垫}。' },
        { a: bT(50.5), b: bT(55.4),     zh: '决定你终点的，不是单次暴利，而是永远不被清零的{复利增速}。', big: 1 },
      ],
    },
    en: {
      watermark: '@VibeKnowledge · 112.9 BPM',
      titleLa: 'BELL SYSTEM TECHNICAL JOURNAL · 1956',
      titleZh: 'KELLY CRITERION',
      titleTag: 'WHY BETTING ALL-IN ON A 60% EDGE STILL LEADS TO RUIN',
      titleSize: 110,
      titleTrack: 8,
      hookTitle: 'EVEN-MONEY COIN · 60% WIN PROBABILITY',
      winBadge: '60% WIN · DOUBLE (+100%)',
      loseBadge: '40% LOSS · LOSE BET (-100%)',
      hookPrompt: 'START WITH $100 FOR 100 FLIPS · HOW MUCH PER BET?',
      choices: [
        { pct: '100%', label: 'ALL-IN' },
        { pct: '50%',  label: 'HALF-IN' },
        { pct: '20%',  label: 'MODERATE' },
      ],
      raceHeader: 'LIVE RACE: IDENTICAL 10-FLIP SEQUENCE (6 WINS, 4 LOSSES · $100 START)',
      winChar: 'W',
      loseChar: 'L',
      ruinStamp: 'RUIN $0',
      lanes: [
        { name: '100% ALL-IN',   f: 1.0, path: PATH_100, color: '#D9583C', note: 'First loss on Flip #3 wipes out $400 to $0' },
        { name: '50% OVERBET',   f: 0.5, path: PATH_50,  color: '#E5984B', note: '6 Wins, 4 Losses · Still down -28.8%!' },
        { name: '20% KELLY OPT', f: 0.2, path: PATH_20,  color: '#F4E0B7', note: '6 Wins, 4 Losses · Compounds to +22.3%' },
      ],
      trapHeader: 'THE ROOT CAUSE: WEALTH MULTIPLIES, IT DOES NOT ADD',
      trapLeftTitle: 'START: 10 GOLD COINS',
      trapMidTitle: 'UP +50% → 15 COINS',
      trapRightTitle: 'DOWN -50% → 7.5 COINS',
      trapLossNote: 'NET LOSS: 2.5 COINS (-25%) · 1.5 × 0.5 = 0.75',
      trapAllInTitle: 'AT 100% ALL-IN: +100% THEN -100% = $0 (PERMANENT RUIN)',
      curveHeader: 'KELLY LOG GROWTH CURVE  G(f) = 0.6 ln(1+f) + 0.4 ln(1-f)',
      axisX: 'BET FRACTION f',
      axisY: 'COMPOUND GROWTH',
      peakTag: 'PEAK f* = 20% (+2.03%/flip)',
      zeroTag: '39% CROSSOVER · NEGATIVE BEYOND',
      overTag: '50% BET (-3.34%/flip)',
      ruinTag: '100% RUIN (-∞)',
      halfTag: 'HALF-KELLY SAFE ZONE (10%) · ERROR BUFFER',
      endTag: 'KELLY (1956) · THORP (1962) · VERIFIED MATH',
      endTitle: 'YOUR FINISH LINE DEPENDS ON AVOIDING ZERO, NOT CHASING ONE JACKPOT',
      endSub: 'f* = (bp - q) / b = 60% - 40% = 20% · Practitioners often use Half-Kelly (10%)',
      chapters: [
        { t: 0,      year: '1956', place: 'PROBABILITY TABLE · 60% COIN', src: null },
        { t: bT(34), year: '1956', place: 'MURRAY HILL · BELL LABS', src: { la: 'A New Interpretation of Information Rate', zh: 'Bell System Technical Journal', by: 'John L. Kelly Jr. · 1956' } },
        { t: bT(41), year: '1962', place: 'MIT · QUANTITATIVE PLAY', src: { la: 'Beat the Dealer', zh: 'Kelly Sizing in Blackjack & Finance', by: 'Edward O. Thorp · 1962' } },
      ],
      subs: [
        { a: 0.5,      b: bT(2) - 0.1,  zh: 'Imagine a biased coin: {60% chance} to double, {!40% chance} to lose your stake.' },
        { a: bT(2),    b: bT(3.95),     zh: 'With $100 over 100 flips, {how much} should you bet each round?' },
        { a: bT(8.2),  b: bT(11.4),     zh: 'Let us run three bet sizes through the exact same {10-flip} sequence.' },
        { a: bT(11.6), b: bT(14.8),     zh: 'Two early wins rocket the 100% All-In stack to $400—then {!one loss} hits.' },
        { a: bT(15.0), b: bT(18.6),     zh: 'All-In hits {!$0 ruin} instantly. Even 50% sizing—winning 6 of 10 flips—' },
        { a: bT(18.8), b: bT(21.9),     zh: 'finishes down at {!$71.19}, while 20% climbs steadily to {$122.31}.' },
        { a: bT(22.2), b: bT(25.8),     zh: 'Why lose when winning more often? Because returns {multiply}, not add.' },
        { a: bT(26.0), b: bT(29.8),     zh: '10 coins gain 50% to 15; then a 50% drop {!slices half} off the new stack.' },
        { a: bT(30.0), b: bT(33.8),     zh: '+50% then -50% leaves {!7.5 coins (-25%)}; at 100%, one loss is permanent zero.' },
        { a: bT(34.2), b: bT(37.6),     zh: 'In 1956, Bell Labs scientist John Kelly solved this {golden peak}.' },
        { a: bT(37.8), b: bT(41.2),     zh: 'At 60% odds, optimal sizing is {20%}; past 39%, growth turns {!negative}.' },
        { a: bT(41.4), b: bT(45.8),     zh: 'In 1962, Edward Thorp took Kelly to Wall Street—favoring safer {Half-Kelly}.' },
        { a: bT(46.2), b: bT(50.2),     zh: 'Even with a strong edge, leave a {margin of safety} for estimation error.' },
        { a: bT(50.5), b: bT(55.4),     zh: 'Long-term wealth belongs to the bet size that {never hits zero}.', big: 1 },
      ],
    },
  };

  const L = I18N[LANG];

  /* Draw a physical stack of gilded coins */
  function drawCoinStack(fr, cx, baseY, count, coinW, color, a, opts = {}) {
    if (a <= 0.01 || count <= 0) return;
    const stepH = opts.stepH || 14;
    const maxDraw = Math.min(28, Math.floor(count));
    const frac = count - Math.floor(count);
    fr.g({ a }, () => {
      for (let i = 0; i < maxDraw; i++) {
        const cy = baseY - i * stepH;
        fr.ellipse(cx, cy, coinW / 2, 10, {
          fill: i === maxDraw - 1 && frac < 0.01 ? mix(color, '#FFF5D6', 0.35) : mix(color, '#1C140A', 0.35),
          color: mix(color, '#FFF5D6', 0.45), w: 1.4,
        });
      }
      if (frac > 0.1 && maxDraw < 28) {
        const cy = baseY - maxDraw * stepH;
        fr.ellipse(cx, cy + 4, coinW / 2, 7, {
          fill: color, fa: 0.72, color: '#FFF5D6', w: 1.2,
        });
      }
    });
  }

  function drawSubtitles(fr, t) {
    const pal = K.PAL.gilt;
    const baseSize = LANG === 'en' ? 42 : 48;
    const bigSize = LANG === 'en' ? 48 : 60;
    for (const s of L.subs) {
      if (t < s.a || t > s.b) continue;
      const cs = K.parseMark(s.zh), str = cs.map(c => c.ch).join('');
      const size = s.big ? bigSize : baseSize;
      const track = LANG === 'en' ? 0.5 : size * 0.08;
      const y = 928;
      const n = Math.max(1, cs.length), stg = Math.min(LANG === 'en' ? 0.014 : 0.048, 0.72 / n);
      const out = 1 - ss(t, s.b - 0.35, s.b);
      const baseCol = s.tone === 'gold' ? pal.gold : pal.ink;
      fr.chars(str, W / 2, y, {
        font: LANG === 'en' ? 'lorab' : 'serif',
        size, track, color: baseCol, shadow: 0.92, shadowBlur: 18, shadowY: 2,
      }, i => {
        const k = seg(t, s.a + i * stg, s.a + i * stg + 0.25), tone = cs[i].tone;
        return {
          a: smooth(k) * out,
          blur: (1 - k) * 6 + (1 - out) * 5,
          color: tone === 'red' ? pal.red : tone === 'gold' ? pal.gold : baseCol,
        };
      });
    }
  }

  /* Act I-A: Biased 60% Coin & Choice Prompt (Bars 0 - 4) */
  function drawHook(fr, t, a) {
    if (a <= 0.01) return;
    const spin = Math.cos(t * 2.2);
    const rx = Math.max(18, Math.abs(spin) * 112);
    const showChoices = ss(t, bT(1.9), bT(2.5));
    fr.g({ a }, () => {
      fr.text(L.hookTitle, W / 2, 224, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 3, color: '#E8E3D9' });

      /* Center gilded spinning coin */
      const cy = lerp(475, 395, showChoices);
      fr.glow(W / 2, cy, 240, '#DDBD74', 0.20);
      fr.ellipse(W / 2, cy, rx, 112, {
        fill: fr.rgrad(W / 2 - rx * 0.3, cy - 35, 10, 130, [[0, '#FFF4D2', 0.95], [0.45, '#DDBD74', 0.92], [1, '#6B4A1C', 0.95]]),
        color: '#F4E0B7', w: 3,
      });
      if (rx > 42) {
        fr.text(spin >= 0 ? '60%' : '40%', W / 2, cy, {
          font: 'latinm', size: 54, color: spin >= 0 ? '#181006' : '#8C1D13',
        });
      }

      /* Left/Right outcome badges */
      fr.rect(250, cy - 42, 430, 84, { r: 16, fill: '#141009', fa: 0.88, color: '#DDBD74', a: 0.65, w: 1.6 });
      fr.text(L.winBadge, 465, cy, { font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: '#F4E0B7' });

      fr.rect(1240, cy - 42, 430, 84, { r: 16, fill: '#170B09', fa: 0.88, color: '#D9583C', a: 0.65, w: 1.6 });
      fr.text(L.loseBadge, 1455, cy, { font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: '#FCA5A5' });

      /* Three bet-sizing choice cards */
      if (showChoices > 0.01) {
        fr.g({ a: showChoices }, () => {
          fr.text(L.hookPrompt, W / 2, 548, { font: LANG === 'en' ? 'mono' : 'serifm', size: 28, track: 2, color: '#F4E0B7' });
          L.choices.forEach((c, idx) => {
            const cx = 480 + idx * 480;
            const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI / BEAT + idx * 1.1);
            fr.rect(cx - 190, 595, 380, 155, {
              r: 18, fill: '#14100A', fa: 0.9,
              color: idx === 0 ? mix('#DDBD74', '#F4E0B7', pulse) : '#B98A3E',
              a: 0.72, w: 1.8,
            });
            fr.text(c.pct, cx, 650, { font: 'latinm', size: 64, color: '#F4E0B7', glow: 10, glowColor: '#DDBD74', glowA: 0.28 });
            fr.text(c.label, cx, 712, { font: LANG === 'en' ? 'mono' : 'serifr', size: 26, color: '#D4CEC2' });
          });
        });
      }
    });
  }

  /* Act II: Live 10-Flip Race Across 3 Sizing Strategies (Bars 8 - 22) */
  function drawRace(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(8);
    /* Reveal flips 1..10 progressively between lt = 2.0s and lt = 24.5s */
    const rawStep = clamp((lt - 2.0) / 2.25, 0, 10);
    const completed = Math.floor(rawStep);
    const frac = rawStep - completed;

    fr.g({ a }, () => {
      fr.text(L.raceHeader, W / 2, 212, { font: LANG === 'en' ? 'mono' : 'serifm', size: 29, track: 2, color: '#E8E3D9' });

      /* Top 10 coin flip strip */
      FLIPS.forEach((w, i) => {
        const cx = 420 + i * 120;
        const cy = 278;
        const shown = i < completed ? 1 : (i === completed ? ss(frac, 0, 0.4) : 0);
        const col = w ? '#DDBD74' : '#D9583C';
        fr.circle(cx, cy, 30, {
          fill: shown > 0.1 ? (w ? '#251C0E' : '#29100D') : '#120F0C',
          color: shown > 0.1 ? col : '#47413A',
          w: shown > 0.1 ? 2.4 : 1.2,
          glow: shown > 0.1 && i === completed ? 14 : 0,
          glowColor: col,
        });
        fr.text(`#${i + 1}`, cx, cy - 42, { font: 'mono', size: 17, color: '#94908B' });
        if (shown > 0.1) {
          fr.text(w ? L.winChar : L.loseChar, cx, cy + 1, { font: LANG === 'en' ? 'mono' : 'serif', size: 26, color: col, a: shown });
        }
      });

      /* 3 parallel lanes */
      L.lanes.forEach((lane, idx) => {
        const x0 = 180 + idx * 535;
        const cardW = 490;
        const curIdx = Math.min(10, completed);
        const nextIdx = Math.min(10, curIdx + 1);
        const val = lerp(lane.path[curIdx], lane.path[nextIdx], E.out2(clamp(frac * 1.4)));
        const ruined = idx === 0 && rawStep >= 2.35;

        fr.rect(x0, 336, cardW, 430, {
          r: 20, fill: ruined ? '#190A09' : '#130F0A', fa: 0.90,
          color: ruined ? '#D9583C' : lane.color, a: 0.65, w: 1.8,
        });

        fr.text(lane.name, x0 + cardW / 2, 378, { font: LANG === 'en' ? 'mono' : 'serif', size: 30, color: lane.color });
        const valText = ruined ? '$0.00' : (Math.abs(val - 100) < 0.01 ? '$100.00' : `$${val.toFixed(2)}`);
        fr.text(valText, x0 + cardW / 2, 442, {
          font: 'latinm', size: 68, color: ruined ? '#FCA5A5' : lane.color,
          glow: 12, glowColor: lane.color, glowA: 0.25,
        });

        /* Physical bar / coin stack height */
        const barMaxH = 165;
        const normH = clamp(val / 400, 0, 1) * barMaxH;
        const baseY = 678;
        fr.line(x0 + 60, baseY, x0 + cardW - 60, baseY, { color: '#47413A', w: 1.5 });
        if (normH > 2) {
          const coins = Math.max(1, Math.round((normH / barMaxH) * 14));
          drawCoinStack(fr, x0 + cardW / 2, baseY - 12, coins, 120, lane.color, 0.95, { stepH: 11 });
        }

        /* Ruin vermilion stamp on 100% lane */
        if (ruined) {
          const sk = E.outBack(clamp((rawStep - 2.35) / 0.45));
          fr.g({ at: [x0 + cardW / 2, 585], rot: -0.14, s: 1.3 - 0.3 * sk, a: clamp(sk) }, () => {
            fr.rect(-125, -36, 250, 72, { r: 10, fill: '#2B0D0A', fa: 0.92, color: '#FCA5A5', w: 3 });
            fr.text(L.ruinStamp, 0, 2, { font: LANG === 'en' ? 'mono' : 'serifh', size: 34, color: '#FCA5A5' });
          });
        }

        /* End summary note */
        const noteA = Math.max(ss(rawStep, 9.2, 10.0), ruined ? ss(rawStep, 2.8, 3.5) : 0);
        if (noteA > 0.01) {
          fr.text(lane.note, x0 + cardW / 2, 725, {
            font: LANG === 'en' ? 'sansr' : 'serifr', size: 22,
            color: idx === 2 ? '#F4E0B7' : '#FCA5A5', a: noteA,
          });
        }
      });
    });
  }

  /* Act III: Multiplication Trap — 10 coins +50% -> 15 -> -50% -> 7.5 (Bars 22 - 34) */
  function drawMultTrap(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(22);
    const step2 = ss(lt, 3.0, 4.8);
    const step3 = ss(lt, 7.5, 9.5);
    const showAllIn = ss(lt, 13.0, 15.0);

    fr.g({ a }, () => {
      fr.text(L.trapHeader, W / 2, 224, { font: LANG === 'en' ? 'mono' : 'serifm', size: 32, track: 2, color: '#E8E3D9' });

      /* 3 stages side by side */
      const cols = [
        { cx: 420,  title: L.trapLeftTitle,  coins: 10, color: '#DDBD74', show: 1 },
        { cx: 960,  title: L.trapMidTitle,   coins: 15, color: '#F4E0B7', show: step2 },
        { cx: 1500, title: L.trapRightTitle, coins: 7.5, color: '#D9583C', show: step3 },
      ];

      cols.forEach((c, i) => {
        if (c.show <= 0.01) return;
        fr.g({ a: c.show }, () => {
          fr.rect(c.cx - 215, 290, 430, 365, { r: 20, fill: '#14100A', fa: 0.88, color: c.color, a: 0.65, w: 1.8 });
          fr.text(c.title, c.cx, 338, { font: LANG === 'en' ? 'mono' : 'serifm', size: 26, color: c.color });
          const baseY = 588;
          fr.line(c.cx - 110, baseY + 12, c.cx + 110, baseY + 12, { color: '#5D5D5F', w: 1.5 });
          drawCoinStack(fr, c.cx, baseY, c.coins, 130, c.color, 0.95, { stepH: 14 });
          if (i === 2) {
            /* Ghost outline showing missing 2.5 coins from original 10 */
            const origTop = baseY - 9 * 14;
            fr.rect(c.cx - 65, origTop - 10, 130, 35, { r: 8, color: '#FCA5A5', w: 2, dash: [6, 5], a: 0.85 });
            fr.text('-25%', c.cx + 120, origTop + 6, { font: 'latinm', size: 30, color: '#FCA5A5' });
          }
          fr.text(`${c.coins}`, c.cx, 628, { font: 'latinm', size: 36, color: c.color });
        });
      });

      if (step3 > 0.2) {
        fr.text(L.trapLossNote, W / 2, 702, { font: LANG === 'en' ? 'mono' : 'serifm', size: 28, color: '#FCA5A5', a: step3 });
      }
      if (showAllIn > 0.01) {
        fr.rect(360, 738, 1200, 56, { r: 12, fill: '#260E0B', fa: 0.92, color: '#D9583C', w: 1.6, a: showAllIn });
        fr.text(L.trapAllInTitle, W / 2, 766, { font: LANG === 'en' ? 'mono' : 'serifm', size: 25, color: '#FCA5A5', a: showAllIn });
      }
    });
  }

  /* Act IV: Kelly Growth Curve G(f) & Half-Kelly Safe Zone (Bars 34 - 46) */
  function drawKellyCurve(fr, t, a) {
    if (a <= 0.01) return;
    const lt = t - bT(34);
    const drawProg = E.out2(seg(lt, 1.0, 5.2));
    const showLabels = ss(lt, 4.8, 6.2);
    const showHalf = ss(t, bT(41.5), bT(43.2));

    const gx0 = 330, gx1 = 1580, gyTop = 310, gyBot = 740;
    const zeroY = 530; // G(f)=0 line
    const X = f => lerp(gx0, gx1, f);
    const Y = g => clamp(zeroY - g * 3400, gyTop, gyBot);

    fr.g({ a }, () => {
      fr.text(L.curveHeader, W / 2, 232, { font: LANG === 'en' ? 'mono' : 'serifm', size: 29, track: 2, color: '#E8E3D9' });

      /* Axes & Zero baseline */
      fr.line(gx0, zeroY, gx1, zeroY, { color: '#94908B', w: 1.8, dash: [8, 6], a: 0.75 });
      fr.line(gx0, gyTop, gx0, gyBot, { color: '#94908B', w: 1.8, a: 0.75 });
      fr.text('0%', gx0 - 36, zeroY, { font: 'mono', size: 21, color: '#94908B' });
      fr.text(L.axisX, gx1 - 70, zeroY + 34, { font: LANG === 'en' ? 'mono' : 'serifr', size: 22, color: '#94908B' });
      fr.text(L.axisY, gx0 + 100, gyTop - 20, { font: LANG === 'en' ? 'mono' : 'serifr', size: 22, color: '#94908B' });

      [0, 0.2, 0.39, 0.5, 1.0].forEach(fv => {
        const px = X(fv);
        fr.line(px, zeroY - 7, px, zeroY + 7, { color: '#DDBD74', w: 1.6 });
        fr.text(`${Math.round(fv * 100)}%`, px, zeroY + 30, { font: 'mono', size: 21, color: fv === 0.2 ? '#F4E0B7' : '#C4BBB1' });
      });

      /* Half-Kelly safe buffer highlight */
      if (showHalf > 0.01) {
        const hx0 = X(0.08), hx1 = X(0.20);
        fr.rect(hx0, gyTop + 20, hx1 - hx0, zeroY - gyTop - 20, {
          r: 8, fill: '#DDBD74', fa: 0.14 * showHalf, color: '#F4E0B7', w: 1.5, dash: [6, 6], a: showHalf,
        });
        fr.text(L.halfTag, (hx0 + hx1) / 2 + 120, gyTop + 56, {
          font: LANG === 'en' ? 'mono' : 'serifm', size: 23, color: '#F4E0B7', a: showHalf,
        });
      }

      /* Kelly Curve segments (positive gold, negative red) */
      const N = 120;
      const ptsPos = [], ptsNeg = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        if (u > drawProg) break;
        const f = u * 0.99;
        const g = kellyGrowth(f);
        const pt = [X(f), Y(g)];
        if (g >= 0) ptsPos.push(pt);
        else ptsNeg.push(pt);
      }
      if (ptsPos.length > 1) fr.poly(ptsPos, { color: '#F4E0B7', w: 4.5, glow: 12, glowColor: '#DDBD74' });
      if (ptsNeg.length > 1) fr.poly(ptsNeg, { color: '#D9583C', w: 4.5, glow: 12, glowColor: '#D9583C' });

      if (showLabels > 0.01) {
        const pkX = X(0.20), pkY = Y(kellyGrowth(0.20));
        fr.glow(pkX, pkY, 26, '#F4E0B7', 0.45 * showLabels);
        fr.circle(pkX, pkY, 8, { fill: '#F4E0B7', a: showLabels });
        fr.text(L.peakTag, pkX + 20, pkY - 36, { font: LANG === 'en' ? 'mono' : 'serifm', size: 24, color: '#F4E0B7', align: 'l', a: showLabels });

        const zx = X(0.39);
        fr.circle(zx, zeroY, 6, { fill: '#E5984B', a: showLabels });
        fr.text(L.zeroTag, zx + 12, zeroY - 30, { font: LANG === 'en' ? 'mono' : 'serifr', size: 21, color: '#E5984B', align: 'l', a: showLabels });

        const ovX = X(0.50), ovY = Y(kellyGrowth(0.50));
        fr.circle(ovX, ovY, 7, { fill: '#D9583C', a: showLabels });
        fr.text(L.overTag, ovX + 18, ovY + 26, { font: LANG === 'en' ? 'mono' : 'serifr', size: 22, color: '#FCA5A5', align: 'l', a: showLabels });

        fr.text(L.ruinTag, X(0.96) - 20, gyBot - 24, { font: LANG === 'en' ? 'mono' : 'serifm', size: 24, color: '#FCA5A5', align: 'r', a: showLabels });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: { root: 0, drone: 1, bpm: BPM },
    draw(fr, t) {
      const coolMod = ss(t, bT(34), bT(35)) * (1 - ss(t, bT(46), bT(47)));
      fr.look.bg = 'gilt';
      fr.look.bgo = { warm: 1 - 0.45 * coolMod, floor: 0.55, pool: 1 };
      fr.look.bloom = 0.36;
      fr.look.grain = 0.042;

      fr.text(L.watermark, 103, 24, { font: 'mono', size: 14, track: 2, color: '#94908B', align: 'l', a: 0.55 });
      K.hudYear(fr, t, L.chapters, DUR);

      /* Act I-A: Biased Coin Hook (Bars 0 - 4) */
      if (t < bT(4.1)) {
        drawHook(fr, t, fade(t, 0, bT(4.1), 0.45, 0.35));
      }

      /* Act I-B: Gilt Title Card (Bars 4 - 8) */
      if (t >= bT(4) - 0.15 && t <= bT(8) + 0.2) {
        const lt = t - bT(4);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.32 * (1 - Math.abs(lt) / 0.45), '#F4E0B7');
        K.titleGilt(fr, Math.max(0, lt), {
          la: L.titleLa, zh: L.titleZh, tag: L.titleTag,
          size: L.titleSize, track: L.titleTrack,
          cy: 455, tagDy: 245,
          a: fade(t, bT(4), bT(8), 0.2, 0.5),
        });
      }

      /* Act II: 10-Flip Race (Bars 8 - 22) */
      if (t >= bT(7.9) && t <= bT(22.1)) {
        drawRace(fr, t, fade(t, bT(7.9), bT(22.1), 0.45, 0.45));
      }

      /* Act III: Multiplication Trap (Bars 22 - 34) */
      if (t >= bT(21.9) && t <= bT(34.1)) {
        drawMultTrap(fr, t, fade(t, bT(21.9), bT(34.1), 0.45, 0.45));
      }

      /* Act IV: Kelly Curve & Half-Kelly (Bars 34 - 46) */
      if (t >= bT(33.9) && t <= bT(46.1)) {
        drawKellyCurve(fr, t, fade(t, bT(33.9), bT(46.1), 0.45, 0.45));
      }

      /* Act V: Closed-loop Finale & Rule Card (Bars 46 - 56) */
      if (t >= bT(45.9)) {
        const aEnd = fade(t, bT(45.9), DUR, 0.5, 0.8);
        /* Rising steady compounding coin stairs in background */
        fr.g({ a: aEnd * 0.65 }, () => {
          for (let s = 0; s < 6; s++) {
            const k = ss(t, bT(46.2) + s * 0.35, bT(46.8) + s * 0.35);
            drawCoinStack(fr, 410 + s * 220, 740, Math.round((3 + s * 2.5) * k), 110, '#DDBD74', k, { stepH: 13 });
          }
        });
        const cardA = ss(t, bT(49.5), bT(50.8)) * (1 - ss(t, DUR - 0.8, DUR));
        if (cardA > 0.01) {
          const borderGlow = mix('#DDBD74', '#FFF5D6', 0.35 + 0.35 * Math.sin(t * Math.PI / BEAT));
          K.ruleCard(fr, W / 2, 465, 1340, 245, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#0E0A05', border: borderGlow, titleColor: '#F4E0B7',
            titleSize: LANG === 'en' ? 34 : 42, a: cardA,
          });
        }
      }

      /* Beat-aligned unpitched SFX */
      fr.sfx(bT(0.4), 'chord', {});
      fr.sfx(bT(4.0), 'bloom', { root: 2, gain: 0.7 });
      fr.sfx(bT(12.2), 'stamp', { gain: 0.85 });
      fr.sfx(bT(18.8), 'shimmer', { gain: 0.65 });
      fr.sfx(bT(26.0), 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(30.0), 'thud', { gain: 0.65 });
      fr.sfx(bT(34.0), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(41.4), 'soft', { gain: 0.65 });
      fr.sfx(bT(49.5), 'shimmer', { gain: 0.7 });

      drawSubtitles(fr, t);
    },
  });
})();
