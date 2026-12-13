import React, { useEffect, useId, useRef, useState } from 'react'
import { ArrowDownWideNarrow, Check, ChevronDown } from 'lucide-react'

/**
 * Sort dropdown: a pill button that opens a small animated menu.
 * Keyboard: Enter/Space/↓ opens, ↑/↓ move, Enter picks, Esc closes. Closes on outside click.
 */
const SortMenu = ({ options, value, onChange, align = 'right' }) => {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(() => Math.max(0, options.indexOf(value)))
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e) => !rootRef.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    listRef.current?.focus()
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const openMenu = () => {
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const choose = (opt) => {
    onChange(opt)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onListKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % options.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + options.length) % options.length) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(options[active]) }
    else if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') buttonRef.current?.focus() }
  }

  return (
    <div ref={rootRef} className="relative font-sans">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) { e.preventDefault(); openMenu() }
        }}
        className={`group inline-flex items-center gap-2 h-11 pl-4 pr-3 rounded-full border text-sm cursor-pointer transition-colors ${
          open ? 'border-ink bg-paper' : 'border-ink/20 bg-paper hover:border-ink/60'
        }`}
      >
        <ArrowDownWideNarrow size={15} strokeWidth={1.75} aria-hidden="true" className="text-ink/60" />
        <span className="text-muted">Sort:</span>
        <span className="text-ink font-medium">{value}</span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`text-ink/60 transition-transform duration-300 ease-[var(--ease-out-soft)] ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label="Sort products"
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onListKey}
          className={`absolute z-30 mt-2 min-w-56 p-1.5 rounded-2xl border border-rule bg-paper shadow-[0_18px_40px_-16px_rgba(23,20,18,0.3)] outline-none animate-in fade-in zoom-in slide-in-from-top origin-top ${
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
          }`}
        >
          {options.map((opt, i) => {
            const selected = opt === value
            return (
              <li
                key={opt}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={selected}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(opt)}
                className={`flex items-center justify-between gap-6 h-10 px-3 rounded-xl text-sm cursor-pointer transition-colors ${
                  i === active ? 'bg-secondary text-ink' : 'text-ink/75'
                } ${selected ? 'font-medium text-ink' : ''}`}
              >
                {opt}
                {selected && <Check size={15} strokeWidth={2} aria-hidden="true" className="text-madder" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default SortMenu
