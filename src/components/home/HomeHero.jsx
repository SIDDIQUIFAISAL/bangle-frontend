import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { homeHeroSlides as slides } from '../../data/departmentsData'

const SLIDE_MS = 6000

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Home hero carousel. Large photograph on the left, the slide's story on the right,
 * and a row of department tabs with progress bars underneath.
 * Changes every 6 seconds; pauses on hover or keyboard focus, has a pause button,
 * and does not autoplay for people who prefer reduced motion.
 */
const HomeHero = () => {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [held, setHeld] = useState(false) // hover or focus inside the hero
  const running = playing && !held
  const slide = slides[index]

  const go = (i) => setIndex((i + slides.length) % slides.length)

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS)
    return () => clearTimeout(t)
  }, [running, index])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured departments"
      className="bg-paper border-b border-rule"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 lg:min-h-[calc(100vh-6.25rem)]">
        {/* Photographs, cross-fading */}
        <div className="lg:col-span-7 relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto bg-secondary overflow-hidden">
          {slides.map((s, i) => (
            <img
              key={s.id}
              src={s.image}
              alt={i === index ? s.alt : ''}
              aria-hidden={i !== index}
              fetchPriority={i === 0 ? 'high' : 'low'}
              style={{ objectPosition: s.position }}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                i === index ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}

          {/* Prev / next on the photo */}
          <div className="absolute bottom-4 right-4 flex gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-full bg-paper/90 text-ink flex items-center justify-center hover:bg-paper cursor-pointer"
            >
              <ChevronLeft size={18} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="w-11 h-11 rounded-full bg-paper/90 text-ink flex items-center justify-center hover:bg-paper cursor-pointer"
            >
              <ChevronRight size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Story + tabs */}
        <div className="lg:col-span-5 flex flex-col lg:border-l border-rule">
          <div
            className="flex-1 flex flex-col justify-center px-4 sm:px-8 lg:px-12 py-10 lg:py-14"
            aria-live={running ? 'off' : 'polite'}
          >
            <div key={slide.id} className="hero-text-in" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>
              <p className="font-sans text-xs uppercase tracking-[0.18em] text-muted">{slide.kicker}</p>
              <h1 className="mt-5 font-serif text-[40px] sm:text-6xl xl:text-7xl leading-[0.98]">{slide.title}</h1>
              <p className="mt-6 max-w-md font-sans text-base leading-relaxed text-ink/75">{slide.description}</p>
              <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-sans text-sm">
                {slide.links.map((l, i) => (
                  <Link
                    key={l.href}
                    to={l.href}
                    className={
                      i === 0
                        ? 'inline-flex items-center h-12 px-7 rounded-full bg-ink text-paper hover:bg-madder transition-colors'
                        : 'inline-flex items-center h-12 underline underline-offset-4 decoration-ink/30 hover:decoration-ink'
                    }
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Department tabs with progress bars */}
          <div className="border-t border-rule flex items-stretch font-sans text-sm">
            <ul className="flex-1 grid grid-cols-4" aria-label="Choose a slide">
              {slides.map((s, i) => {
                const active = i === index
                return (
                  <li key={s.id} className={i > 0 ? 'border-l border-rule' : ''}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={active ? 'true' : undefined}
                      className={`relative w-full h-14 px-3 text-left cursor-pointer ${active ? 'text-ink' : 'text-muted hover:text-ink'}`}
                    >
                      <span className="absolute top-0 left-0 right-0 h-0.5 bg-rule" aria-hidden="true" />
                      {active && (
                        <span
                          key={`${s.id}-${index}`}
                          aria-hidden="true"
                          className="absolute top-0 left-0 right-0 h-0.5 bg-ink origin-left"
                          style={{
                            animation: `hero-progress ${SLIDE_MS}ms linear forwards`,
                            animationPlayState: running ? 'running' : 'paused',
                          }}
                        />
                      )}
                      <span className="hidden sm:inline text-xs tabular-nums mr-2 text-muted">0{i + 1}</span>
                      {s.tab}
                    </button>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
              className="w-14 border-l border-rule flex items-center justify-center text-ink hover:bg-secondary cursor-pointer"
            >
              {playing ? <Pause size={16} strokeWidth={1.75} /> : <Play size={16} strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeHero
