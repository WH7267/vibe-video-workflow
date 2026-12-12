/* 《彼得定律》(14 大定律系列 03 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '为什么全公司卖货最牛的销冠，一升成销售总监业绩就{!崩}？', en: 'Why does the #1 salesperson {!crash} the moment they become sales director?' },
    { id: 'B02', a: 4.35, b: 10.20, zh: '写代码最快的技术大神当主管后天天崩溃，连很多大领导看起来都{!很平庸}。', en: 'Star coders burn out as managers—and many big bosses seem {!bad at their jobs}.' },
    { id: 'B03', a: 10.45, b: 15.80, zh: '职场用你过去的本事推你去不擅长的坑，这残酷规律叫{彼得定律}。', en: 'Promoted into roles you can’t handle: {The Peter Principle}.', big: 1 },
    { id: 'B04', a: 16.05, b: 21.40, zh: '1969 年，心理学家劳伦斯·彼得揭穿了这个{层级制度的死穴}。', en: 'In 1969, Laurence Peter exposed this {flaw of hierarchies}.' },
    { id: 'B05', a: 21.65, b: 27.60, zh: '只要你在当前岗位干得漂亮，系统唯一奖励就是把你{往上一级提}。', en: 'Shine in your current job, and the system pushes you {one rung higher}.' },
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
    { t: 0,           no: '01', zh: L('销冠变总监崩溃', 'Top Rep Crashes') },
    { t: bt('B03').a, no: '02', zh: L('彼得定律', 'The Peter Principle') },
    { t: bt('B04').a, no: '03', zh: L('逐级晋升直到卡死', 'Stuck at Limit') },
    { t: bt('B09').a, no: '04', zh: L('游泳冠军走钢丝', 'Swimmer on Tightrope') },
    { t: bt('B15').a, no: '05', zh: L('专家与管理双通道', 'Dual Career Tracks') },
  ];

  /* Scene 1 (B01): #1 Sales Badge climbs to Director step -> performance crashes */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.3, b01.a + 2.0));
    fr.g({ a }, () => {
      fr.line(480, 565, 860, 565, { w: 2.5, color: PAL.gold });
      fr.line(860, 565, 860, 425, { w: 2.5, color: PAL.gold });
      fr.line(860, 425, 1440, 425, { w: 2.5, color: PAL.red });
      fr.text(L('个人销冠岗位', '#1 Sales Rep'), 670, 602, { font: 'serifm', size: 26, color: PAL.goldHi });
      fr.text(L('销售总监岗位', 'Sales Director'), 1150, 462, { font: 'serifm', size: 26, color: PAL.red });

      const cx = lerp(670, 1100, k);
      const cy = k < 0.45 ? 498 : lerp(498, 358, (k - 0.45) / 0.55);
      K.giltCoin(fr, cx, cy, 48, { a });
      fr.text(L('销冠', '#1'), cx, cy + 2, { font: isEn ? 'mono' : 'serifm', size: 24, color: '#2B1D0A' });
      if (k > 0.65) {
        K.nakedMetric(fr, 1340, 315, L('业绩骤降', 'Crash!'), L('个人卖货 ≠ 带领团队', 'Closing Deals ≠ Leading Teams'), { font: isEn ? 'latinm' : 'latinl', size: isEn ? 72 : 104, labelSize: isEn ? 22 : 24, color: PAL.red, accent: PAL.red, a: (k - 0.65) / 0.35 });
      }
    });
  }

  /* Scene 2 (B02): Star coder pushed into endless meeting grid */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = E.out3(seg(lt, 0.3, 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 230, W / 2, 650, { w: 1.2, color: PAL.faint });
      K.nakedMetric(fr, W / 2 - 330, 430, L('写代码 S+', 'Coding S+'), L('个人专业产出极致高效', 'Peak Individual Craft'), { font: isEn ? 'latinm' : 'latinl', size: isEn ? 78 : 104, color: PAL.goldHi, accent: PAL.gold, badge: L('专', '+'), a });
      K.nakedMetric(fr, W / 2 + 330, 430, L('开会管理 ✕', 'Meetings ✕'), L('硬塞进陌生赛道 → 领导变平庸', 'Wrong Track → Burnout Boss'), { font: isEn ? 'latinm' : 'latinl', size: isEn ? 78 : 104, color: PAL.red, accent: PAL.red, badge: L('错', '!'), a: k });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'PETER PRINCIPLE';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · HIERARCHY PARADOX',
      zh: L('彼得定律', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 26,
      tag: L('用你过去的本事 · 把你推向最不胜任的坑', 'Promoted to Your Level of Incompetence'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Peter Principle (1969)', L('劳伦斯·彼得', 'Laurence J. Peter'), 'LEVEL OF INCOMPETENCE', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): Stepwise promotion ladder stalling at Incompetence Ceiling */
  function drawB04to08(fr, t, a, b04, b05, b07, b08) {
    const climb = clamp((t - b05.a) / Math.max(2, b07.b - b05.a), 0, 1);
    const step = Math.min(3, Math.floor(climb * 3.8));
    const labels = isEn ? ['Junior ✓', 'Senior ✓', 'Manager ✓', 'Director ✕'] : ['初级专员 ✓', '资深骨干 ✓', '团队主管 ✓', '总监上限 ✕'];
    fr.g({ a }, () => {
      K.citation(fr, 'Peter & Hull (1969) · Organizational Hierarchy', L('组织晋升天花板', 'Promotion Ceiling'), 'STUCK AT INCOMPETENCE', a);
      fr.text(L('表现优异就往上一级推，直到所有人卡在“刚好不胜任”的位置', 'Promoted Until Everyone Sticks Where They Struggle'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });
      for (let i = 0; i < 4; i++) {
        const x = 480 + i * 280;
        const y = 575 - i * 82;
        const isStuck = i === 3;
        const lit = i <= step;
        const col = isStuck ? PAL.red : (lit ? PAL.goldHi : PAL.faint);
        fr.line(x - 95, y, x + 95, y, { w: 4, color: col });
        fr.text(labels[i], x, y - 36, { font: 'serifm', size: 26, color: col });
      }
      if (step >= 3) {
        K.stampSeal(fr, 1440, 265, L(['卡', '在', '瓶', '颈'], ['ST', 'OP']), ss(t, b07.a, b07.a + 0.9), { hw: 36 });
      }
    });
  }

  /* Scene 5 (B09-B12): Swimmer dragged onto High-Wire Tightrope + Peter Pseudo-Progress */
  function drawB09to12(fr, t, a, b09, b10, b11, b12) {
    const sway = Math.sin(t * 3.4) * 18;
    const wireK = ss(t, b10.a, b10.b);
    const meetK = ss(t, b11.a, b12.b);
    fr.g({ a }, () => {
      fr.text(L('“自己把活干好” vs “带团队管好人” · 完全是两套系统', '"Doing the Craft" vs. "Leading a Team" · Different Skills'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.red });

      // Left: Swimmer inside calm wavy lane (Peak Zone)
      fr.line(310, 480, 770, 480, { w: 2, color: PAL.gold });
      fr.arc(540, 455, 65, Math.PI, 0, { w: 3, color: PAL.goldHi });
      fr.text(L('泳池水里 · 绝对冠军', 'In the Pool · Champion'), 540, 560, { font: 'serifm', size: 28, color: PAL.goldHi });

      // Right: Forced onto shaky tightrope (High-Wire Wobble)
      fr.line(1060, 455, 1620, 455, { w: 2.5, color: PAL.red, dash: [8, 6] });
      fr.line(1240, 405 + sway, 1440, 405 - sway, { w: 5, color: PAL.red });
      fr.circle(1340, 405, 22, { color: PAL.red, fill: '#220B07', w: 2.5 });
      fr.text(meetK > 0.3 ? L('靠堆砌无尽会议掩盖慌张', 'Masking Doubt With Endless Meetings') : L('被强行拖上高空走钢丝', 'Forced Onto a High Tightrope'), 1340, 560, { font: 'serifm', size: isEn ? 25 : 28, color: PAL.red, a: 0.4 + 0.6 * wireK });
    });
  }

  /* Scene 6 (B13-B16): Dual Career Tracks (Specialist vs Management) */
  function drawB13to16(fr, t, a, b13, b15, b16) {
    const forkK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * forkK);
      fr.text(L('升职不是对过去的奖赏，而是对全新能力的考验', "Promotion Isn't a Trophy · It's a New Skill Test"), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      fr.line(W / 2, 240, W / 2, 660, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 560, 470, L('专家通道', 'Specialist'), L('持续深耕核心真本事 · 越做越值钱', 'Deepen Core Craft · Zone of Genius'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: isEn ? 24 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('专', '+'), a,
      });
      K.nakedMetric(fr, 1360, 470, L('管理通道', 'Management'), L('只适合真正热爱带人与协调的系统型选手', 'Only for Those Who Love Leading Systems'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 78, labelSize: isEn ? 24 : 28, color: PAL.dim, accent: PAL.dim, badge: L('管', '%'), a: 0.4 + 0.6 * forkK,
      });
      if (forkK > 0.3) {
        K.stampSeal(fr, 1525, 265, L(['能', '力', '边', '界'], ['ZO', 'NE']), (forkK - 0.3) / 0.7, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '彼得定律',
      enTitle: 'The Peter Principle',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '彼得定律',
      exportEn: 'Peter_Principle',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b07 = bt('B07'), b08 = bt('B08');
      const b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b12 = bt('B12');
      const b13 = bt('B13'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b09.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b09.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to08(fr, t, a4, b04, b05, b07, b08);
      if (a5 > 0.01) drawB09to12(fr, t, a5, b09, b10, b11, b12);
      if (a6 > 0.01) drawB13to16(fr, t, a6, b13, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b07.a, 'tock', { gain: 0.65 });
      fr.sfx(b10.a, 'thud', { gain: 0.65 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
