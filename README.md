# webtabs-glass-ui

一个 Claude Code Skill：把 Web Tabs 的界面风格用到任何项目。壁纸上是中性深色毛玻璃、白色文字和单色主按钮；后台系统则换成同一套圆角、字号、控件和动效的近实色「文档面」。

> A Claude Code skill that gives any project a wallpaper-and-glass, desktop-OS look, with a matching near-solid "document" look for admin apps. It ships copy-ready design tokens, component CSS, demo pages, and adapters for Element Plus, Tailwind CSS v4 and WPF. The docs are in Chinese.

| 玻璃窗口 | 后台 · 浅色 |
| --- | --- |
| ![设置窗口浮在模糊的壁纸上](assets/preview/glass-window.jpg) | ![浅色的生产工单页](assets/preview/app-light.jpg) |
| **后台 · 深色** | **手机** |
| ![深色的生产工单页](assets/preview/app-dark.jpg) | ![桌面、设置、后台和对话框的手机版](assets/preview/phone.jpg) |

## 安装

Windows（PowerShell）：

```powershell
git clone https://github.com/Envy-xx/webtabs-glass-ui "$HOME\.claude\skills\webtabs-glass-ui"
```

macOS / Linux：

```bash
git clone https://github.com/Envy-xx/webtabs-glass-ui ~/.claude/skills/webtabs-glass-ui
```

只给某个项目用，就克隆到那个项目的 `.claude/skills/` 下。装好后新开一个会话即可生效。

## 使用

在 Claude Code 里直接说需求：

- 「用 webtabs 风格做一个登录页」
- 「把这个 Element Plus 后台改成 Web Tabs 的风格」
- 「给这个 WPF 窗口换成 webtabs 的深色主题」

不用 Claude 也可以：把 `assets/webtabs/` 拷进项目，引入 `index.css`，照着样板页写。`assets/demo/` 里的三张样板页（桌面、后台、登录）双击就能打开。

## 内容

| 位置 | 是什么 |
| --- | --- |
| `SKILL.md` | 风格要点、怎么选「玻璃面」和「文档面」、禁忌、尺寸、自检清单 |
| `references/` | 视觉、组件、布局与手机、动效与毛玻璃的坑、各技术栈接入 |
| `assets/webtabs/` | 设计令牌、基础样式、组件样式、交互脚本、102 个图标、壁纸 |
| `assets/adapters/` | Element Plus、Tailwind CSS v4、WPF 的适配文件 |
| `assets/demo/` | 三张样板页 |

## 说明

- 在 Chrome 上核对过浅色、深色和手机尺寸；Firefox、Safari 和真实手机没有测过。用到了 `color-mix()`、`:has()` 和 `backdrop-filter`，需要 2023 年底以后的浏览器。
- Element Plus 按 2.14 核对，Tailwind 按 v4 编译核对，WPF 在 .NET 10 上渲染核对。其他组件库只有变量对照表，没有实测。
- `SKILL.md` 的描述里有「按我平时的风格做」这类作者自用的触发词，装给自己用时可以删掉，免得误触发。

## 许可

[MIT](LICENSE)。图标来自 [lucide](https://lucide.dev)，许可见 [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md)。
