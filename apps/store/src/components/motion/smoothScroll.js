/**
 * Small smooth-scroll engine (no dependency).
 * Mouse-wheel scrolling glides to its target with an eased follow instead of jumping
 * in steps. Touch, keyboard and scrollbar scrolling stay native. Wheel events inside
 * open drawers, menus or any scrollable panel are left alone, and the engine pauses
 * while a drawer has locked the page (body overflow hidden).
 */
const LERP = 0.1 // share of the remaining distance covered each frame
const MAX_STEP_LINE = 40 // px per "line" when the wheel reports lines

let engine = null

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight
const clamp = (v) => Math.max(0, Math.min(maxScroll(), v))
const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5)

// True when the wheel event should be handled natively (nested scroll areas, zoom, sideways).
const shouldSkip = (e) => {
  if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return true
  if (document.body.style.overflow === 'hidden') return true
  for (let el = e.target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.hasAttribute?.('data-native-scroll') || el.getAttribute?.('role') === 'dialog') return true
    const oy = getComputedStyle(el).overflowY
    if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight) return true
  }
  return false
}

export const createSmoothScroll = () => {
  let current = window.scrollY
  let target = current
  let raf = 0
  let tween = null // { from, to, start, duration } for programmatic scrolls
  let selfScrolling = false

  const frame = (now) => {
    raf = 0
    if (tween) {
      const t = Math.min(1, (now - tween.start) / tween.duration)
      current = target = tween.from + (tween.to - tween.from) * easeOutQuint(t)
      if (t >= 1) tween = null
    } else {
      current += (target - current) * LERP
      if (Math.abs(target - current) < 0.5) current = target
    }
    selfScrolling = true
    window.scrollTo(0, current)
    if (tween || current !== target) raf = requestAnimationFrame(frame)
  }
  const run = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  const onWheel = (e) => {
    if (shouldSkip(e)) return
    e.preventDefault()
    tween = null
    const unit = e.deltaMode === 1 ? MAX_STEP_LINE : e.deltaMode === 2 ? window.innerHeight : 1
    // Resync if something else moved the page since the last glide
    if (!raf) current = target = window.scrollY
    target = clamp(target + e.deltaY * unit)
    run()
  }

  // Keyboard, scrollbar, touch, find-in-page: follow the page instead of fighting it.
  const onScroll = () => {
    if (selfScrolling) {
      selfScrolling = false
      return
    }
    if (!raf) current = target = window.scrollY
  }

  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.documentElement.classList.add('smooth-engine')

  return {
    scrollTo(dest, { offset = 0, duration = 1, immediate = false } = {}) {
      const y = clamp((typeof dest === 'number' ? dest : dest.getBoundingClientRect().top + window.scrollY) + offset)
      if (immediate) {
        cancelAnimationFrame(raf)
        raf = 0
        tween = null
        current = target = y
        window.scrollTo(0, y)
        return
      }
      tween = { from: window.scrollY, to: y, start: performance.now(), duration: duration * 1000 }
      run()
    },
    destroy() {
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.classList.remove('smooth-engine')
    },
  }
}

export const setScrollEngine = (e) => {
  engine = e
}

/** Glide to an element (or its id), leaving room for the sticky header. */
export const smoothScrollTo = (target, offset = -88) => {
  const el = typeof target === 'string' ? document.getElementById(target) : target
  if (!el) return
  if (engine) engine.scrollTo(el, { offset, duration: 1.1 })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' })
}

/** Jump to the top without animation (used on page change). */
export const resetScroll = () => {
  if (engine) engine.scrollTo(0, { immediate: true })
  else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}
