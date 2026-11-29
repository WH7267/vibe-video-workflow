# Vibe Video Workflow (`vibe-knowledge-studio`)

全流程 **「Vibe 知识大赏」AI 动态科普短片生产工作流**（1920×1080 @ 30fps）：
支持 **中文 / 英文独立成片双版本**、**无旁白电影感（`silent`）与 Edge-TTS 旁白（`narrated`）双模式**、**原创无版权 NumPy BGM 合成**，以及 **GitHub Actions 云端一键出片（手机端可触发下载）**。

---

## 一、 已固化的核心工程与素材

| 路径 | 说明 | 状态 |
|---|---|---|
| `SKILL.md` | 7 步标准流与 8 条核心铁律（含中心字卡大字号规范） | ✅ 固化 |
| `references/visualization-design.md` | 讲解设计、七列分镜表、1920×1080 字号/框体参数规范 | ✅ 固化 |
| `references/engine-api.md` | `VK` / `VKit` / `VStyles` JS API 与 CLI 速查 | ✅ 固化 |
| `references/google-flow-hybrid.md` | Google Flow 电影感空镜混合工作流规范 | ✅ 固化 |
| `engine/` | `vk.js`、`vk-kit.js`、`vk-styles.js`、`styles.json`、`render.py`、`audio.py`、`synth_bgm.py`、`tts.py`、`qa.py` | ✅ 固化 |
| `assets/music/vibe_doc_112_9_aggro.m4a` | **默认背景音**（112.9 BPM 纪录片强推动力原创无版权音轨） | ✅ 默认 |
| `assets/music/vibe_doc_112_9.m4a` | 标准版 112.9 BPM 纪录片原创背景音 | ✅ 备用 |
| `assets/music/war_finance_v4.m4a` | **战争/金融爆发风**（108 BPM 四段递进：40% 钩子 → 80% 主律动 → 防空警报桥段 → 120% 明亮铜管爆发） | ✅ 固化 |
| `examples/entropy_demo/` | 《为什么房间总会变乱？》60 秒标杆示例工程（含事实表、分镜、脚本） | ✅ 已验证 |
| `projects/survivorship_bias/` | 《幸存者偏差》中/英独立双版 145 秒完整工程（大字卡 + `lorab` 英文加粗字幕 + 真实论文档案） | ✅ 已通过质检 |
| `.github/workflows/render.yml` | GitHub 云端渲染工作流（Ubuntu + Chromium + FFmpeg + 自动打包 MP4） | ✅ 云端就绪 |

---

## 二、 本地快速使用（Windows / macOS / Linux）

```bash
# 1. 创建新专题骨架
python scripts/new_film.py projects/my_topic --style gilt --mode silent --title "片名" --duration 120

# 2. 浏览器实时预览（支持 ?lang=zh 或 ?lang=en）
python engine/render.py projects/my_topic --serve

# 3. 抽帧与动态检查（遮住底部字幕过三问）
python engine/render.py projects/my_topic --lang zh --stills 35.0 98.0 114.0
python engine/render.py projects/my_topic --lang en --stills 35.0 98.0 114.0
python engine/render.py projects/my_topic --det

# 4. 多进程全片渲染 + 事件混音（默认 vibe_doc_112_9_aggro.m4a）+ 自动质检
python engine/render.py projects/my_topic --lang zh --jobs 6
python engine/render.py projects/my_topic --lang zh --events
python engine/audio.py projects/my_topic --lang zh
python engine/qa.py projects/my_topic/renders/final_zh.mp4

# 如需切换战争/金融高燃风配乐：
python engine/audio.py projects/my_topic --lang zh --bgm assets/music/war_finance_v4.m4a
```

---

## 三、 脱离笔记本电脑：手机 / 云端渲染方案

1. **GitHub Actions 云端一键渲染（无需开电脑）**
   - 推送或更新仓库脚本后，在手机浏览器或 GitHub Mobile App 打开仓库 **Actions → `Cloud Render Vibe Video` → `Run workflow`**。
   - 选择项目目录（如 `projects/survivorship_bias`）、语言（`both` / `zh` / `en`）及 BGM 预设（`aggro` / `standard` / `war_finance`）。
   - 云端 Linux Runner 会自动安装 FFmpeg、Chromium、OFL 字体，完成渲染与 `qa.py` 质检后在页面底部生成可下载的 `rendered-videos`（`final_zh.mp4` / `final_en.mp4`）。
2. **音乐资产再合成**
   ```bash
   python engine/synth_bgm.py assets/music/war_finance_v4.m4a --bars 64 --preset war_finance --preview
   ```
