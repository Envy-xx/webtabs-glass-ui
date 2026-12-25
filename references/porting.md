# 接进各种项目

目录：1 普通网页 · 2 Vue · 3 React · 4 Tailwind v4 · 5 Element Plus · 6 其他组件库 · 7 WPF · 8 MAUI · 9 改造已有项目 · 10 换品牌色、换前缀

资产在本 Skill 的 `assets/` 下。拷进项目后就是项目自己的文件，可以改；改之前先看能不能只改令牌。

## 1. 普通网页（HTML、Razor Pages、MVC）

把 `assets/webtabs/` 整个拷到静态目录（Razor 是 `wwwroot/webtabs/`）：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<script>
  // 放在样式之前：先套上次的主题，刷新时不闪白
  (function () { try { var m = localStorage.getItem('wt.theme'); if (m === 'dark' || (m !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark') } catch (e) {} })()
</script>
<link rel="stylesheet" href="/webtabs/index.css">
<script type="module">
  import { initTheme, detectLowSpec, trackKeyboard } from '/webtabs/glass.js'
  initTheme(); detectLowSpec(); trackKeyboard()
</script>
```

双击就能打开的页面、不用模块的老页面，把 `<script type="module">` 换成普通脚本，函数都在 `window.WebTabs` 上（浏览器不允许 `file://` 页面加载模块）：

```html
<script src="webtabs/glass.classic.js"></script>
<script>const { initTheme, openMenu, toast } = WebTabs; initTheme()</script>
```

项目里原来有 Bootstrap 时，两套样式会互相影响（`body`、`button`、表格）。新页面单独用一个不引 Bootstrap 的布局页，别混在一页里。

## 2. Vue 3

拷到 `src/styles/webtabs/`，在 `main.ts` 里 `import './styles/webtabs/index.css'`，然后 `initTheme()`。

```vue
<Teleport to="body">
  <Transition name="wt-window" :duration="{ enter: 280, leave: 200 }">
    <div v-if="open" class="wt-layer">
      <div class="wt-scrim" @click="close" />
      <section class="wt-window" role="dialog" aria-modal="true">…</section>
    </div>
  </Transition>
</Teleport>
```

- 过渡名：窗口和对话框 `wt-window`（必须写 `:duration`），菜单 `wt-pop`，轻提示 `wt-rise`，底部面板 `wt-sheet`。
- `bindDock`、`bindSlider` 在 `onMounted` 调用，返回的清理函数在 `onBeforeUnmount` 调用。
- 把常用的封装成小组件（`AppWindow`、`AppButton`、`SettingRow`），类名写在里面，页面不直接堆类名。
- `scoped` 样式里写祖先条件，直接写 `html.dark .x`；写成 `:global(html.dark) .x`，后半截会被丢掉。

## 3. React

拷到 `src/styles/webtabs/`，入口文件 `import './styles/webtabs/index.css'`。

- 只要进场动画：加 `.wt-in-window`、`.wt-in-pop`、`.wt-in-rise`。需要退场动画时用原生 `<dialog>`，或配合动画库，时长照 `motion.md`。
- `<dialog>` 用 `ref.current.showModal()` 打开，不要只写 `open` 属性，那样没有遮罩也不圈定焦点。
- 状态写成 `aria-pressed={active}`，不用拼类名。
- Next.js：主题脚本放进 `app/layout.tsx` 的 `<head>`，给 `<html>` 加 `suppressHydrationWarning`。

## 4. Tailwind CSS v4

再拷 `assets/adapters/tailwind.css`，按它开头的顺序引入。注意 `components.css` 要写成 `@import '…' layer(components)`，否则工具类覆盖不了组件样式。

之后可以写 `bg-wt-control text-wt-muted rounded-wt-lg ease-wt-spring`。布局用工具类，材质和控件用 `.wt-*`，不要用一长串工具类再拼一遍按钮。

Tailwind v3 没有 `@theme`，在 `tailwind.config.js` 的 `theme.extend` 里把同样的名字指向 `var(--wt-…)`，并设 `darkMode: 'class'`。

## 5. Element Plus

```ts
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './styles/webtabs/index.css'
import './styles/element-plus.css'   // assets/adapters/element-plus.css
```

业务代码不用改，`<el-button type="primary">` 自动变成单色主按钮。按 2.14 渲染核对过：按钮、输入、下拉、日期、表格、分页、标签、开关、滑块、单选复选、标签页、菜单、卡片、对话框、确认框、消息、通知、树、步骤条、描述列表、警告条、折叠、空状态。级联、上传、穿梭框、日历等只跟着变量走，用到时看一眼。

- **项目里已有自己的样式变量**（如 `--app-bg`、`--app-primary`、`--el-color-primary`）：删掉对 `--el-*` 的覆盖，把自己的变量改成指向令牌，例如 `--app-bg: var(--wt-app-bg)`、`--app-text: var(--wt-text)`、`--app-border: var(--wt-border)`。这样页面不用逐个改。
- 页面里写死的十六进制颜色搜出来换成令牌。
- 按需引入样式（unplugin-vue-components）时，组件样式会晚于适配文件加载。把适配文件放在最后引入；仍被盖住的话，改成整包引入 Element Plus 样式。
- 表格操作列用 `<el-button link>`；状态列用 `<el-tag>`，正常状态用 `type="info"`，不要每种状态一个颜色。
- 删除类确认框把主按钮换成危险样式：`ElMessageBox.confirm(后果, '删除 3 条任务？', { confirmButtonText: '删除', confirmButtonClass: 'el-button--danger', cancelButtonText: '取消' })`。
- 图标从 `@element-plus/icons-vue` 换成 lucide；没条件换就全站统一用一套，不混用。
- 手机上适配文件已经处理：控件 40px 高、输入框 16px 字、对话框贴底、抽屉铺满。表格要自己处理：字段少就横向滚动，字段多就在窄屏改用 `.wt-list` 渲染同一份数据。侧栏里的 `el-menu` 会横排，但有二级菜单时放不下，改成一个菜单按钮加 `el-drawer`。
- 不经过构建、直接写在 HTML 里的模板，标签不能自闭合，要写 `<el-input></el-input>`。
- 弹层会挂到 `<body>`，取的是页面主题。整站都是玻璃面时给 `<body>` 加 `wt-on-glass`。

## 6. 其他组件库

思路一样：把它的变量指向 `--wt-*`，再改圆角、字号和主色。

| 含义 | 令牌 | Ant Design token | shadcn/ui 变量 | Naive UI common |
|---|---|---|---|---|
| 主色 | `--wt-primary` | `colorPrimary` | `--primary` | `primaryColor` |
| 主色上的字 | `--wt-on-primary` | `colorTextLightSolid` | `--primary-foreground` | 按钮的 `textColorPrimary` |
| 文字 / 次要 | `--wt-text` / `--wt-text-muted` | `colorText` / `colorTextSecondary` | `--foreground` / `--muted-foreground` | `textColor1` / `textColor3` |
| 页面底 / 容器底 | `--wt-app-bg` / `--wt-paper` | `colorBgLayout` / `colorBgContainer` | `--background` / `--card` | `bodyColor` / `cardColor` |
| 浮层底 | `--wt-popover-bg` | `colorBgElevated` | `--popover` | `popoverColor` |
| 边框 | `--wt-border` | `colorBorderSecondary` | `--border` | `borderColor` |
| 圆角 | 8 / 12 | `borderRadius` / `borderRadiusLG` | `--radius` | `borderRadius` |

Ant Design 和 Naive UI 会在脚本里拿颜色做运算，不能传 `var()`，要传实际色值：浅色主色 `#1d1f24`、深色 `#e8e8ea`，其余从 `tokens.css` 里抄。这张表没有逐个库实测，接入后要截图核对。

## 7. WPF

拷 `assets/adapters/wpf/` 三个文件到 `Themes/`：

```xml
<ResourceDictionary.MergedDictionaries>
  <ResourceDictionary Source="Themes/WebTabs.Light.xaml" />
  <ResourceDictionary Source="Themes/WebTabs.Controls.xaml" />
</ResourceDictionary.MergedDictionaries>
```

```csharp
// 切主题：整份替换画刷字典。界面里的颜色都要用 DynamicResource 引用才会跟着变
static void SetTheme(bool dark)
{
    var all = Application.Current.Resources.MergedDictionaries;
    var i = all.ToList().FindIndex(d => d.Source?.OriginalString is { } s && (s.Contains("WebTabs.Light") || s.Contains("WebTabs.Dark")));
    all[i] = new ResourceDictionary { Source = new Uri($"Themes/WebTabs.{(dark ? "Dark" : "Light")}.xaml", UriKind.Relative) };
}
```

- 样式：`WtButton`、`WtButtonPrimary`、`WtButtonGhost`、`WtButtonDanger`、`WtTextBox`（占位文字写在 `Tag`）、`WtComboBox`、`WtSwitch`、`WtNavItem`、`WtSegment` + `WtSegmentItem`、`WtCard`、`WtPaper`、`WtDataGrid`、`WtTag` + `Success` / `Warn` / `Danger`、`WtProgress`、`WtToolTip`、`WtTrafficLight`，文字 `WtTitle`、`WtText`、`WtMuted`、`WtStatValue`。用法照 `assets/demo/app.html` 的结构搭。
- 根元素写 `UseLayoutRounding="True"` 和 `TextOptions.TextFormattingMode="Display"`，13px 的字才清楚。
- 默认做文档面。WPF 没有现成的背景模糊，不要拿半透明色冒充毛玻璃，会很脏。Windows 11 可以用系统的 Mica / Acrylic 窗口背景（`DwmSetWindowAttribute`，属性 38），这一项没有实测。
- 自定义标题栏用 `WindowChrome`，标题栏高 44，三色按钮放右侧，从左到右关闭、最小化、最大化。
- 和 MaterialDesign 并存：样式都带键名，可以逐页替换。项目自己定义过画刷时（如 `AppBackgroundBrush`、`AppPrimaryBrush`），最省事的做法是只改那两份主题字典的颜色值：

| 常见键 | 浅色 | 深色 |
|---|---|---|
| 背景 | `#F5F6F8` | `#131417` |
| 卡片、纸面 | `#FCFCFD` | `#1B1C1F` |
| 边框 | `#E7E7EA` | `#323335` |
| 主色 / 主色上的字 | `#1D1F24` / `#FFFFFF` | `#E8E8EA` / `#14161A` |
| 主文字 / 次要文字 | `#18191C` / `#666669` | `#F2F3F5` / `#9C9D9F` |
| 成功 / 警告 / 危险 | `#1A7A35` / `#8A5200` / `#C92A2A` | `#5EE672` / `#FFD080` / `#FF6B63` |

深色主题里主色近白，原来写死的白色按钮文字要一起改成「主色上的字」。

## 8. MAUI

没有带现成文件。颜色照上表写进 `Resources/Styles/Colors.xaml`，用 `AppThemeBinding` 区分深浅；尺寸按手机规则：控件高 44、圆角 12、正文 15–16。

## 9. 改造已有项目

先定范围再动手，一次改一层，每层都截图核对：

1. **换令牌**：引入样式，把现有变量指过去。这一步通常就有七成像。
2. **换外壳**：侧栏、顶栏、页面底色。
3. **换高频组件**：按钮、输入、表格、对话框。
4. **扫尾**：搜写死的颜色、渐变、阴影、emoji、混用的图标。

不顺手改业务逻辑、接口和路由。页面里有自动化测试依赖的类名或文字时保留。

## 10. 换品牌色、换前缀

- 品牌色默认只进 logo、选中标记和图表。确实要主按钮带颜色时，在 `tokens.css` 三段语义令牌里一起改 `--wt-primary`、`--wt-primary-hover`、`--wt-on-primary`，并核对文字对比度不低于 4.5。不要选蓝到紫的渐变。
- 换前缀就把 `--wt-` 和 `.wt-` 整体替换。但保留原名有个好处：能和 Web Tabs 直接互相拷组件。
- 默认字体是系统字体，不用加载。要换字体只改 `--wt-font-family`。
