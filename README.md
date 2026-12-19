# 星球漫游指南

一个以《小王子》星球旅行为线索的生日纪念网页模板。八颗星球、章节解锁、相册、微电影分镜、小游戏、烟花终章——全部为**占位示例内容**，供你替换成自己的故事。

## 这是什么

原生 HTML / CSS / JavaScript 写的静态站点，无需构建工具、无需后端。直接双击 `index.html` 或用任意静态服务器打开即可。

页面结构：

- 封面 → 星球地图 → 八颗星球依次解锁 → 终章
- 包含：报纸排版、地图与解锁动画、相册、微电影分镜、鸡蛋挑战、健身挑战、词汇挑战、心愿墙、礼物盒、生日信、烟花与流星雨

## 如何改成你自己的

所有需要替换的文案都标成了 `【……】` 占位提示，在文件里搜索 `【` 就能逐个找到：

- `assets/js/chapters.js` — 各章节标题、正文、照片图注
- `assets/js/letter.js` — 生日信（数组形式，每行一段）
- `assets/js/game-map.js` / `games-*.js` — 小游戏里的文案
- `index.html` — 页面标题、封面文字

图片占位：

- `assets/placeholder/photo.png` 与 `photo-01.webp` … `photo-41.webp` — 照片位
- `assets/placeholder/sticker.png` — 插画位

把它们换成你自己的图片（保持文件名一致即可）。背景插画、玫瑰、狐狸、小王子、字体都在 `assets/` 下，可以自由使用。

### 零代码改法（推荐新手）

不想碰代码？直接用页面自带的可视化编辑：

1. 浏览器打开 `index.html?edit=1`（或连点顶部标题 5 下）：点任意文字直接改，点照片可换图；
2. 打开 `index.html?photos=1`（或长按顶部标题 0.8 秒）：面板列出全站每一张照片位，点哪张换哪张；
3. 改完点工具条上的「导出改动」，下载 `星球漫游-我的改动.json`。

> 编辑模式的改动只保存在你这台电脑的浏览器里。要让所有人都看到，把 JSON 交给你的 AI 助手（或能运行脚本的人），
> 让它把照片写进 `assets/user/`、生成 `assets/js/user_edits.js` 并把文字覆盖固化进站点即可。也可以直接把 JSON 发给帮你做站的人。

### 建议先改的几处

按这个顺序替换，十五分钟就能变成你自己的站：

1. `index.html` — 封面书名、`【TA】`、`【N 岁生日快乐】`
2. `assets/js/chapters.js` — 搜 `【`，从上往下逐个替换（报纸头条、家乡、相遇、旅行、爱好、小游戏文案、终章祝福）
3. `assets/js/letter.js` — 生日信，一行一段
4. `assets/placeholder/` — 照片与插画换掉（文件名不变）
5. `assets/js/app.js` — 顶部 `BGM` 配置换成你有版权的音乐

### 关于示例文案

站内所有故事细节（相遇场景、旅行、小游戏里的玩笑、奖状落款）都已清空成 `【……】` 提示，示例句只是告诉你"这里可以写什么"，全部可以按自己的想法重写。两处人物背景插画（`assets/bg/p_birth.webp`、`p_finale.webp`）已替换为无文字的星空，可直接用。

## 目录

```
index.html                 页面骨架
assets/css/                样式
assets/js/chapters.js      章节内容（主要改这里）
assets/js/letter.js        生日信
assets/js/app.js           路由与导航
assets/js/games-*.js       小游戏
assets/js/reel.js          走马灯与烟花
assets/art|bg|scene|lp...  通用插画
assets/placeholder/        占位图与静音音频
assets/sfx/                烟花音效（CC0）
```

## 音频说明

`assets/sfx/` 里的烟花音效来自 Freesound，CC0 授权，可自由使用。背景音乐需在 `assets/js/app.js` 里自行填入你有版权的文件。

## 许可

代码 MIT。插画与字体版权归各自作者所有，仅作示例展示，商用请自行替换。
