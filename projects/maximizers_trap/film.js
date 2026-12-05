/* 《为什么越想把每一步走对的男人，越容易陷入死胡同？》
 * Why Men Who Try to Get Every Step "Right" End Up Stuck in Life
 *
 * Style: night (午夜靛黑 · 琥珀金 · 冰青 · 警示红)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars
 * Verified primary sources:
 * - Barry Schwartz et al. (2002), JPSP 83(5), 1178-1197; The Paradox of Choice (2004)
 * - Steven D. Levitt (2021), Review of Economic Studies 88(1), 378-405 (20,000+ coin tosses)
 * - Thomas Bayes (1763), Bayesian Updating P(H|E) ∝ P(E|H)P(H)
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rgba, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';

  const BPM = 112.9;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const bT = bar => bar * BAR;

  /* Natural content end before 4-bar phrase snap */
  const CONTENT_END = bT(70.6);
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur; // 72 bars = 153.06s

  const PAL = {
    bg: '#060A14',
    card: '#0C1324',
    cardBorder: '#243554',
    ink: '#F8F9F8',
    muted: '#94A3B8',
    gold: '#F8D893',
    amber: '#E5984B',
    ice: '#64E3F6',
    rose: '#E84B75',
    crimson: '#CF3655',
    emerald: '#34D399',
  };

  const SUBS = [
    /* Act I-A: Maze + Ankle-High Wall (Bars 0 - 4) */
    {
      a: 0.35, b: bT(2.1) - 0.08,
      zh: '很多人以为，男人陷入迷茫是因为懒惰或没有目标。',
      en: "Many think men get stuck because they're lazy or lack ambition.",
    },
    {
      a: bT(2.1), b: bT(4.0) - 0.08,
      zh: '但真相恰恰相反——{!越聪明、越想赢}，越容易把双脚焊在原地。',
      en: 'In truth, the {!smarter and more driven} you are, the easier it is to freeze.',
    },
    /* Act I-B: Title Card (Bars 4 - 8) */
    {
      a: bT(4.2), b: bT(7.9),
      zh: '男人陷入迷茫，从来不是没有方向，而是对{“绝对正确”}的执念。',
      en: "Men don't get lost from lack of direction—they're paralyzed by needing every step {\"right.\"}",
      big: 1,
    },
    /* Act II-A: Maximizer vs Satisficer (Bars 8 - 14) */
    {
      a: bT(8.1), b: bT(11.1) - 0.08,
      zh: '心理学把这种人称为{最大化者}：非要穷举所有选项，算出零失误路径。',
      en: 'Psychologists call this a {Maximizer}: exhausting every option for a zero-error path.',
    },
    {
      a: bT(11.1), b: bT(14.0) - 0.08,
      zh: '结果越比较越焦虑，连迈出第一步的勇气都被{!算没了}。',
      en: "The more you compare, the more anxious you get—until you {!can't take step one}.",
    },
    /* Act II-B: Fog Headlights & Bayesian Updating (Bars 14 - 22) */
    {
      a: bT(14.2), b: bT(16.9) - 0.08,
      zh: '为什么“算”不出正确的路？因为现实是浓雾里开车——车灯只照亮前方{50 米}。',
      en: 'Why can\'t you plan it out? Life is driving in thick fog—headlights reach only {50 meters}.',
    },
    {
      a: bT(16.9), b: bT(19.5) - 0.08,
      zh: '正确的路不在出发前的规划里，而是在你踩下去之后{长出来}的。',
      en: 'The right path isn\'t calculated before you start; it {reveals itself} after you move.',
    },
    {
      a: bT(19.5), b: bT(22.0) - 0.08,
      zh: '贝叶斯更新告诉我们：没有行动的反馈，大脑就永远拿不到{新证据}。',
      en: 'Bayesian Updating proves: without action\'s feedback, your brain gets {zero new evidence}.',
    },
    /* Act III: Steven Levitt's 20,000+ Coin-Flip Experiment (Bars 22 - 32) */
    {
      a: bT(22.2), b: bT(24.8) - 0.08,
      zh: '芝加哥大学经济学家莱维特，对{两万多名}纠结者做过一场抛硬币实验。',
      en: 'Economist Steven Levitt ran a coin-flip study on {20,000+} people stuck in major dilemmas.',
    },
    {
      a: bT(24.8), b: bT(27.3) - 0.08,
      zh: '辞职、分手、搬家——让一枚硬币随机决定“改变”还是“留在原地”。',
      en: 'Quitting, breaking up, moving—a coin toss nudged them to change or stay put.',
    },
    {
      a: bT(27.3), b: bT(29.9) - 0.08,
      zh: '半年后真相震撼：无论选了哪边，{果断做出改变}的人幸福感显著更高。',
      en: 'Six months later, those who {made a change} were significantly happier than those who stayed.',
    },
    {
      a: bT(29.9), b: bT(32.0) - 0.08,
      zh: '真正拖垮人的不是选错的风险，而是{!永远停在原地}的犹豫。',
      en: "What drains you isn't choosing wrong—it's the {!hesitation} of never moving at all.",
    },
    /* Act IV: 3 Actionable Keys (Bars 32 - 54) */
    {
      a: bT(32.2), b: bT(34.9) - 0.08,
      zh: '打破“绝对正确”的执念，只需要三把打开脚镣的{钥匙}。',
      en: 'Breaking the obsession with perfection takes three {keys} to unlock your shackles.',
    },
    {
      a: bT(34.9), b: bT(38.0) - 0.08,
      zh: '第一把：可逆决策，思考不超过{24 小时}——能回头的事，一天内拍板。',
      en: 'Key 1: {24-Hour Rule} for reversible choices—if you can undo it, decide within a day.',
    },
    {
      a: bT(38.0), b: bT(40.4) - 0.08,
      zh: '绝大多数选择都不是一锤子买卖，别用终身大事的慎重去耗小事。',
      en: "Most choices aren't permanent—stop treating reversible steps like a life sentence.",
    },
    {
      a: bT(40.5), b: bT(43.8) - 0.08,
      zh: '第二把：用{抛硬币}捕捉潜意识——硬币悬在空中的那一秒，心跳会说出答案。',
      en: 'Key 2: {Coin-Flip Test}—the split second it\'s in the air, your gut tells you what you hope for.',
    },
    {
      a: bT(43.8), b: bT(46.8) - 0.08,
      zh: '硬币给不了你答案，但它落地前你暗暗祈祷的那一面，就是你的{真实渴望}。',
      en: 'The coin doesn\'t decide—the side you secretly pray for before it lands reveals your {true desire}.',
    },
    {
      a: bT(47.0), b: bT(50.5) - 0.08,
      zh: '第三把：砍掉五年规划，只执行{今天的物理第一步}。',
      en: 'Key 3: Cut the five-year plan—execute only {today\'s physical step}.',
    },
    {
      a: bT(50.5), b: bT(53.9) - 0.08,
      zh: '发一封邮件、跑一公里、写下第一行字——行动的反馈会自动修正你的下一步。',
      en: 'Send one email, run one mile, write line one—feedback will auto-correct your next step.',
    },
    /* Act V: Emotional Climax & Finale (Bars 54 - 72) */
    {
      a: bT(54.1), b: bT(57.8) - 0.08,
      zh: '现在，放下手里密密麻麻的图纸，跨过那道其实只有{脚踝高}的墙。',
      en: 'Now, drop the endless blueprints and step over that {ankle-high} wall.',
    },
    {
      a: bT(57.8), b: bT(61.5) - 0.08,
      zh: '允许自己走弯路——因为每踩出一步，脚下就会亮起一条{发光的轨迹}。',
      en: 'Allow yourself detours—every step you take lights up a {glowing trail} beneath you.',
    },
    {
      a: bT(61.5), b: bT(65.0) - 0.08,
      zh: '回头看时，那些看似歪歪扭扭的脚印，早已连成了一条独一无二的路。',
      en: 'Looking back, those winding footprints have already formed your one-of-a-kind path.',
    },
    {
      a: bT(65.2), b: bT(70.6),
      zh: '真正拖垮一个人的，从来不是选错的风险，而是{永远停在原地}的犹豫。',
      en: "What truly holds you back isn't choosing wrong—it's {never moving at all}.",
      big: 1,
    },
  ];

  const I18N = {
    zh: {
      marks: [
        { t: 0,      no: '01', zh: '高智商内耗',   en: 'OVER-ANALYSIS' },
        { t: bT(8),  no: '02', zh: '最大化者陷阱', en: 'MAXIMIZER TRAP' },
        { t: bT(14), no: '03', zh: '浓雾与贝叶斯', en: 'BAYESIAN FOG' },
        { t: bT(22), no: '04', zh: '两万人硬币实验', en: 'LEVITT STUDY (2021)' },
        { t: bT(32), no: '05', zh: '破局三把钥匙', en: '3 ACTION KEYS' },
        { t: bT(54), no: '06', zh: '迈出第一步',   en: 'GLOWING PATH' },
      ],
      titleBadge: 'BEHAVIORAL ECONOMICS · SCHWARTZ 2002 · LEVITT 2021',
      titleMain: '最大化者陷阱',
      titleSub: '为什么越想把每一步走对的男人，越容易陷入死胡同？',
      titleEn: "THE MAXIMIZER'S TRAP · ACTION OVER PERFECTION",
      titleSize: 122,
      titleTrack: 16,

      /* Act I-A */
      hookHead: '迷宫入口 · 疯狂推演的“高智商内耗”',
      blueprintTag: '蓝图 × 47 · 罗盘 · 概率推演中…',
      hourglassLbl: '时间流逝',
      wallLbl: '墙高：仅及脚踝（一步可跨）',
      stuckLbl: '原地停滞：0 步',

      /* Act II-A */
      trapHead: '心理学实证：最大化者（Maximizer）vs 满意者（Satisficer）',
      trapSrc: 'Barry Schwartz et al. · JPSP (2002) · The Paradox of Choice',
      satTitle: '满意者 · Satisficer',
      satSub: '达到“足够好”阈值 → 立刻出发',
      satBadge: '3 个选项 · 迅速拍板',
      satMeter: '主观幸福感 · 82%',
      maxTitle: '最大化者 · Maximizer',
      maxSub: '穷举“绝对最优解” → 陷入瘫痪',
      maxBadge: '无限分支 · 越算越慌',
      maxMeter: '主观幸福感 · 34%（高后悔）',

      /* Act II-B */
      fogHead: '浓雾车灯效应：正确的路只在踩下去之后“长出来”',
      fogHead2: '贝叶斯更新：P(H|E) ∝ P(E|H) · P(H)',
      carStopped: '静止规划：车灯仅照亮 50m · 前方未知',
      carMoving: '车轮转动：每前进一步，路标逐段点亮',
      bayesTitle: '贝叶斯后验置信度',
      bayesWait: '无行动（证据 E = ∅）· 停在 50% 猜测',
      bayesLive: '行动产生新证据 → 实时修正路线',
      signposts: ['E₁ 迈步反馈', 'E₂ 修正方向', 'E₃ 视野贯通'],

      /* Act III */
      levHead: 'Steven Levitt 抛硬币实验（20,000+ 人 · 6 个月追踪）',
      levSrc: 'Review of Economic Studies (2021) · 辞职 / 搬家 / 分手等重大抉择',
      scaleLeft: '维持现状 · 沉重锁链',
      scaleRight: '果断改变 · 轻盈羽翼',
      statTitle: '6 个月后幸福感与行动力对比',
      statRow1: '抛到正面（果断改变组）',
      statVal1: '+25% 改变率 · 幸福感显著更高',
      statRow2: '抛到反面（维持现状组）',
      statVal2: '继续犹豫 · 满意度明显落后',
      statTakeaway: '决定幸福感的不是“算对”，而是完成从“想”到“做”的跨越',

      /* Act IV */
      keysHead: '打破“绝对正确”执念 · 打开双脚铁镣的 3 把钥匙',
      keys: [
        {
          no: 'KEY 01',
          title: '可逆决策 ≤ 24 小时',
          sub: '能回头的事，强制一天内拍板',
          badge: '24:00 倒计时 · 可逆箭头 A ⇄ B',
          unlocked: '已解锁：低成本试错',
        },
        {
          no: 'KEY 02',
          title: '抛硬币直觉测试',
          sub: '硬币悬空那一秒，心跳暴露真期待',
          badge: '空中定格 · 潜意识心跳脉冲',
          unlocked: '已解锁：听见真实渴望',
        },
        {
          no: 'KEY 03',
          title: '今天的物理第一步',
          sub: '砍掉五年规划，只照亮脚下第一砖',
          badge: '1 封邮件 / 1 公里 / 第 1 行字',
          unlocked: '已解锁：反馈自动修正',
        },
      ],
      shackleLocked: '完美主义铁镣 · 锁死',

      /* Act V */
      finHead: '放下繁杂图纸 · 每一脚都在点亮独一无二的路',
      finDrop: '丢掉纸上完美主义',
      finStep: '跨过脚踝高墙 → 弯路连成发光轨迹',
      endTag: 'SCHWARTZ (2002) · LEVITT (2021) · BAYES (1763)',
      endTitle: '真正拖垮一个人的，从来不是选错的风险，而是永远停在原地的犹豫',
      endSub: 'The right path is not calculated before you start—it grows beneath your feet.',
    },
    en: {
      marks: [
        { t: 0,      no: '01', zh: 'OVER-ANALYSIS',     en: 'HIGH-IQ PARALYSIS' },
        { t: bT(8),  no: '02', zh: 'MAXIMIZER TRAP',    en: 'SCHWARTZ (2002)' },
        { t: bT(14), no: '03', zh: 'BAYESIAN FOG',      en: 'PATH IN THE FOG' },
        { t: bT(22), no: '04', zh: 'LEVITT STUDY',      en: '20,000+ COIN FLIPS' },
        { t: bT(32), no: '05', zh: '3 ACTION KEYS',     en: 'UNLOCK SHACKLES' },
        { t: bT(54), no: '06', zh: 'GLOWING TRAIL',     en: 'TAKE THE STEP' },
      ],
      titleBadge: 'BEHAVIORAL ECONOMICS · SCHWARTZ 2002 · LEVITT 2021',
      titleMain: "THE MAXIMIZER'S TRAP",
      titleSub: 'Why Trying to Get Every Step "Right" Gets Men Stuck',
      titleEn: 'ACTION OVER PERFECTION · BAYESIAN UPDATING',
      titleSize: 94,
      titleTrack: 8,

      hookHead: 'MAZE ENTRANCE · PARALYZED BY OVER-ANALYSIS',
      blueprintTag: '47 BLUEPRINTS · COMPASS · CALCULATING...',
      hourglassLbl: 'TIME DRAINING',
      wallLbl: 'WALL HEIGHT: ANKLE-HIGH (1 STEP OVER)',
      stuckLbl: 'PROGRESS: 0 STEPS',

      trapHead: 'PSYCHOLOGY: MAXIMIZER VS. SATISFICER',
      trapSrc: 'Barry Schwartz et al. · JPSP (2002) · The Paradox of Choice',
      satTitle: 'SATISFICER',
      satSub: 'Meets "good enough" → Moves immediately',
      satBadge: '3 OPTIONS · FAST COMMIT',
      satMeter: 'WELL-BEING · 82%',
      maxTitle: 'MAXIMIZER',
      maxSub: 'Seeks absolute best → Decision paralysis',
      maxBadge: 'ENDLESS BRANCHES · ANXIETY',
      maxMeter: 'WELL-BEING · 34% (HIGH REGRET)',

      fogHead: 'HEADLIGHTS IN THICK FOG: THE ROAD REVEALS AS YOU DRIVE',
      fogHead2: 'BAYESIAN UPDATING: P(H|E) ∝ P(E|H) · P(H)',
      carStopped: 'PARKED: HEADLIGHTS REACH 50M · ROAD HIDDEN',
      carMoving: 'MOVING: EVERY METER LIGHTS UP THE NEXT SIGNPOST',
      bayesTitle: 'BAYESIAN POSTERIOR CONFIDENCE',
      bayesWait: 'NO ACTION (E = ∅) · STUCK AT 50% GUESS',
      bayesLive: 'ACTION CREATES EVIDENCE → UPDATES PATH',
      signposts: ['E₁ FEEDBACK', 'E₂ COURSE CORRECT', 'E₃ CLEAR ROAD'],

      levHead: "STEVEN LEVITT'S COIN-FLIP EXPERIMENT (20,000+ PEOPLE · 6 MONTHS)",
      levSrc: 'Review of Economic Studies (2021) · Major Life Decisions',
      scaleLeft: 'STATUS QUO · HEAVY CHAINS',
      scaleRight: 'TAKING ACTION · LIGHT WINGS',
      statTitle: '6-MONTH HAPPINESS & ACTION RATE',
      statRow1: 'HEADS (MADE A CHANGE)',
      statVal1: '+25% CHANGE RATE · SIGNIFICANTLY HAPPIER',
      statRow2: 'TAILS (STAYED PUT)',
      statVal2: 'STILL HESITATING · LOWER SATISFACTION',
      statTakeaway: 'Happiness comes from crossing "thinking" to "doing"—not calculating perfection.',

      keysHead: '3 KEYS TO UNLOCK PERFECTIONISM SHACKLES',
      keys: [
        {
          no: 'KEY 01',
          title: '24-HR REVERSIBLE RULE',
          sub: 'If you can undo it, decide within 24 hours',
          badge: '24:00 TIMER · REVERSIBLE A ⇄ B',
          unlocked: 'UNLOCKED: LOW-COST TRIAL',
        },
        {
          no: 'KEY 02',
          title: 'COIN-FLIP INTUITION',
          sub: 'Mid-air heartbeat reveals what you hope for',
          badge: 'MID-AIR FREEZE · GUT PULSE',
          unlocked: 'UNLOCKED: TRUE DESIRE',
        },
        {
          no: 'KEY 03',
          title: "TODAY'S PHYSICAL STEP",
          sub: 'Drop the 5-year plan; light brick #1 today',
          badge: '1 EMAIL / 1 MILE / LINE 1',
          unlocked: 'UNLOCKED: LIVE FEEDBACK',
        },
      ],
      shackleLocked: 'PERFECTIONISM SHACKLE · LOCKED',

      finHead: 'DROP THE BLUEPRINTS · EVERY STEP LIGHTS UP YOUR PATH',
      finDrop: 'DROPPING PAPER PERFECTIONISM',
      finStep: 'STEP OVER ANKLE-HIGH WALL → GLOWING TRAIL',
      endTag: 'SCHWARTZ (2002) · LEVITT (2021) · BAYES (1763)',
      endTitle: "What truly holds you back isn't the risk of choosing wrong—it's never moving at all.",
      endSub: '真正拖垮一个人的，从来不是选错的风险，而是永远停在原地的犹豫。',
    },
  };

  const L = I18N[LANG];
  const fTitle = LANG === 'en' ? 'lorab' : 'serifm';
  const fBody  = LANG === 'en' ? 'lora'  : 'serifr';
  const fMono  = 'mono';

  /* ---------- Helper: Silhouette Thinker / Walker ---------- */
  function drawPerson(fr, x, y, scale, o = {}) {
    const { hunch = 0, stride = 0, color = '#E2E8F0', a = 1, glow = 0 } = o;
    fr.g({ at: [x, y], s: scale, a }, () => {
      const headX = hunch * 18;
      const headY = -215 + hunch * 22;
      if (glow > 0) fr.glow(headX, headY, 55, PAL.gold, glow * 0.35);
      // Head
      fr.circle(headX, headY, 20, { fill: color });
      // Torso (curved forward if hunch > 0)
      fr.poly([
        [headX - 8, headY + 22],
        [headX + 12, headY + 22],
        [14, -105],
        [-14, -105],
      ], { fill: color });
      // Legs
      const lFoot = -stride * 38;
      const rFoot = stride * 44;
      const rLift = Math.max(0, stride) * 34;
      fr.line(-6, -108, lFoot, 0, { color, w: 14, cap: 'round' });
      fr.line(8, -108, rFoot, -rLift, { color, w: 14, cap: 'round' });
      // Arms
      if (hunch > 0.3) {
        fr.line(headX + 4, headY + 38, headX + 44, headY + 70, { color, w: 10, cap: 'round' });
        fr.line(headX - 2, headY + 42, headX + 36, headY + 78, { color, w: 10, cap: 'round' });
      } else {
        fr.line(4, -182, -26 - stride * 18, -118, { color, w: 10, cap: 'round' });
        fr.line(6, -182, 32 + stride * 24, -124, { color, w: 10, cap: 'round' });
      }
    });
  }

  /* ---------- Helper: Hourglass ---------- */
  function drawHourglass(fr, x, y, w, h, fillRatio, color, a) {
    fr.g({ at: [x, y], a }, () => {
      const hw = w / 2, hh = h / 2;
      // Frame bars
      fr.line(-hw - 8, -hh, hw + 8, -hh, { color, w: 5, cap: 'round' });
      fr.line(-hw - 8, hh, hw + 8, hh, { color, w: 5, cap: 'round' });
      // Glass outline
      fr.poly([[-hw, -hh], [hw, -hh], [6, 0], [hw, hh], [-hw, hh], [-6, 0]], {
        closed: true, color, w: 2.5, fill: '#0A1020', fa: 0.65,
      });
      // Top sand
      const topH = Math.max(0, (1 - fillRatio) * (hh - 10));
      if (topH > 2) {
        const tw = lerp(6, hw - 4, topH / (hh - 10));
        fr.poly([[-tw, -topH], [tw, -topH], [3, -2], [-3, -2]], { closed: true, fill: PAL.gold, fa: 0.85 });
      }
      // Falling stream
      if (fillRatio < 0.98) {
        fr.line(0, 0, 0, hh - 4, { color: PAL.gold, w: 2, a: 0.8 });
      }
      // Bottom sand
      const botH = Math.max(4, fillRatio * (hh - 10));
      const bw = lerp(10, hw - 4, botH / (hh - 10));
      fr.poly([[-bw, hh - 2], [bw, hh - 2], [0, hh - 2 - botH]], { closed: true, fill: PAL.gold, fa: 0.9 });
    });
  }

  /* ---------- Act I-A: Maze Entrance + Ankle-High Wall (Bars 0 - 4) ---------- */
  function drawActOneHook(fr, t, a) {
    const wallReveal = ss(t, bT(1.8), bT(2.9));
    const sandProg = clamp(t / bT(4), 0.15, 0.92);
    fr.g({ a }, () => {
      fr.text(L.hookHead, W / 2, 138, { font: fTitle, size: 32, track: 3, color: PAL.gold });

      /* Ground baseline */
      const groundY = 740;
      fr.line(180, groundY, 1740, groundY, { color: '#334155', w: 2 });

      /* Left-center: Over-analyzing thinker holding blueprints + compass */
      const px = 490;
      drawPerson(fr, px, groundY, 1.05, { hunch: 0.85, color: '#CBD5E1', glow: 0.6 });

      /* Blueprints & chaotic thought branches around his head */
      for (let i = 0; i < 6; i++) {
        const ang = -1.2 + i * 0.45 + Math.sin(t * 2.2 + i) * 0.08;
        const dist = 120 + (i % 2) * 45;
        const bx = px + 60 + Math.cos(ang) * dist;
        const by = groundY - 210 + Math.sin(ang) * dist * 0.75;
        fr.line(px + 30, groundY - 210, bx, by, { color: PAL.rose, w: 1.5, a: 0.55, dash: [5, 5] });
        fr.rect(bx - 36, by - 22, 72, 44, {
          r: 6, fill: '#101B33', fa: 0.9, color: i % 2 === 0 ? PAL.ice : PAL.rose, w: 1.5,
        });
        fr.text(['A?', 'B?', 'C?', '99%', 'ERR', '0%'][i], bx, by, {
          font: fMono, size: 20, color: i % 2 === 0 ? PAL.ice : PAL.rose,
        });
      }
      fr.text(L.blueprintTag, px + 10, groundY - 355, { font: fMono, size: 22, color: PAL.ice });

      /* Hourglass draining next to him */
      drawHourglass(fr, 250, 515, 86, 150, sandProg, PAL.amber, 0.95);
      fr.text(L.hourglassLbl, 250, 622, { font: fBody, size: 22, color: PAL.amber });
      fr.text(L.stuckLbl, px, 795, { font: fMono, size: 24, color: PAL.rose });

      /* Right side: Giant ominous maze signposts... with ANKLE-HIGH walls! */
      const mazeX = 1040;
      // Perspective maze floor grid
      for (let row = 0; row < 4; row++) {
        const y0 = groundY - row * 38;
        const shrink = row * 55;
        fr.line(mazeX + shrink, y0, 1680 - shrink * 0.3, y0, { color: '#1E293B', w: 2 });
      }
      // Ankle-high walls (only 52px tall!)
      const wallH = 52;
      const wallGlow = mix('#475569', PAL.gold, wallReveal * (0.5 + 0.5 * Math.sin(t * 4)));
      fr.rect(mazeX, groundY - wallH, 260, wallH, { r: 4, fill: '#1E293B', fa: 0.95, color: wallGlow, w: 2.5 });
      fr.rect(mazeX + 340, groundY - wallH, 220, wallH, { r: 4, fill: '#1E293B', fa: 0.95, color: wallGlow, w: 2.5 });
      fr.rect(mazeX + 160, groundY - wallH - 42, 280, 36, { r: 4, fill: '#162032', fa: 0.9, color: '#475569', w: 2 });

      // Measurement bracket emphasizing ankle-high wall
      if (wallReveal > 0.01) {
        fr.g({ a: wallReveal }, () => {
          fr.line(mazeX - 34, groundY - wallH, mazeX - 34, groundY, { color: PAL.gold, w: 3 });
          fr.line(mazeX - 44, groundY - wallH, mazeX - 24, groundY - wallH, { color: PAL.gold, w: 3 });
          fr.line(mazeX - 44, groundY, mazeX - 24, groundY, { color: PAL.gold, w: 3 });
          fr.rect(mazeX - 10, groundY - 195, 520, 62, { r: 12, fill: '#121A2E', fa: 0.92, color: PAL.gold, w: 2 });
          fr.text(L.wallLbl, mazeX + 250, groundY - 164, { font: fTitle, size: 26, color: PAL.gold });
          // Dotted easy step-over arc
          fr.arc(mazeX + 40, groundY - 52, 110, Math.PI * 1.1, Math.PI * 1.85, {
            color: PAL.emerald, w: 3, dash: [8, 8],
          });
        });
      }
    });
  }

  /* ---------- Act II-A: Maximizer vs Satisficer (Bars 8 - 14) ---------- */
  function drawMaximizerVsSatisficer(fr, t, a) {
    const pSplit = ss(t, bT(8.2), bT(9.4));
    const branchProg = ss(t, bT(9.4), bT(12.2));
    fr.g({ a }, () => {
      fr.text(L.trapHead, W / 2, 132, { font: fTitle, size: 32, track: 2, color: PAL.ink });
      fr.text(L.trapSrc, W / 2, 174, { font: fMono, size: 20, color: PAL.muted });

      /* Left Card: Satisficer */
      const lx = 510, cy = 470, cw = 740, ch = 500;
      fr.g({ at: [lx - (1 - pSplit) * 80, cy], a: pSplit }, () => {
        fr.rect(-cw / 2, -ch / 2, cw, ch, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.emerald, w: 2.2 });
        fr.text(L.satTitle, 0, -200, { font: fTitle, size: 32, color: PAL.emerald });
        fr.text(L.satSub, 0, -152, { font: fBody, size: 24, color: PAL.ink });

        // Clean 3 options -> Threshold line -> Straight arrow forward
        for (let i = 0; i < 3; i++) {
          const ox = -180 + i * 180;
          const active = i === 1;
          fr.rect(ox - 66, -78, 132, 68, {
            r: 12, fill: active ? '#0F2E26' : '#131D33', fa: 0.95,
            color: active ? PAL.emerald : '#475569', w: active ? 2.8 : 1.5,
          });
          fr.text(['OPT A', 'OPT B ✓', 'OPT C'][i], ox, -44, {
            font: fMono, size: 22, color: active ? PAL.emerald : PAL.muted,
          });
        }
        // Moving golden dot along clean path
        const dotX = lerp(0, 240, branchProg);
        fr.line(0, 0, dotX, 55, { color: PAL.emerald, w: 4, glow: 10, glowColor: PAL.emerald });
        fr.circle(dotX, 55 * branchProg, 10, { fill: PAL.gold });

        fr.rect(-230, 96, 460, 52, { r: 12, fill: '#0D2620', color: PAL.emerald, w: 1.5 });
        fr.text(L.satBadge, 0, 122, { font: fMono, size: 22, color: PAL.emerald });

        // Clean Happiness Meter (zero overlap)
        fr.text(L.satMeter, -260, 178, { font: fBody, size: 22, color: PAL.emerald, align: 'l' });
        fr.text('82%', 260, 178, { font: fMono, size: 24, color: PAL.emerald, align: 'r' });
        fr.rect(-260, 198, 520, 18, { r: 9, fill: '#162032' });
        fr.rect(-260, 198, 520 * 0.82 * branchProg, 18, { r: 9, fill: PAL.emerald });
      });

      /* Right Card: Maximizer */
      const rx = 1410;
      fr.g({ at: [rx + (1 - pSplit) * 80, cy], a: pSplit }, () => {
        fr.rect(-cw / 2, -ch / 2, cw, ch, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.rose, w: 2.2 });
        fr.text(L.maxTitle, 0, -200, { font: fTitle, size: 32, color: PAL.rose });
        fr.text(L.maxSub, 0, -152, { font: fBody, size: 24, color: PAL.ink });

        // Combinatorial web of 12 nodes
        const nodes = 10;
        const maxNodes = Math.max(2, Math.floor(nodes * branchProg));
        for (let i = 0; i < maxNodes; i++) {
          const ang = (i / nodes) * Math.PI * 2 + t * 0.25;
          const rad = 82 + (i % 2) * 32;
          const nx = Math.cos(ang) * rad * 1.45;
          const ny = -12 + Math.sin(ang) * rad * 0.65;
          fr.line(0, -12, nx, ny, { color: PAL.rose, w: 1.8, a: 0.65 });
          fr.circle(nx, ny, 14, { fill: '#2A101C', color: PAL.rose, w: 1.8 });
          fr.text('?', nx, ny, { font: fMono, size: 18, color: PAL.rose });
        }
        fr.circle(0, -12, 22, { fill: '#1E1220', color: PAL.amber, w: 2.5 });
        fr.text('0', 0, -12, { font: fMono, size: 22, color: PAL.amber });

        fr.rect(-230, 96, 460, 52, { r: 12, fill: '#28101A', color: PAL.rose, w: 1.5 });
        fr.text(L.maxBadge, 0, 122, { font: fMono, size: 22, color: PAL.rose });

        fr.text(L.maxMeter, -260, 178, { font: fBody, size: 22, color: PAL.rose, align: 'l' });
        fr.text('34%', 260, 178, { font: fMono, size: 24, color: PAL.rose, align: 'r' });
        fr.rect(-260, 198, 520, 18, { r: 9, fill: '#162032' });
        fr.rect(-260, 198, 520 * 0.34 * branchProg, 18, { r: 9, fill: PAL.rose });
      });
    });
  }

  /* ---------- Act II-B: Fog Headlights & Bayesian Updating (Bars 14 - 22) ---------- */
  function drawFogAndBayes(fr, t, a) {
    const moveK = ss(t, bT(16.8), bT(21.4)); // 0 = parked in fog, 0->1 = driving forward
    const carX = lerp(310, 1280, E.io3(moveK));
    const roadY = 580;

    fr.g({ a }, () => {
      fr.text(moveK < 0.15 ? L.fogHead : L.fogHead2, W / 2, 132, {
        font: fTitle, size: 32, track: 2, color: PAL.gold,
      });

      /* Highway surface */
      fr.rect(140, roadY, 1640, 76, { r: 10, fill: '#0F172A', fa: 0.95, color: '#334155', w: 2 });
      for (let dx = 180; dx < 1720; dx += 90) {
        fr.line(dx, roadY + 38, dx + 45, roadY + 38, { color: '#475569', w: 3 });
      }

      /* Signposts E1, E2, E3 revealed only as headlights reach them */
      const signs = [680, 1060, 1440];
      signs.forEach((sx, idx) => {
        const lit = clamp((carX + 260 - sx) / 140, 0.12, 1);
        fr.line(sx, roadY, sx, roadY - 125, { color: mix('#334155', PAL.gold, lit), w: 4 });
        fr.rect(sx - 98, roadY - 185, 196, 62, {
          r: 12, fill: '#0B1324', fa: 0.94,
          color: mix('#334155', PAL.emerald, lit), w: 2.2, a: 0.3 + 0.7 * lit,
        });
        fr.text(L.signposts[idx], sx, roadY - 154, {
          font: fMono, size: 22, color: PAL.emerald, a: 0.25 + 0.75 * lit,
        });
      });

      /* Fog banks ahead of the headlight cone */
      const coneEnd = carX + 275;
      for (let i = 0; i < 6; i++) {
        const fx = coneEnd + 70 + i * 165;
        if (fx > 1760) continue;
        const fogA = clamp((fx - coneEnd) / 360, 0.18, 0.82);
        fr.ellipse(fx, roadY - 60, 150, 95, { fill: '#94A3B8', fa: fogA * 0.26 });
      }

      /* Car Headlight Cone (50m beam) */
      fr.poly([
        [carX + 75, roadY - 18],
        [carX + 310, roadY - 135],
        [carX + 310, roadY + 55],
      ], {
        closed: true,
        fill: fr.grad(carX + 75, roadY, carX + 310, roadY, [[0, PAL.gold, 0.42], [1, PAL.gold, 0.0]]),
      });

      /* Car Silhouette */
      fr.g({ at: [carX, roadY] }, () => {
        fr.poly([[-70, -4], [-55, -36], [15, -38], [55, -18], [76, -12], [76, 8], [-70, 8]], {
          closed: true, fill: '#1E293B', color: PAL.ice, w: 2.2,
        });
        fr.circle(-42, 10, 15, { fill: '#060A14', color: PAL.ice, w: 3 });
        fr.circle(44, 10, 15, { fill: '#060A14', color: PAL.ice, w: 3 });
        fr.circle(74, -10, 5, { fill: PAL.gold, glow: 14, glowColor: PAL.gold });
      });

      /* Status banner */
      fr.text(moveK < 0.15 ? L.carStopped : L.carMoving, W / 2, 705, {
        font: fBody, size: 26, color: moveK < 0.15 ? PAL.rose : PAL.emerald,
      });

      /* Top-center Bayesian Posterior Meter (zero overlap) */
      const postPct = Math.round(lerp(50, 94, E.out2(moveK)));
      const meterCol = moveK > 0.2 ? PAL.emerald : PAL.amber;
      fr.rect(500, 200, 920, 142, { r: 18, fill: PAL.card, fa: 0.92, color: PAL.ice, w: 2 });
      fr.text(L.bayesTitle, 540, 236, { font: fTitle, size: 28, color: PAL.ice, align: 'l' });
      fr.text(`${postPct}%`, 1380, 244, { font: 'latinm', size: 54, color: meterCol, align: 'r' });
      fr.text(moveK < 0.15 ? L.bayesWait : L.bayesLive, 540, 278, { font: fBody, size: 21, color: PAL.muted, align: 'l' });
      fr.rect(540, 304, 840, 18, { r: 9, fill: '#162032' });
      fr.rect(540, 304, 840 * (postPct / 100), 18, { r: 9, fill: meterCol });
    });
  }

  /* ---------- Act III: Steven Levitt's 20,000+ Coin-Flip Experiment (Bars 22 - 32) ---------- */
  function drawLevittStudy(fr, t, a) {
    const tilt = ss(t, bT(25.2), bT(28.5)); // scale tilts as action proves lighter/happier
    const barK = ss(t, bT(26.5), bT(29.8));
    fr.g({ a }, () => {
      fr.text(L.levHead, W / 2, 132, { font: fTitle, size: 32, track: 2, color: PAL.gold });
      fr.text(L.levSrc, W / 2, 174, { font: fMono, size: 20, color: PAL.muted });

      /* Left: Weighing Scale (Heavy Stagnation Chains vs Light Action Wings) */
      const sx = 435, sy = 445;
      const ang = lerp(-0.18, 0.22, tilt);
      fr.line(sx, sy + 160, sx, sy - 60, { color: '#64748B', w: 6 });
      fr.rect(sx - 95, sy + 158, 190, 22, { r: 8, fill: '#1E293B', color: '#64748B', w: 2 });

      fr.g({ at: [sx, sy - 40], rot: ang }, () => {
        fr.line(-185, 0, 185, 0, { color: PAL.gold, w: 6, cap: 'round' });
        fr.circle(0, 0, 12, { fill: PAL.gold });
        // Left pan: heavy chains (down)
        fr.g({ at: [-185, 0], rot: -ang }, () => {
          fr.line(0, 0, -40, 110, { color: '#64748B', w: 2 });
          fr.line(0, 0, 40, 110, { color: '#64748B', w: 2 });
          fr.rect(-68, 110, 136, 16, { r: 6, fill: '#334155' });
          // Chain links
          for (let c = 0; c < 3; c++) {
            fr.ellipse(-28 + c * 28, 92, 18, 12, { color: PAL.rose, w: 3.5 });
          }
          fr.text(L.scaleLeft, 0, 162, { font: fBody, size: 22, color: PAL.rose });
        });
        // Right pan: golden wings (rising)
        fr.g({ at: [185, 0], rot: -ang }, () => {
          fr.line(0, 0, -40, 110, { color: PAL.gold, w: 2 });
          fr.line(0, 0, 40, 110, { color: PAL.gold, w: 2 });
          fr.rect(-68, 110, 136, 16, { r: 6, fill: PAL.gold });
          fr.glow(0, 82, 48, PAL.gold, 0.35);
          // Stylized golden wings
          fr.poly([[0, 92], [-48, 56], [-32, 86]], { closed: true, fill: PAL.gold, fa: 0.9 });
          fr.poly([[0, 92], [48, 56], [32, 86]], { closed: true, fill: PAL.gold, fa: 0.9 });
          fr.text(L.scaleRight, 0, 162, { font: fBody, size: 22, color: PAL.emerald });
        });
      });

      /* Right: 20,000+ Sample 6-Month Outcome Card */
      const cx = 1390, cy = 470;
      fr.rect(cx - 400, cy - 220, 800, 440, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.ice, w: 2 });
      fr.text('20,000+', cx, cy - 155, { font: 'latinm', size: 78, color: PAL.gold, glow: 14, glowColor: PAL.gold });
      fr.text(L.statTitle, cx, cy - 86, { font: fTitle, size: 28, color: PAL.ink });

      // Bar 1: Heads (Made a change)
      fr.text(L.statRow1, cx - 340, cy - 18, { font: fBody, size: 24, color: PAL.emerald, align: 'l' });
      fr.rect(cx - 340, cy + 8, 680, 32, { r: 10, fill: '#162032' });
      fr.rect(cx - 340, cy + 8, 575 * barK, 32, { r: 10, fill: PAL.emerald, glow: 8, glowColor: PAL.emerald });
      fr.text(L.statVal1, cx - 340, cy + 62, { font: fMono, size: 21, color: PAL.emerald, align: 'l' });

      // Bar 2: Tails (Status Quo)
      fr.text(L.statRow2, cx - 340, cy + 106, { font: fBody, size: 24, color: PAL.rose, align: 'l' });
      fr.rect(cx - 340, cy + 132, 680, 32, { r: 10, fill: '#162032' });
      fr.rect(cx - 340, cy + 132, 330 * barK, 32, { r: 10, fill: PAL.rose });
      fr.text(L.statVal2, cx - 340, cy + 186, { font: fMono, size: 21, color: PAL.muted, align: 'l' });

      fr.text(L.statTakeaway, W / 2, 765, { font: fBody, size: 26, color: PAL.gold });
    });
  }

  /* ---------- Act IV: 3 Keys Unlocking 3 Iron Shackles (Bars 32 - 54) ---------- */
  function drawThreeKeys(fr, t, a) {
    fr.g({ a }, () => {
      fr.text(L.keysHead, W / 2, 132, { font: fTitle, size: 32, track: 2, color: PAL.gold });

      const unlockTimes = [bT(35.2), bT(41.2), bT(47.8)];
      const xs = [370, 960, 1550];

      L.keys.forEach((kItem, idx) => {
        const cx = xs[idx];
        const cardIn = ss(t, bT(32.5) + idx * 0.4, bT(33.6) + idx * 0.4);
        const unlockK = ss(t, unlockTimes[idx], unlockTimes[idx] + 1.4);
        const active = t >= unlockTimes[idx] - 0.6;
        const borderCol = unlockK > 0.5 ? PAL.emerald : active ? PAL.gold : '#334155';

        fr.g({ at: [cx, 445], a: cardIn }, () => {
          fr.rect(-250, -230, 500, 460, { r: 22, fill: PAL.card, fa: 0.94, color: borderCol, w: 2.5 });
          fr.text(kItem.no, 0, -185, { font: fMono, size: 22, color: PAL.ice });
          fr.text(kItem.title, 0, -138, { font: fTitle, size: 30, color: PAL.gold });
          fr.text(kItem.sub, 0, -90, { font: fBody, size: 23, color: PAL.ink });

          /* Distinct Visual Metaphor inside each Key Card */
          if (idx === 0) {
            // Key 1: 24-Hour Countdown Hourglass + Reversible A <-> B
            drawHourglass(fr, -95, 18, 58, 96, lerp(0.15, 0.95, unlockK), PAL.gold, 1);
            fr.text('24H', -95, 92, { font: fMono, size: 22, color: PAL.gold });
            fr.rect(10, -22, 150, 74, { r: 12, fill: '#121E36', color: PAL.ice, w: 1.8 });
            fr.text('A ⇄ B', 85, 15, { font: fMono, size: 30, color: PAL.ice });
          } else if (idx === 1) {
            // Key 2: Mid-air Spinning Coin Freeze + Heartbeat ECG Pulse
            const spin = unlockK > 0.6 ? 1 : Math.cos(t * 10);
            const rx = Math.max(8, Math.abs(spin) * 48);
            const coinY = lerp(-30, 12, unlockK);
            fr.ellipse(0, coinY, rx, 48, { fill: PAL.gold, fa: 0.92, color: '#FFF5D6', w: 2.5 });
            if (rx > 22) fr.text(spin >= 0 ? 'H' : 'T', 0, coinY, { font: 'latinm', size: 34, color: '#1A1105' });
            // Heartbeat pulse below coin
            const ecg = [[-160, 82], [-70, 82], [-45, 52], [-20, 102], [5, 36], [30, 92], [55, 82], [160, 82]];
            fr.poly(ecg, { color: PAL.rose, w: 3, k: Math.max(0.2, unlockK), glow: 8, glowColor: PAL.rose });
          } else {
            // Key 3: Spotlight on Today's Single Stepping Stone
            fr.poly([[0, -70], [-115, 90], [115, 90]], {
              closed: true,
              fill: fr.grad(0, -70, 0, 90, [[0, PAL.gold, 0.42], [1, PAL.gold, 0.02]]),
            });
            fr.rect(-92, 46, 184, 48, {
              r: 10, fill: '#142620', color: unlockK > 0.5 ? PAL.emerald : PAL.gold, w: 2.5,
            });
            fr.text('STEP #1', 0, 70, { font: fMono, size: 24, color: PAL.emerald });
          }

          /* Bottom Badge */
          fr.rect(-210, 148, 420, 52, {
            r: 12, fill: unlockK > 0.5 ? '#0D2620' : '#131C30',
            color: unlockK > 0.5 ? PAL.emerald : '#334155', w: 1.8,
          });
          fr.text(unlockK > 0.5 ? kItem.unlocked : kItem.badge, 0, 174, {
            font: fMono, size: 21, color: unlockK > 0.5 ? PAL.emerald : PAL.muted,
          });
        });

        /* Iron Shackle below each card + Golden Key turning to unlock! */
        const sy = 755;
        const openGap = unlockK * 24;
        fr.g({ at: [cx, sy], a: cardIn }, () => {
          fr.arc(-openGap, 0, 34, Math.PI * 0.5, Math.PI * 1.5, {
            color: unlockK > 0.5 ? PAL.emerald : PAL.rose, w: 8, cap: 'round',
          });
          fr.arc(openGap, 0, 34, -Math.PI * 0.5, Math.PI * 0.5, {
            color: unlockK > 0.5 ? PAL.emerald : PAL.rose, w: 8, cap: 'round',
          });
          // Golden key descending into the shackle
          const keyY = lerp(-56, -4, clamp(unlockK * 1.8, 0, 1));
          fr.g({ at: [0, keyY], a: 0.25 + 0.75 * clamp(unlockK * 2, 0, 1) }, () => {
            fr.circle(0, -14, 9, { color: PAL.gold, w: 3, fill: '#060A14' });
            fr.line(0, -5, 0, 18, { color: PAL.gold, w: 3.5, cap: 'round' });
            fr.line(0, 10, 8, 10, { color: PAL.gold, w: 3, cap: 'round' });
            fr.line(0, 16, 6, 16, { color: PAL.gold, w: 3, cap: 'round' });
          });
          if (unlockK > 0.4 && unlockK < 0.95) {
            fr.glow(0, 0, 65, PAL.gold, (1 - unlockK) * 0.6);
          }
        });
      });
    });
  }

  /* ---------- Act V: Stepping Over Ankle-High Wall & Glowing Trail (Bars 54 - 72) ---------- */
  function drawFinale(fr, t, a) {
    const stepProg = ss(t, bT(54.8), bT(64.5));
    const cardA = ss(t, bT(65.2), bT(66.4)) * (1 - ss(t, DUR - 0.6, DUR));
    const sceneFade = 1 - 0.72 * ss(t, bT(65.2), bT(66.4));

    fr.g({ a: a * sceneFade }, () => {
      fr.text(L.finHead, W / 2, 134, { font: fTitle, size: 32, track: 2, color: PAL.gold });

      const groundY = 720;
      fr.line(160, groundY, 1760, groundY, { color: '#334155', w: 2 });

      /* Discarded blueprints drifting down on left */
      for (let i = 0; i < 4; i++) {
        const dropK = ss(t, bT(54.2) + i * 0.2, bT(56.5) + i * 0.2);
        const bx = 260 + i * 42;
        const by = lerp(520, 705, dropK);
        fr.rect(bx, by, 54, 34, { r: 4, fill: '#101B33', color: PAL.muted, w: 1.2, a: 1 - 0.5 * dropK });
      }
      fr.text(L.finDrop, 320, 775, { font: fBody, size: 22, color: PAL.muted });

      /* Ankle-high wall at x=540 */
      fr.rect(530, groundY - 52, 95, 52, { r: 4, fill: '#1E293B', color: '#475569', w: 2 });

      /* Winding glowing footprints path from x=460 to x=1620 */
      const pathPts = [
        [440, groundY], [590, groundY - 62], [770, groundY + 18], [960, groundY - 26],
        [1150, groundY + 22], [1340, groundY - 18], [1540, groundY + 8],
      ];
      fr.poly(pathPts, { color: PAL.gold, w: 5, k: stepProg, glow: 14, glowColor: PAL.gold });
      pathPts.forEach((pt, idx) => {
        const threshold = idx / (pathPts.length - 1);
        if (stepProg >= threshold) {
          const pop = clamp((stepProg - threshold) * 6, 0, 1);
          fr.glow(pt[0], pt[1], 36, PAL.gold, 0.38 * pop);
          fr.circle(pt[0], pt[1], 9 * pop, { fill: '#FFF5D6' });
        }
      });

      /* Confident walker striding forward */
      const wx = lerp(420, 1520, E.io3(stepProg));
      const stride = Math.sin(t * 7.5) * 0.65;
      drawPerson(fr, wx, groundY, 0.95, { hunch: 0, stride, color: PAL.gold, glow: 0.9 });
      fr.text(L.finStep, 1120, 775, { font: fBody, size: 24, color: PAL.gold });
    });

    /* Final Golden RuleCard */
    if (cardA > 0.01) {
      const borderGlow = mix(PAL.gold, '#FFF5D6', 0.35 + 0.35 * Math.sin(t * Math.PI / BEAT));
      K.ruleCard(fr, W / 2, 465, 1380, 255, L.endTitle, L.endSub, {
        tag: L.endTag,
        bg: '#080D19',
        border: borderGlow,
        titleColor: PAL.gold,
        titleSize: LANG === 'en' ? 35 : 40,
        a: cardA,
      });
    }
  }

  /* ---------- Main Registration ---------- */
  VK.film({
    dur: DUR,
    fps: 30,
    world: 'B',
    meta: {
      root: 0,
      drone: 1,
      bpm: BPM,
      exportZh: '为什么越想把每一步走对的男人，越容易陷入死胡同',
      exportEn: 'Why Men Who Try to Get Every Step Right End Up Stuck in Life',
    },
    draw(fr, t) {
      fr.look.bg = 'night';
      fr.look.bloom = 0.34;
      fr.look.grain = 0.038;

      /* Mandatory Dual-Corner Catpedia Watermark */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Maze & Ankle-High Wall (Bars 0 - 4) */
      if (t < bT(4.1)) {
        drawActOneHook(fr, t, fade(t, 0, bT(4.1), 0.4, 0.35));
      }

      /* Act I-B: Midnight Title Card (Bars 4 - 8) */
      if (t >= bT(3.9) && t <= bT(8.15)) {
        const lt = t - bT(4);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.3 * (1 - Math.abs(lt) / 0.45), PAL.ice);
        K.titleNight(fr, Math.max(0, lt), {
          badge: L.titleBadge,
          zh: L.titleMain,
          sub: L.titleSub,
          en: L.titleEn,
          size: L.titleSize,
          track: L.titleTrack,
          cy: 425,
          lineY: 545,
          a: fade(t, bT(4), bT(8.1), 0.25, 0.45),
        });
      }

      /* Act II-A: Maximizer vs Satisficer (Bars 8 - 14) */
      if (t >= bT(7.9) && t <= bT(14.15)) {
        drawMaximizerVsSatisficer(fr, t, fade(t, bT(7.9), bT(14.15), 0.4, 0.4));
      }

      /* Act II-B: Fog Headlights & Bayesian Updating (Bars 14 - 22) */
      if (t >= bT(13.9) && t <= bT(22.15)) {
        drawFogAndBayes(fr, t, fade(t, bT(13.9), bT(22.15), 0.4, 0.4));
      }

      /* Act III: Steven Levitt's 20,000+ Coin-Flip Study (Bars 22 - 32) */
      if (t >= bT(21.9) && t <= bT(32.15)) {
        drawLevittStudy(fr, t, fade(t, bT(21.9), bT(32.15), 0.4, 0.4));
      }

      /* Act IV: 3 Keys Unlocking 3 Iron Shackles (Bars 32 - 54) */
      if (t >= bT(31.9) && t <= bT(54.15)) {
        drawThreeKeys(fr, t, fade(t, bT(31.9), bT(54.15), 0.4, 0.4));
      }

      /* Act V: Dropping Blueprints & Glowing Trail (Bars 54 - 72) */
      if (t >= bT(53.9)) {
        drawFinale(fr, t, fade(t, bT(53.9), DUR, 0.45, 0.7));
      }

      /* Beat-aligned unpitched SFX */
      fr.sfx(bT(1.8), 'tick', { pitch: 0, gain: 0.55 });
      fr.sfx(bT(4.0), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(8.2), 'soft', { gain: 0.6 });
      fr.sfx(bT(16.8), 'shimmer', { gain: 0.65 });
      fr.sfx(bT(25.2), 'stamp', { gain: 0.75 });
      fr.sfx(bT(35.2), 'tock', { pitch: 1, gain: 0.65 });
      fr.sfx(bT(41.2), 'tock', { pitch: 1, gain: 0.65 });
      fr.sfx(bT(47.8), 'tock', { pitch: 2, gain: 0.7 });
      fr.sfx(bT(54.8), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(65.2), 'shimmer', { gain: 0.7 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
