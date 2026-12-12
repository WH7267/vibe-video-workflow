/* 《搭便车效应》(经济学生活化系列 06 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '五人小组作业，为什么最后总只有一个人{!熬夜爆肝}？', en: 'In a five-person group project, why does only one person {!pull the all-nighter}?' },
    { id: 'B02', a: 4.15, b: 10.00, zh: '四个队友全程只回“收到，辛苦了”，交作业却全员拿一样{满分}。', en: 'Four teammates just type "Thanks!", yet everyone gets the exact {same grade}.' },
    { id: 'B03', a: 10.25, b: 15.80, zh: '人越多越容易摆烂，经济学把这个集体毒药叫{搭便车效应}。', en: 'Bigger groups slack harder: {Free-Rider Problem}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('五人小组一条船', '5-Person Project Boat') },
    { t: bt('B03').a, no: '02', zh: L('搭便车效应', 'Free-Rider Problem') },
    { t: bt('B04').a, no: '03', zh: L('合租公共厨房瘫痪', 'Shared Kitchen Chaos') },
    { t: bt('B07').a, no: '04', zh: L('海边灯塔死结', 'Lighthouse Deadlock') },
    { t: bt('B12').a, no: '05', zh: L('拆清署名破局', 'Clear Ownership') },
  ];

  /* Scene 1 (B01): Large 5-seat Boat with 1 active golden rower + 4 idle seats */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.5));
    const oarAng = Math.sin(t * 5.2) * 0.45;
    fr.g({ a }, () => {
      fr.text(L('5 人协作小船 · 真实出力分布', '5-Person Group Boat · Actual Effort'), W / 2, 215, { font: 'serifm', size: 34, color: PAL.dim });
      fr.poly([[320, 480], [1600, 480], [1500, 545], [420, 545]], { close: true, color: PAL.goldLo, w: 2.5, fill: '#150E08' });
      const x1 = 480;
      K.giltCoin(fr, x1, 405, 48, { a });
      fr.text(L('1 号', '#1'), x1, 407, { font: 'serifm', size: 28, color: '#2B1D0A' });
      fr.g({ at: [x1, 460], rot: oarAng }, () => {
        fr.line(0, 0, -34, 120, { w: 5, color: PAL.goldHi, glow: 14, glowColor: PAL.gold });
      });
      fr.text(L('熬夜爆肝', 'All-Nighter'), x1, 320, { font: 'serifm', size: isEn ? 26 : 30, color: PAL.goldHi });

      for (let i = 1; i < 5; i++) {
        const xi = 480 + i * 240;
        fr.circle(xi, 405, 40, { color: PAL.faint, w: 2, fill: '#0E0A07', a: k });
        fr.text(L('划水', 'Idle'), xi, 406, { font: 'serifr', size: isEn ? 22 : 24, color: PAL.mute, a: k });
      }
      fr.text(L('一人拼命划桨 · 四人躺平乘凉', 'One Person Rows · Four Coast for Free'), W / 2, 650, { font: 'serifm', size: 34, color: PAL.red, a: ss(t, b01.a + 1.1, b01.a + 2.1) });
    });
  }

  /* Scene 2 (B02): 5 identical 100-score seals with corrected punctuation "收到，辛苦了" */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const stampK = ss(lt, 1.4, 2.6);
    fr.g({ a }, () => {
      fr.text(L('最终成绩单 · 全员拿一模一样的满分', 'Final Grade · Everyone Collects the Same 100'), W / 2, 200, { font: 'serifm', size: 34, color: PAL.dim });
      for (let i = 0; i < 5; i++) {
        const cx = 360 + i * 300;
        const isWorker = i === 0;
        fr.text(isWorker ? L('熬夜写完', 'All-Nighter') : L('“收到，辛苦了”', '"Thanks!"'), cx, 325, {
          font: 'serifm', size: isEn ? 24 : 28, color: isWorker ? PAL.goldHi : PAL.dim,
        });
        fr.line(cx, 360, cx, 420, { w: 1.5, color: PAL.faint });
        K.nakedMetric(fr, cx, 540, '100', isWorker ? L('满分', 'Earned 100') : L('躺赢满分', 'Free 100'), {
          size: 96, labelSize: 26, color: isWorker ? PAL.goldHi : PAL.red, accent: isWorker ? PAL.gold : PAL.red, a: 1,
        });
      }
      if (stampK > 0.02) {
        K.stampSeal(fr, 1540, 260, L(['集', '体', '不', '公'], ['FR', 'EE']), stampK, { hw: 38 });
      }
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'FREE-RIDER PROBLEM';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · PUBLIC GOODS',
      zh: L('搭便车效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 162,
      track: isEn ? 6 : 22,
      tag: L('当偷懒没有代价 · 努力就会变成惩罚', 'Zero-Cost Slacking Punishes Effort'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'The Logic of Collective Action (1965)', L('曼瑟·奥尔森', 'Mancur Olson'), 'FREE-RIDER PROBLEM', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B06): Shared Kitchen Sink Collapse with Stacked Dishes */
  function drawB04to06(fr, t, a, b04, b05, b06) {
    const kFree = ss(t, b05.a, b05.a + 1.2);
    const kCrash = ss(t, b06.a, b06.a + 1.4);
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 620, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 455, L('-20 分钟', '-20 min'), L('主动洗碗者的个人付出', 'Personal Cost to Wash Dishes'), {
        size: 102, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('亏', '-'), a,
      });
      if (kFree > 0.02) {
        K.nakedMetric(fr, 1380, 455, L('0 分钟', '0 min'), L('不洗碗者照样用干净盘子', 'Slacker Uses Clean Plates Too'), {
          size: 102, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('蹭', '+'), a: kFree,
        });
      }
      if (kCrash > 0.02) {
        fr.text(L('勤快人寒心罢工 → 公共水槽瞬间堆满崩溃', 'Neat Roommates Quit → Shared Sink Collapses'), W / 2, 680, {
          font: 'serifm', size: 34, color: PAL.red, a: kCrash, glow: 12, glowColor: PAL.red,
        });
      }
    });
  }

  /* Scene 5 (B07-B11): Coastal Lighthouse & Waiting Ships Deadlock */
  function drawB07to11(fr, t, a, b07, b09, b10, b11) {
    const beamK = ss(t, b09.a, b10.b);
    const deadlockK = ss(t, b11.a, b11.a + 1.0);
    const sweep = Math.sin(t * 1.4) * 0.25;

    fr.g({ a }, () => {
      K.citation(fr, 'Mancur Olson (1965) · Public Goods', L('灯塔经济学悖论', 'Lighthouse Paradox'), 'NON-EXCLUDABLE LIGHT', a);
      fr.text(deadlockK > 0.3
        ? L('每艘船都想等别人出钱自己蹭光 → 结果没人肯造灯塔', 'Every Captain Waits for Others to Pay → Zero Lighthouses Built')
        : L('奥尔森《集体行动的逻辑》：凡成果平分且偷懒零惩罚', 'Olson (1965): Equal Rewards + Zero Penalty = Contagious Slacking'),
        W / 2, 195, { font: 'serifm', size: isEn ? 26 : 30, color: deadlockK > 0.3 ? PAL.red : PAL.goldHi });

      // Lighthouse silhouette on left island
      const lx = 500, ly = 560;
      fr.poly([[lx - 90, ly], [lx + 90, ly], [lx + 55, ly - 24], [lx - 55, ly - 24]], { close: true, fill: '#2B1D0A', color: PAL.goldLo, w: 2 });
      fr.poly([[lx - 32, ly - 24], [lx + 32, ly - 24], [lx + 20, ly - 240], [lx - 20, ly - 240]], { close: true, fill: '#1A1108', color: PAL.gold, w: 2.5 });
      fr.circle(lx, ly - 260, 22, { fill: deadlockK > 0.5 ? '#26140D' : PAL.goldHi, color: PAL.gold, w: 2, glow: deadlockK > 0.5 ? 0 : 20, glowColor: PAL.gold });

      // Sweeping lighthouse rays (dim out at B11 deadlock)
      const rayA = (1 - deadlockK * 0.85) * 0.28 * beamK;
      if (rayA > 0.01) {
        fr.g({ at: [lx + 20, ly - 260], rot: sweep }, () => {
          fr.poly([[0, 0], [880, -140], [880, 140]], { close: true, fill: PAL.goldHi, fa: rayA });
        });
      }

      // 3 Merchant Ships floating on waves right side
      for (let i = 0; i < 3; i++) {
        const sx = 980 + i * 250;
        const sy = 525 + Math.sin(t * 2 + i) * 6;
        fr.poly([[sx - 68, sy], [sx + 68, sy], [sx + 48, sy + 32], [sx - 48, sy + 32]], { close: true, fill: '#140E09', color: PAL.dim, w: 2 });
        fr.line(sx, sy, sx, sy - 64, { w: 2.5, color: PAL.dim });
        fr.poly([[sx, sy - 62], [sx + 42, sy - 30], [sx, sy - 20]], { close: true, fill: PAL.faint, color: PAL.goldLo, w: 1.5 });
        fr.text(L('等别人出钱', 'Let Others Pay'), sx, sy + 64, { font: 'serifr', size: isEn ? 20 : 22, color: PAL.red, a: 0.4 + 0.6 * deadlockK });
      }
      if (deadlockK > 0.4) {
        K.stampSeal(fr, 1520, 275, L(['公', '共', '失', '灵'], ['FA', 'IL']), (deadlockK - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  /* Scene 6 (B12-B16): Effort-as-Punishment vs Signed Ownership Rules */
  function drawB12to16(fr, t, a, b12, b15, b16) {
    const fixK = ss(t, b15.a, b16.a + 1.0);
    fr.g({ a }, () => {
      fr.text(fixK > 0.35
        ? L('打破搭便车唯一解法：任务署名 · 贡献匹配红利', 'Fix: Assign Clear Ownership · Match Rewards to Output')
        : L('当偷懒不用付出代价，努力就会变成一种惩罚', 'When Slacking Costs Nothing, Effort Becomes a Punishment'),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });
      fr.line(W / 2, 250, W / 2, 680, { w: 1.4, color: PAL.faint });

      K.nakedMetric(fr, 540, 470, L('靠觉悟', 'Rely on Guilt'), L('大锅饭平均主义 → 集体摆烂', 'Equal split regardless of work → Apathy'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 84, labelSize: 26, color: PAL.red, accent: PAL.red, badge: L('旧', '-'),
      });
      K.nakedMetric(fr, 1380, 470, L('拆清署名', 'Clear Ownership'), L('谁干活谁享红利 · 不出力就出局', 'Reward follows real output'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 84, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, badge: L('破', '+'), a: 0.4 + 0.6 * fixK,
      });
      if (fixK > 0.5) {
        K.stampSeal(fr, 1530, 260, L(['权', '责', '对', '等'], ['FA', 'IR']), (fixK - 0.5) * 2, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '搭便车效应',
      enTitle: 'The Free-Rider Problem',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '搭便车效应',
      exportEn: 'Free_Rider_Problem',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b07 = bt('B07'), b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11');
      const b12 = bt('B12'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b07.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b07.a - 0.15, b12.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b12.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to06(fr, t, a4, b04, b05, b06);
      if (a5 > 0.01) drawB07to11(fr, t, a5, b07, b09, b10, b11);
      if (a6 > 0.01) drawB12to16(fr, t, a6, b12, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 1.4, 'stamp', { gain: 0.7 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a, 'thud', { gain: 0.7 });
      fr.sfx(b11.a, 'stamp', { gain: 0.7 });
      fr.sfx(b16.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
