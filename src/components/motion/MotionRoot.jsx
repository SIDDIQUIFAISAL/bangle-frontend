import { useEffect } from 'react'
import { createSmoothScroll, setScrollEngine } from './smoothScroll'

/**
 * Site-wide scroll reveal. Any element with `data-reveal` fades and rises into place
 * the first time it enters the screen. Children of `data-reveal-stagger` are revealed
 * one after another (60ms apart, restarting every 4 items so long grids don't lag).
 * Watches the page for new elements, so route changes and filter results animate too.
 * Does nothing when the person prefers reduced motion.
 */
const MotionRoot = () => {
  useEffect(() => {
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    // Smooth wheel scrolling on devices with a mouse or trackpad; phones keep native touch scrolling.
    let smooth = null
    if (window.matchMedia('(pointer: fine)').matches) {
      smooth = createSmoothScroll()
      setScrollEngine(smooth)
    }

    if (!('IntersectionObserver' in window)) return () => smooth?.destroy()

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )

    const prepare = (scope) => {
      scope.querySelectorAll?.('[data-reveal-stagger]').forEach((list) => {
        ;[...list.children].forEach((child, i) => {
          if (child.hasAttribute('data-reveal')) return
          child.setAttribute('data-reveal', '')
          child.style.setProperty('--reveal-delay', `${(i % 4) * 60}ms`)
        })
      })
      scope.querySelectorAll?.('[data-reveal]:not(.is-visible)').forEach((el) => io.observe(el))
    }

    prepare(document)
    root.classList.add('motion-ready')

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return
          if (n.parentElement?.hasAttribute('data-reveal-stagger')) prepare(n.parentElement.parentElement || document)
          else prepare(n.parentElement || n)
        })
      }
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      smooth?.destroy()
      setScrollEngine(null)
      root.classList.remove('motion-ready')
    }
  }, [])

  return null
}

export default MotionRoot
