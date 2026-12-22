# intelligentsaltyfish.github.io

智慧小咸鱼（intelligentsaltyfish）的个人主页项目。

## 目录结构

```text
intelligentsaltyfish.github.io/
├── index.html      # 页面主体结构（首屏、作品区、趣味档案、页脚、预览弹窗）
├── css/
│   └── style.css   # 视觉变量（配色/字体）、网格排版、响应式布局与克制动效
├── js/
│   └── main.js     # 档案分类筛选、实时北京时间、滚动入场与展签弹窗
└── README.md       # 使用与部署说明
```

## 本地预览

直接双击 `index.html` 在浏览器中打开，或在项目目录运行：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080` 查看效果。

## 部署到 GitHub Pages

1. 在 GitHub 新建公开仓库 `intelligentsaltyfish-0818.github.io`。
2. 在本目录执行：
   ```bash
   git init
   git add .
   git commit -m "feat: initial personal website"
   git branch -M main
   git remote add origin https://github.com/intelligentsaltyfish-0818/intelligentsaltyfish-0818.github.io.git
   git push -u origin main
   ```
3. 在仓库的 **Settings -> Pages** 中确认发布源为 `main` 分支根目录，稍等 1~2 分钟即可通过 `https://intelligentsaltyfish-0818.github.io` 访问。
