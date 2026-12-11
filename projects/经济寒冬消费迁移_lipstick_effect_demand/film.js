/* 《经济越冷，这 3 类生意反而越火爆？看懂百年“口红效应”背后的底层消费规律》
 * Why These 3 Businesses Boom in a Downturn: The Hidden Rules of Shifting Demand
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 流动黄金 #F8D893 · 冰青效率 #64E3F6 · 压力红 #E84B75 · 刚需绿 #34D399)
 * Mode: narrated bilingual (?lang=zh | ?lang=en), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Duration: synced to audio/timeline_<lang>.json and snapped UP to 4-bar phrases @ 112.9 BPM via VK.snapBars
 * Verified primary sources:
 * - Lauder, L. (2001): Estee Lauder Lipstick Index (+11% sales during 2001 recession)
 * - Hill, S. E., Rodeheffer, C. D., Griskevicius, V., Durante, K. M., & White, A. E. (2012), JPSP 103(2), 275-291
 * - 1930s U.S. Great Depression archives: 60-80M weekly cinemagoers & Monopoly 20,000 sets/wk (1935)
 * - Japan's Lost Decades (1990s-2010s): Depato decline from ~¥10T peak vs. Uniqlo & 100-yen Daiso growth
 * - Dellas, H., & Sakellaris, P. (2003), REStat 85(1) & Barr, A., & Turner, S. E. (2013), ANNALS 650(1)
 * - Taleb, N. N. (2012), Antifragile: Things That Gain from Disorder
 * Pure deterministic seek(t) — uses VK.hash only, zero cross-frame mutable state, pure vector shapes (no emojis).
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

  /* ---------- Fallback Subtitles (timings overridden automatically by audio/timeline_<lang>.json) ---------- */
  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.40, b: 3.20, zh: '大环境一冷，{!钱真的不见了吗}？', en: 'When times get cold, does money {!really vanish}?' },
    { id: 'B02', a: 3.48, b: 7.40, zh: '没有！钱只是从{!面子}搬家到了{三个意想不到的角落}。', en: 'No—it simply migrates from {!status} into {three surprising corners}.' },
    { id: 'B03', a: 7.68, b: 13.60, zh: '经济越冷，这 {3 类生意}反而越火爆？看懂百年{“口红效应”}背后的底层消费规律。', en: 'Why {these 3 businesses} boom in a downturn: the hidden rules of {shifting demand}.', big: 1 },
    { id: 'B04', a: 13.88, b: 20.60, zh: '许多人陷入{!全盘萎缩}的恐慌误区，以为环境变冷，所有人就同时捂紧钱包。', en: 'Many fall into {!linear panic}, assuming a downturn means everyone stops spending.' },
    { id: 'B05', a: 20.88, b: 27.60, zh: '其实消费只是从{!扩张享受}切为{收缩务实}，把每一分钱都花在了{确定性}上。', en: 'Spending shifts from {!luxury} to {pragmatism}—redirecting every dollar toward {certainty}.', big: 1 },
    { id: 'B06', a: 27.88, b: 34.80, zh: '为什么大件遇冷、小件反而爆火？算一笔{“确定性价值密度”}就全明白了。', en: 'Why do big luxuries stall while small treats surge? Compute {Certainty Density}.' },
    { id: 'B07', a: 35.08, b: 43.20, zh: '原本涌向奢华喷泉的金色水流被截断，精准分流进{省钱池}、{情绪溪}与{技能渠}。', en: 'Golden spend leaves the vanity fountain and splits into {savings}, {relief}, and {skill channels}.' },
    { id: 'B08', a: 43.48, b: 51.60, zh: '1930 年代大萧条：失业率飙升，廉价影院却每周挤进 {6000 万到 8000 万人}。', en: '1930s Great Depression: joblessness soared, yet {60–80 million} packed {cheap cinemas} weekly.' },
    { id: 'B09', a: 51.88, b: 59.20, zh: '桌游《大富翁》同样卖出天量——在艰难岁月里，人们正用极低成本换取{精神喘息}。', en: '{Monopoly} broke sales records too—buying affordable escape from daily stress.' },
    { id: 'B10', a: 59.48, b: 67.60, zh: '日本“失去的三十年”：{!高端百货萎缩}，主打极致性价比的{优衣库与大创}逆势爆发。', en: 'Japan’s Lost Decades: {!luxury retail stalled} while discount giants {Uniqlo and Daiso} thrived.' },
    { id: 'B11', a: 67.88, b: 76.20, zh: '2001 年雅诗兰黛口红逆势大涨 {11%}，实验也证实衰退信号推高{平价悦己消费}。', en: 'In 2001, Estée Lauder lipstick surged {11%}; labs confirm downturns lift {small beauty}.', big: 1 },
    { id: 'B12', a: 76.48, b: 84.80, zh: '在寒冬风雪里，{!空心虚荣塔}渐渐熄灭；{省钱、情绪与技能}三座暖光灯塔越夜越亮。', en: 'In an economic blizzard, {!hollow neon towers} go dark—while {three lighthouses} burn bright.' },
    { id: 'B13', a: 85.08, b: 93.60, zh: '第一类，{性价比刚需与降本}：个人端买临期食品、奥莱、二手闲鱼与家电维修。', en: 'Track 1, {value essentials}: discount food, outlets, resale platforms, and repair.' },
    { id: 'B14', a: 93.88, b: 102.20, zh: '企业端则是{降本软件工具与外包}——不管顺风逆风，能帮人省真金白银就永远刚需。', en: 'For firms, {cost-cutting SaaS and outsourcing} win—saving real cash is always essential.' },
    { id: 'B15', a: 102.48, b: 111.20, zh: '第二类，{低成本情绪慰藉}：大件安全阀被锁死，人们拧开{口红、短剧与捏捏乐}解压。', en: 'Track 2, {pocket emotional relief}: affordable beauty, short dramas, and squishies release stress.' },
    { id: 'B16', a: 111.48, b: 118.40, zh: '所谓“口红效应”，本质上是买不起昂贵的未来，于是用几块钱买{当下的喘息}。', en: 'The Lipstick Effect: can’t afford an expensive future, so buy {pocket-sized relief} today.', big: 1 },
    { id: 'B17', a: 118.68, b: 127.40, zh: '第三类，{职场反脆弱能力提升}：机会成本降低，编程设计培训与效率工具逆势增长。', en: 'Track 3, {antifragile upskilling}: lower opportunity cost fuels coding, design, and Notion.' },
    { id: 'B18', a: 127.68, b: 135.80, zh: '顺风局里大家为{!梦想和面子}买单，逆风局里所有人只为{省钱、解忧、变强}买单。', en: 'In booms, people buy {!status and dreams}; in downturns, they pay to {save, soothe, and level up}.', big: 1 },
    { id: 'B19', a: 136.08, b: 144.40, zh: '真正反脆弱的生存法则，是拆掉甲板上的{!面子装饰}，重铸成{技能护盾与高效船桨}。', en: 'Antifragile survival: strip {!deck ornaments} and forge them into {skill shields and oars}.' },
    { id: 'B20', a: 144.68, b: 152.20, zh: '作为消费者，把开支聚焦{高性价比刚需}，把钱重仓在可迁移的{抗风险技能}上。', en: 'As a consumer, focus on {high-value essentials} and invest in {anti-risk skills}.' },
    { id: 'B21', a: 152.48, b: 160.20, zh: '作为创业者，切入点牢牢锚定九个字：帮用户{降成本}、{提效率}、{稳情绪}。', en: 'As a builder, anchor in three pillars: {cut costs}, {boost efficiency}, and {calm mood}.' },
    { id: 'B22', a: 160.48, b: 170.00, zh: '商业机会从不藏在宏观数据里，而藏在{普通人最紧迫的痛点}里——任何周期都能立于不败。', en: 'Opportunity hides inside {urgent human pain points}—master these rules to stay antifragile.', big: 1 },
  ];

  /* Load exact Edge-TTS spoken timeline for active language (?lang=zh or ?lang=en) */
  const TL = VK.loadTimeline(LANG);
  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);
  const BEAT_MAP = Object.fromEntries(SUBS.map((s, idx) => [s.id || `B${String(idx + 1).padStart(2, '0')}`, s]));
  const bt = id => BEAT_MAP[id] || SUBS[0];
  const span = (idA, idB, padA = 0.12, padB = 0.12) => {
    const sA = bt(idA), sB = bt(idB || idA);
    return { a: Math.max(0, sA.a - padA), b: sB.b + padB, sa: sA.a, sb: sB.b };
  };

  /* Snap total duration UP to nearest 4-bar phrase @ 112.9 BPM */
  const LAST_BEAT_END = Math.max(0, ...SUBS.map(s => s.b), (TL && TL.total_dur) || 0);
  const CONTENT_END = LAST_BEAT_END + 2.4;
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur;

  /* ---------- Bilingual Dictionary (Typography >= 20px throughout main stage) ---------- */
  const I18N = {
    zh: {
      marks: [
        { t: 0,           no: '00', zh: '消费迁徙之谜',   en: 'WHERE MONEY GOES' },
        { t: bt('B04').a, no: '01', zh: '确定性转向',     en: 'CERTAINTY SHIFT' },
        { t: bt('B08').a, no: '02', zh: '百年历史镜像',   en: 'HISTORICAL PROOF' },
        { t: bt('B12').a, no: '03', zh: '三大逆势赛道',   en: '3 WINNING SECTORS' },
        { t: bt('B18').a, no: '04', zh: '反脆弱生存指南', en: 'ANTIFRAGILE PLAYBOOK' },
      ],
      hookPrompt: '大环境一冷 · 钱真的消失了吗？',
      hookLuxTag: '面子奢华大件',
      hookLuxPrice: '¥30,000 → 冻结',
      hookCornerSub: ['省钱去向?', '解忧去向?', '变强去向?'],
      hookAnswer: '钱没有消失 · 只是搬进了三个角落',
      titleBadge: 'VIBE CATPEDIA · 消费经济学考据',
      titleMain: '消费迁徙',
      titleSize: 128,
      titleTrack: 28,
      titleSub: '经济越冷，这 3 类生意反而越火爆？',
      titleCite: 'LAUDER (2001) · HILL ET AL. (2012) · DELLAS & SAKELLARIS (2003)',
      mythHeader: '认知破局：不是“不花钱”，而是“精准花钱”',
      mythTitle: '线性恐慌误区 · MYTH',
      mythBody: '全盘萎缩 = 零消费',
      mythSub: '误以为环境冷下来，所有生意都一起熄火',
      realTitle: '真实经济规律 · REALITY',
      realBody: '预算迁移 → 确定性行业',
      realSub: '砍掉虚荣溢价，集中买单：省钱 · 解忧 · 变强',
      swHeader: '消费底层切换：从“扩张享受”到“收缩务实”',
      swLeft: '扩张享受 · EXPANSION',
      swRight: '收缩务实 · CONTRACTION',
      swBubbles: ['虚荣溢价', '冲动大件', '面子排场', '无效社交'],
      swPunch: '把每一分钱都花在“确定性”上',
      swBricks: ['降本刚需', '情绪喘息', '抗风险技能'],
      densHeader: '现场代算：为什么“大件遇冷，小件爆火”？',
      densFormula: '确定性价值密度 = 即时心理回报 ÷ 单次决策成本   [模型示意 MODEL]',
      densWatchName: '高价面子名表 · ¥30,000',
      densWatchCalc: '30 ÷ 30,000 =',
      densWatchVal: '0.001',
      densWatchTag: '高门槛冻结 · 决策犹豫',
      densLipName: '平价悦己口红 · ¥150',
      densLipCalc: '85 ÷ 150 =',
      densLipVal: '0.57',
      densLipTag: '高出 570 倍确定性密度',
      chanHeader: '隐喻 1：水流改道的三向水渠',
      chanFountain: '奢华水晶喷泉 · 闸门截断',
      chanNames: ['① 省钱蓄水池', '② 情绪慰藉溪', '③ 技能灌溉渠'],
      chanSubs: ['性价比刚需 · 降本', '口红效应 · 解压', '职业能力 · 提效'],
      depHeader: '历史镜像一：1930 年代美国大萧条 · 廉价娱乐爆发',
      depCineTitle: '低价影院 · 25¢ ADMISSION',
      depCineBig: '60M–80M',
      depCineUnit: '每周观影人次 / WEEKLY VIEWERS',
      depCineNote: '双片连映 · 用两毛五买两小时逃离现实',
      depMonoTitle: '1935 年《大富翁》MONOPOLY',
      depMonoBig: '20,000',
      depMonoUnit: '套 / 周峰值产量 · PARKER BROS',
      depMonoNote: '低成本室内桌游逆势卖出天量',
      jpHeader: '历史镜像二：日本“失去的三十年”零售极化（1990s–2010s）',
      jpLeftTitle: '传统高端百货 DEPATO',
      jpLeftTag: '¥10T 峰值 → 长期承压萎缩',
      jpLeftNote: '面子与高端消费持续降温',
      jpRightTitle: '优衣库 UNIQLO × 百元店大创 DAISO',
      jpRightTag: '极致性价比 + 功能实用主义',
      jpRightNote: '依托高效供应链逆势爆发为全球巨头',
      lipHeader: '实证三：2001 年“口红指数”与 JPSP 心理学实验',
      lipLeftTitle: 'Leonard Lauder (2001)',
      lipLeftSub: '雅诗兰黛口红销量逆势涨幅',
      lipLeftNote: '当大件耐用品放缓时，小额美妆反而走强',
      lipRightTitle: 'Hill et al. (2012) · JPSP 五项实验',
      lipRightBarA: '普通电子耐用品意愿',
      lipRightBarAVal: '显著压低 ↓',
      lipRightBarB: '平价美妆修饰品意愿',
      lipRightBarBVal: '反向升高 ↑',
      lipRightNote: '衰退线索下，小额自我提升与情绪代偿被激活',
      lhHeader: '隐喻 3：暴风雪中的三座暖光灯塔',
      lhBad: '虚荣霓虹高塔',
      lhBadSub: '高耸空心 · 寒冬熄灭',
      lhGood: ['1 · 降本刚需', '2 · 情绪价值', '3 · 能力升级'],
      t1cHeader: '赛道一（C 端）：性价比刚需与降本 · 花小钱办大事',
      t1cCards: [
        { title: '临期食品 / 奥莱折扣', metric: '-50%~70%', sub: '同品质砍掉品牌虚高溢价（示意）' },
        { title: '二手循环（如闲鱼）', metric: '流转复用', sub: '闲置变现 · 用极低成本买回使用权' },
        { title: '家电 / 汽车维修保养', metric: '10% 成本', sub: '修旧延寿 · 替代整机高额换新（示意）' },
      ],
      t1bHeader: '赛道一（B 端）：企业降本 SaaS 与专业外包',
      t1bMods: ['降本提效 SaaS 软件', '灵活用工 / 专业外包'],
      t1bMeterTitle: '企业刚性运营开支压缩（模型示意 MODEL）',
      t1bBefore: '优化前 100%',
      t1bAfter: '优化后 58%（-42%）',
      t1bFoot: '不管顺风逆风 · 能直接帮客户省真金白银就永远刚需',
      cookHeader: '赛道二 & 隐喻 2：高压锅上的“迷你减压阀”',
      cookTitle: '经济焦虑高压锅',
      cookLock: '豪车 / 大件安全阀 [已锁死]',
      cookMini: '迷你减压阀 · 一拧泄压',
      cookItems: ['平价美妆 / 口红', '爽感短剧（如红果短剧）', '拼豆 / 捏捏乐治愈小物', '线上心理咨询 & 冥想 App'],
      punch2Tag: 'CORE PUNCHLINE 2 · 口红效应本质',
      punch2Title: '买不起昂贵的未来，于是用几块钱买当下的喘息',
      punch2Body: '不是盲目乱花钱，而是用可控微成本对冲不确定性焦虑',
      t3Header: '赛道三：职场“反脆弱”能力提升 · 机会成本法则',
      t3Cite: 'Dellas & Sakellaris (2003) REStat · Barr & Turner (2013) ANNALS',
      t3Left: '学习时间机会成本下降',
      t3Right: '实用技能 + 效率工具需求上升',
      t3Shield: '能力护盾 1.0x → 2.4x (模型示意)',
      t3Items: ['编程 / AI / 设计实用技能培训', 'Notion / 飞书等高效协作工具'],
      punch3Top: '顺风局 BOOM · 大家为「梦想 × 面子」买单',
      punch3Bot: '逆风局 DOWNTURN · 所有人只为这三件事买单',
      punch3Pills: ['省 钱', '解 忧', '变 强'],
      boatHeader: '隐喻 4：风暴木船的“装甲改造” · Taleb (2012) 反脆弱',
      boatStrip: '拆掉虚荣镀金装饰',
      boatShield: '核心技能护盾',
      boatOars: '降本增效双桨',
      boatNote: '切除华而不实的脆弱冗余 · 借风浪重塑核心武装',
      playLeftTitle: '普通人 / 消费者坐标',
      playLeftSub: 'CONSUMER PLAYBOOK',
      playLeftItems: [
        { k: '守住高性价比刚需', d: '剥离纯面子消费，保留现金安全垫' },
        { k: '重仓抗风险迁移技能', d: '跨行业通用硬技能，越波动越保值' },
      ],
      playRightTitle: '做事者 / 创业者九字诀',
      playRightSub: 'BUILDER PLAYBOOK · 3 PILLARS',
      playPillars: [
        { k: '降成本', d: '帮用户省出真金白银' },
        { k: '提效率', d: '用工具放大单位产出' },
        { k: '稳情绪', d: '给高压当下即时慰藉' },
      ],
      endTag: 'LAUDER (2001) · HILL (2012) · DELLAS (2003) · TALEB (2012) · 猫知大赏',
      endTitle: '商业机会藏在普通人最紧迫的痛点里',
      endSub: '看懂“省钱 · 解忧 · 变强”三条水渠 · 任何周期都能立于不败',
    },
    en: {
      marks: [
        { t: 0,           no: '00', zh: 'THE MONEY MYSTERY', en: 'WHERE DEMAND GOES' },
        { t: bt('B04').a, no: '01', zh: 'CERTAINTY SHIFT',   en: 'PRAGMATIC LOGIC' },
        { t: bt('B08').a, no: '02', zh: 'HISTORICAL PROOF',  en: '1930s · JAPAN · 2001' },
        { t: bt('B12').a, no: '03', zh: '3 WINNING SECTORS', en: 'LIGHTHOUSE TRACKS' },
        { t: bt('B18').a, no: '04', zh: 'ANTIFRAGILE GUIDE', en: 'CONSUMER & BUILDER' },
      ],
      hookPrompt: 'WHEN TIMES GET COLD · DOES MONEY VANISH?',
      hookLuxTag: 'STATUS LUXURY',
      hookLuxPrice: '$4,000 → FROZEN',
      hookCornerSub: ['SAVING?', 'RELIEF?', 'SKILLS?'],
      hookAnswer: 'MONEY NEVER VANISHES · IT MOVES TO 3 CORNERS',
      titleBadge: 'VIBE CATPEDIA · BEHAVIORAL ECONOMICS',
      titleMain: 'SHIFTING DEMAND',
      titleSize: 102,
      titleTrack: 10,
      titleSub: 'WHY 3 BUSINESSES BOOM IN A DOWNTURN',
      titleCite: 'LAUDER (2001) · HILL ET AL. (2012) · DELLAS & SAKELLARIS (2003)',
      mythHeader: 'COGNITIVE SHIFT: NOT ZERO SPENDING, BUT PRECISION SPENDING',
      mythTitle: 'LINEAR PANIC MYTH',
      mythBody: 'DOWNTURN = ZERO SPEND',
      mythSub: 'Assuming everyone freezes spending equally',
      realTitle: 'ECONOMIC REALITY',
      realBody: 'BUDGETS → CERTAINTY',
      realSub: 'Cut vanity; fund saving, relief, and skills',
      swHeader: 'PSYCHOLOGY FLIP: FROM EXPANSIVE LUXURY TO PRAGMATISM',
      swLeft: 'EXPANSION · STATUS',
      swRight: 'CONTRACTION · CERTAINTY',
      swBubbles: ['Status Markup', 'Impulse Luxury', 'Vanity Display', 'Hollow Flex'],
      swPunch: 'REDIRECT EVERY DOLLAR TOWARD CERTAINTY',
      swBricks: ['Cost-Cutting', 'Pocket Relief', 'Resilient Skills'],
      densHeader: 'LIVE MATH: WHY BIG LUXURIES STALL WHILE SMALL TREATS SURGE',
      densFormula: 'CERTAINTY DENSITY = INSTANT PAYOFF ÷ DECISION COST   [MODEL]',
      densWatchName: 'LUXURY WATCH · $4,000',
      densWatchCalc: '30 ÷ 4,000 =',
      densWatchVal: '0.0075',
      densWatchTag: 'HIGH RISK · DECISION FROZEN',
      densLipName: 'EVERYDAY LIPSTICK · $25',
      densLipCalc: '85 ÷ 25 =',
      densLipVal: '3.40',
      densLipTag: '450× HIGHER CERTAINTY DENSITY',
      chanHeader: 'METAPHOR 1: THREE REROUTED WATER CHANNELS',
      chanFountain: 'CRYSTAL VANITY FOUNTAIN · LOCKED',
      chanNames: ['1 · SAVINGS POOL', '2 · RELIEF STREAM', '3 · SKILL CANAL'],
      chanSubs: ['Value & Efficiency', 'Lipstick Effect', 'Practical Upskilling'],
      depHeader: 'HISTORICAL MIRROR 1: 1930s U.S. GREAT DEPRESSION ESCAPISM',
      depCineTitle: '25¢ ADMISSION CINEMAS',
      depCineBig: '60M–80M',
      depCineUnit: 'WEEKLY VIEWERS ACROSS AMERICA',
      depCineNote: 'Double features bought hours of affordable escape',
      depMonoTitle: '1935 MONOPOLY BOARD GAME',
      depMonoBig: '20,000',
      depMonoUnit: 'SETS / WEEK · PARKER BROTHERS',
      depMonoNote: 'Low-cost tabletop dreams boomed amid scarcity',
      jpHeader: 'HISTORICAL MIRROR 2: JAPAN’S LOST DECADES (1990s–2010s)',
      jpLeftTitle: 'LUXURY DEPATO RETAIL',
      jpLeftTag: '¥10T PEAK → LONG DECLINE',
      jpLeftNote: 'High-status retail stalled for decades',
      jpRightTitle: 'UNIQLO × 100-YEN DAISO',
      jpRightTag: 'EXTREME VALUE + FUNCTIONAL UTILITY',
      jpRightNote: 'Efficient discount chains scaled globally',
      lipHeader: 'PROOF 3: 2001 LIPSTICK INDEX & JPSP LAB EXPERIMENTS',
      lipLeftTitle: 'Leonard Lauder (2001)',
      lipLeftSub: 'Estée Lauder lipstick surge',
      lipLeftNote: 'Small beauty climbed as big durables slowed',
      lipRightTitle: 'Hill et al. (2012) · JPSP (5 Studies)',
      lipRightBarA: 'Ordinary Electronics Desire',
      lipRightBarAVal: 'DROPPED ↓',
      lipRightBarB: 'Affordable Beauty Desire',
      lipRightBarBVal: 'SURGED ↑',
      lipRightNote: 'Recession cues selectively boost small self-care',
      lhHeader: 'METAPHOR 3: THREE WARM LIGHTHOUSES IN A BLIZZARD',
      lhBad: 'HOLLOW NEON TOWER',
      lhBadSub: 'VANITY · FLICKERS OUT',
      lhGood: ['1 · VALUE ESSENTIALS', '2 · EMOTIONAL RELIEF', '3 · SKILL UPGRADES'],
      t1cHeader: 'TRACK 1 (B2C): VALUE ESSENTIALS & COST-CUTTING',
      t1cCards: [
        { title: 'Discount Food & Outlets', metric: '-50%–70%', sub: 'Same utility without brand markup (Model)' },
        { title: 'Resale Platforms (Xianyu)', metric: 'CIRCULAR', sub: 'Buy use-value at steep discounts' },
        { title: 'Appliance & Auto Repair', metric: '10% COST', sub: 'Extend lifespan vs. costly replacement (Model)' },
      ],
      t1bHeader: 'TRACK 1 (B2B): COST-CUTTING SAAS & SPECIALIZED OUTSOURCING',
      t1bMods: ['Lean Efficiency SaaS', 'Flexible Outsourcing'],
      t1bMeterTitle: 'OPERATING EXPENSE COMPRESSION [MODEL]',
      t1bBefore: 'BEFORE 100%',
      t1bAfter: 'AFTER 58% (-42%)',
      t1bFoot: 'Saving real cash on the P&L is always recession-proof',
      cookHeader: 'TRACK 2 & METAPHOR 2: POCKET-SIZED PRESSURE VALVE',
      cookTitle: 'ECONOMIC ANXIETY COOKER',
      cookLock: 'LUXURY VALVE [LOCKED]',
      cookMini: 'MINI VALVE · INSTANT STEAM',
      cookItems: ['Affordable Beauty & Lipstick', 'Fast Short Dramas', 'Tactile Squishies & Beads', 'Online Therapy & Meditation'],
      punch2Tag: 'CORE PUNCHLINE 2 · THE LIPSTICK EFFECT',
      punch2Title: 'Can’t afford an expensive future — buy pocket relief today',
      punch2Body: 'Not mindless splurging: a low-cost hedge against daily uncertainty',
      t3Header: 'TRACK 3: ANTIFRAGILE UPSKILLING & OPPORTUNITY COST',
      t3Cite: 'Dellas & Sakellaris (2003) REStat · Barr & Turner (2013) ANNALS',
      t3Left: 'Opportunity Cost of Time Drops',
      t3Right: 'Coding, Design & Notion Surge',
      t3Shield: 'SKILL SHIELD 1.0x → 2.4x (MODEL)',
      t3Items: ['Practical Coding, AI & Design Training', 'Notion, Feishu & Workflow Tools'],
      punch3Top: 'BOOM · PEOPLE PAY FOR STATUS & DREAMS',
      punch3Bot: 'DOWNTURN · EVERYONE PAYS FOR THREE THINGS',
      punch3Pills: ['SAVE MONEY', 'SOOTHE ANXIETY', 'LEVEL UP'],
      boatHeader: 'METAPHOR 4: ARMORING THE STORM BOAT · TALEB (2012)',
      boatStrip: 'STRIP FLASHY ORNAMENTS',
      boatShield: 'CORE SKILL SHIELD',
      boatOars: 'EFFICIENCY OARS',
      boatNote: 'Cut fragile excess and reforge core resilience in rough seas',
      playLeftTitle: 'FOR CONSUMERS',
      playLeftSub: 'INDIVIDUAL COORDINATES',
      playLeftItems: [
        { k: 'Focus on Value Essentials', d: 'Cut pure vanity markups; protect liquidity' },
        { k: 'Invest in Transferable Skills', d: 'Cross-industry armor gains value in storms' },
      ],
      playRightTitle: 'FOR BUILDERS & FOUNDERS',
      playRightSub: '3 RESILIENT PILLARS',
      playPillars: [
        { k: 'CUT COSTS', d: 'Save users real money fast' },
        { k: 'BOOST EFFICIENCY', d: 'Multiply output per hour' },
        { k: 'STABILIZE MOOD', d: 'Deliver pocket-sized calm' },
      ],
      endTag: 'LAUDER (2001) · HILL (2012) · DELLAS (2003) · TALEB (2012) · VIBE CATPEDIA',
      endTitle: 'Opportunity hides inside urgent everyday pain points',
      endSub: 'Master Saving · Soothing · Leveling Up to stay antifragile in any cycle',
    },
  };

  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'sans' : 'serif';
  const fBody = LANG === 'en' ? 'sansr' : 'serifr';
  const fMono = 'mono';
  const fNum  = 'latinm';

  /* ---------- Vector Helper Primitives (Zero Emojis) ---------- */
  function bezierPt(p0, p1, p2, p3, u) {
    const m = 1 - u;
    return [
      m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
      m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1],
    ];
  }

  function drawBezier(fr, p0, p1, p2, p3, o = {}, steps = 36) {
    const pts = [];
    for (let i = 0; i <= steps; i++) pts.push(bezierPt(p0, p1, p2, p3, i / steps));
    fr.poly(pts, o);
  }

  function drawCoin(fr, cx, cy, r, col = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], a }, () => {
      fr.circle(0, 0, r, { fill: mix(col, PAL.amber, 0.35), color: col, w: 2, glow: 8, glowColor: col });
      fr.circle(0, 0, r * 0.65, { color: PAL.ink, w: 1, a: 0.45 });
      fr.rect(-r * 0.22, -r * 0.22, r * 0.44, r * 0.44, { color: PAL.bg, w: 1.5, a: 0.7 });
    });
  }

  function drawWatch(fr, cx, cy, sc = 1, a = 1) {
    fr.g({ at: [cx, cy], s: sc, a }, () => {
      fr.rect(-18, -74, 36, 36, { r: 5, fill: '#1E293B', color: PAL.mute, w: 2 });
      fr.rect(-18, 38, 36, 36, { r: 5, fill: '#1E293B', color: PAL.mute, w: 2 });
      fr.circle(0, 0, 42, { fill: '#0F172A', color: PAL.rose, w: 3, glow: 10, glowColor: PAL.rose });
      fr.circle(0, 0, 32, { color: PAL.mute, w: 1.2, a: 0.5 });
      fr.line(0, 0, 0, -20, { color: PAL.ink, w: 2.5 });
      fr.line(0, 0, 15, 8, { color: PAL.rose, w: 2.2 });
    });
  }

  function drawLipstick(fr, cx, cy, sc = 1, a = 1, col = PAL.rose) {
    fr.g({ at: [cx, cy], s: sc, a }, () => {
      fr.rect(-18, 12, 36, 48, { r: 4, fill: '#1E293B', color: PAL.gold, w: 2 });
      fr.rect(-14, -14, 28, 28, { r: 3, fill: PAL.gold, color: PAL.ink, w: 1.2 });
      fr.poly([[-10, -14], [-10, -48], [10, -60], [10, -14]], {
        fill: col, color: '#FF9EBB', w: 1.5, close: true, glow: 12, glowColor: col,
      });
    });
  }

  function drawPadlock(fr, cx, cy, sc = 1, a = 1, col = PAL.rose) {
    fr.g({ at: [cx, cy], s: sc, a }, () => {
      fr.arc(0, -10, 14, Math.PI, 0, { color: col, w: 4 });
      fr.line(-14, -10, -14, 0, { color: col, w: 4 });
      fr.line(14, -10, 14, 0, { color: col, w: 4 });
      fr.rect(-20, 0, 40, 30, { r: 6, fill: '#1E0D16', color: col, w: 2.4 });
      fr.circle(0, 13, 4.5, { fill: col });
      fr.line(0, 15, 0, 22, { color: col, w: 3 });
    });
  }

  function drawShield(fr, cx, cy, r, col, a = 1) {
    fr.g({ at: [cx, cy], a }, () => {
      fr.poly([
        [0, -r], [r * 0.85, -r * 0.65], [r * 0.72, r * 0.35],
        [0, r], [-r * 0.72, r * 0.35], [-r * 0.85, -r * 0.65],
      ], { fill: mix(col, '#0A101D', 0.78), color: col, w: 2.8, close: true, glow: 14, glowColor: col });
    });
  }

  function drawCheck(fr, cx, cy, r, col = PAL.emerald, a = 1) {
    fr.g({ at: [cx, cy], a }, () => {
      fr.circle(0, 0, r, { fill: mix(col, '#0A101D', 0.82), color: col, w: 2.4 });
      fr.poly([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.32]], { color: col, w: 4 });
    });
  }

  function drawCross(fr, cx, cy, r, col = PAL.rose, a = 1) {
    fr.g({ at: [cx, cy], a }, () => {
      fr.circle(0, 0, r, { fill: mix(col, '#0A101D', 0.82), color: col, w: 2.4 });
      fr.line(-r * 0.38, -r * 0.38, r * 0.38, r * 0.38, { color: col, w: 4 });
      fr.line(r * 0.38, -r * 0.38, -r * 0.38, r * 0.38, { color: col, w: 4 });
    });
  }

  /* ---------- Act I: Golden 8s Plain Hook & Title Card (B01 - B03) ---------- */
  function drawActOneHook(fr, t) {
    const w1 = span('B01', 'B02', 0.4, 0.3);
    if (t <= w1.b + 0.3) {
      const a = fade(t, 0, w1.b + 0.2, 0.35, 0.45);
      const b02At = bt('B02').a;
      const splitK = E.out3(seg(t, b02At, b02At + 1.6));

      fr.g({ a }, () => {
        /* Top simple prompt */
        const topLabel = t < b02At ? L.hookPrompt : L.hookAnswer;
        fr.text(topLabel, W / 2, 185, {
          font: fHead, size: 32, color: t < b02At ? PAL.gold : PAL.ice,
          glow: 10, glowColor: t < b02At ? PAL.gold : PAL.ice, glowA: 0.25,
        });

        /* Frozen Luxury Tag on Top-Right (Single clear obstacle!) */
        const luxAlpha = lerp(1, 0.28, splitK);
        fr.g({ a: luxAlpha }, () => {
          fr.rect(1120, 270, 440, 160, { r: 20, fill: '#0F1A2E', color: PAL.ice, w: 2.5, glow: 12, glowColor: PAL.ice });
          fr.text(L.hookLuxTag, 1340, 325, { font: fHead, size: 30, color: PAL.ink });
          fr.text(L.hookLuxPrice, 1340, 382, { font: fMono, size: 26, color: PAL.ice });
          /* Frost barrier bar */
          fr.rect(1095, 255, 16, 190, { r: 8, fill: PAL.ice, glow: 16, glowColor: PAL.ice });
        });

        /* Single Focus Golden Coin Stream: flows left->right, hits frost gate, bends downward (does NOT vanish!) */
        const pStart = [240, 350];
        const pGate  = [1055, 350];
        const pBend  = [960, 490];
        drawBezier(fr, pStart, [640, 350], [920, 350], pGate, { color: PAL.gold, w: 6, a: 0.45 * lerp(1, 0.3, splitK) });
        drawBezier(fr, [860, 350], [970, 350], [960, 420], pBend, { color: PAL.gold, w: 7, glow: 10, glowColor: PAL.gold });

        /* Deterministic flowing coins along the main stream + bend */
        for (let i = 0; i < 10; i++) {
          const u = ((t * 0.48 + i * 0.1) % 1);
          let pt;
          if (u < 0.65) {
            const k = u / 0.65;
            pt = [lerp(pStart[0], 890, k), 350 + Math.sin(k * Math.PI * 2 + i) * 4];
          } else {
            const k = (u - 0.65) / 0.35;
            pt = bezierPt([890, 350], [975, 350], [960, 420], pBend, k);
          }
          drawCoin(fr, pt[0], pt[1], 14, PAL.gold, 0.92);
        }

        /* B02: Split into 3 glowing mystery corners at the bottom */
        const targets = [460, 960, 1460];
        targets.forEach((tx, idx) => {
          const cp1 = [960, 560];
          const cp2 = [tx, 540];
          const end = [tx, 640];
          const chK = E.out3(seg(splitK, idx * 0.12, 0.6 + idx * 0.12));
          if (chK > 0.02) {
            drawBezier(fr, pBend, cp1, cp2, end, {
              color: PAL.gold, w: 5, k: chK, glow: 10, glowColor: PAL.gold,
            });
            for (let j = 0; j < 3; j++) {
              const cu = ((t * 0.6 + j * 0.33 + idx * 0.15) % 1) * chK;
              const cpt = bezierPt(pBend, cp1, cp2, end, cu);
              drawCoin(fr, cpt[0], cpt[1], 12, PAL.gold, chK);
            }
          }
          const boxA = clamp(splitK * 1.4);
          if (boxA > 0.02) {
            const col = [PAL.emerald, PAL.gold, PAL.ice][idx];
            fr.rect(tx - 175, 645, 350, 145, {
              r: 20, fill: PAL.card, color: col, w: 2.4, a: boxA, glow: chK > 0.4 ? 12 : 0, glowColor: col,
            });
            fr.text(`? ${idx + 1}`, tx, 698, { font: fNum, size: 52, color: col, a: boxA });
            fr.text(L.hookCornerSub[idx], tx, 754, { font: fHead, size: 24, color: PAL.ink, a: boxA * chK });
          }
        });
      });
    }

    /* B03: Title Card */
    const w3 = span('B03', 'B03', 0.23, 0.25);
    if (t >= w3.a && t <= w3.b) {
      const lt = Math.max(0, t - w3.a);
      if (lt < 0.45) fr.flash(0.22 * (1 - lt / 0.45), PAL.ice);
      K.titleNight(fr, lt, {
        badge: L.titleBadge,
        zh: L.titleMain,
        size: L.titleSize,
        track: L.titleTrack,
        sub: L.titleSub,
        en: L.titleCite,
        cy: 430,
        lineY: 564,
        a: fade(t, w3.a, w3.b, 0.3, 0.4),
      });
    }
  }

  /* ---------- Act II: Cognitive Shift, Density Math & Metaphor 1 (B04 - B07) ---------- */
  function drawActTwoLogic(fr, t) {
    /* B04: Myth vs Reality */
    const w4 = span('B04', 'B04');
    if (t >= w4.a && t <= w4.b) {
      const ka = fade(t, w4.a, w4.b, 0.4, 0.4);
      const rev = E.out3(seg(t, w4.sa + 0.4, w4.sa + 1.8));
      fr.g({ a: ka }, () => {
        fr.text(L.mythHeader, W / 2, 172, { font: fHead, size: 32, color: PAL.gold });

        /* Left Card: Myth */
        fr.rect(200, 245, 710, 520, { r: 22, fill: PAL.card, color: PAL.rose, w: 2.2, a: 0.9 });
        fr.text(L.mythTitle, 555, 305, { font: fMono, size: 22, track: 2, color: PAL.rose });
        drawCross(fr, 555, 435, 62, PAL.rose, rev);
        fr.text(L.mythBody, 555, 560, { font: fHead, size: 34, color: PAL.ink });
        fr.text(L.mythSub, 555, 632, { font: fBody, size: 24, color: PAL.mute });

        /* Right Card: Reality */
        fr.rect(1010, 245, 710, 520, { r: 22, fill: PAL.cardHi, color: PAL.emerald, w: 2.6, glow: 14, glowColor: PAL.emerald });
        fr.text(L.realTitle, 1365, 305, { font: fMono, size: 22, track: 2, color: PAL.emerald });
        drawCheck(fr, 1365, 435, 62, PAL.emerald, rev);
        fr.text(L.realBody, 1365, 560, { font: fHead, size: 34, color: PAL.gold });
        fr.text(L.realSub, 1365, 632, { font: fBody, size: 24, color: PAL.sub });
      });
    }

    /* B05: Expansion vs Contraction Switch + Gold Bricks */
    const w5 = span('B05', 'B05');
    if (t >= w5.a && t <= w5.b) {
      const ka = fade(t, w5.a, w5.b, 0.4, 0.4);
      const sw = E.io3(seg(t, w5.sa + 0.5, w5.sa + 2.2));
      fr.g({ a: ka }, () => {
        fr.text(L.swHeader, W / 2, 168, { font: fHead, size: 32, color: PAL.ink });

        /* Mode Toggle Track */
        fr.rect(520, 212, 880, 62, { r: 31, fill: '#0A1222', color: PAL.border, w: 2 });
        fr.rect(lerp(528, 964, sw), 219, 430, 48, {
          r: 24, fill: mix(PAL.rose, PAL.gold, sw), fa: 0.25, color: mix(PAL.rose, PAL.gold, sw), w: 2,
        });
        fr.text(L.swLeft, 742, 243, { font: fMono, size: 20, color: sw < 0.5 ? PAL.rose : PAL.dim });
        fr.text(L.swRight, 1178, 243, { font: fMono, size: 20, color: sw >= 0.5 ? PAL.gold : PAL.dim });

        /* Left: Popping Vanity Bubbles */
        fr.rect(180, 310, 720, 470, { r: 20, fill: PAL.card, color: PAL.rose, w: 1.6, a: 0.65 });
        L.swBubbles.forEach((bTxt, i) => {
          const bx = 360 + (i % 2) * 360;
          const by = 430 + Math.floor(i / 2) * 190 - sw * 35;
          const pop = clamp(1 - seg(sw, i * 0.18, i * 0.18 + 0.35));
          if (pop > 0.05) {
            fr.circle(bx, by, 72 * (1 + (1 - pop) * 0.2), {
              fill: '#1E1020', fa: 0.4 * pop, color: PAL.rose, w: 2, a: pop,
            });
            fr.text(bTxt, bx, by, { font: fBody, size: 24, color: PAL.rose, a: pop });
          } else {
            fr.text('×', bx, by, { font: fMono, size: 34, color: PAL.dim, a: 0.45 });
          }
        });

        /* Right: Solid Gold Certainty Bricks */
        fr.rect(1020, 310, 720, 470, { r: 20, fill: PAL.cardHi, color: PAL.gold, w: 2.5, glow: 14 * sw, glowColor: PAL.gold });
        fr.text(L.swPunch, 1380, 365, { font: fHead, size: 28, color: PAL.gold });
        L.swBricks.forEach((br, i) => {
          const k = E.outBack(seg(sw, 0.15 + i * 0.18, 0.55 + i * 0.18));
          const by = lerp(740, 675 - i * 108, clamp(k));
          fr.g({ a: clamp(k) }, () => {
            fr.rect(1110, by - 38, 540, 82, {
              r: 14, fill: '#1C160C', color: PAL.gold, w: 2.4, glow: 10, glowColor: PAL.gold,
            });
            fr.text(br, 1380, by + 3, { font: fHead, size: 30, color: PAL.ink });
          });
        });
      });
    }

    /* B06: Live Formula — Certainty Value Density (MODEL) */
    const w6 = span('B06', 'B06');
    if (t >= w6.a && t <= w6.b) {
      const ka = fade(t, w6.a, w6.b, 0.4, 0.4);
      const calcK = E.out3(seg(t, w6.sa + 0.5, w6.sa + 2.4));
      fr.g({ a: ka }, () => {
        fr.text(L.densHeader, W / 2, 166, { font: fHead, size: 32, color: PAL.ink });
        fr.rect(240, 212, 1440, 62, { r: 14, fill: '#0A1222', color: PAL.ice, w: 2 });
        fr.text(L.densFormula, W / 2, 243, { font: fMono, size: 23, color: PAL.ice });

        /* Tilted Balance Beam */
        const tilt = lerp(0, 0.16, calcK);
        fr.g({ at: [W / 2, 575], rot: tilt }, () => {
          fr.line(-440, 0, 440, 0, { color: PAL.gold, w: 5 });
        });
        fr.poly([[W / 2, 575], [W / 2 - 28, 635], [W / 2 + 28, 635]], { fill: PAL.border, color: PAL.gold, w: 2, close: true });

        /* Left: Luxury Watch */
        fr.g({ at: [480, 520 - tilt * 180] }, () => {
          fr.rect(-290, -195, 580, 400, { r: 22, fill: PAL.card, color: PAL.rose, w: 2 });
          drawWatch(fr, -185, -75, 0.9, 0.95);
          fr.text(L.densWatchName, 60, -90, { font: fHead, size: 26, color: PAL.sub });
          fr.text(L.densWatchCalc, 60, -40, { font: fMono, size: 24, color: PAL.mute });
          fr.text(L.densWatchVal, 0, 58, { font: fNum, size: 84, color: PAL.rose, a: clamp(calcK * 1.4) });
          fr.rect(-230, 128, 460, 50, { r: 12, fill: '#1F0F19', color: PAL.rose, w: 1.5 });
          fr.text(L.densWatchTag, 0, 153, { font: fBody, size: 22, color: PAL.rose });
        });

        /* Right: Affordable Lipstick */
        fr.g({ at: [1440, 520 + tilt * 180] }, () => {
          fr.rect(-290, -195, 580, 400, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.8, glow: 16 * calcK, glowColor: PAL.gold });
          drawLipstick(fr, -195, -70, 1.05, 1, PAL.rose);
          fr.text(L.densLipName, 55, -90, { font: fHead, size: 26, color: PAL.gold });
          fr.text(L.densLipCalc, 55, -40, { font: fMono, size: 24, color: PAL.sub });
          fr.text(L.densLipVal, 0, 58, { font: fNum, size: 90, color: PAL.gold, a: clamp(calcK * 1.4), glow: 12, glowColor: PAL.gold });
          fr.rect(-230, 128, 460, 50, { r: 12, fill: '#1E180B', color: PAL.gold, w: 1.8 });
          fr.text(L.densLipTag, 0, 153, { font: fHead, size: 23, color: PAL.gold });
        });
      });
    }

    /* B07: Metaphor 1 — Rerouting Water Channels */
    const w7 = span('B07', 'B07');
    if (t >= w7.a && t <= w7.b) {
      const ka = fade(t, w7.a, w7.b, 0.4, 0.45);
      const flowK = E.out3(seg(t, w7.sa + 0.3, w7.sa + 2.6));
      fr.g({ a: ka }, () => {
        fr.text(L.chanHeader, W / 2, 162, { font: fHead, size: 32, color: PAL.gold });

        /* Top Vanity Fountain (Shut Off) */
        fr.rect(650, 210, 620, 108, { r: 18, fill: '#0C1426', color: PAL.ice, w: 2, a: 0.65 });
        fr.text(L.chanFountain, W / 2, 248, { font: fHead, size: 26, color: PAL.mute });
        drawPadlock(fr, W / 2, 294, 0.72, 1, PAL.rose);

        /* Central Sluice Gate */
        fr.rect(860, 365, 200, 64, { r: 14, fill: '#1A160B', color: PAL.gold, w: 2.4 });
        fr.text('SLUICE GATE', W / 2, 397, { font: fMono, size: 20, color: PAL.gold });

        /* Three Curved Aqueduct Channels */
        const pools = [
          { x: 400, col: PAL.emerald, lvl: 0.88 },
          { x: 960, col: PAL.gold,    lvl: 0.92 },
          { x: 1520, col: PAL.ice,    lvl: 0.84 },
        ];
        pools.forEach((p, idx) => {
          const p0 = [W / 2, 429];
          const c1 = [W / 2, 515];
          const c2 = [p.x, 495];
          const p3 = [p.x, 585];
          drawBezier(fr, p0, c1, c2, p3, { color: p.col, w: 12, a: 0.25 });
          drawBezier(fr, p0, c1, c2, p3, { color: p.col, w: 5, k: flowK, glow: 10, glowColor: p.col });

          /* Flowing water droplets */
          for (let j = 0; j < 6; j++) {
            const u = ((t * 0.55 + j * 0.16 + idx * 0.11) % 1) * flowK;
            const pt = bezierPt(p0, c1, c2, p3, u);
            fr.circle(pt[0], pt[1], 7, { fill: PAL.gold, glow: 8, glowColor: p.col });
          }

          /* Reservoir Pool */
          const px = p.x - 230, py = 590, pw = 460, ph = 205;
          fr.rect(px, py, pw, ph, { r: 20, fill: PAL.card, color: p.col, w: 2.4 });
          const fillH = (ph - 20) * p.lvl * flowK;
          if (fillH > 4) {
            fr.rect(px + 8, py + ph - 8 - fillH, pw - 16, fillH, { r: 14, fill: p.col, fa: 0.18 });
          }
          fr.text(L.chanNames[idx], p.x, py + 74, { font: fHead, size: 30, color: p.col });
          fr.text(L.chanSubs[idx], p.x, py + 132, { font: fBody, size: 23, color: PAL.ink });
        });
      });
    }
  }

  /* ---------- Act III: Century of Historical Proof (B08 - B11) ---------- */
  function drawActThreeHistory(fr, t) {
    /* B08 & B09: 1930s U.S. Great Depression (Cinemas + Monopoly) */
    const w8 = span('B08', 'B09');
    if (t >= w8.a && t <= w8.b) {
      const ka = fade(t, w8.a, w8.b, 0.4, 0.4);
      const b09At = bt('B09').a;
      const monoK = E.out3(seg(t, b09At, b09At + 1.5));
      const cntK = E.out3(seg(t, w8.sa + 0.3, w8.sa + 2.2));
      fr.g({ a: ka }, () => {
        fr.text(L.depHeader, W / 2, 168, { font: fHead, size: 32, color: PAL.gold });

        /* Left: 1930s Vintage Cinema Marquee */
        fr.rect(180, 235, 730, 560, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.5 });
        fr.rect(235, 275, 620, 95, { r: 14, fill: '#22180A', color: PAL.gold, w: 2.2 });
        /* Chasing marquee bulbs */
        for (let i = 0; i < 18; i++) {
          const bx = 252 + i * 34;
          const lit = ((Math.floor(t * 6) + i) % 3) === 0;
          fr.circle(bx, 282, 4.5, { fill: lit ? PAL.gold : '#475569' });
          fr.circle(bx, 363, 4.5, { fill: lit ? PAL.gold : '#475569' });
        }
        fr.text(L.depCineTitle, 545, 323, { font: fHead, size: 28, color: PAL.gold });

        /* Cinema Queue Silhouettes */
        for (let i = 0; i < 8; i++) {
          const qx = 290 + i * 62;
          const qy = 450 + Math.sin(t * 2 + i) * 3;
          fr.circle(qx, qy - 16, 12, { fill: PAL.ice, a: 0.78 });
          fr.rect(qx - 13, qy, 26, 34, { r: 8, fill: PAL.ice, a: 0.58 });
        }
        fr.text(L.depCineBig, 545, 575, { font: fNum, size: 94, color: PAL.gold, a: clamp(cntK * 1.4), glow: 14, glowColor: PAL.gold });
        fr.text(L.depCineUnit, 545, 650, { font: fMono, size: 21, color: PAL.sub });
        fr.text(L.depCineNote, 545, 718, { font: fBody, size: 24, color: PAL.ice });

        /* Right: 1935 Monopoly Board */
        const rAlpha = clamp(0.32 + 0.68 * monoK);
        fr.g({ a: rAlpha }, () => {
          fr.rect(1010, 235, 730, 560, { r: 22, fill: PAL.card, color: PAL.emerald, w: 2.5 });
          fr.text(L.depMonoTitle, 1375, 295, { font: fHead, size: 28, color: PAL.emerald });

          /* Stylized Monopoly Square Board */
          fr.g({ at: [1375, 430], rot: 0.04 * Math.sin(t * 1.5) }, () => {
            fr.rect(-130, -85, 260, 170, { r: 10, fill: '#0F221C', color: PAL.emerald, w: 2.5 });
            fr.rect(-92, -52, 184, 104, { r: 6, fill: '#081312', color: PAL.gold, w: 1.5 });
            fr.text('MONOPOLY', 0, 0, { font: fMono, size: 24, color: PAL.gold });
            /* Tiny emerald houses along edge */
            for (let h = 0; h < 4; h++) {
              const hx = -80 + h * 52;
              fr.rect(hx - 10, -76, 20, 14, { r: 2, fill: PAL.emerald });
            }
          });
          fr.text(L.depMonoBig, 1375, 575, { font: fNum, size: 94, color: PAL.emerald, glow: 12, glowColor: PAL.emerald });
          fr.text(L.depMonoUnit, 1375, 650, { font: fMono, size: 21, color: PAL.sub });
          fr.text(L.depMonoNote, 1375, 718, { font: fBody, size: 24, color: PAL.gold });
        });
      });
    }

    /* B10: Japan's Lost 30 Years */
    const w10 = span('B10', 'B10');
    if (t >= w10.a && t <= w10.b) {
      const ka = fade(t, w10.a, w10.b, 0.4, 0.4);
      const ck = E.out3(seg(t, w10.sa + 0.3, w10.sa + 2.2));
      fr.g({ a: ka }, () => {
        fr.text(L.jpHeader, W / 2, 168, { font: fHead, size: 32, color: PAL.ink });

        /* Left: Luxury Depato Decline */
        fr.rect(180, 238, 730, 550, { r: 22, fill: PAL.card, color: PAL.rose, w: 2.2 });
        fr.text(L.jpLeftTitle, 545, 298, { font: fHead, size: 30, color: PAL.rose });
        fr.text(L.jpLeftTag, 545, 348, { font: fMono, size: 22, color: PAL.sub });
        const depPts = [[260, 420], [380, 455], [500, 510], [620, 580], [740, 625], [840, 665]];
        fr.poly(depPts, { color: PAL.rose, w: 6, k: ck, glow: 10, glowColor: PAL.rose });
        fr.text('¥10T', 265, 392, { font: fNum, size: 36, color: PAL.gold });
        fr.text(L.jpLeftNote, 545, 732, { font: fBody, size: 24, color: PAL.mute });

        /* Right: Uniqlo & Daiso Surge */
        fr.rect(1010, 238, 730, 550, { r: 22, fill: PAL.cardHi, color: PAL.emerald, w: 2.6, glow: 12, glowColor: PAL.emerald });
        fr.text(L.jpRightTitle, 1375, 298, { font: fHead, size: 30, color: PAL.emerald });
        fr.text(L.jpRightTag, 1375, 348, { font: fMono, size: 22, color: PAL.gold });
        const valPts = [[1090, 660], [1210, 610], [1330, 535], [1450, 470], [1570, 415], [1660, 385]];
        fr.poly(valPts, { color: PAL.emerald, w: 6, k: ck, glow: 12, glowColor: PAL.emerald });
        fr.circle(1610, 460, 42, { fill: '#1C160B', color: PAL.gold, w: 2.5 });
        fr.text('¥100', 1610, 462, { font: fNum, size: 30, color: PAL.gold });
        fr.text(L.jpRightNote, 1375, 732, { font: fBody, size: 24, color: PAL.ink });
      });
    }

    /* B11: 2001 Lipstick Index (+11%) & Hill et al. (2012) JPSP */
    const w11 = span('B11', 'B11');
    if (t >= w11.a && t <= w11.b) {
      const ka = fade(t, w11.a, w11.b, 0.4, 0.4);
      const bk = E.out3(seg(t, w11.sa + 0.3, w11.sa + 2.0));
      fr.g({ a: ka }, () => {
        fr.text(L.lipHeader, W / 2, 168, { font: fHead, size: 32, color: PAL.gold });

        /* Left: Lauder 2001 +11% */
        fr.rect(180, 238, 680, 550, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.5 });
        fr.text(L.lipLeftTitle, 520, 298, { font: fHead, size: 30, color: PAL.gold });
        drawLipstick(fr, 345, 505, 1.85, 1, PAL.rose);
        fr.text('+11%', 590, 470, { font: fNum, size: 112, color: PAL.gold, a: bk, glow: 16, glowColor: PAL.gold });
        fr.text(L.lipLeftSub, 590, 556, { font: fHead, size: 24, color: PAL.ink });
        fr.text(L.lipLeftNote, 520, 725, { font: fBody, size: 22, color: PAL.sub });

        /* Right: Hill et al. (2012) JPSP */
        fr.rect(920, 238, 820, 550, { r: 22, fill: PAL.card, color: PAL.ice, w: 2.4 });
        fr.text(L.lipRightTitle, 1330, 298, { font: fHead, size: 30, color: PAL.ice });

        /* Two Horizontal / Vertical Directional Comparison Bars */
        fr.rect(1010, 380, 640, 120, { r: 16, fill: '#18101C', color: PAL.rose, w: 2 });
        fr.text(L.lipRightBarA, 1050, 440, { font: fHead, size: 26, color: PAL.sub, align: 'l' });
        fr.text(L.lipRightBarAVal, 1615, 440, { font: fHead, size: 30, color: PAL.rose, align: 'r', a: bk });

        fr.rect(1010, 535, 640, 120, { r: 16, fill: '#1B160C', color: PAL.gold, w: 2.5, glow: 12 * bk, glowColor: PAL.gold });
        fr.text(L.lipRightBarB, 1050, 595, { font: fHead, size: 26, color: PAL.gold, align: 'l' });
        fr.text(L.lipRightBarBVal, 1615, 595, { font: fHead, size: 30, color: PAL.gold, align: 'r', a: bk });

        fr.text(L.lipRightNote, 1330, 725, { font: fBody, size: 22, color: PAL.ice });
      });
    }
  }

  /* ---------- Act IV: Blizzard Lighthouses & 3 Counter-Cyclical Tracks (B12 - B17) ---------- */
  function drawActFourTracks(fr, t) {
    /* B12: Metaphor 3 — Three Warm Lighthouses in a Blizzard */
    const w12 = span('B12', 'B12');
    if (t >= w12.a && t <= w12.b) {
      const ka = fade(t, w12.a, w12.b, 0.4, 0.4);
      const litK = E.out3(seg(t, w12.sa + 0.5, w12.sa + 2.2));
      fr.g({ a: ka }, () => {
        /* Deterministic blizzard snow streaks */
        for (let i = 0; i < 42; i++) {
          const sx = ((hash(i * 3.1) * 2200 - t * (320 + hash(i) * 180)) % 2100 + 2100) % 2100 - 90;
          const sy = ((hash(i * 7.3) * 1100 + t * (210 + hash(i + 5) * 120)) % 1000) + 60;
          fr.line(sx, sy, sx - 28, sy + 18, { color: PAL.ice, w: 1.8, a: 0.28 });
        }
        fr.text(L.lhHeader, W / 2, 164, { font: fHead, size: 32, color: PAL.gold });

        /* Left: Hollow Neon Tower flickering out */
        const flicker = t < w12.sa + 1.4 ? (Math.sin(t * 28) > 0 ? 0.85 : 0.15) : 0.12;
        fr.poly([[320, 740], [342, 320], [378, 320], [400, 740]], {
          fill: '#0A0D18', color: PAL.rose, w: 2.2, a: flicker, close: true,
        });
        fr.text(L.lhBad, 360, 275, { font: fHead, size: 26, color: PAL.rose, a: Math.max(0.35, flicker) });
        fr.text(L.lhBadSub, 360, 782, { font: fBody, size: 22, color: PAL.dim });

        /* Right: 3 Warm Sturdy Lighthouses */
        const houses = [
          { x: 760,  col: PAL.emerald },
          { x: 1180, col: PAL.gold },
          { x: 1600, col: PAL.ice },
        ];
        houses.forEach((lh, idx) => {
          const lk = clamp((litK - idx * 0.14) / 0.65);
          /* Sweeping lighthouse beam */
          if (lk > 0.1) {
            const ang = Math.sin(t * 1.4 + idx * 1.1) * 0.32;
            fr.g({ at: [lh.x, 385], rot: ang, a: 0.28 * lk, add: true }, () => {
              fr.poly([[0, 0], [320, -110], [320, 110]], { fill: lh.col, close: true });
              fr.poly([[0, 0], [-320, -110], [-320, 110]], { fill: lh.col, close: true });
            });
          }
          fr.poly([[lh.x - 62, 740], [lh.x - 36, 420], [lh.x + 36, 420], [lh.x + 62, 740]], {
            fill: PAL.cardHi, color: lh.col, w: 2.8, close: true,
          });
          fr.circle(lh.x, 385, 34, { fill: mix(lh.col, '#FFFFFF', 0.25), color: lh.col, w: 3, glow: 24 * lk, glowColor: lh.col, a: 0.3 + 0.7 * lk });
          fr.rect(lh.x - 130, 752, 260, 52, { r: 12, fill: PAL.card, color: lh.col, w: 2 });
          fr.text(L.lhGood[idx], lh.x, 778, { font: fHead, size: 25, color: lh.col });
        });
      });
    }

    /* B13: Track 1 — B2C Value Essentials */
    const w13 = span('B13', 'B13');
    if (t >= w13.a && t <= w13.b) {
      const ka = fade(t, w13.a, w13.b, 0.4, 0.4);
      fr.g({ a: ka }, () => {
        fr.text(L.t1cHeader, W / 2, 168, { font: fHead, size: 32, color: PAL.emerald });
        L.t1cCards.forEach((c, idx) => {
          const cx = 420 + idx * 540;
          const k = E.outBack(seg(t, w13.sa + idx * 0.25, w13.sa + 0.95 + idx * 0.25));
          const col = [PAL.emerald, PAL.gold, PAL.ice][idx];
          fr.g({ at: [cx, 520], s: clamp(k, 0.7, 1.02), a: clamp(k) }, () => {
            fr.rect(-235, -260, 470, 520, { r: 22, fill: PAL.cardHi, color: col, w: 2.5 });
            fr.circle(0, -135, 58, { fill: '#0A1220', color: col, w: 2.5 });
            if (idx === 0) {
              fr.poly([[-24, -155], [16, -155], [28, -135], [16, -115], [-24, -115]], { color: col, w: 3, close: true });
            } else if (idx === 1) {
              fr.arc(0, -135, 28, 0.3, Math.PI * 1.15, { color: col, w: 4 });
              fr.arc(0, -135, 28, Math.PI + 0.3, Math.PI * 2.15, { color: col, w: 4 });
            } else {
              fr.line(-22, -115, 22, -158, { color: col, w: 6 });
              fr.circle(20, -156, 12, { fill: PAL.cardHi, color: col, w: 3 });
            }
            fr.text(c.title, 0, -25, { font: fHead, size: 28, color: PAL.ink });
            fr.text(c.metric, 0, 68, { font: fNum, size: 68, color: col, glow: 10, glowColor: col });
            fr.text(c.sub, 0, 165, { font: fBody, size: 22, color: PAL.sub });
          });
        });
      });
    }

    /* B14: Track 1 — B2B Cost-Cutting SaaS */
    const w14 = span('B14', 'B14');
    if (t >= w14.a && t <= w14.b) {
      const ka = fade(t, w14.a, w14.b, 0.4, 0.4);
      const ck = E.out3(seg(t, w14.sa + 0.4, w14.sa + 2.2));
      fr.g({ a: ka }, () => {
        fr.text(L.t1bHeader, W / 2, 168, { font: fHead, size: 32, color: PAL.ice });

        /* Left Modules */
        L.t1bMods.forEach((m, i) => {
          const my = 330 + i * 210;
          fr.rect(200, my, 520, 150, { r: 20, fill: PAL.cardHi, color: PAL.ice, w: 2.4 });
          fr.text(m, 460, my + 75, { font: fHead, size: 30, color: PAL.ink });
          fr.line(720, my + 75, 860, 510, { color: PAL.ice, w: 3.5, dash: [8, 8], dashOff: -t * 36 });
        });

        /* Right Cost Compression Meter */
        fr.rect(860, 260, 860, 490, { r: 22, fill: PAL.card, color: PAL.emerald, w: 2.5 });
        fr.text(L.t1bMeterTitle, 1290, 325, { font: fMono, size: 22, color: PAL.gold });

        /* Before 100% */
        fr.text(L.t1bBefore, 920, 415, { font: fHead, size: 24, color: PAL.rose, align: 'l' });
        fr.rect(920, 445, 740, 46, { r: 10, fill: PAL.rose, fa: 0.48, color: PAL.rose, w: 2 });

        /* After 58% */
        const barW = lerp(740, 740 * 0.58, ck);
        fr.text(L.t1bAfter, 920, 550, { font: fHead, size: 26, color: PAL.emerald, align: 'l' });
        fr.rect(920, 580, 740, 48, { r: 10, fill: '#0A1220', color: PAL.border, w: 1.5 });
        fr.rect(920, 580, barW, 48, { r: 10, fill: PAL.emerald, glow: 12, glowColor: PAL.emerald });
        fr.text(L.t1bFoot, 1290, 695, { font: fHead, size: 24, color: PAL.gold });
      });
    }

    /* B15 & B16: Metaphor 2 — Pocket Pressure Valve on Pressure Cooker + Punchline 2 */
    const w15 = span('B15', 'B16');
    if (t >= w15.a && t <= w15.b) {
      const ka = fade(t, w15.a, w15.b, 0.4, 0.4);
      const b16At = bt('B16').a;
      const inB16 = t >= b16At;
      const ventK = E.out3(seg(t, w15.sa + 0.6, w15.sa + 2.8));
      const bgAlpha = inB16 ? 0.25 : 1.0;

      fr.g({ a: ka }, () => {
        fr.g({ a: bgAlpha }, () => {
          fr.text(L.cookHeader, W / 2, 162, { font: fHead, size: 32, color: PAL.gold });

          /* Pressure Cooker Body */
          const cx = 640, cy = 560;
          const shake = (1 - ventK) * Math.sin(t * 42) * 3;
          fr.g({ at: [cx + shake, cy] }, () => {
            fr.rect(-200, -120, 400, 270, { r: 28, fill: '#12192B', color: mix(PAL.rose, PAL.emerald, ventK), w: 3.5 });
            fr.rect(-215, -145, 430, 38, { r: 12, fill: '#1E293B', color: PAL.mute, w: 2 });
            fr.text(L.cookTitle, 0, 88, { font: fHead, size: 26, color: PAL.ink });

            /* Pressure Dial Gauge */
            fr.circle(0, -18, 62, { fill: '#060A14', color: PAL.border, w: 2.5 });
            fr.arc(0, -18, 48, Math.PI, Math.PI * 1.4, { color: PAL.emerald, w: 8 });
            fr.arc(0, -18, 48, Math.PI * 1.4, Math.PI * 2, { color: PAL.rose, w: 8 });
            const needleAng = lerp(0.55, -0.85, ventK);
            fr.g({ at: [0, -18], rot: needleAng }, () => {
              fr.line(0, 8, 0, -40, { color: PAL.gold, w: 4 });
            });
            fr.circle(0, -18, 7, { fill: PAL.gold });

            /* Top Giant Luxury Safety Valve (PADLOCKED) */
            fr.rect(-46, -210, 92, 65, { r: 10, fill: '#28111D', color: PAL.rose, w: 2.4 });
            drawPadlock(fr, 0, -185, 0.85, 1, PAL.rose);
            fr.text(L.cookLock, 0, -242, { font: fHead, size: 23, color: PAL.rose });

            /* Coin-sized Mini Relief Valve on Right Shoulder */
            fr.g({ at: [195, -145] }, () => {
              fr.circle(0, 0, 32, { fill: '#1E180B', color: PAL.gold, w: 3, glow: 14 * ventK, glowColor: PAL.gold });
              fr.g({ rot: ventK * 2.4 }, () => {
                fr.line(-18, 0, 18, 0, { color: PAL.gold, w: 5 });
                fr.line(0, -18, 0, 18, { color: PAL.gold, w: 5 });
              });
              fr.text(L.cookMini, 22, 52, { font: fHead, size: 22, color: PAL.gold, align: 'l' });

              /* Venting White/Ice Steam Plume */
              if (ventK > 0.15) {
                for (let s = 0; s < 10; s++) {
                  const su = ((t * 1.2 + s * 0.1) % 1);
                  const sx = su * 48 + Math.sin(s * 3 + t * 5) * 14;
                  const sy = -36 - su * 155;
                  fr.circle(sx, sy, 10 + su * 22, { fill: PAL.ice, a: (1 - su) * 0.35 * ventK });
                }
              }
            });
          });

          /* Right Panel: 4 Pocket Emotional Relief Categories */
          L.cookItems.forEach((item, idx) => {
            const iy = 265 + idx * 130;
            const ik = E.out3(seg(t, w15.sa + 0.3 + idx * 0.25, w15.sa + 0.9 + idx * 0.25));
            fr.rect(1120, iy, 620, 102, { r: 18, fill: PAL.cardHi, color: PAL.gold, w: 2, a: ik });
            fr.circle(1176, iy + 51, 20, { fill: '#221B0D', color: PAL.gold, w: 2, a: ik });
            fr.text(String(idx + 1), 1176, iy + 52, { font: fNum, size: 24, color: PAL.gold, a: ik });
            fr.text(item, 1222, iy + 52, { font: fHead, size: 27, color: PAL.ink, align: 'l', a: ik });
          });
        });

        /* B16: Key Punchline 2 Rule Card */
        if (inB16) {
          const pk = E.out3(seg(t, b16At, b16At + 0.8));
          K.ruleCard(fr, W / 2, 480, 1480, 270, L.punch2Title, L.punch2Body, {
            tag: L.punch2Tag,
            bg: '#091020',
            border: PAL.gold,
            titleColor: PAL.gold,
            titleSize: LANG === 'en' ? 38 : 42,
            a: pk,
          });
        }
      });
    }

    /* B17: Track 3 — Antifragile Upskilling & Opportunity Cost Seesaw */
    const w17 = span('B17', 'B17');
    if (t >= w17.a && t <= w17.b) {
      const ka = fade(t, w17.a, w17.b, 0.4, 0.4);
      const sk = E.out3(seg(t, w17.sa + 0.4, w17.sa + 2.2));
      fr.g({ a: ka }, () => {
        fr.text(L.t3Header, W / 2, 164, { font: fHead, size: 32, color: PAL.ice });
        fr.text(L.t3Cite, W / 2, 214, { font: fMono, size: 20, color: PAL.mute });

        /* Seesaw Left vs Right */
        const ang = lerp(0, -0.22, sk);
        fr.g({ at: [620, 540], rot: ang }, () => {
          fr.line(-340, 0, 340, 0, { color: PAL.ice, w: 6 });
          fr.rect(-360, -82, 280, 74, { r: 14, fill: PAL.card, color: PAL.rose, w: 2 });
          fr.text(L.t3Left, -220, -45, { font: fHead, size: 22, color: PAL.rose });
          fr.rect(80, -82, 280, 74, { r: 14, fill: PAL.cardHi, color: PAL.emerald, w: 2.4 });
          fr.text(L.t3Right, 220, -45, { font: fHead, size: 22, color: PAL.emerald });
        });
        fr.poly([[620, 540], [592, 608], [648, 608]], { fill: PAL.border, color: PAL.ice, w: 2, close: true });

        /* Right: Skill Shield Growth */
        fr.rect(1110, 275, 630, 500, { r: 22, fill: PAL.cardHi, color: PAL.ice, w: 2.5 });
        const sc = lerp(0.85, 1.18, sk);
        fr.g({ at: [1425, 425], s: sc }, () => {
          drawShield(fr, 0, 0, 92, PAL.ice, 1);
          fr.text(lerp(1.0, 2.4, sk).toFixed(1) + 'x', 0, 4, { font: fNum, size: 54, color: PAL.gold });
        });
        fr.text(L.t3Shield, 1425, 560, { font: fMono, size: 21, color: PAL.gold });
        L.t3Items.forEach((it, idx) => {
          fr.rect(1160, 600 + idx * 72, 530, 56, { r: 12, fill: '#0A1220', color: PAL.emerald, w: 1.8 });
          fr.text(it, 1425, 628 + idx * 72, { font: fHead, size: 23, color: PAL.ink });
        });
      });
    }
  }

  /* ---------- Act V: Punchline 3, Storm Boat Metaphor 4 & Dual Playbook (B18 - B22) ---------- */
  function drawActFiveAntifragile(fr, t) {
    /* B18: Key Punchline 3 — Boom vs Downturn */
    const w18 = span('B18', 'B18');
    if (t >= w18.a && t <= w18.b) {
      const ka = fade(t, w18.a, w18.b, 0.4, 0.4);
      const pk = E.out3(seg(t, w18.sa + 0.3, w18.sa + 1.8));
      fr.g({ a: ka }, () => {
        /* Top Dimmed Boom Card */
        fr.rect(310, 200, 1300, 165, { r: 22, fill: PAL.card, color: PAL.dim, w: 1.8, a: 0.72 });
        fr.text(L.punch3Top, W / 2, 282, { font: fHead, size: 36, color: PAL.mute });

        /* Downward Transition Arrow */
        fr.line(W / 2, 378, W / 2, 435, { color: PAL.gold, w: 4, a: pk });
        fr.poly([[W / 2 - 14, 422], [W / 2 + 14, 422], [W / 2, 444]], { fill: PAL.gold, a: pk, close: true });

        /* Bottom Radiant Downturn Card */
        fr.rect(220, 455, 1480, 320, { r: 24, fill: PAL.cardHi, color: PAL.gold, w: 3, glow: 16 * pk, glowColor: PAL.gold });
        fr.text(L.punch3Bot, W / 2, 525, { font: fHead, size: 34, color: PAL.ink });

        const cols = [PAL.emerald, PAL.gold, PAL.ice];
        L.punch3Pills.forEach((pill, idx) => {
          const px = 480 + idx * 480;
          const k = E.outBack(seg(pk, idx * 0.16, 0.55 + idx * 0.16));
          fr.g({ at: [px, 655], s: clamp(k, 0.7, 1.05), a: clamp(k) }, () => {
            fr.rect(-190, -56, 380, 112, { r: 18, fill: '#0A1220', color: cols[idx], w: 2.8, glow: 14, glowColor: cols[idx] });
            fr.text(pill, 0, 2, { font: fHead, size: 42, color: cols[idx] });
          });
        });
      });
    }

    /* B19: Metaphor 4 — Storm Boat Reforging + Taleb (2012) */
    const w19 = span('B19', 'B19');
    if (t >= w19.a && t <= w19.b) {
      const ka = fade(t, w19.a, w19.b, 0.4, 0.4);
      const forgeK = E.out3(seg(t, w19.sa + 0.5, w19.sa + 2.6));
      fr.g({ a: ka }, () => {
        fr.text(L.boatHeader, W / 2, 166, { font: fHead, size: 32, color: PAL.gold });

        /* Storm Waves */
        const wavePts = [];
        for (let i = 0; i <= 40; i++) {
          const wx = lerp(120, 1800, i / 40);
          const wy = 635 + Math.sin(i * 0.45 + t * 3.2) * 24 + Math.cos(i * 0.25 - t * 2.1) * 12;
          wavePts.push([wx, wy]);
        }
        fr.poly(wavePts, { color: PAL.ice, w: 4, a: 0.72 });

        /* Wooden Boat Hull */
        const rock = Math.sin(t * 2.5) * 0.045;
        fr.g({ at: [W / 2, 560], rot: rock }, () => {
          fr.poly([[-250, -35], [270, -35], [210, 75], [-200, 75]], {
            fill: '#1E1914', color: PAL.amber, w: 3.5, close: true,
          });
          fr.line(0, -35, 0, -210, { color: PAL.amber, w: 5 });
          fr.poly([[0, -200], [160, -85], [0, -60]], { fill: '#142038', color: PAL.ice, w: 2.2, close: true });

          /* Flashy Deck Ornaments being stripped off */
          const stripK = clamp(1 - forgeK * 1.4);
          if (stripK > 0.05) {
            fr.rect(-180, -78 - (1 - stripK) * 80, 120, 38, { r: 8, fill: '#2D1422', color: PAL.rose, w: 2, a: stripK });
            fr.text(L.boatStrip, -120, -108 - (1 - stripK) * 80, { font: fBody, size: 21, color: PAL.rose, a: stripK });
          }

          /* Forged Bow Skill Shield + Twin Efficiency Oars */
          if (forgeK > 0.15) {
            drawShield(fr, 255, 8, 56 * forgeK, PAL.gold, forgeK);
            fr.text(L.boatShield, 375, 0, { font: fHead, size: 25, color: PAL.gold, align: 'l', a: forgeK });

            const oarSweep = Math.sin(t * 4.5) * 0.22;
            [-110, -20, 70].forEach((ox) => {
              fr.g({ at: [ox, 45], rot: oarSweep }, () => {
                fr.line(0, 0, -28, 92, { color: PAL.emerald, w: 5, a: forgeK });
              });
            });
            fr.text(L.boatOars, -275, 0, { font: fHead, size: 25, color: PAL.emerald, align: 'r', a: forgeK });
          }
        });

        fr.text(L.boatNote, W / 2, 765, { font: fHead, size: 26, color: PAL.sub });
      });
    }

    /* B20 & B21: Dual Playbook (Consumer Left + Builder Right) */
    const w20 = span('B20', 'B21');
    if (t >= w20.a && t <= w20.b) {
      const ka = fade(t, w20.a, w20.b, 0.4, 0.4);
      const b21At = bt('B21').a;
      const rightK = E.out3(seg(t, b21At, b21At + 1.4));
      fr.g({ a: ka }, () => {
        /* Left Card: Consumer */
        fr.rect(160, 210, 760, 585, { r: 22, fill: PAL.cardHi, color: PAL.ice, w: 2.5 });
        fr.text(L.playLeftSub, 540, 265, { font: fMono, size: 20, color: PAL.ice });
        fr.text(L.playLeftTitle, 540, 315, { font: fHead, size: 34, color: PAL.ink });
        L.playLeftItems.forEach((it, idx) => {
          const iy = 385 + idx * 175;
          fr.rect(210, iy, 660, 142, { r: 16, fill: '#0A1220', color: PAL.ice, w: 1.8 });
          fr.text(it.k, 540, iy + 48, { font: fHead, size: 28, color: PAL.ice });
          fr.text(it.d, 540, iy + 98, { font: fBody, size: 23, color: PAL.sub });
        });

        /* Right Card: Builder Nine-Char Pillars */
        const ra = clamp(0.22 + 0.78 * rightK);
        fr.g({ a: ra }, () => {
          fr.rect(1000, 210, 760, 585, { r: 22, fill: PAL.cardHi, color: PAL.gold, w: 2.8, glow: 14 * rightK, glowColor: PAL.gold });
          fr.text(L.playRightSub, 1380, 265, { font: fMono, size: 20, color: PAL.gold });
          fr.text(L.playRightTitle, 1380, 315, { font: fHead, size: 34, color: PAL.gold });
          const pCols = [PAL.emerald, PAL.ice, PAL.gold];
          L.playPillars.forEach((pl, idx) => {
            const py = 378 + idx * 126;
            const pk = clamp(0.35 + 0.65 * seg(rightK, idx * 0.18, 0.55 + idx * 0.18));
            fr.rect(1055, py, 650, 102, { r: 16, fill: '#0A1220', color: pCols[idx], w: 2.2, a: pk });
            fr.text(pl.k, 1110, py + 52, { font: fHead, size: 32, color: pCols[idx], align: 'l', a: pk });
            fr.text(pl.d, 1665, py + 52, { font: fBody, size: 23, color: PAL.ink, align: 'r', a: pk });
          });
        });
      });
    }

    /* B22: Loop Closure — 3 Channels + 3 Warm Lighthouses + Final Rule Card */
    const w22 = span('B22', 'B22', 0.25, 0.0);
    if (t >= w22.a) {
      const ka = fade(t, w22.a, DUR, 0.45, 0.65);
      const cardK = E.out3(seg(t, w22.sa + 0.3, w22.sa + 2.2));
      fr.g({ a: ka }, () => {
        /* Subtle unified backdrop linking opening 3 channels & 3 lighthouses */
        fr.g({ a: 0.26 }, () => {
          [460, 960, 1460].forEach((cx, idx) => {
            const col = [PAL.emerald, PAL.gold, PAL.ice][idx];
            drawBezier(fr, [W / 2, 220], [W / 2, 340], [cx, 350], [cx, 540], { color: col, w: 6 });
            fr.circle(cx, 570, 36, { fill: col, glow: 22, glowColor: col });
          });
        });

        const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
        K.ruleCard(fr, W / 2, 470, 1480, 285, L.endTitle, L.endSub, {
          tag: L.endTag,
          bg: '#091020',
          border: pulse,
          titleColor: PAL.gold,
          titleSize: LANG === 'en' ? 38 : 42,
          a: cardK,
        });
      });
    }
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
      exportZh: '经济越冷，这3类生意反而越火爆_看懂百年口红效应背后的底层消费规律',
      exportEn: 'Why These 3 Businesses Boom in a Downturn - The Hidden Rules of Shifting Demand',
    },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);

      if (t <= bt('B03').b + 0.4) drawActOneHook(fr, t);
      if (t >= bt('B04').a - 0.4 && t <= bt('B07').b + 0.4) drawActTwoLogic(fr, t);
      if (t >= bt('B08').a - 0.4 && t <= bt('B11').b + 0.4) drawActThreeHistory(fr, t);
      if (t >= bt('B12').a - 0.4 && t <= bt('B17').b + 0.4) drawActFourTracks(fr, t);
      if (t >= bt('B18').a - 0.4) drawActFiveAntifragile(fr, t);

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD (rendered cleanly above scene layers) */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      /* Timeline-locked Event SFX (automatically matches both ZH & EN durations) */
      fr.sfx(0.4, 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bt('B02').a, 'tock', { pitch: 0, gain: 0.6 });
      fr.sfx(bt('B03').a, 'bloom', { root: 2, gain: 0.82 });
      fr.sfx(bt('B04').a, 'soft', { gain: 0.65 });
      fr.sfx(bt('B05').a + 1.0, 'tock', { pitch: 1, gain: 0.6 });
      fr.sfx(bt('B06').a + 0.8, 'shimmer', { gain: 0.72 });
      fr.sfx(bt('B07').a, 'rise', { gain: 0.68 });
      fr.sfx(bt('B08').a, 'tick', { pitch: 0, gain: 0.58 });
      fr.sfx(bt('B09').a, 'shimmer', { gain: 0.7 });
      fr.sfx(bt('B10').a, 'rise', { gain: 0.65 });
      fr.sfx(bt('B11').a, 'bloom', { root: 2, gain: 0.78 });
      fr.sfx(bt('B12').a, 'rise', { gain: 0.7 });
      fr.sfx(bt('B13').a, 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bt('B14').a + 0.8, 'shimmer', { gain: 0.7 });
      fr.sfx(bt('B15').a + 1.0, 'shimmer', { gain: 0.78 });
      fr.sfx(bt('B16').a, 'bloom', { root: 2, gain: 0.8 });
      fr.sfx(bt('B17').a, 'tick', { pitch: 2, gain: 0.62 });
      fr.sfx(bt('B18').a, 'bloom', { root: 2, gain: 0.82 });
      fr.sfx(bt('B19').a, 'rise', { gain: 0.68 });
      fr.sfx(bt('B20').a, 'tick', { pitch: 0, gain: 0.58 });
      fr.sfx(bt('B21').a, 'shimmer', { gain: 0.75 });
      fr.sfx(bt('B22').a, 'bloom', { root: 2, gain: 0.85 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
