/* 《鳄鱼法则》(14 大定律系列 06 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.80, zh: '被鳄鱼死死咬住一只脚时，越用手救为什么{!死得越快}？', en: 'When an alligator clamps your foot, why does {!prying with hands} kill faster?' },
    { id: 'B02', a: 4.05, b: 10.20, zh: '你一伸手去掰它的嘴，它就会一口把你的手也咬住；越挣扎被吞掉的越多。', en: 'Reach in to pry its jaws, and it grabs your hands too—losing even more.' },
    { id: 'B03', a: 10.45, b: 15.20, zh: '交易界把这唯一保命的止损铁律，叫做{鳄鱼法则}。', en: 'Traders call this survival cut-loss rule {The Alligator Principle}.', big: 1 },
    { id: 'B04', a: 15.45, b: 21.40, zh: '无数人炒股套牢硬扛、烂生意加码砸钱，甚至在痛苦关系里耗尽青春，', en: 'People hold crashing stocks, pour cash into failing bets, or stay in toxic ties,' },
    { id: 'B05', a: 21.65, b: 25.80, zh: '全都是因为舍不得放弃那只已经被咬住的{!“脚”}。', en: 'all because they refuse to sacrifice the {!trapped foot}.' },
    { id: 'B06', a: 26.05, b: 32.00, zh: '看一组数学：如果亏掉 {50%}，你得赚回 {!100%} 才能回本。', en: 'Look at the math: lose {50%}, and you need {!+100%} to break even.' },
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
    { t: 0,           no: '01', zh: L('咬住脚的危机', 'Trapped Foot') },
    { t: bt('B03').a, no: '02', zh: L('鳄鱼法则', 'Alligator Principle') },
    { t: bt('B04').a, no: '03', zh: L('止损非对称数学', 'Asymmetric Loss') },
    { t: bt('B08').a, no: '04', zh: L('2.5 倍损失厌恶', '2.5x Loss Aversion') },
    { t: bt('B14').a, no: '05', zh: L('事前止损红线', 'Pre-Set Stop Line') },
  ];

  /* Scene 1 (B01): Giant Toothed Alligator Clamping Right Boot/Foot */
  function drawB01(fr, t, a, b01) {
    const bite = E.out3(seg(t, b01.a + 0.25, b01.a + 1.45));
    fr.g({ a }, () => {
      K.alligatorBite(fr, 660, 470, 1.45, bite, 0, { color: PAL.red, a });
      fr.text(L('已死死咬住右脚', 'Right Foot Clamped'), 775, 250, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi, a: bite });
      fr.line(775, 275, 775, 318, { w: 2, color: PAL.gold, a: bite });
      K.nakedMetric(fr, 1380, 490, L('别伸手', "Don't Pry!"), L('伸手去救 → 只会连手一起咬住', 'Reach In → Lose Your Hands Too'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 78 : 102, labelSize: isEn ? 25 : 28, color: PAL.red, accent: PAL.red, badge: L('危', '!'), a: bite,
      });
    });
  }

  /* Scene 2 (B02): Reaching hand grabbed -> spiraling loss bar (15% -> 85%) */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const handReach = E.out2(seg(lt, 0.2, 1.8));
    const prog = clamp(lt / 3.4, 0, 1);
    const lost = Math.round(lerp(15, 85, E.in2(prog)));
    fr.g({ a }, () => {
      fr.text(L('越用手硬扳 · 被拖进水里吞掉的本金越多', 'The Harder You Fight · The More Capital You Lose'), W / 2, 210, { font: 'serifm', size: isEn ? 30 : 34, color: PAL.dim });
      K.alligatorBite(fr, 630, 480, 1.38, 1.0, handReach, { color: PAL.red, a });
      K.nakedMetric(fr, 1380, 480, `-${lost}%`, L('不肯弃靴止损 · 连本带利被拖下水', 'Refusing to Quit · Dragged Deeper Under'), {
        size: 112, labelSize: isEn ? 24 : 26, color: PAL.red, accent: PAL.red, badge: L('吞', '-'), barPct: lost / 100, barColor: PAL.red, a,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'ALLIGATOR PRINCIPLE';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · RISK CONTROL',
      zh: L('鳄鱼法则', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('止损不是认输 · 而是保住下一次翻盘的本金', 'Cut Losses · Save Capital to Fight'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Prospect Theory · Kahneman & Tversky (1979)', L('止损风控铁律', 'Stop-Loss Risk Rule'), 'ALLIGATOR PRINCIPLE', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B07): Asymmetric Recovery Cliff (-50% -> +100% AND -80% -> +400%) */
  function drawB04to07(fr, t, a, b04, b06, b07) {
    const mathK = ss(t, b06.a, b06.a + 1.2);
    const deepK = ss(t, b07.a, b07.a + 1.2);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      fr.text(deepK > 0.35 ? L('硬扛到亏掉 80% → 需要暴涨 400% 才回到起点', 'Hold to -80% Loss → Needs +400% Gain Just to Recover') : L('止损的残酷算术 · 跌得越深越难回本', 'The Ruthless Math of Loss · Deeper Drops Need Giants'),
        W / 2, 200, { font: 'serifm', size: isEn ? 29 : 34, color: deepK > 0.35 ? PAL.red : PAL.goldHi });
      fr.line(W / 2, 260, W / 2, 700, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 495, deepK > 0.35 ? '-80%' : '-50%', deepK > 0.35 ? L('死扛套牢 · 跌进无底深渊', 'Holding Dead Weight · Deep Pit') : L('亏掉一半本金', 'Lose Half Your Stake'), {
        size: 118, labelSize: isEn ? 25 : 28, color: PAL.red, accent: PAL.red, badge: L('亏', '-'), a,
      });
      K.nakedMetric(fr, 1380, 495, deepK > 0.35 ? '+400%' : '+100%', deepK > 0.35 ? L('回本门槛翻了整整四倍', 'Break-Even Bar Quadrupled') : L('需要翻倍才回到起点', 'Needs +100% to Break Even'), {
        size: 118, labelSize: isEn ? 25 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('难', '!'), a: 0.35 + 0.65 * mathK,
      });
      fr.glow(1380, 495, 130 + pulse * 20, PAL.gold, 0.12 * mathK);
      if (mathK > 0.35) {
        K.stampSeal(fr, 1540, 265, L(['立', '刻', '止', '损'], ['ST', 'OP']), (mathK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  /* Scene 5 (B08-B12): Kahneman 2.5x Loss Aversion Scale vs Unrealized Denial */
  function drawB08to12(fr, t, a, b08, b09, b10, b12) {
    const scaleK = ss(t, b09.a, b10.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    const tilt = lerp(0, 0.24, E.out3(ss(t, b09.a, b09.a + 1.5)));
    fr.g({ a }, () => {
      K.citation(fr, 'Daniel Kahneman · Prospect Theory (1979)', L('卡尼曼损失厌恶', 'Kahneman Loss Aversion'), 'LOSS AVERSION 2.5×', a);
      fr.text(L('人面对亏损的刺痛感，足足是同等盈利快乐的 2.5 倍', 'Losses Hurt 2.5× More Than Equal Gains Feel Good'), W / 2, 195, { font: 'serifm', size: isEn ? 29 : 32, color: PAL.red });

      // Tilted balance scale
      fr.line(960, 380, 960, 600, { w: 4, color: PAL.gold });
      fr.g({ at: [960, 380], rot: -tilt }, () => {
        fr.line(-340, 0, 340, 0, { w: 4, color: PAL.goldHi });
        fr.line(-280, 0, -280, 38, { w: 2, color: PAL.red });
        fr.circle(-280, 96, 62, { color: PAL.red, fill: '#240B07', w: 3 });
        fr.text(L('-100 亏损痛感', '-100 Loss'), -280, 96, { font: 'serifm', size: isEn ? 20 : 22, color: PAL.red });
        fr.text(L('2.5× 重量', '2.5× Pain'), -280, 182, { font: 'serifm', size: 24, color: PAL.red });

        fr.line(280, 0, 280, 38, { w: 2, color: PAL.gold });
        fr.circle(280, 82, 44, { color: PAL.goldHi, fill: '#1C140A', w: 2.5 });
        fr.text(L('+100 盈利', '+100 Gain'), 280, 82, { font: 'serifm', size: isEn ? 15 : 20, color: PAL.goldHi });
      });
      fr.glow(680, 480, 120 + pulse * 18, PAL.red, 0.14 * scaleK);
      fr.text(L('不卖出就假装“还没亏”，其实是用本金替面子买单', 'Hiding From Paper Losses Pays for Ego With Real Capital'), W / 2, 680, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi, a: 0.4 + 0.6 * scaleK });
    });
  }

  /* Scene 6 (B13-B15): Pre-Committed Stop-Loss Line & Slipping Out of the Boot */
  function drawB13to15(fr, t, a, b13, b14, b15) {
    const cutK = ss(t, b14.a, b15.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * cutK);
      fr.text(L('防住鳄鱼咬死的唯一办法 · 下水前先画死“事前止损红线”', 'Beat the Jaws · Draw an Unbreakable Stop-Loss Line Upfront'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });

      fr.line(340, 520, 1580, 520, { w: 3, dash: [12, 8], color: PAL.red });
      fr.text(L('事前止损红线：钱 · 时间 · 情绪上限', 'Stop-Loss Line: Money · Time · Emotional Limits'), 960, 565, { font: 'serifm', size: 26, color: PAL.red });

      K.nakedMetric(fr, 960, 385, L('果断脱靴撤离', 'Slip the Boot & Walk'), L('触及红线二话不说立刻掉头 · 保住下次翻盘的九成筹码', 'Hit the Line & Walk Immediately · Save 90% for Next Fight'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 64 : 78, labelSize: isEn ? 24 : 28, color: PAL.goldHi, accent: PAL.gold, badge: L('生', '+'), a: 0.4 + 0.6 * cutK,
      });
      if (cutK > 0.35) {
        K.stampSeal(fr, 1525, 265, L(['果', '断', '止', '损'], ['EX', 'IT']), (cutK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '鳄鱼法则',
      enTitle: 'The Alligator Principle',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '鳄鱼法则',
      exportEn: 'Alligator_Principle',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b06 = bt('B06'), b07 = bt('B07');
      const b08 = bt('B08'), b09 = bt('B09'), b10 = bt('B10'), b12 = bt('B12');
      const b13 = bt('B13'), b14 = bt('B14'), b15 = bt('B15');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b08.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b08.a - 0.15, b13.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b13.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to07(fr, t, a4, b04, b06, b07);
      if (a5 > 0.01) drawB08to12(fr, t, a5, b08, b09, b10, b12);
      if (a6 > 0.01) drawB13to15(fr, t, a6, b13, b14, b15);

      fr.sfx(b01.a + 0.3, 'thud', { gain: 0.7 });
      fr.sfx(b02.a + 0.4, 'tick', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.4, 'tock', { gain: 0.65 });
      fr.sfx(b09.a, 'thud', { gain: 0.65 });
      fr.sfx(b14.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
