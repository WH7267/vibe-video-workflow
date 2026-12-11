/* 《别再向外寻找安全感了！唤醒你身体里的“全盛姿态”，去拿下真正想做的事》
 * Stop Doubting Yourself: How to Unlock Your "Prime State" From Past Wins
 *
 * Style: night (夜曲 · 深空暗场 #060A14 · 全盛暖金 #F8D893 · 聚焦冰青 #64E3F6 · 焦虑警红 #E84B75 · 行动翠绿 #34D399)
 * Mode: narrated bilingual (?lang=zh | ?lang=en), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Duration: synced to audio/timeline_<lang>.json and snapped UP to 4-bar phrases @ 112.9 BPM via VK.snapBars
 * Verified primary sources:
 * - Coates, J. M., & Herbert, J. (2008), PNAS 105(16), 6167–6172 (17 London traders; testosterone & cortisol)
 * - Oyegbile, T. O., & Marler, C. A. (2005), Hormones & Behavior 48(3), 259–267 (Winner Effect)
 * - Fuxjager, M. J., et al. (2010), PNAS 107(27), 12393–12398 (Androgen receptor sensitization)
 * - Bandura, A. (1977), Psychological Review 84(2), 191–215 (Self-Efficacy & Mastery Experiences #1)
 * Pure deterministic seek(t) — uses VK.hash only, zero cross-frame mutable state, pure vector icons (no emojis).
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rgba, mix } = VK;
  const K = VKit;

  const QS = new URLSearchParams(location.search);
  const LANG = QS.get('lang') === 'en' ? 'en' : 'zh';

  const BPM = 112.9;
  const BEAT = 60 / BPM;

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

  /* ---------- Fallback Subtitles (timings overridden automatically by audio/timeline_<lang>.json) ---------- */
  const FALLBACK_SUBS = [
    { id: 'B01', a: 0.40, b: 3.10, zh: '面对大事，总觉得{!还没准备好}？', en: 'Facing a big leap, do you feel {!unready}?' },
    { id: 'B02', a: 3.38, b: 8.10, zh: '总盯着未知的困难打转，你却忘了，曾经那个{咬牙死磕到底}的自己。', en: 'Fixating on unknown hurdles, you forget the version of you that {pushed through}.' },
    { id: 'B03', a: 8.38, b: 13.80, zh: '别再向外寻找安全感了！唤醒身体里的{全盛姿态}，去拿下真正想做的事。', en: 'Stop doubting yourself: unlock your {prime state} from past wins.', big: 1 },
    { id: 'B04', a: 14.08, b: 19.30, zh: '你怕的从来不是能力不足，今天教你用心理学开关，{几秒重连}最强状态。', en: 'You don’t lack ability—psychology shows how to {reactivate your peak} in seconds.' },
    { id: 'B05', a: 19.58, b: 25.40, zh: '现代人最大的消耗，就是一边向外找认可，一边提前向未知的未来{!借焦虑}。', en: 'Our biggest drain is chasing approval while {!borrowing anxiety} from the future.' },
    { id: 'B06', a: 25.68, b: 31.40, zh: '大脑越盯着未发生的高墙，压力激素{!皮质醇}就越高，把人死死冻在原地。', en: 'Staring at future walls spikes {!cortisol}—freezing you in place.' },
    { id: 'B07', a: 31.68, b: 37.60, zh: '真正的成长从不是痛苦地扮演别人，而是停下盲目折腾，{向内挖出原有储备}。', en: 'Real growth isn’t forcing a mask—it’s {tapping the power} already inside.' },
    { id: 'B08', a: 37.88, b: 44.00, zh: '但在点火之前必须先看清方向：没有真正渴望的目标，{!盲目努力}只会越跑越累。', en: 'Before igniting that power, check your aim—{!aimless effort} only drains you.' },
    { id: 'B09', a: 44.28, b: 50.00, zh: '唯有先锁定一件{真正想拿下的事}，大脑分散的能量才会瞬间收束成激光。', en: 'Lock onto one {goal that truly matters}, and scattered energy sharpens into a laser.' },
    { id: 'B10', a: 50.28, b: 56.20, zh: '方向定好了，能量从哪来？答案就埋在你脚下——那台沉睡的{全盛发电机}。', en: 'Direction is set. Where does the drive come from? Your dormant {prime generator}.' },
    { id: 'B11', a: 56.48, b: 62.40, zh: '你巅峰时的果断与专注，不是封在过去的纪念品，而是{可随时调用的神经资源}。', en: 'Your past grit isn’t a locked souvenir—it is {live neural fuel} ready on demand.', big: 1 },
    { id: 'B12', a: 62.68, b: 69.00, zh: '神经科学称之为{胜利者效应}：剑桥与威斯康星大学研究揭开了它的生理密码。', en: 'Neuroscience calls it the {Winner Effect}—Cambridge and Wisconsin reveal its biology.' },
    { id: 'B13', a: 69.28, b: 75.80, zh: '一次胜利会推高{多巴胺与睾酮}，并重塑动机脑区受体，让你在下一关更敢出手。', en: 'A win boosts {dopamine & testosterone} while priming motivation circuits for the next battle.' },
    { id: 'B14', a: 76.08, b: 82.40, zh: '就像一颗微小胜利的金石推倒骨牌，触发{成功、自信、更大突破}的连锁波纹。', en: 'Like a tiny golden stone toppling dominoes: {success fuels confidence}, sparking bigger wins.' },
    { id: 'B15', a: 82.68, b: 89.20, zh: '心理学家班杜拉在 1977 年指出，{“我能做到”的自我效能感}，远比天赋更关键。', en: 'In 1977, Albert Bandura proved believing {“I can do this”} outweighs raw talent.', big: 1 },
    { id: 'B16', a: 89.48, b: 96.00, zh: '在他总结的四大信心来源里，排第一的不是别人夸奖，而是你{亲身赢过的铁证}。', en: 'Of his four confidence sources, nothing beats {Mastery Experiences}—battles you won.' },
    { id: 'B17', a: 96.28, b: 103.00, zh: '不管是考前三十天死磕，还是练腿力竭顶起最后一组，都在你的{微全盛胶片库}里。', en: 'Exam sprints or that final gym rep—every triumph lives in your {micro-prime archive}.' },
    { id: 'B18', a: 103.28, b: 110.00, zh: '主动抽出一卷高光胶片回放，把功劳归因于自己的韧性，就是最强的{积极心锚}。', en: 'Cueing one vivid reel—and crediting your own grit—fires a {behavioral anchor}.' },
    { id: 'B19', a: 110.28, b: 116.80, zh: '一根记忆导线瞬间接通地下发电机，大脑立刻从恐惧退缩切换为{全速迎战状态}。', en: 'One memory cable plugs in, flipping your brain from threat mode into {prime drive}.' },
    { id: 'B20', a: 117.08, b: 123.50, zh: '你从不缺重头再来的本事，只需要{三步开关}，低成本重启咬住不松口的自己。', en: 'You never lacked strength—just a {three-step switch} to reboot your fiercest self.' },
    { id: 'B21', a: 123.78, b: 130.00, zh: '第一步·{定航向}：推开对未来的空想，只锁定眼前一件你真正想拿下的事。', en: 'Step 1 · {Lock Aim}: clear future noise and commit to one goal you truly want.' },
    { id: 'B22', a: 130.28, b: 136.80, zh: '第二步·{调胶片}：闭眼十秒复现一次最拼命的胜利瞬间，重温呼吸与笃定。', en: 'Step 2 · {Cue the Win}: replay ten seconds of peak grit and feel that certainty again.' },
    { id: 'B23', a: 137.08, b: 144.00, zh: '第三步·{带电迈步}：把罗盘插进点火锁孔，带着我早就征服过困境的底气出发。', en: 'Step 3 · {Ignite & Move}: turn the key and step forward knowing you’ve beaten hard odds.' },
    { id: 'B24', a: 144.28, b: 150.80, zh: '请记住：全盛姿态不是过去式的纪念品，而是你随时可以提取的{随身武器库}。', en: 'Your prime state isn’t a past souvenir—it is a {live arsenal} ready on call.', big: 1 },
    { id: 'B25', a: 151.08, b: 158.00, zh: '别再向外界乞讨安全感了。找准热爱并接通内在电源，{整片迷雾都会为你让路}。', en: 'Stop begging the world for certainty. Plug inward, and {watch the fog clear}.' },
    { id: 'B26', a: 158.28, b: 164.50, zh: '找到真正想做的事，唤醒身体里的{全盛姿态}——现在，直接去拿下它。', en: 'Lock onto what truly matters, wake your {prime self}—and go claim it now.', big: 1 },
  ];

  /* Load exact Edge-TTS spoken timeline for active language (?lang=zh or ?lang=en) */
  const TL = VK.loadTimeline(LANG);
  const SUBS = VK.subsFromTimeline(TL, FALLBACK_SUBS);
  const BEAT_MAP = Object.fromEntries(SUBS.map((s, idx) => [s.id || `B${String(idx + 1).padStart(2, '0')}`, s]));
  const bt = id => BEAT_MAP[id] || SUBS[0];
  const span = (idA, idB, padA = 0.25, padB = 0.25) => {
    const sA = bt(idA), sB = bt(idB || idA);
    return { a: Math.max(0, sA.a - padA), b: sB.b + padB, sa: sA.a, sb: sB.b };
  };

  /* Snap total film duration UP to nearest 4-bar phrase @ 112.9 BPM */
  const LAST_BEAT_END = Math.max(0, ...SUBS.map(s => s.b), (TL && TL.total_dur) || 0);
  const CONTENT_END = LAST_BEAT_END + 2.4;
  const T = VK.snapBars(CONTENT_END, BPM, 4);
  const DUR = T.dur;

  /* ---------- Bilingual Dictionary (Large Typography >= 18-20px) ---------- */
  const I18N = {
    zh: {
      marks: [
        { t: 0,              no: '00', zh: '门前迟疑', en: 'THE THRESHOLD' },
        { t: bt('B05').a,    no: '01', zh: '借焦虑与定航向', en: 'ANXIETY & COMPASS' },
        { t: bt('B11').a,    no: '02', zh: '胜利者与胶片心锚', en: 'WINNER EFFECT & ARCHIVE' },
        { t: bt('B20').a,    no: '03', zh: '三步唤醒开关', en: '3-STEP IGNITION' },
        { t: bt('B24').a,    no: '04', zh: '破雾出击闭环', en: 'PRIME UNLOCKED' },
      ],
      hookDoorTag: '人生起点 · THE THRESHOLD',
      hookBattery: '当前自信读数（示意）',
      titleBadge: 'VIBE CATPEDIA · 行为心理学与神经内分泌实证',
      titleMain: '唤醒全盛姿态',
      titleSize: 146,
      titleTrack: 26,
      titleSub: '别再向外寻找安全感 · 去拿下真正想做的事',
      titleCite: 'COATES (2008) · FUXJAGER (2010) · BANDURA (1977)',
      swHeader: '不是能力不足 · 只是内在“状态开关”尚未接通',
      swOldTitle: '常见误解',
      swOldBody: '“我能力不够 / 还没准备好”',
      swNewTitle: '心理学真相',
      swNewBody: '最强姿态早已在库 · 几秒即可重连',
      anxHeader: '隐喻 1A：向外界乞讨认可 · 向未来预支焦虑（MODEL）',
      anxWall1: '外界认可？',
      anxWall2: '未知未来高墙？',
      anxDrain: '当下精力电量',
      cortHeader: '生理代价：紧盯未发生的高墙 → 皮质醇飙升冻结行动',
      cortSource: 'Coates & Herbert (2008, PNAS)：风险与不确定性显著推高皮质醇',
      cortGauge: '皮质醇警戒度（示意）',
      cortFreeze: 'FREEZE · 原地冻结',
      inwHeader: '自我提升不是痛苦地扮演别人 · 而是向内挖出原有储备',
      inwLeftTitle: '向外扮演他人',
      inwLeftSub: '套上面具 · 高耗能内耗',
      inwRightTitle: '向内挖掘储备',
      inwRightSub: '原本就有的最强状态',
      aimHeader: '方向校准：没有真正渴望的目标 · 盲目努力只会越跑越累',
      aimSpin: '盲目空转',
      aimStrays: ['盲目跟风', '焦虑打卡', '讨好他人', '无效内卷'],
      compHeader: '隐喻 4A：罗盘锁定北极星 · 分散注意力瞬间收束成激光',
      compStar: '真正想拿下的事 · TRUE GOAL',
      compLaser: '注意力收束成激光！',
      genSetupHeader: '隐喻 1B：方向已锁定 · 唤醒脚下沉睡的“地下全盛发电机”',
      genFloor: '日常表层意识',
      genCore: '全盛发电机 · PRIME GENERATOR',
      genWait: '等待记忆导线接入（MODEL）',
      resTag: 'LIVE NEURAL RESOURCE',
      resLeft: '过去式纪念品',
      resRight: '可随时调用的随身潜能库',
      winDosHeader: '机制一：胜利者效应（WINNER EFFECT）· 跨物种神经科学实证',
      winCard1Title: '剑桥大学 · 伦敦交易员追踪',
      winCard1Sub: 'Coates & Herbert (2008, PNAS) · 17 名交易员 / 8 工作日',
      winCard1Body: '清晨睾酮显著正向预测当日盈利 · 波动推高皮质醇',
      winCard2Title: '威斯康星大学 · 神经可塑性实验',
      winCard2Sub: 'Oyegbile & Marler (2005) · Fuxjager et al. (2010, PNAS)',
      winCard2Body: '连续获胜上调动机脑区雄激素受体（AR）敏感性',
      bioHeader: '一次胜利的神经化学回路：多巴胺与睾酮同步重塑迎战状态',
      bioPulse: 'WIN · 胜利脉冲',
      bioDopa: '多巴胺 · 行动驱力',
      bioTest: '睾酮 · 自信迎战',
      bioAr: '动机脑区 AR 受体敏化（Fuxjager 2010）',
      domHeader: '隐喻 3：微小胜利引爆骨牌 · 成功 → 自信 → 更大突破',
      domSteps: ['微小胜利', '自信重建', '果断出手', '更大突破'],
      banYear: '1977 · ALBERT BANDURA · PSYCHOLOGICAL REVIEW',
      banTitle: '“我能做到”的自我效能感，远比天赋更能决定最终表现',
      banLeft: '“我能做到”自我效能感',
      banRight: '单纯客观天赋',
      srcHeader: 'Bandura（1977）自我效能感四大来源排序：亲历胜仗居首',
      srcBars: [
        { label: '#1 亲历成功经验（Mastery Experiences）', val: 0.96, note: '最强铁证', win: 1 },
        { label: '#2 榜样示范（Vicarious Modeling）', val: 0.56, note: '间接参考' },
        { label: '#3 生理情绪状态（Physiological States）', val: 0.46, note: '状态调节' },
        { label: '#4 他人言语鼓励（Verbal Persuasion）', val: 0.38, note: '易被现实击碎' },
      ],
      archHeader: '隐喻 2A：大脑深处的“微全盛胶片库”（CONFIDENCE ARCHIVE）',
      reels: [
        { code: 'REEL-01', title: '考前 30 天冲刺', sub: '凌晨背完核心考点' },
        { code: 'REEL-02', title: '练腿力竭最后一组', sub: '咬牙顶起最后一下' },
        { code: 'REEL-03', title: '啃下最难项目', sub: '顶住压力交付成功' },
      ],
      anchHeader: '隐喻 2B：抽出高光胶片 + 归因自身韧性 = 最强积极心锚',
      anchAttrBad: '外部运气',
      anchAttrGood: '自身韧性归因 ✓',
      anchPower: '自我效能感瞬间回充（MODEL）',
      plugHeader: '隐喻 1B：记忆导线接通地下发电机 · 从冻结瞬间切入迎战态',
      plugThreat: '威胁冻结模式',
      plugPrime: '全速迎战状态 · 100%',
      loopHeader: '极简三步唤醒开关：低成本重启那个“咬住不松口”的自己',
      steps: [
        { no: '01', title: '定航向', sub: '锁定一件真想拿下的事' },
        { no: '02', title: '调胶片', sub: '10 秒复现微全盛记忆' },
        { no: '03', title: '带电迈步', sub: '罗盘变钥匙直接点火' },
      ],
      s1Header: '第一步 · 定航向：清零未来空想噪音 · 锁定唯一真目标',
      s1Noise: ['万一失败?', '别人怎么看?', '还没准备好?'],
      s1Goal: 'TRUE GOAL · 真正想拿下的事',
      s2Header: '第二步 · 调胶片：闭眼 10 秒复现胜利瞬间 · 稳住呼吸与笃定',
      s2Breath: '深呼吸与感官笃定同步归位',
      s3Header: '隐喻 4B · 第三步：罗盘变钥匙插入锁孔 · 带着胜者底气出发！',
      s3Quote: '“我早就征服过硬仗” → 迈出第一步',
      punchTag: 'LIVE ARSENAL · 随时调用',
      punchTitle: '全盛姿态不是过去式的纪念品，而是随身武器库',
      punchSub: '每一次咬紧牙关赢过的微胜利，都在为你此刻蓄能',
      closeHeader: '找准热爱并接通内在电源 · 整片迷雾都会为你让路',
      closeDoor: 'PRIME STATE UNLOCKED · 破雾而出',
      endTag: 'BANDURA (1977) · COATES (2008) · FUXJAGER (2010) · 猫知大赏',
      endTitle: '先锁定真正想做的事，再唤醒你身体里的全盛姿态',
      endSub: '停止向外界乞讨安全感 · 带着过去赢过的底气，现在就去拿下它',
    },
    en: {
      marks: [
        { t: 0,              no: '00', zh: 'THE THRESHOLD',     en: 'SELF-DOUBT HOOK' },
        { t: bt('B05').a,    no: '01', zh: 'ANXIETY & COMPASS', en: 'LOCK AIM FIRST' },
        { t: bt('B11').a,    no: '02', zh: 'WINNER EFFECT',     en: 'ARCHIVE & ANCHOR' },
        { t: bt('B20').a,    no: '03', zh: '3-STEP IGNITION',   en: 'LOW-COST REBOOT' },
        { t: bt('B24').a,    no: '04', zh: 'PRIME UNLOCKED',    en: 'CLAIM YOUR GOAL' },
      ],
      hookDoorTag: 'THE THRESHOLD',
      hookBattery: 'CONFIDENCE LEVEL (MODEL)',
      titleBadge: 'VIBE CATPEDIA · BEHAVIORAL NEUROSCIENCE',
      titleMain: 'PRIME STATE',
      titleSize: 126,
      titleTrack: 14,
      titleSub: 'STOP DOUBTING YOURSELF · UNLOCK YOUR PRIME FROM PAST WINS',
      titleCite: 'COATES (2008) · FUXJAGER (2010) · BANDURA (1977)',
      swHeader: 'NOT A LACK OF ABILITY — YOUR INTERNAL SWITCH IS JUST UNPLUGGED',
      swOldTitle: 'COMMON MYTH',
      swOldBody: '“I am not ready / not good enough”',
      swNewTitle: 'PSYCHOLOGICAL TRUTH',
      swNewBody: 'Peak state already exists · Reconnect in seconds',
      anxHeader: 'METAPHOR 1A: CHASING APPROVAL & BORROWING ANXIETY (MODEL)',
      anxWall1: 'OUTSIDE APPROVAL?',
      anxWall2: 'UNSEEN HURDLES?',
      anxDrain: 'PRESENT ENERGY RESERVE',
      cortHeader: 'THE COST: FIXATING ON FUTURE WALLS SPIKES CORTISOL & FREEZES ACTION',
      cortSource: 'Coates & Herbert (2008, PNAS): market variance elevates cortisol & caution',
      cortGauge: 'CORTISOL ALARM (MODEL)',
      cortFreeze: 'FREEZE RESPONSE',
      inwHeader: 'GROWTH IS NOT WEARING SOMEONE ELSE’S MASK — TURN INWARD',
      inwLeftTitle: 'Forcing a Mask',
      inwLeftSub: 'Exhausting imitation',
      inwRightTitle: 'Tapping Inner Reserves',
      inwRightSub: 'Strength you already forged',
      aimHeader: 'CHECK YOUR AIM: AIMLESS SELF-IMPROVEMENT ONLY SCATTERS ENERGY',
      aimSpin: 'AIMLESS SPIN',
      aimStrays: ['Blind Hustle', 'Empty Checklists', 'People-Pleasing', 'Burnout'],
      compHeader: 'METAPHOR 4A: COMPASS LOCKS NORTH STAR · SCATTER BECOMES A LASER',
      compStar: 'WHAT YOU TRULY WANT · TRUE GOAL',
      compLaser: 'ATTENTION FOCUSED INTO A LASER!',
      genSetupHeader: 'METAPHOR 1B: AIM LOCKED — MEET YOUR UNDERGROUND PRIME GENERATOR',
      genFloor: 'SURFACE AWARENESS',
      genCore: 'UNDERGROUND PRIME GENERATOR',
      genWait: 'AWAITING MEMORY CABLE (MODEL)',
      resTag: 'LIVE NEURAL RESOURCE',
      resLeft: 'Past Souvenir',
      resRight: 'Live Neural Fuel On Demand',
      winDosHeader: 'MECHANISM 1: THE WINNER EFFECT · CAMBRIDGE & WISCONSIN EVIDENCE',
      winCard1Title: 'Cambridge · London Trading Floor',
      winCard1Sub: 'Coates & Herbert (2008, PNAS) · 17 Traders / 8 Days',
      winCard1Body: 'Morning testosterone predicted profit; risk spiked cortisol',
      winCard2Title: 'Wisconsin · Neural Plasticity',
      winCard2Sub: 'Oyegbile & Marler (2005) · Fuxjager et al. (2010, PNAS)',
      winCard2Body: 'Prior wins upregulate androgen receptors in motivation circuits',
      bioHeader: 'NEUROCHEMISTRY OF A WIN: DOPAMINE & TESTOSTERONE PRIME ACTION',
      bioPulse: 'WIN SIGNAL',
      bioDopa: 'Dopamine · Drive',
      bioTest: 'Testosterone · Boldness',
      bioAr: 'AR Sensitization in Reward Circuits (Fuxjager 2010)',
      domHeader: 'METAPHOR 3: WINNER-EFFECT DOMINOES — SUCCESS → CONFIDENCE → BREAKTHROUGH',
      domSteps: ['Micro-Win', 'Confidence', 'Bold Action', 'Bigger Win'],
      banYear: '1977 · ALBERT BANDURA · PSYCHOLOGICAL REVIEW',
      banTitle: 'BELIEVING “I CAN DO THIS” OUTWEIGHS RAW TALENT',
      banLeft: 'Self-Efficacy (“I Can Do This”)',
      banRight: 'Raw Talent Alone',
      srcHeader: 'BANDURA (1977) FOUR SOURCES OF SELF-EFFICACY: MASTERY RANKS #1',
      srcBars: [
        { label: '#1 Mastery Experiences (Battles You Won)', val: 0.96, note: 'Strongest Proof', win: 1 },
        { label: '#2 Vicarious Modeling (Seeing Peers)', val: 0.56, note: 'Indirect Cue' },
        { label: '#3 Physiological & Emotional States', val: 0.46, note: 'Arousal Read' },
        { label: '#4 Verbal Persuasion (Pep Talks)', val: 0.38, note: 'Fragile Alone' },
      ],
      archHeader: 'METAPHOR 2A: THE MICRO-PRIME FILM ARCHIVE IN YOUR MIND',
      reels: [
        { code: 'REEL-01', title: 'Final Exam Sprint', sub: 'Late-night grit & focus' },
        { code: 'REEL-02', title: 'Last Gym Rep', sub: 'Refusing to drop the bar' },
        { code: 'REEL-03', title: 'Hardest Project', sub: 'Delivered under pressure' },
      ],
      anchHeader: 'METAPHOR 2B: CUE ONE VIVID REEL + OWN YOUR GRIT = ANCHOR FIRED',
      anchAttrBad: 'Pure Luck',
      anchAttrGood: 'My Own Grit ✓',
      anchPower: 'SELF-EFFICACY RECHARGED (MODEL)',
      plugHeader: 'METAPHOR 1B: MEMORY CABLE PLUGS IN — THREAT FREEZE → PRIME DRIVE',
      plugThreat: 'THREAT FREEZE',
      plugPrime: 'PRIME DRIVE · 100%',
      loopHeader: 'THE 3-STEP SWITCH: LOW-COST REBOOT FOR YOUR FIERCEST SELF',
      steps: [
        { no: '01', title: 'Lock Aim', sub: 'One goal you truly want' },
        { no: '02', title: 'Cue the Win', sub: '10s micro-prime recall' },
        { no: '03', title: 'Ignite & Move', sub: 'Turn key & step out' },
      ],
      s1Header: 'STEP 1 · LOCK AIM: CLEAR FUTURE NOISE · COMMIT TO ONE TRUE GOAL',
      s1Noise: ['What if I fail?', 'Others’ opinions?', 'Not ready yet?'],
      s1Goal: 'TRUE GOAL · WHAT MATTERS MOST',
      s2Header: 'STEP 2 · CUE THE WIN: 10 SECONDS TO REPLAY PEAK GRIT & STEADY BREATH',
      s2Breath: 'Breath & grounded certainty synchronized',
      s3Header: 'METAPHOR 4B · STEP 3: COMPASS BECOMES IGNITION KEY — STEP INTO ACTION!',
      s3Quote: '“I have conquered tough odds before” → Step One',
      punchTag: 'LIVE ARSENAL · ACCESS ANYTIME',
      punchTitle: 'Your Prime State Is Not a Souvenir — It’s a Live Arsenal',
      punchSub: 'Every micro-win you fought for is stored voltage waiting on call',
      closeHeader: 'LOCK WHAT YOU LOVE & PLUG INWARD — WATCH THE FOG CLEAR',
      closeDoor: 'PRIME STATE UNLOCKED · STEP THROUGH',
      endTag: 'BANDURA (1977) · COATES (2008) · FUXJAGER (2010) · VIBE CATPEDIA',
      endTitle: 'Find What Truly Matters, Then Wake Your Prime State',
      endSub: 'Stop seeking outside certainty · Carry past wins into step one today',
    },
  };

  const L = I18N[LANG];
  const fHead = LANG === 'en' ? 'lorab' : 'serifm';
  const fBody = LANG === 'en' ? 'sansr' : 'serifr';
  const fMono = 'mono';

  /* ---------- Safe Text & Vector Icon Primitives (Zero Emojis) ---------- */
  function fitText(fr, text, x, y, opts, maxW) {
    const sz = opts.size || 24;
    const tw = fr.measure(text, opts);
    const useSz = maxW && tw > maxW ? sz * (maxW / tw) : sz;
    fr.text(text, x, y, Object.assign({}, opts, { size: useSz }));
  }

  function drawStageHeader(fr, text, a = 1, color = PAL.gold) {
    if (a <= 0.01) return;
    const sz = LANG === 'en' ? 30 : 34;
    const tr = LANG === 'en' ? 1.3 : 2.2;
    fitText(fr, text, W / 2, 158, {
      font: fHead, size: sz, track: tr, color, a, glow: 8, glowColor: color, glowA: 0.22,
    }, 1640);
    fr.line(W / 2 - 480, 192, W / 2 + 480, 192, { w: 1.4, color, a: 0.28 * a });
  }

  function drawCheck(fr, cx, cy, r, color, k = 1, w = 4.5) {
    if (k <= 0.02) return;
    fr.poly([[cx - r * 0.65, cy + r * 0.05], [cx - r * 0.15, cy + r * 0.55], [cx + r * 0.72, cy - r * 0.55]], {
      color, w, k, glow: 8, glowColor: color,
    });
  }

  function drawCross(fr, cx, cy, r, color, k = 1, w = 4) {
    if (k <= 0.02) return;
    fr.line(cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55, { color, w, a: k });
    fr.line(cx + r * 0.55, cy - r * 0.55, cx - r * 0.55, cy + r * 0.55, { color, w, a: k });
  }

  function drawStar(fr, cx, cy, r, color, a = 1, glow = 12) {
    if (a <= 0.01) return;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? r : r * 0.42;
      pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
    }
    fr.poly(pts, { fill: color, fa: 0.94 * a, color, w: 1.5, close: true, glow, glowColor: color, a });
  }

  function drawPerson(fr, x, y, scale, col, pose = 'stand', t = 0, a = 1, aura = 0) {
    if (a <= 0.01) return;
    fr.g({ at: [x, y], s: scale, a }, () => {
      if (aura > 0.05) {
        fr.glow(0, -14, 72 * aura, col, 0.34 * aura);
        fr.circle(0, -12, 48 + Math.sin(t * 4) * 4, { color: col, w: 1.8, a: 0.35 * aura });
      }
      fr.circle(0, -58, 15, { fill: col, glow: aura > 0.2 ? 14 : 6, glowColor: col });
      if (pose === 'hunched') {
        fr.line(-2, -42, 6, -4, { w: 7.5, color: col });
        fr.line(6, -4, -12, 36, { w: 7, color: col });
        fr.line(6, -4, 16, 36, { w: 7, color: col });
        fr.line(2, -28, 30, -24, { w: 6, color: col });
        fr.line(0, -22, 26, -16, { w: 5.5, color: col });
      } else if (pose === 'stride') {
        fr.line(0, -42, 4, -2, { w: 8, color: col, glow: 10, glowColor: col });
        fr.line(4, -2, -20, 38, { w: 7.5, color: col });
        fr.line(4, -2, 24, 34, { w: 7.5, color: col });
        fr.line(2, -30, -22, -8, { w: 6, color: col });
        fr.line(2, -30, 30, -24, { w: 6, color: col });
      } else {
        fr.line(0, -42, 0, -2, { w: 8, color: col, glow: aura > 0.2 ? 12 : 4, glowColor: col });
        fr.line(0, -2, -16, 38, { w: 7, color: col });
        fr.line(0, -2, 16, 38, { w: 7, color: col });
        fr.line(0, -30, -24, -6, { w: 6, color: col });
        fr.line(0, -30, 24, -6, { w: 6, color: col });
      }
    });
  }

  function drawDoorway(fr, cx, cy, w, h, openK = 0, glowCol = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], a }, () => {
      if (openK > 0.05) {
        fr.glow(0, 0, w * 0.9, glowCol, 0.35 * openK);
        fr.rect(-w * 0.42 * openK, -h * 0.48, w * 0.84 * openK, h * 0.96, {
          r: 8, fill: glowCol, fa: 0.22 * openK, glow: 22, glowColor: glowCol,
        });
      }
      fr.rect(-w / 2, -h / 2, w, h, { r: 16, fill: '#080D1B', fa: 0.92, color: mix(PAL.border, glowCol, openK), w: 3 });
      const leafW = (w - 28) / 2;
      const swing = openK * leafW * 0.86;
      fr.rect(-w / 2 + 12, -h / 2 + 14, Math.max(12, leafW - swing), h - 28, {
        r: 8, fill: '#0E172D', fa: 0.95, color: mix('#334155', glowCol, openK * 0.8), w: 2,
      });
      fr.rect(w / 2 - 12 - Math.max(12, leafW - swing), -h / 2 + 14, Math.max(12, leafW - swing), h - 28, {
        r: 8, fill: '#0E172D', fa: 0.95, color: mix('#334155', glowCol, openK * 0.8), w: 2,
      });
    });
  }

  function drawGenerator(fr, cx, cy, r, power, t, a = 1) {
    if (a <= 0.01) return;
    const col = power > 0.5 ? PAL.gold : PAL.ice;
    fr.g({ at: [cx, cy], a }, () => {
      fr.glow(0, 0, r * 1.45, col, 0.14 + 0.32 * power);
      fr.circle(0, 0, r + 14, { color: PAL.border, w: 2.5 });
      // Rotating turbine blades
      const spin = t * (0.6 + power * 6.5);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + spin;
        fr.line(Math.cos(ang) * (r * 0.35), Math.sin(ang) * (r * 0.35), Math.cos(ang) * (r - 6), Math.sin(ang) * (r - 6), {
          w: 4, color: mix(PAL.dim, PAL.gold, power), a: 0.4 + 0.6 * power,
        });
      }
      fr.circle(0, 0, r - 8, { fill: PAL.cardHi, fa: 0.92, color: col, w: 3, glow: 14 * power, glowColor: col });
      const sweep = Math.PI * 2 * clamp(power);
      if (power > 0.02) {
        fr.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + sweep, { color: PAL.gold, w: 7, glow: 14, glowColor: PAL.gold });
      }
      fr.text(`${Math.round(clamp(power) * 100)}%`, 0, -4, {
        font: 'latinm', size: r * 0.54, color: power > 0.5 ? PAL.gold : PAL.sub, glow: 10 * power, glowColor: PAL.gold,
      });
      fr.text('PRIME CORE', 0, r * 0.44, { font: fMono, size: Math.max(18, r * 0.2), track: 2, color: col });
    });
  }

  function drawCompass(fr, cx, cy, r, needleAng, locked = 0, a = 1) {
    if (a <= 0.01) return;
    const rimCol = mix(PAL.ice, PAL.gold, locked);
    fr.g({ at: [cx, cy], a }, () => {
      fr.circle(0, 0, r, { fill: PAL.card, fa: 0.94, color: rimCol, w: 3.5, glow: 12 * locked, glowColor: PAL.gold });
      fr.circle(0, 0, r - 14, { color: PAL.border, w: 1.5, dash: [6, 8] });
      ['N', 'E', 'S', 'W'].forEach((dir, idx) => {
        const ang = -Math.PI / 2 + idx * Math.PI / 2;
        fr.text(dir, Math.cos(ang) * (r - 28), Math.sin(ang) * (r - 28), {
          font: fMono, size: 19, color: idx === 0 ? PAL.gold : PAL.mute,
        });
      });
      fr.g({ rot: needleAng }, () => {
        fr.poly([[0, -r * 0.68], [13, 0], [0, 14], [-13, 0]], { fill: PAL.gold, color: PAL.ink, w: 1.5, close: true, glow: 12, glowColor: PAL.gold });
        fr.poly([[0, r * 0.62], [10, 0], [-10, 0]], { fill: PAL.dim, close: true });
      });
      fr.circle(0, 0, 8, { fill: PAL.ink });
    });
  }

  function drawKey(fr, cx, cy, scale, rot = 0, col = PAL.gold, a = 1) {
    if (a <= 0.01) return;
    fr.g({ at: [cx, cy], s: scale, rot, a }, () => {
      fr.circle(-38, 0, 22, { fill: PAL.cardHi, fa: 0.9, color: col, w: 5, glow: 14, glowColor: col });
      fr.circle(-38, 0, 9, { color: col, w: 2 });
      fr.line(-16, 0, 56, 0, { w: 7, color: col, glow: 12, glowColor: col });
      fr.line(28, 0, 28, 18, { w: 6, color: col });
      fr.line(48, 0, 48, 22, { w: 6, color: col });
    });
  }

  function drawFilmReel(fr, cx, cy, w, h, code, title, sub, activeK = 0, spinT = 0, a = 1) {
    if (a <= 0.01) return;
    const col = mix(PAL.border, PAL.gold, activeK);
    fr.g({ at: [cx, cy], a }, () => {
      fr.rect(-w / 2, -h / 2, w, h, {
        r: 18, fill: mix(PAL.card, '#1D180E', activeK * 0.55), fa: 0.95,
        color: col, w: 2 + activeK * 2, glow: activeK * 18, glowColor: PAL.gold,
      });
      // Sprocket holes along top & bottom edges
      for (let i = -3; i <= 3; i++) {
        fr.rect(i * (w / 8) - 8, -h / 2 + 12, 16, 10, { r: 2, fill: mix('#1E293B', PAL.gold, activeK * 0.7) });
        fr.rect(i * (w / 8) - 8, h / 2 - 22, 16, 10, { r: 2, fill: mix('#1E293B', PAL.gold, activeK * 0.7) });
      }
      // Spinning film spool icon
      fr.g({ at: [0, -34], rot: spinT * (0.4 + activeK * 2.5) }, () => {
        fr.circle(0, 0, 34, { color: mix(PAL.mute, PAL.gold, activeK), w: 3 });
        fr.circle(0, 0, 9, { fill: mix(PAL.mute, PAL.gold, activeK) });
        for (let k = 0; k < 3; k++) {
          const ang = k * (Math.PI * 2 / 3);
          fr.circle(Math.cos(ang) * 19, Math.sin(ang) * 19, 6, { fill: PAL.bg, color: mix(PAL.mute, PAL.gold, activeK), w: 1.5 });
        }
      });
      fr.text(code, 0, 26, { font: fMono, size: 20, track: 2, color: mix(PAL.ice, PAL.gold, activeK) });
      fitText(fr, title, 0, 62, { font: fHead, size: 26, color: PAL.ink }, w - 36);
      fitText(fr, sub, 0, 96, { font: fBody, size: 20, color: PAL.sub }, w - 36);
    });
  }

  /* ---------- Act I: Golden 8s Single-Focus Hook + Early Title Card (B01 - B04) ---------- */
  function drawActOneHook(fr, t) {
    /* B01 (0 - B01.b): SINGLE VISUAL FOCUS ONLY — Lone hesitant silhouette before huge threshold door */
    const w1 = span('B01', 'B01', 0.4, 0.25);
    if (t <= w1.b + 0.25) {
      const a1 = fade(t, 0, w1.b + 0.25, 0.3, 0.35);
      const tremble = Math.sin(t * 26) * 2.2;
      fr.g({ a: a1 }, () => {
        // Subtle horizon line & single doorway in deep mist
        fr.line(240, 705, 1680, 705, { w: 2, color: PAL.border, a: 0.6 });
        drawDoorway(fr, 1140, 445, 340, 520, 0, PAL.ice, 0.92);
        fr.text(L.hookDoorTag, 1140, 155, { font: fMono, size: 22, track: 3, color: PAL.mute });

        // Lone hesitant figure holding dim outward flashlight cone
        const px = 620 + tremble;
        drawPerson(fr, px, 645, 1.45, '#94A3B8', 'hunched', t, 0.95, 0);
        // Weak flickering searchlight cone pointing outward toward door
        const beamFlick = 0.22 + 0.08 * Math.sin(t * 17);
        fr.poly([[px + 44, 608], [970, 390], [970, 565]], {
          fill: PAL.ice, fa: beamFlick, a: 0.6,
        });
      });
    }

    /* B02: Still zero jargon — mist & '?' shadows pull outward, while dormant golden core pulses inside chest/underground */
    const w2 = span('B02', 'B02', 0.22, 0.25);
    if (t >= w2.a && t <= w2.b) {
      const ka = fade(t, w2.a, w2.b, 0.3, 0.32);
      const sparkK = ss(t, w2.sa + 0.6, w2.sb - 0.3);
      fr.g({ a: ka }, () => {
        fr.line(240, 705, 1680, 705, { w: 2, color: PAL.border, a: 0.6 });
        drawDoorway(fr, 1140, 445, 340, 520, 0, PAL.ice, 0.55);

        // Looming unknown '?' silhouettes in front of door
        [940, 1080, 1250].forEach((qx, i) => {
          const qy = 360 + (i % 2) * 85;
          fr.text('?', qx, qy, { font: 'latinm', size: 84, color: PAL.rose, a: 0.32 + 0.15 * Math.sin(t * 4 + i) });
        });

        drawPerson(fr, 620, 645, 1.45, mix('#94A3B8', PAL.gold, sparkK * 0.45), 'hunched', t, 0.95, 0);
        // Forgotten golden spark pulsing inside chest & underground
        const pulse = 0.5 + 0.5 * Math.sin(t * 8);
        fr.glow(620, 610, 64 * sparkK, PAL.gold, 0.45 * sparkK * pulse);
        fr.spark(620, 610, 18 * sparkK, PAL.gold, sparkK);
        fr.line(620, 635, 620, 745, { w: 2.5, dash: [6, 8], color: PAL.gold, a: sparkK * 0.7 });
        fr.circle(620, 765, 34, { color: PAL.gold, w: 2, a: sparkK * (0.4 + 0.4 * pulse), glow: 14, glowColor: PAL.gold });
      });
    }

    /* B03 (~8.5s / bT(4)): Title Card Break-in */
    const w3 = span('B03', 'B03', 0.23, 0.25);
    if (t >= w3.a && t <= w3.b) {
      const lt = Math.max(0, t - w3.a);
      if (lt < 0.45) fr.flash(0.22 * (1 - lt / 0.45), PAL.ice);
      const ka = fade(t, w3.a, w3.b, 0.28, 0.42);
      fr.layer({}, () => {
        K.titleNight(fr, lt, {
          badge: L.titleBadge,
          zh: L.titleMain,
          size: L.titleSize,
          track: L.titleTrack,
          sub: L.titleSub,
          en: L.titleCite,
          cy: 430,
          lineY: 564,
          a: ka,
        });
      });
    }

    /* B04: Not lack of ability — Psychological Reactivation Switch */
    const w4 = span('B04', 'B04', 0.22, 0.25);
    if (t >= w4.a && t <= w4.b) {
      const ka = fade(t, w4.a, w4.b, 0.32, 0.32);
      const flipK = E.out3(seg(t, w4.sa + 0.8, w4.sb - 0.5));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.swHeader, 1, PAL.gold);

        // Left: Myth card dimming out
        fr.g({ at: [530, 485], a: 1 - flipK * 0.45 }, () => {
          fr.rect(-340, -145, 680, 290, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.rose, w: 2 });
          fr.text(L.swOldTitle, 0, -82, { font: fMono, size: 22, track: 2, color: PAL.rose });
          fitText(fr, L.swOldBody, 0, 0, { font: fHead, size: 32, color: PAL.sub }, 600);
          drawCross(fr, 0, 84, 24, PAL.rose, 1, 4.5);
        });

        // Connecting Golden Wire
        fr.line(880, 485, lerp(880, 1040, flipK), 485, { w: 4, color: PAL.gold, a: 0.9, glow: 12, glowColor: PAL.gold });

        // Right: Reactivation Switch lighting up
        fr.g({ at: [1390, 485] }, () => {
          fr.rect(-340, -145, 680, 290, {
            r: 22, fill: mix(PAL.card, '#1D180E', flipK * 0.5), fa: 0.95,
            color: mix(PAL.border, PAL.gold, flipK), w: 2 + flipK * 1.5, glow: 18 * flipK, glowColor: PAL.gold,
          });
          fr.text(L.swNewTitle, 0, -82, { font: fMono, size: 22, track: 2, color: PAL.gold });
          fitText(fr, L.swNewBody, 0, 0, { font: fHead, size: 32, color: PAL.ink }, 600);
          drawCheck(fr, 0, 84, 24, PAL.emerald, flipK, 5);
        });
      });
    }
  }

  /* ---------- Act II: Borrowing Anxiety & Compass Direction Lock (B05 - B10) ---------- */
  function drawActTwoDirection(fr, t) {
    /* B05: Metaphor 1A — Looking outward drains present battery (45% -> 15%) */
    const w5 = span('B05', 'B05', 0.2, 0.25);
    if (t >= w5.a && t <= w5.b) {
      const ka = fade(t, w5.a, w5.b, 0.32, 0.32);
      const drainK = E.out2(seg(t, w5.sa, w5.sb - 0.3));
      const pct = lerp(0.45, 0.15, drainK);
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.anxHeader, 1, PAL.rose);

        // Left: Person shining flashlight outward
        drawPerson(fr, 440, 560, 1.4, mix(PAL.ice, PAL.rose, drainK), 'hunched', t, 1, 0);
        fr.poly([[482, 524], [1160, 285], [1160, 695]], { fill: PAL.rose, fa: 0.16 * (1 - drainK * 0.4) });

        // Energy bar under person
        fr.rect(280, 690, 320, 58, { r: 14, fill: PAL.card, color: PAL.rose, w: 2 });
        fr.rect(294, 704, Math.max(18, 292 * pct), 30, { r: 8, fill: PAL.rose, glow: 10, glowColor: PAL.rose });
        fr.text(`${L.anxDrain}: ${Math.round(pct * 100)}%`, 440, 774, { font: fBody, size: 23, color: PAL.rose });

        // Right: Two looming dark walls
        [
          { y: 365, title: L.anxWall1 },
          { y: 585, title: L.anxWall2 },
        ].forEach((wl, idx) => {
          fr.rect(1120, wl.y - 82, 560, 164, { r: 18, fill: '#140C18', fa: 0.94, color: PAL.rose, w: 2.2 });
          fitText(fr, wl.title, 1400, wl.y, { font: fHead, size: 32, color: PAL.ink }, 500);
          fr.text('?', 1630, wl.y, { font: 'latinm', size: 46, color: PAL.rose, a: 0.65 + 0.3 * Math.sin(t * 5 + idx) });
        });
      });
    }

    /* B06: Cortisol Freeze (Coates & Herbert 2008 PNAS) */
    const w6 = span('B06', 'B06', 0.2, 0.25);
    if (t >= w6.a && t <= w6.b) {
      const ka = fade(t, w6.a, w6.b, 0.32, 0.32);
      const spikeK = E.out2(seg(t, w6.sa, w6.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.cortHeader, 1, PAL.rose);

        // Left: Threat Wall + Frozen Figure
        fr.rect(220, 260, 740, 440, { r: 22, fill: PAL.card, fa: 0.92, color: PAL.border, w: 2 });
        fr.rect(680, 310, 220, 330, { r: 12, fill: '#220E19', color: PAL.rose, w: 2.5 });
        fr.text('FUTURE', 790, 460, { font: fMono, size: 26, color: PAL.rose });
        drawPerson(fr, 410, 520, 1.35, mix(PAL.sub, PAL.rose, spikeK), 'hunched', t, 1, 0);
        // Freeze lock brackets around feet
        const lockA = ss(spikeK, 0.35, 0.85);
        fr.rect(345, 560, 130, 34, { r: 8, fill: PAL.crimson, fa: 0.3 * lockA, color: PAL.rose, w: 2.5, a: lockA });
        fr.text(L.cortFreeze, 410, 640, { font: fMono, size: 24, color: PAL.rose, a: lockA });

        // Right: Cortisol Thermometer Rising
        fr.rect(1030, 260, 670, 440, { r: 22, fill: PAL.card, fa: 0.94, color: PAL.rose, w: 2 });
        fr.text(L.cortGauge, 1365, 312, { font: fHead, size: 26, color: PAL.sub });
        // Meter bar
        fr.rect(1140, 365, 450, 54, { r: 27, fill: '#080C17', color: PAL.border, w: 2 });
        const fillW = Math.max(40, 434 * lerp(0.25, 0.94, spikeK));
        fr.rect(1148, 373, fillW, 38, { r: 19, fill: PAL.rose, glow: 16, glowColor: PAL.rose });
        fr.text('CORTISOL ↑', 1365, 480, { font: 'latinm', size: 54, color: PAL.rose, glow: 14, glowColor: PAL.rose });
        fitText(fr, L.cortSource, 1365, 640, { font: fBody, size: 22, color: PAL.mute }, 620);
      });
    }

    /* B07: Stop Forcing a Mask — Turn Inward */
    const w7 = span('B07', 'B07', 0.2, 0.25);
    if (t >= w7.a && t <= w7.b) {
      const ka = fade(t, w7.a, w7.b, 0.32, 0.32);
      const turnK = E.out3(seg(t, w7.sa + 0.2, w7.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.inwHeader, 1, PAL.gold);

        // Left: Hollow Mask Breaking Apart
        fr.g({ at: [540, 485], a: 1 - turnK * 0.45 }, () => {
          fr.rect(-330, -195, 660, 390, { r: 22, fill: PAL.card, fa: 0.9, color: PAL.dim, w: 2 });
          // Vector mask icon
          const sep = turnK * 22;
          fr.arc(-sep, -40, 54, Math.PI * 0.85, Math.PI * 2.15, { color: PAL.mute, w: 4 });
          fr.circle(-20 - sep, -50, 7, { fill: PAL.mute });
          fr.circle(20 + sep, -50, 7, { fill: PAL.mute });
          fr.line(-16 - sep, -16, 16 + sep, -16, { w: 3, color: PAL.mute });
          fitText(fr, L.inwLeftTitle, 0, 68, { font: fHead, size: 32, color: PAL.sub }, 580);
          fitText(fr, L.inwLeftSub, 0, 118, { font: fBody, size: 24, color: PAL.mute }, 580);
        });

        // Right: Turning Inward to Golden Vault
        fr.g({ at: [1380, 485] }, () => {
          fr.rect(-330, -195, 660, 390, {
            r: 22, fill: '#15120B', fa: 0.95, color: PAL.gold, w: 2.5, glow: 16 * turnK, glowColor: PAL.gold,
          });
          // Downward golden arrow plunging into core
          const ay = lerp(-120, -30, turnK);
          fr.line(0, -130, 0, ay, { w: 6, color: PAL.gold, glow: 14, glowColor: PAL.gold });
          fr.poly([[-18, ay - 14], [18, ay - 14], [0, ay + 10]], { fill: PAL.gold, close: true });
          fr.circle(0, 15, 22, { fill: PAL.gold, fa: 0.25 + 0.6 * turnK, color: PAL.gold, w: 2.5, glow: 18, glowColor: PAL.gold });
          fitText(fr, L.inwRightTitle, 0, 78, { font: fHead, size: 32, color: PAL.gold }, 580);
          fitText(fr, L.inwRightSub, 0, 126, { font: fBody, size: 24, color: PAL.ink }, 580);
        });
      });
    }

    /* B08: Aimless Spin Scattering Energy */
    const w8 = span('B08', 'B08', 0.2, 0.25);
    if (t >= w8.a && t <= w8.b) {
      const ka = fade(t, w8.a, w8.b, 0.32, 0.32);
      const spinT = t - w8.sa;
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.aimHeader, 1, PAL.rose);

        const cx = W / 2, cy = 490;
        fr.circle(cx, cy, 78, { fill: PAL.cardHi, color: PAL.mute, w: 3, dash: [12, 10], dashOff: -spinT * 80 });
        fitText(fr, L.aimSpin, cx, cy, { font: fHead, size: 24, color: PAL.sub }, 130);

        const dirs = [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]];
        L.aimStrays.forEach((lbl, idx) => {
          const [dx, dy] = dirs[idx];
          const ex = cx + dx * 430, ey = cy + dy * 230;
          fr.line(cx + dx * 95, cy + dy * 55, ex, ey, { w: 3, dash: [8, 8], color: PAL.dim, a: 0.75 });
          fr.rect(ex - 165, ey - 38, 330, 76, { r: 14, fill: PAL.card, color: PAL.dim, w: 1.8 });
          fitText(fr, lbl, ex, ey, { font: fBody, size: 25, color: PAL.mute }, 300);
        });
      });
    }

    /* B09: Metaphor 4A — Compass Locks onto North Star, Focusing Energy Into a Laser */
    const w9 = span('B09', 'B09', 0.2, 0.25);
    if (t >= w9.a && t <= w9.b) {
      const ka = fade(t, w9.a, w9.b, 0.32, 0.32);
      const lockK = E.out3(seg(t, w9.sa, w9.sb - 0.35));
      const needleAng = lerp(-1.8, 0, lockK) + Math.sin(t * 9) * (1 - lockK) * 0.35;
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.compHeader, 1, PAL.gold);

        // North Star at top center
        drawStar(fr, W / 2, 265, 28, PAL.gold, 0.4 + 0.6 * lockK, 22);
        fitText(fr, L.compStar, W / 2, 322, { font: fHead, size: 28, color: PAL.gold }, 720);

        // Laser beam shooting straight upward from Compass to Star once locked
        if (lockK > 0.25) {
          const lk = ss(lockK, 0.25, 0.85);
          fr.line(W / 2, 510, W / 2, lerp(510, 295, lk), { w: 14 * lk, color: PAL.ice, a: 0.85 * lk, glow: 22, glowColor: PAL.ice });
          fr.line(W / 2, 510, W / 2, lerp(510, 295, lk), { w: 4, color: PAL.ink, a: lk });
        }

        // Compass at center-bottom
        drawCompass(fr, W / 2, 600, 128, needleAng, lockK, 1);

        // Converging side rays collapsing into center
        [-1, 1].forEach(s => {
          const rx = W / 2 + s * lerp(480, 0, lockK);
          fr.line(rx, 620, W / 2, 600, { w: 3, color: PAL.ice, a: (1 - lockK * 0.7) * 0.7 });
        });
        fr.text(L.compLaser, W / 2, 775, { font: fHead, size: 26, color: PAL.ice, a: ss(lockK, 0.5, 0.9) });
      });
    }

    /* B10: Metaphor 1B Setup — Revealing the Dormant Underground Prime Generator */
    const w10 = span('B10', 'B10', 0.2, 0.25);
    if (t >= w10.a && t <= w10.b) {
      const ka = fade(t, w10.a, w10.b, 0.32, 0.32);
      const revK = E.out3(seg(t, w10.sa, w10.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.genSetupHeader, 1, PAL.gold);

        // Ground Horizon Line separating Surface vs Underground
        fr.line(180, 385, 1740, 385, { w: 2.5, color: PAL.border });
        fr.text(L.genFloor, 260, 355, { font: fMono, size: 20, color: PAL.mute, align: 'l' });
        drawPerson(fr, W / 2, 325, 1.05, PAL.sub, 'stand', t, 0.9, 0);

        // Underground Chamber
        fr.rect(360, 415, 1200, 365, { r: 22, fill: '#080E1E', fa: 0.94, color: PAL.border, w: 2, a: revK });
        // Open Socket Cable from person to generator
        fr.line(W / 2, 385, W / 2, 470, { w: 4, dash: [10, 8], color: PAL.gold, a: 0.5 + 0.4 * Math.sin(t * 6) });
        drawGenerator(fr, W / 2, 595, 108, 0.2 + 0.12 * Math.sin(t * 4), t, revK);
        fitText(fr, L.genCore, 420, 565, { font: fHead, size: 26, color: PAL.gold, align: 'l' }, 360);
        fitText(fr, L.genWait, 420, 610, { font: fBody, size: 22, color: PAL.mute, align: 'l' }, 360);
      });
    }
  }

  /* ---------- Act III: Psychology Mechanisms — Winner Effect, Bandura, Archive (B11 - B19) ---------- */
  function drawActThreeScience(fr, t) {
    /* B11: Resting Beat — Not a Locked Souvenir, Live Neural Resource */
    const w11 = span('B11', 'B11', 0.2, 0.25);
    if (t >= w11.a && t <= w11.b) {
      const ka = fade(t, w11.a, w11.b, 0.35, 0.32);
      const shiftK = E.out3(seg(t, w11.sa + 0.3, w11.sb - 0.3));
      fr.g({ a: ka }, () => {
        fr.text(L.resTag, W / 2, 235, { font: fMono, size: 22, track: 4, color: PAL.gold });
        // Left crossed-out souvenir box -> Right glowing pulse
        fr.g({ at: [540, 480], a: 1 - shiftK * 0.55 }, () => {
          fr.rect(-280, -110, 560, 220, { r: 18, fill: PAL.card, color: PAL.dim, w: 2 });
          fitText(fr, L.resLeft, 0, 0, { font: fHead, size: 34, color: PAL.mute }, 500);
          fr.line(-220, -60, 220, 60, { w: 4, color: PAL.rose, a: shiftK });
        });
        fr.line(835, 480, 1055, 480, { w: 4, color: PAL.gold, a: 0.85, glow: 14, glowColor: PAL.gold });
        fr.g({ at: [1370, 480] }, () => {
          fr.rect(-310, -120, 620, 240, {
            r: 20, fill: '#18140C', fa: 0.95, color: PAL.gold, w: 3, glow: 22 * shiftK, glowColor: PAL.gold,
          });
          fitText(fr, L.resRight, 0, 0, { font: fHead, size: 34, color: PAL.gold }, 560);
        });
      });
    }

    /* B12: Mechanism 1 Dossier — Winner Effect (Cambridge & Wisconsin) */
    const w12 = span('B12', 'B12', 0.2, 0.25);
    if (t >= w12.a && t <= w12.b) {
      const ka = fade(t, w12.a, w12.b, 0.32, 0.32);
      const k1 = E.out3(seg(t, w12.sa, w12.sa + 1.4));
      const k2 = E.out3(seg(t, w12.sa + 1.0, w12.sa + 2.4));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.winDosHeader, 1, PAL.gold);

        fr.g({ at: [525, 495], a: k1 }, () => {
          fr.rect(-360, -180, 720, 360, { r: 22, fill: PAL.card, fa: 0.95, color: PAL.ice, w: 2.5 });
          fitText(fr, L.winCard1Title, 0, -105, { font: fHead, size: 32, color: PAL.ice }, 660);
          fitText(fr, L.winCard1Sub, 0, -45, { font: fMono, size: 20, color: PAL.mute }, 660);
          fr.line(-300, -10, 300, -10, { w: 1.2, color: PAL.border });
          fitText(fr, L.winCard1Body, 0, 58, { font: fBody, size: 26, color: PAL.ink }, 640);
        });

        fr.g({ at: [1395, 495], a: k2 }, () => {
          fr.rect(-360, -180, 720, 360, { r: 22, fill: PAL.card, fa: 0.95, color: PAL.gold, w: 2.5 });
          fitText(fr, L.winCard2Title, 0, -105, { font: fHead, size: 32, color: PAL.gold }, 660);
          fitText(fr, L.winCard2Sub, 0, -45, { font: fMono, size: 20, color: PAL.mute }, 660);
          fr.line(-300, -10, 300, -10, { w: 1.2, color: PAL.border });
          fitText(fr, L.winCard2Body, 0, 58, { font: fBody, size: 26, color: PAL.ink }, 640);
        });
      });
    }

    /* B13: Neurochemical Circuit — Dopamine + Testosterone + AR Sensitization */
    const w13 = span('B13', 'B13', 0.2, 0.25);
    if (t >= w13.a && t <= w13.b) {
      const ka = fade(t, w13.a, w13.b, 0.32, 0.32);
      const upK = E.out3(seg(t, w13.sa, w13.sb - 0.35));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.bioHeader, 1, PAL.gold);

        // Left WIN Pulse Node
        fr.circle(310, 480, 92, { fill: '#1C1609', color: PAL.gold, w: 3.5, glow: 22 * upK, glowColor: PAL.gold });
        fitText(fr, L.bioPulse, 310, 480, { font: fHead, size: 26, color: PAL.gold }, 160);

        // Flowing lines to Dopamine & Testosterone bars
        fr.line(402, 445, 580, 365, { w: 3.5, color: PAL.ice, a: upK, glow: 10, glowColor: PAL.ice });
        fr.line(402, 515, 580, 595, { w: 3.5, color: PAL.gold, a: upK, glow: 10, glowColor: PAL.gold });

        // Dopamine Bar
        fr.rect(590, 295, 540, 140, { r: 18, fill: PAL.card, color: PAL.ice, w: 2 });
        fitText(fr, L.bioDopa, 625, 340, { font: fHead, size: 26, color: PAL.ice, align: 'l' }, 470);
        fr.rect(625, 375, 470, 28, { r: 14, fill: '#081121' });
        fr.rect(625, 375, Math.max(24, 430 * upK), 28, { r: 14, fill: PAL.ice, glow: 12, glowColor: PAL.ice });

        // Testosterone Bar
        fr.rect(590, 525, 540, 140, { r: 18, fill: PAL.card, color: PAL.gold, w: 2 });
        fitText(fr, L.bioTest, 625, 570, { font: fHead, size: 26, color: PAL.gold, align: 'l' }, 470);
        fr.rect(625, 605, 470, 28, { r: 14, fill: '#081121' });
        fr.rect(625, 605, Math.max(24, 445 * upK), 28, { r: 14, fill: PAL.gold, glow: 12, glowColor: PAL.gold });

        // Right: Brain Motivation Receptors Lighting Up
        fr.rect(1210, 295, 520, 370, { r: 22, fill: PAL.cardHi, color: PAL.emerald, w: 2.5, glow: 14 * upK, glowColor: PAL.emerald });
        const nodes = [[1380, 420], [1560, 420], [1470, 515]];
        nodes.forEach(([nx, ny], i) => {
          const nk = ss(upK, 0.25 + i * 0.18, 0.55 + i * 0.18);
          fr.circle(nx, ny, 24, { fill: mix(PAL.dim, PAL.emerald, nk), color: PAL.ink, w: 2, glow: 16 * nk, glowColor: PAL.emerald });
        });
        fr.line(1380, 420, 1560, 420, { w: 3, color: PAL.emerald, a: upK });
        fr.line(1380, 420, 1470, 515, { w: 3, color: PAL.emerald, a: upK });
        fr.line(1560, 420, 1470, 515, { w: 3, color: PAL.emerald, a: upK });
        fitText(fr, L.bioAr, 1470, 610, { font: fBody, size: 23, color: PAL.ink }, 470);
      });
    }

    /* B14: Metaphor 3 — Winner Effect Domino Chain Reaction */
    const w14 = span('B14', 'B14', 0.2, 0.25);
    if (t >= w14.a && t <= w14.b) {
      const ka = fade(t, w14.a, w14.b, 0.32, 0.32);
      const chainK = E.lin(seg(t, w14.sa, w14.sb - 0.2));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.domHeader, 1, PAL.gold);

        fr.line(180, 680, 1740, 680, { w: 2.5, color: PAL.border });

        // Golden stone rolling in from left
        const stoneX = lerp(220, 435, clamp(chainK / 0.22));
        if (chainK < 0.28) {
          fr.circle(stoneX, 650, 26, { fill: PAL.gold, color: PAL.ink, w: 2, glow: 18, glowColor: PAL.gold });
        }

        // 4 progressively larger dominoes toppling in sequence
        const doms = [
          { x: 470, w: 56, h: 150, thr: 0.20 },
          { x: 760, w: 68, h: 210, thr: 0.40 },
          { x: 1090, w: 80, h: 275, thr: 0.60 },
          { x: 1460, w: 94, h: 345, thr: 0.80 },
        ];
        doms.forEach((d, idx) => {
          const hit = ss(chainK, d.thr, d.thr + 0.16);
          const rot = hit * 0.46;
          if (hit > 0.05) {
            fr.circle(d.x, 680 - d.h * 0.5, 45 + hit * 90, { color: PAL.gold, w: 2, a: (1 - hit) * 0.55 });
          }
          fr.g({ at: [d.x, 680], rot }, () => {
            fr.rect(-d.w / 2, -d.h, d.w, d.h, {
              r: 12, fill: mix(PAL.cardHi, '#2A2110', hit * 0.6), color: mix(PAL.ice, PAL.gold, hit), w: 3, glow: 16 * hit, glowColor: PAL.gold,
            });
          });
          fitText(fr, L.domSteps[idx], d.x, 735, { font: fHead, size: 26, color: hit > 0.2 ? PAL.gold : PAL.sub }, 260);
        });
      });
    }

    /* B15: Resting Beat — Bandura (1977) Self-Efficacy > Raw Talent */
    const w15 = span('B15', 'B15', 0.2, 0.25);
    if (t >= w15.a && t <= w15.b) {
      const ka = fade(t, w15.a, w15.b, 0.35, 0.32);
      const tiltK = E.out3(seg(t, w15.sa + 0.3, w15.sb - 0.4));
      fr.g({ a: ka }, () => {
        fr.text(L.banYear, W / 2, 210, { font: fMono, size: 21, track: 3, color: PAL.ice });
        fitText(fr, L.banTitle, W / 2, 285, { font: fHead, size: 36, color: PAL.gold }, 1600);

        // Visual balance comparison: Self-efficacy outweighs talent
        const ang = -0.14 * tiltK;
        fr.g({ at: [W / 2, 540], rot: ang }, () => {
          fr.line(-440, 0, 440, 0, { w: 5, color: PAL.gold });
          // Left: heavy glowing block
          fr.rect(-560, -130, 440, 118, { r: 18, fill: '#221B0D', color: PAL.gold, w: 3, glow: 20, glowColor: PAL.gold });
          fitText(fr, L.banLeft, -340, -72, { font: fHead, size: 28, color: PAL.gold }, 400);
          // Right: lighter slate block
          fr.rect(180, -100, 340, 90, { r: 16, fill: PAL.card, color: PAL.mute, w: 2 });
          fitText(fr, L.banRight, 350, -56, { font: fBody, size: 25, color: PAL.sub }, 310);
        });
        fr.poly([[W / 2 - 34, 625], [W / 2 + 34, 625], [W / 2, 550]], { fill: PAL.border, color: PAL.gold, w: 2, close: true });
      });
    }

    /* B16: Bandura's 4 Sources of Self-Efficacy (#1 Mastery Experiences) */
    const w16 = span('B16', 'B16', 0.2, 0.25);
    if (t >= w16.a && t <= w16.b) {
      const ka = fade(t, w16.a, w16.b, 0.32, 0.32);
      const barK = E.out3(seg(t, w16.sa, w16.sb - 0.4));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.srcHeader, 1, PAL.gold);

        L.srcBars.forEach((b, idx) => {
          const y = 305 + idx * 124;
          const k = ss(barK, idx * 0.12, 0.45 + idx * 0.12);
          const col = b.win ? PAL.gold : PAL.ice;
          const cardCol = b.win ? '#1D180C' : PAL.card;
          fr.rect(200, y - 46, 1520, 96, {
            r: 16, fill: cardCol, fa: 0.94, color: b.win ? PAL.gold : PAL.border, w: b.win ? 3 : 1.5,
            glow: b.win ? 16 * k : 0, glowColor: PAL.gold,
          });
          fitText(fr, b.label, 235, y - 12, { font: fHead, size: 26, color: b.win ? PAL.gold : PAL.ink, align: 'l' }, 640);
          // Horizontal strength bar
          fr.rect(900, y - 18, 560, 36, { r: 10, fill: '#080C17' });
          fr.rect(900, y - 18, Math.max(18, 560 * b.val * k), 36, {
            r: 10, fill: col, fa: b.win ? 0.95 : 0.45, glow: b.win ? 14 : 0, glowColor: PAL.gold,
          });
          fitText(fr, b.note, 1690, y, { font: fMono, size: 21, color: b.win ? PAL.gold : PAL.mute, align: 'r' }, 210);
        });
      });
    }

    /* B17: Metaphor 2A — Micro-Prime Film Archive */
    const w17 = span('B17', 'B17', 0.2, 0.25);
    if (t >= w17.a && t <= w17.b) {
      const ka = fade(t, w17.a, w17.b, 0.32, 0.32);
      const revK = E.out3(seg(t, w17.sa, w17.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.archHeader, 1, PAL.gold);

        L.reels.forEach((rl, idx) => {
          const rx = 420 + idx * 540;
          const rk = ss(revK, idx * 0.16, 0.45 + idx * 0.16);
          const act = idx === 1 ? 0.85 * rk : 0.45 * rk;
          drawFilmReel(fr, rx, 505, 450, 320, rl.code, rl.title, rl.sub, act, t + idx, rk);
        });
      });
    }

    /* B18: Metaphor 2B — Cueing One Reel + Internal Attribution = Behavioral Anchor */
    const w18 = span('B18', 'B18', 0.2, 0.25);
    if (t >= w18.a && t <= w18.b) {
      const ka = fade(t, w18.a, w18.b, 0.32, 0.32);
      const beamK = E.out3(seg(t, w18.sa + 0.3, w18.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.anchHeader, 1, PAL.gold);

        // Left: Selected Reel + Attribution Switch
        drawFilmReel(fr, 410, 445, 380, 260, L.reels[1].code, L.reels[1].title, L.reels[1].sub, 1, t, 1);

        // Attribution Toggle Box below reel
        fr.rect(220, 610, 380, 96, { r: 16, fill: PAL.card, color: PAL.gold, w: 2 });
        fr.text(L.anchAttrBad, 305, 658, { font: fBody, size: 20, color: PAL.dim });
        fr.rect(405, 626, 180, 64, { r: 12, fill: '#193529', color: PAL.emerald, w: 2 });
        fitText(fr, L.anchAttrGood, 495, 658, { font: fHead, size: 21, color: PAL.emerald }, 168);

        // Projector Beam hitting figure on the right
        fr.poly([[605, 445], [1360, 285], [1360, 715]], {
          fill: PAL.gold, fa: 0.24 * beamK, a: beamK,
        });

        // Figure recharging from dim slate to full prime gold
        const pCol = mix('#64748B', PAL.gold, beamK);
        drawPerson(fr, 1380, 525, 1.85, pCol, 'stand', t, 1, beamK);
        fitText(fr, L.anchPower, 1380, 735, { font: fHead, size: 26, color: PAL.gold, a: beamK }, 540);
      });
    }

    /* B19: Metaphor 1B — Memory Cable Plugs Into Underground Generator (15% -> 100%) */
    const w19 = span('B19', 'B19', 0.2, 0.25);
    if (t >= w19.a && t <= w19.b) {
      const ka = fade(t, w19.a, w19.b, 0.32, 0.35);
      const plugK = E.out3(seg(t, w19.sa, w19.sb - 0.3));
      const pwr = lerp(0.15, 1.0, plugK);
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.plugHeader, 1, PAL.gold);

        // Left: Person + Golden Memory Cable plunging into Generator
        drawPerson(fr, 560, 340, 1.15, mix('#94A3B8', PAL.gold, plugK), 'stand', t, 1, plugK * 0.8);
        fr.line(560, 385, 560, lerp(395, 515, clamp(plugK * 1.6)), {
          w: 7, color: PAL.gold, glow: 18, glowColor: PAL.gold,
        });
        drawGenerator(fr, 560, 625, 108, pwr, t, 1);

        // Right: Brain Mode Meter flipping Threat -> Prime Drive
        fr.rect(920, 310, 760, 390, { r: 22, fill: PAL.card, fa: 0.95, color: mix(PAL.rose, PAL.emerald, plugK), w: 2.5 });
        fr.text(L.plugThreat, 1080, 390, { font: fHead, size: 26, color: mix(PAL.rose, PAL.dim, plugK) });
        fitText(fr, L.plugPrime, 1510, 390, { font: fHead, size: 28, color: mix(PAL.dim, PAL.emerald, plugK) }, 320);

        // Slider track
        fr.rect(990, 465, 620, 44, { r: 22, fill: '#080C17', color: PAL.border, w: 2 });
        const knobX = lerp(1035, 1565, plugK);
        fr.rect(998, 473, knobX - 998, 28, { r: 14, fill: mix(PAL.rose, PAL.emerald, plugK), glow: 14, glowColor: PAL.emerald });
        fr.circle(knobX, 487, 26, { fill: PAL.ink, color: PAL.gold, w: 4 });
        fr.text(`${Math.round(pwr * 100)}%`, 1300, 610, {
          font: 'latinm', size: 84, color: mix(PAL.rose, PAL.gold, plugK), glow: 16, glowColor: PAL.gold,
        });
      });
    }
  }

  /* ---------- Act IV: Three-Step Low-Cost Reactivation Loop (B20 - B23) ---------- */
  function drawActFourSteps(fr, t) {
    /* B20: Overview of 3 Switches */
    const w20 = span('B20', 'B20', 0.2, 0.25);
    if (t >= w20.a && t <= w20.b) {
      const ka = fade(t, w20.a, w20.b, 0.32, 0.32);
      const revK = E.out3(seg(t, w20.sa, w20.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.loopHeader, 1, PAL.gold);

        L.steps.forEach((st, idx) => {
          const sx = 420 + idx * 540;
          const sk = ss(revK, idx * 0.16, 0.45 + idx * 0.16);
          fr.g({ at: [sx, 505], a: sk }, () => {
            fr.rect(-225, -165, 450, 330, { r: 22, fill: PAL.card, fa: 0.95, color: PAL.gold, w: 2.5 });
            fr.circle(0, -82, 36, { fill: '#221B0D', color: PAL.gold, w: 2.5 });
            fr.text(st.no, 0, -82, { font: fMono, size: 28, color: PAL.gold });
            fitText(fr, st.title, 0, 10, { font: fHead, size: 36, color: PAL.ink }, 400);
            fitText(fr, st.sub, 0, 76, { font: fBody, size: 24, color: PAL.sub }, 400);
          });
        });
      });
    }

    /* B21: Step 1 — Clear Future Noise, Lock One True Goal */
    const w21 = span('B21', 'B21', 0.2, 0.25);
    if (t >= w21.a && t <= w21.b) {
      const ka = fade(t, w21.a, w21.b, 0.32, 0.32);
      const clearK = E.out3(seg(t, w21.sa, w21.sb - 0.3));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.s1Header, 1, PAL.gold);

        // Sweeping away floating anxiety cards
        L.s1Noise.forEach((nz, i) => {
          const ox = lerp(360 + i * 560, (i - 1) * 900 + W / 2, clearK);
          const oy = 320 + (i % 2) * 140 - clearK * 110;
          fr.g({ at: [ox, oy], a: 1 - clearK }, () => {
            fr.rect(-180, -44, 360, 88, { r: 14, fill: '#201018', color: PAL.rose, w: 2 });
            fitText(fr, nz, 0, 0, { font: fBody, size: 24, color: PAL.rose }, 320);
          });
        });

        // Center: Compass locking onto True Goal card
        drawCompass(fr, 540, 520, 118, lerp(-1.2, Math.PI / 2, clearK), clearK, 1);
        fr.line(675, 520, lerp(675, 920, clearK), 520, { w: 5, color: PAL.gold, glow: 14, glowColor: PAL.gold });
        fr.rect(930, 415, 680, 210, { r: 22, fill: '#1C170D', color: PAL.gold, w: 3, glow: 18 * clearK, glowColor: PAL.gold });
        fitText(fr, L.s1Goal, 1270, 520, { font: fHead, size: 32, color: PAL.gold }, 620);
      });
    }

    /* B22: Step 2 — 10s Micro-Prime Recall & Steady Breath */
    const w22 = span('B22', 'B22', 0.2, 0.25);
    if (t >= w22.a && t <= w22.b) {
      const ka = fade(t, w22.a, w22.b, 0.32, 0.32);
      const recallK = seg(t, w22.sa, w22.sb - 0.2);
      const secLeft = Math.max(0, Math.ceil(10 * (1 - recallK)));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.s2Header, 1, PAL.gold);

        // Left: 10s Countdown Ring
        const rx = 500, ry = 490;
        fr.circle(rx, ry, 126, { fill: PAL.card, color: PAL.border, w: 6 });
        fr.arc(rx, ry, 126, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * recallK, {
          color: PAL.gold, w: 9, glow: 16, glowColor: PAL.gold,
        });
        fr.text(`${secLeft}s`, rx, ry, { font: 'latinm', size: 78, color: PAL.gold });

        // Right: Selected Reel + Smooth Breathing Wave
        drawFilmReel(fr, 1180, 405, 560, 300, L.reels[1].code, L.reels[1].title, L.reels[1].sub, 0.9, t, 1);

        const wavePts = [];
        for (let i = 0; i <= 50; i++) {
          const wx = lerp(900, 1460, i / 50);
          const wy = 635 + Math.sin(i * 0.25 - t * 2.5) * 26;
          wavePts.push([wx, wy]);
        }
        fr.poly(wavePts, { color: PAL.emerald, w: 4, glow: 12, glowColor: PAL.emerald });
        fitText(fr, L.s2Breath, 1180, 715, { font: fBody, size: 25, color: PAL.emerald }, 580);
      });
    }

    /* B23: Metaphor 4B — Step 3: Compass Morphs Into Ignition Key & Fires Engine */
    const w23 = span('B23', 'B23', 0.2, 0.25);
    if (t >= w23.a && t <= w23.b) {
      const ka = fade(t, w23.a, w23.b, 0.32, 0.35);
      const ignK = E.out3(seg(t, w23.sa, w23.sb - 0.2));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.s3Header, 1, PAL.gold);

        // Ignition Lock Housing (drawn first with clear keyhole slot)
        const lockCol = ignK > 0.6 ? PAL.emerald : PAL.gold;
        fr.circle(960, 490, 92, { fill: PAL.cardHi, color: lockCol, w: 4, glow: 22 * ignK, glowColor: lockCol });
        fr.g({ at: [960, 490], rot: ss(ignK, 0.55, 0.78) * (Math.PI / 2) }, () => {
          fr.rect(-46, -12, 92, 24, { r: 8, fill: '#060A14', color: lockCol, w: 1.5, a: 0.85 });
        });
        if (ignK > 0.6) {
          const waveR = 92 + (ignK - 0.6) * 450;
          fr.circle(960, 490, waveR, { color: PAL.gold, w: 3, a: (1 - ignK) * 2.0 });
        }

        // Compass fading into Key moving right into keyhole
        if (ignK < 0.45) {
          drawCompass(fr, 440, 490, 108, 0, 1, 1 - ignK / 0.45);
        }
        const keyX = lerp(460, 915, clamp(ignK / 0.55));
        const keyRot = ss(ignK, 0.55, 0.78) * (Math.PI / 2);
        drawKey(fr, keyX, 490, 1.35, keyRot, PAL.gold, clamp(ignK * 2.2));

        // Right: Energized Figure Striding Out
        const strideX = lerp(1320, 1490, ss(ignK, 0.55, 1.0));
        drawPerson(fr, strideX, 490, 1.65, PAL.gold, 'stride', t, 1, ss(ignK, 0.45, 0.9));
        fitText(fr, L.s3Quote, W / 2, 725, { font: fHead, size: 28, color: PAL.gold, a: ss(ignK, 0.4, 0.85) }, 1400);
      });
    }
  }

  /* ---------- Act V: Key Punchline + Loop Closure (B24 - B26) ---------- */
  function drawActFiveClosure(fr, t) {
    /* B24: Resting Beat — Live Arsenal Punchline */
    const w24 = span('B24', 'B24', 0.2, 0.25);
    if (t >= w24.a && t <= w24.b) {
      const ka = fade(t, w24.a, w24.b, 0.38, 0.35);
      fr.g({ a: ka }, () => {
        fr.glow(W / 2, 460, 420, PAL.gold, 0.14);
        fr.text(L.punchTag, W / 2, 315, { font: fMono, size: 22, track: 4, color: PAL.ice });
        fitText(fr, L.punchTitle, W / 2, 445, { font: fHead, size: 46, color: PAL.gold, glow: 14, glowColor: PAL.gold, glowA: 0.3 }, 1560);
        fr.line(W / 2 - 340, 515, W / 2 + 340, 515, { w: 1.5, color: PAL.gold, a: 0.4 });
        fitText(fr, L.punchSub, W / 2, 580, { font: fBody, size: 28, color: PAL.sub }, 1400);
      });
    }

    /* B25: Loop Closure — Back to Opening Threshold Door, Now Fog Clears & Doors Open! */
    const w25 = span('B25', 'B25', 0.2, 0.25);
    if (t >= w25.a && t <= w25.b) {
      const ka = fade(t, w25.a, w25.b, 0.35, 0.35);
      const openK = E.out3(seg(t, w25.sa, w25.sb - 0.25));
      fr.g({ a: ka }, () => {
        drawStageHeader(fr, L.closeHeader, 1, PAL.gold);

        fr.line(220, 665, 1700, 665, { w: 2.5, color: PAL.gold, a: 0.65 });
        // Underground 100% Generator glowing beneath figure
        drawGenerator(fr, 620, 745, 62, 1.0, t, 0.95);
        fr.line(620, 682, 620, 635, { w: 6, color: PAL.gold, glow: 14, glowColor: PAL.gold });

        // Tall Golden Figure striding toward wide-open doorway
        const fx = lerp(620, 880, openK);
        drawPerson(fr, fx, 595, 1.55, PAL.gold, 'stride', t, 1, 1.0);
        drawDoorway(fr, 1180, 440, 340, 450, openK, PAL.gold, 1);
        fitText(fr, L.closeDoor, 1180, 735, { font: fMono, size: 22, color: PAL.emerald, a: openK }, 540);
      });
    }

    /* B26: Final Rule Card with Soft Open Door Backdrop */
    const w26 = span('B26', 'B26', 0.2, 0.0);
    if (t >= w26.a) {
      const ka = fade(t, w26.a, DUR, 0.45, 0.65);
      const cardK = E.out3(seg(t, w26.sa + 0.25, w26.sa + 2.1));
      fr.g({ a: ka }, () => {
        fr.g({ a: 0.24 }, () => {
          drawDoorway(fr, W / 2, 470, 460, 560, 1, PAL.gold, 1);
        });
        const pulse = mix(PAL.gold, PAL.ice, 0.35 + 0.35 * Math.sin((t * Math.PI) / BEAT));
        K.ruleCard(fr, W / 2, 470, 1480, 290, L.endTitle, L.endSub, {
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
      exportZh: '别再向外寻找安全感了_唤醒你身体里的全盛姿态',
      exportEn: 'Stop Doubting Yourself - How to Unlock Your Prime State From Past Wins',
    },
    draw(fr, t) {
      VStyles.apply(fr, PROFILE, t);

      /* Mandatory Dual-Corner Catpedia Watermark & Chapter HUD */
      K.watermark(fr, null, 0.85, { lang: LANG });
      K.chapterMark(fr, t, L.marks, DUR);

      if (t <= bt('B04').b + 0.4) drawActOneHook(fr, t);
      if (t >= bt('B05').a - 0.4 && t <= bt('B10').b + 0.4) drawActTwoDirection(fr, t);
      if (t >= bt('B11').a - 0.4 && t <= bt('B19').b + 0.4) drawActThreeScience(fr, t);
      if (t >= bt('B20').a - 0.4 && t <= bt('B23').b + 0.4) drawActFourSteps(fr, t);
      if (t >= bt('B24').a - 0.4) drawActFiveClosure(fr, t);

      /* Timeline-locked Event SFX (automatically matches both ZH & EN durations) */
      fr.sfx(0.4, 'chord', { root: 0, gain: 0.65 });
      fr.sfx(bt('B02').a + 0.5, 'tock', { pitch: 0, gain: 0.55 });
      fr.sfx(bt('B03').a, 'bloom', { root: 2, gain: 0.82 });
      fr.sfx(bt('B04').a + 0.8, 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bt('B06').a + 0.8, 'thud', { gain: 0.72 });
      fr.sfx(bt('B07').a + 0.5, 'bloom', { root: 1, gain: 0.65 });
      fr.sfx(bt('B09').a + 0.6, 'shimmer', { gain: 0.78 });
      fr.sfx(bt('B10').a, 'rise', { gain: 0.65 });
      fr.sfx(bt('B12').a, 'bloom', { root: 1, gain: 0.75 });
      fr.sfx(bt('B13').a + 0.4, 'shimmer', { gain: 0.7 });
      fr.sfx(bt('B14').a + 0.4, 'tick', { pitch: 0, gain: 0.6 });
      fr.sfx(bt('B14').a + 1.5, 'rise', { gain: 0.72 });
      fr.sfx(bt('B15').a, 'bloom', { root: 2, gain: 0.75 });
      fr.sfx(bt('B16').a + 0.3, 'shimmer', { gain: 0.72 });
      fr.sfx(bt('B17').a, 'tick', { pitch: 1, gain: 0.58 });
      fr.sfx(bt('B18').a + 0.5, 'shimmer', { gain: 0.8 });
      fr.sfx(bt('B19').a + 0.4, 'bloom', { root: 2, gain: 0.85 });
      fr.sfx(bt('B21').a + 0.3, 'tick', { pitch: 1, gain: 0.6 });
      fr.sfx(bt('B22').a + 0.3, 'shimmer', { gain: 0.72 });
      fr.sfx(bt('B23').a + 0.8, 'bloom', { root: 2, gain: 0.85 });
      fr.sfx(bt('B24').a, 'soft', { gain: 0.68 });
      fr.sfx(bt('B25').a + 0.4, 'shimmer', { gain: 0.82 });
      fr.sfx(bt('B26').a, 'bloom', { root: 2, gain: 0.88 });

      /* Bilingual Dual-Line Subtitles */
      K.subs(fr, t, SUBS, 'night', { lang: LANG });
    },
  });
})();
