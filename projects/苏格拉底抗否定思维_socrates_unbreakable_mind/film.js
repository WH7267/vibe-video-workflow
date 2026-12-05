/* 《投石子的500人无人记得，他却活了2400年：看懂苏格拉底，你就不再怕被任何人否定》
 * 500 Forgotten Jurors vs. One Unbreakable Mind
 *
 * Style: gilt (鎏金暗场 · 黑曜石底 #0B0907 · 鎏金 #F4E0B7 · 朱红 #D9583C · 翠绿 #4E9F76)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars (120 bars = 255.09s)
 * Pure deterministic seek(t) — uses VK.hash/VK.rng only, zero cross-frame mutable state.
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

  /* Content-driven adaptive timing snapped up to 4-bar phrase */
  const CONTENT_END = bT(118.5);
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur; // 120 bars = 255.09s

  const PAL = {
    bg: '#0B0907',
    card: '#15110D',
    cardBorder: '#3B2F20',
    ink: '#E8E3D9',
    ivory: '#F1E8D6',
    dim: '#C4BBB1',
    mute: '#94908B',
    gold: '#DDBD74',
    goldHi: '#F4E0B7',
    goldLo: '#9E7735',
    red: '#D9583C',
    seal: '#C94027',
    emerald: '#4E9F76',
    ice: '#7CC6D9',
  };

  /* ---------- Subtitles (Bilingual Dual-Line, concise for single-line crispness) ---------- */
  const SUBS = [
    /* Act I-A: Hook — Unlocked Door & Escape Boat (Bars 0 - 7.2) */
    {
      a: 0.35, b: bT(3.6) - 0.08,
      zh: '监狱大门明明没锁，朋友连{逃跑的船}都买通了，为什么苏格拉底却微笑着端起毒酒？',
      en: 'The prison door was unlocked and his {escape boat} was waiting—so why did Socrates smile and drink the poison?',
    },
    {
      a: bT(3.6), b: bT(7.1),
      zh: '看懂他这辈子最后的选择，你再也不会因为{!“别人怎么看我”}而内耗半秒钟。',
      en: "Understand his final choice, and you'll never lose sleep over {!someone else's opinion} again.",
    },
    /* Act I-B: Title Card (Bars 7.2 - 11.5) */
    {
      a: bT(7.3), b: bT(11.4),
      zh: '为什么你活得这么累？因为你把人生的{方向盘}，交给了无关紧要的{!“路人”}。',
      en: "Why are you always exhausted? Because you handed your {steering wheel} to {!strangers}.",
      big: 1,
    },
    /* Act I-C: 80% Mental Drain & Textbook Strip (Bars 11.5 - 22) */
    {
      a: bT(11.6), b: bT(17.0) - 0.08,
      zh: '我们每天 {!80% 的精神内耗}，都源于试图控制“别人怎么看我”——外界喧嚣其实全是浮云。',
      en: '{!80% of our daily exhaustion} comes from trying to control how others see us—mere passing clouds.',
    },
    {
      a: bT(17.0), b: bT(21.9),
      zh: '剥掉枯燥的教科书标签，两千四百年前的苏格拉底，只是个{拒绝活在别人剧本里}的清醒者。',
      en: 'Strip away dry textbook labels: Socrates was simply a {lucid mind} who refused others’ scripts.',
    },
    /* Act II: Stone-Mason's Son, Bedrock Metaphor & 500 Jurors (Bars 22 - 48) */
    {
      a: bT(22.1), b: bT(28.0) - 0.08,
      zh: '雅典石匠之子放弃安稳手艺与金钱，{赤脚走进集市}追问真理，无视旁人的嘲笑与不解。',
      en: 'The stonemason’s son gave up a safe trade to question truths {barefoot in the Agora}, unbothered by ridicule.',
    },
    {
      a: bT(28.1), b: bT(35.4) - 0.08,
      zh: '真正的通透，是看穿名利评价的浮云后，依然像{海底礁石}般坚定走在自己认定的路上。',
      en: 'True clarity is seeing fame as passing clouds—and standing like {unmoving bedrock} on your chosen path.',
    },
    {
      a: bT(35.6), b: bT(41.5) - 0.08,
      zh: '被 {!500 人陪审团}判死刑、面对绝佳越狱机会，他拒绝违背原则苟活，从容饮下{毒堇汁}。',
      en: 'Condemned by {!500 jurors} and offered an easy escape, he refused to betray his principles and {drank the hemlock}.',
    },
    {
      a: bT(41.6), b: bT(47.8),
      zh: '讨好所有人，是世界上{!性价比最低的投资}；因为你唯一牺牲掉的，是{你自己}。',
      en: 'Pleasing everyone is the {!worst investment} you can make—because the only thing you sacrifice is {yourself}.',
      big: 1,
    },
    /* Act III: Epictetus Dichotomy Panel & Two-Tier Sieve (Bars 48 - 82) */
    {
      a: bT(48.1), b: bT(55.0) - 0.08,
      zh: '痛苦的根源是混淆了“我的事”与“别人的事”——爱比克泰德将其点破为{控制二分法}。',
      en: 'Suffering comes from confusing your business with others’—what Epictetus called the {Dichotomy of Control}.',
    },
    {
      a: bT(55.0), b: bT(60.9) - 0.08,
      zh: '左边是可控的{方向盘（你的行动）}；右边是隔着厚玻璃、你永远碰不到的{!天气屏幕（他评）}。',
      en: 'Left is your reachable {steering wheel (actions)}; behind thick glass sits an untouchable {!weather screen (opinions)}.',
    },
    {
      a: bT(61.1), b: bT(66.5) - 0.08,
      zh: '成熟的心智不是聋掉，而是给大脑装上{两把过滤标尺}，把有效反馈与无关噪音彻底剥离。',
      en: 'A mature mind isn’t deaf—it installs {two filtering standards} to separate real feedback from pure noise.',
    },
    {
      a: bT(66.5), b: bT(74.0) - 0.08,
      zh: '标尺一问{动机与能力}：对方是想帮你解决问题，还是单纯在{!发泄情绪}？',
      en: 'Filter 1 checks {intent & competence}: are they helping you grow, or just {!projecting emotion}?',
    },
    {
      a: bT(74.0), b: bT(81.8),
      zh: '凡是{!不为你的人生后果买单}的人，他们的评价一律按{“背景白噪音”}处理。',
      en: 'Anyone who doesn’t {!pay the price for your choices} gets their opinion filed under {white noise}.',
      big: 1,
    },
    /* Act IV: 3-Minute Bedtime Mental Noise-Reduction Ritual (Bars 82 - 108.5) */
    {
      a: bT(82.1), b: bT(87.0) - 0.08,
      zh: '每天睡前花三分钟做一次{“精神降噪”复盘}，用三个具体问题把能量从噪音里收回来：',
      en: 'Spend 3 minutes every night on a {mental noise-reduction} reset with three concrete questions:',
    },
    {
      a: bT(87.0), b: bT(92.5) - 0.08,
      zh: '第一问·{事实剥离}：今天纠结的事里，哪些是客观事实，哪些只是{!别人的情绪}？',
      en: 'Q1 · {Fact vs. Noise}: What was objective fact today, and what was merely {!someone else’s opinion}?',
    },
    {
      a: bT(92.5), b: bT(98.0) - 0.08,
      zh: '第二问·{主权回收}：在我的可控范围内，今天的行动是否对得起{自己的原则}？',
      en: 'Q2 · {Reclaim Control}: Within my control, did my actions align with {my own principles} today?',
    },
    {
      a: bT(98.0), b: bT(103.9) - 0.08,
      zh: '第三问·{时间校准}：如果五年后再回头看，我现在在意的这些评价还剩多少重量？',
      en: 'Q3 · {Time Calibration}: Five years from now, how much weight will these opinions actually carry?',
    },
    {
      a: bT(104.0), b: bT(108.4),
      zh: '强大从来不是听不见噪音，而是听见所有声音，依然保持{自己的行动方向}。',
      en: 'True strength isn’t being deaf to the noise; it’s hearing every voice and still {holding your course}.',
      big: 1,
    },
    /* Act V: Time's Judgment & Final Echo (Bars 108.5 - 120) */
    {
      a: bT(108.6), b: bT(114.5) - 0.08,
      zh: '投石子的{!五百名陪审员无人被铭记}，而苏格拉底的追问却回响了{两千四百年}。',
      en: 'The {!500 jurors who cast stones vanished} from history, while Socrates’ questions echo {2,400 years later}.',
      big: 1,
    },
    {
      a: bT(114.6), b: bT(119.5),
      zh: '喧嚣终会散去，唯有忠于内心的追问穿越时间——现在，{握紧你的方向盘}。',
      en: 'Noise always fades; only honest inquiry outlives time—now, {grip your own steering wheel}.',
    },
  ];

  const I18N = {
    zh: {
      marks: [
        { t: 0,        no: '00', zh: '门未上锁',   en: 'THE UNLOCKED DOOR · 399 BC' },
        { t: bT(11.5), no: '01', zh: '方向盘与内耗', en: '80% MENTAL DRAIN' },
        { t: bT(22),   no: '02', zh: '浮云与礁石', en: 'CLOUDS VS. BEDROCK' },
        { t: bT(48),   no: '03', zh: '双区控制与滤网', en: 'CONTROL PANEL & SIEVE' },
        { t: bT(82),   no: '04', zh: '睡前精神降噪', en: '3-MIN BEDTIME RESET' },
        { t: bT(108.5),no: '05', zh: '时间的审判', en: '0 JURORS VS. 2,400 YRS' },
      ],
      prisonLabel: '雅典狱室 · 公元前 399 年（《克里同篇》44B）',
      unlockedTag: '门锁未扣 · 逃往色萨利',
      boatLabel: '克里同买通的逃生船',
      noiseDust: '外部评价喧嚣 → 0.0s 内耗',
      titleLa: "ATHENS · 399 BC · PLATO'S CRITO & PHAEDO",
      titleMain: '不被否定',
      titleSize: 164,
      titleTrack: 26,
      titleSub: '为什么你活得这么累？因为你把人生的方向盘交给了路人',
      drainHeader: '现代人的困境：把人生方向盘交给别人，每天损耗 80% 精神电量',
      drainTags: ['他人点赞', '莫名嘲讽', '盲目攀比', '恶意差评'],
      drainGauge: '精神电量 · MENTAL ENERGY',
      drainNote: '模型示意：试图控制不可控的他评 → -80% 损耗',
      stripHeader: '剥掉枯燥的教科书标签：还原一个拒绝活在别人剧本里的清醒者',
      stripLabels: ['教科书考点', '生平背诵', '哲学教条', '他人剧本'],
      lucidBadge: '清醒者 · 自定航向',
      agoraTitle: '公元前 399 年 · 雅典石匠之子放弃安稳，赤脚走进集市追问真理',
      masonTrade: '父亲石匠手艺与安稳财富（舍弃）',
      agoraWalk: '赤脚集市追问 · 无视旁人嘲笑',
      bedrockHeader: '隐喻一：浮云与海底礁石 · PASSING CLOUDS vs. BEDROCK',
      cloudTags: ['世俗名利', '恶意嘲讽', '虚荣评价'],
      bedrockLabel: '内心原则 · 海底礁石（纹丝不动）',
      trialHeader: '面对 500 人陪审团死刑判决与现成退路：拒绝妥协，从容饮下毒堇汁',
      jurorsLabel: '500 人陪审团投票（500 票示意）',
      sealText: '死刑',
      hemlockLabel: '饮下毒堇汁 · Phaedo 117a',
      investHeader: '金句校准 · 为什么讨好所有人是最亏本的买卖？',
      investLeft: '换来的“所有人好评”',
      investRight: '唯一牺牲的“你自己”',
      investCardTitle: '讨好所有人，是世界上性价比最低的投资',
      investCardSub: '因为你唯一牺牲掉的，是你自己 · ROI = -100%',
      panelHeader: '隐喻二：爱比克泰德《手册》1.1（公元 108 年）· 双区控制面板',
      panelLeftTitle: '我的事 · 100% 可控（EPH’ HEMIN）',
      panelLeftItems: ['我的行动', '我的态度', '我的原则'],
      panelWheelLabel: '可控方向盘',
      panelRightTitle: '别人的事 · 0% 不可控（OUK EPH’ HEMIN）',
      panelRightItems: ['他人评价', '世俗流言', '外界毁誉'],
      panelGlassTag: '厚玻璃隔离 · 无法触控的天气屏幕',
      panelWarn: '强行戳玻璃控制他评 → 方向失控！',
      panelOk: '双手握回左区方向盘 → 航向稳固！',
      sieveHeader: '隐喻三：双层信号滤网 · THE NOISE-CANCELING SIEVE',
      sieveInLabel: '外界所有评价涌入',
      sieveTier1Title: '标尺一：动机与能力',
      sieveTier1Desc: '帮我成长 vs. 情绪发泄',
      sieveTier1Reject: '情绪垃圾 / 贴标签 → 弹飞',
      sieveTier2Title: '标尺二：代价承担者',
      sieveTier2Desc: '谁为你的人生后果买单？',
      sieveBinTitle: '背景白噪音',
      sieveBinSub: '不买单者权重 = 0',
      sieveCupTitle: '成长养分',
      sieveCupSub: '承担后果 + 可改进建议',
      sievePunchTitle: '凡是不为你的人生后果买单的人',
      sievePunchSub: '他们的评价，一律按“背景白噪音”处理',
      bedHeader: '落地方法：睡前 3 分钟「精神降噪」复盘法',
      bedTimerLabel: '睡前复盘倒计时',
      bedNoiseLabel: '精神噪音 · MENTAL NOISE (模型示意)',
      bedQCards: [
        { n: '01', t: '事实剥离：哪些是客观事实，哪些只是别人情绪？', left: '客观事实 ✓', right: '他人情绪 ✕' },
        { n: '02', t: '主权回收：可控范围内，行动是否对得起原则？', left: '方向盘回正', right: '原则 ALIGNED' },
        { n: '03', t: '时间校准：五年后再回头看，这些评价还剩多重？', left: '今天 100%', right: '+5 年后 0.01g' },
      ],
      strengthTitle: '强大从来不是听不见外界的噪音',
      strengthSub: '而是听见所有声音，依然保持自己的行动方向',
      echoHeader: '隐喻四：沙漏与 500 颗石子 vs. 穿越 2400 年的长明微光',
      hourglassTitle: '500 颗死刑投票石子（模型示意）',
      hourglassCount: '被记住的陪审员名字：0',
      hourglassSub: '随时间流沙彻底掩埋',
      corridorTitle: '苏格拉底的不灭追问',
      corridorSub: '399 BC → 108 AD → 2026 · 穿透 2,400 年回响至今',
      endTag: 'SOCRATES (399 BC) · EPICTETUS (108 AD) · VIBE CATPEDIA',
      endTitle: '投石子的五百名陪审员无人被铭记，而苏格拉底的追问回响了两千四百年',
      endSub: '喧嚣终会散去 · 握紧属于你的人生方向盘',
    },
    en: {
      marks: [
        { t: 0,        no: '00', zh: 'UNLOCKED DOOR',   en: 'ATHENS · 399 BC' },
        { t: bT(11.5), no: '01', zh: '80% DRAIN',       en: 'THE BORROWED WHEEL' },
        { t: bT(22),   no: '02', zh: 'CLOUDS & BEDROCK',en: 'SOCRATES’ CHOICE' },
        { t: bT(48),   no: '03', zh: 'PANEL & SIEVE',   en: 'DICHOTOMY OF CONTROL' },
        { t: bT(82),   no: '04', zh: 'BEDTIME RESET',   en: '3-MINUTE NOISE FILTER' },
        { t: bT(108.5),no: '05', zh: 'TIME’S VERDICT',  en: '0 JURORS VS. 2,400 YRS' },
      ],
      prisonLabel: "ATHENS PRISON · 399 BC · PLATO'S CRITO 44B",
      unlockedTag: 'UNLATCHED LOCK · ESCAPE ROUTE',
      boatLabel: 'BRIBED ESCAPE BOAT TO THESSALY',
      noiseDust: 'EXTERNAL NOISE → 0.0s LOSS',
      titleLa: "ATHENS · 399 BC · PLATO'S CRITO & PHAEDO",
      titleMain: 'UNBREAKABLE',
      titleSize: 122,
      titleTrack: 12,
      titleSub: "WHY YOU'RE EXHAUSTED: HANDING YOUR STEERING WHEEL TO STRANGERS",
      drainHeader: 'THE MODERN TRAP: HANDING OVER YOUR STEERING WHEEL DRAINS 80% ENERGY',
      drainTags: ['Likes', 'Mockery', 'Comparison', 'Criticism'],
      drainGauge: 'MENTAL ENERGY',
      drainNote: 'Model: Trying to control uncontrollable views → -80% drain',
      stripHeader: 'STRIPPING TEXTBOOK LABELS: ONE LUCID MIND REFUSING OTHERS’ SCRIPTS',
      stripLabels: ['Dry Facts', 'Exam Date', 'Old Dogma', 'Others’ Script'],
      lucidBadge: 'LUCID MIND · SELF-STEERED',
      agoraTitle: "399 BC · STONEMASON'S SON ABANDONED WEALTH TO QUESTION IN THE AGORA",
      masonTrade: 'SAFE TRADE & WEALTH (LEFT BEHIND)',
      agoraWalk: 'BAREFOOT INQUIRY · UNBOTHERED BY RIDICULE',
      bedrockHeader: 'METAPHOR 1: PASSING CLOUDS vs. UNMOVING BEDROCK',
      cloudTags: ['Wealth', 'Mockery', 'Status'],
      bedrockLabel: 'INNER PRINCIPLES · BEDROCK (0mm SHIFT)',
      trialHeader: 'CONDEMNED BY 500 JURORS WITH AN EXIT READY: HE DRANK THE HEMLOCK',
      jurorsLabel: '500-CITIZEN JURY (500 STONES MODEL)',
      sealText: 'DEATH',
      hemlockLabel: 'DRANK HEMLOCK · PHAEDO 117A',
      investHeader: 'KEY INSIGHT · WHY CHASING UNIVERSAL APPROVAL BANKRUPTS YOU',
      investLeft: 'Fleeting "Approval"',
      investRight: 'Your Own Self (ROI -100%)',
      investCardTitle: 'Pleasing everyone is the worst investment you can make',
      investCardSub: 'Because the only thing you sacrifice is yourself',
      panelHeader: 'METAPHOR 2: EPICTETUS ENCHIRIDION 1.1 · SPLIT COCKPIT CONTROL PANEL',
      panelLeftTitle: "MY BUSINESS · 100% IN CONTROL (EPH' HEMIN)",
      panelLeftItems: ['My Actions', 'My Attitude', 'My Principles'],
      panelWheelLabel: 'STEERING WHEEL',
      panelRightTitle: "OTHERS' BUSINESS · 0% IN CONTROL (OUK EPH' HEMIN)",
      panelRightItems: ["Others' Views", 'Rumors', 'Reputation'],
      panelGlassTag: 'THICK GLASS BARRIER · UNTOUCHABLE WEATHER SCREEN',
      panelWarn: 'TAPPING GLASS TO CONTROL OTHERS → COURSE LOST!',
      panelOk: 'HANDS BACK ON WHEEL → STEADY COURSE!',
      sieveHeader: 'METAPHOR 3: TWO-TIER NOISE-CANCELING SIEVE',
      sieveInLabel: 'ALL EXTERNAL OPINIONS',
      sieveTier1Title: 'FILTER 1: INTENT & COMPETENCE',
      sieveTier1Desc: 'Helping grow vs. Venting',
      sieveTier1Reject: 'Toxic Venting → BLOCKED',
      sieveTier2Title: 'FILTER 2: SKIN IN THE GAME',
      sieveTier2Desc: 'Who pays for the outcome?',
      sieveBinTitle: 'WHITE NOISE',
      sieveBinSub: 'No Skin in Game = 0',
      sieveCupTitle: 'GROWTH FUEL',
      sieveCupSub: 'Actionable + Accountable',
      sievePunchTitle: "Anyone who doesn't pay the price for your choices",
      sievePunchSub: 'Gets their opinion filed strictly under WHITE NOISE',
      bedHeader: 'DAILY PRACTICE: 3-MINUTE BEDTIME MENTAL NOISE REDUCTION',
      bedTimerLabel: 'NIGHTLY RESET',
      bedNoiseLabel: 'MENTAL NOISE · dB (ILLUSTRATIVE)',
      bedQCards: [
        { n: '01', t: 'Fact vs. Noise: Objective fact or merely others’ emotion?', left: 'Objective Fact ✓', right: 'Others’ Emotion ✕' },
        { n: '02', t: 'Reclaim Control: Did my actions honor my principles?', left: 'Wheel Centered', right: 'Principles ALIGNED' },
        { n: '03', t: 'Time Calibration: Weight of these views 5 years later?', left: 'Today 100%', right: '+5 Years 0.01g' },
      ],
      strengthTitle: "True strength isn't being deaf to the noise",
      strengthSub: "It's hearing every voice and still holding your course",
      echoHeader: 'METAPHOR 4: 500 STONES IN AN HOURGLASS vs. 2,400-YEAR FLAME',
      hourglassTitle: '500 CONDEMNING STONES (MODEL)',
      hourglassCount: 'JUROR NAMES REMEMBERED: 0',
      hourglassSub: 'Buried beneath shifting sand',
      corridorTitle: "SOCRATES' ETERNAL FLAME",
      corridorSub: '399 BC → 108 AD → 2026 · ECHOING 2,400 YEARS',
      endTag: 'SOCRATES (399 BC) · EPICTETUS (108 AD) · VIBE CATPEDIA',
      endTitle: "The 500 jurors vanished; Socrates' questions echo 2,400 years later",
      endSub: 'Noise always fades · Grip the steering wheel of your own life',
    },
  };

  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'lorab' : 'serif';
  const fBody = LANG === 'en' ? 'lora' : 'serifr';
  const fLabel = LANG === 'en' ? 'mono' : 'sansm';

  /* ---------- Reusable Visual Primitives ---------- */
  function drawThinker(fr, cx, cy, scale, o = {}) {
    const col = o.color || PAL.goldHi;
    const a = o.a == null ? 1 : o.a;
    const reach = o.reach || 0;
    const stride = o.stride || 0;
    const cup = o.cup || 0;
    fr.g({ at: [cx, cy], s: scale, a }, () => {
      if (o.glow) fr.glow(0, -35, 88, col, 0.24 * o.glow);
      fr.circle(0, -82, 17, { fill: col });
      fr.poly([[-23, -56], [23, -56], [29, 18], [-29, 18]], { fill: col, close: true, r: 8 });
      fr.line(-11, 18, -14 - stride * 12, 68, { color: col, w: 9 });
      fr.line(11, 18, 14 + stride * 14, 68, { color: col, w: 9 });
      /* Right arm: calm, reaching, or raising hemlock cup */
      const handX = cup > 0.1 ? lerp(28, 42, cup) : lerp(28, 125, reach);
      const handY = cup > 0.1 ? lerp(-20, -64, cup) : lerp(-20, -48, reach);
      fr.line(18, -46, handX, handY, { color: col, w: 7 });
      fr.circle(handX, handY, 6, { fill: col });
      if (cup > 0.1) {
        fr.poly([[handX - 14, handY - 18], [handX + 14, handY - 18], [handX + 8, handY - 2], [handX - 8, handY - 2]], {
          fill: '#4C361A', color: PAL.goldHi, w: 2, close: true, a: cup, glow: 8, glowColor: PAL.gold,
        });
      }
      fr.line(-18, -46, -28, -12, { color: col, w: 7 });
    });
  }

  function drawSteeringWheel(fr, cx, cy, r, rot, col, a = 1) {
    fr.g({ at: [cx, cy], rot, a }, () => {
      fr.circle(0, 0, r, { color: col, w: 12, glow: 10, glowColor: col });
      fr.circle(0, 0, r - 12, { color: PAL.goldLo, w: 2 });
      fr.circle(0, 0, r * 0.24, { fill: PAL.card, color: col, w: 4 });
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI * 2) / 3 - Math.PI / 2;
        fr.line(Math.cos(ang) * r * 0.24, Math.sin(ang) * r * 0.24, Math.cos(ang) * (r - 6), Math.sin(ang) * (r - 6), {
          color: col, w: 8,
        });
      }
    });
  }

  function drawBoat(fr, cx, cy, scale, bob, a = 1) {
    fr.g({ at: [cx, cy + bob], s: scale, a }, () => {
      fr.glow(0, -30, 140, PAL.gold, 0.2);
      /* Mast & Sail */
      fr.line(0, -10, 0, -128, { color: PAL.goldLo, w: 5 });
      fr.poly([[4, -122], [78, -58], [4, -30]], {
        fill: rgba(PAL.goldHi, 0.22), color: PAL.goldHi, w: 2.2, close: true,
      });
      /* Wooden Hull */
      fr.poly([[-108, -10], [108, -10], [74, 34], [-74, 34]], {
        fill: '#2B2014', color: PAL.goldHi, w: 3, close: true,
      });
      /* Oars */
      fr.line(-38, 8, -68, 48, { color: PAL.gold, w: 3 });
      fr.line(16, 8, -12, 48, { color: PAL.gold, w: 3 });
    });
  }

  /* ---------- Act I-A: Hook — Unlocked Prison Door & Waiting Escape Boat (Bars 0 - 7.2) ---------- */
  function drawActOneHook(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const doorOpen = E.out3(ss(t, 0.35, bT(2.2)));
      const dustK = ss(t, bT(3.6), bT(6.9));
      const bob = Math.sin(t * 2.1) * 5;

      fr.text(L.prisonLabel, W / 2, 152, { font: fLabel, size: 22, track: 3, color: PAL.gold });

      /* Left-center Stone Prison Archway */
      const ax = 360, ay = 225, aw = 500, ah = 530;
      fr.rect(ax, ay, aw, ah, { r: 10, fill: '#110D0A', color: '#4A3C2C', w: 3 });

      /* Swinging Open Iron Gate + Unlatched Padlock */
      const gateW = lerp(aw * 0.94, 82, doorOpen);
      fr.rect(ax + 12, ay + 12, gateW, ah - 24, { r: 4, fill: '#1C1611', fa: 0.78, color: PAL.goldLo, w: 2 });
      for (let i = 1; i <= 4; i++) {
        const bx = ax + 12 + (gateW / 5) * i;
        fr.line(bx, ay + 18, bx, ay + ah - 18, { color: '#6E5A42', w: 3 });
      }
      /* Hanging open padlock on gate edge */
      fr.circle(ax + 12 + gateW + 10, ay + ah * 0.52, 14, { color: PAL.gold, w: 2.5 });
      fr.rect(ax + 12 + gateW - 2, ay + ah * 0.54, 24, 24, { r: 4, fill: '#2B2216', color: PAL.gold, w: 2 });

      /* Calm Socrates inside lifting hemlock cup */
      const cupRaise = E.out3(ss(t, bT(1.5), bT(3.0)));
      drawThinker(fr, 665, 600, 1.32, { color: PAL.goldHi, glow: 1.0, cup: cupRaise });

      /* Golden Escape Route & Waiting Boat on Right */
      const pathA = doorOpen * 0.95;
      if (pathA > 0.02) {
        fr.poly([[760, 720], [920, 720], [1480, 650], [1160, 560]], {
          fill: rgba(PAL.gold, 0.14 * pathA), close: true,
        });
        fr.line(820, 680, 1260, 620, { color: PAL.goldHi, w: 3, k: doorOpen, dash: [10, 8], glow: 10, glowColor: PAL.gold });
        /* Water Ripples under boat */
        for (let w = 0; w < 4; w++) {
          const wy = 655 + w * 22;
          fr.line(1220 - w * 25, wy, 1580 + w * 25, wy, { color: PAL.ice, w: 1.5, a: 0.25 * pathA });
        }
        drawBoat(fr, 1400, 600, 1.05, bob, pathA);
        fr.text(L.unlockedTag, 1040, 535, { font: fLabel, size: 22, color: PAL.goldHi, a: pathA });
        fr.text(L.boatLabel, 1400, 745, { font: fLabel, size: 22, color: PAL.ice, a: pathA });
      }

      /* 500 red judgment particles rushing in and shattering to zero dust at threshold */
      if (dustK > 0.01) {
        for (let i = 0; i < 110; i++) {
          const s1 = hash(i * 19 + 7), s2 = hash(i * 31 + 13);
          const sx = 1720 + s1 * 160, sy = 250 + s2 * 360;
          const prog = clamp(dustK * 1.4 - s1 * 0.4, 0, 1);
          const px = lerp(sx, 860 - s1 * 30, prog);
          const py = sy + Math.sin(prog * 6 + s1 * 10) * 24 * prog;
          const disperse = ss(prog, 0.58, 1);
          const al = (1 - disperse) * 0.85;
          if (al > 0.02) {
            fr.circle(px, py + disperse * 40, lerp(5.5, 2.0, disperse), {
              fill: disperse > 0.3 ? PAL.mute : PAL.red, a: al,
            });
          }
        }
        fr.text(L.noiseDust, 1340, 290, { font: fLabel, size: 24, color: PAL.red, a: ss(dustK, 0.2, 0.55) });
      }
    });
  }

  /* ---------- Act I-C: 80% Mental Drain & Stripping Textbook Labels (Bars 11.5 - 22) ---------- */
  function drawActOneDrainAndStrip(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const isDrain = t < bT(17.0);
      const stripA = ss(t, bT(16.7), bT(17.5));

      if (isDrain) {
        const pA = 1 - ss(t, bT(16.5), bT(17.0));
        fr.g({ a: pA }, () => {
          fr.text(L.drainHeader, W / 2, 160, { font: fHead, size: 30, color: PAL.red });

          const drainK = ss(t, bT(11.8), bT(16.2));
          const energy = Math.round(lerp(100, 20, drainK));
          const wobble = Math.sin(t * 9.5) * 0.38 * drainK;

          /* Steering wheel yanked by 4 red external-validation tethers */
          const wx = 600, wy = 505;
          drawSteeringWheel(fr, wx, wy, 125, wobble, drainK > 0.5 ? PAL.red : PAL.goldHi);

          L.drainTags.forEach((tag, idx) => {
            const tx = 250 + (idx % 2) * 700;
            const ty = 300 + Math.floor(idx / 2) * 370;
            const pk = ss(t, bT(11.9 + idx * 0.65), bT(12.9 + idx * 0.65));
            if (pk <= 0) return;
            fr.line(wx, wy, tx, ty, { color: PAL.red, w: 2.5, k: pk, a: 0.8 });
            fr.rect(tx - 135, ty - 34, 270, 68, { r: 12, fill: '#1F1110', color: PAL.red, w: 2, a: pk });
            fr.text(tag, tx, ty, { font: fLabel, size: 24, color: PAL.red, a: pk });
          });

          K.gauge(fr, 1180, 395, 560, 165, L.drainGauge, energy, 100, {
            dangerAt: 0,
            dangerColor: energy <= 35 ? PAL.red : PAL.gold,
            fmt: v => `${v}%`,
          });
          fr.text(L.drainNote, 1460, 605, { font: fBody, size: 22, color: PAL.dim });
        });
      }

      if (stripA > 0.01) {
        fr.g({ a: stripA }, () => {
          fr.text(L.stripHeader, W / 2, 160, { font: fHead, size: 30, color: PAL.goldHi });
          const peel = E.out3(ss(t, bT(17.5), bT(20.6)));
          const cx = W / 2, cy = 505;

          /* Dashed "Others' Script" frame breaking open */
          fr.rect(cx - 260, cy - 205, 520, 410, {
            r: 18, color: PAL.mute, w: 2, dash: [10, 8], a: 1 - peel * 0.75,
          });
          drawThinker(fr, cx, cy + 25, 1.38, { color: PAL.goldHi, glow: 0.4 + 0.8 * peel, stride: peel * 0.4 });

          /* 4 Textbook Label Cards peeling outward */
          L.stripLabels.forEach((lbl, idx) => {
            const dirX = idx % 2 === 0 ? -1 : 1;
            const dirY = idx < 2 ? -1 : 1;
            const bx = cx + dirX * lerp(140, 510, peel);
            const by = cy + dirY * lerp(95, 165, peel);
            const la = 1 - ss(peel, 0.6, 1.0);
            if (la > 0.02) {
              fr.g({ at: [bx, by], rot: dirX * peel * 0.25, a: la }, () => {
                fr.rect(-135, -36, 270, 72, { r: 10, fill: '#211B16', color: PAL.mute, w: 2 });
                fr.text(lbl, 0, 0, { font: fLabel, size: 24, color: PAL.dim });
              });
            }
          });

          if (peel > 0.45) {
            const ba = ss(peel, 0.45, 0.9);
            fr.rect(cx - 220, 735, 440, 56, { r: 28, fill: '#1D160D', color: PAL.goldHi, w: 2, a: ba });
            fr.text(L.lucidBadge, cx, 763, { font: fLabel, size: 24, color: PAL.goldHi, a: ba });
          }
        });
      }
    });
  }

  /* ---------- Act II: Agora Walk, Metaphor 1 (Clouds vs Bedrock), 500 Jurors & Investment (Bars 22 - 48) ---------- */
  function drawActTwoCoreCase(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const agoraPhase = t < bT(28.1);
      const bedrockPhase = t >= bT(27.8) && t < bT(35.6);
      const trialPhase = t >= bT(35.3) && t < bT(41.6);
      const investPhase = t >= bT(41.3);

      /* Phase 2A: Stone-Mason's Son Walking Barefoot in Agora (Bars 22 - 28.1) */
      if (agoraPhase) {
        const pA = 1 - ss(t, bT(27.5), bT(28.1));
        fr.g({ a: pA }, () => {
          fr.text(L.agoraTitle, W / 2, 160, { font: fHead, size: 30, color: PAL.goldHi });

          /* Left: Fading stone-mason chisel & coins */
          const fadeTrade = 1 - ss(t, bT(22.4), bT(25.0)) * 0.7;
          fr.g({ at: [420, 510], a: fadeTrade }, () => {
            fr.rect(-170, -140, 340, 280, { r: 16, fill: PAL.card, color: PAL.cardBorder, w: 2 });
            fr.rect(-70, -45, 140, 75, { r: 6, fill: '#2B2620', color: PAL.mute, w: 2 });
            fr.circle(55, 55, 22, { fill: PAL.goldLo, color: PAL.gold, w: 2 });
            fr.circle(80, 48, 22, { fill: PAL.goldLo, color: PAL.gold, w: 2 });
            fr.text(L.masonTrade, 0, 108, { font: fLabel, size: 21, color: PAL.mute });
          });

          /* Right: Classical Doric Columns of Athenian Agora & Barefoot Socrates */
          const walkK = ss(t, bT(22.5), bT(27.5));
          const sx = lerp(840, 1460, walkK);
          for (let c = 0; c < 4; c++) {
            const colX = 940 + c * 210;
            fr.rect(colX - 18, 290, 36, 370, { fill: '#1A1510', color: PAL.goldLo, w: 1.6 });
          }
          fr.line(860, 290, 1650, 290, { color: PAL.goldLo, w: 3 });
          fr.line(840, 660, 1660, 660, { color: PAL.goldLo, w: 3 });

          /* Golden footprints & inquiry sparks */
          for (let f = 0; f < 6; f++) {
            const fx = 860 + f * 105;
            if (sx > fx) {
              fr.ellipse(fx, 678, 12, 5, { fill: PAL.goldHi, a: 0.75 });
              fr.text('?', fx + 25, 420 + (f % 2) * 45, { font: 'latinm', size: 42, color: PAL.goldHi, a: 0.7 });
            }
          }
          drawThinker(fr, sx, 588, 1.15, { color: PAL.goldHi, glow: 0.9, stride: Math.sin(t * 6) * 0.5 });
          fr.text(L.agoraWalk, 1250, 735, { font: fLabel, size: 23, color: PAL.goldHi });
        });
      }

      /* Phase 2B: Metaphor 1 — Passing Clouds vs. Submerged Bedrock (Bars 28.0 - 35.6) */
      if (bedrockPhase) {
        const bA = fade(t, bT(27.8), bT(35.6), 0.45, 0.45);
        fr.g({ a: bA }, () => {
          fr.text(L.bedrockHeader, W / 2, 158, { font: fHead, size: 30, color: PAL.goldHi });

          /* Upper Sky: Turbulent Drifting Storm Clouds */
          for (let i = 0; i < 14; i++) {
            const s1 = hash(i * 23 + 5), s2 = hash(i * 37 + 9);
            const cx = ((s1 * 1800 + t * (90 + s2 * 70)) % 1960) - 20;
            const cy = 225 + s2 * 105;
            const rx = 110 + s1 * 80, ry = 34 + s2 * 20;
            fr.ellipse(cx, cy, rx, ry, { fill: i % 3 === 0 ? '#2A1614' : '#24201C', a: 0.62 });
          }
          L.cloudTags.forEach((tag, idx) => {
            const tx = 440 + idx * 520 + Math.sin(t * 1.4 + idx) * 28;
            const ty = 248 + (idx % 2) * 44;
            fr.rect(tx - 125, ty - 26, 250, 52, { r: 26, fill: '#221513', color: PAL.red, w: 1.8, a: 0.88 });
            fr.text(tag, tx, ty, { font: fLabel, size: 23, color: PAL.red });
          });

          /* Sea Horizon & Layered Crashing Waves at y = 460 */
          fr.rect(140, 460, 1640, 320, { r: 16, fill: '#0C161D', fa: 0.68, color: '#213B4A', w: 1.5 });
          for (let layer = 0; layer < 2; layer++) {
            const pts = [];
            for (let x = 150; x <= 1770; x += 30) {
              const wy = 462 + layer * 24 + Math.sin(x * 0.015 + t * (3.2 - layer * 0.9) + layer) * (12 - layer * 3);
              pts.push([x, wy]);
            }
            fr.poly(pts, { color: PAL.ice, w: 2.4 - layer * 0.8, a: 0.45 - layer * 0.15 });
          }

          /* Unmoving Faceted Golden-Veined Bedrock at Center */
          const bx = W / 2;
          fr.glow(bx, 580, 260, PAL.gold, 0.22);
          fr.poly([
            [bx - 210, 775], [bx - 185, 560], [bx - 115, 425], [bx - 10, 388],
            [bx + 110, 420], [bx + 188, 555], [bx + 215, 775],
          ], { fill: '#221B14', color: PAL.goldHi, w: 3.5, close: true, glow: 14, glowColor: PAL.gold });
          /* Facet lines & Golden internal mineral veins */
          fr.line(bx - 10, 388, bx - 42, 565, { color: PAL.goldLo, w: 1.8, a: 0.55 });
          fr.line(bx - 42, 565, bx - 105, 775, { color: PAL.goldLo, w: 1.8, a: 0.45 });
          fr.poly([[bx - 60, 455], [bx - 12, 540], [bx + 42, 625], [bx + 10, 730]], { color: PAL.gold, w: 2.5, a: 0.78 });
          fr.poly([[bx + 70, 475], [bx + 18, 545]], { color: PAL.gold, w: 2, a: 0.65 });

          /* Crashing Spray Particles bouncing off Bedrock */
          for (let sp = 0; sp < 26; sp++) {
            const side = sp % 2 === 0 ? -1 : 1;
            const cycle = (t * 1.4 + hash(sp * 11)) % 1;
            const sx = bx + side * lerp(145, 290, cycle);
            const sy = 465 - Math.sin(cycle * Math.PI) * (55 + hash(sp * 7) * 45);
            fr.circle(sx, sy, 3.5, { fill: PAL.ice, a: (1 - cycle) * 0.85 });
          }
          fr.text(L.bedrockLabel, bx, 690, { font: fHead, size: 28, color: PAL.goldHi });
        });
      }

      /* Phase 2C: 500 Jurors Trial, Refusing Escape & Hemlock Cup (Bars 35.5 - 41.6) */
      if (trialPhase) {
        const tA = fade(t, bT(35.3), bT(41.6), 0.4, 0.4);
        fr.g({ a: tA }, () => {
          fr.text(L.trialHeader, W / 2, 160, { font: fHead, size: 30, color: PAL.goldHi });

          /* Left: 500-Citizen Jury Amphitheater + Seal */
          const jx = 560, jy = 620;
          const arcK = E.out3(ss(t, bT(35.5), bT(38.2)));
          for (let row = 0; row < 4; row++) {
            const rad = 180 + row * 48, cnt = 18 + row * 5;
            for (let j = 0; j < cnt; j++) {
              const ang = Math.PI + (j / (cnt - 1)) * Math.PI;
              const ap = clamp(arcK * 1.4 - row * 0.15 - (j / cnt) * 0.2, 0, 1);
              if (ap <= 0) continue;
              fr.circle(jx + Math.cos(ang) * rad, jy + Math.sin(ang) * rad * 0.72, 6 * ap, { fill: PAL.red, a: 0.78 * ap });
            }
          }
          drawThinker(fr, jx, jy - 10, 1.0, { color: PAL.goldHi, glow: 0.8 });
          fr.text(L.jurorsLabel, jx, 735, { font: fLabel, size: 22, color: PAL.red });

          const sealK = E.outBack(ss(t, bT(37.5), bT(38.4)));
          if (sealK > 0.01) {
            K.seal(fr, jx + 210, 390, 42, [L.sealText], sealK, { rot: -0.12, s: lerp(1.4, 1, sealK) });
          }

          /* Right: Hemlock Chalice raised calmly */
          const cupK = E.out3(ss(t, bT(38.5), bT(40.2)));
          fr.g({ at: [1360, 495], a: cupK }, () => {
            fr.rect(-260, -180, 520, 360, { r: 18, fill: PAL.card, color: PAL.goldLo, w: 2 });
            fr.glow(0, -10, 130, PAL.gold, 0.25);
            fr.poly([[-56, -64], [56, -64], [32, 16], [-32, 16]], {
              fill: '#3A2B18', color: PAL.goldHi, w: 3, close: true, glow: 10, glowColor: PAL.gold,
            });
            fr.line(0, 16, 0, 74, { color: PAL.goldHi, w: 7 });
            fr.line(-44, 74, 44, 74, { color: PAL.goldHi, w: 7 });
            fr.text(L.hemlockLabel, 0, 128, { font: fLabel, size: 24, color: PAL.goldHi });
          });
        });
      }

      /* Phase 2D: Worst Investment Scale + Punchline #3 (Bars 41.5 - 48.0) */
      if (investPhase) {
        const iA = fade(t, bT(41.3), bT(48.0), 0.4, 0.45);
        fr.g({ a: iA }, () => {
          fr.text(L.investHeader, W / 2, 160, { font: fHead, size: 30, color: PAL.goldHi });
          /* Background subtle lopsided comparison cards */
          fr.rect(240, 240, 560, 130, { r: 16, fill: '#1C1412', color: PAL.red, w: 2, a: 0.75 });
          fr.text(L.investLeft, 520, 305, { font: fHead, size: 28, color: PAL.red, a: 0.85 });

          fr.rect(1120, 240, 560, 130, { r: 16, fill: '#16130E', color: PAL.goldHi, w: 2, a: 0.75 });
          fr.text(L.investRight, 1400, 305, { font: fHead, size: 28, color: PAL.goldHi, a: 0.85 });

          /* Center Punchline Card */
          const cardK = E.out3(ss(t, bT(42.0), bT(43.2)));
          K.ruleCard(fr, W / 2, 565, 1440, 250, L.investCardTitle, L.investCardSub, {
            tag: 'SOCRATES · ROI OF INTEGRITY',
            bg: '#100D09',
            border: PAL.goldHi,
            titleColor: PAL.goldHi,
            titleSize: LANG === 'en' ? 38 : 42,
            a: cardK,
          });
        });
      }
    });
  }

  /* ---------- Act III: Metaphor 2 (Split Control Panel) & Metaphor 3 (Two-Tier Sieve) (Bars 48 - 82) ---------- */
  function drawActThreeMechanism(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const panelPhase = t < bT(61.1);
      const sievePhase = t >= bT(60.8);

      /* Metaphor 2: Split Cockpit Dichotomy Control Panel (Bars 48 - 61.1) */
      if (panelPhase) {
        const pA = 1 - ss(t, bT(60.5), bT(61.1));
        fr.g({ a: pA }, () => {
          fr.text(L.panelHeader, W / 2, 156, { font: fHead, size: 30, color: PAL.goldHi });

          /* Outer Cockpit Console Frame */
          fr.rect(140, 210, 1640, 580, { r: 22, fill: '#110E0B', color: PAL.cardBorder, w: 2.5 });

          /* Demo state: Bars 55-58.2 reach across glass (error), Bars 58.2-61 grip wheel (steady) */
          const reachingGlass = t >= bT(55.0) && t < bT(58.2);
          const steadyGrip = t >= bT(58.2);
          const wheelRot = reachingGlass ? Math.sin(t * 14) * 0.48 : 0;
          const leftCol = reachingGlass ? PAL.red : (steadyGrip ? PAL.emerald : PAL.goldHi);

          /* LEFT ZONE: Reachable Steering Wheel */
          fr.rect(175, 240, 740, 444, { r: 16, fill: '#17130D', color: leftCol, w: 2.2 });
          fr.text(L.panelLeftTitle, 545, 285, { font: fLabel, size: 24, color: leftCol });
          drawSteeringWheel(fr, 410, 468, 114, wheelRot, leftCol);
          fr.text(L.panelWheelLabel, 410, 622, { font: fLabel, size: 22, color: PAL.goldHi });

          L.panelLeftItems.forEach((item, idx) => {
            const iy = 378 + idx * 82;
            fr.rect(585, iy - 27, 285, 54, { r: 12, fill: '#201A12', color: leftCol, w: 1.8 });
            fr.text(`✓ ${item}`, 728, iy, { font: fBody, size: 24, color: PAL.ivory });
          });

          /* CENTER THICK GLASS DIVIDER (stops cleanly above bottom status banner) */
          fr.rect(942, 232, 36, 452, {
            r: 8,
            fill: reachingGlass ? rgba(PAL.red, 0.32) : rgba(PAL.ice, 0.22),
            color: reachingGlass ? PAL.red : PAL.ice,
            w: 2.5,
          });

          /* RIGHT ZONE: Untouchable Weather Screen behind Thick Glass */
          fr.rect(1005, 240, 740, 444, { r: 16, fill: '#121519', color: PAL.ice, w: 2, a: 0.85 });
          fr.text(L.panelRightTitle, 1375, 285, { font: fLabel, size: 24, color: PAL.red });

          /* Storm Radar Screen */
          fr.rect(1055, 330, 340, 250, { r: 14, fill: '#171214', color: PAL.red, w: 2 });
          for (let r = 1; r <= 3; r++) {
            fr.circle(1225, 455, r * 35, { color: PAL.red, w: 1.2, a: 0.45 });
          }
          const stormAng = t * 2.2;
          fr.line(1225, 455, 1225 + Math.cos(stormAng) * 100, 455 + Math.sin(stormAng) * 100, {
            color: PAL.red, w: 3, glow: 8, glowColor: PAL.red,
          });

          L.panelRightItems.forEach((item, idx) => {
            const iy = 378 + idx * 82;
            fr.rect(1425, iy - 27, 280, 54, { r: 12, fill: '#1C1414', color: PAL.red, w: 1.5, a: 0.8 });
            fr.text(`✕ ${item}`, 1565, iy, { font: fBody, size: 24, color: PAL.dim });
          });
          fr.text(L.panelGlassTag, 1375, 634, { font: fLabel, size: 21, color: PAL.ice });

          /* Animated Control Hand Indicator: reaching glass vs. gripping left wheel */
          if (reachingGlass) {
            const reachP = Math.abs(Math.sin(t * 5));
            const hx = lerp(890, 942, reachP);
            fr.line(790, 470, hx, 455, { color: PAL.red, w: 5, glow: 10, glowColor: PAL.red });
            fr.circle(hx, 455, 13, { fill: PAL.red, glow: 14, glowColor: PAL.red });
          } else if (steadyGrip) {
            fr.circle(410, 367, 11, { fill: PAL.emerald, glow: 10, glowColor: PAL.emerald });
            fr.circle(308, 544, 11, { fill: PAL.emerald, glow: 10, glowColor: PAL.emerald });
            fr.circle(512, 544, 11, { fill: PAL.emerald, glow: 10, glowColor: PAL.emerald });
          }

          /* Bottom Live Status Banner inside Console (no overlap with glass divider) */
          if (t >= bT(55.0)) {
            const bannerCol = reachingGlass ? PAL.red : PAL.emerald;
            const bannerMsg = reachingGlass ? L.panelWarn : L.panelOk;
            fr.rect(460, 704, 1000, 52, { r: 26, fill: '#0C0A08', color: bannerCol, w: 2.2 });
            fr.text(bannerMsg, W / 2, 730, { font: fLabel, size: 22, color: bannerCol });
          }
        });
      }

      /* Metaphor 3: Two-Tier Noise-Canceling Sieve (Bars 61.0 - 82.0) */
      if (sievePhase) {
        const sA = fade(t, bT(60.8), bT(82.0), 0.45, 0.45);
        fr.g({ a: sA }, () => {
          fr.text(L.sieveHeader, W / 2, 156, { font: fHead, size: 30, color: PAL.goldHi });

          const tier1Active = ss(t, bT(66.5), bT(68.0));
          const tier2Active = ss(t, bT(74.0), bT(75.5));
          const showPunch = ss(t, bT(77.5), bT(78.8));

          /* Funnel / Sieve Outline at Center (x = 700..1220) */
          const fx = W / 2;
          fr.text(L.sieveInLabel, fx, 222, { font: fLabel, size: 23, color: PAL.gold });
          fr.poly([[fx - 260, 260], [fx + 260, 260], [fx + 145, 585], [fx - 145, 585]], {
            fill: '#14100C', color: PAL.goldLo, w: 3, close: true,
          });

          /* Tier 1 Mesh (y = 375): Intent & Competence */
          fr.line(fx - 218, 375, fx + 218, 375, {
            color: tier1Active > 0.1 ? PAL.red : PAL.gold, w: 4, dash: [14, 8],
          });
          /* Tier 2 Mesh (y = 505): Skin in the Game */
          fr.line(fx - 172, 505, fx + 172, 505, {
            color: tier2Active > 0.1 ? PAL.ice : PAL.gold, w: 4, dash: [8, 6],
          });

          /* Animated Incoming Pellets sorted cleanly by both filters */
          for (let i = 0; i < 30; i++) {
            const kind = i % 5 === 0 ? 'good' : (i % 2 === 0 ? 'toxic' : 'bystander');
            const cycle = (t * 0.42 + hash(i * 17 + 3)) % 1;
            const xOff = (hash(i * 29 + 1) - 0.5) * 320;
            if (kind === 'toxic') {
              // Bounces off Tier 1 (y=375) sideways to left
              const py = cycle < 0.45 ? lerp(250, 370, cycle / 0.45) : lerp(370, 445, (cycle - 0.45) / 0.55);
              const px = cycle < 0.45 ? fx + xOff * 0.5 : fx + xOff * 0.5 - (cycle - 0.45) * 420;
              fr.circle(px, py, 7, { fill: PAL.red, a: cycle < 0.85 ? 0.9 : 0.2 });
            } else if (kind === 'bystander') {
              // Passes Tier 1, gets caught at Tier 2 (y=505) & swept right to White Noise Bin
              const py = cycle < 0.6 ? lerp(250, 500, cycle / 0.6) : lerp(500, 610, (cycle - 0.6) / 0.4);
              const px = cycle < 0.6 ? fx + xOff * 0.3 : lerp(fx + xOff * 0.3, 1465, (cycle - 0.6) / 0.4);
              fr.circle(px, py, 6, { fill: PAL.mute, a: 0.85 });
            } else {
              // Good actionable feedback passes BOTH tiers into bottom cup!
              const py = lerp(250, 675, cycle);
              const px = fx + xOff * 0.18 * (1 - cycle * 0.6);
              fr.circle(px, py, 7.5, { fill: PAL.emerald, glow: 8, glowColor: PAL.emerald });
            }
          }

          /* Bottom Cup: Growth Fuel (widened so text never touches borders) */
          fr.poly([[fx - 150, 620], [fx + 150, 620], [fx + 120, 748], [fx - 120, 748]], {
            fill: '#102118', color: PAL.emerald, w: 3, close: true,
          });
          fr.text(L.sieveCupTitle, fx, 672, { font: fHead, size: 27, color: PAL.emerald });
          fr.text(L.sieveCupSub, fx, 712, { font: fBody, size: 20, color: PAL.ivory });

          /* Left Cards: Standard 1 & Standard 2 Explanations (widened to 520px) */
          fr.rect(115, 290, 520, 155, { r: 16, fill: '#1C1211', color: PAL.red, w: 2, a: 0.35 + 0.65 * tier1Active });
          fr.text(L.sieveTier1Title, 375, 336, { font: fHead, size: LANG === 'en' ? 23 : 26, color: PAL.red });
          fr.text(L.sieveTier1Desc, 375, 378, { font: fBody, size: 22, color: PAL.ivory });
          fr.text(L.sieveTier1Reject, 375, 416, { font: fLabel, size: 20, color: PAL.dim });

          fr.rect(115, 480, 520, 155, { r: 16, fill: '#12181D', color: PAL.ice, w: 2, a: 0.35 + 0.65 * tier2Active });
          fr.text(L.sieveTier2Title, 375, 526, { font: fHead, size: LANG === 'en' ? 24 : 26, color: PAL.ice });
          fr.text(L.sieveTier2Desc, 375, 568, { font: fBody, size: 22, color: PAL.ivory });

          /* Right Bin: White Noise (Weight = 0) */
          fr.rect(1285, 470, 500, 175, { r: 16, fill: '#171513', color: PAL.mute, w: 2.2, a: 0.4 + 0.6 * tier2Active });
          fr.text(L.sieveBinTitle, 1535, 525, { font: fHead, size: 30, color: PAL.dim });
          fr.text(L.sieveBinSub, 1535, 578, { font: fLabel, size: 24, color: PAL.red });
          fr.line(fx + 175, 505, 1285, 555, { color: PAL.mute, w: 2.5, dash: [8, 6], a: 0.3 + 0.7 * tier2Active });

          /* Punchline #2 Highlight Overlay at Bars 77.5 - 82 */
          if (showPunch > 0.02) {
            K.ruleCard(fr, W / 2, 490, 1380, 230, L.sievePunchTitle, L.sievePunchSub, {
              tag: 'SKIN IN THE GAME · FILTER 2',
              bg: '#0E0B08',
              border: PAL.goldHi,
              titleColor: PAL.goldHi,
              titleSize: LANG === 'en' ? 38 : 42,
              a: showPunch,
            });
          }
        });
      }
    });
  }

  /* ---------- Act IV: 3-Minute Bedtime Mental Noise-Reduction Ritual (Bars 82 - 108.5) ---------- */
  function drawActFourBedtime(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const punchK = ss(t, bT(104.0), bT(105.2));
      const ritualA = 1 - punchK * 0.85;

      fr.g({ a: ritualA }, () => {
        fr.text(L.bedHeader, W / 2, 156, { font: fHead, size: 32, color: PAL.goldHi });

        const q1 = ss(t, bT(87.0), bT(88.2));
        const q2 = ss(t, bT(92.5), bT(93.7));
        const q3 = ss(t, bT(98.0), bT(99.2));
        const noiseDb = Math.round(82 - q1 * 28 - q2 * 26 - q3 * 16); // 82 -> 54 -> 28 -> 12 dB
        const secLeft = Math.max(0, Math.round(lerp(180, 0, ss(t, bT(83.0), bT(103.5)))));
        const mins = Math.floor(secLeft / 60), secs = String(secLeft % 60).padStart(2, '0');

        /* Left Column: 3-Min Countdown Dial + Mental Noise Meter */
        fr.rect(140, 240, 440, 275, { r: 18, fill: '#15110C', color: PAL.goldLo, w: 2 });
        fr.glow(360, 360, 120, PAL.gold, 0.2);
        const arcEnd = -Math.PI / 2 + Math.PI * 2 * (1 - secLeft / 180);
        fr.circle(360, 360, 74, { color: '#2B2217', w: 8 });
        if (secLeft < 180) fr.arc(360, 360, 74, -Math.PI / 2, arcEnd, { color: PAL.goldHi, w: 8 });
        fr.text(`${mins}:${secs}`, 360, 360, { font: 'latinm', size: 44, color: PAL.goldHi });
        fr.text(L.bedTimerLabel, 360, 472, { font: fLabel, size: 22, color: PAL.gold });

        K.gauge(fr, 140, 545, 440, 140, L.bedNoiseLabel, noiseDb, 100, {
          color: PAL.emerald,
          dangerAt: 40,
          dangerColor: noiseDb > 55 ? PAL.red : PAL.gold,
          fmt: v => `${v} dB`,
        });

        /* Right Column: 3 Specific Bedtime Questions with Mini Visualizers */
        L.bedQCards.forEach((qc, idx) => {
          const trig = bT(87.0 + idx * 5.5);
          const qk = E.out3(ss(t, trig, trig + 1.0));
          const cy = 315 + idx * 185;
          const active = t >= trig;
          const col = active ? PAL.goldHi : PAL.cardBorder;

          fr.rect(630, cy - 72, 1150, 144, {
            r: 16, fill: active ? '#1A140D' : '#120E0A', color: col, w: active ? 2.4 : 1.5, a: 0.4 + 0.6 * qk,
          });
          fr.text(qc.n, 695, cy, { font: 'latinm', size: 46, color: active ? PAL.goldHi : PAL.mute });
          fr.text(qc.t, 765, cy - 26, { font: fHead, size: LANG === 'en' ? 26 : 29, color: PAL.ivory, align: 'l' });

          /* Split Action Pills inside bottom of each question card */
          fr.rect(765, cy + 8, 255, 44, { r: 22, fill: '#122119', color: PAL.emerald, w: 1.5, a: 0.35 + 0.65 * qk });
          fr.text(qc.left, 892, cy + 30, { font: fLabel, size: 20, color: PAL.emerald, a: 0.4 + 0.6 * qk });

          const rCol = idx === 0 ? PAL.red : (idx === 1 ? PAL.goldHi : PAL.ice);
          fr.rect(1045, cy + 8, 275, 44, { r: 22, fill: '#1C1612', color: rCol, w: 1.5, a: 0.35 + 0.65 * qk });
          fr.text(qc.right, 1182, cy + 30, { font: fLabel, size: 20, color: rCol, a: 0.4 + 0.6 * qk });

          /* Right-end mini visual emblem inside each card */
          const vx = 1695;
          if (idx === 0) {
            fr.line(vx - 50, cy, vx - 12, cy - 18, { color: PAL.emerald, w: 2.5, a: 0.4 + 0.6 * qk });
            fr.line(vx - 50, cy, vx - 12, cy + 18, { color: PAL.red, w: 2.5, a: 0.4 + 0.6 * qk });
            fr.circle(vx - 52, cy, 6, { fill: PAL.goldHi, a: 0.4 + 0.6 * qk });
          } else if (idx === 1) {
            drawSteeringWheel(fr, vx - 28, cy + 10, 26, 0, active ? PAL.emerald : PAL.mute, 0.4 + 0.6 * qk);
          } else {
            fr.circle(vx - 62, cy + 10, 14, { fill: PAL.red, a: 0.4 + 0.4 * qk });
            fr.line(vx - 40, cy + 10, vx - 14, cy + 10, { color: PAL.ice, w: 2, a: 0.4 + 0.6 * qk });
            fr.circle(vx - 4, cy + 10, 3.5, { fill: PAL.ice, a: 0.4 + 0.6 * qk });
          }
        });
      });

      /* Punchline #1 Overlay (Bars 104.0 - 108.5) */
      if (punchK > 0.01) {
        K.ruleCard(fr, W / 2, 480, 1420, 240, L.strengthTitle, L.strengthSub, {
          tag: 'MENTAL CLARITY · STEADY COURSE',
          bg: '#0E0B08',
          border: PAL.goldHi,
          titleColor: PAL.goldHi,
          titleSize: LANG === 'en' ? 40 : 44,
          a: punchK,
        });
      }
    });
  }

  /* ---------- Act V: Metaphor 4 (Hourglass & 500 Stones vs. 2,400-Yr Eternal Flame) & Finale (Bars 108.5 - 120) ---------- */
  function drawActFiveEchoAndFinale(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      const endCardA = ss(t, bT(114.6), bT(116.2));
      const splitA = 1 - endCardA * 0.88;

      fr.g({ a: splitA }, () => {
        fr.text(L.echoHeader, W / 2, 156, { font: fHead, size: 30, color: PAL.goldHi });

        /* LEFT: Hourglass with 500 Condemning Stones buried in sand */
        const hx = 520, hy = 465;
        fr.text(L.hourglassTitle, hx, 232, { font: fHead, size: 28, color: PAL.red });
        fr.poly([[hx - 135, hy - 165], [hx + 135, hy - 165], [hx + 14, hy], [hx - 14, hy]], {
          fill: '#17120E', color: PAL.goldLo, w: 3, close: true,
        });
        fr.poly([[hx - 14, hy], [hx + 14, hy], [hx + 135, hy + 165], [hx - 135, hy + 165]], {
          fill: '#17120E', color: PAL.goldLo, w: 3, close: true,
        });
        fr.line(hx - 150, hy - 165, hx + 150, hy - 165, { color: PAL.goldHi, w: 5 });
        fr.line(hx - 150, hy + 165, hx + 150, hy + 165, { color: PAL.goldHi, w: 5 });

        const sandK = ss(t, bT(108.8), bT(113.8));
        /* Rising Sand Mound burying the stones at bottom of hourglass */
        const duneH = lerp(10, 92, sandK);
        fr.poly([[hx - 124, hy + 162], [hx + 124, hy + 162], [hx + 45, hy + 162 - duneH], [hx - 45, hy + 162 - duneH]], {
          fill: '#473B2D', close: true, a: 0.9,
        });
        /* Falling 500 Stone Particles */
        for (let i = 0; i < 65; i++) {
          const s1 = hash(i * 19 + 5), s2 = hash(i * 23 + 11);
          const prog = clamp(sandK * 1.45 - s1 * 0.45, 0, 1);
          const py = lerp(hy - 140 + s2 * 85, hy + 142 - s2 * 35, prog);
          const px = hx + (s1 - 0.5) * (prog < 0.5 ? lerp(130, 16, prog * 2) : lerp(16, 175, (prog - 0.5) * 2));
          fr.circle(px, py, 4.2, { fill: prog > 0.75 ? PAL.mute : PAL.red, a: prog > 0.85 ? 0.35 : 0.85 });
        }
        fr.rect(hx - 230, 668, 460, 56, { r: 12, fill: '#1D1210', color: PAL.red, w: 2 });
        fr.text(L.hourglassCount, hx, 696, { font: fLabel, size: 24, color: PAL.red });
        fr.text(L.hourglassSub, hx, 748, { font: fBody, size: 21, color: PAL.dim });

        /* RIGHT: 2,400-Year Dark Corridor with Eternal Golden Flame */
        const cx = 1380, cy = 470;
        fr.text(L.corridorTitle, cx, 232, { font: fHead, size: 28, color: PAL.goldHi });

        /* Receding Stone Corridor Arches: 399 BC -> 108 AD -> 2026 */
        const years = ['399 BC', '108 AD', '2026'];
        for (let aIdx = 0; aIdx < 3; aIdx++) {
          const sc = 1 - aIdx * 0.24;
          const rw = 380 * sc, rh = 310 * sc;
          fr.rect(cx - rw / 2, cy - rh / 2 + 10, rw, rh, {
            r: rw * 0.28, color: PAL.goldLo, w: 2.2, a: 0.45 + aIdx * 0.2,
          });
          fr.text(years[aIdx], cx - rw / 2 + 52, cy + rh / 2 - 14, { font: 'mono', size: 20, color: PAL.gold });
        }

        /* Unbreakable Eternal Golden Flame & Concentric Light Rings */
        const flicker = 1 + Math.sin(t * 7.5) * 0.08;
        const ripK = ss(t, bT(109.2), bT(114.4));
        for (let r = 0; r < 4; r++) {
          const rp = (ripK * 1.5 + r * 0.25) % 1;
          fr.circle(cx, cy + 10, lerp(24, 175, rp), { color: PAL.goldHi, w: 2.5, a: (1 - rp) * 0.7 });
        }
        fr.glow(cx, cy + 10, 175 * flicker, PAL.gold, 0.38);
        fr.poly([
          [cx, cy - 48 * flicker], [cx + 22, cy + 4], [cx + 14, cy + 32],
          [cx - 14, cy + 32], [cx - 22, cy + 4],
        ], { fill: PAL.goldHi, glow: 18, glowColor: PAL.gold, close: true });

        fr.text(L.corridorSub, cx, 712, { font: fLabel, size: 23, color: PAL.goldHi });
      });

      /* Finale Rule Card + Loop Closure (Steering Wheel + Eternal Flame) */
      if (endCardA > 0.01) {
        const pulse = mix(PAL.gold, PAL.goldHi, 0.4 + 0.4 * Math.sin((t * Math.PI) / BEAT));
        drawSteeringWheel(fr, W / 2, 245, 58, 0, PAL.goldHi, endCardA * 0.92);
        fr.glow(W / 2, 245, 95, PAL.gold, 0.28 * endCardA);
        K.ruleCard(fr, W / 2, 505, 1480, 260, L.endTitle, L.endSub, {
          tag: L.endTag,
          bg: '#0E0B08',
          border: pulse,
          titleColor: PAL.goldHi,
          titleSize: LANG === 'en' ? 35 : 38,
          a: endCardA,
        });
      }
    });
  }

  /* ---------- Main Film Registration ---------- */
  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      root: 0,
      drone: 1,
      bpm: BPM,
      bars: T.bars,
      exportZh: '投石子的500人无人记得，他却活了2400年：看懂苏格拉底，你就不再怕被任何人否定',
      exportEn: '500 Forgotten Jurors vs. One Unbreakable Mind',
    },
    draw(fr, t) {
      fr.look.bg = 'gilt';
      fr.look.bloom = 0.36;
      fr.look.grain = 0.04;

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Hook — Unlocked Prison Door & Waiting Escape Boat (Bars 0 - 7.2) */
      if (t < bT(7.25)) {
        drawActOneHook(fr, t, fade(t, 0, bT(7.25), 0.4, 0.4));
      }

      /* Act I-B: Gilt Title Card (Bars 7.2 - 11.5) */
      if (t >= bT(7.05) && t <= bT(11.6)) {
        const lt = t - bT(7.2);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.28 * (1 - Math.abs(lt) / 0.45), PAL.goldHi);
        K.titleGilt(fr, Math.max(0, lt), {
          la: L.titleLa,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          tag: L.titleSub,
          tagDy: 225,
          cy: 430,
          a: fade(t, bT(7.2), bT(11.55), 0.3, 0.45),
        });
      }

      /* Act I-C: 80% Mental Drain & Stripping Textbook Labels (Bars 11.5 - 22) */
      if (t >= bT(11.3) && t <= bT(22.15)) {
        drawActOneDrainAndStrip(fr, t, fade(t, bT(11.3), bT(22.15), 0.4, 0.4));
      }

      /* Act II: Core Case — Agora, Bedrock, 500 Jurors & Investment (Bars 22 - 48) */
      if (t >= bT(21.9) && t <= bT(48.15)) {
        drawActTwoCoreCase(fr, t, fade(t, bT(21.9), bT(48.15), 0.4, 0.4));
      }

      /* Act III: Mechanism — Split Control Panel & Two-Tier Sieve (Bars 48 - 82) */
      if (t >= bT(47.9) && t <= bT(82.15)) {
        drawActThreeMechanism(fr, t, fade(t, bT(47.9), bT(82.15), 0.4, 0.4));
      }

      /* Act IV: Daily Method — 3-Min Bedtime Mental Noise Reduction (Bars 82 - 108.5) */
      if (t >= bT(81.9) && t <= bT(108.65)) {
        drawActFourBedtime(fr, t, fade(t, bT(81.9), bT(108.65), 0.4, 0.4));
      }

      /* Act V: Time's Judgment — Hourglass vs. 2,400-Yr Eternal Flame & Finale (Bars 108.5 - 120) */
      if (t >= bT(108.3)) {
        drawActFiveEchoAndFinale(fr, t, fade(t, bT(108.3), DUR, 0.45, 0.7));
      }

      /* Beat-aligned Event SFX */
      fr.sfx(bT(0.4), 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bT(3.6), 'tick', { pitch: 0, gain: 0.55 });
      fr.sfx(bT(7.2), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(12.0), 'tick', { pitch: 1, gain: 0.55 });
      fr.sfx(bT(28.1), 'rise', { gain: 0.65 });
      fr.sfx(bT(37.5), 'stamp', { gain: 0.75 });
      fr.sfx(bT(42.0), 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bT(48.1), 'bloom', { root: 2, gain: 0.7 });
      fr.sfx(bT(55.0), 'tock', { pitch: 0, gain: 0.65 });
      fr.sfx(bT(58.2), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(66.5), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(74.0), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(87.0), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(92.5), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(98.0), 'tick', { pitch: 2, gain: 0.65 });
      fr.sfx(bT(104.0), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(108.6), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(114.6), 'bloom', { root: 2, gain: 0.85 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'gilt', { lang: LANG });
    },
  });
})();
