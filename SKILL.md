---
name: vibe-knowledge-studio
description: >
  全流程复刻「Vibe知识大赏」AI 知识短片工作流（支持无旁白双语电影感大片与 Edge-TTS 有旁白科普片双模式）。
  包含：选题与事实核查（facts.md）→ 形象先行与六种演法（storyboard.md）→ 8 套视觉风格与三套经典世界（night/gilt/flat）→
  纯函数 Canvas 2D 逐帧渲染（1920x1080@30fps，零依赖本地 Chrome CDP / Playwright + FFmpeg）→
  纯 NumPy 合成配乐/事件音效与 Edge-TTS 自动对齐混音 → 自动化质检门（--det / --sheet / --motion / qa.py）→ 发布包（publish.md）。
---

# Vibe 知识大赏 · 统一工作流（Vibe Knowledge Studio）

把一个硬核概念或科普选题，做成 1920×1080 电影感动态知识短片。支持市面上最主流的两种路线：
- **Silent Cinema 模式（无旁白双语大片）**：参考 `vibe-knowledge-film` / `concept-reel` / `vibe-knowledge-video`，观众读底部双语字幕，看屏上把动词真正演出来，搭配程序化合成配乐与事件音效。
- **Narrated 模式（有旁白配音科普）**：参考 `andyhuo520/vibe-knowledge`，先通过 `tts.py`（Edge-TTS）生成逐拍配音并测量精确时间轴 `audio/timeline.json`，再驱动 `film.js` 同步画面、混音并自动压低 BGM（sidechain ducking）。

---

## 八条核心铁律

1. **先找形象，再写句子**：每个概念必须落到外行一眼认得出的日常实物（如玻璃房里的空气分子、红细胞、刻度尺、硬币堆），**禁止用抽象点、线、圈或方框加标签冒充讲解**。
2. **句子里的动词，屏上真的做**：写“散开”就让粒子真的扩散，“砍半”就真的遮住一半，“对比”就同版式并排。
3. **先例子，后道理**：开头 6–10 秒先让观众亲眼看到一个现象或亲自试一下，然后再落片名卡与公式/定义。
4. **该画的画，该停的停**：提问、命名、结论、引文不硬配新动画——整片约五分之一的句子留白停住上一幕，让观众消化。
5. **一个世界、一套道具用到底**：镜头只做推拉或从内容内部长出转场，结尾回到开头画面形成闭环。
6. **纯函数 `seek(t)` 确定性渲染**：禁止 `Math.random()` 或跨帧保存状态；一切坐标与颜色只由时间 `t` 与固定种子 `VK.hash / VK.rng` 决定。
7. **一屏一件事，颜色即语义，字卡与双语双行字幕清晰无遮挡**：成片固定 **`1920×1080 @ 30fps`**；中文版上方为中文主字幕（`42–48px`）、下方为英文第二翻译字幕（**`31px`**），英文版上方为英文主字幕（`lorab` 加粗 `43px`）、下方为中文第二翻译字幕（**`31px`**，基准即 `entropy_demo` 的 `27px` 再加大 `15%`）；中间主舞台字卡/图表核心文字须达到 `24–34px`（大数字 `50–122px`、最小标注不低于 `18–20px`）并同步加宽框体（详见 [visualization-design.md](references/visualization-design.md) 第五、六节）。
8. **事实与示意明确标注**：年份、人名、论文出处写入 `facts.md` 并上屏；模拟或比例压缩处必须写明“示意”。
9. **固定频道品牌双角水印**：所有成片必须调用 `K.watermark(fr, null, 0.85, { lang: LANG })`（使用 `engine/brand/cat_logo.png` 鎏金坐猫星辉图标），自动绘制左上角 `30px` 标（中文 `猫知大赏 · Vibe Catpedia` / 英文 `Vibe Catpedia · @VibeCatpedia`）与右下角放大 10% 的 `46px` 半透明角标（中文 `猫知大赏` / 英文 `Vibe Catpedia`），禁止替换为其他频道名称。
10. **活性时长卡点、双语独立成片与按主题归档**：不设死板小节上限——先按外行真正易懂的节奏写透剧本（含具体数字代入公式演示与生活案例），再用 `VK.snapBars(contentEnd, 112.9, 4)` 向上对齐 4 小节乐句并用 `bT(bar)` 规范卡拍（见 [visualization-design.md](references/visualization-design.md) 第七节）。每次默认同时制作中/英独立双版，默认配乐 `assets/music/vibe_doc_112_9_aggro.m4a`，`META` 配置 `exportZh` / `exportEn` 后 Windows 本机自动分别存至 **`F:\完整影片-CH\`** 与 **`F:\完整影片-EN\`**。

---

## 六种呈现画法（每句字幕必选其一）

| 画法 | 适用场景 | 做法 |
|---|---|---|
| `亲自试` | 开头钩子、反直觉处 | 屏上摆出问题/留空，停顿半拍后再揭示答案 |
| `照着句子画` | 举例、叙事、动作 | 句子里有什么名词、动词，屏上就画什么、做什么 |
| `当场做一遍` | 原理推演、方法步骤 | 用最小具体实例从头跑到尾，角落计数器实时变化 |
| `并排比` | A vs B、前后对比 | 同一版式左右/上下并排，只留一处关键差异 |
| `摆到一张图上` | 总结“为什么” | 把前文已出现过的实物摆进坐标图，用大白话标轴 |
| `只上字` | 提问、命名、引文、结论 | 规则卡、文献引文、片名卡或保持上一幕静止 |

---

## 七步制作流水线

### 第 1 步：建工程与核查事实
```bash
python scripts/new_film.py examples/my_topic --style night --mode silent --title "片名" --duration 60
```
填写 `facts.md`：一句话论点、日常形象锚点、每个数字/年份/人名的出处。

### 第 2 步：文案与 7 列分镜表
填写 `storyboard.md`：`| # 时间 | 字幕/旁白 | 画法 | 屏上是什么，在干什么 | 屏上小字 | 观众明白了什么 | 声音 |`。
自检：遮住字幕一列，只读“屏上是什么，在干什么”，能否看懂全片在讲什么？

### 第 3 步：（若为有旁白模式）先生成配音与时间轴
```bash
python engine/tts.py examples/my_topic
```
输出 `audio/voice.wav` 和 `audio/timeline.json`（含每一拍精确的 `start` / `end` / `dur`）。

### 第 4 步：编写 `film.js` 并先检查关键帧
先做最难的那一镜与开头 30 秒，使用看图命令检查构图与转场：
```bash
python engine/render.py examples/my_topic --serve
python engine/render.py examples/my_topic --sheet 16
python engine/render.py examples/my_topic --stills 2.5 10.0 24.0
python engine/render.py examples/my_topic --motion 8.0 10.5 12
```
看图过三问（遮住字幕）：这是什么？它在干什么？观众明白了什么？

### 第 5 步：确定性校验与全片渲染（推荐云端 Modal 并发流）
```bash
# 1. 云端 Modal 分布式切片并发（电脑 AGY 与平板 Termux AGY 通用，推荐主力出片方式）：
# 写完 projects/my_topic/ 后直接拉取同步并推送，GitHub Actions (.github/workflows/render.yml)
# 会自动调度 engine/modal_render.py 多容器并发渲染双语成片，并发布至 GitHub Release（直链下载 MP4，无需解压）：
git pull --rebase origin main && git add projects/my_topic && git commit -m "feat: add my_topic" && git push origin main

# 2. 桌面端本地全片渲染（若本机为 16GB 内存笔电，建议显式加 --jobs 3 或 --jobs 4 防爆内存）：
python engine/render.py projects/my_topic --lang zh --det
python engine/render.py projects/my_topic --lang en --det
python engine/render.py projects/my_topic --lang zh --jobs 4
python engine/render.py projects/my_topic --lang en --jobs 4
```

### 第 6 步：导出事件并合成音频成片
```bash
python engine/render.py examples/my_topic --events
# 无旁白纯合成配乐：
python engine/audio.py examples/my_topic
# 或叠加外置 BGM：
python engine/audio.py examples/my_topic --bgm bgm.mp3 --bgm-db -10
# 或有旁白模式自动压低配乐：
python engine/audio.py examples/my_topic --tts examples/my_topic/audio/voice.wav
```

### 第 7 步：自动化质检与发布包
```bash
python engine/qa.py examples/my_topic/renders/final.mp4
```
确认 `1920x1080`、无黑屏/长静止帧、响度达标，最后补全 `publish.md`。
