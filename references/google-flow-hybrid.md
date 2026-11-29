# Google Flow (Veo) 混合工作流与画风锁定规范

当某个镜头需要写实历史场景、复杂生物/物理流体或电影级实景运镜，纯 2D Canvas 难以做到足够真实时，使用 **Google Flow** 生成局部视频片段，再通过双层策略锁定全片画风一致：

---

## 一、 生成阶段：Google Flow 统一提示词前缀（Style-Lock Prefix）

### 1. 搭配「鎏金暗场 (`gilt`)」画风（如《运气的形状》《人生容错率》）
在你的主体动作描述前，固定拼接以下视觉约束：
> `Dark minimalist museum diorama aesthetic, deep obsidian charcoal background (#070401), warm amber and brushed antique gold rim lighting (#DDBD74), chiaroscuro studio spotlight from top center, subtle volumetric dust motes, matte texture, low saturation, zero modern UI, zero text, slow deliberate macro camera push-in, 16:9 cinematic composition, central subject framed in middle 55% leaving clean dark margins at top and bottom.`

### 2. 搭配「夜曲 (`night`)」画风（如《信息论》《熵》）
> `Deep cosmic midnight blue-black void (#03040A), crisp bioluminescent cyan-ice (#64E3F6) and pale gold (#F8D893) accents, minimalist scientific visualization, clean negative space around top 15% and bottom 20%, subtle dark vignette, zero text, zero watermark, smooth slow camera drift, 16:9.`

---

## 二、 后期融合：三步消除“拼贴违和感”

1. **统一调色与暗角裁剪（`clip_import.py`）**：
   ```bash
   python engine/clip_import.py flow_shot.mp4 projects/my_film/assets/clips/shot01 --style gilt --fps 30
   ```
   脚本会自动将 Google Flow 视频抽帧为确定性序列，并套用 `gilt`（压低饱和度 + 暖金阴影/高光平衡 + 暗角）或 `night`（冷冰蓝调色）滤镜，确保融入底层 Canvas 背景。
2. **边缘羽化 + 统一文字/胶片颗粒覆盖**：
   在 `film.js` 中用Canvas径向遮罩羽化视频四周，让画面由 `vk.js` 的 `grains` 胶片颗粒、左上角年份里程表/章节标与底部统一字幕**压在最上层**，视觉上立刻变成同一套渲染引擎。
3. **诚实标注**：按照 Vibe 知识大赏规范，使用 Google Flow 生成的片段角落保留极小 `AI 示意` 标注。
