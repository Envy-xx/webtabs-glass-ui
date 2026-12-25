/**
 * glass.js 的普通脚本版：内容相同，函数都挂在 window.WebTabs 上。
 * 给不用模块的页面（双击打开的 HTML、老项目、Razor 布局页）用；有构建工具时用 glass.js。
 */
window.WebTabs = (() => {
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ───────────────────────── 主题 ───────────────────────── */

  const THEME_KEY = 'wt.theme'
  const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)')

  /** 当前保存的模式：'light' | 'dark' | 'system' */
  function getTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY)
      return saved === 'light' || saved === 'dark' ? saved : 'system'
    } catch {
      return 'system'
    }
  }

  function applyTheme(mode) {
    const dark = mode === 'dark' || (mode === 'system' && systemDark().matches)
    document.documentElement.classList.toggle('dark', dark)
  }

  /** 切换主题：整页交叉淡化，不跳色 */
  function setTheme(mode) {
    try {
      localStorage.setItem(THEME_KEY, mode)
    } catch {
      /* 隐私模式：只在本次生效 */
    }
    if (document.startViewTransition && !reducedMotion() && !document.hidden) {
      document.startViewTransition(() => applyTheme(mode))
    } else {
      applyTheme(mode)
    }
  }

  /**
   * 启动时调用一次，并跟随系统变化。
   * 想彻底避免刷新白闪，把 references/porting.md 里那段内联脚本放进 <head>。
   */
  function initTheme() {
    applyTheme(getTheme())
    const media = systemDark()
    const onChange = () => getTheme() === 'system' && applyTheme('system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }

  /* ───────────────────────── 设备 ───────────────────────── */

  /** 弱机给 <html> 加 wt-low-spec：模糊减半、底色加实（tokens.css 里有对应取值） */
  function detectLowSpec() {
    const low = (navigator.hardwareConcurrency ?? 8) <= 4 || (navigator.deviceMemory ?? 8) <= 4
    document.documentElement.classList.toggle('wt-low-spec', low)
    return low
  }

  /** 手机键盘高度写进 --wt-kb，贴底的输入区和对话框靠它抬起来 */
  function trackKeyboard() {
    const viewport = window.visualViewport
    if (!viewport) return () => {}
    const root = document.documentElement
    let frame = 0
    const update = () => {
      frame = 0
      const gap = window.innerHeight - viewport.height - viewport.offsetTop
      // 小于 80 是地址栏伸缩；双指放大时可视区也会变小，那也不是键盘
      const height = viewport.scale < 1.05 && gap > 80 ? Math.round(gap) : 0
      root.style.setProperty('--wt-kb', `${height}px`)
    }
    const request = () => {
      frame ||= requestAnimationFrame(update)
    }
    viewport.addEventListener('resize', request)
    viewport.addEventListener('scroll', request)
    update()
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', request)
      viewport.removeEventListener('scroll', request)
      root.style.removeProperty('--wt-kb')
    }
  }

  /* ───────────────────────── 滑块 ───────────────────────── */

  /** 让 .wt-slider 已走过的一段跟着数值变色 */
  function bindSlider(input) {
    const paint = () => {
      const min = Number(input.min || 0)
      const max = Number(input.max || 100)
      const ratio = max > min ? (Number(input.value) - min) / (max - min) : 0
      input.style.setProperty('--pct', `${Math.min(1, Math.max(0, ratio)) * 100}%`)
    }
    input.addEventListener('input', paint)
    paint()
    return () => input.removeEventListener('input', paint)
  }

  /* ───────────────────────── Dock 波浪放大 ───────────────────────── */

  const DOCK_RADIUS = 170 // 影响范围（px）
  const DOCK_MAX = 0.45 // 正下方最多放大 45%

  /** 只写 transform 用的变量，不改布局：指针移动时不会引起重排 */
  function bindDock(dock) {
    let slots = []
    let width = 0
    let pointerX = null
    let frame = 0

    const measure = () => {
      width = dock.offsetWidth
      const left = dock.getBoundingClientRect().left
      slots = [...dock.children].map((el) => ({
        el,
        item: el.classList.contains('wt-dock__item'),
        size: el.offsetWidth,
        center: left + el.offsetLeft + el.offsetWidth / 2,
      }))
    }

    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      pointerX = null
      for (const { el } of slots) {
        el.style.removeProperty('--dock-scale')
        el.style.removeProperty('--dock-tx')
      }
      dock.style.removeProperty('--dock-bg-scale')
    }

    const paint = () => {
      frame = 0
      if (pointerX === null) return
      let total = 0
      const grown = slots.map((slot) => {
        if (!slot.item) return { scale: 1, extra: 0 }
        const t = Math.min(1, Math.abs(pointerX - slot.center) / DOCK_RADIUS)
        const scale = 1 + DOCK_MAX * Math.cos((t * Math.PI) / 2) ** 2
        const extra = (scale - 1) * slot.size * 0.9
        total += extra
        return { scale, extra }
      })
      let before = 0
      slots.forEach(({ el }, i) => {
        const { scale, extra } = grown[i]
        el.style.setProperty('--dock-scale', scale.toFixed(3))
        el.style.setProperty('--dock-tx', `${(before + extra / 2 - total / 2).toFixed(1)}px`)
        before += extra
      })
      dock.style.setProperty('--dock-bg-scale', Math.min(1.36, (width + total) / width).toFixed(3))
    }

    const onEnter = (event) => {
      if (event.pointerType === 'mouse') measure()
    }
    const onMove = (event) => {
      if (event.pointerType !== 'mouse' || reducedMotion()) return
      if (!slots.length) measure()
      pointerX = event.clientX
      frame ||= requestAnimationFrame(paint)
    }

    dock.addEventListener('pointerenter', onEnter)
    dock.addEventListener('pointermove', onMove)
    dock.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    return () => {
      reset()
      dock.removeEventListener('pointerenter', onEnter)
      dock.removeEventListener('pointermove', onMove)
      dock.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
    }
  }

  /* ───────────────────────── 菜单 ───────────────────────── */

  /**
   * 把菜单放到锚点旁边：默认在下方左对齐，放不下就翻到上方，永远不出屏幕。
   * anchor 可以是按钮元素，也可以是右键的坐标 { x, y }。
   */
  function placeMenu(menu, anchor, gap = 6) {
    const edge = 8
    const rect =
      anchor instanceof Element
        ? anchor.getBoundingClientRect()
        : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y }
    const space = anchor instanceof Element ? gap : 0
    const { offsetWidth: w, offsetHeight: h } = menu
    const below = window.innerHeight - rect.bottom - space - edge
    const above = rect.top - space - edge
    const up = h > below && above > below
    const left = Math.max(edge, Math.min(rect.left, window.innerWidth - w - edge))
    const top = up ? rect.top - space - h : rect.bottom + space
    menu.style.left = `${Math.round(left)}px`
    menu.style.top = `${Math.round(Math.max(edge, Math.min(top, window.innerHeight - h - edge)))}px`
    // 从靠近锚点的那一角展开
    menu.style.transformOrigin = `${Math.round(rect.left - left)}px ${up ? '100%' : '0'}`
  }

  /**
   * 打开菜单并接管：定位、方向键、Esc、点外面关闭、焦点归还。
   * menu 是已经在页面里的 .wt-menu（带 hidden），里面的可选项是 .wt-menu__item。
   * 返回关闭函数。用框架时可以只用 placeMenu，其余交给框架。
   */
  function openMenu(menu, anchor, onClose) {
    const back = document.activeElement
    menu.hidden = false
    placeMenu(menu, anchor)
    menu.classList.remove('wt-in-pop')
    void menu.offsetWidth
    menu.classList.add('wt-in-pop')
    if (anchor instanceof Element) anchor.setAttribute('aria-expanded', 'true')

    const items = () =>
      [...menu.querySelectorAll('.wt-menu__item')].filter(
        (el) => !el.disabled && el.getAttribute('aria-disabled') !== 'true',
      )

    const close = () => {
      if (menu.hidden) return
      menu.hidden = true
      if (anchor instanceof Element) anchor.setAttribute('aria-expanded', 'false')
      document.removeEventListener('pointerdown', onOutside, true)
      document.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('blur', close)
      menu.removeEventListener('click', onPick)
      if (back instanceof HTMLElement && document.contains(back)) back.focus({ preventScroll: true })
      onClose?.()
    }

    const onOutside = (event) => {
      if (menu.contains(event.target)) return
      if (anchor instanceof Element && anchor.contains(event.target)) return
      close()
    }

    const onPick = (event) => {
      if (event.target.closest('.wt-menu__item')) close()
    }

    const onKey = (event) => {
      const list = items()
      const at = list.indexOf(document.activeElement)
      const go = (index) => list[(index + list.length) % list.length]?.focus()
      if (event.key === 'Escape') {
        // 只关这一层，外面的窗口不跟着关
        event.stopPropagation()
        close()
      } else if (event.key === 'ArrowDown') go(at + 1)
      else if (event.key === 'ArrowUp') go(at < 0 ? -1 : at - 1)
      else if (event.key === 'Home') go(0)
      else if (event.key === 'End') go(-1)
      else if (event.key === 'Tab') return close()
      else return
      event.preventDefault()
    }

    document.addEventListener('pointerdown', onOutside, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', close)
    window.addEventListener('blur', close)
    menu.addEventListener('click', onPick)
    menu.tabIndex = -1
    menu.focus({ preventScroll: true })
    return close
  }

  /* ───────────────────────── 共享元素展开 ───────────────────────── */

  function inverse(panel, origin) {
    const rect = panel.getBoundingClientRect()
    if (!origin?.width || !rect.width) return null
    const dx = origin.left + origin.width / 2 - (rect.left + rect.width / 2)
    const dy = origin.top + origin.height / 2 - (rect.top + rect.height / 2)
    const sx = Math.max(0.18, Math.min(1, origin.width / rect.width))
    const sy = Math.max(0.18, Math.min(1, origin.height / rect.height))
    return `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`
  }

  /** 卡片从被点的小组件 / 图标处长大。origin 是点击时记下的 getBoundingClientRect() */
  function expandFrom(panel, origin) {
    const from = reducedMotion() ? null : inverse(panel, origin)
    if (!from) return Promise.resolve()
    return panel.animate(
      [
        { transform: from, opacity: 0.4 },
        { opacity: 1, offset: 0.55 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 420, easing: 'cubic-bezier(0.34, 1.35, 0.64, 1)' },
    ).finished
  }

  /** 关闭时缩回原位，结束后再移除元素 */
  function collapseTo(panel, origin) {
    const to = reducedMotion() ? null : inverse(panel, origin)
    if (!to) return Promise.resolve()
    return panel.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: to, opacity: 0 },
      ],
      { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
    ).finished
  }

  /* ───────────────────────── 轻提示 ───────────────────────── */

  let currentToast = null

  /** toast('已删除「周报」', { action: '撤销', onAction: undo }) */
  function toast(text, { action, onAction, duration = action ? 5000 : 2200 } = {}) {
    currentToast?.remove()
    const el = document.createElement('div')
    el.className = 'wt-toast wt-in-rise'
    el.setAttribute('role', 'status')
    const label = document.createElement('span')
    label.className = 'wt-truncate'
    label.textContent = text
    el.append(label)
    if (action) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'wt-toast__action'
      button.textContent = action
      button.addEventListener('click', () => {
        el.remove()
        onAction?.()
      })
      el.append(button)
    }
    document.body.append(el)
    currentToast = el
    const leave = () => {
      if (!el.isConnected) return
      if (reducedMotion()) return el.remove()
      el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(6px)' }], {
        duration: 200,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
        fill: 'forwards',
      }).finished.finally(() => el.remove())
    }
    const timer = setTimeout(leave, duration)
    return () => {
      clearTimeout(timer)
      leave()
    }
  }

  return { getTheme, setTheme, initTheme, detectLowSpec, trackKeyboard, bindSlider, bindDock, placeMenu, openMenu, expandFrom, collapseTo, toast }
})()
