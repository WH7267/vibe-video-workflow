/* 《投出 100 份简历石沉大海：应届生不是怕从零开始，而是连“从零开始”的门票都拿不到》
 * Why Graduates Can't Even Start From Zero: Breaking the Experience Trap
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 暖金 #F8D893 · 冰青 #64E3F6 · 警示红 #E84B75 · 行动绿 #34D399)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars (108 bars = 229.58s)
 * Verified primary sources:
 * - TalentWorks Study (c. 2017–2018): 61% of 95,363 "entry-level" postings required 3+ yrs experience
 * - Akerlof, G. A. (1970), QJE 84(3), 488–500: The Market for "Lemons" (Information Asymmetry)
 * - Spence, A. M. (1973), QJE 87(3), 355–374: Job Market Signaling (Costly Signals vs. Cheap Talk)
 * - Kahneman, D., & Tversky, A. (1979), Econometrica 47(2), 263–291; (1992) JRU 5(4): Loss Aversion (~2x)
 * Pure deterministic seek(t) — uses VK.hash only, zero cross-frame mutable state.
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
  const CONTENT_END = bT(106.5);
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur; // 108 bars = 229.58s (~3m 50s)

  const PAL = {
    bg: '#060A14',
    card: '#0C1324',
    cardHi: '#121D36',
    border: '#26395E',
    ink: '#F8F9F8',
    sub: '#E2E8F0',
    mute: '#94A3B8',
    dim: '#64748B',
    gold: '#F8D893',
    amber: '#E5984B',
    ice: '#64E3F6',
    rose: '#E84B75',
    crimson: '#CF3655',
    emerald: '#34D399',
  };

  const PROFILE = {
    id: 'night',
    name: '夜曲',
    en_name: 'Night Cinema',
    world: 'C',
    font: 'serifr',
    palette: {
      bg: '#03040A',
      ink: '#F8F9F8',
      accent: '#64E3F6',
      secondary: '#F8D893',
      muted: '#879399',
    },
    look: { bloom: 0.72, grain: 0.04 },
  };

  /* ---------- Bilingual Dual-Line Subtitles (concise single-line primary) ---------- */
  const SUBS = [
    /* Act I-A: Hook — 100 Resumes & Revolving Door (Bars 0 - 8) */
    {
      a: 0.25, b: bT(4.0) - 0.08,
      zh: '投出 {!100 份简历}石沉大海，面试官却只问一句：{“你有相关经验吗？”}',
      en: 'You send {!100 resumes} into the void, only to hear: {“Do you have experience?”}',
    },
    {
      a: bT(4.0), b: bT(7.9),
      zh: '没公司肯录用，我去哪找经验？这个{!“先有鸡还是先有蛋”}的死循环把无数人挡在门外。',
      en: 'How do you get experience if no one hires you? This {!chicken-or-egg loop} locks millions out.',
    },
    /* Act I-B: Title Card (Bars 8 - 12.2) */
    {
      a: bT(8.1), b: bT(12.1),
      zh: '应届生不是怕从零开始，而是连{“从零开始”的门票}都拿不到。',
      en: 'Graduates aren’t afraid of starting from zero—they’re denied the {ticket to start at all}.',
      big: 1,
    },
    /* Act II: Absurdity & Economic Root Cause (Bars 12.2 - 42) */
    {
      a: bT(12.3), b: bT(18.5) - 0.08,
      zh: '明明标着“初级岗位”，却要求 1 到 3 年经验——统计显示，{!61% 的初级岗}都在这么干！',
      en: 'Jobs labeled “entry-level” still demand 1–3 years—data shows {!61% of entry roles} do this.',
    },
    {
      a: bT(18.5), b: bT(25.0) - 0.08,
      zh: '在{信息不对称}下，只写“学习能力强”的简历，在信号经济学里等于{!零成本废话}。',
      en: 'Under {information asymmetry}, buzzwords like “fast learner” carry {!zero signaling value}.',
    },
    {
      a: bT(25.0), b: bT(32.0) - 0.08,
      zh: '行为经济学里的{!损失厌恶}更残酷：雇主眼里，招错人的痛感是招对人收益的{!两倍}。',
      en: 'Under {Loss Aversion}, a bad hire hurts employers {!twice as much} as a good hire feels.',
    },
    {
      a: bT(32.0), b: bT(41.9),
      zh: '当场算笔账：纯白纸按两倍风险折算预期净亏 {!-5}；自带成品压低风险，立刻翻正到 {+7.3}！',
      en: 'Do the math: a 50/50 blank resume scores {!-5} under 2× risk; Day-1 proof flips it to {+7.3}!',
    },
    /* Act III: 3-Step Breakthrough & Key Forging (Bars 42 - 84) */
    {
      a: bT(42.1), b: bT(48.0) - 0.08,
      zh: '既然企业怕不确定性，就别求对方“给个机会”，而是递出降低试错成本的{第一天证据}。',
      en: 'Since employers fear uncertainty, stop begging for a chance—hand over upfront {Day-1 proof}.',
    },
    {
      a: bT(48.0), b: bT(58.0) - 0.08,
      zh: '第一步·{落地可见成果}：删掉空洞词藻，甩出你做的账号、设计作品集或行业拆解报告！',
      en: 'Step 1 · {Tangible Proof}: Delete buzzwords—show a live account, portfolio, or teardown.',
    },
    {
      a: bT(58.0), b: bT(68.0) - 0.08,
      zh: '第二步·{拓宽积累路径}：打破“大厂实习”执念，小团队实战、校园统筹和独立小项目都算数！',
      en: 'Step 2 · {Widen Your Path}: Drop big-tech obsession—small teams, campus ops, and micro-ventures count.',
    },
    {
      a: bT(68.0), b: bT(78.0) - 0.08,
      zh: '第三步·{可迁移核心能力}：工牌只能刷一扇门，把拆解问题、检索与独立交付装进{随身工具箱}！',
      en: 'Step 3 · {Portable Skills}: A badge opens one door; a {portable skill toolbox} opens them all.',
    },
    {
      a: bT(78.0), b: bT(83.9),
      zh: '把这三块积木扣在一起，你就不用等里面开门，而是亲手铸出了自己的{入场钥匙}！',
      en: 'Snap those three blocks together, and you forge your own {physical entry key}!',
    },
    /* Act IV: Unlock, Coordinate Map & Closure (Bars 84 - 108) */
    {
      a: bT(84.1), b: bT(92.0) - 0.08,
      zh: '不再站在门外苦等批准，带着亲手打磨的成果{推门而入}，死循环在这一刻彻底解开！',
      en: 'Stop waiting outside for permission—turn your key, {unlock the door}, and break the loop!',
      big: 1,
    },
    {
      a: bT(92.0), b: bT(100.0) - 0.08,
      zh: '摆在一张图上：空白承诺把你锁在{!高风险拒录区}，第一天证据直接把你推进{录用绿洲}。',
      en: 'On one map: blank promises trap you in {!high risk}; Day-1 proof sweeps you into {offers}.',
    },
    {
      a: bT(100.0), b: bT(107.4),
      zh: '真正的入场券不是公司盖章，而是你{解决真实问题的轨迹}——现在就开始造你的第一份证据。',
      en: 'Your real ticket isn’t a company stamp—it’s {problems you’ve solved}. Build your proof today.',
      big: 1,
    },
  ];

  /* ---------- Localized Scene Labels ---------- */
  const TEXT = {
    zh: {
      marks: [
        { t: bT(0.1),  no: '01', zh: '死循环现场',   en: 'THE EXPERIENCE PARADOX' },
        { t: bT(12.2), no: '02', zh: '商业风险真相', en: 'ECONOMICS OF HIRING RISK' },
        { t: bT(42.0), no: '03', zh: '自造第一天证据', en: 'MANUFACTURING DAY-1 PROOF' },
        { t: bT(84.0), no: '04', zh: '自带价值破门', en: 'BREAKING THE LOOP' },
      ],
      titleBadge: 'BEHAVIORAL ECONOMICS · JOB MARKET SIGNALING',
      titleMain: '破局经验陷阱',
      titleSize: 154,
      titleTrack: 34,
      titleSub: '如何自造“从零开始”的入场券',
      titleCite: 'AKERLOF (1970) · SPENCE (1973) · KAHNEMAN & TVERSKY (1979)',
      /* Beat 1: 100 Resumes */
      hookTitle: '求职黑洞 · 投递实时追踪',
      hookSent: '已投递简历',
      hookReplies: '收到面试回复',
      hookBubble: '“请问你有相关经验吗？”',
      hookSubTag: '典型求职困境示意 · SCENARIO',
      /* Beat 2: Revolving Door */
      doorOuter: '门外：需要经验才能进入',
      doorInner: '门内：进入才能获得经验',
      doorLoop: '死循环次数',
      doorCenter: '零经验',
      /* Beat 4: 61% Stat */
      jdHeader: '岗位名称：初级 / 应届生专员',
      jdBadge: 'ENTRY-LEVEL',
      jdLines: ['· 协助团队推进日常项目执行', '· 本科及以上学历，沟通顺畅', '· 要求：1–3 年相关行业工作经验'],
      jdStamp: '自相矛盾',
      statNum: '61%',
      statLabel: '的“初级/入门岗”实际要求工作经验',
      statCite: '来源：TalentWorks (95,363 份全职岗位样本)',
      /* Beat 5: Info Asymmetry & Signaling */
      wallTitle: '信息不对称墙 · Akerlof (1970)',
      candSide: '求职者视角（隐藏信息）',
      candReal: '真实执行力 · 潜力 · 责任心',
      hrSide: '雇主视角（只见简历）',
      buzzList: ['“学习能力强”', '“抗压能力强”', '“精通办公软件”', '“热爱本行业”'],
      sigTitle: 'Spence (1973) 信号含金量检测',
      sigLabel: '信号获取成本 = ¥0（零门槛廉价废话）',
      /* Beat 6: Balance Scale */
      scaleTitle: '雇主决策天平 · 损失厌恶 (Kahneman & Tversky)',
      scaleRight: '纯文字白纸简历',
      scaleRightWt: '0.1g · 空口承诺',
      scaleWeights: ['老员工带教工时', '业务试错容错成本', '教会就跳槽风险'],
      scaleMult: '×2.0 损失厌恶放大',
      /* Beat 7: Live Math Risk Ledger */
      ledgerTitle: '雇主招人风险算账表（风险决策模型 · MODEL）',
      ledgerSub: '假设招对收益 +10，错招损失 -10（损失厌恶权重 ×2）',
      candATitle: '候选人 A · 纯白纸（“我愿意学”）',
      candARows: ['50% 概率合适：0.5 × (+10)', '50% 概率错招：0.5 × (-10 × 2)'],
      candAScore: '-5.0',
      candAStamp: '拒录 REJECTED',
      candBTitle: '候选人 B · 自带第一天证据',
      candBRows: ['85% 概率胜任：0.85 × (+10)', '15% 概率磨合：0.15 × (-4 × 2)'],
      candBScore: '+7.3',
      candBStamp: '录用 HIRED',
      /* Beat 8: Shift */
      oldAsk: '“请给我一个从零开始的机会…”',
      newProof: '第一天证据 · DAY-1 PROOF',
      shiftSub: '把抽象的“潜力承诺”，变成可检验的确定性',
      /* Beat 9: Step 1 */
      s1Tag: 'STEP 1 · 落地可见成果',
      s1Old: ['熟悉新媒体运营', '学习能力强', '熟练使用设计软件'],
      s1Cards: [
        { title: '实战自媒体账号', stat: '12.4K 真实曝光曲线', sub: '内容策划 · 涨粉复盘' },
        { title: '完整设计作品集', stat: '6 套可交互原型', sub: '解决真实痛点的改版' },
        { title: '深度行业拆解报告', stat: '32 页竞品结构分析', sub: '直接能用于团队开会' },
      ],
      s1Punch: '写十遍“学习能力强”  <  甩出 1 个亲手做的成品',
      /* Beat 10: Step 2 */
      s2Tag: 'STEP 2 · 拓宽经验积累路径',
      s2Cage: '执念窄门：只有大厂实习才算经验',
      s2Tracks: [
        { title: '小团队实战项目', sub: '从 0 到 1 扛起具体模块' },
        { title: '校园大型活动统筹', sub: '预算 · 招商 · 现场调度' },
        { title: '独立小商业闭环', sub: '摆摊/接单/跑通真实交易' },
      ],
      s2Pool: '有效经验蓄水池',
      /* Beat 11: Step 3 (Fixed Badge vs Toolbox) */
      s3Tag: 'STEP 3 · 沉淀可迁移核心能力',
      badgeTitle: '一次性实习工牌',
      badgeName: '某公司临时门禁卡',
      badgeDoors: ['A 公司 ✓', 'B 公司 ✕ 权限不足', 'C 公司 ✕ 无法识别'],
      boxTitle: '随身核心能力工具箱',
      boxTools: ['拆解问题逻辑', '信息检索整合', '独立交付执行'],
      boxDoors: ['A 门 ✓', 'B 门 ✓', 'C 门 ✓ 随地开工'],
      /* Beat 12: Forging Key */
      keyBlocks: ['可见成果', '实战路径', '可迁移能力'],
      keyLabel: '自制入场钥匙 · SELF-MADE KEY',
      /* Beat 13: Unlocking */
      doorLocked: '仅限经验者入内',
      doorOpen: '自带价值 · 推门入场',
      /* Beat 14: Coordinate Map */
      mapTitle: '求职决策全局坐标图（行为经济学模型 · MODEL）',
      mapX: '可验证成果（第一天证据） →',
      mapY: '雇主感知风险 ↑',
      mapDanger: '高风险拒录区（100 份空白简历）',
      mapSafe: '确定性录用绿洲（OFFER ZONE）',
      mapPathLabels: ['① 成果', '② 实战', '③ 工具箱'],
      /* Beat 15: Finale */
      endTag: 'AKERLOF · SPENCE · KAHNEMAN & TVERSKY · VIBE CATPEDIA',
      endTitle: '真正的入场券，是你解决过真实问题的轨迹',
      endSub: '别等别人发门票 · 从零自造你的第一天证据',
    },
    en: {
      marks: [
        { t: bT(0.1),  no: '01', zh: 'EXPERIENCE PARADOX', en: 'NO ENTRY WITHOUT PROOF' },
        { t: bT(12.2), no: '02', zh: 'ECONOMICS OF RISK', en: 'WHY BLANK RESUMES FAIL' },
        { t: bT(42.0), no: '03', zh: 'DAY-1 PROOF', en: '3 STEPS WITHOUT PERMISSION' },
        { t: bT(84.0), no: '04', zh: 'UNLOCK THE DOOR', en: 'VALUE-FIRST ENTRY' },
      ],
      titleBadge: 'BEHAVIORAL ECONOMICS · JOB MARKET SIGNALING',
      titleMain: 'EXPERIENCE TRAP',
      titleSize: 130,
      titleTrack: 14,
      titleSub: 'BUILD YOUR OWN ENTRY TICKET',
      titleCite: 'AKERLOF (1970) · SPENCE (1973) · KAHNEMAN & TVERSKY (1979)',
      hookTitle: 'APPLICATION BLACK HOLE · LIVE TRACKER',
      hookSent: 'RESUMES SENT',
      hookReplies: 'INTERVIEW REPLIES',
      hookBubble: '“Do you have prior experience?”',
      hookSubTag: 'COMMON GRADUATE SCENARIO',
      doorOuter: 'OUTSIDE: EXPERIENCE REQUIRED TO ENTER',
      doorInner: 'INSIDE: ENTER TO GAIN EXPERIENCE',
      doorLoop: 'DEADLOCK LOOPS',
      doorCenter: '0 YRS',
      jdHeader: 'ROLE: JUNIOR / ENTRY-LEVEL ASSOCIATE',
      jdBadge: 'ENTRY-LEVEL',
      jdLines: ['· Support team on daily project delivery', '· Bachelor\'s degree, strong communicator', '· Required: 1–3 years relevant experience'],
      jdStamp: 'PARADOX',
      statNum: '61%',
      statLabel: 'of "entry-level" jobs demand prior experience',
      statCite: 'Source: TalentWorks Study (95,363 full-time postings)',
      wallTitle: 'INFORMATION ASYMMETRY WALL · AKERLOF (1970)',
      candSide: 'APPLICANT (HIDDEN REALITY)',
      candReal: 'True Drive · Grit · Problem-Solving',
      hrSide: 'EMPLOYER (SURFACE ONLY)',
      buzzList: ['"Fast learner"', '"Team player"', '"Proficient in Excel"', '"Passionate"'],
      sigTitle: 'SPENCE (1973) SIGNAL CREDIBILITY METER',
      sigLabel: 'SIGNAL COST = $0 (ZERO-COST CHEAP TALK)',
      scaleTitle: 'EMPLOYER SCALE · LOSS AVERSION (KAHNEMAN & TVERSKY)',
      scaleRight: 'BLANK BUZZWORD RESUME',
      scaleRightWt: '0.1g · Unverified Claim',
      scaleWeights: ['Mentor Bandwidth Cost', 'Error & Rework Cost', 'Early Turnover Risk'],
      scaleMult: '×2.0 LOSS AVERSION WEIGHT',
      ledgerTitle: 'EMPLOYER RISK LEDGER (DECISION MODEL · λ = 2.0)',
      ledgerSub: 'Gain if fit: +10 | Loss if mismatch: -10 (felt 2× harder under Loss Aversion)',
      candATitle: 'CANDIDATE A · BLANK RESUME',
      candARows: ['50% Fit Prob:  0.50 × (+10)', '50% Risk Prob: 0.50 × (-10 × 2)'],
      candAScore: '-5.0',
      candAStamp: 'REJECTED',
      candBTitle: 'CANDIDATE B · DAY-1 PROOF',
      candBRows: ['85% Fit Prob:  0.85 × (+10)', '15% Risk Prob: 0.15 × (-4 × 2)'],
      candBScore: '+7.3',
      candBStamp: 'HIRED',
      oldAsk: '"Please give me a chance to start from zero..."',
      newProof: 'DAY-1 PROOF BLUEPRINT',
      shiftSub: 'Turn empty promises into upfront, verifiable certainty',
      s1Tag: 'STEP 1 · TANGIBLE PROOF OVER BUZZWORDS',
      s1Old: ['Familiar with Ops', 'Fast Learner', 'Proficient in Tools'],
      s1Cards: [
        { title: 'Live Social Account', stat: '12.4K Real Reach Curve', sub: 'Content · Retention Logs' },
        { title: 'Design Portfolio', stat: '6 Interactive Flows', sub: 'Real UX Teardowns' },
        { title: 'Industry Report', stat: '32-Page Deep Dive', sub: 'Ready for Team Briefs' },
      ],
      s1Punch: '10× "Fast Learner"  <  1 Real Project You Built',
      s2Tag: 'STEP 2 · WIDEN YOUR PROVING GROUNDS',
      s2Cage: 'MYTH: ONLY BIG-TECH INTERNSHIPS COUNT',
      s2Tracks: [
        { title: 'Small Team Sprints', sub: 'Ship real features end-to-end' },
        { title: 'Campus Event Ops', sub: 'Budgets · Sponsors · Execution' },
        { title: 'Indie Micro-Ventures', sub: 'Real users & real transactions' },
      ],
      s2Pool: 'VALID EXPERIENCE POOL',
      s3Tag: 'STEP 3 · PORTABLE CORE SKILLS',
      badgeTitle: 'FIXED SINGLE-BUILDING BADGE',
      badgeName: 'COMPANY A TEMP PASS',
      badgeDoors: ['Firm A ✓', 'Firm B ✕ DENIED', 'Firm C ✕ INVALID'],
      boxTitle: 'PORTABLE SKILL TOOLBOX',
      boxTools: ['Problem Framing', 'Info Synthesis', 'Solo Execution'],
      boxDoors: ['Gate A ✓', 'Gate B ✓', 'Gate C ✓ READY'],
      keyBlocks: ['Tangible Proof', 'Real Projects', 'Portable Skills'],
      keyLabel: 'SELF-MADE ENTRY KEY',
      doorLocked: 'EXPERIENCE REQUIRED',
      doorOpen: 'VALUE-FIRST ENTRY',
      mapTitle: 'HIRING DECISION MAP (BEHAVIORAL MODEL)',
      mapX: 'Verifiable Day-1 Proof →',
      mapY: 'Perceived Employer Risk ↑',
      mapDanger: 'HIGH-RISK TRAP (100 BLANK RESUMES)',
      mapSafe: 'CERTAINTY OFFER ZONE',
      mapPathLabels: ['① Proof', '② Projects', '③ Toolbox'],
      endTag: 'AKERLOF · SPENCE · KAHNEMAN & TVERSKY · VIBE CATPEDIA',
      endTitle: 'Your True Ticket Is Proof of Problems Already Solved',
      endSub: 'Don\'t Wait for Permission · Build Your Day-1 Proof Today',
    },
  };
  const L = TEXT[LANG];
  const fHead = LANG === 'en' ? 'lora' : 'serif';
  const fBody = LANG === 'en' ? 'sansr' : 'serifr';
  const fMono = 'mono';

  /* ---------- Reusable Graphic Primitives ---------- */
  function drawPerson(fr, cx, cy, scale, col, a, pose = 0) {
    fr.g({ at: [cx, cy], s: scale, a }, () => {
      // Head
      fr.circle(0, -34, 12, { fill: col, glow: 8, glowColor: col });
      // Torso
      fr.rect(-13, -18, 26, 36, { r: 10, fill: col });
      // Stride legs
      const sw = Math.sin(pose) * 10;
      fr.line(-6, 16, -8 - sw, 42, { w: 7, color: col });
      fr.line(6, 16, 8 + sw, 42, { w: 7, color: col });
    });
  }

  function drawResumeSheet(fr, cx, cy, w, h, rot, a, accent = PAL.sub) {
    fr.g({ at: [cx, cy], rot, a }, () => {
      fr.rect(-w / 2, -h / 2, w, h, { r: 6, fill: '#111A2E', color: accent, w: 1.5 });
      fr.rect(-w / 2 + 8, -h / 2 + 10, w * 0.45, 6, { r: 2, fill: accent, a: 0.85 });
      fr.line(-w / 2 + 8, -h / 2 + 24, w / 2 - 8, -h / 2 + 24, { w: 2, color: PAL.dim });
      fr.line(-w / 2 + 8, -h / 2 + 34, w / 2 - 14, -h / 2 + 34, { w: 2, color: PAL.dim });
      fr.line(-w / 2 + 8, -h / 2 + 44, w / 2 - 18, -h / 2 + 44, { w: 2, color: PAL.dim });
    });
  }

  function drawPhysicalKey(fr, cx, cy, scale, rot, a, glowCol = PAL.gold) {
    fr.g({ at: [cx, cy], rot, s: scale, a }, () => {
      // Bow (ornate ring handle)
      fr.circle(-110, 0, 52, { fill: PAL.cardHi, color: glowCol, w: 7, glow: 22, glowColor: glowCol });
      fr.circle(-110, 0, 28, { color: PAL.ice, w: 2.5, a: 0.7 });
      fr.spark(-110, 0, 12, glowCol, 0.9);
      // Shaft
      fr.rect(-58, -11, 185, 22, { r: 6, fill: glowCol, glow: 16, glowColor: glowCol });
      fr.line(-50, 0, 118, 0, { w: 3, color: '#FFF7DF', a: 0.75 });
      // Teeth (3 step teeth representing 3 steps)
      fr.rect(58, 11, 20, 34, { r: 3, fill: glowCol });
      fr.rect(86, 11, 18, 22, { r: 3, fill: PAL.ice });
      fr.rect(110, 11, 18, 42, { r: 3, fill: glowCol });
    });
  }

  function drawRevolvingDoor(fr, cx, cy, R, rot, a, openArch = false) {
    fr.g({ at: [cx, cy], a }, () => {
      // Outer circular glass drum
      fr.circle(0, 0, R, { fill: '#081022', fa: 0.55, color: openArch ? PAL.gold : PAL.ice, w: 3, a: 0.65 });
      fr.circle(0, 0, R - 18, { color: PAL.border, w: 1.5, dash: [10, 8], a: 0.6 });
      // Inner core hub
      fr.circle(0, 0, 44, { fill: PAL.cardHi, color: openArch ? PAL.gold : PAL.ice, w: 2.5 });
      if (!openArch) {
        // 4 rotating glass blades
        for (let i = 0; i < 4; i++) {
          const ang = rot + (i * Math.PI) / 2;
          const x1 = Math.cos(ang) * 44, y1 = Math.sin(ang) * 44;
          const x2 = Math.cos(ang) * (R - 6), y2 = Math.sin(ang) * (R - 6);
          fr.line(x1, y1, x2, y2, { w: 5, color: PAL.ice, a: 0.88, glow: 10, glowColor: PAL.ice });
          // Glass wing sheen
          const ang2 = ang + 0.12;
          fr.line(Math.cos(ang2) * 52, Math.sin(ang2) * 52, Math.cos(ang2) * (R - 14), Math.sin(ang2) * (R - 14), { w: 1.5, color: '#BAE6FD', a: 0.3 });
        }
      } else {
        // Welcoming open corridor arcs
        fr.arc(0, 0, R + 10, -0.5, 0.5, { w: 5, color: PAL.emerald, glow: 14, glowColor: PAL.emerald });
        fr.arc(0, 0, R + 10, Math.PI - 0.5, Math.PI + 0.5, { w: 5, color: PAL.gold, glow: 14, glowColor: PAL.gold });
      }
    });
  }

  /* ---------- Act I-A: Hook (100 Resumes + Revolving Door, Bars 0 - 8) ---------- */
  function drawActOneHook(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 1 (0 - 4.0 bars): 100 Resumes Sinking + HR Question */
      if (t < bT(4.25)) {
        const ka = fade(t, 0, bT(4.25), 0.3, 0.35);
        const sentK = ss(t, 0.2, bT(3.5));
        const sentCount = Math.min(100, Math.round(1 + 99 * E.out2(sentK)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, L.hookSubTag, 0.85);
          fr.text(L.hookTitle, W / 2, 162, { font: fHead, size: 32, track: 3, color: PAL.gold });

          // Left Panel: Cascade of 100 resumes into a digital black hole
          fr.rect(130, 210, 760, 580, { r: 20, fill: PAL.card, fa: 0.88, color: PAL.border, w: 1.8 });
          // Black hole inbox slot at bottom of left panel
          fr.ellipse(510, 680, 240, 42, { fill: '#020409', color: PAL.rose, w: 2.5, glow: 16, glowColor: PAL.rose });
          fr.ellipse(510, 680, 165, 24, { fill: '#000000', color: PAL.crimson, w: 1.2, a: 0.8 });

          // Flying resume cards dropping smoothly into the black hole
          for (let i = 0; i < 18; i++) {
            const prog = ((t * 0.55 + i / 18) % 1);
            const sx = 250 + hash(i * 7 + 3) * 520;
            const sy = lerp(255, 675, E.in2(prog));
            const curX = lerp(sx, 510, Math.pow(prog, 2.2));
            const cardA = prog < 0.15 ? prog / 0.15 : prog > 0.82 ? (1 - prog) / 0.18 : 1;
            const sc = lerp(1, 0.45, Math.pow(prog, 2));
            fr.g({ at: [curX, sy], s: sc }, () => {
              drawResumeSheet(fr, 0, 0, 74, 94, (hash(i + 11) - 0.5) * 0.4, cardA * 0.88, i % 4 === 0 ? PAL.ice : PAL.sub);
            });
          }

          // Top counters inside left panel
          fr.text(L.hookSent, 310, 265, { font: fBody, size: 24, color: PAL.mute });
          fr.text(String(sentCount), 310, 338, { font: fMono, size: 78, color: PAL.ice, glow: 16, glowColor: PAL.ice });

          fr.text(L.hookReplies, 690, 265, { font: fBody, size: 24, color: PAL.mute });
          fr.text('0', 690, 338, { font: fMono, size: 78, color: PAL.rose, glow: 16, glowColor: PAL.rose });

          // Right Panel: HR Dialogue Bubble + Rejected Echo
          const popK = E.outBack(seg(t, bT(1.1), bT(2.0)));
          fr.rect(960, 210, 820, 580, { r: 20, fill: PAL.card, fa: 0.88, color: PAL.rose, a: 0.45, w: 1.8 });
          // Silhouette interviewer at desk
          fr.g({ at: [1370, 560], a: 0.9 }, () => {
            fr.circle(0, -56, 32, { fill: '#1E293B', color: PAL.mute, w: 2 });
            fr.rect(-54, -18, 108, 92, { r: 22, fill: '#1E293B', color: PAL.mute, w: 2 });
            fr.rect(-150, 62, 300, 18, { r: 6, fill: PAL.border });
          });
          // Speech bubble
          fr.g({ at: [1370, 365], s: clamp(popK, 0.01, 1.1), a: ss(popK, 0, 0.3) }, () => {
            fr.rect(-340, -68, 680, 128, { r: 22, fill: '#1D1022', color: PAL.rose, w: 2.5, glow: 18, glowColor: PAL.rose });
            fr.poly([[-30, 60], [0, 96], [28, 60]], { fill: '#1D1022', color: PAL.rose, w: 2, close: true });
            fr.text(L.hookBubble, 0, -4, { font: fHead, size: LANG === 'en' ? 32 : 36, color: PAL.ink, glow: 8, glowColor: PAL.rose });
          });

          // Bottom row of dead signal dots
          for (let d = 0; d < 20; d++) {
            const dx = 1045 + d * 34;
            fr.circle(dx, 710, 6, { fill: d < Math.floor(sentCount / 5) ? PAL.rose : PAL.border, a: 0.8 });
          }
        });
      }

      /* Beat 2 (4.0 - 8.0 bars): Metaphor 1 — The Paradox Revolving Door */
      if (t >= bT(3.85)) {
        const ka = fade(t, bT(3.85), bT(8.0), 0.4, 0.4);
        const lt = Math.max(0, t - bT(4.0));
        const rot = lt * 1.45;
        const loopNum = Math.min(3, 1 + Math.floor(lt / (BAR * 1.25)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'METAPHOR 1 · PARADOX REVOLVING DOOR', 0.85);

          // Left-center Revolving Door
          drawRevolvingDoor(fr, 780, 495, 255, rot, 1, false);
          fr.text(L.doorCenter, 780, 495, { font: fMono, size: 22, color: PAL.gold });

          // Outer & Inner Arc Signboards
          fr.rect(200, 175, 1160, 56, { r: 14, fill: '#1E0D18', color: PAL.rose, w: 1.8 });
          fr.text(L.doorOuter, 780, 203, { font: fHead, size: 28, color: PAL.rose });

          fr.rect(240, 775, 1080, 56, { r: 14, fill: '#0A1A2E', color: PAL.ice, w: 1.8 });
          fr.text(L.doorInner, 780, 803, { font: fHead, size: 28, color: PAL.ice });

          // Person trapped in revolving pocket (rotates in and gets kicked right back outside)
          const cycle = (lt * 0.48) % 1;
          const pAng = Math.PI + Math.sin(cycle * Math.PI) * 1.35;
          const pRad = lerp(290, 145, Math.sin(cycle * Math.PI));
          const px = 780 + Math.cos(pAng) * pRad;
          const py = 495 + Math.sin(pAng) * pRad;
          drawPerson(fr, px, py, 0.95, PAL.gold, 1, lt * 9);

          // Circular loop arrow outside
          fr.arc(780, 495, 315, Math.PI * 0.65, Math.PI * 1.35, { w: 3, color: PAL.rose, dash: [10, 8], a: 0.75 });

          // Right side Loop Counter Card
          fr.rect(1260, 320, 520, 340, { r: 20, fill: PAL.card, fa: 0.9, color: PAL.rose, w: 1.8 });
          fr.text(L.doorLoop, 1520, 385, { font: fBody, size: 26, color: PAL.mute });
          fr.text(`×${loopNum}`, 1520, 495, { font: fMono, size: 112, color: PAL.rose, glow: 22, glowColor: PAL.rose });
          fr.text('NO EXPERIENCE ↺ NO JOB', 1520, 600, { font: fMono, size: 18, track: 2, color: PAL.gold });
        });
      }
    });
  }

  /* ---------- Act II: Absurdity & Economic Root Cause (Bars 12.2 - 42) ---------- */
  function drawActTwoEconomics(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 4 (12.2 - 18.5): Entry-level JD Paradox + 61% Stat */
      if (t < bT(18.7)) {
        const ka = fade(t, bT(12.2), bT(18.7), 0.35, 0.4);
        const hiK = ss(t, bT(13.6), bT(15.2));
        const pctK = E.out3(seg(t, bT(14.5), bT(16.6)));
        const pctVal = Math.round(61 * pctK);

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'TALENTWORKS STUDY · 95,363 POSTINGS', 0.85);

          // Left Card: Entry-Level Job Description
          fr.rect(130, 190, 860, 610, { r: 20, fill: PAL.card, fa: 0.92, color: PAL.border, w: 2 });
          fr.rect(175, 232, 220, 46, { r: 10, fill: '#0C2538', color: PAL.ice, w: 1.5 });
          fr.text(L.jdBadge, 285, 255, { font: fMono, size: 20, color: PAL.ice });
          fr.text(L.jdHeader, 175, 320, { font: fHead, size: 30, color: PAL.ink, align: 'l' });
          fr.line(175, 360, 945, 360, { w: 1.5, color: PAL.border });

          L.jdLines.forEach((line, idx) => {
            const ly = 425 + idx * 108;
            const isTrap = idx === 2;
            if (isTrap) {
              // Red highlighter sweep behind line 3
              fr.rect(168, ly - 38, 780 * hiK, 76, { r: 10, fill: PAL.crimson, fa: 0.28, color: PAL.rose, w: hiK > 0.1 ? 2 : 0 });
            }
            fr.text(line, 185, ly, {
              font: fBody,
              size: isTrap ? 28 : 25,
              color: isTrap ? mix(PAL.sub, PAL.rose, hiK) : PAL.sub,
              align: 'l',
            });
          });

          // Slammed Paradox Stamp
          const stK = E.outBack(seg(t, bT(15.2), bT(15.8)));
          if (stK > 0.01) {
            fr.g({ at: [770, 705], rot: -0.14, s: clamp(stK, 0.5, 1.3), a: ss(stK, 0, 0.3) }, () => {
              fr.rect(-125, -36, 250, 72, { r: 10, fill: '#220912', color: PAL.rose, w: 3, glow: 14, glowColor: PAL.rose });
              fr.text(L.jdStamp, 0, 0, { font: fMono, size: 28, color: PAL.rose });
            });
          }

          // Right Card: Huge 61% Stat Ring
          fr.rect(1050, 190, 740, 610, { r: 20, fill: PAL.card, fa: 0.92, color: PAL.rose, a: 0.45, w: 2 });
          const cx = 1420, cy = 415, rad = 148;
          fr.circle(cx, cy, rad, { color: PAL.border, w: 18 });
          fr.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.61 * pctK, {
            w: 18, color: PAL.rose, glow: 18, glowColor: PAL.rose,
          });
          fr.text(`${pctVal}%`, cx, cy, { font: fMono, size: 96, color: PAL.rose, glow: 20, glowColor: PAL.rose });
          fr.text(L.statLabel, cx, 635, { font: fHead, size: LANG === 'en' ? 25 : 28, color: PAL.ink });
          fr.text(L.statCite, cx, 705, { font: fMono, size: 19, color: PAL.mute });
        });
      }

      /* Beat 5 (18.5 - 25.0): Information Asymmetry & Zero-Cost Cheap Talk */
      if (t >= bT(18.3) && t < bT(25.2)) {
        const ka = fade(t, bT(18.3), bT(25.2), 0.4, 0.4);
        const wallK = ss(t, bT(18.8), bT(20.5));
        const needleDrop = E.out3(seg(t, bT(21.0), bT(23.5)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'AKERLOF (1970) · SPENCE (1973)', 0.85);
          fr.text(L.wallTitle, W / 2, 162, { font: fHead, size: 32, color: PAL.ice });

          // Left side: Candidate true capability hidden in fog
          fr.rect(130, 215, 720, 410, { r: 20, fill: PAL.card, fa: 0.88, color: PAL.ice, a: 0.35, w: 1.8 });
          fr.text(L.candSide, 490, 260, { font: fBody, size: 26, color: PAL.ice });
          drawPerson(fr, 490, 420, 1.45, PAL.gold, 0.9, t * 2);
          // Swirling fog veil obscuring true capability
          for (let f = 0; f < 5; f++) {
            const fy = 330 + f * 48 + Math.sin(t * 1.4 + f) * 8;
            fr.rect(210, fy, 560, 26, { r: 13, fill: '#94A3B8', a: 0.16 * wallK });
          }
          fr.text(L.candReal, 490, 565, { font: fBody, size: 24, color: PAL.gold });

          // Center Frosted Glass Wall
          fr.rect(928, 200, 64, 440, { r: 12, fill: '#1E293B', fa: 0.92, color: PAL.ice, w: 2, glow: 16, glowColor: PAL.ice });
          fr.line(960, 215, 960, 625, { w: 2, color: '#BAE6FD', dash: [12, 8], a: 0.6 });

          // Right side: Employer only sees floating zero-cost buzzwords
          fr.rect(1070, 215, 720, 410, { r: 20, fill: PAL.card, fa: 0.88, color: PAL.rose, a: 0.4, w: 1.8 });
          fr.text(L.hrSide, 1430, 260, { font: fBody, size: 26, color: PAL.rose });
          L.buzzList.forEach((bz, i) => {
            const bx = 1255 + (i % 2) * 350;
            const by = 365 + Math.floor(i / 2) * 105 + Math.sin(t * 2 + i * 1.4) * 5;
            fr.rect(bx - 145, by - 32, 290, 64, { r: 12, fill: '#1C1428', color: PAL.dim, w: 1.5, dash: [6, 5] });
            fr.text(bz, bx, by, { font: fBody, size: 24, color: PAL.mute });
          });

          // Bottom Spence (1973) Signal Meter dropping to 0
          fr.rect(260, 660, 1400, 150, { r: 18, fill: PAL.cardHi, fa: 0.92, color: PAL.rose, a: 0.5, w: 1.8 });
          fr.text(L.sigTitle, 310, 705, { font: fMono, size: 22, color: PAL.gold, align: 'l' });
          const barW = 1300;
          const valW = lerp(barW * 0.45, 28, needleDrop);
          fr.rect(310, 742, barW, 18, { r: 9, fill: '#1E293B' });
          fr.rect(310, 742, valW, 18, { r: 9, fill: mix(PAL.gold, PAL.rose, needleDrop), glow: 12, glowColor: PAL.rose });
          fr.text(L.sigLabel, 1610, 705, { font: fMono, size: 22, color: PAL.rose, align: 'r' });
        });
      }

      /* Beat 6 (25.0 - 32.0): Metaphor 2 — Commercial Balance Scale & Loss Aversion */
      if (t >= bT(24.8) && t < bT(32.2)) {
        const ka = fade(t, bT(24.8), bT(32.2), 0.4, 0.4);
        const w1 = E.out3(seg(t, bT(25.6), bT(26.6)));
        const w2 = E.out3(seg(t, bT(26.6), bT(27.6)));
        const w3 = E.out3(seg(t, bT(27.6), bT(28.6)));
        const multK = ss(t, bT(28.6), bT(29.8));
        const tilt = -(w1 * 0.08 + w2 * 0.09 + w3 * 0.09 + multK * 0.14); // tilts hard left!

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'METAPHOR 2 · KAHNEMAN & TVERSKY (1979)', 0.85);
          fr.text(L.scaleTitle, W / 2, 162, { font: fHead, size: 32, color: PAL.gold });

          // Scale stand
          const fx = 960, fy = 330;
          fr.line(fx, fy, fx, 760, { w: 10, color: PAL.border });
          fr.rect(fx - 180, 750, 360, 26, { r: 10, fill: PAL.cardHi, color: PAL.goldLo, w: 2 });
          fr.circle(fx, fy, 18, { fill: PAL.gold, glow: 12, glowColor: PAL.gold });

          // Beam rotating around (fx, fy)
          const arm = 450;
          const lx = fx - Math.cos(tilt) * arm, ly = fy - Math.sin(tilt) * arm;
          const rx = fx + Math.cos(tilt) * arm, ry = fy + Math.sin(tilt) * arm;
          fr.line(lx, ly, rx, ry, { w: 9, color: PAL.gold, glow: 10, glowColor: PAL.gold });

          // Left Pan: 3 Heavy Crimson Risk Blocks
          fr.line(lx, ly, lx - 140, ly + 130, { w: 2.5, color: PAL.mute });
          fr.line(lx, ly, lx + 140, ly + 130, { w: 2.5, color: PAL.mute });
          fr.rect(lx - 175, ly + 130, 350, 20, { r: 8, fill: PAL.crimson, color: PAL.rose, w: 2 });

          const weights = [w1, w2, w3];
          weights.forEach((wk, i) => {
            if (wk <= 0.02) return;
            const by = lerp(ly - 80, ly + 130 - (i + 1) * 56, wk);
            fr.rect(lx - 155, by, 310, 50, { r: 8, fill: '#2B0B16', color: PAL.rose, w: 2, a: wk });
            fr.text(L.scaleWeights[i], lx, by + 25, { font: fBody, size: 22, color: PAL.ink, a: wk });
          });

          // Loss Aversion 2x Magnifier lifted cleanly above Left Pan
          if (multK > 0.05) {
            fr.rect(lx - 170, ly - 152, 340, 56, {
              r: 14, fill: '#3B0D1E', color: PAL.rose, w: 2.5, glow: 18, glowColor: PAL.rose, a: multK,
            });
            fr.text(L.scaleMult, lx, ly - 124, { font: fMono, size: 22, color: PAL.gold, a: multK });
          }

          // Right Pan: Feather-light Blank Resume
          fr.line(rx, ry, rx - 120, ry + 130, { w: 2.5, color: PAL.mute });
          fr.line(rx, ry, rx + 120, ry + 130, { w: 2.5, color: PAL.mute });
          fr.rect(rx - 150, ry + 130, 300, 18, { r: 8, fill: PAL.cardHi, color: PAL.ice, w: 2 });
          drawResumeSheet(fr, rx, ry + 80, 90, 110, 0.05, 0.95, PAL.ice);
          fr.text(L.scaleRight, rx, ry + 185, { font: fHead, size: 26, color: PAL.ice });
          fr.text(L.scaleRightWt, rx, ry + 225, { font: fBody, size: 22, color: PAL.mute });
        });
      }

      /* Beat 7 (32.0 - 42.0): Live Numerical Risk Ledger (当场做一遍 · MODEL) */
      if (t >= bT(31.8)) {
        const ka = fade(t, bT(31.8), bT(42.2), 0.4, 0.4);
        const stepA = ss(t, bT(32.3), bT(35.3));
        const stepB = ss(t, bT(35.3), bT(38.6));
        const stampAK = E.outBack(seg(t, bT(34.8), bT(35.5)));
        const stampBK = E.outBack(seg(t, bT(38.1), bT(38.8)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'MODEL · 风险决策模型示意', 0.9);
          fr.text(L.ledgerTitle, W / 2, 160, { font: fHead, size: 32, color: PAL.gold });
          fr.text(L.ledgerSub, W / 2, 206, { font: fBody, size: 23, color: PAL.mute });

          // Candidate A Card (Left)
          fr.rect(130, 248, 790, 440, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.rose, a: 0.65, w: 2 });
          fr.text(L.candATitle, 525, 298, { font: fHead, size: 28, color: PAL.rose });
          fr.line(175, 336, 875, 336, { w: 1.2, color: PAL.border });

          const row1A = ss(stepA, 0.05, 0.4);
          const row2A = ss(stepA, 0.35, 0.75);
          const sumA = ss(stepA, 0.72, 1.0);
          fr.text(L.candARows[0], 185, 392, { font: fMono, size: 23, color: PAL.sub, align: 'l', a: row1A });
          fr.text('+5.0', 865, 392, { font: fMono, size: 28, color: PAL.ice, align: 'r', a: row1A });
          fr.text(L.candARows[1], 185, 462, { font: fMono, size: 23, color: PAL.rose, align: 'l', a: row2A });
          fr.text('-10.0', 865, 462, { font: fMono, size: 28, color: PAL.rose, align: 'r', a: row2A });

          fr.line(175, 515, 875, 515, { w: 1.5, color: PAL.rose, a: 0.5 });
          fr.text('EV =', 220, 595, { font: fMono, size: 36, color: PAL.mute, align: 'l', a: sumA });
          fr.text(L.candAScore, 350, 595, { font: fMono, size: 78, color: PAL.rose, align: 'l', glow: 18, glowColor: PAL.rose, a: sumA });
          if (stampAK > 0.01) {
            fr.g({ at: [715, 595], rot: -0.08, s: clamp(stampAK, 0.5, 1.15), a: ss(stampAK, 0, 0.3) }, () => {
              fr.rect(-138, -36, 276, 72, { r: 10, fill: '#2D0A16', color: PAL.rose, w: 3 });
              fr.text(L.candAStamp, 0, 0, { font: fMono, size: 24, color: PAL.rose });
            });
          }

          // Candidate B Card (Right)
          fr.rect(1000, 248, 790, 440, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.emerald, a: 0.65, w: 2 });
          fr.text(L.candBTitle, 1395, 298, { font: fHead, size: 28, color: PAL.emerald });
          fr.line(1045, 336, 1745, 336, { w: 1.2, color: PAL.border });

          const row1B = ss(stepB, 0.05, 0.4);
          const row2B = ss(stepB, 0.35, 0.75);
          const sumB = ss(stepB, 0.72, 1.0);
          fr.text(L.candBRows[0], 1055, 392, { font: fMono, size: 23, color: PAL.sub, align: 'l', a: row1B });
          fr.text('+8.5', 1735, 392, { font: fMono, size: 28, color: PAL.emerald, align: 'r', a: row1B });
          fr.text(L.candBRows[1], 1055, 462, { font: fMono, size: 23, color: PAL.amber, align: 'l', a: row2B });
          fr.text('-1.2', 1735, 462, { font: fMono, size: 28, color: PAL.amber, align: 'r', a: row2B });

          fr.line(1045, 515, 1745, 515, { w: 1.5, color: PAL.emerald, a: 0.5 });
          fr.text('EV =', 1090, 595, { font: fMono, size: 36, color: PAL.mute, align: 'l', a: sumB });
          fr.text(L.candBScore, 1215, 595, { font: fMono, size: 78, color: PAL.emerald, align: 'l', glow: 18, glowColor: PAL.emerald, a: sumB });
          if (stampBK > 0.01) {
            fr.g({ at: [1585, 595], rot: -0.08, s: clamp(stampBK, 0.5, 1.15), a: ss(stampBK, 0, 0.3) }, () => {
              fr.rect(-138, -36, 276, 72, { r: 10, fill: '#06281E', color: PAL.emerald, w: 3 });
              fr.text(L.candBStamp, 0, 0, { font: fMono, size: 24, color: PAL.emerald });
            });
          }

          // Bottom Comparison Number Line (-10 to +10)
          const nlX0 = 340, nlX1 = 1580, nlY = 755;
          const X = v => lerp(nlX0, nlX1, (v - -10) / 20);
          const nlK = ss(t, bT(32.5), bT(34.0));
          fr.line(nlX0 - 20, nlY, lerp(nlX0 - 20, nlX1 + 20, nlK), nlY, { w: 2.5, color: '#9FB6C8', a: 0.6 });
          [-10, -5, 0, 5, 10].forEach((v, idx) => {
            const px = X(v), tk = ss(nlK, 0.15 + idx * 0.06, 0.45 + idx * 0.06);
            fr.line(px, nlY - 10, px, nlY + 12, { w: 2, color: v === 0 ? PAL.gold : '#9FB6C8', a: 0.8 * tk });
            fr.text(String(v), px, nlY + 36, { font: fMono, size: 22, color: v === 0 ? PAL.gold : '#9FB6C8', a: 0.9 * tk });
          });
          if (sumA > 0.1) {
            fr.line(X(0), nlY, lerp(X(0), X(-5), sumA), nlY, { w: 6, color: PAL.rose, glow: 10, glowColor: PAL.rose });
            fr.circle(X(-5), nlY, 12, { fill: PAL.rose, glow: 14, glowColor: PAL.rose, a: sumA });
          }
          if (sumB > 0.1) {
            fr.line(X(0), nlY, lerp(X(0), X(7.3), sumB), nlY, { w: 6, color: PAL.emerald, glow: 10, glowColor: PAL.emerald });
            fr.circle(X(7.3), nlY, 12, { fill: PAL.emerald, glow: 14, glowColor: PAL.emerald, a: sumB });
          }
        });
      }
    });
  }

  /* ---------- Act III: 3-Step Breakthrough & Forging Self-Made Key (Bars 42 - 84) ---------- */
  function drawActThreeBreakthrough(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 8 (42.0 - 48.0): Shift — Certainty Over Begging */
      if (t < bT(48.2)) {
        const ka = fade(t, bT(42.0), bT(48.2), 0.35, 0.4);
        const flip = E.io3(seg(t, bT(43.8), bT(46.0)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'PARADIGM SHIFT · DAY-1 PROOF', 0.85);
          // Old Begging Card slashed out -> transforms into Golden Blueprint
          if (flip < 0.5) {
            const scX = 1 - flip * 2;
            fr.g({ at: [W / 2, 460], s: [Math.max(0.05, scX), 1] }, () => {
              fr.rect(-560, -140, 1120, 280, { r: 22, fill: PAL.card, color: PAL.rose, w: 2.5 });
              fr.text(L.oldAsk, 0, 0, { font: fHead, size: 36, color: PAL.mute });
              const slashK = ss(t, bT(42.8), bT(43.8));
              fr.line(-480, 70, lerp(-480, 480, slashK), lerp(70, -70, slashK), { w: 6, color: PAL.rose, glow: 16, glowColor: PAL.rose });
            });
          } else {
            const scX = (flip - 0.5) * 2;
            fr.g({ at: [W / 2, 460], s: [Math.max(0.05, scX), 1] }, () => {
              fr.rect(-580, -150, 1160, 300, { r: 22, fill: '#0A192F', color: PAL.gold, w: 3, glow: 24, glowColor: PAL.gold });
              fr.rect(-562, -132, 1124, 264, { r: 16, color: PAL.ice, w: 1, dash: [10, 8], a: 0.55 });
              fr.text(L.newProof, 0, -24, { font: fHead, size: 54, color: PAL.gold, glow: 18, glowColor: PAL.gold });
              fr.text(L.shiftSub, 0, 56, { font: fBody, size: 28, color: PAL.ice });
            });
          }
        });
      }

      /* Beat 9 (48.0 - 58.0): Step 1 — Tangible Proof Over Buzzwords */
      if (t >= bT(47.8) && t < bT(58.2)) {
        const ka = fade(t, bT(47.8), bT(58.2), 0.4, 0.4);
        const delK = ss(t, bT(49.0), bT(51.0));

        fr.g({ a: ka }, () => {
          K.footnote(fr, L.s1Tag, 0.9);
          fr.text(L.s1Punch, W / 2, 162, { font: fHead, size: 32, color: PAL.gold });

          // Top Strip: Deleted Hollow Buzzwords
          L.s1Old.forEach((bz, i) => {
            const bx = 420 + i * 540;
            const by = 258;
            fr.rect(bx - 210, by - 36, 420, 72, { r: 12, fill: PAL.card, color: PAL.rose, w: 1.5, a: lerp(0.95, 0.3, delK) });
            fr.text(bz, bx, by, { font: fBody, size: 26, color: PAL.mute, a: lerp(0.95, 0.35, delK) });
            if (delK > 0.05) {
              fr.line(bx - 185, by, lerp(bx - 185, bx + 185, delK), by, { w: 4, color: PAL.rose, glow: 10, glowColor: PAL.rose });
            }
          });

          // Bottom 3 Real Deliverable Preview Cards
          L.s1Cards.forEach((c, i) => {
            const cK = E.outBack(seg(t, bT(50.6 + i * 1.4), bT(51.8 + i * 1.4)));
            const cx = 360 + i * 600, cy = 560;
            fr.g({ at: [cx, cy], s: clamp(cK, 0.05, 1), a: ss(cK, 0, 0.25) }, () => {
              fr.rect(-250, -210, 500, 420, { r: 20, fill: PAL.card, fa: 0.94, color: PAL.ice, w: 2, glow: 14, glowColor: PAL.ice });
              fr.text(c.title, 0, -162, { font: fHead, size: 30, color: PAL.ink });

              // Embedded Mini Graphics per Deliverable
              fr.rect(-210, -118, 420, 195, { r: 14, fill: '#070D1A', color: PAL.border, w: 1.5 });
              if (i === 0) {
                // Live Account Growth Chart
                const pts = [[-175, 45], [-100, 32], [-30, 10], [45, -35], [115, -55], [180, -88]];
                fr.poly(pts, { w: 4, color: PAL.emerald, glow: 12, glowColor: PAL.emerald, k: ss(t, bT(51.2), bT(54.0)) });
                pts.forEach(p => fr.circle(p[0], p[1], 5, { fill: PAL.gold }));
              } else if (i === 1) {
                // UI Design Portfolio Wireframes
                fr.rect(-180, -90, 175, 138, { r: 8, fill: '#121E36', color: PAL.ice, w: 1.5 });
                fr.rect(15, -90, 165, 62, { r: 8, fill: '#1B1633', color: PAL.gold, w: 1.5 });
                fr.rect(15, -14, 165, 62, { r: 8, fill: '#0A2724', color: PAL.emerald, w: 1.5 });
              } else {
                // Industry Teardown Bar Comparison
                for (let b = 0; b < 4; b++) {
                  const bh = 42 + b * 24;
                  fr.rect(-155 + b * 88, 52 - bh, 52, bh, { r: 6, fill: b === 3 ? PAL.gold : PAL.ice, a: 0.85 });
                }
              }

              fr.text(c.stat, 0, 118, { font: fMono, size: 24, color: PAL.emerald });
              fr.text(c.sub, 0, 165, { font: fBody, size: 22, color: PAL.mute });
            });
          });
        });
      }

      /* Beat 10 (58.0 - 68.0): Step 2 — Beyond Big-Tech Internships */
      if (t >= bT(57.8) && t < bT(68.2)) {
        const ka = fade(t, bT(57.8), bT(68.2), 0.4, 0.4);
        const shatterK = ss(t, bT(59.6), bT(61.0));
        const flowK = ss(t, bT(60.5), bT(65.5));

        fr.g({ a: ka }, () => {
          K.footnote(fr, L.s2Tag, 0.9);
          fr.text(L.s2Tag, W / 2, 162, { font: fHead, size: 32, color: PAL.ice });

          // Left Bottleneck: "Big-Tech Only" narrow gate with jammed queue
          fr.rect(120, 225, 500, 560, { r: 20, fill: PAL.card, fa: 0.9, color: PAL.rose, a: 0.55, w: 2 });
          fr.text(L.s2Cage, 370, 275, { font: fHead, size: LANG === 'en' ? 22 : 25, color: PAL.rose });
          // Narrow locked gate
          fr.rect(315, 345, 110, 130, { r: 10, fill: '#1C0D18', color: PAL.rose, w: 2.5 });
          fr.line(235, 475, 505, 475, { w: 4, color: PAL.rose });
          // Jammed queue dots below gate
          for (let q = 0; q < 24; q++) {
            const qx = 220 + (q % 6) * 58 + Math.sin(t * 3 + q) * 3;
            const qy = 525 + Math.floor(q / 6) * 52;
            fr.circle(qx, qy, 11, { fill: PAL.mute, a: 0.72 });
          }

          // Right Side: 3 Wide Illuminated Alternative Tracks flowing into Valid Experience Pool
          L.s2Tracks.forEach((tr, i) => {
            const ty = 285 + i * 195;
            const tk = E.out3(seg(t, bT(60.2 + i * 1.1), bT(61.8 + i * 1.1)));
            fr.g({ a: tk }, () => {
              fr.rect(690, ty - 65, 680, 130, { r: 18, fill: PAL.cardHi, color: PAL.gold, w: 2 });
              fr.text(tr.title, 730, ty - 18, { font: fHead, size: 29, color: PAL.gold, align: 'l' });
              fr.text(tr.sub, 730, ty + 28, { font: fBody, size: 22, color: PAL.sub, align: 'l' });
              // Flowing energy beam into Reservoir
              fr.line(1375, ty, 1510, 480, { w: 4, color: PAL.emerald, a: 0.7 * flowK, dash: [12, 8], dashOff: -t * 70 });
            });
          });

          // Far-Right Reservoir: Valid Experience Pool
          const poolScale = 0.9 + 0.1 * Math.sin(t * 2.5);
          fr.circle(1635, 480, 145 * poolScale, { fill: '#07241D', color: PAL.emerald, w: 3.5, glow: 24, glowColor: PAL.emerald, a: shatterK });
          fr.text(L.s2Pool, 1635, 480, { font: fHead, size: LANG === 'en' ? 23 : 27, color: PAL.ink, a: shatterK });
        });
      }

      /* Beat 11 (68.0 - 78.0): Step 3 — Metaphor 4: Fixed ID Badge vs. Portable Toolbox */
      if (t >= bT(67.8) && t < bT(78.2)) {
        const ka = fade(t, bT(67.8), bT(78.2), 0.4, 0.4);
        const toolK = E.out3(seg(t, bT(70.5), bT(73.5)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'METAPHOR 4 · FIXED BADGE vs. TOOLBOX', 0.9);
          fr.text(L.s3Tag, W / 2, 162, { font: fHead, size: 32, color: PAL.gold });

          // Left Panel: Fixed Single-Building ID Badge
          fr.rect(130, 215, 760, 585, { r: 22, fill: PAL.card, fa: 0.9, color: PAL.rose, a: 0.5, w: 2 });
          fr.text(L.badgeTitle, 510, 265, { font: fHead, size: 30, color: PAL.mute });
          // Lanyard + Plastic ID Badge with Avatar, Clip & Barcode Lines
          fr.line(485, 298, 510, 342, { w: 4, color: PAL.dim });
          fr.line(535, 298, 510, 342, { w: 4, color: PAL.dim });
          fr.rect(492, 336, 36, 14, { r: 4, fill: PAL.mute });
          fr.rect(385, 348, 250, 154, { r: 14, fill: '#1E293B', color: PAL.mute, w: 2 });
          fr.circle(436, 405, 22, { fill: PAL.dim });
          fr.line(476, 392, 608, 392, { w: 4, color: PAL.dim });
          fr.line(476, 412, 582, 412, { w: 3, color: PAL.dim, a: 0.7 });
          fr.text(L.badgeName, 510, 468, { font: fBody, size: 20, color: PAL.sub });

          // 3 Doors below Badge: A passes, B & C Denied!
          L.badgeDoors.forEach((d, i) => {
            const dx = 265 + i * 245, dy = 645;
            const ok = i === 0;
            fr.rect(dx - 102, dy - 65, 204, 130, { r: 14, fill: ok ? '#0A2520' : '#260B15', color: ok ? PAL.emerald : PAL.rose, w: 2 });
            fr.text(d, dx, dy, { font: fMono, size: 20, color: ok ? PAL.emerald : PAL.rose });
          });

          // Right Panel: Portable Skill Toolbox
          fr.rect(1030, 215, 760, 585, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.emerald, a: 0.65, w: 2 });
          fr.text(L.boxTitle, 1410, 265, { font: fHead, size: 30, color: PAL.gold });

          // Toolbox Icon Base with Metallic Latch Seam + Dual Clasps
          fr.rect(1275, 434, 270, 110, { r: 16, fill: '#18243E', color: PAL.gold, w: 2.5, glow: 16, glowColor: PAL.gold });
          fr.rect(1365, 410, 90, 24, { r: 8, color: PAL.gold, w: 3 });
          fr.line(1279, 476, 1541, 476, { w: 2, color: PAL.gold, a: 0.7 });
          fr.rect(1322, 466, 22, 22, { r: 4, fill: PAL.gold });
          fr.rect(1476, 466, 22, 22, { r: 4, fill: PAL.gold });

          L.boxTools.forEach((tl, i) => {
            const tx = 1175 + i * 235;
            const ty = lerp(430, 338, toolK);
            fr.rect(tx - 102, ty - 33, 204, 66, { r: 12, fill: '#0A1E33', color: PAL.ice, w: 2, a: toolK, glow: 12, glowColor: PAL.ice });
            fr.text(tl, tx, ty, { font: fBody, size: 22, color: PAL.ink, a: toolK });
          });

          // 3 Doors below Toolbox: All Open!
          L.boxDoors.forEach((d, i) => {
            const dx = 1165 + i * 245, dy = 645;
            fr.rect(dx - 102, dy - 65, 204, 130, { r: 14, fill: '#06281E', color: PAL.emerald, w: 2, glow: 10, glowColor: PAL.emerald });
            fr.text(d, dx, dy, { font: fMono, size: 20, color: PAL.emerald });
          });
        });
      }

      /* Beat 12 (78.0 - 84.0): Metaphor 3 — Forging the Self-Made Key */
      if (t >= bT(77.8)) {
        const ka = fade(t, bT(77.8), bT(84.2), 0.4, 0.4);
        const mergeK = E.io3(seg(t, bT(78.6), bT(81.0)));
        const keyGlow = ss(t, bT(80.3), bT(82.0));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'METAPHOR 3 · SELF-MADE KEY', 0.9);
          fr.text(L.keyLabel, W / 2, 168, { font: fHead, size: 34, color: PAL.gold, a: ss(mergeK, 0.4, 1) });

          // 3 Building Blocks converging into center key
          const origins = [
            [420, 480],
            [960, 260],
            [1500, 480],
          ];
          const targets = [
            [850, 480],
            [960, 480],
            [1070, 480],
          ];
          origins.forEach((org, i) => {
            const px = lerp(org[0], targets[i][0], mergeK);
            const py = lerp(org[1], targets[i][1], mergeK);
            const blockA = 1 - ss(mergeK, 0.72, 1.0);
            if (blockA > 0.02) {
              fr.rect(px - 145, py - 56, 290, 112, { r: 16, fill: PAL.cardHi, color: PAL.gold, w: 2.5, a: blockA, glow: 14, glowColor: PAL.gold });
              fr.text(L.keyBlocks[i], px, py, { font: fHead, size: 28, color: PAL.ink, a: blockA });
            }
          });

          // Merged Solid Golden Physical Key
          if (keyGlow > 0.01) {
            fr.glow(960, 480, 320 * keyGlow, PAL.gold, 0.25 * keyGlow);
            drawPhysicalKey(fr, 960, 480, lerp(0.8, 1.65, keyGlow), 0, keyGlow, PAL.gold);
          }
        });
      }
    });
  }

  /* ---------- Act IV: Unlock, Coordinate Map & Closure (Bars 84 - 108) ---------- */
  function drawActFourClosure(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      /* Beat 13 (84.0 - 92.0): Unlocking Heavy Gate From Outside */
      if (t < bT(92.2)) {
        const ka = fade(t, bT(84.0), bT(92.2), 0.35, 0.4);
        const keyInsert = E.out3(seg(t, bT(84.5), bT(86.2)));
        const keyTurn = E.io3(seg(t, bT(86.2), bT(87.4)));
        const doorOpen = E.out3(seg(t, bT(87.4), bT(89.8)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'UNLOCKING FROM THE OUTSIDE', 0.9);
          // Radiant golden light spilling from behind opening doors
          if (doorOpen > 0.02) {
            fr.glow(960, 490, 460 * doorOpen, PAL.gold, 0.38 * doorOpen);
            fr.text(L.doorOpen, 960, 490, { font: fHead, size: 42, color: PAL.gold, a: ss(doorOpen, 0.2, 0.8), glow: 18, glowColor: PAL.gold });
          }

          // Left & Right Heavy Doors sliding/swinging open with panel grooves
          const gap = 360 * doorOpen;
          fr.rect(520 - gap, 210, 440, 560, { r: 12, fill: '#0C1426', color: PAL.ice, w: 2.5 });
          fr.rect(552 - gap, 246, 376, 488, { r: 8, color: PAL.border, w: 1.5 });
          fr.rect(960 + gap, 210, 440, 560, { r: 12, fill: '#0C1426', color: PAL.ice, w: 2.5 });
          fr.rect(992 + gap, 246, 376, 488, { r: 8, color: PAL.border, w: 1.5 });

          // Center Lock & Key (fades as door parts)
          const lockA = 1 - ss(doorOpen, 0.15, 0.55);
          if (lockA > 0.02) {
            fr.circle(960, 490, 56, { fill: PAL.cardHi, color: doorOpen > 0.05 ? PAL.emerald : PAL.rose, w: 3, a: lockA });
            const kx = lerp(520, 935, keyInsert);
            drawPhysicalKey(fr, kx, 490, 0.9, keyTurn * Math.PI * 0.5, lockA, PAL.gold);
            fr.text(L.doorLocked, 960, 290, { font: fMono, size: 22, color: PAL.rose, a: lockA });
          }
        });
      }

      /* Beat 14 (92.0 - 100.0): Coordinate Graph ("摆到一张图上") */
      if (t >= bT(91.8) && t < bT(100.2)) {
        const ka = fade(t, bT(91.8), bT(100.2), 0.4, 0.4);
        const curveK = E.out3(seg(t, bT(93.5), bT(97.5)));

        fr.g({ a: ka }, () => {
          K.footnote(fr, 'DECISION MAP · MODEL', 0.9);
          fr.text(L.mapTitle, W / 2, 162, { font: fHead, size: 32, color: PAL.gold });

          const gx = 320, gy = 225, gw = 1280, gh = 540;
          // Danger & Offer Quadrants
          fr.rect(gx, gy, gw * 0.48, gh * 0.48, { r: 14, fill: '#280A15', fa: 0.65, color: PAL.rose, w: 1.5 });
          fr.rect(gx + gw * 0.52, gy + gh * 0.52, gw * 0.48, gh * 0.48, { r: 14, fill: '#06261C', fa: 0.7, color: PAL.emerald, w: 1.5 });

          // Axes
          fr.line(gx, gy + gh, gx + gw, gy + gh, { w: 2.5, color: PAL.sub });
          fr.line(gx, gy + gh, gx, gy, { w: 2.5, color: PAL.sub });
          fr.text(L.mapX, gx + gw, gy + gh + 36, { font: fBody, size: 24, color: PAL.ice, align: 'r' });
          fr.text(L.mapY, gx + 14, gy - 26, { font: fBody, size: 24, color: PAL.rose, align: 'l' });

          // Quadrant Labels
          fr.text(L.mapDanger, gx + gw * 0.24, gy + 58, { font: fHead, size: 24, color: PAL.rose });
          fr.text(L.mapSafe, gx + gw * 0.76, gy + gh - 52, { font: fHead, size: 26, color: PAL.emerald });

          // 100 Blank Resumes trapped in Top-Left
          for (let d = 0; d < 22; d++) {
            const dx = gx + 120 + hash(d * 3 + 5) * 340;
            const dy = gy + 115 + hash(d * 7 + 2) * 115;
            fr.circle(dx, dy, 6, { fill: PAL.rose, a: 0.75 });
          }

          // Trajectory Curve sweeping from High-Risk/Zero-Proof -> Low-Risk/High-Proof
          const pathPts = [];
          const steps = 28;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const px = lerp(gx + 220, gx + gw - 160, u);
            const py = lerp(gy + 165, gy + gh - 140, E.io3(u));
            pathPts.push([px, py]);
          }
          fr.poly(pathPts, { w: 5, color: PAL.gold, glow: 14, glowColor: PAL.gold, k: curveK });

          // 3 Milestone Pins along path
          [0.32, 0.62, 0.92].forEach((u, idx) => {
            if (curveK < u) return;
            const pt = fr.along(pathPts, u);
            fr.circle(pt[0], pt[1], 11, { fill: idx === 2 ? PAL.emerald : PAL.gold, glow: 14, glowColor: PAL.gold });
            fr.text(L.mapPathLabels[idx], pt[0] + 22, pt[1] - 32, { font: fHead, size: 24, color: PAL.ink, align: 'l' });
          });
        });
      }

      /* Beat 15 (100.0 - 108.0): Loop Closure (Open Revolving Arch) + Final Rule Card */
      if (t >= bT(99.8)) {
        const ka = fade(t, bT(99.8), DUR, 0.45, 0.65);
        const cardK = E.out3(seg(t, bT(100.8), bT(103.5)));

        fr.g({ a: ka }, () => {
          // Background loop closure: Revolving door from Beat 2 now open into golden archway
          drawRevolvingDoor(fr, W / 2, 470, 290, 0, 0.25, true);

          const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
          K.ruleCard(fr, W / 2, 470, 1480, 280, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#091020',
            border: pulse,
            titleColor: PAL.gold,
            titleSize: LANG === 'en' ? 38 : 42,
            a: cardK,
          });
        });
      }
    });
  }

  /* ---------- Main Film Registration ---------- */
  VK.film({
    dur: DUR,
    fps: 30,
    world: 'C',
    meta: {
      root: 0,
      drone: 1,
      bpm: BPM,
      bars: T.bars,
      exportZh: '投出100份简历石沉大海_应届生破局经验陷阱',
      exportEn: 'Why Graduates Cant Even Start From Zero - Breaking the Experience Trap',
    },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Hook — 100 Resumes & Revolving Door (Bars 0 - 8) */
      if (t < bT(8.05)) {
        drawActOneHook(fr, t, fade(t, 0, bT(8.05), 0.35, 0.4));
      }

      /* Act I-B: Night Particle Title Card (Bars 8 - 12.2) */
      if (t >= bT(7.85) && t <= bT(12.3)) {
        const lt = t - bT(8.0);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.24 * (1 - Math.abs(lt) / 0.45), PAL.ice);
        K.titleNight(fr, Math.max(0, lt), {
          badge: L.titleBadge,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          sub: L.titleSub,
          en: L.titleCite,
          cy: 430,
          lineY: 565,
          a: fade(t, bT(8.0), bT(12.25), 0.3, 0.45),
        });
      }

      /* Act II: Absurdity & Economic Root Cause (Bars 12.2 - 42) */
      if (t >= bT(12.0) && t <= bT(42.2)) {
        drawActTwoEconomics(fr, t, fade(t, bT(12.0), bT(42.2), 0.4, 0.4));
      }

      /* Act III: 3-Step Breakthrough & Forging Key (Bars 42 - 84) */
      if (t >= bT(41.8) && t <= bT(84.2)) {
        drawActThreeBreakthrough(fr, t, fade(t, bT(41.8), bT(84.2), 0.4, 0.4));
      }

      /* Act IV: Unlock, Coordinate Map & Loop Closure (Bars 84 - 108) */
      if (t >= bT(83.8)) {
        drawActFourClosure(fr, t, fade(t, bT(83.8), DUR, 0.45, 0.7));
      }

      /* Beat-aligned Event SFX */
      fr.sfx(bT(0.3), 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bT(4.0), 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(8.0), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(15.2), 'thud', { gain: 0.7 });
      fr.sfx(bT(18.6), 'soft', { gain: 0.55 });
      fr.sfx(bT(25.1), 'tick', { pitch: 0, gain: 0.55 });
      fr.sfx(bT(28.6), 'thud', { gain: 0.75 });
      fr.sfx(bT(32.1), 'bloom', { root: 1, gain: 0.7 });
      fr.sfx(bT(35.3), 'tock', { pitch: 0, gain: 0.65 });
      fr.sfx(bT(39.2), 'shimmer', { gain: 0.8 });
      fr.sfx(bT(42.1), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(48.1), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(50.6), 'shimmer', { gain: 0.7 });
      fr.sfx(bT(58.1), 'rise', { gain: 0.65 });
      fr.sfx(bT(68.1), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(78.1), 'bloom', { root: 3, gain: 0.8 });
      fr.sfx(bT(84.1), 'tock', { pitch: 1, gain: 0.65 });
      fr.sfx(bT(87.4), 'shimmer', { gain: 0.85 });
      fr.sfx(bT(92.1), 'bloom', { root: 1, gain: 0.7 });
      fr.sfx(bT(100.1), 'bloom', { root: 0, gain: 0.8 });
      fr.sfx(bT(106.8), 'hush', { gain: 0.5 });

      /* Bilingual Dual-Line Subtitles (31px secondary line) */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
