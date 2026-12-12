/* 《激励相容》(经济学生活化系列 10 · 完整版)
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
    { id: 'B01', a: 0.35, b: 3.60, zh: '千万别去考验人性，而要学会{利用人性}！', en: 'Never test human nature—learn to {harness it}!' },
    { id: 'B02', a: 3.85, b: 10.20, zh: '老板天天盯梢越摸鱼，贴满环保标语垃圾桶边还是{!一团糟}。', en: 'Micromanaged staff slack; warning posters still {!leave trash piled up}.' },
    { id: 'B03', a: 10.45, b: 16.00, zh: '改对一条规则让私心替集体干活，经济学叫这{激励相容}。', en: 'Flip one rule so self-interest helps all: {Incentive Compatibility}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('利用人性重力', 'Harness Human Nature') },
    { t: bt('B03').a, no: '02', zh: L('激励相容', 'Incentive Compatibility') },
    { t: bt('B04').a, no: '03', zh: L('切蛋糕铁律', 'Cake-Cutting Rule') },
    { t: bt('B07').a, no: '04', zh: L('废品回收自驱规则', 'Recycle Incentive') },
    { t: bt('B09').a, no: '05', zh: L('澳洲运囚船改革', 'Convict Ship Reform') },
    { t: bt('B16').a, no: '06', zh: L('水电站共振', 'Channel the Flow') },
  ];

  /* Scene 1 (B01): Large interlocking gears switching from red clash to golden resonance */
  function drawB01(fr, t, a, b01) {
    const flip = ss(t, b01.a + 1.1, b01.a + 1.9);
    const col = mix(PAL.red, PAL.goldHi, flip);
    const spin = t * lerp(0.5, 2.2, flip);
    fr.g({ a }, () => {
      const drawGear = (cx, cy, r, teeth, rot, gCol) => {
        fr.circle(cx, cy, r, { color: gCol, w: 4, fill: '#120C07', fa: 0.7, glow: 14, glowColor: gCol });
        fr.circle(cx, cy, r * 0.42, { color: gCol, w: 2 });
        fr.circle(cx, cy, r * 0.14, { fill: gCol });
        for (let i = 0; i < teeth; i++) {
          const ang = rot + (i / teeth) * Math.PI * 2;
          fr.line(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8),
            cx + Math.cos(ang) * (r + 22), cy + Math.sin(ang) * (r + 22), { w: 10, color: gCol });
        }
      };
      drawGear(W / 2 - 165, 420, 138, 12, spin, col);
      drawGear(W / 2 + 165, 420, 138, 12, flip > 0.4 ? -spin + 0.26 : spin * 0.35, col);
      fr.text(flip > 0.5 ? L('顺着人性共振运转', 'Channel Self-Interest in Sync') : L('对抗人性 · 卡死内耗', 'Fight Human Nature · Jammed'), W / 2, 660, { font: 'serifm', size: 34, color: col });
    });
  }

  /* Scene 2 (B02): Micromanagement vs Warning Slogans */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const k = E.out3(seg(lt, 0.4, 2.2));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 700, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 485, L('0 效率', '0% Drive'), L('天天盯梢监督 · 员工反而摸鱼', 'Micromanaged Staff Slack More'), {
        color: PAL.red, accent: PAL.red, size: isEn ? 94 : 108, labelSize: 28, badge: L('盯', '-'), a,
      });
      K.nakedMetric(fr, 1380, 485, L('照旧乱', 'Still Trash'), L('贴满环保标语 · 垃圾桶边依旧脏乱', 'Signs Up · Bins Still Overflow'), {
        font: isEn ? 'latinm' : 'serif', color: PAL.red, accent: PAL.red, size: isEn ? 78 : 96, labelSize: 28, badge: L('喊', '!'), a: ss(lt, 0.8, 1.8) * k + (1 - k) * 0.2,
      });
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'INCENTIVE COMPATIBILITY';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · MECHANISM DESIGN',
      zh: L('激励相容', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('顶级规则的秘密 · 让人只为自己打算时顺手做好事', 'Align Self-Interest With Group Win'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Mechanism Design Theory (1972)', L('赫维茨 · 诺贝尔经济学奖', 'Leonid Hurwicz · Nobel 2007'), 'INCENTIVE COMPATIBILITY', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B06): Enlarged 3D Layered Cake Cut by Kid A -> Picked by Kid B */
  function drawB04to06(fr, t, a, b04, b05, b06) {
    const fixK = E.out3(ss(t, b05.a + 0.5, b06.a + 1.2));
    const ratio = lerp(0.68, 0.50, fixK);
    const leftPct = Math.round(ratio * 100);
    const rightPct = 100 - leftPct;
    fr.g({ a }, () => {
      fr.text(fixK > 0.35
        ? L('新规则：孩子 A 切蛋糕 · 孩子 B 先挑', 'New Rule: Kid A Cuts · Kid B Picks First')
        : L('旧做法：大人帮切 · 两个娃永远喊不平', 'Old Way: Parent Cuts · Both Kids Yell Unfair'), W / 2, 200, {
        font: 'serifm', size: 34, color: fixK > 0.35 ? PAL.goldHi : PAL.red,
      });
      K.cakeSlice(fr, W / 2, 465, 195, ratio, 1, { a, unfair: fixK <= 0.35, sep: 14 });
      K.nakedMetric(fr, 395, 480, `${leftPct}%`, L('孩子 A · 拿剩下一份', 'Kid A · Gets Leftover'), {
        size: isEn ? 104 : 112, labelSize: 26, color: fixK > 0.35 ? PAL.goldHi : PAL.dim, a,
      });
      K.nakedMetric(fr, 1525, 480, `${rightPct}%`, L('孩子 B · 优先挑选', 'Kid B · Picks First'), {
        size: isEn ? 104 : 112, labelSize: 26, color: fixK > 0.35 ? PAL.goldHi : PAL.red, accent: PAL.red, a,
      });
      if (fixK > 0.65) {
        K.stampSeal(fr, 1540, 260, L(['绝', '对', '平', '衡'], ['FA', 'IR']), (fixK - 0.65) / 0.35, { hw: 38 });
      }
    });
  }

  /* Scene 5 (B07-B08): Community Cleanup Recycling Incentive (Intrinsic Rule Beats Slogans) */
  function drawB07to08(fr, t, a, b07, b08) {
    const switchK = ss(t, b08.a, b08.a + 1.0);
    fr.g({ a }, () => {
      fr.text(L('小区保洁难题 · 把外部盯梢换成内生收益', 'Cleanup Fix · Replace Guards With Direct Rewards'), W / 2, 195, { font: 'serifm', size: isEn ? 30 : 34, color: PAL.goldHi });
      fr.line(W / 2, 250, W / 2, 690, { w: 1.4, color: PAL.faint });

      // Left: Old rule (Guards & Signs -> overflowing trash bin)
      const lx = 540;
      fr.g({ at: [lx, 415] }, () => {
        fr.poly([[-54, -55], [54, -55], [44, 65], [-44, 65]], { close: true, fill: '#1C0B08', color: PAL.red, w: 2.5 });
        fr.line(-64, -55, 64, -55, { w: 4, color: PAL.red });
        fr.text(L('贴标语 + 保安死盯', 'Signs + Guards Watching'), 0, -95, { font: 'serifm', size: 28, color: PAL.red });
        fr.text(L('地上照样满是纸盒水瓶', 'Bottles Still Pile Up'), 0, 115, { font: 'serifr', size: 25, color: PAL.dim });
      });

      // Right: New rule (Clean bin + Recycling revenue goes 100% to cleaner)
      const rx = 1380;
      fr.g({ at: [rx, 415], a: 0.35 + 0.65 * switchK }, () => {
        fr.poly([[-54, -55], [54, -55], [44, 65], [-44, 65]], { close: true, fill: '#140E08', color: PAL.goldHi, w: 2.8, glow: 14, glowColor: PAL.gold });
        fr.line(-64, -55, 64, -55, { w: 4, color: PAL.goldHi });
        K.giltCoin(fr, 85, -35, 28, { a: switchK });
        fr.text(L('¥', '$'), 85, -33, { font: 'latinm', size: 24, color: '#2B1D0A', a: switchK });
        fr.text(L('废品卖钱归保洁员自己', 'Cleaners Keep 100% Recycle Cash'), 0, -95, { font: 'serifm', size: isEn ? 26 : 28, color: PAL.goldHi });
        fr.text(L('不用人催 · 垃圾桶天天干净', 'No Supervision · Bins Spotless'), 0, 115, { font: 'serifr', size: 25, color: PAL.gold });
      });
    });
  }

  /* Scene 6 (B09-B15): 18th-Century British Convict Ship Reform (70% -> 98%+ Survival!) */
  function drawB09to15(fr, t, a, b09, b10, b12, b13, b14, b15) {
    const reformK = E.out3(ss(t, b13.a, b14.b));
    const survPct = Math.round(lerp(69, 98, reformK));
    const rock = Math.sin(t * 1.8) * 0.04;
    const shipCol = mix(PAL.red, PAL.goldHi, reformK);

    fr.g({ a }, () => {
      K.citation(fr, 'British Convict Ship Reform (1790s)', L('澳洲运囚船契约改革', 'Australia Convict Ships'), 'INCENTIVE REFORM', a);
      fr.text(reformK > 0.35
        ? L('改成“按活人下船结账”：船长自费请医生、加菜改善通风', 'Paid Per Survivor: Captains Hired Doctors & Improved Food')
        : L('十八世纪英国运囚船：按“上船人头”结账 → 克扣口粮狂死三成', '1790s Convict Ships: Paid Per Boarded → 30%+ Died'),
        W / 2, 195, { font: 'serifm', size: isEn ? 28 : 30, color: reformK > 0.35 ? PAL.goldHi : PAL.red });

      // 3-Masted Tall Sailing Vessel silhouette on waves (left center)
      fr.g({ at: [560, 445], rot: rock }, () => {
        fr.poly([[-170, 25], [170, 25], [125, 80], [-135, 80]], { close: true, fill: '#19110A', color: shipCol, w: 3 });
        // Masts & sails
        for (const [mx, mh] of [[-70, 145], [0, 175], [75, 130]]) {
          fr.line(mx, 25, mx, 25 - mh, { w: 3, color: shipCol });
          fr.poly([[mx, 25 - mh], [mx + 56, 25 - mh * 0.55], [mx, 25 - mh * 0.25]], {
            close: true, fill: shipCol, fa: 0.28, color: shipCol, w: 1.8,
          });
        }
        // Ocean ripples
        for (let w = 0; w < 2; w++) {
          fr.line(-210, 96 + w * 22, 210, 96 + w * 22, { w: 2, dash: [18, 12], color: PAL.faint });
        }
      });

      // Right: Live Survival Rate Climb
      K.nakedMetric(fr, 1360, 480, `${survPct}%`, reformK > 0.35 ? L('新规则（按活人下船结账）', 'New Rule: Paid Per Survivor') : L('旧规则（按上船人数先付）', 'Old Rule: Paid Upfront'), {
        size: 122, labelSize: 28, color: shipCol, accent: shipCol, badge: reformK > 0.35 ? L('活', '+') : L('死', '-'),
        barPct: survPct / 100, barW: 360, barColor: shipCol,
      });
      if (reformK > 0.65) {
        K.stampSeal(fr, 1550, 265, L(['一', '字', '救', '人'], ['SA', 'FE']), (reformK - 0.65) / 0.35, { hw: 38 });
      }
    });
  }

  /* Scene 7 (B16-B17): Hydro Turbine Resonance Lighting City Skyline */
  function drawB16to17(fr, t, a, b16, b17) {
    const spin = t * 2.4;
    const endK = ss(t, b17.a, b17.a + 1.0);
    fr.g({ a }, () => {
      fr.text(L('别和奔腾江水硬顶 · 顺着人性重力去发电', "Don't Fight the River · Channel Gravity Through Turbines"), W / 2, 195, { font: 'serifm', size: isEn ? 30 : 34, color: PAL.goldHi });
      // Flowing river arc powering central turbine wheel
      K.luminaBranch(fr, [[280, 455], [760, 455]], 1, { color: PAL.gold, w: 4, keepHead: true });
      fr.g({ at: [960, 455], rot: spin }, () => {
        fr.circle(0, 0, 120, { color: PAL.goldHi, w: 3.5, fill: '#171007', glow: 18, glowColor: PAL.gold });
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          fr.line(0, 0, Math.cos(ang) * 116, Math.sin(ang) * 116, { w: 4, color: PAL.goldHi });
        }
      });
      K.luminaBranch(fr, [[1160, 455], [1620, 455]], 1, { color: PAL.goldHi, w: 4, keepHead: true });

      if (endK > 0.05) {
        fr.text(L('最高级规则：他越为自己着想，集体的事越办好', 'Best Rules Align Self-Interest With Collective Success'), W / 2, 680, {
          font: 'serifm', size: isEn ? 30 : 34, color: PAL.goldHi, a: endK,
        });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '激励相容',
      enTitle: 'Incentive Compatibility',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '激励相容',
      exportEn: 'Incentive_Compatibility',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b06 = bt('B06');
      const b07 = bt('B07'), b08 = bt('B08');
      const b09 = bt('B09'), b10 = bt('B10'), b12 = bt('B12'), b13 = bt('B13'), b14 = bt('B14'), b15 = bt('B15');
      const b16 = bt('B16'), b17 = bt('B17');

      const a1 = fade(t, 0, b02.a + 0.15, 0.2, 0.35);
      const a2 = fade(t, b02.a - 0.15, b03.a + 0.15, 0.3, 0.35);
      const a3 = fade(t, b03.a - 0.15, b04.a + 0.15, 0.3, 0.35);
      const a4 = fade(t, b04.a - 0.15, b07.a + 0.15, 0.3, 0.35);
      const a5 = fade(t, b07.a - 0.15, b09.a + 0.15, 0.3, 0.35);
      const a6 = fade(t, b09.a - 0.15, b16.a + 0.15, 0.3, 0.35);
      const a7 = fade(t, b16.a - 0.15, DUR, 0.4, 0.9);

      if (a1 > 0.01) drawB01(fr, t, a1, b01);
      if (a2 > 0.01) drawB02(fr, t, a2, b02);
      if (a3 > 0.01) drawB03(fr, t, a3, b03);
      if (a4 > 0.01) drawB04to06(fr, t, a4, b04, b05, b06);
      if (a5 > 0.01) drawB07to08(fr, t, a5, b07, b08);
      if (a6 > 0.01) drawB09to15(fr, t, a6, b09, b10, b12, b13, b14, b15);
      if (a7 > 0.01) drawB16to17(fr, t, a7, b16, b17);

      fr.sfx(b01.a + 1.1, 'shimmer', { gain: 0.7 });
      fr.sfx(b02.a + 0.3, 'thud', { gain: 0.65 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b06.a + 0.2, 'stamp', { gain: 0.7 });
      fr.sfx(b08.a + 0.2, 'tick', { gain: 0.65 });
      fr.sfx(b13.a + 0.3, 'rise', { gain: 0.7 });
      fr.sfx(b15.a, 'stamp', { gain: 0.75 });
      fr.sfx(b16.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
