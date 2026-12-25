# 组件清单

类名都来自 `assets/webtabs/components.css`，不依赖框架。完整可运行的写法看 `assets/demo/` 两张样板页，这里只列结构和要点。

目录：1 约定 · 2 外壳 · 3 容器 · 4 控件 · 5 浮层 · 6 数据与状态 · 7 原项目有、这里没带的

## 1. 约定

- 容器默认是玻璃面；加 `.is-surface` 变文档面。能加的有 `.wt-window`、`.wt-dialog`、`.wt-menu`、`.wt-sheet`。页面本身默认就是文档面。
- 自己写的容器用 `.wt-on-glass` 或 `.wt-on-surface` 切换整块的取值。
- 状态优先写 `aria-*`（`aria-current`、`aria-selected`、`aria-checked`、`aria-pressed`、`aria-expanded`、`aria-invalid`），样式会自动跟上，读屏软件也能用；`.is-active` 是备用写法。
- 图标用 lucide 组件；没有 npm 时用 `webtabs/icons.svg` 里的 102 个：`<svg class="wt-icon"><use href="/webtabs/icons.svg#i-search"/></svg>`。用 `file://` 直接打开的页面不能这样跨文件引用，把用到的 `<symbol>` 抄进页面（样板页就是这样）。GitHub、微信这类品牌标志用官方的单色图形。
- 只有图标的按钮必须写 `aria-label`。
- 隐藏元素用 `hidden` 属性。

## 2. 外壳（桌面型界面才需要）

```html
<div class="wt-wallpaper" style="background-image: url(bg.jpg); --wt-wallpaper-dim: .2"></div>

<header class="wt-menubar">
  <div class="wt-menubar__side"><button class="wt-menubar__item" aria-haspopup="menu" aria-expanded="false">编辑</button></div>
  <div class="wt-menubar__side"><span class="wt-menubar__item"><i class="wt-dot is-success"></i>4 人在线</span></div>
</header>

<div class="wt-island" role="status"><span>09:41</span><i class="wt-island__sep"></i><span>周四 · 主页面</span></div>

<nav class="wt-dock" aria-label="Dock">
  <button class="wt-dock__item is-running" aria-label="文件">
    <span class="wt-dock__icon"><img src="…" alt=""></span><span class="wt-tooltip">文件</span>
  </button>
  <i class="wt-dock__sep"></i>
</nav>
```

- 换壁纸就改 `background-image`，也可以在里面直接放 `<img>` 或 `<video>`。没有图片时用内置渐变，如 `background-image: var(--wt-wall-sand)`（还有 `aurora`、`ocean`、`forest`），或 `wallpaper-hills.svg`。让用户挑壁纸的那排缩略图，抄 `demo/desktop.html` 的设置窗口。
- 不要把 `url()` 存进自定义变量再给样式文件用：里面的相对路径会按样式文件所在目录去找。
- `.wt-dock` 要放大效果就调用 `bindDock(el)`。页面里有 Dock 时，轻提示会自动抬高。
- `.wt-search`（560×48 常驻搜索条）、`.wt-search-pill`（收起态）、`.wt-dots`（页码点）、`.wt-appicon`（图标加名称）写法见样板页。

## 3. 容器

**窗口**：遮罩和窗口是兄弟节点。

```html
<div class="wt-layer">
  <div class="wt-scrim"></div>
  <section class="wt-window is-surface" role="dialog" aria-modal="true" aria-labelledby="t"
           style="--wt-window-w: 960px; --wt-window-h: 680px">
    <header class="wt-titlebar">
      <div class="wt-titlebar__lead"><button class="wt-icon-btn" aria-label="返回">…</button><span>共 2 篇</span></div>
      <h2 class="wt-titlebar__title" id="t">文章</h2>
      <div class="wt-titlebar__tail">
        <button class="wt-btn is-sm is-primary">投稿</button>
        <div class="wt-traffic">
          <button class="is-close" aria-label="关闭"><svg class="wt-icon">…</svg></button>
          <button class="is-min" aria-label="最小化">…</button>
          <button class="is-zoom" aria-label="全屏">…</button>
        </div>
      </div>
    </header>
    <!-- 三选一 -->
    <div class="wt-window__body">普通内容</div>
    <div class="wt-window__paper">近实色纸面：文章、列表、编辑区，四周留 8px 窗口边</div>
    <div class="wt-split"><nav class="wt-sidebar">…</nav><div class="wt-split__main">…</div></div>
  </section>
</div>
```

全屏加 `.is-maximized`。没有最小化功能就不放黄灯，不要放一个点了没反应的。

**对话框**：优先用原生 `<dialog>` 加 `showModal()`，焦点圈定、Esc 关闭、最高层级都是现成的，进出场动画也写好了。

```html
<dialog class="wt-dialog is-surface" style="--wt-dialog-w: 440px" aria-labelledby="d">
  <h2 class="wt-dialog__title" id="d">新建工单</h2>
  <p class="wt-dialog__desc">可选的一句说明。</p>
  <form method="dialog">
    <div class="wt-dialog__body">字段…</div>
    <div class="wt-dialog__actions"><button class="wt-btn" value="cancel">取消</button><button class="wt-btn is-primary" value="ok">创建</button></div>
  </form>
</dialog>
```

取消在左、主操作在右，等宽。给第一个该填的输入框写 `autofocus`；删除类确认把 `autofocus` 给「取消」。

**整页应用** `.wt-app`：第一个子元素 `.wt-app__side`（含 `.wt-app__brand` 和若干 `.wt-nav-item`），然后 `.wt-app__bar`、`.wt-app__main`。想浮在壁纸上就再加 `.wt-on-glass`。手机上侧栏自动变成顶部横向滚动条。

**单张卡片的页面**（登录、注册、邀请）：`.wt-wallpaper` 后面放 `<main class="wt-gate"><section class="wt-dialog">…</section></main>`，手机上仍然居中。完整写法见 `demo/login.html`。

**小组件** `.wt-widget`：只用在壁纸上。内嵌小块自己写 `background: rgba(255,255,255,.08); border-radius: 12px`。

**卡片** `.wt-card`：窗口和应用里的分组。`.is-rows` 里放设置行，`.is-paper` 里放表格；带标题栏时用 `.wt-card__head` 加 `.wt-card__title`；底部放数量和分页用 `.wt-card__foot`。

**工具条** `.wt-toolbar`：筛选、搜索在左，给第一个靠右的按钮加 `.wt-push`。勾选了表格行之后，把工具条的内容换成「已选 3 项」加可做的动作和「取消选择」，不要另外弹一条。

**设置行**：

```html
<h3 class="wt-group-title">桌面</h3>
<div class="wt-card is-rows">
  <div class="wt-row">
    <div><span class="wt-row__label">天气氛围</span><span class="wt-row__desc">下雨时在壁纸上加一层细雨</span></div>
    <input type="checkbox" role="switch" class="wt-switch" aria-label="天气氛围">
  </div>
</div>
```

## 4. 控件

| 组件 | 写法 | 要点 |
|---|---|---|
| 按钮 | `.wt-btn` + `.is-primary` / `.is-ghost` / `.is-danger`；`.is-sm` / `.is-lg` / `.is-pill` / `.is-block` | 一个视图只有一个 primary；忙碌时放 `.wt-spinner` 并禁用 |
| 图标按钮 | `.wt-icon-btn`；圆形关闭键 `.wt-close` | 必须有 `aria-label` |
| 输入框 | `.wt-input`，`textarea` 同类；大号 `.is-lg` | 出错写 `aria-invalid="true"`，下面放 `.wt-field__error` |
| 带图标输入 | `<label class="wt-input-icon"><svg/><input class="wt-input"></label>` | |
| 字段 | `.wt-field` > `.wt-field__label` + 控件 + `.wt-field__hint` | 标签在上方，不用占位符代替标签 |
| 下拉 | `<span class="wt-select"><select>…</select></span>` | 展开的列表是系统样式；要完全一致就用按钮加 `.wt-menu` |
| 开关 | `<input type="checkbox" role="switch" class="wt-switch">` | 立即生效的设置才用开关；要点保存的用复选框 |
| 滑块 | `<input type="range" class="wt-slider">` | 调用 `bindSlider(el)`，拖动时实时生效 |
| 文字入口、分隔线 | `.wt-link`（忘记密码、查看全部）、`<div class="wt-divider">或</div>` | |
| 复选、单选 | `<input type="checkbox" class="wt-check">` | |
| 分段 | `.wt-segment` > `button[aria-checked]` | 2–4 个互斥项；再多就用下拉 |
| 胶囊 | `.wt-chip[aria-pressed]`；单独摆放时加 `.is-outlined` | 筛选、快捷值 |

## 5. 浮层

**菜单**

```html
<div class="wt-menu is-surface" role="menu" id="m" hidden>
  <button class="wt-menu__item" role="menuitem"><svg/>复制<span class="wt-menu__hint">Ctrl C</span></button>
  <hr class="wt-menu__sep">
  <button class="wt-menu__item is-danger" role="menuitem"><svg/>删除</button>
</div>
```

`openMenu(menu, 按钮或 { x, y })` 负责定位、翻转、方向键、Esc、点外面关闭和归还焦点。菜单放在 `<body>` 下，别放进有 `overflow: hidden` 或 `transform` 的容器。危险项放最后，前面加分隔线。

**轻提示** `toast('已删除 1 张工单', { action: '撤销', onAction })`。可以撤销的操作直接做完再给「撤销」，不要先弹确认框。

**通知卡片** `.wt-toast.is-card`：图标 + `.wt-toast__title` + `.wt-toast__text`，出现在右上角。

**提示** `.wt-tooltip`：深色小条，自己定位。

**底部面板** `.wt-sheet`：手机上代替菜单和侧栏，自带抓手。

## 6. 数据与状态

| 组件 | 写法 |
|---|---|
| 列表 | `.wt-list` > `.wt-list__item` > 头像或图标 + `.wt-list__main`（`__title`、`__sub`）+ `.wt-list__meta` |
| 表格 | `.wt-table`，外面套 `.wt-card.is-paper` 和一层可滚动的 `div`；数字列加 `.is-num`；选中行 `aria-selected="true"`；容器自己滚动时加 `.is-sticky` 钉住表头 |
| 指标 | `.wt-stats` 网格里放 `.wt-card.wt-stat` > `.wt-stat__label` + `.wt-stat__value`（单位用 `<small>`）+ `.wt-stat__note` |
| 详情 | `<dl class="wt-meta">` 里放若干 `<div><dt>车间</dt><dd>机加</dd></div>` |
| 标签 | `.wt-tag` + `.is-success` / `.is-warn` / `.is-danger`；要一眼跳出来加 `.is-solid`；正常状态用中性灰，不要每种状态都上色 |
| 角标、圆点 | `.wt-badge`（未读数）、`.wt-dot.is-success` |
| 进度 | `<div class="wt-progress" style="--value:.36"><span></span></div>` |
| 横条提醒 | `.wt-banner` + `.is-warn` / `.is-danger` / `.is-success` |
| 骨架 | `.wt-skeleton`，宽高写成和真实内容一样 |
| 空状态 | `.wt-empty` > `.wt-empty__title` + `.wt-empty__text` + 一个按钮 |
| 头像 | `.wt-avatar`，尺寸写 `--size: 32px`，没有图就放名字首字 |
| 长文 | `.wt-prose`，行宽 620 |
| 按键 | `<kbd class="wt-kbd">Ctrl K</kbd>` |

## 7. 原项目有、这里没带的

拖拽排序图标、文件夹展开、窗口最小化成贴边胶囊、灵动岛的展开卡片、日期面板。都和业务绑得很紧，需要时按 `visual.md` 和 `motion.md` 的规则做。

反过来，表格、整页应用外壳、指标卡、横条提醒这几样是照原项目的规则补出来的，原项目里没有一模一样的。
