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
3. **黄金 8 秒大白话钩子（先看懂画面，再听道理）**：严格执行“零专业术语 + 单个视觉焦点 + 标题即开场”开篇五条铁律——
   - **0–3 秒单焦点动作 + 一句大白话（<=15 字）**：第一屏只能有**1 个一眼看懂的具体动作/对比**，禁止第 0 帧铺满仪表盘、进度条、多组数字或抽象气泡。
   - **前 10 秒零行话禁令**：禁止出现“赔率、偏心、内耗、噪音、均值、概率推演、最大化者”等抽象术语，一律翻译成日常口语（如“投 100 次”、“赢了翻倍/输了归零”、“挑挑拣拣”）。
   - **标题与前 5 秒画面强绑定**：标题承诺什么问题，第 1 秒画面就必须直接演出那个问题，禁止挂羊头卖狗肉。
   - **节奏提前破题（允许第 4 小节 `~8.5s` 落片名卡）**：不要让观众在无鼓点铺垫里苦等 17 秒才看到正题标题；前 8 秒用现象+疑问 hook 住后，可直接落片名卡或卡点切入正片。
   - **3 秒路人盲测关卡**：渲染 `--stills 2.5` 后先自检——一个完全不懂该领域的外行看这张图 + 第一句字幕 3 秒，能否一口说出“这片要回答什么问题”？不能就重做开头。
4. **该画的画，该停的停**：提问、命名、结论、引文不硬配新动画——整片约五分之一的句子留白停住上一幕，让观众消化。
5. **一个世界、一套道具用到底**：镜头只做推拉或从内容内部长出转场，结尾回到开头画面形成闭环。
6. **纯函数 `seek(t)` 确定性渲染**：禁止 `Math.random()` 或跨帧保存状态；一切坐标与颜色只由时间 `t` 与固定种子 `VK.hash / VK.rng` 决定。
7. **一屏一件事，颜色即语义，精雕无框排版与双语字幕清晰无遮挡**：
   - **视觉精雕五条铁律与构图零重叠硬门禁（拒绝简陋与撞字）**：
     ① **去框令**：主舞台禁止堆砌带框大圆角 UI 卡片，优先用无框悬浮大字（`K.nakedMetric`）与细分割线；
     ② **去装饰英文标签令**：中文画面主舞台禁止出现 `PAIN / TARGET / SYSTEM CRASH` 等大写等宽英文，仅右上角保留真文献斜体出处（`K.citation`）；
     ③ **一物一图具象建模取代“万能圆球”**：禁止拿普通圆圈、`K.giltCoin` 或裸三角形冒充蛋糕/时钟/动物/饮品。必须按实体建模（3D 分层蛋糕 `K.cakeSlice`、N 边形雷达图 `K.radarChart` + 冲突 `✕`、带锯齿鳄鱼与皮靴 `K.alligatorBite`、奶茶 `K.milkTeaCup`、沙漏 `K.hourglass`、真实时钟表盘等）；
     ④ **中央舞台饱满占地与零字体重叠**：主视觉群在 `1920×1080` 内应充分占满中央舞台安全区（`x: 240..1680, y: 170..790`），告别“中间太小四周死黑”；严禁装饰线穿字、圆内文字溢出边界或低透明度暗字；切分图左右比例必须与左右数字严格同向；
     ⑤ **每 2.5 秒微动效 + 锚点转场 + 科普因果完整校验**：单屏静止不超过 `2.5s`；文案与屏上字必须因果链连贯（如造大炮抽走工人预算→面包厂减产物价涨→餐桌面包减少）、比喻贴合常识、主客体称呼与画面严格统一、标点正确（如“收到，辛苦了”）。
   - **字卡与字幕定稿参数**：成片固定 **`1920×1080 @ 30fps`**；中文版上方为中文主字幕（`42–48px`）、下方为英文第二翻译字幕（**`34px`**，较原 `31px` 再加大 10%），英文版上方为英文主字幕（`lorab` 加粗 `43px`）、下方为中文第二翻译字幕（**`31px`**）；中间主舞台字卡/图表核心文字须达到 `24–34px`（大数字 `50–122px`、最小标注不低于 `18–20px`）并同步加宽框体（详见 [visualization-design.md](references/visualization-design.md) 第五、六节）。
8. **事实与示意明确标注**：年份、人名、论文出处写入 `facts.md` 并上屏；模拟或比例压缩处必须写明“示意”。
9. **固定频道品牌双角水印**：所有成片必须调用 `K.watermark(fr, null, 0.85, { lang: LANG })`（使用 `engine/brand/cat_logo.png` 鎏金坐猫星辉图标），自动绘制左上角 `30px` 标（中文 `猫知大赏 · Vibe Catpedia` / 英文 `Vibe Catpedia · @VibeCatpedia`）与右下角放大 10% 的 `46px` 半透明角标（中文 `猫知大赏` / 英文 `Vibe Catpedia`），禁止替换为其他频道名称。
10. **默认黑金褐质感 `obsidian` + 双语旁白（恒定低底音无闪避）+ 3–5 秒收束结尾 + 按主题归档**：
   - **唯一固定主风格 `obsidian`**：默认锁定“黑金丝绒”（深黑褐炭底 `#060403` + 微暖琥珀光池 + 70% 留白 + 香槟金细线 + 朱红点缀），配合 `K.titleGilt` 与 `{ theme: 'obsidian' }`，严禁再默认出偏蓝 `night` 风格。
   - **默认启用有旁白模式**：`new_film.py` 默认生成 `narration.json`（中文 `zh-CN-YunxiNeural`，英文 `en-US-AndrewNeural`），先跑 `tts.py` 得出双语 `timeline_<lang>.json` 再由 `VK.loadTimeline(LANG)` 驱动字幕时间，确保说话自然不被压缩，再用 **`VK.snapBars(CONTENT_END, 112.9, 1)` 按单小节（`2.13s`）收尾**，让片尾仅留 **3–5 秒**余韵即结束（禁止对齐 4 小节干等 ~10 秒）。
   - **BGM 恒定更低底音不闪避（再调低 15%）**：混音时默认配乐为 `assets/music/vibe_doc_112_9_aggro.m4a`（纯配乐 `--bgm-db -8.5`）；挂载 `--tts` 时不使用会起起伏伏的 `sidechaincompress` 动态闪避，而是直接按 **`--tts-bed-db -12.0`** 将 BGM+音效恒定压在柔和背景底音水平。
   - **双语成片自动归档**：每次默认同时制作中/英独立双版，`META` 配置 `exportZh` / `exportEn` 后 Windows 本机自动分别存至 **`F:\完整影片-CH\`** 与 **`F:\完整影片-EN\`**。
11. **大纲与金句 10% 灵动润色权**：用户带来的脚本大纲或黄金句（如来自 Gemini App）须保持 **90% 主干思想与金句原貌**，同时授权在 **10% 范围内**对句式顺口度、过渡桥段与前 8 秒画面切入点做微调润色，不被原文死板限制发挥。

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
新专题目录统一采用 **`projects/<中文主题>_<英文简写>`**（如 `projects/最大化陷阱_maximizers_trap`），方便在目录中一眼识别主题：
```bash
python scripts/new_film.py "projects/中文主题_english_slug" --style obsidian --mode narrated --title "片名" --en-title "English Title"
```
填写 `facts.md` 与 `narration.json`（中/英双语逐句文案）。

### 第 2 步：文案与 7 列分镜表
填写 `storyboard.md`：`| # 时间 | 字幕/旁白 | 画法 | 屏上是什么，在干什么 | 屏上小字 | 观众明白了什么 | 声音 |`。
自检：遮住字幕一列，只读“屏上是什么，在干什么”，能否看懂全片在讲什么？

### 第 3 步：生成双语配音与时间轴（默认必走）
```bash
python engine/tts.py projects/my_topic
```
输出 `audio/voice_zh.wav` / `audio/timeline_zh.json` 与 `audio/voice_en.wav` / `audio/timeline_en.json`（含每一拍精确的 `start` / `end` / `dur`）。若推给云端 Modal，会自动在 `prepare_and_plan` 第一步完成。

### 第 4 步：编写 `film.js` 并先检查关键帧
先做最难的那一镜与开头 30 秒，使用看图命令检查构图与转场：
```bash
python engine/render.py examples/my_topic --serve
python engine/render.py examples/my_topic --sheet 16
python engine/render.py projects/my_topic --lang zh --stills 2.0 6.5 23.0
python engine/render.py projects/my_topic --motion 8.0 10.5 12
```
看图过四问（遮住字幕并亲眼打开截屏 `review/*.png` 检查）：这是什么具体实物（不能是几个圈/球）？它在干什么？观众明白了什么？**是否存在任何字体交叉重叠、线条穿字、框体溢出、文字过暗或图文左右比例反串？**
**追加第 2.5 秒路人盲测**：把 `2.5s` 关键帧+第一句字幕摆在完全外行面前，能否在 **3 秒内不靠术语** 一口说出这支片子要解答什么？若仍看不懂（画面多焦点、出现生涩行话或逻辑跳跃），必须重写开头与画面后再跑全片。

### 第 5 步：确定性校验与云端 Modal 全片渲染（默认仅走云端）
> **硬性约束**：除非用户明确要求“本地渲染”，否则**禁止在笔电或平板本机跑全片 `render.py`**（避免与云端 Modal 重复渲染）。本机只做秒级 `--det` / `--stills` 检查，全片渲染统一 `git push` 交给云端 Modal。
```bash
# 1. 云端 Modal 分布式切片并发（电脑 AGY 与平板 Termux AGY 唯一默认出片方式）：
git pull --rebase origin main && git add projects/my_topic && git commit -m "feat: add my_topic" && git push origin main

# 2. 仅当用户明确要求“本地渲染”时（16GB 内存笔电建议显式加 --jobs 3 或 --jobs 4）：
python engine/render.py projects/my_topic --lang zh --jobs 3
python engine/render.py projects/my_topic --lang en --jobs 3
```

### 第 6 步：导出事件并合成音频成片
```bash
python engine/render.py examples/my_topic --events
# 有旁白默认模式（恒定低底音 --tts-bed-db -10，无起伏闪避）：
python engine/audio.py projects/my_topic --lang zh --tts projects/my_topic/audio/voice_zh.wav
python engine/audio.py projects/my_topic --lang en --tts projects/my_topic/audio/voice_en.wav
# 若为无旁白纯配乐版：
python engine/audio.py projects/my_topic --lang zh
```

### 第 7 步：自动化质检与发布包
```bash
python engine/qa.py examples/my_topic/renders/final.mp4
```
确认 `1920x1080`、无黑屏/长静止帧、响度达标，最后补全 `publish.md`。
