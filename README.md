# 给小盈同学的一封信 ♡

一封可以「亲手拆开」的网页情书 —— 根据手写信原稿制作。

- 收信人：小盈同学
- 写信人：小阳同学
- 时间：2026 年 · 年末

## 效果一览

1. **信封场景**：暖粉色晨光背景 + 飘落的花瓣与爱心，中央的信封带着火漆印（「阳」），轻轻呼吸。轻触信封 → 火漆印散开、信封盖翻开、信纸从信封里探出来。
2. **信纸场景**：印着凯蒂猫和三丽鸥风爱心虚线的信纸，正文用毛笔手写体逐段浮现（滚动到哪，写到哪），关键词带荧光笔高亮和波浪线。
3. **手写原稿**：信纸末尾附了两张真实手写信的照片，点击可以用灯箱放大查看。
4. **表白提问**：「那么，你愿意让我做你男朋友吗？」
   - 「愿意 ♡」→ 满屏爱心烟花 + 爱心雨，弹出「小盈同学，以后请多指教。」
   - 「再想想…」→ 这个按钮不太听话：鼠标一靠近就跑，点也点不到，越跑越小，还会换台词（手机端点击也会跑）。
5. **背景音乐**：主题曲为郭顶《我们俩》（`assets/music/womenlia.mp3`，拆信时从歌曲开头自动循环播放）；右下角 ♪ 按钮可随时暂停/继续。若 mp3 文件缺失，会自动退回 Web Audio 实时合成的八音盒旋律兜底。
6. **再读一遍**：成功页可以回到信封，重新拆一次。

## 文件结构

```
love-letter/
├── index.html            # 页面结构（正文文字都在这里）
├── css/style.css         # 样式与动画
├── assets/music/          # womenlia.mp3 放这里（背景音乐《我们俩》）
├── js/main.js            # 交互：拆信、粒子烟花、音乐播放器、按钮逃跑
├── assets/
│   ├── fonts/MaShanZheng-subset.woff2   # 手写体（马善政毛笔楷书，按页面用字裁剪）
│   ├── originals/letter-1.jpg / letter-2.jpg  # 手写信照片（已压缩）
│   ├── cover.png         # 分享封面图
│   └── favicon.svg
├── .nojekyll             # GitHub Pages 不做 Jekyll 处理
└── README.md
```

## 本地预览

直接用浏览器打开 `index.html` 即可；或者起一个静态服务：

```bash
python -m http.server 8765
# 打开 http://127.0.0.1:8765/
```

## 在线地址

GitHub Pages：<https://li-2019220129.github.io/love-letter/>

## 想改点什么

- **改信的内容**：编辑 `index.html` 里 `.letter-lines` 下的段落即可。注意：换行用 `<br>`，一段一个 `<p class="reveal indent">`；高亮用 `<span class="hl">文字</span>`，波浪线用 `<span class="wave">文字</span>`。
- **改名字**：`index.html` 里搜索「小盈」「小阳」；`assets/fonts` 的手写体子集是按当前用字裁剪的，如果新增了生僻字，会回退到系统楷体，想要统一的字体可重新做子集（见下）。
- **改配色**：`css/style.css` 顶部 `:root` 变量。
- **手写体子集重新生成**（可选）：

  ```bash
  pip install fonttools brotli
  python -m fontTools.subset MaShanZheng-Regular.ttf --text-file=用到的字.txt --flavor=woff2 --output-file=assets/fonts/MaShanZheng-subset.woff2
  ```

  字体来源：Google Fonts 的 Ma Shan Zheng（SIL OFL 协议）。

## 部署（GitHub Pages）

```bash
git init
git add .
git commit -m "给小盈同学的一封信"
git branch -M main
git remote add origin https://github.com/li-2019220129/love-letter.git
git push -u origin main
```

然后在仓库 `Settings → Pages` 里把 Source 设为 `main` 分支的 `/ (root)` 即可。

## 说明

- 纯静态页面，没有构建步骤，也没有外部 CDN 依赖（字体、图片、音乐全部本地化），国内访问 GitHub Pages 也能正常显示。
- 已适配手机端（微信内打开也可以）：信封、信纸、提问卡片都会自适应缩放。
