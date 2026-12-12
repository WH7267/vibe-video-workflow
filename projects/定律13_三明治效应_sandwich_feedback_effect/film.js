/* 《三明治效应》(14 大定律系列 13 · 完整版)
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
    { id: 'B01', a: 0.35, b: 4.10, zh: '先夸一顿再委婉批评、最后鼓励，为什么对方下次{!照样犯错}？', en: 'Praise, critique softly, praise again—why {!repeat the same mistake}?' },
    { id: 'B02', a: 4.35, b: 11.20, zh: '“幻灯片真棒，不过数据错了，但你态度真好！”——对方只记住了{!夸奖}。', en: '“Great slides, wrong data, great effort!”—they remember only {!praise}.' },
    { id: 'B03', a: 11.45, b: 16.40, zh: '两头甜中间苦却失灵的沟通套路，叫{三明治效应}。', en: 'Sweet bread hiding critique often fails: {The Sandwich Effect}.', big: 1 },
    { id: 'B04', a: 16.65, b: 22.40, zh: '很多人深信：先给糖、再批评、再拥抱，才叫{高情商}。', en: 'Many assume burying critique in compliments is {peak EQ}.' },
    { id: 'B05', a: 22.65, b: 29.20, zh: '但管理心理学研究很打脸：心里是舒服了，改进效果却{!极差}。', en: 'Yet research shows it feels nice, while behavior change is {!tiny}.' },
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
    { t: 0,           no: '01', zh: L('夹心批评失灵', 'Why Sandwiches Fail') },
    { t: bt('B03').a, no: '02', zh: L('三明治效应', 'Sandwich Effect') },
    { t: bt('B04').a, no: '03', zh: L('舒服不等于有效', 'Polite ≠ Effective') },
    { t: bt('B06').a, no: '04', zh: L('首因近因与信任危机', 'Memory Dip & Trust Loss') },
    { t: bt('B15').a, no: '05', zh: L('分离式真诚反馈', 'Separated Feedback') },
  ];

  /* Scene 1 (B01): Two wide sweet bread slices squeezing a clearly readable red critique bar */
  function drawB01(fr, t, a, b01) {
    const squeeze = E.out3(seg(t, b01.a + 0.3, b01.a + 2.0));
    const gap = lerp(128, 92, squeeze);
    fr.g({ a }, () => {
      fr.rect(W / 2 - 280, 440 - gap - 32, 560, 64, { r: 12, fill: PAL.goldHi, color: PAL.gold });
      fr.text(L('开头猛夸一顿', 'Opening Compliment Layer'), W / 2, 440 - gap, { font: 'serifm', size: isEn ? 24 : 28, color: '#2B1D0A' });

      fr.rect(W / 2 - 250, 440 - 26, 500, 52, { r: 8, fill: '#260B07', color: PAL.red, w: 2.6 });
      fr.text(L('核心错误：数据算错了（被两端挤到角落）', 'Core Error: Numbers Off (Squeezed Out)'), W / 2, 440, { font: 'serifm', size: isEn ? 20 : 22, color: PAL.red });

      fr.rect(W / 2 - 280, 440 + gap - 32, 560, 64, { r: 12, fill: PAL.gold, color: PAL.goldLo });
      fr.text(L('结尾再鼓励两句', 'Closing Encouragement Layer'), W / 2, 440 + gap, { font: 'serifm', size: isEn ? 24 : 28, color: '#2B1D0A' });
    });
  }

  /* Scene 2 (B02): 3 sentences -> top/bottom bright gold, middle critique clearly legible */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const fadeMid = ss(lt, 1.0, 2.5);
    fr.g({ a }, () => {
      fr.text(L('听者大脑真实留存率', 'What the Listener Actually Remembers'), W / 2, 225, { font: 'serifm', size: 32, color: PAL.dim });
      fr.text(L('① “幻灯片做得太漂亮了！”  —— 记住 95%', '① “Great slides!”  ——  95% Remembered'), W / 2, 355, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.goldHi });
      fr.text(L('② “不过核心数据好像算错了” —— 被自动弱化跳过', '② “Though the numbers are off”  ——  Blurred & Skipped'), W / 2, 450, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.red, a: 1 - fadeMid * 0.25 });
      fr.text(L('③ “但整体态度非常棒，加油！” —— 记住 95%', '③ “Love your effort, keep it up!”  ——  95% Remembered'), W / 2, 545, { font: 'serifm', size: isEn ? 30 : 32, color: PAL.goldHi });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'SANDWICH EFFECT';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · COMMUNICATION',
      zh: L('三明治效应', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 146,
      track: isEn ? 6 : 22,
      tag: L('裹了太多糖衣的批评 · 往往连药效一起融化掉', 'SUGARCOATED CRITIQUES LOSE THE POINT'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Serial Position Effect · Murdock (1962)', L('首因与近因效应', 'Primacy & Recency Effect'), 'FEEDBACK SANDWICH', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): Comfort 90% vs Improvement 12% + U-shaped Serial Position Curve */
  function drawB04to08(fr, t, a, b04, b05, b06, b07) {
    const k = ss(t, b05.a, b05.a + 1.2);
    const curveK = ss(t, b06.a, b07.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    fr.g({ a }, () => {
      K.citation(fr, 'Murdock (1962) · Henley & DiGennaro Reed (2015)', L('首因与近因遗忘谷底', 'Primacy & Recency Valley'), 'PRIMACY & RECENCY U-CURVE', a);
      fr.text(curveK > 0.35
        ? L('大脑天然只记住最开头和最结尾 · 夹在中间的批评跌进遗忘谷底', 'Brains Recall Openers & Closers · Buried Critiques Fade Away')
        : L('管理心理学实证对照 · 舒服 ≠ 有效', 'Empirical Feedback Studies · Polite ≠ Effective'),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.goldHi });

      if (curveK < 0.35) {
        fr.line(W / 2, 240, W / 2, 660, { w: 1.2, color: PAL.faint });
        K.nakedMetric(fr, W / 2 - 330, 445, '90%', L('表面听起来舒服不刺耳', 'Feels Polite & Comfortable'), {
          color: PAL.gold, accent: PAL.gold, badge: L('糖', '+'), barPct: 0.9, barColor: PAL.gold, a,
        });
        K.nakedMetric(fr, W / 2 + 330, 445, '12%', L('真正落地的行为改进度', 'Actual Behavior Change'), {
          color: PAL.red, accent: PAL.red, badge: L('低', '↓'), barPct: 0.12, barColor: PAL.red, a: 0.3 + 0.7 * k,
        });
      } else {
        // U-shaped Serial Position memory curve
        K.luminaBranch(fr, [[420, 310], [640, 380], [960, 560], [1280, 380], [1500, 310]], 0.35 + 0.65 * curveK, { color: PAL.goldHi, w: 4 });
        fr.text(L('开头夸奖（首因效应）', 'Opening Praise (Primacy)'), 460, 275, { font: 'serifm', size: 24, color: PAL.goldHi });
        fr.text(L('夹心批评：遗忘谷底', 'Buried Critique: Forgotten Dip'), 960, 610, { font: 'serifm', size: 28, color: PAL.red });
        fr.text(L('结尾鼓励（近因效应）', 'Closing Praise (Recency)'), 1460, 275, { font: 'serifm', size: 24, color: PAL.goldHi });
        fr.glow(960, 560, 90 + pulse * 18, PAL.red, 0.14);
      }
    });
  }

  /* Scene 5 (B09-B13): Compliments Turn Into "Here Comes the BUT" Siren */
  function drawB09to13(fr, t, a, b09, b10, b11, b12) {
    const alarmK = ss(t, b11.a, b12.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
    fr.g({ a }, () => {
      fr.text(L('副作用：一旦对方摸清套路，每次夸奖都会变成“要挨批”的警报', 'Side Effect: Praise Becomes a Warning Siren for “Here Comes the But”'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: PAL.red });
      fr.glow(W / 2, 460, 170 + pulse * 30, PAL.red, 0.14 * alarmK);

      K.nakedMetric(fr, 560, 470, L('厚糖衣苦药', 'Sugarcoated Pill'), L('甜腻糖衣被舔完 · 治病苦药却吐掉', 'They Lick the Sugar & Spit Out the Cure'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 54 : 68, labelSize: isEn ? 23 : 26, color: PAL.gold, accent: PAL.goldLo, badge: L('甜', '~'), a,
      });
      K.nakedMetric(fr, 1360, 470, L('“后面要说但是了！”', '“Here Comes the But!”'), L('连真诚夸奖也彻底失去信任度', 'Even Genuine Compliments Lose All Trust'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 50 : 64, labelSize: isEn ? 23 : 26, color: PAL.red, accent: PAL.red, badge: L('警', '!'), a: 0.4 + 0.6 * alarmK,
      });
    });
  }

  /* Scene 6 (B14-B16): Separated Honest Feedback Concrete Dialogue */
  function drawB14to16(fr, t, a, b14, b15, b16) {
    const fixK = ss(t, b15.a, b16.b);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    fr.g({ a }, () => {
      fr.glow(W / 2, 470, 260 + pulse * 20, PAL.gold, 0.14 * fixK);
      fr.text(L('高情商分离式反馈：表扬纯粹给足 · 改错放第一句坦诚直说', 'Separated Feedback: Pure Praise Alone · Calm Fixes Upfront'), W / 2, 195, { font: 'serifm', size: isEn ? 29 : 30, color: PAL.goldHi });

      fr.line(W / 2, 250, W / 2, 660, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 560, 470, L('纯粹肯定', 'Pure Praise'), L('“这次排版很扎实，辛苦了！” · 不夹私货', '“Clean layout, thank you!” — Zero Hidden Bait'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 68, labelSize: isEn ? 22 : 24, color: PAL.goldHi, accent: PAL.gold, badge: L('夸', '+'), a,
      });
      K.nakedMetric(fr, 1360, 470, L('直说改错', 'Direct Fix'), L('“第3页核心数据错了，下午一起改完”', '“Page 3’s numbers are off — let’s fix together”'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 58 : 68, labelSize: isEn ? 22 : 24, color: PAL.gold, accent: PAL.red, badge: L('改', '!'), a: 0.4 + 0.6 * fixK,
      });
      if (fixK > 0.35) {
        K.stampSeal(fr, 1535, 265, L(['真', '诚', '透', '明'], ['TR', 'UE']), (fixK - 0.35) / 0.65, { hw: 38 });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '三明治效应',
      enTitle: 'The Sandwich Feedback Effect',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '三明治效应',
      exportEn: 'Sandwich_Feedback_Effect',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06'), b07 = bt('B07');
      const b09 = bt('B09'), b10 = bt('B10'), b11 = bt('B11'), b12 = bt('B12');
      const b14 = bt('B14'), b15 = bt('B15'), b16 = bt('B16');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b09.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b09.a - 0.15, b14.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b14.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to08(fr, t, a4, b04, b05, b06, b07);
      if (a5 > 0.01) drawB09to13(fr, t, a5, b09, b10, b11, b12);
      if (a6 > 0.01) drawB14to16(fr, t, a6, b14, b15, b16);

      fr.sfx(b01.a + 0.3, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 1.0, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.2, 'tock', { gain: 0.65 });
      fr.sfx(b11.a, 'thud', { gain: 0.7 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
