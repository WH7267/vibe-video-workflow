# Google Flow (Veo) 可选增强镜头提示词（Style-Lock）

> 本片主体（轰炸机弹孔分布、1943 SRG 实测表、100 架机群存活模拟）已由代码 100% 精确绘出。若你想把开场（0–6s）或中段（25–30s）升级为 Google Flow 实景电影镜头，可直接复制以下提示词生成后，用 `clip_import.py` 导入并自动锁定 `gilt` 暗金色调。

## 镜头 A（开场 0–6s：暗金机库轰炸机）
`Dark minimalist museum diorama aesthetic, deep obsidian charcoal background (#070401), warm amber and brushed antique gold rim lighting (#DDBD74), chiaroscuro top spotlight illuminating the silhouette of a vintage 1943 WWII four-engine propeller bomber inside a shadowy hangar, slow deliberate macro camera push-in, floating fine dust motes, low saturation, zero text, zero modern UI, 16:9 composition leaving clean dark space at top and bottom.`

## 镜头 B（中段档案桌：1943 哥伦比亚研究组）
`Dark minimalist archival film aesthetic, deep obsidian background (#070401), warm amber desk lamp spotlight from above illuminating a vintage 1943 paper blueprint of a propeller airplane and brass calipers on dark walnut wood, subtle floating dust motes, slow smooth top-down dolly shot, low saturation, zero readable text, 16:9.`

## 导入命令
```bash
python engine/clip_import.py flow_hangar.mp4 projects/survivorship_bias/assets/clips/hangar --style gilt --fps 30
```
