# 动效与毛玻璃的坑

## 1. 五条规则

1. **进场慢、退场快。** 进场 240ms `--wt-ease-out`，退场 160ms `--wt-ease-in`。人在等东西出现，不想等它消失。
2. **弹簧只给 `transform`。** 用在透明度、宽高、字号上会过冲，看起来像抖动。
3. **按下和松开用不同的时长。** 按下 90ms 立刻缩，松开 420ms 弹回，这就是「有触感」的来源。
4. **只动 `transform` 和 `opacity`。** 不动 width、height、top、padding、box-shadow、filter。进度条用 `scaleX`，全屏切换用 FLIP。
5. **从哪来回哪去。** 菜单从锚点那一角展开，卡片从被点的图标处长大，关闭时缩回去。

| 时长 | 用在 |
|---|---|
| `--wt-dur-instant` 90ms | 按下 |
| `--wt-dur-fast` 160ms | 悬停、菜单、退场 |
| `--wt-dur-base` 240ms | 窗口、对话框、开关 |
| `--wt-dur-slow` 420ms | 松手回弹、共享元素展开 |
| `--wt-dur-page` 480ms | 整页滑动 |

## 2. 常用配方

| 场景 | 做法 |
|---|---|
| 按钮 | 悬停换底色 160ms；按下 `scale(.97)` |
| 图标悬停 | `translateY(-5px) scale(1.1)`，影子换成 `--wt-shadow-icon-lift`；按下 `scale(.96)` |
| 菜单 | `scale(.96)` + 淡入 160ms，`transform-origin` 指向锚点；退场只淡出 120ms |
| 窗口 | 遮罩淡入 240ms；窗口 `translateY(8px) scale(.96)` 到原位 280ms 弹簧 |
| 轻提示 | `translateY(10px) scale(.96)` 上浮 350ms 弹簧 |
| 底部面板 | `translateY(100%)` 滑入 260ms，不用弹簧 |
| 卡片从图标展开 | `glass.js` 的 `expandFrom(panel, origin)`、`collapseTo` |
| Dock 放大 | `glass.js` 的 `bindDock`：半径 170px，正下方放大 45%，余弦平方衰减 |
| 主题切换 | `setTheme`：整页交叉淡化 400ms |
| 加载 | 骨架和真实内容同尺寸同圆角，透明度 .55 到 1 呼吸 1.5 秒 |

不做：无意义的循环动画、滚动时逐个飞入、超过半秒的过场。列表首次出现不逐条错开，用户是来干活的。

## 3. 毛玻璃的坑

都是原项目真实踩过的，现象很怪，不知道原因会查很久。

**淡入时毛玻璃最后一帧才突然出现**
祖先元素的 `opacity < 1`、`filter`、`mask`、`will-change: opacity` 会成为新的取样边界，里面的 `backdrop-filter` 看不到边界外的壁纸。
做法：透明度写在玻璃元素自己身上，遮罩和窗口做成兄弟节点各自淡入。组件样式里的 `.wt-window-enter-from .wt-window { opacity: 0 }` 就是这个意思。外层只做位移、缩放没问题。

**玻璃里套玻璃没效果**
同样的原因，内层只能取到外层的底色。内层改用白色透明度，或把它移出去做兄弟节点（搜索框和它的结果面板就是这样处理的）。

**动画结束后毛玻璃永远不生效**
关键帧里动过 `filter`，又写了 `animation-fill-mode: both` 或 `forwards`，结束后 `filter` 仍不是 `none`。只动透明度和位移，用 `backwards`。

**Vue 里弹簧动画在结尾顿一下**
`<Transition>` 只等根元素的过渡结束，里面更长的弹簧会被截断。写明时长：`:duration="{ enter: 280, leave: 200 }"`。

**外层用 transform 居中，入场动画又要用 transform**
居中改用 `margin-inline: auto` 或 grid，或用独立的 `translate`、`scale` 属性，两者互不覆盖。

## 4. 性能

- 同一屏同时可见的毛玻璃大致控制在十块以内（经验值）；长列表的每一行不要各自加模糊，整个列表共用一块。
- 背后是视频时，每一帧都要重新模糊。打开全屏弹层时暂停视频。
- 图标静止时不要常驻 `will-change` 或 3D 变换，只在悬停时加。
- 指针跟随类动画：先一次性量好位置，再在 `requestAnimationFrame` 里只写变量，不要边读边写。
- 弱机降级：启动时调用 `detectLowSpec()`，模糊减半、底色加实。系统开了「降低透明度」会自动变成近实色。

## 5. 减少动态效果

`base.css` 已经把 CSS 过渡和动画压到几乎为零，状态变化仍然可见。脚本动画要自己判断 `matchMedia('(prefers-reduced-motion: reduce)')`；`glass.js` 里的函数都判断过了。
