# OpenBook 📖

> **Modern, Content-First, AI-Friendly Open Source Book Framework.**
> **现代化、内容优先、对 AI 友好的开源书籍框架。**

[English](#english) | [中文说明](#chinese)

---

<a name="english"></a>
## English

OpenBook is a premium boilerplate for creating digital books and documentation. Built with **Next.js 15**, **Tailwind CSS**, and **Velite**, it offers an Apple-style aesthetic and a powerful local CMS experience.

### ✨ Features
- **Apple-Style UX**: Minimalist, high-performance, and smooth interactions.
- **Creator Studio**: A dedicated local dashboard (`/studio`) to manage books, chapters, and articles without touching code.
- **Zen Editor**: Split-screen live preview with LaTeX (KaTeX) and GFM support.
- **GEO Optimized**: Native JSON-LD and structured data to help AI models (Perplexity, ChatGPT) understand your content better.
- **Bento-Style Library**: A beautiful homepage to showcase multiple books.
- **Zero-Config Deployment**: Optimized for Vercel with automatic caching.

### 🛠 Configuration (`config/site.yaml`)
OpenBook is driven by a single YAML file. You can customize your site without touching the code:
- `title/description`: Global SEO and branding.
- `ui.heroTitleSize`: Adjust the landing page impact (`small`, `medium`, `large`, `huge`).
- `nav`: Define your header navigation links.
- `features`: Toggle KaTeX math, search, and TOC.
- `logo`: Choose your brand icon and text.

### 🚀 Quick Start
1. **Clone & Install**:
   ```bash
   git clone https://github.com/MatNoble/OpenBook.git
   cd OpenBook
   npm install
   ```
2. **Run Dev**:
   ```bash
   npm run dev
   ```
3. **Write**: Access `localhost:3000/studio` to start creating.

### 🌐 Deployment
OpenBook is optimized for **Vercel**:
1. Push your code to GitHub.
2. Connect your repository to Vercel.
3. The `vercel.json` will automatically handle caching and URL cleaning.
4. **Environment Variables**: Set `NEXT_PUBLIC_APP_URL` to your domain for perfect SEO/Sitemap generation.

### 👤 About Author
**MatNoble** is a full-stack developer and mathematics enthusiast based in Shenzhen, China. 
- **Expertise**: Web Technologies, LaTeX, Educational Tech, and Mathematical Visualization.
- **Portfolio**: [blog.matnoble.top](https://blog.matnoble.top)
- **GitHub**: [@MatNoble](https://github.com/MatNoble)
- **Achievements**: Arctic Code Vault Contributor, creator of LaTeXRender and Marp-Theme-TKK.

---

<a name="chinese"></a>
## 中文说明

OpenBook 是一个为开发者和创作者打造的高品质在线书籍框架。它不仅追求视觉上的极致优雅（Apple 风格），更注重在 AI 搜索时代的传播效率。

### ✨ 核心特性
- **苹果级审美**: 极简设计、丝滑动画、响应式布局。
- **创作中心**: 专属本地后台 (`/studio`)，支持拖拽排序、章节管理，完全脱离手动修改文件的繁琐。
- **沉浸式编辑器**: 分屏实时预览，完美支持数学公式 (LaTeX) 和 GitHub 风格 Markdown。
- **GEO 引擎优化**: 内置 JSON-LD 结构化数据，确保你的知识能被 AI 大模型（如 Perplexity, ChatGPT）精准索引。
- **多书架架构**: 支持同时管理多本书籍，适合构建个人知识库或技术文档。
- **Vercel 预设**: 针对 Vercel 部署进行了深度优化，开箱即用。

### 🛠 配置说明 (`config/site.yaml`)
全站行为通过一个简单的 YAML 文件控制：
- `title/description`: 站点的名称和简介，用于 SEO。
- `ui.heroTitleSize`: 首页大标题字号（`small`, `medium`, `large`, `huge`）。
- `nav`: 顶栏导航链接配置。
- `features`: 数学公式、搜索、目录等功能的开关。
- `logo`: 自定义品牌图标和文字。

### 🚀 快速上手
1. **克隆并安装**:
   ```bash
   git clone https://github.com/MatNoble/OpenBook.git
   cd OpenBook
   npm install
   ```
2. **启动开发环境**:
   ```bash
   npm run dev
   ```
3. **开始写作**: 访问 `localhost:3000/studio` 进入管理后台。

### 🌐 部署指南
推荐部署在 **Vercel**:
1. 将代码推送到 GitHub 仓库。
2. 在 Vercel 中导入该仓库。
3. 项目内置的 `vercel.json` 已配置好强缓存和路径优化。
4. **环境变量**: 请设置 `NEXT_PUBLIC_APP_URL` 为你的正式域名，以生成正确的站点地图和 SEO 元数据。

### 👤 关于作者
**MatNoble** 是一位深耕于深圳的全栈开发者和数学爱好者。
- **专注领域**: Web 技术、LaTeX、教育技术及数学可视化。
- **个人博客**: [blog.matnoble.top](https://blog.matnoble.top)
- **GitHub**: [@MatNoble](https://github.com/MatNoble)
- **开源贡献**: Arctic Code Vault 贡献者，LaTeXRender 和 Marp-Theme-TKK 的作者。

### 📄 开源协议
本项目采用 **MIT License**。

---

Built with ❤️ by **MatNoble**.
