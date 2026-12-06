/* 《经济越冷，这 3 类生意反而越火爆？看懂百年“口红效应”背后的底层消费规律》
 * Why These 3 Businesses Boom in a Downturn: The Hidden Rules of Shifting Demand
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 流动黄金 #F8D893 · 冰青效率 #64E3F6 · 压力警示红 #E84B75 · 实用绿 #34D399)
 * Mode: silent bilingual (?lang=zh | ?lang=en), dual-line subtitles via K.subs
 * Duration: snapped to 4-bar phrases @ 112.9 BPM via VK.snapBars (120 bars = 255.09s)
 * Verified primary sources:
 * - Lauder, L. (2001): Estee Lauder Lipstick Index (+11% sales during 2001 recession)
 * - Hill, S. E., et al. (2012), JPSP 103(2), 275-291: Experimental proof of the Lipstick Effect
 * - 1930s U.S. Great Depression archives: 60-80M weekly cinemagoers & Monopoly 20,000 sets/wk (1935)
 * - Japan's Lost Decades (1990s-2010s): Depato decline from ~¥10T peak vs. Uniqlo & 100-yen Daiso growth
 * - Dellas, H., & Sakellaris, P. (2003), REStat & Barr, A., & Turner, S. E. (2013), ANNALS: Countercyclical upskilling
 * - Taleb, N. N. (2012), Antifragile: Cutting fragile excess and building convex resilience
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
  const CONTENT_END = bT(119.5);
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur; // 120 bars = 255.09s (~4m 15s)

  const PAL = {
    bg: '#060A14',
    card: '#0C1324',
    cardHi: '#121D36',
    border: '#273A60',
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

  /* ---------- Bilingual Dual-Line Subtitles ---------- */
  const SUBS = [
    /* Act I: Hook & Title Card (Bars 0 - 14) */
    {
      a: 0.25, b: bT(4.3) - 0.08,
      zh: '每当大环境变冷，很多人第一反应都是：{!大家都不敢花钱了}，做什么都难。',
      en: 'Whenever the economy cools down, most assume {!people stop spending altogether}.',
    },
    {
      a: bT(4.3), b: bT(8.45),
      zh: '但翻开百年经济史你会发现：钱从没凭空消失，它只是从{!面子}搬进了{三个角落}。',
      en: 'Yet a century of history proves money never vanishes—it moves from {!status} into {three corners}.',
    },
    {
      a: bT(8.55), b: bT(13.9),
      zh: '经济越冷，这 {3 类生意}反而越火爆？看懂百年“口红效应”背后的底层消费规律。',
      en: 'Why {three businesses} boom in a downturn: the hidden rules of shifting demand.',
      big: 1,
    },

    /* Act II: Certainty Value & Rerouting Channels (Bars 14 - 36) */
    {
      a: bT(14.1), b: bT(20.5) - 0.08,
      zh: '经济下行期，消费逻辑从{!扩张享受}切换为{收缩务实}——钱全流向了确定性。',
      en: 'In downturns, spending shifts from {!expansive luxury} to {pragmatism}—chasing certainty.',
    },
    {
      a: bT(20.5), b: bT(28.0) - 0.08,
      zh: '为什么大件遇冷、小件反而爆火？算一笔{“确定性价值密度”}就全明白了。',
      en: 'Why do big luxuries stall while small treats surge? Just compute {Certainty Density}.',
    },
    {
      a: bT(28.0), b: bT(35.9),
      zh: '黄金水流离开奢华水晶喷泉，精准分流进{省钱蓄水池}、{情绪微溪}与{技能水渠}。',
      en: 'Golden spending leaves the vanity fountain and splits into {three practical channels}.',
    },

    /* Act III: Century of Historical Proof (Bars 36 - 60) */
    {
      a: bT(36.1), b: bT(44.0) - 0.08,
      zh: '1930 年代大萧条：失业率飙升，{25 美分影院}却每周挤进 {6000 万到 8000 万人}。',
      en: '1930s Great Depression: joblessness soared, yet {60–80 million} packed {25¢ cinemas} weekly.',
    },
    {
      a: bT(44.0), b: bT(52.0) - 0.08,
      zh: '日本“失去的三十年”：{!高端百货持续萎缩}，优衣库与百元店大创却逆势成巨头。',
      en: 'Japan’s Lost Decades: {!luxury department stores shrank} while Uniqlo and 100-yen Daiso boomed.',
    },
    {
      a: bT(52.0), b: bT(59.9),
      zh: '2001 年雅诗兰黛口红大涨 {11%}；心理学实验也证实衰退信号推高平价悦己消费。',
      en: 'In 2001, Estée Lauder lipstick surged {11%}; experiments confirm downturns boost small beauty.',
      big: 1,
    },

    /* Act IV: The 3 Counter-Cyclical Tracks & Metaphors (Bars 60 - 92.5) */
    {
      a: bT(60.1), b: bT(68.0) - 0.08,
      zh: '漫天经济寒冬里，{!虚荣的霓虹高塔}熄灭了；唯有{三座暖光灯塔}越夜越亮。',
      en: 'In an economic blizzard, {!hollow neon towers} go dark—while {three sturdy lighthouses} shine.',
    },
    {
      a: bT(68.0), b: bT(76.0) - 0.08,
      zh: '第一类：{性价比刚需与降本增效}——C 端买奥莱、二手与维修，B 端抢购省钱 SaaS。',
      en: 'Track 1: {Value & cost-cutting}—consumers pick outlets, resale, and repair; firms buy lean SaaS.',
    },
    {
      a: bT(76.0), b: bT(84.5) - 0.08,
      zh: '第二类：{低成本“情绪慰藉”}——买不起昂贵未来，就用口红、短剧与捏捏乐当场解压。',
      en: 'Track 2: {Pocket emotional relief}—lipsticks, short dramas, and squishies release daily stress.',
    },
    {
      a: bT(84.5), b: bT(92.4),
      zh: '第三类：{职场“反脆弱”能力升级}——机会成本降低，实用技能与效率工具逆势增长。',
      en: 'Track 3: {Antifragile upskilling}—falling opportunity costs fuel practical skills and productivity tools.',
    },

    /* Act V: Punchlines, Antifragile Playbook & Loop Closure (Bars 92.5 - 120) */
    {
      a: bT(92.6), b: bT(100.5) - 0.08,
      zh: '顺风局里大家为{!梦想和面子}买单，逆风局里所有人只为{省钱、解忧、变强}买单。',
      en: 'In booms, people buy {!status and dreams}; in downturns, they pay to {save, soothe, and level up}.',
      big: 1,
    },
    {
      a: bT(100.5), b: bT(108.5) - 0.08,
      zh: '个体与商业的{反脆弱改造}：拆掉甲板上的面子装饰，重铸成技能护盾与降本船桨。',
      en: '{Antifragile survival}: strip flashy deck ornaments into skill shields and efficiency oars.',
    },
    {
      a: bT(108.5), b: bT(115.0) - 0.08,
      zh: '消费者重仓刚需与抗风险技能；创业者死磕九字诀：{降成本、提效率、稳情绪}。',
      en: 'Consumers fund essentials and skills; builders anchor on: {cut costs, boost efficiency, calm mood}.',
    },
    {
      a: bT(115.0), b: bT(119.5),
      zh: '钱从没消失，它只流向确定性——看懂这{三条水渠}，在任何周期你都能锚定坐标。',
      en: 'Money never vanishes; it flows to certainty—master {these three channels} in any cycle.',
      big: 1,
    },
  ];

  /* ---------- Bilingual Dictionary ---------- */
  const I18N = {
    zh: {
      marks: [
        { t: 0,         no: '00', zh: '寒冬迷思', en: 'THE MYTH HOOK' },
        { t: bT(14.0),  no: '01', zh: '确定性迁徙', en: 'CERTAINTY SHIFT' },
        { t: bT(36.0),  no: '02', zh: '百年历史镜鉴', en: 'HISTORICAL PROOF' },
        { t: bT(60.0),  no: '03', zh: '三大逆势赛道', en: '3 BOOM SECTORS' },
        { t: bT(92.5),  no: '04', zh: '反脆弱生存坐标', en: 'ANTIFRAGILE PLAYBOOK' },
      ],
      hookThermo: '宏观寒流 · -8°C',
      hookAlarm: '全盘萎缩 · 没人花钱？',
      hookGate: '寒冬闸门 · 截断面子奢华',
      hookFountain: '虚荣水晶喷泉',
      hookCorner1: '角落 ① ？',
      hookCorner2: '角落 ② ？',
      hookCorner3: '角落 ③ ？',
      titleBadge: 'VIBE CATPEDIA · 商业史与行为经济学实证',
      titleMain: '消费迁徙',
      titleSize: 152,
      titleTrack: 28,
      titleSub: '经济越冷越火爆的 3 类生意 · 百年口红效应底层规律',
      titleCite: 'LAUDER (2001) · HILL ET AL. (2012) · DELLAS (2003) · TALEB (2012)',
      shiftHeader: '底层切换：从“扩张享受”切换为“收缩务实”',
      shiftLeft: '顺风 · 扩张享受',
      shiftBubbles: ['面子排场', '冲动溢价', '虚幻泡沫'],
      shiftRight: '逆风 · 收缩务实',
      shiftPillars: ['省钱 · 刚需', '解忧 · 慰藉', '变强 · 技能'],
      densHeader: '现场代算：为什么小额治愈总能碾压大件消费？（模型示意）',
      densFormula: '确定性价值密度 = 即时确定回报 ÷ 单次决策成本（MODEL）',
      densLeftTitle: '奢华名表 / 面子大件',
      densLeftMath: '回报 30 ÷ 成本 ¥30,000',
      densLeftRes: '0.001（高后悔风险 · 锁死）',
      densRightTitle: '平价口红 / 短剧小确幸',
      densRightMath: '回报 85 ÷ 成本 ¥150',
      densRightRes: '0.57（确定性密度 ×570）',
      chanHeader: '隐喻一：黄金水流离开奢华喷泉，分流进三条确定性水渠',
      chanSource: '奢华水晶喷泉 · 停流',
      chanGate: '寒冬分水闸',
      chanList: [
        { title: '① 省钱蓄水池', sub: '降本刚需 · 极致性价比' },
        { title: '② 情绪慰藉溪', sub: '小额解压 · 即时微快乐' },
        { title: '③ 技能灌溉渠', sub: '效率升级 · 反脆弱能力' },
      ],
      usHeader: '历史实证一：1930s 美国大萧条 · 廉价娱乐爆发',
      usCinemaTag: '25¢ ADMISSION · 好莱坞黄金逃生舱',
      usCinemaStat: '6000–8000 万 / 周',
      usCinemaSub: '占全美过半人口每周买票避压（Digital History 档案）',
      usMonoTitle: '1935《大富翁 MONOPOLY》',
      usMonoStat: '20,000 套 / 周',
      usMonoSub: '失业推销员 Charles Darrow 救活 Parker Brothers',
      jpHeader: '历史实证二：日本“失去的三十年” · 零售结构大洗牌',
      jpLeftTitle: 'DEPATO · 传统高端百货',
      jpLeftVal: '¥9–10T 峰值 → 持续下滑关店',
      jpLeftNote: '中高端面子礼品消费长期萎缩（日本百货店协会）',
      jpRightTitle: '百元店 DAISO × 优衣库 UNIQLO',
      jpRightVal: '¥100 均价 × LifeWear 爆款',
      jpRightNote: '规模采购与实用功能主义造就通缩期新巨头',
      lipHeader: '科学锚点：“口红指数（2001）”与行为实验实证（JPSP 2012）',
      lipLeftTitle: '2001 · LEONARD LAUDER（雅诗兰黛）',
      lipLeftStat: '+11%',
      lipLeftSub: '大件奢华萎缩期，口红销量逆势大涨',
      lipRightTitle: 'HILL ET AL. (2012) JPSP · 经济衰退线索实验',
      lipBar1: '电子/大件耐用品欲望',
      lipBar1Tag: '▼ 显著下降',
      lipBar2: '平价美妆/魅力饰品欲望',
      lipBar2Tag: '▲ 逆势跃升',
      lightHeader: '隐喻三：经济暴风雪中，虚荣高塔熄灭，三座暖光灯塔长明',
      lightVanity: '虚荣霓虹高塔（空心熄灭）',
      lightTowers: [
        { no: '01', name: '降本刚需' },
        { no: '02', name: '情绪慰藉' },
        { no: '03', name: '技能升级' },
      ],
      t1Header: '赛道一：性价比刚需与降本增效 · C 端省钱 & B 端砍费',
      t1LeftTitle: 'C 端 · 花小钱办大事',
      t1LeftTags: ['奥特莱斯折扣', '临期食品', '二手闲鱼流转', '以修代换（仅 10% 成本）'],
      t1RightTitle: 'B 端 · 替企业压缩开支',
      t1RightTags: ['自动化降本 SaaS', '弹性专业外包'],
      t1MeterLabel: '企业运营开支水位（MODEL）',
      t1MeterBefore: '100% 臃肿红区',
      t1MeterAfter: '58% 精益稳区',
      t2Header: '隐喻二 / 赛道二：高压锅上的“迷你减压阀”（口红效应真相）',
      t2BigValve: '巨型大件安全阀（已锁死）',
      t2BigTag: '买房 · 豪车 · 奢旅',
      t2MiniValve: '迷你减压阀（即刻拧开）',
      t2MiniItems: ['平价美妆', '爽感短剧', '拼豆捏捏乐', '线上冥想'],
      t2GaugeHigh: '焦虑气压：红区超载',
      t2GaugeLow: '释放喘息：安全绿区',
      t3Header: '赛道三：职场“反脆弱”升级 · 机会成本下降拉动进修潮',
      t3Cite: 'DELLAS & SAKELLARIS (2003) · BARR & TURNER (2013)',
      t3Left: '停滞期：学习时间机会成本降低 ▼',
      t3Right: 'AI / 编程 / 设计 + Notion / 飞书效率 ▲',
      t3Shield: '抗风险竞争力护盾（MODEL）：1.0x → 2.4x',
      punchHeader: '顺风局与逆风局的消费分水岭',
      punchBoomTag: '顺风局 · ECONOMIC BOOM',
      punchBoomText: '为“梦想”和“面子”买单',
      punchBustTag: '逆风局 · DOWNTURN REALITY',
      punchBustTriad: ['① 省钱', '② 解忧', '③ 变强'],
      boatHeader: '隐喻四：风暴木船装甲改造 · TALEB (2012)《反脆弱》',
      boatStrip: '拆除冗余：面子装饰',
      boatShield: '船头重铸：可迁移技能护盾',
      boatOars: '双侧装配：降本增效船桨',
      playHeader: '个体与创业者的逆周期行动坐标',
      playLeftTitle: '普通人 / 消费者坐标',
      playLeftItems: ['开支锁定“刚需 + 高性价比”', '砍掉高溢价虚荣消费', '预算重仓可迁移的抗风险技能'],
      playRightTitle: '做事者 / 创业者九字诀',
      playRightPillars: [
        { k: '降成本', s: '帮用户直接省真金白银' },
        { k: '提效率', s: '让时间与工作产出倍增' },
        { k: '稳情绪', s: '提供低门槛即时心理喘息' },
      ],
      endTag: 'LAUDER (2001) · HILL (2012) · DELLAS (2003) · TALEB (2012) · 猫知大赏',
      endTitle: '钱从没有凭空消失，它永远流向“确定性”',
      endSub: '看懂三条确定性水渠 · 在任何经济周期锚定反脆弱坐标',
    },
    en: {
      marks: [
        { t: 0,         no: '00', zh: 'FREEZE MYTH',    en: 'THE HOOK' },
        { t: bT(14.0),  no: '01', zh: 'CERTAINTY SHIFT', en: 'VALUE DENSITY' },
        { t: bT(36.0),  no: '02', zh: 'HISTORY PROOF',  en: '1930s · JAPAN · 2001' },
        { t: bT(60.0),  no: '03', zh: '3 BOOM TRACKS',  en: 'DEFENSIVE WINNERS' },
        { t: bT(92.5),  no: '04', zh: 'ANTIFRAGILE',    en: 'SURVIVAL PLAYBOOK' },
      ],
      hookThermo: 'MACRO WINTER · -8°C',
      hookAlarm: 'TOTAL FREEZE? ZERO SPENDING?',
      hookGate: 'COLD GATE · LUXURY BLOCKED',
      hookFountain: 'STATUS CRYSTAL FOUNTAIN',
      hookCorner1: 'CORNER ① ?',
      hookCorner2: 'CORNER ② ?',
      hookCorner3: 'CORNER ③ ?',
      titleBadge: 'VIBE CATPEDIA · ECONOMIC HISTORY & BEHAVIORAL SCIENCE',
      titleMain: 'SHIFTING DEMAND',
      titleSize: 118,
      titleTrack: 10,
      titleSub: '3 WINNERS OF THE LIPSTICK EFFECT',
      titleCite: 'LAUDER (2001) · HILL ET AL. (2012) · DELLAS (2003) · TALEB (2012)',
      shiftHeader: 'PARADIGM SHIFT: EXPANSIVE LUXURY → PRAGMATIC CERTAINTY',
      shiftLeft: 'BOOM · EXPANSION',
      shiftBubbles: ['Status Ego', 'Impulse Markup', 'Vanity Foam'],
      shiftRight: 'DOWNTURN · PRAGMATISM',
      shiftPillars: ['Save Money', 'Calm Anxiety', 'Level Up'],
      densHeader: 'LIVE MATH: WHY SMALL TREATS CRUSH BIG LUXURIES (MODEL)',
      densFormula: 'CERTAINTY DENSITY = INSTANT PAYOFF ÷ DECISION COST (MODEL)',
      densLeftTitle: 'Luxury Watch / Status Splurge',
      densLeftMath: 'Payoff 30 ÷ Cost $4,000',
      densLeftRes: '0.0075 (High Regret · Locked)',
      densRightTitle: 'Affordable Lipstick / Pocket Joy',
      densRightMath: 'Payoff 85 ÷ Cost $20',
      densRightRes: '4.25 (566× Certainty Density)',
      chanHeader: 'METAPHOR 1: GOLDEN SPEND REROUTES INTO 3 CERTAINTY CHANNELS',
      chanSource: 'CRYSTAL VANITY FOUNTAIN · DRY',
      chanGate: 'COLD SLUICE GATE',
      chanList: [
        { title: '1. Savings Reservoir', sub: 'High-value essentials & repair' },
        { title: '2. Relief Stream', sub: 'Pocket-sized stress release' },
        { title: '3. Skill Canal', sub: 'Efficiency & career armor' },
      ],
      usHeader: 'CASE 1: 1930s US GREAT DEPRESSION · AFFORDABLE ESCAPISM',
      usCinemaTag: '25¢ ADMISSION · WEEKLY ESCAPE',
      usCinemaStat: '60M–80M / WK',
      usCinemaSub: 'Over half the US population weekly (Digital History Archives)',
      usMonoTitle: '1935 PARKER BROS. MONOPOLY',
      usMonoStat: '20,000 SETS / WK',
      usMonoSub: 'Charles Darrow’s board game rescued a near-bankrupt publisher',
      jpHeader: 'CASE 2: JAPAN’S LOST DECADES · VALUE RETAIL REVOLUTION',
      jpLeftTitle: 'DEPATO · LUXURY DEPT. STORES',
      jpLeftVal: '¥9–10T Peak → Multi-Decade Slide',
      jpLeftNote: 'Status gifting & high-tier retail stalled (Japan Dept. Stores)',
      jpRightTitle: 'DAISO ¥100 SHOPS × UNIQLO',
      jpRightVal: '¥100 Utility × LifeWear Basics',
      jpRightNote: 'Scale supply chains turned extreme value into global giants',
      lipHeader: 'EMPIRICAL PROOF: LIPSTICK INDEX (2001) & HILL ET AL. (2012 JPSP)',
      lipLeftTitle: '2001 · LEONARD LAUDER (ESTÉE LAUDER)',
      lipLeftStat: '+11%',
      lipLeftSub: 'Lipstick sales surged while luxury apparel fell',
      lipRightTitle: 'HILL ET AL. (2012) JPSP · RECESSION CUE EXPERIMENT',
      lipBar1: 'Electronics & Big Durables Desire',
      lipBar1Tag: '▼ Sharp Drop',
      lipBar2: 'Affordable Beauty & Cosmetics',
      lipBar2Tag: '▲ Significant Surge',
      lightHeader: 'METAPHOR 3: THREE WARM LIGHTHOUSES SHINING IN A BLIZZARD',
      lightVanity: 'HOLLOW NEON TOWER (DARK)',
      lightTowers: [
        { no: '01', name: 'Cost-Cutting' },
        { no: '02', name: 'Mood Relief' },
        { no: '03', name: 'Skill Upgrade' },
      ],
      t1Header: 'TRACK 1: VALUE ESSENTIALS & COST-CUTTING (B2C + B2B)',
      t1LeftTitle: 'B2C · BIG RESULTS, TINY BUDGET',
      t1LeftTags: ['Discount Outlets', 'Surplus Groceries', 'Resale Platforms', 'Repair (10% Cost)'],
      t1RightTitle: 'B2B · SLASHING FIRM OVERHEAD',
      t1RightTags: ['Cost-Saving SaaS', 'Lean Outsourcing'],
      t1MeterLabel: 'COMPANY OPERATING BURN (MODEL)',
      t1MeterBefore: '100% Bloated',
      t1MeterAfter: '58% Lean',
      t2Header: 'METAPHOR 2 / TRACK 2: THE POCKET-SIZED PRESSURE VALVE',
      t2BigValve: 'GIANT LUXURY VALVE (BOLTED)',
      t2BigTag: 'Mansion · Supercar · Yacht',
      t2MiniValve: 'MINI RELIEF VALVE (OPEN)',
      t2MiniItems: ['Lipstick', 'Short Dramas', 'Squishies', 'Meditation'],
      t2GaugeHigh: 'PRESSURE: RED OVERLOAD',
      t2GaugeLow: 'STEAM RELEASED: CALM GREEN',
      t3Header: 'TRACK 3: COUNTERCYCLICAL UPSKILLING & EFFICIENCY TOOLS',
      t3Cite: 'DELLAS & SAKELLARIS (2003) · BARR & TURNER (2013)',
      t3Left: 'Downturn: Falling Opportunity Cost ▼',
      t3Right: 'Coding · AI · Design + Notion / Feishu ▲',
      t3Shield: 'CAREER ARMOR MULTIPLIER (MODEL): 1.0x → 2.4x',
      punchHeader: 'THE DIVIDING LINE BETWEEN BOOM AND DOWNTURN',
      punchBoomTag: 'IN AN ECONOMIC BOOM',
      punchBoomText: 'People Pay for Status & Dreams',
      punchBustTag: 'IN AN ECONOMIC DOWNTURN',
      punchBustTriad: ['1. Save Money', '2. Soothe Anxiety', '3. Level Up'],
      boatHeader: 'METAPHOR 4: REFORGING THE STORM BOAT · TALEB (2012)',
      boatStrip: 'Jettison Vanity Ornaments',
      boatShield: 'Bow Armor: Transferable Skill Shield',
      boatOars: 'Twin Efficiency Oars: Lean Execution',
      playHeader: 'ANTIFRAGILE COMPASS FOR CONSUMERS & BUILDERS',
      playLeftTitle: 'FOR CONSUMERS',
      playLeftItems: ['Focus spend on high-value essentials', 'Cut hollow status markups', 'Invest in portable career skills'],
      playRightTitle: '3 PILLARS FOR BUILDERS',
      playRightPillars: [
        { k: 'CUT COSTS', s: 'Save users real money fast' },
        { k: 'BOOST EFFICIENCY', s: 'Multiply output per hour' },
        { k: 'CALM MOOD', s: 'Deliver affordable daily relief' },
      ],
      endTag: 'LAUDER (2001) · HILL (2012) · DELLAS (2003) · TALEB (2012) · VIBE CATPEDIA',
      endTitle: 'Money Never Vanishes — It Always Flows Toward Certainty',
      endSub: 'Master the Three Channels · Anchor Your Antifragile Edge in Any Cycle',
    },
  };
  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'lorab' : 'serif';
  const fBody = LANG === 'en' ? 'lorar' : 'serifr';
  const fSans = LANG === 'en' ? 'mono' : 'sansm';
  const fMono = 'mono';

  /* ---------- Reusable Visual Primitives ---------- */
  function drawStageHeader(fr, text, accent = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.text(text, W / 2, 150, {
      font: fMono, size: 24, track: LANG === 'en' ? 2.5 : 2, color: accent, a: 0.94 * a,
      glow: 8, glowColor: accent, glowA: 0.25,
    });
    fr.line(W / 2 - 480, 178, W / 2 + 480, 178, { color: accent, w: 1.4, a: 0.28 * a });
  }

  function drawBlizzard(fr, t, intensity = 1, a = 1) {
    if (a <= 0.01 || intensity <= 0.01) return;
    for (let i = 0; i < 48; i++) {
      const sp = 210 + hash(i * 11) * 260;
      const x = ((hash(i * 7) * 2200 - t * sp * 1.15) % 2100 + 2100) % 2100 - 90;
      const y = ((hash(i * 19) * 1200 + t * sp * 0.55) % 1160) - 40;
      const len = 14 + hash(i * 23) * 24;
      fr.line(x, y, x - len, y + len * 0.45, {
        color: '#BCE7F9', w: 1.5 + hash(i * 3) * 1.4, a: (0.14 + hash(i * 5) * 0.22) * intensity * a, cap: 'round',
      });
    }
  }

  function drawStreamParticles(fr, x0, y0, x1, y1, cx1, cy1, cx2, cy2, t, count, color, a = 1) {
    if (a <= 0.01) return;
    for (let i = 0; i < count; i++) {
      const u = (t * (0.42 + hash(i * 13) * 0.22) + hash(i * 29)) % 1;
      const m = 1 - u;
      const px = m * m * m * x0 + 3 * m * m * u * cx1 + 3 * m * u * u * cx2 + u * u * u * x1;
      const py = m * m * m * y0 + 3 * m * m * u * cy1 + 3 * m * u * u * cy2 + u * u * u * y1;
      const jitter = Math.sin(u * 18 + i * 2.1) * 5;
      const r = 4.5 + hash(i * 7) * 3.5;
      fr.circle(px, py + jitter, r, {
        fill: color, fa: 0.85 * a, glow: 10, glowColor: color,
      });
    }
  }

  function drawCrystalFountain(fr, cx, cy, dryK = 0, a = 1) {
    if (a <= 0.01) return;
    const col = mix(PAL.gold, PAL.dim, dryK);
    fr.g({ at: [cx, cy], a }, () => {
      // Tiered hollow fountain bowl
      fr.poly([[-120, 65], [120, 65], [96, 95], [-96, 95]], { fill: PAL.card, color: col, w: 2.2, close: true });
      fr.rect(-24, -18, 48, 83, { r: 6, fill: PAL.card, color: col, w: 2 });
      fr.poly([[-82, -18], [82, -18], [62, 6], [-62, 6]], { fill: PAL.cardHi, color: col, w: 2, close: true });
      fr.poly([[-44, -68], [44, -68], [30, -48], [-30, -48]], { fill: PAL.cardHi, color: col, w: 2, close: true });
      fr.line(0, -18, 0, -68, { color: col, w: 6 });
      // Water arcs when not dry
      const flow = 1 - dryK;
      if (flow > 0.05) {
        fr.arc(-34, -44, 34, -Math.PI * 0.9, -Math.PI * 0.1, { color: PAL.gold, w: 3, a: flow * 0.8, glow: 8, glowColor: PAL.gold });
        fr.arc(34, -44, 34, -Math.PI * 0.9, -Math.PI * 0.1, { color: PAL.gold, w: 3, a: flow * 0.8, glow: 8, glowColor: PAL.gold });
      }
      if (dryK > 0.4) {
        fr.line(-75, -85, 75, 85, { color: PAL.rose, w: 3.5, a: dryK * 0.75 });
      }
    });
  }

  function drawLipstickIcon(fr, cx, cy, scale = 1, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], s: scale, a }, () => {
      // Base gold tube
      fr.rect(-28, 12, 56, 76, { r: 6, fill: '#2B2214', color: PAL.gold, w: 2.4, glow: 10, glowColor: PAL.gold });
      fr.rect(-22, -24, 44, 38, { r: 4, fill: '#3E2F1A', color: PAL.gold, w: 2 });
      // Slanted crimson lipstick bullet
      fr.poly([
        [-16, -24],
        [16, -24],
        [16, -68],
        [-16, -92],
      ], { fill: PAL.rose, fa: 0.92, color: '#FF8BA7', w: 2, close: true, glow: 16, glowColor: PAL.rose });
      fr.line(-6, -34, -6, -74, { color: '#FFD6E0', w: 2.5, a: 0.65, cap: 'round' });
    });
  }

  function drawLighthouse(fr, cx, cy, w, h, beamAng, beamA, color, num, label, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], a }, () => {
      // Rotating light cone
      if (beamA > 0.02) {
        const x = fr.x;
        x.save();
        x.globalCompositeOperation = 'lighter';
        const by = -h + 26;
        for (const dir of [-1, 1]) {
          const ang = beamAng + (dir < 0 ? Math.PI : 0);
          const len = 360;
          const spread = 0.24;
          const g = x.createLinearGradient(0, by, Math.cos(ang) * len, by + Math.sin(ang) * len);
          g.addColorStop(0, rgba(color, 0.36 * beamA));
          g.addColorStop(1, rgba(color, 0));
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(0, by);
          x.lineTo(Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
          x.lineTo(Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
          x.closePath();
          x.fill();
        }
        x.restore();
      }
      // Solid sturdy trapezoidal lighthouse body
      fr.poly([
        [-w * 0.56, 0],
        [w * 0.56, 0],
        [w * 0.36, -h + 52],
        [-w * 0.36, -h + 52],
      ], { fill: PAL.cardHi, color, w: 2.6, close: true });
      // Warm glowing horizontal bands
      fr.line(-w * 0.44, -h * 0.35, w * 0.44, -h * 0.35, { color, w: 3, a: 0.45 });
      fr.line(-w * 0.40, -h * 0.62, w * 0.40, -h * 0.62, { color, w: 3, a: 0.45 });
      // Lantern room
      fr.rect(-w * 0.38, -h, w * 0.76, 52, { r: 8, fill: color, fa: 0.25 + 0.55 * beamA, color, w: 2.5, glow: 22 * beamA, glowColor: color });
      fr.circle(0, -h + 26, 15, { fill: '#FFF7E0', fa: 0.9 * beamA, glow: 28 * beamA, glowColor: color });
      // Roof cap
      fr.poly([[-w * 0.46, -h], [w * 0.46, -h], [0, -h - 32]], { fill: PAL.card, color, w: 2.2, close: true });
      // Base badge
      fr.text(num, 0, -h * 0.48, { font: fMono, size: 22, color, a: 0.9 });
      if (label) {
        fr.rect(-135, 22, 270, 56, { r: 12, fill: PAL.card, color, w: 2 });
        fr.text(label, 0, 50, { font: fHead, size: 26, color: PAL.ink });
      }
    });
  }

  function drawPressureCooker(fr, cx, cy, pressureK, valveOpenK, t, a = 1) {
    if (a <= 0.01) return;
    const shakeX = pressureK > 0.65 && valveOpenK < 0.3 ? Math.sin(t * 36) * 4 * (1 - valveOpenK) : 0;
    const shakeY = pressureK > 0.65 && valveOpenK < 0.3 ? Math.cos(t * 42) * 3 * (1 - valveOpenK) : 0;
    const bodyCol = mix(PAL.emerald, PAL.rose, clamp((pressureK - valveOpenK * 0.72) * 1.15));
    fr.g({ at: [cx + shakeX, cy + shakeY], a }, () => {
      // Pot body
      fr.rect(-185, -35, 370, 210, { r: 26, fill: PAL.cardHi, color: bodyCol, w: 3.5, glow: 20, glowColor: bodyCol });
      // Side handles
      fr.rect(-235, 10, 50, 32, { r: 10, fill: '#1E293B', color: PAL.dim, w: 2 });
      fr.rect(185, 10, 50, 32, { r: 10, fill: '#1E293B', color: PAL.dim, w: 2 });
      // Heavy lid
      fr.rect(-198, -62, 396, 36, { r: 14, fill: '#17233B', color: bodyCol, w: 3 });
      // Pressure dial on front of pot
      fr.circle(0, 68, 66, { fill: PAL.bg, color: bodyCol, w: 3 });
      fr.arc(0, 68, 50, Math.PI * 0.85, Math.PI * 1.4, { color: PAL.emerald, w: 6 });
      fr.arc(0, 68, 50, Math.PI * 1.4, Math.PI * 2.15, { color: PAL.rose, w: 6 });
      const effectiveP = clamp(pressureK - valveOpenK * 0.68, 0.14, 0.98);
      const needleAng = lerp(Math.PI * 0.9, Math.PI * 2.1, effectiveP);
      fr.line(0, 68, Math.cos(needleAng) * 44, 68 + Math.sin(needleAng) * 44, { color: PAL.gold, w: 4, cap: 'round', glow: 8, glowColor: PAL.gold });
      fr.circle(0, 68, 8, { fill: PAL.gold });

      // Giant Bolted Luxury Valve on Top Center
      fr.rect(-48, -124, 96, 62, { r: 10, fill: '#1A202C', color: PAL.dim, w: 2.5 });
      fr.line(-38, -114, 38, -72, { color: PAL.rose, w: 4 });
      fr.line(38, -114, -38, -72, { color: PAL.rose, w: 4 });
      // Padlock
      fr.arc(0, -142, 16, Math.PI, 0, { color: PAL.mute, w: 3.5 });
      fr.rect(-18, -142, 36, 26, { r: 5, fill: '#334155', color: PAL.mute, w: 2 });

      // Pocket-Sized Mini Relief Valve on Right Shoulder
      const vx = 122, vy = -88;
      const rot = valveOpenK * Math.PI * 0.6;
      fr.rect(vx - 16, vy + 8, 32, 22, { r: 4, fill: PAL.card, color: PAL.gold, w: 2.2 });
      fr.g({ at: [vx, vy], rot }, () => {
        fr.circle(0, 0, 22, { fill: '#2D210E', color: PAL.gold, w: 2.8, glow: 14 * valveOpenK, glowColor: PAL.gold });
        fr.line(-16, 0, 16, 0, { color: PAL.gold, w: 4, cap: 'round' });
      });

      // Rising white steam particles when mini valve opens
      if (valveOpenK > 0.08) {
        for (let i = 0; i < 24; i++) {
          const u = ((t * 1.15 + hash(i * 19)) % 1);
          const sy = vy - 26 - u * 230 * valveOpenK;
          const sx = vx + Math.sin(u * 9 + i) * (10 + u * 44);
          const sr = (8 + u * 24) * valveOpenK;
          fr.circle(sx, sy, sr, {
            fill: '#E2F5FF', fa: (1 - u) * 0.48 * valveOpenK, glow: 12, glowColor: '#BAE6FD',
          });
        }
      }
    });
  }

  function drawStormBoat(fr, cx, cy, upgradeK, t, a = 1) {
    if (a <= 0.01) return;
    const rock = Math.sin(t * 2.4) * lerp(0.08, 0.025, upgradeK);
    const bob = Math.sin(t * 2.4 + 0.7) * lerp(14, 5, upgradeK);
    // Stormy ocean waves
    for (let layer = 0; layer < 2; layer++) {
      const wy = cy + 95 + layer * 32;
      const pts = [];
      for (let i = 0; i <= 32; i++) {
        const wx = lerp(240, 1680, i / 32);
        const h = Math.sin(wx * 0.01 + t * (3.2 + layer) + layer * 2) * (16 - upgradeK * 6);
        pts.push([wx, wy + h]);
      }
      fr.poly(pts, { color: layer === 0 ? PAL.ice : '#3B82F6', w: 3, a: (0.45 - layer * 0.15) * a });
    }

    fr.g({ at: [cx, cy + bob], rot: rock, a }, () => {
      // Wooden hull
      fr.poly([
        [-210, -10],
        [235, -10],
        [170, 72],
        [-170, 72],
      ], { fill: '#2B1D12', color: '#D9A05B', w: 3.2, close: true });
      // Mast & sail
      fr.line(-10, -10, -10, -210, { color: '#E2B887', w: 6, cap: 'round' });
      fr.poly([[-6, -195], [140, -110], [-6, -42]], {
        fill: PAL.cardHi, color: mix(PAL.ice, PAL.gold, upgradeK), w: 2.5, close: true,
      });

      // Redundant flashy vanity deck ornaments (jettisoned as upgradeK -> 1)
      const ornA = clamp(1 - upgradeK * 1.4);
      if (ornA > 0.02) {
        const floatY = -upgradeK * 110;
        fr.g({ at: [-105, -36 + floatY], a: ornA }, () => {
          fr.circle(0, 0, 26, { fill: PAL.rose, fa: 0.35, color: PAL.rose, w: 2.5 });
          fr.line(-14, -14, 14, 14, { color: PAL.rose, w: 3 });
        });
        fr.g({ at: [75, -32 + floatY], a: ornA }, () => {
          fr.rect(-24, -24, 48, 48, { r: 8, fill: PAL.rose, fa: 0.3, color: PAL.rose, w: 2.5 });
        });
      }

      // Forged Golden Skill Shield on Bow (grows as upgradeK -> 1)
      if (upgradeK > 0.15) {
        const sk = ss(upgradeK, 0.15, 0.75);
        fr.g({ at: [222, 22], s: sk }, () => {
          fr.poly([
            [-14, -46],
            [42, -32],
            [52, 8],
            [18, 52],
            [-14, 34],
          ], { fill: PAL.gold, fa: 0.32, color: PAL.gold, w: 3.5, close: true, glow: 20, glowColor: PAL.gold });
        });
      }

      // Twin Efficiency Oars rowing rhythmically with beat
      if (upgradeK > 0.25) {
        const ok = ss(upgradeK, 0.25, 0.85);
        const rowAng = Math.sin((t * Math.PI * 2) / BAR) * 0.38;
        for (const ox of [-90, 20]) {
          fr.g({ at: [ox, 48], rot: rowAng, a: ok }, () => {
            fr.line(0, 0, -28, 86, { color: PAL.ice, w: 5, cap: 'round', glow: 8, glowColor: PAL.ice });
            fr.ellipse(-32, 92, 10, 22, { fill: PAL.ice, fa: 0.85 });
          });
        }
      }
    });
  }

  /* ---------- Act I: Hook (Bars 0 - 8.5) ---------- */
  function drawActOneHook(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      drawBlizzard(fr, t, 0.85, a);

      // Beat 1 (0 - 4.3): Macro Freeze Thermometer + Alarm + Golden River
      const b1 = fade(t, 0, bT(4.5), 0.35, 0.35);
      if (b1 > 0.01) {
        fr.g({ a: b1 }, () => {
          // Thermometer on left
          const dropK = E.out3(seg(t, 0.3, bT(3.0)));
          const tempVal = Math.round(lerp(18, -8, dropK));
          fr.rect(170, 250, 420, 480, { r: 22, fill: PAL.card, color: PAL.ice, w: 2.2 });
          fr.text(L.hookThermo, 380, 298, { font: fMono, size: 22, color: PAL.ice });
          // Tube
          fr.rect(250, 355, 44, 290, { r: 22, fill: '#0A1628', color: PAL.border, w: 2 });
          const fillH = lerp(220, 72, dropK);
          fr.rect(258, 635 - fillH, 28, fillH, { r: 14, fill: mix(PAL.gold, PAL.ice, dropK), glow: 12, glowColor: PAL.ice });
          fr.circle(272, 650, 34, { fill: PAL.ice, glow: 16, glowColor: PAL.ice });
          fr.text(`${tempVal}°C`, 430, 480, { font: 'latinm', size: 84, color: PAL.ice, glow: 14, glowColor: PAL.ice });
          // Panic headline card
          const pPop = E.outBack(seg(t, bT(1.3), bT(2.1)));
          fr.g({ at: [400, 610], s: pPop, a: ss(t, bT(1.3), bT(1.9)) }, () => {
            fr.rect(-190, -40, 380, 80, { r: 14, fill: '#2A101B', color: PAL.rose, w: 2.4 });
            fr.text(L.hookAlarm, 0, 0, { font: fHead, size: 26, color: PAL.rose });
          });

          // Right panel: Golden money river hitting frost gate (money pools, never vanishes)
          fr.rect(650, 250, 1100, 480, { r: 22, fill: PAL.card, color: PAL.gold, w: 2 });
          drawStreamParticles(fr, 710, 490, 1340, 490, 920, 430, 1140, 540, t, 28, PAL.gold, 0.9);
          // Frost Gate barrier
          const gateK = ss(t, bT(1.5), bT(2.8));
          fr.rect(1340, 315, 24, 340 * gateK, { r: 8, fill: PAL.ice, color: '#BAE6FD', w: 2, glow: 18, glowColor: PAL.ice });
          fr.text(L.hookGate, 1545, 490, { font: fHead, size: 26, color: PAL.ice, a: gateK });
        });
      }

      // Beat 2 (4.3 - 8.5): Money Migrates Preview (Rerouting into 3 hidden corners)
      if (t >= bT(4.1)) {
        const b2 = fade(t, bT(4.1), bT(8.5), 0.35, 0.25);
        const splitK = ss(t, bT(4.5), bT(7.2));
        fr.g({ a: b2 }, () => {
          drawStageHeader(fr, L.hookGate, PAL.gold);
          // Left: extinguished crystal fountain
          drawCrystalFountain(fr, 440, 370, splitK, 1);
          fr.text(L.hookFountain, 440, 505, { font: fHead, size: 26, color: PAL.mute });
          // Three glowing channels splitting rightwards
          const corners = [
            { y: 290, label: L.hookCorner1, col: PAL.emerald },
            { y: 485, label: L.hookCorner2, col: PAL.rose },
            { y: 680, label: L.hookCorner3, col: PAL.ice },
          ];
          corners.forEach((c, idx) => {
            fr.poly([
              [620, 485],
              [920, 485],
              [1220, c.y],
              [1420, c.y],
            ], { color: c.col, w: 5, a: 0.35 + 0.5 * splitK, k: splitK });
            drawStreamParticles(fr, 620, 485, 1420, c.y, 900, 485, 1080, c.y, t + idx * 0.4, 14, PAL.gold, splitK);
            fr.rect(1430, c.y - 44, 310, 88, { r: 16, fill: PAL.cardHi, color: c.col, w: 2.4, a: ss(splitK, 0.3 + idx * 0.12, 0.8 + idx * 0.08), glow: 16, glowColor: c.col });
            fr.text(c.label, 1585, c.y, { font: fHead, size: 30, color: c.col, a: ss(splitK, 0.3 + idx * 0.12, 0.8 + idx * 0.08) });
          });
        });
      }
    });
  }

  /* ---------- Act II: Certainty Value & Rerouting Channels (Bars 14 - 36) ---------- */
  function drawActTwoLogic(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 4 (14 - 20.5): Expansion vs. Contraction Toggle
      if (t < bT(20.6)) {
        const k = fade(t, bT(14.0), bT(20.6), 0.3, 0.25);
        const sw = E.io3(seg(t, bT(15.2), bT(18.0)));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.shiftHeader, PAL.gold);
          // Left card: Boom / Expansion (fading/popping)
          fr.rect(140, 240, 740, 560, { r: 22, fill: PAL.card, color: mix(PAL.rose, PAL.dim, sw), w: 2.2, a: 1 - sw * 0.35 });
          fr.text(L.shiftLeft, 510, 298, { font: fHead, size: 32, color: PAL.rose, a: 1 - sw * 0.45 });
          L.shiftBubbles.forEach((b, i) => {
            const bx = 300 + i * 210;
            const by = 520 + Math.sin(t * 2 + i) * 16;
            const popA = clamp(1 - ss(sw, 0.2 + i * 0.2, 0.55 + i * 0.2));
            fr.circle(bx, by, 76, { fill: PAL.rose, fa: 0.12 * popA, color: PAL.rose, w: 2, a: popA });
            fr.text(b, bx, by, { font: fBody, size: 24, color: PAL.sub, a: popA });
          });

          // Right card: Downturn / Pragmatic Certainty (locking solid gold)
          fr.rect(1040, 240, 740, 560, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.6, glow: 22 * sw, glowColor: PAL.gold });
          fr.text(L.shiftRight, 1410, 298, { font: fHead, size: 32, color: PAL.gold });
          L.shiftPillars.forEach((p, i) => {
            const py = 405 + i * 124;
            const pk = ss(sw, 0.15 + i * 0.18, 0.55 + i * 0.18);
            const col = [PAL.emerald, PAL.rose, PAL.ice][i];
            fr.rect(1130, py - 42, 560, 84, { r: 16, fill: PAL.bg, color: col, w: 2.5, a: 0.25 + 0.75 * pk, glow: 12 * pk, glowColor: col });
            fr.text(p, 1410, py, { font: fHead, size: 30, color: PAL.ink, a: 0.25 + 0.75 * pk });
          });

          // Center Arrow
          fr.line(895, 520, 1020, 520, { color: PAL.gold, w: 5, glow: 14, glowColor: PAL.gold });
          fr.poly([[1000, 504], [1026, 520], [1000, 536]], { fill: PAL.gold });
        });
      }

      // Beat 5 (20.5 - 28.0): Live Certainty Density Calculation + Balance Scale
      if (t >= bT(20.4) && t < bT(28.1)) {
        const k = fade(t, bT(20.4), bT(28.1), 0.25, 0.25);
        const calcK = ss(t, bT(21.2), bT(25.8));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.densHeader, PAL.ice);
          // Formula Banner
          fr.rect(240, 206, 1440, 68, { r: 14, fill: PAL.cardHi, color: PAL.ice, w: 2 });
          fr.text(L.densFormula, W / 2, 240, { font: fMono, size: 24, color: PAL.ice });

          // Physical Balance Beam at Bottom + Two Calculation Cards
          const tilt = E.outBack(seg(t, bT(23.5), bT(26.2))) * 0.14;
          fr.g({ at: [W / 2, 745] }, () => {
            fr.poly([[-36, 54], [36, 54], [0, 0]], { fill: PAL.cardHi, color: PAL.gold, w: 2.5, close: true });
            fr.g({ rot: tilt }, () => {
              fr.line(-440, 0, 440, 0, { color: PAL.gold, w: 6, cap: 'round', glow: 10, glowColor: PAL.gold });
              fr.circle(-440, 0, 10, { fill: PAL.rose });
              fr.circle(440, 0, 10, { fill: PAL.emerald });
            });
          });

          // Left Card: Luxury Watch / Big-Ticket
          fr.rect(150, 320, 740, 330, { r: 22, fill: PAL.card, color: PAL.rose, w: 2.2 });
          fr.text(L.densLeftTitle, 520, 376, { font: fHead, size: 30, color: PAL.sub });
          fr.text(L.densLeftMath, 520, 455, { font: fMono, size: 32, color: PAL.mute, a: ss(calcK, 0.05, 0.35) });
          fr.rect(230, 515, 580, 82, { r: 14, fill: '#26111B', color: PAL.rose, w: 2, a: ss(calcK, 0.35, 0.65) });
          fr.text(L.densLeftRes, 520, 556, { font: fHead, size: 26, color: PAL.rose, a: ss(calcK, 0.35, 0.65) });

          // Right Card: Affordable Lipstick / Pocket Joy
          fr.rect(1030, 320, 740, 330, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.8, glow: 22 * calcK, glowColor: PAL.gold });
          fr.text(L.densRightTitle, 1400, 376, { font: fHead, size: 30, color: PAL.gold });
          fr.text(L.densRightMath, 1400, 455, { font: fMono, size: 32, color: PAL.ink, a: ss(calcK, 0.15, 0.45) });
          fr.rect(1110, 515, 580, 82, { r: 14, fill: '#12291F', color: PAL.emerald, w: 2.4, a: ss(calcK, 0.45, 0.75), glow: 16, glowColor: PAL.emerald });
          fr.text(L.densRightRes, 1400, 556, { font: fHead, size: 28, color: PAL.emerald, a: ss(calcK, 0.45, 0.75) });
        });
      }

      // Beat 6 (28.0 - 36.0): Metaphor 1 Full Panorama (Rerouting Water Channels)
      if (t >= bT(27.9)) {
        const k = fade(t, bT(27.9), bT(36.0), 0.25, 0.25);
        const flowK = ss(t, bT(28.2), bT(33.2));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.chanHeader, PAL.gold);
          // Top-left crystal fountain gone dry
          drawCrystalFountain(fr, 340, 340, 0.95, 1);
          fr.text(L.chanSource, 340, 470, { font: fHead, size: 24, color: PAL.mute });

          // Cold Sluice Gate in center-left
          fr.rect(600, 310, 150, 360, { r: 18, fill: PAL.cardHi, color: PAL.ice, w: 2.4 });
          fr.text(L.chanGate, 675, 490, { font: fHead, size: 24, color: PAL.ice });

          // Golden incoming stream into gate
          drawStreamParticles(fr, 140, 580, 600, 490, 310, 580, 450, 490, t, 22, PAL.gold, 0.9);

          // Three illuminated channels & rising reservoirs on the right
          const ys = [295, 490, 685];
          const cols = [PAL.emerald, PAL.rose, PAL.ice];
          L.chanList.forEach((ch, i) => {
            const cy = ys[i], col = cols[i];
            const ck = ss(flowK, i * 0.14, 0.55 + i * 0.14);
            fr.poly([
              [750, 490],
              [930, 490],
              [1070, cy],
              [1200, cy],
            ], { color: col, w: 6, a: 0.45 + 0.5 * ck, k: ck, glow: 12, glowColor: col });
            drawStreamParticles(fr, 750, 490, 1200, cy, 940, 490, 1020, cy, t + i * 0.35, 16, PAL.gold, ck);

            // Reservoir card with filling water bar
            fr.rect(1210, cy - 66, 560, 132, { r: 18, fill: PAL.cardHi, color: col, w: 2.4, glow: 14 * ck, glowColor: col });
            fr.rect(1224, cy + 32, 532 * ck, 16, { r: 8, fill: col, glow: 10, glowColor: col });
            fr.text(ch.title, 1246, cy - 26, { font: fHead, size: 28, color: col, align: 'l' });
            fr.text(ch.sub, 1246, cy + 10, { font: fBody, size: 22, color: PAL.sub, align: 'l' });
          });
        });
      }
    });
  }

  /* ---------- Act III: Century of Historical Proof (Bars 36 - 60) ---------- */
  function drawActThreeHistory(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 7 (36.0 - 44.0): 1930s US Great Depression
      if (t < bT(44.1)) {
        const k = fade(t, bT(36.0), bT(44.1), 0.25, 0.25);
        const popK = ss(t, bT(36.4), bT(41.5));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.usHeader, PAL.gold);
          // Left card: 1930s Cinema Marquee
          fr.rect(150, 235, 780, 570, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.5 });
          // Glowing marquee sign
          fr.rect(220, 275, 640, 96, { r: 14, fill: '#2B1F0E', color: PAL.gold, w: 3, glow: 18, glowColor: PAL.gold });
          for (let b = 0; b < 12; b++) {
            const bx = 248 + b * 53;
            const blink = 0.5 + 0.5 * Math.sin(t * 8 + b);
            fr.circle(bx, 286, 5, { fill: PAL.gold, fa: blink });
            fr.circle(bx, 360, 5, { fill: PAL.gold, fa: blink });
          }
          fr.text(L.usCinemaTag, 540, 323, { font: fMono, size: 24, color: PAL.gold });
          // Big attendance stat
          fr.text(L.usCinemaStat, 540, 505, { font: fHead, size: 78, color: PAL.ink, glow: 16, glowColor: PAL.gold, a: ss(popK, 0.1, 0.5) });
          fr.text(L.usCinemaSub, 540, 595, { font: fBody, size: 24, color: PAL.sub });
          // Little cinema ticket queue silhouettes
          for (let p = 0; p < 9; p++) {
            const px = 270 + p * 68;
            const pk = ss(popK, p * 0.06, 0.3 + p * 0.06);
            fr.circle(px, 685, 13, { fill: PAL.gold, fa: pk });
            fr.rect(px - 12, 702, 24, 42, { r: 6, fill: PAL.gold, fa: 0.75 * pk });
          }

          // Right card: 1935 Monopoly Board
          fr.rect(990, 235, 780, 570, { r: 22, fill: PAL.cardHi, color: PAL.emerald, w: 2.5 });
          fr.text(L.usMonoTitle, 1380, 295, { font: fHead, size: 30, color: PAL.emerald });
          // Stylized Monopoly board square with rotating dice/deeds
          fr.g({ at: [1380, 480], rot: lerp(-0.18, 0.04, E.out3(popK)) }, () => {
            fr.rect(-135, -135, 270, 270, { r: 14, fill: '#122620', color: PAL.emerald, w: 3 });
            fr.rect(-95, -95, 190, 190, { r: 8, fill: PAL.bg, color: PAL.gold, w: 1.5 });
            fr.text('MONOPOLY', 0, -10, { font: fMono, size: 28, color: PAL.gold });
            fr.text('1935', 0, 26, { font: fMono, size: 24, color: PAL.emerald });
          });
          fr.text(L.usMonoStat, 1380, 680, { font: fHead, size: 54, color: PAL.gold, glow: 12, glowColor: PAL.gold });
          fr.text(L.usMonoSub, 1380, 745, { font: fBody, size: 22, color: PAL.sub });
        });
      }

      // Beat 8 (44.0 - 52.0): Japan's Lost Decades
      if (t >= bT(43.9) && t < bT(52.1)) {
        const k = fade(t, bT(43.9), bT(52.1), 0.25, 0.25);
        const shiftK = ss(t, bT(44.5), bT(49.5));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.jpHeader, PAL.gold);
          // Left: Depato Shrinking
          fr.rect(150, 235, 760, 570, { r: 22, fill: PAL.card, color: PAL.rose, w: 2.2 });
          fr.text(L.jpLeftTitle, 530, 292, { font: fHead, size: 30, color: PAL.rose });
          // Declining department store bars
          const depHeights = [290, 245, 200, 165, 130];
          depHeights.forEach((h, i) => {
            const bx = 260 + i * 118;
            const curH = lerp(290, h, shiftK);
            fr.rect(bx, 630 - curH, 76, curH, { r: 8, fill: mix(PAL.gold, PAL.rose, shiftK), fa: 0.78, color: PAL.rose, w: 1.8 });
          });
          fr.text(L.jpLeftVal, 530, 690, { font: fHead, size: 28, color: PAL.rose });
          fr.text(L.jpLeftNote, 530, 742, { font: fBody, size: 22, color: PAL.mute });

          // Right: Daiso & Uniqlo Stacking Up
          fr.rect(1010, 235, 760, 570, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.6, glow: 18 * shiftK, glowColor: PAL.gold });
          fr.text(L.jpRightTitle, 1390, 292, { font: fHead, size: 30, color: PAL.gold });
          for (let row = 0; row < 5; row++) {
            const rk = ss(shiftK, row * 0.12, 0.35 + row * 0.12);
            const ry = 580 - row * 58;
            fr.rect(1160, ry, 460, 46, { r: 10, fill: '#1D293D', color: PAL.gold, w: 2, a: rk, glow: 8 * rk, glowColor: PAL.gold });
            fr.text(row % 2 === 0 ? '¥100 VALUE CRATE' : 'LIFEWEAR BASICS', 1390, ry + 23, { font: fMono, size: 20, color: PAL.gold, a: rk });
          }
          fr.text(L.jpRightVal, 1390, 690, { font: fHead, size: 28, color: PAL.emerald });
          fr.text(L.jpRightNote, 1390, 742, { font: fBody, size: 22, color: PAL.sub });
        });
      }

      // Beat 9 (52.0 - 60.0): Lauder 2001 (+11%) & Hill et al. (2012, JPSP)
      if (t >= bT(51.9)) {
        const k = fade(t, bT(51.9), bT(60.0), 0.25, 0.25);
        const barK = ss(t, bT(52.8), bT(57.5));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.lipHeader, PAL.rose);
          // Left: 2001 Leonard Lauder +11%
          fr.rect(150, 235, 700, 570, { r: 22, fill: PAL.cardHi, color: PAL.rose, w: 2.5 });
          fr.text(L.lipLeftTitle, 500, 292, { font: fMono, size: 22, color: PAL.gold });
          drawLipstickIcon(fr, 340, 520, 1.55, 1);
          fr.text(L.lipLeftStat, 580, 480, { font: 'latinm', size: 118, color: PAL.rose, glow: 22, glowColor: PAL.rose, a: ss(barK, 0.05, 0.5) });
          fr.text(L.lipLeftSub, 500, 690, { font: fBody, size: 24, color: PAL.sub });

          // Right: Hill et al. (2012) JPSP Experimental Comparison
          fr.rect(910, 235, 860, 570, { r: 22, fill: PAL.cardHi, color: PAL.ice, w: 2.5 });
          fr.text(L.lipRightTitle, 1340, 292, { font: fMono, size: 22, color: PAL.ice });

          // Bar 1: Electronics drops under recession cue
          fr.rect(980, 370, 720, 145, { r: 16, fill: PAL.bg, color: PAL.dim, w: 1.8 });
          fr.text(L.lipBar1, 1020, 412, { font: fHead, size: 26, color: PAL.mute, align: 'l' });
          fr.rect(1020, 446, lerp(480, 210, barK), 32, { r: 8, fill: PAL.dim });
          fr.text(L.lipBar1Tag, 1660, 462, { font: fHead, size: 26, color: PAL.mute, align: 'r', a: ss(barK, 0.3, 0.7) });

          // Bar 2: Affordable Beauty rises under recession cue
          fr.rect(980, 560, 720, 165, { r: 16, fill: PAL.bg, color: PAL.rose, w: 2.4, glow: 16 * barK, glowColor: PAL.rose });
          fr.text(L.lipBar2, 1020, 606, { font: fHead, size: 28, color: PAL.gold, align: 'l' });
          fr.rect(1020, 646, lerp(210, 510, barK), 36, { r: 8, fill: PAL.rose, glow: 12, glowColor: PAL.rose });
          fr.text(L.lipBar2Tag, 1660, 664, { font: fHead, size: 26, color: PAL.rose, align: 'r', a: ss(barK, 0.35, 0.75) });
        });
      }
    });
  }

  /* ---------- Act IV: 3 Counter-Cyclical Tracks & Metaphors (Bars 60 - 92.5) ---------- */
  function drawActFourTracks(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 10 (60.0 - 68.0): Metaphor 3 — 3 Warm Lighthouses in a Blizzard
      if (t < bT(68.1)) {
        const k = fade(t, bT(60.0), bT(68.1), 0.25, 0.25);
        const litK = ss(t, bT(61.0), bT(65.5));
        fr.g({ a: k }, () => {
          drawBlizzard(fr, t, 1.3, k);
          drawStageHeader(fr, L.lightHeader, PAL.gold);

          // Left tall hollow neon vanity tower flickers out
          const flicker = t < bT(62.5) ? (Math.sin(t * 24) > 0 ? 0.8 : 0.2) : 0.15;
          fr.poly([[230, 710], [370, 710], [340, 270], [260, 270]], { fill: PAL.card, color: PAL.rose, w: 2, a: flicker });
          fr.text(L.lightVanity, 300, 760, { font: fBody, size: 22, color: PAL.dim });

          // Three stout warm lighthouses shining brightly
          const lxs = [720, 1140, 1560];
          const cols = [PAL.emerald, PAL.gold, PAL.ice];
          L.lightTowers.forEach((lt, i) => {
            const lk = ss(litK, i * 0.18, 0.55 + i * 0.18);
            const ang = Math.sin(t * 1.4 + i * 2.1) * 0.22;
            drawLighthouse(fr, lxs[i], 705, 118, 340, ang, lk, cols[i], lt.no, lt.name, 1);
          });
        });
      }

      // Beat 11 (68.0 - 76.0): Track 1 — Value & Cost-Cutting (B2C + B2B)
      if (t >= bT(67.9) && t < bT(76.1)) {
        const k = fade(t, bT(67.9), bT(76.1), 0.25, 0.25);
        const dropK = ss(t, bT(68.2), bT(71.8));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.t1Header, PAL.emerald);
          // Left: B2C
          fr.rect(150, 235, 780, 575, { r: 22, fill: PAL.cardHi, color: PAL.emerald, w: 2.5 });
          fr.text(L.t1LeftTitle, 540, 294, { font: fHead, size: 30, color: PAL.emerald });
          L.t1LeftTags.forEach((tag, i) => {
            const ty = 378 + i * 102;
            const tk = ss(dropK, i * 0.12, 0.35 + i * 0.12);
            fr.rect(220, ty - 34, 640, 74, { r: 14, fill: PAL.bg, color: PAL.emerald, w: 2, a: tk });
            fr.text(tag, 540, ty + 3, { font: fHead, size: 26, color: PAL.ink, a: tk });
          });

          // Right: B2B Cost-Saving SaaS & Lean Meter
          fr.rect(990, 235, 780, 575, { r: 22, fill: PAL.cardHi, color: PAL.ice, w: 2.5 });
          fr.text(L.t1RightTitle, 1380, 294, { font: fHead, size: 30, color: PAL.ice });
          L.t1RightTags.forEach((tag, i) => {
            const ty = 378 + i * 102;
            const tk = ss(dropK, 0.15 + i * 0.15, 0.45 + i * 0.15);
            fr.rect(1060, ty - 34, 640, 74, { r: 14, fill: PAL.bg, color: PAL.ice, w: 2, a: tk });
            fr.text(tag, 1380, ty + 3, { font: fHead, size: 26, color: PAL.ink, a: tk });
          });

          // Expense Bar Compressing from 100% -> 58%
          fr.text(L.t1MeterLabel, 1380, 580, { font: fMono, size: 20, color: PAL.mute });
          fr.rect(1070, 622, 620, 44, { r: 10, fill: '#1E293B' });
          const curPct = lerp(1.0, 0.58, dropK);
          const barCol = mix(PAL.rose, PAL.emerald, dropK);
          fr.rect(1070, 622, 620 * curPct, 44, { r: 10, fill: barCol, glow: 14, glowColor: barCol });
          fr.text(dropK < 0.5 ? L.t1MeterBefore : L.t1MeterAfter, 1380, 712, { font: fHead, size: 28, color: barCol });
        });
      }

      // Beat 12 (76.0 - 84.5): Metaphor 2 / Track 2 — Pressure Cooker Mini Valve
      if (t >= bT(75.9) && t < bT(84.6)) {
        const k = fade(t, bT(75.9), bT(84.6), 0.25, 0.25);
        const valveOpenK = ss(t, bT(78.2), bT(82.0));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.t2Header, PAL.rose);
          // Central Pressure Cooker
          drawPressureCooker(fr, 740, 560, 0.92, valveOpenK, t, 1);

          // Left Callout: Giant Locked Luxury Valve
          fr.rect(105, 265, 440, 150, { r: 18, fill: PAL.card, color: PAL.dim, w: 2 });
          fr.text(L.t2BigValve, 325, 318, { font: fHead, size: 24, color: PAL.rose });
          fr.text(L.t2BigTag, 325, 368, { font: fBody, size: 22, color: PAL.mute });
          fr.line(545, 340, 675, 420, { color: PAL.dim, w: 2.5, dash: [8, 6] });

          // Right Panel: Mini Relief Valve Unlocked + 4 Relief Categories + Gauge Status
          fr.rect(1120, 250, 660, 535, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.6, glow: 18 * valveOpenK, glowColor: PAL.gold });
          fr.text(L.t2MiniValve, 1450, 308, { font: fHead, size: 30, color: PAL.gold });
          L.t2MiniItems.forEach((item, i) => {
            const iy = 386 + i * 76;
            const ik = ss(valveOpenK, i * 0.12, 0.4 + i * 0.12);
            fr.rect(1180, iy - 28, 540, 58, { r: 12, fill: PAL.bg, color: PAL.gold, w: 2, a: 0.35 + 0.65 * ik });
            fr.text(item, 1450, iy, { font: fHead, size: 26, color: PAL.ink, a: 0.35 + 0.65 * ik });
          });

          const statusCol = valveOpenK < 0.45 ? PAL.rose : PAL.emerald;
          fr.rect(1180, 688, 540, 68, { r: 14, fill: PAL.bg, color: statusCol, w: 2.4 });
          fr.text(valveOpenK < 0.45 ? L.t2GaugeHigh : L.t2GaugeLow, 1450, 722, { font: fHead, size: 26, color: statusCol });
        });
      }

      // Beat 13 (84.5 - 92.5): Track 3 — Countercyclical Upskilling Seesaw
      if (t >= bT(84.4)) {
        const k = fade(t, bT(84.4), bT(92.5), 0.25, 0.25);
        const liftK = E.out3(seg(t, bT(85.2), bT(89.5)));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.t3Header, PAL.ice);
          fr.text(L.t3Cite, W / 2, 212, { font: fMono, size: 20, color: PAL.mute });

          // Fulcrum Seesaw tilting down on left (lower opportunity cost), up on right (upskilling surge)
          const tilt = lerp(0.05, -0.18, liftK);
          fr.g({ at: [W / 2, 575] }, () => {
            fr.poly([[-55, 110], [55, 110], [0, 0]], { fill: PAL.cardHi, color: PAL.ice, w: 3, close: true });
            fr.g({ rot: tilt }, () => {
              fr.line(-640, 0, 640, 0, { color: PAL.gold, w: 8, cap: 'round', glow: 12, glowColor: PAL.gold });
              // Left weight box: Falling opportunity cost
              fr.rect(-630, -145, 500, 128, { r: 16, fill: PAL.card, color: PAL.rose, w: 2.5 });
              fr.text(L.t3Left, -380, -81, { font: fHead, size: 23, color: PAL.rose });
              // Right surge box: Skills & Productivity Tools
              fr.rect(120, -175, 520, 158, { r: 16, fill: PAL.cardHi, color: PAL.ice, w: 2.8, glow: 20 * liftK, glowColor: PAL.ice });
              fr.text(L.t3Right, 380, -96, { font: fHead, size: 24, color: PAL.ice });
            });
          });

          // Bottom Shield Multiplier Badge
          fr.rect(440, 725, 1040, 78, { r: 16, fill: PAL.cardHi, color: PAL.emerald, w: 2.5, glow: 16 * liftK, glowColor: PAL.emerald });
          fr.text(L.t3Shield, W / 2, 764, { font: fHead, size: 28, color: PAL.emerald });
        });
      }
    });
  }

  /* ---------- Act V: Punchline, Reforged Storm Boat & Loop Closure (Bars 92.5 - 120) ---------- */
  function drawActFivePlaybook(fr, t, a) {
    if (a <= 0.01) return;
    fr.g({ a }, () => {
      // Beat 14 (92.5 - 100.5): Punchline Contrast Card
      if (t < bT(100.6)) {
        const k = fade(t, bT(92.5), bT(100.6), 0.25, 0.25);
        const triK = ss(t, bT(93.8), bT(97.5));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.punchHeader, PAL.gold);
          // Top faded card: Boom
          fr.rect(340, 240, 1240, 180, { r: 20, fill: PAL.card, color: PAL.dim, w: 2, a: 0.65 });
          fr.text(L.punchBoomTag, W / 2, 290, { font: fMono, size: 20, color: PAL.mute });
          fr.text(L.punchBoomText, W / 2, 355, { font: fHead, size: 42, color: PAL.mute });

          // Bottom glowing triad: Downturn
          fr.rect(220, 470, 1480, 320, { r: 24, fill: PAL.cardHi, color: PAL.gold, w: 3, glow: 24 * triK, glowColor: PAL.gold });
          fr.text(L.punchBustTag, W / 2, 528, { font: fMono, size: 22, color: PAL.gold });
          const xs = [510, 960, 1410];
          const cols = [PAL.emerald, PAL.rose, PAL.ice];
          L.punchBustTriad.forEach((word, i) => {
            const wk = E.outBack(seg(triK, i * 0.2, 0.55 + i * 0.2));
            fr.g({ at: [xs[i], 658], s: wk, a: ss(triK, i * 0.2, 0.4 + i * 0.2) }, () => {
              fr.rect(-190, -64, 380, 128, { r: 18, fill: PAL.bg, color: cols[i], w: 2.8, glow: 16, glowColor: cols[i] });
              fr.text(word, 0, 0, { font: fHead, size: 42, color: cols[i] });
            });
          });
        });
      }

      // Beat 15 (100.5 - 108.5): Metaphor 4 — Reforging the Storm Boat (Taleb 2012)
      if (t >= bT(100.4) && t < bT(108.6)) {
        const k = fade(t, bT(100.4), bT(108.6), 0.25, 0.25);
        const upK = ss(t, bT(100.8), bT(105.5));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.boatHeader, PAL.gold);
          drawStormBoat(fr, W / 2, 540, upK, t, 1);

          // Three concise callout badges around boat
          fr.rect(120, 250, 470, 74, { r: 14, fill: PAL.card, color: PAL.rose, w: 2, a: 0.9 });
          fr.text(L.boatStrip, 355, 287, { font: fHead, size: 24, color: PAL.rose });

          fr.rect(1320, 250, 480, 74, { r: 14, fill: PAL.cardHi, color: PAL.gold, w: 2.2, a: 0.25 + 0.75 * ss(upK, 0.05, 0.5) });
          fr.text(L.boatShield, 1560, 287, { font: fHead, size: 23, color: PAL.gold, a: 0.25 + 0.75 * ss(upK, 0.05, 0.5) });

          fr.rect(1320, 346, 480, 74, { r: 14, fill: PAL.cardHi, color: PAL.ice, w: 2.2, a: 0.25 + 0.75 * ss(upK, 0.2, 0.65) });
          fr.text(L.boatOars, 1560, 383, { font: fHead, size: 23, color: PAL.ice, a: 0.25 + 0.75 * ss(upK, 0.2, 0.65) });
        });
      }

      // Beat 16 (108.5 - 115.0): Consumer & Builder Dual Playbook
      if (t >= bT(108.4) && t < bT(115.1)) {
        const k = fade(t, bT(108.4), bT(115.1), 0.25, 0.25);
        const pK = ss(t, bT(108.5), bT(111.8));
        fr.g({ a: k }, () => {
          drawStageHeader(fr, L.playHeader, PAL.gold);
          // Left Card: Consumer
          fr.rect(150, 240, 760, 560, { r: 22, fill: PAL.cardHi, color: PAL.ice, w: 2.5 });
          fr.text(L.playLeftTitle, 530, 304, { font: fHead, size: 32, color: PAL.ice });
          L.playLeftItems.forEach((it, i) => {
            const iy = 420 + i * 118;
            const ik = 0.2 + 0.8 * ss(pK, i * 0.12, 0.32 + i * 0.12);
            fr.rect(220, iy - 40, 620, 84, { r: 14, fill: PAL.bg, color: PAL.ice, w: 2, a: ik });
            fr.text(it, 530, iy + 2, { font: fHead, size: 26, color: PAL.ink, a: ik });
          });

          // Right Card: Builder 3 Pillars (9-Word Playbook)
          fr.rect(1010, 240, 760, 560, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.8, glow: 20 * pK, glowColor: PAL.gold });
          fr.text(L.playRightTitle, 1390, 304, { font: fHead, size: 32, color: PAL.gold });
          const cols = [PAL.emerald, PAL.ice, PAL.rose];
          L.playRightPillars.forEach((pil, i) => {
            const py = 420 + i * 118;
            const ik = 0.2 + 0.8 * ss(pK, 0.1 + i * 0.14, 0.38 + i * 0.14);
            fr.rect(1080, py - 42, 620, 90, { r: 14, fill: PAL.bg, color: cols[i], w: 2.4, a: ik, glow: 12 * ik, glowColor: cols[i] });
            fr.text(pil.k, 1110, py, { font: fHead, size: LANG === 'en' ? 24 : 30, color: cols[i], align: 'l', a: ik });
            fr.text(pil.s, 1672, py, { font: fBody, size: 22, color: PAL.sub, align: 'r', a: ik });
          });
        });
      }

      // Beat 17 (115.0 - 120.0): Loop Closure Panorama + Final Rule Card
      if (t >= bT(114.9)) {
        const k = fade(t, bT(114.9), DUR, 0.25, 0.65);
        const cardK = E.out3(seg(t, bT(115.4), bT(117.8)));
        fr.g({ a: k }, () => {
          // Subtle loop-closure background: 3 warm lighthouses & golden channels
          fr.g({ a: 0.25 }, () => {
            drawLighthouse(fr, 440, 740, 96, 290, 0.12, 0.8, PAL.emerald, '', '', 1);
            drawLighthouse(fr, 960, 740, 96, 290, 0.0, 0.8, PAL.gold, '', '', 1);
            drawLighthouse(fr, 1480, 740, 96, 290, -0.12, 0.8, PAL.ice, '', '', 1);
            drawStreamParticles(fr, 160, 720, 1760, 720, 640, 660, 1280, 780, t, 24, PAL.gold, 0.9);
          });

          const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
          K.ruleCard(fr, W / 2, 470, 1480, 275, L.endTitle, L.endSub, {
            tag: L.endTag,
            bg: '#091020',
            border: pulse,
            titleColor: PAL.gold,
            titleSize: LANG === 'en' ? 38 : 44,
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
      exportZh: '经济越冷这3类生意反而越火爆_百年口红效应底层规律',
      exportEn: 'Why These 3 Businesses Boom in a Downturn - Shifting Demand',
    },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Act I-A: Hook & Channels Preview (Bars 0 - 8.5) */
      if (t < bT(8.5)) {
        drawActOneHook(fr, t, fade(t, 0, bT(8.5), 0.3, 0.25));
      }

      /* Act I-B: Night Particle Title Card (Bars 8.5 - 14.0) */
      if (t >= bT(8.5) && t < bT(14.0)) {
        const lt = t - bT(8.5);
        if (lt >= -0.05 && lt < 0.45) fr.flash(0.24 * (1 - Math.abs(lt) / 0.45), PAL.gold);
        K.titleNight(fr, Math.max(0, lt), {
          badge: L.titleBadge,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          sub: L.titleSub,
          en: L.titleCite,
          cy: 430,
          lineY: 565,
          a: fade(t, bT(8.5), bT(14.0), 0.25, 0.25),
        });
      }

      /* Act II: Certainty Value & Rerouting Channels (Bars 14 - 36) */
      if (t >= bT(14.0) && t < bT(36.0)) {
        drawActTwoLogic(fr, t, fade(t, bT(14.0), bT(36.0), 0.25, 0.25));
      }

      /* Act III: Century of Historical Proof (Bars 36 - 60) */
      if (t >= bT(36.0) && t < bT(60.0)) {
        drawActThreeHistory(fr, t, fade(t, bT(36.0), bT(60.0), 0.25, 0.25));
      }

      /* Act IV: 3 Counter-Cyclical Tracks & Metaphors (Bars 60 - 92.5) */
      if (t >= bT(60.0) && t < bT(92.5)) {
        drawActFourTracks(fr, t, fade(t, bT(60.0), bT(92.5), 0.25, 0.25));
      }

      /* Act V: Punchline, Antifragile Boat & Loop Closure (Bars 92.5 - 120) */
      if (t >= bT(92.5)) {
        drawActFivePlaybook(fr, t, fade(t, bT(92.5), DUR, 0.25, 0.7));
      }

      /* Beat-aligned Event SFX */
      fr.sfx(bT(0.3), 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bT(4.3), 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(5.0), 'shimmer', { gain: 0.7 });
      fr.sfx(bT(8.5), 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bT(14.2), 'soft', { gain: 0.6 });
      fr.sfx(bT(20.8), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(24.0), 'shimmer', { gain: 0.7 });
      fr.sfx(bT(28.2), 'rise', { gain: 0.7 });
      fr.sfx(bT(32.5), 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bT(36.2), 'tick', { pitch: 0, gain: 0.6 });
      fr.sfx(bT(44.2), 'tock', { pitch: 1, gain: 0.65 });
      fr.sfx(bT(52.2), 'shimmer', { gain: 0.75 });
      fr.sfx(bT(60.2), 'rise', { gain: 0.7 });
      fr.sfx(bT(64.0), 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bT(68.2), 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bT(76.2), 'rise', { gain: 0.7 });
      fr.sfx(bT(78.8), 'shimmer', { gain: 0.8 });
      fr.sfx(bT(84.6), 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bT(92.8), 'bloom', { root: 2, gain: 0.82 });
      fr.sfx(bT(100.6), 'tock', { pitch: 1, gain: 0.65 });
      fr.sfx(bT(108.6), 'tick', { pitch: 2, gain: 0.6 });
      fr.sfx(bT(115.2), 'bloom', { root: 2, gain: 0.85 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
