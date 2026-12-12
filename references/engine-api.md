# 引擎 API 与 CLI 速查

## 一、`VK` 核心 API（`engine/vk.js`）

- `VK.film({ dur, fps, world, meta, draw(fr, t) })`：注册影片，暴露 `window.seek(t)`、`window.END`、`window.FPS`、`window.events()`。
- 时间与缓动：`clamp(x, a, b)`、`lerp(a, b, k)`、`seg(t, a, b)`、`smooth(x)`、`ss(t, a, b)`、`fade(t, a, b, fin, fout)`、`E.{lin, in2, out2, in3, out3, io3, out5, outExpo, outBack}`、`VK.snapBars(contentSec, bpm=112.9, unitBars=1)`（按内容时长向上对齐 1 小节 `2.13s` 让片尾稳定落在 3–5 秒）。
- 旁白与时间轴：`VK.loadTimeline(lang)`（同步读取 `audio/timeline_<lang>.json`）、`VK.subsFromTimeline(tl, fallbackSubs)`（将 `tts.py` 真实时长绑定字幕/转场）。
- 确定性随机：`VK.hash(n)`、`VK.rng(seed)`、`VK.noise1(x)`。
- 颜色与品牌：`VK.rgba(hex, a)`、`VK.mix(c1, c2, k)`、`VK.brandLogo()`（预解码完成的 `cat_logo.png`）。
- `fr`（`Frame` 实例）常用绘图方法：
  - `fr.g(o, fn)`：带 `{ a, at: [x,y], rot, s, blur, clip, add }` 的上下文包装
  - `fr.layer(o, fn)`：离屏临时画布整体透明/缩放/模糊合成
  - `fr.glow(x, y, r, color, a)`、`fr.spark(x, y, r, color, a)`、`fr.comet(x, y, len, r, color, a, ang)`、`fr.flash(a, color)`
  - `fr.line(x1, y1, x2, y2, o)`、`fr.poly(pts, o)`（`o.k` 控制 0..1 生长进度）、`fr.along(pts, k)`（取路径前沿位置与切线角）、`fr.circle`、`fr.ellipse`、`fr.arc`、`fr.rect`、`fr.path`
  - `fr.text(str, x, y, o)`、`fr.chars(str, x, y, o, perFn)`
  - `fr.sfx(t, name, params)`：在 `draw` 中声明事件音效（`tick`, `soft`, `chord`, `bloom`, `rise`, `thud`, `tock`, `stamp`, `shimmer`, `hush`）
  - `fr.look.under(ctx, t)` / `fr.look.post(ctx, t)`：跳过中间辉光层，直接画在背景之后或画面最顶层

## 二、`VKit` 语法组件（`engine/vk-kit.js`）

- `VKit.subs(fr, t, SUBS, 'obsidian'|'gilt'|'flat'|'night', { lang })`（双语双行字幕：中文版上中/下英 **`34px`**，英文版上英/下中 **`31px`**）
- `VKit.watermark(fr, handle, a, opts)`（固定绘制「猫知大赏 / Vibe Catpedia」左上 + 放大 10% 右下双角猫 Logo 水印；`opts.lang` 支持 `'zh'|'en'`）
- `VKit.chapterMark(fr, t, MARKS, end, { theme: 'obsidian' })`
- `VKit.hudYear(fr, t, CHAPTERS, end)`（带滚动里程表、文献出处与朱红印章）
- `VKit.titleGilt(fr, lt, { la, zh, tag, tagDy, size, track, a })`（默认黑金质感片名卡） / `VKit.titleNight(...)`
- **黑金精雕无框主组件（禁止 PPT 方框）**：
  - `VKit.giltCoin(fr, cx, cy, r, o)`（金属高光浮雕金币；外环刻度不挡字，支持 `splitRatio` 饼切）
  - `VKit.nakedMetric(fr, cx, cy, valueText, label, { badge, size, labelSize, barPct, barColor, barNote })`（无边框大数字+细进度条，内置按字号自适应竖向安全间距，防止小字、徽章与大数字交叉重叠）
  - `VKit.radarChart(fr, cx, cy, R, axes, o)`（N 边形多轴雷达图，支持冲突红 `✕` 标记，适合“无法全都要”等取舍场景）
  - `VKit.cakeSlice(fr, cx, cy, r, ratio, knifeK, o)`（3D 分层奶油切分蛋糕，左楔形占比严格对应 `ratio`，杜绝被误认为圆球/硬币）
  - `VKit.milkTeaCup(fr, cx, cy, s, o)` / `VKit.hourglass(fr, cx, cy, s, sandProg, o)`（带盖吸管珍珠奶茶杯与黄铜漏沙沙漏）
  - `VKit.alligatorBite(fr, cx, cy, s, biteK, handK, o)`（带鳞甲竖瞳尖牙、水波纹、被咬皮靴与伸手救援动画的立体鳄鱼）
  - `VKit.stampSeal(fr, cx, cy, chs, progress, o)`（朱红盖章回弹动画）
  - `VKit.luminaBranch(fr, pts, k, o)`（带追踪光头的发光细线分叉/生命线）
  - `VKit.citation(fr, originalTitle, zhTitle, byline, a)`（右上角斜体原著+金字译名出处）
- `VKit.gauge(fr, x, y, w, h, title, val, maxVal, o)`（建议配 `{ frameless: true }`） / `VKit.ruleCard(...)`（默认上下细线无框排版）
- `VKit.numberLine(fr, x0, x1, y, o)`、`VKit.footnote(fr, text, a)`

## 三、`VStyles` 风格系统（`engine/vk-styles.js`）

- `VStyles.apply(fr, profile, t)`：默认推荐 `obsidian`（「黑金丝绒」黑/金/褐炭底与暗琥珀微光），设置背景、光晕、微辉光与胶片颗粒
- `VStyles.caption(fr, t, SUBS, profile, { lang })`（自适应渲染双语双行字幕，中文版下方英文 `34px`，英文版下方中文 `31px`）
