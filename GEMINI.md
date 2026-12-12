# Vibe Video Workflow (`vibe-knowledge-studio`)

当你在本工作区创作新的「Vibe 知识大赏」科普/历史/财经短片时，必须遵循以下已验证定稿规范：

1. **阅读主流程与项目命名**：先读 [SKILL.md](SKILL.md)、[references/visualization-design.md](references/visualization-design.md) 与 [references/engine-api.md](references/engine-api.md)。新建专题目录统一采用 **`projects/<中文主题>_<英文简写>`** 格式（如 `projects/最大化陷阱_maximizers_trap`），禁止只用纯英文缩写。
2. **双语独立成片、活性时长与 3–5 秒片尾收束**：每次创作必须同时输出 **中文独立版（`--lang zh`）** 与 **英文独立版（`--lang en`）**，保持真实论文/文献考据，画面节奏稳重清晰。**采用“活性时长 + 1 小节紧致收束”**：严禁为了凑 2 分钟而压缩公式或案例；先把主题、生活例子与公式代入演示完全讲透，再以 `LAST_SUB_END + 3.0` 调用 `VK.snapBars(CONTENT_END, 112.9, 1)` **按单小节（`2.13s`）对齐片尾**，让片尾停留严格控制在一句话回味的 **3–5 秒**（严禁对齐 4 小节造成 ~10 秒干等）：
   - **中文版字幕**：上方中文主字幕（`42–48px`），下方英文第二翻译字幕（**`34px`**，即原 `31px` 再放大 10%）。
   - **英文版字幕**：上方英文主字幕（`43px`、`lorab` 加粗），下方中文第二翻译字幕（**`31px`**，`serifr`）。
   - 统一调用 `K.subs(fr, t, SUBS, style, { lang: LANG })` 或 `VStyles.caption(fr, t, SUBS, PROFILE, { lang: LANG })`。
   - **黄金 8 秒大白话开场钩子（定稿铁律）**：① `0–3s` 只放 **1 个具体视觉焦点** + 1 句 `<=15` 字日常大白话（禁止一开局堆仪表盘/进度条/多组数字）；② **前 10 秒零专业术语**（禁“赔率/均值/内耗/最大化者”等行话）；③ 标题承诺什么，第 1 秒就演什么（音画同题）；④ 节奏可从第 4 小节（`~8.5s`）提前落片名卡破题，避免铺垫过慢；⑤ 本机必做 `--stills 2.5` **3 秒路人盲测**（外行 3 秒看懂问题才算过关）。
3. **固定黑/金/褐高级质感主风格（`obsidian`）、去 PPT 精雕规范与字卡参数**：
   - 所有新片默认锁定 **`obsidian`「黑金丝绒」风格**（禁止默认使用偏蓝 `night`）：纯深黑褐炭底 `#060403` + 微弱暖琥珀中心光池 `#1F150C` + 70% 以上留白 + 香槟金/象牙白细线与字卡 + 朱红 `#D9583C` 警示点缀（`K.titleGilt` 与 `{ theme: 'obsidian' }`）。
   - **视觉精雕五禁令与构图比例硬标准（告别简陋/重叠/空虚感）**：
     ① **去框令**：主舞台禁止拿大圆角粗边框 `rect` 堆面板（优先用无框悬浮 `K.nakedMetric`、细线分割）；
     ② **去装饰英文标签令**：中文版主舞台严禁出现 `PAIN / TARGET / SYSTEM CRASH / OUTPUT` 等全大写等宽英文标签，仅右上角保留斜体原著文献 `K.citation`；
     ③ **一物一图具象精雕（定制绘制为主，禁用圆球/简笔画偷懒）**：禁止火柴人/单圆/裸三角形代替具体实物——每期须针对各自专属剧情在 `film.js` 中**现行定制开发全新具象场景与器物**（如运囚船、破窗汽车、24h 时钟、饱满豌豆荚等）；高频通用物件可复用或沉淀入 `VKit`（如 `K.cakeSlice` 分层蛋糕、`K.radarChart` 雷达图、`K.alligatorBite` 鳄鱼、`K.milkTeaCup` 奶茶、`K.hourglass` 沙漏），`VKit` 只是零件库与精雕底线，绝不限制只用已有组件；
     ④ **中央舞台饱满占地（+20%~35%）与零字体重叠**：在维持 `55%–65%` 四周呼吸留白前提下，中心主角与双栏构图须充分展开（占据 `x: 240..1680, y: 170..790`），禁止缩在极小一块区域显得空虚；严禁分割线/圆环装饰线穿过文字或文字溢出圆圈；每次出图后必用 `read_file` 亲眼查验 `--stills`（含 `2.0s / 6.5s / 23.0s`）确保零字体交叉重叠与可读亮度；
     ⑤ **同幕逐句高亮点亮 + 渐进箭头导视 + 科普大白话因果铁律（严禁五句话停同一死画面）**：单屏绝对静止不得超 **2.5 秒**；**严禁让 3–5 句以上旁白（如 20–45 秒）停在静态多格字卡/同一静止图上只靠微小光晕撑场**。凡跨越多个分镜节拍（`≥ 2` 句）的共享大舞台，必须为每一句台词绑定可见的**逐句焦点切换**：依次点亮当前讲到的环节（未讲到保持暗态或半隐，讲过的退暗让位）、沿因果链动态长出高亮箭头 `K.luminaBranch` 指向当前步骤、或在后半段（如讲到现代类比“打印机+天价墨盒”时）在同舞台内部平滑切入对应具象新道具，做到“嘴念到哪一步，眼前的光与箭头就指到哪一步”；同时所有旁白与标牌须保持**因果链不跳步、比喻符合日常常识、主体统一不串台、人物名称音画严格一致**（如分蛋糕写“孩子 A/B”而非“甲方/乙方”，标点完整如“收到，辛苦了”）。
   - **大纲与金句 10% 灵动润色权**：用户自带的大纲或黄金句（如来自 Gemini App）须保持 **90% 主干与核心金句还原**，但允许对最多 **10%** 的字句衔接、口语节拍与开场切入点灵活再创作，兼顾忠于原意与视觉节奏爆发力。
   - 成片固定 **`1920×1080 @ 30fps`**；中间主舞台字卡/图表/时间轴严格按 `references/visualization-design.md` 第五节大字号规范执行（标题 `30–34px`、行标签 `28–32px`、大数字 `50–122px`、正文 `24–28px`、注释不低于 `18–20px`），并同步加宽框体防裁切。
4. **固定品牌水印与默认配乐**：
   - 水印已内置于 `K.watermark(fr, null, 0.85, { lang: LANG })`（基于 `engine/brand/cat_logo.png` 鎏金坐猫星辉图标），自动同时绘制左上角 `30px` 精简标与右下角放大 10% 的 `46px` 半透明角标（中文版显示 `猫知大赏`，英文版显示 `Vibe Catpedia`）；**所有新片必须调用 `K.watermark`，禁止写死其他频道水印文字**。
   - **默认配乐 + 有旁白恒定更轻底音（再降 15%）**：`engine/audio.py` 默认使用 `assets/music/vibe_doc_112_9_aggro.m4a`（112.9 BPM 原创无版权曲，无旁白 `--bgm-db -8.5`）。**所有新片默认开启有旁白模式（`--mode narrated` + `narration.json`）**：中/英双语分别由 `tts.py`（`zh-CN-YunxiNeural` + `en-US-AndrewNeural`）先生成 `voice_zh.wav / timeline_zh.json` 与 `voice_en.wav / timeline_en.json`，`film.js` 通过 `VK.loadTimeline(LANG)` 对齐语速后再 `VK.snapBars(CONTENT_END, 112.9, 1)` 对齐收尾（片尾控制在 3–5 秒）；**BGM 不做起伏闪避（禁用 `sidechaincompress`）**，而是通过 `--tts-bed-db -12.0` 恒定保持在柔和清晰的底音音量；必要时按 `references/google-flow-hybrid.md` 融入 1–2 个 Google Flow 电影镜头。
5. **渲染与云端 Modal 并发出片（默认只走云端，严禁本机重复全片渲染）**：
   - **唯一默认出片路径（电脑 AGY 与平板 Termux AGY 通用）**：完成 `facts.md`、`storyboard.md`、`film.js`（以及可选 `narration.json`）后，**只执行** `git pull --rebase origin main && git add projects/<topic> && git commit -m "feat: add <topic>" && git push origin main`——GitHub Actions（`.github/workflows/render.yml`）会自动调用 **`engine/modal_render.py`** 启动多容器切片并发渲染中/英双版，通过 `qa.py` 质检后同时上传 **Artifact** 并自动发布到 **GitHub Release（直链下载 `.mp4`，手机/平板无需解压；中文版由 `engine/release_name.py` 自动将 `exportZh` 转为拼音命名 `<PinYin>_zh.mp4` 如 `KaiLiGongShi_zh.mp4`，避免 GitHub 过滤汉字退化成 `zh.mp4`，并在 Release 说明中附中文原标题对照）**。
   - **严禁本机默认跑全片渲染**：无论是 Windows 笔电还是平板 Termux，**除非用户明确指定“本地渲染 / 渲到 F 盘”，否则一律禁止在本机启动全片 `render.py` 渲染（也不得为了归档 `F:\完整影片-*` 而顺手在本地重渲）**，避免与云端 Modal 重复渲染拖慢笔电。本机仅可按需跑秒级轻检（`--det` / `--stills` / `--sheet` / `--serve`）。
   - **仅当用户明确要求本地渲染时**：在 16GB 内存笔电上加 `--jobs 3` 或 `--jobs 4`；`META` 填好 `exportZh` / `exportEn` 后，`audio.py` 混音会自动备份成片至 **`F:\完整影片-CH\<中文主题>.mp4`** 与 **`F:\完整影片-EN\<English Topic>.mp4`**。
