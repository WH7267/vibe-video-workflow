/* 《供需法则》(经济学生活化系列 04 · 完整版)
 * Style: obsidian (黑金丝绒 · #060403 / #E5C67E / #D9583C)
 * Mode: narrated (?lang=zh), Edge-TTS timeline-driven + dual-line subtitles via K.subs
 * Pure deterministic seek(t) — full-length animated documentary from 0s to end.
 */
(function () {
  'use strict';
  const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, mix } = VK;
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
    { id: 'B01', a: 0.35, b: 3.90, zh: '为什么越累越辛苦的活，往往反而{!越不值钱}？', en: 'Why does the hardest, sweatiest work often pay {!the least}?' },
    { id: 'B02', a: 4.15, b: 10.20, zh: '同样忙到半夜，有人一小时值几千块，有人忙整天只够{!温饱}。', en: 'Working past midnight, one earns thousands while one barely {!scrapes by}.' },
    { id: 'B03', a: 10.45, b: 15.80, zh: '市场从不按汗水定价，背后的看不见之手叫{供需法则}。', en: 'Markets never price sweat; the hidden law is {Supply & Demand}.', big: 1 },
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
    { t: 0,           no: '01', zh: L('汗水不决定价格', 'Sweat ≠ Price') },
    { t: bt('B03').a, no: '02', zh: L('供需法则', 'Supply & Demand') },
    { t: bt('B04').a, no: '03', zh: L('暴雨中的红雨伞', 'Umbrella in the Rain') },
    { t: bt('B09').a, no: '04', zh: L('荷兰郁金香狂热', 'Dutch Tulip Mania') },
    { t: bt('B13').a, no: '05', zh: L('成为稀缺本身', 'Become Scarce') },
  ];

  /* Scene 1 (B01): Sweaty crowded labor vs High-value scarce skill */
  function drawB01(fr, t, a, b01) {
    const k = E.out3(seg(t, b01.a + 0.2, b01.a + 1.8));
    fr.g({ a }, () => {
      fr.line(W / 2, 220, W / 2, 720, { w: 1.4, color: PAL.faint });
      K.nakedMetric(fr, 540, 480, L('¥ 25/h', '$15/hr'), L('满大街都会的苦力活', 'Common Labor Anyone Can Do'), {
        size: isEn ? 98 : 108, labelSize: 28, color: PAL.red, accent: PAL.red, badge: L('苦', '-'), barPct: k * 0.2, barW: 320, barColor: PAL.red, a: k,
      });
      K.nakedMetric(fr, 1380, 480, L('¥ 2,000/h', '$2,000/hr'), L('稀缺且不可替代的解法', 'Scarce & Irreplaceable Skill'), {
        size: isEn ? 98 : 108, labelSize: 28, color: PAL.goldHi, accent: PAL.gold, badge: L('稀', '$'), barPct: k * 0.95, barW: 320, barColor: PAL.gold, a: ss(t, b01.a + 0.7, b01.a + 1.7),
      });
    });
  }

  /* Scene 2 (B02): Wide midnight payoff divergence curve */
  function drawB02(fr, t, a, b02) {
    const lt = Math.max(0, t - b02.a);
    const prog = E.out2(seg(lt, 0.2, 2.8));
    fr.g({ a }, () => {
      fr.text(L('同样加班至深夜 24:00 · 两条截然不同的时间收益率', 'Both Working Past Midnight · Two Wildly Different Hourly Returns'), W / 2, 205, { font: 'serifm', size: isEn ? 28 : 34, color: PAL.dim });
      K.luminaBranch(fr, [[320, 585], [700, 485], [1140, 325], [1580, 265]], prog, { color: PAL.goldHi, w: 3.5 });
      K.luminaBranch(fr, [[320, 585], [700, 595], [1140, 610], [1580, 620]], prog, { color: PAL.red, w: 2.5 });
      if (prog > 0.6) {
        const ka = (prog - 0.6) / 0.4;
        fr.text(L('一小时 ¥3,000', '$3,000 / hour'), 1560, 225, { font: 'serifm', size: 32, color: PAL.goldHi, align: 'r', a: ka });
        fr.text(L('忙一整天只够温饱', 'All-day grind barely pays'), 1560, 665, { font: 'serifm', size: 30, color: PAL.red, align: 'r', a: ka });
      }
    });
  }

  /* Scene 3 (B03): Gilded Title Card */
  function drawB03(fr, t, a, b03) {
    const lt = Math.max(0, t - b03.a);
    const enTitle = 'SUPPLY & DEMAND';
    K.titleGilt(fr, lt, {
      la: 'VIBE CATPEDIA · MARKET EQUILIBRIUM',
      zh: L('供需法则', enTitle),
      size: isEn ? Math.min(110, Math.round(1320 / Math.max(10, enTitle.length))) : 172,
      track: isEn ? 6 : 26,
      tag: L('市场不为汗水买单 · 只为你的不可替代买单', 'Markets Price Scarcity, Not Sweat'),
      tagDy: 245,
      cy: 430,
      a,
    });
    K.citation(fr, 'Principles of Economics (1890)', L('马歇尔剪刀曲线', 'Alfred Marshall'), 'SUPPLY & DEMAND', ss(lt, 0.3, 1.0) * a);
  }

  /* Scene 4 (B04-B08): Red Umbrella in Downpour -> Scarcity Premium in Career */
  function drawB04to08(fr, t, a, b04, b05, b07, b08) {
    const rainOn = ss(t, b05.a + 0.1, b05.a + 1.0);
    const toCareer = ss(t, b07.a, b07.a + 0.8);
    const rareK = ss(t, b08.a, b08.a + 0.9);
    const price = Math.round(lerp(15, 45, E.out3(rainOn)));
    const enPrice = Math.round(lerp(10, 20, E.out3(rainOn)));
    const col = mix(PAL.gold, PAL.red, rainOn);

    fr.g({ a }, () => {
      if (toCareer < 0.99) {
        fr.g({ a: 1 - toCareer }, () => {
          fr.text(rainOn > 0.4
            ? L('暴雨突袭 · 全城抢伞', 'Sudden Downpour · Shelves Empty')
            : L('晴空万里 · 门可罗雀', 'Sunny Day · Nobody Wants One'), W / 2, 200, {
            font: 'serifm', size: 34, color: rainOn > 0.4 ? PAL.red : PAL.dim,
          });
          if (rainOn > 0.05) {
            for (let i = 0; i < 28; i++) {
              const rx = 280 + hash(i * 17 + 1) * 1360;
              const ry = 230 + ((hash(i * 23 + 3) * 460 + t * 520) % 460);
              fr.line(rx, ry, rx - 10, ry + 30, { w: 1.8, color: PAL.dim, a: 0.48 * rainOn });
            }
          }
          // Enlarged sculpted umbrella on left
          const ux = 560, uy = 450;
          fr.arc(ux, uy, 140, Math.PI, 0, { w: 5, fill: '#2B0C08', fa: 0.72, color: PAL.red, glow: 16, glowColor: PAL.red });
          fr.line(ux - 140, uy, ux + 140, uy, { w: 2.5, color: PAL.red });
          fr.line(ux, uy - 140, ux, uy + 145, { w: 4, color: PAL.gold });
          fr.arc(ux + 16, uy + 145, 16, 0, Math.PI, { w: 4, color: PAL.gold });

          K.nakedMetric(fr, 1340, 480, L(`¥ ${price}`, `$${enPrice}`), rainOn > 0.4
            ? L('需求骤增 · 供给锁死', 'Demand Surges · Supply Frozen')
            : L('供给充足 · 五折滞销', 'Ample Supply · 50% Off Ignored'), {
            size: 116, labelSize: 28, color: col, accent: col, badge: rainOn > 0.4 ? L('抢', '+') : L('折', '%'),
          });
        });
      }

      if (toCareer > 0.02) {
        fr.g({ a: toCareer }, () => {
          fr.text(L('个人收入同款法则 · 供过于求 vs 唯有你能解', 'Same Law for Careers · Oversupply vs. Only You Can Solve It'), W / 2, 200, { font: 'serifm', size: isEn ? 28 : 34, color: PAL.goldHi });
          fr.line(W / 2, 250, W / 2, 700, { w: 1.4, color: PAL.faint });
          K.nakedMetric(fr, 540, 485, L('供给过剩', 'Skill Glut'), L('人人可替代 → 被压低到底价', 'Easily replaced → Crushed pay'), {
            font: isEn ? 'latinm' : 'serif', size: isEn ? 72 : 88, labelSize: 26, color: PAL.red, accent: PAL.red, badge: L('卷', '-'),
          });
          K.nakedMetric(fr, 1380, 485, L('不可替代', 'Irreplaceable'), L('紧要关头唯有你 → 卖出天价', 'Urgent & rare → Premium pay'), {
            font: isEn ? 'latinm' : 'serif', size: isEn ? 72 : 88, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, badge: L('贵', '$'), a: 0.35 + 0.65 * rareK,
          });
        });
      }
    });
  }

  /* Scene 5 (B09-B12): 1637 Dutch Tulip Mania Boom & -90% Bust */
  function drawB09to12(fr, t, a, b09, b11, b12) {
    const boomK = ss(t, b09.a, b11.b);
    const crashK = ss(t, b12.a, b12.b - 0.3);
    const val = crashK > 0.05 ? Math.round(lerp(100, 8, crashK)) : Math.round(lerp(12, 100, boomK));

    fr.g({ a }, () => {
      K.citation(fr, 'Tulip Mania · Holland (1637)', L('荷兰郁金香狂热', 'Dutch Tulip Mania'), 'BUBBLE & CRASH', a);
      fr.text(crashK > 0.2
        ? L('一旦扩种供给增加、买家退潮：几周暴跌九成以上', 'Once Supply Expands & Buyers Vanish: Prices Crash in Weeks')
        : L('1637 荷兰郁金香狂热：极度稀缺让一颗花茎换下一整栋豪宅', '1637 Tulip Mania: One Rare Bulb Traded for a Canal House'),
        W / 2, 195, { font: 'serifm', size: isEn ? 26 : 30, color: crashK > 0.2 ? PAL.red : PAL.goldHi });

      // Left: Striped Tulip Bloom
      fr.g({ at: [520, 470], s: 1.15 }, () => {
        fr.line(0, 120, 0, 10, { w: 4, color: PAL.goldLo });
        fr.poly([[0, 10], [-48, -18], [-38, -82], [0, -52], [38, -82], [48, -18]], {
          close: true, fill: '#3A120A', color: PAL.red, w: 3, glow: 14, glowColor: PAL.red,
        });
        fr.line(-12, -52, -16, 4, { w: 2, color: PAL.goldHi });
        fr.line(12, -52, 16, 4, { w: 2, color: PAL.goldHi });
        fr.text(L('罕见条纹郁金香', 'Rare Striped Tulip'), 0, 165, { font: 'serifm', size: 26, color: PAL.goldHi });
      });

      // Price index curve across right side
      const x0 = 840, x1 = 1580, yBase = 590;
      fr.line(x0, yBase, x1, yBase, { w: 1.5, color: PAL.faint });
      const peakPts = [[840, 560], [1000, 510], [1160, 390], [1260, 260]];
      K.luminaBranch(fr, peakPts, clamp(boomK * 1.4), { color: PAL.goldHi, w: 3.5 });
      if (crashK > 0.02) {
        K.luminaBranch(fr, [[1260, 260], [1340, 480], [1560, 570]], crashK, { color: PAL.red, w: 4 });
      }
      fr.text(L(`价格指数：${val}%`, `Price Index: ${val}%`), 1240, 650, { font: 'serifm', size: 36, color: crashK > 0.2 ? PAL.red : PAL.goldHi });
      if (crashK > 0.4) {
        K.stampSeal(fr, 1520, 320, L(['供', '需', '反', '转'], ['BU', 'ST']), (crashK - 0.4) / 0.6, { hw: 38 });
      }
    });
  }

  /* Scene 6 (B13-B17): Crowded Red-Ocean Door vs Pricing Power */
  function drawB13to17(fr, t, a, b13, b15, b17) {
    const kShift = ss(t, b15.a, b15.a + 1.0);
    const kEnd = ss(t, b17.a, b17.a + 1.0);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

    fr.g({ a }, () => {
      fr.glow(1360, 440, 220 + pulse * 20, PAL.gold, 0.16 * (0.4 + 0.6 * kShift));
      fr.text(L('少在人挤人的红海盲目内卷 · 站在需求先于供给的风口', 'Leave Crowded Lanes · Stand Where Demand Outruns Supply'), W / 2, 195, { font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi });
      fr.line(W / 2, 250, W / 2, 680, { w: 1.4, color: PAL.faint });

      K.nakedMetric(fr, 540, 470, L('红海拥挤', 'Crowded Lane'), L('大家全挤一扇门 → 卷成廉价', 'Everyone crowds one door → Low pay'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 84, labelSize: 26, color: PAL.red, accent: PAL.red, badge: L('挤', '-'),
      });
      K.nakedMetric(fr, 1380, 470, L('稀缺定价权', 'Pricing Power'), L('别人绕不开的组合技能', 'Rare skill mix others skip'), {
        font: isEn ? 'latinm' : 'serif', size: isEn ? 68 : 84, labelSize: 26, color: PAL.goldHi, accent: PAL.gold, badge: L('稀', '$'), a: 0.45 + 0.55 * kShift,
      });

      if (kEnd > 0.05) {
        fr.text(L('当你成为稀缺本身，定价权才回到你手里', 'The moment you become scarce, pricing power returns to you'), W / 2, 710, {
          font: 'serifm', size: isEn ? 28 : 32, color: PAL.goldHi, a: kEnd,
        });
      }
    });
  }

  VK.film({
    dur: DUR,
    fps: 30,
    world: 'A',
    meta: {
      title: '供需法则',
      enTitle: 'Law of Supply and Demand',
      style: 'obsidian',
      bpm: BPM,
      bars: T.bars,
      exportZh: '供需法则',
      exportEn: 'Supply_and_Demand',
    },
    draw(fr, t) {
      VStyles.apply(fr, { id: 'obsidian', palette: {}, look: { bloom: 0.55, grain: 0.04 } }, t);
      const b01 = bt('B01'), b02 = bt('B02'), b03 = bt('B03');
      const b04 = bt('B04'), b05 = bt('B05'), b07 = bt('B07'), b08 = bt('B08');
      const b09 = bt('B09'), b11 = bt('B11'), b12 = bt('B12');
      const b13 = bt('B13'), b15 = bt('B15'), b17 = bt('B17');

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
      if (a5 > 0.01) drawB09to12(fr, t, a5, b09, b11, b12);
      if (a6 > 0.01) drawB13to17(fr, t, a6, b13, b15, b17);

      fr.sfx(b01.a + 0.2, 'tick', { gain: 0.65 });
      fr.sfx(b02.a + 0.3, 'rise', { gain: 0.6 });
      fr.sfx(b03.a, 'bloom', { gain: 0.7 });
      fr.sfx(b05.a + 0.2, 'stamp', { gain: 0.7 });
      fr.sfx(b09.a + 0.2, 'tick', { gain: 0.6 });
      fr.sfx(b12.a + 0.2, 'thud', { gain: 0.75 });
      fr.sfx(b15.a, 'shimmer', { gain: 0.7 });
      fr.sfx(b17.a, 'chord', { gain: 0.75 });

      const uiOut = 1 - ss(t, DUR - 0.7, DUR);
      K.chapterMark(fr, t, MARKS, DUR, { theme: 'obsidian' });
      K.watermark(fr, null, 0.85 * uiOut, { lang: LANG });
      K.subs(fr, t, SUBS, 'obsidian', { lang: LANG });
    },
  });
})();
