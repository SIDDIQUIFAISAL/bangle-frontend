import React, { useRef, useState } from 'react'

/**
 * Origin button: on hover a circle of colour grows out of the exact point where the
 * pointer entered until it covers the whole pill, and the label switches colour.
 * On leave the circle shrinks back towards where the pointer left.
 * Keyboard focus fills from the centre. Pure CSS transitions, no animation library.
 *
 * Renders a <button> by default; pass `as={Link}` with `to`, or `as="a"` with `href`.
 *
 * Variants (site colours):
 *  - solid:   ink pill, fills with madder
 *  - outline: ink outline, fills with ink, label turns paper
 *  - light:   paper pill (for dark/madder backgrounds), fills with ink
 *  - glass:   translucent white outline (for photos), fills with white, label turns ink
 */
const VARIANTS = {
  solid: { base: 'bg-ink text-paper border-ink', fill: 'bg-madder', hoverText: 'text-paper' },
  outline: { base: 'bg-transparent text-ink border-ink', fill: 'bg-ink', hoverText: 'text-paper' },
  light: { base: 'bg-paper text-ink border-paper', fill: 'bg-ink', hoverText: 'text-paper' },
  glass: { base: 'bg-white/10 text-white border-white/70 backdrop-blur-xs', fill: 'bg-white', hoverText: 'text-ink' },
}

const SIZES = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-7 text-sm',
  lg: 'h-14 px-8 text-base',
}

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

// Diameter of a circle centred at (x, y) that still covers every corner of the box.
const coverDiameter = (w, h, x, y) =>
  Math.ceil(2 * Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y)))

const OriginButton = React.forwardRef(
  (
    {
      as: Component = 'button',
      variant = 'solid',
      size = 'md',
      className = '',
      children,
      disabled,
      type,
      onPointerEnter,
      onPointerLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const innerRef = useRef(null)
    const [fill, setFill] = useState({ x: 0, y: 0, d: 0, on: false })
    const v = VARIANTS[variant] || VARIANTS.solid

    const setRefs = (node) => {
      innerRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    }

    const place = (clientX, clientY, on) => {
      const el = innerRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = clientX == null ? r.width / 2 : clientX - r.left
      const y = clientY == null ? r.height / 2 : clientY - r.top
      setFill({ x, y, d: coverDiameter(r.width, r.height, x, y), on })
    }

    const handleEnter = (e) => {
      onPointerEnter?.(e)
      if (disabled) return
      // Move the (still invisible) circle to the entry point first, then grow it next frame.
      place(e.clientX, e.clientY, false)
      requestAnimationFrame(() => setFill((f) => ({ ...f, on: true })))
    }
    const handleLeave = (e) => {
      onPointerLeave?.(e)
      place(e.clientX, e.clientY, false)
    }
    const handleFocus = (e) => {
      onFocus?.(e)
      if (!disabled && e.currentTarget.matches(':focus-visible')) place(null, null, true)
    }
    const handleBlur = (e) => {
      onBlur?.(e)
      setFill((f) => ({ ...f, on: false }))
    }

    const isButton = Component === 'button'

    return (
      <Component
        ref={setRefs}
        type={isButton ? type || 'button' : undefined}
        disabled={isButton ? disabled : undefined}
        aria-disabled={!isButton && disabled ? true : undefined}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={`group/origin relative isolate inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border font-sans font-medium whitespace-nowrap select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${v.base} ${SIZES[size] || SIZES.md} ${className}`}
        {...props}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -z-10 rounded-full ${v.fill}`}
          style={{
            left: fill.x - fill.d / 2,
            top: fill.y - fill.d / 2,
            width: fill.d,
            height: fill.d,
            transform: `scale(${fill.on ? 1 : 0})`,
            transition: `transform 500ms ${EASE}`,
          }}
        />
        <span
          className={`relative inline-flex items-center gap-2 transition-colors duration-300 ${fill.on ? v.hoverText : ''}`}
        >
          {children}
        </span>
      </Component>
    )
  }
)

OriginButton.displayName = 'OriginButton'

export default OriginButton
