import React, { useState, useEffect, useRef, useCallback } from 'react'
import OriginButton from '../common/OriginButton'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { smoothScrollTo } from '../motion/smoothScroll'

const heroSlides = [
  {
    id: 1,
    tag: 'WOMEN · NEW SEASON',
    titleLine1: 'Sarees, kurtis',
    titleLine2: 'and easy dresses.',
    description: 'New styles for weddings, work and weekends, in breathable fabrics and sizes XS to XXL.',
    buttonText: 'SHOP WOMEN',
    buttonLink: '/women',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2400&q=85',
    imageAlt: 'Women in neutral, tailored outfits',
    objectPosition: 'object-center',
  },
  {
    id: 2,
    tag: 'MEN · SUITS & SHIRTS',
    titleLine1: 'Suits for the big day,',
    titleLine2: 'shirts for every day.',
    description: 'Tailoring, office shirts and weekend wear that fit well and last, in sizes S to XXL.',
    buttonText: 'SHOP MEN',
    buttonLink: '/men',
    image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=2400&q=85',
    imageAlt: 'Man wearing a navy suit outside a glass building',
    objectPosition: 'object-[70%_center] sm:object-center',
  },
  {
    id: 3,
    tag: 'TOYS · FOR LITTLE ONES',
    titleLine1: 'Toys they’ll love',
    titleLine2: 'for years.',
    description: 'Wooden trains, soft toys and games, sorted by age so choosing a gift is easy.',
    buttonText: 'SHOP TOYS',
    buttonLink: '/toys',
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=2400&q=85',
    imageAlt: 'Wooden toy train set with colourful blocks',
    objectPosition: 'object-center',
  },
  {
    id: 4,
    tag: 'JEWELRY · BRIDAL & DAILY',
    titleLine1: 'Gold for the wedding,',
    titleLine2: 'and every day after.',
    description: 'Kundan and polki sets for the big day, plus light earrings and bangles you can wear daily.',
    buttonText: 'SHOP JEWELRY',
    buttonLink: '/jewelry',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=2400&q=85',
    imageAlt: 'Gold necklace with a gemstone pendant',
    objectPosition: 'object-center',
  },
]

const DEFAULT_HEIGHT = 'h-[460px] xs:h-[480px] sm:h-[500px] md:h-[540px] lg:h-[580px] xl:h-[640px]'

/**
 * Full-width auto-playing carousel. Used on the home page (default slides)
 * and on every department page with that department's own slides.
 * A slide's `scrollTo` is the id of an element to glide to after its button is pressed,
 * e.g. the product grid when the button filters the current page.
 */
const HeroCarousel = ({ slides = heroSlides, label = 'Featured collections', heightClass = DEFAULT_HEIGHT }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [autoPlayKey, setAutoPlayKey] = useState(0)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const totalSlides = slides.length

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % totalSlides)
    setAutoPlayKey((k) => k + 1)
  }, [totalSlides])

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
    setAutoPlayKey((k) => k + 1)
  }, [totalSlides])

  const goToSlide = (index) => {
    setCurrentSlideIndex(index)
    setAutoPlayKey((k) => k + 1)
  }

  // Auto-play timer (6 seconds per slide), resets on user manual navigation or pause
  useEffect(() => {
    if (isPaused) return

    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % totalSlides)
    }, 6000)

    return () => clearInterval(timer)
  }, [isPaused, autoPlayKey, totalSlides])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextSlide()
      if (e.key === 'ArrowLeft') prevSlide()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [nextSlide, prevSlide])

  // Robust touch swipe support for mobile & tablet (with tap protection)
  const handleTouchStart = (e) => {
    const startX = e.touches[0].clientX
    touchStartX.current = startX
    touchEndX.current = startX // initialize to same so tap diff is 0!
  }

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return
    const diff = touchStartX.current - touchEndX.current
    const threshold = 45 // minimum pixel distance to trigger swipe

    if (diff > threshold) {
      nextSlide()
    } else if (diff < -threshold) {
      prevSlide()
    }

    // Reset coordinates after gesture completes
    touchStartX.current = 0
    touchEndX.current = 0
  }

  return (
    <section
      className="relative w-full overflow-hidden bg-[#1B1B1B] select-none"
      aria-label={label}
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Responsive Height Container */}
      <div className={`relative w-full ${heightClass}`}>
        {/* Slides rendering */}
        {slides.map((slide, index) => {
          const isActive = index === currentSlideIndex

          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
              aria-hidden={!isActive}
            >
              {/* High-Definition Photography with subtle ambient zoom */}
              <div className="relative w-full h-full">
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  className={`w-full h-full object-cover ${slide.objectPosition} transition-transform duration-7000 ease-out ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />

                {/* Cinematic multi-stop gradient scrims for pristine typography readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent sm:from-black/75 sm:via-black/35 sm:to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                {/* Text Overlay Content with pb-16/pb-20 on mobile to strictly prevent overlapping bottom controls */}
                <div className="absolute inset-0 flex items-center pb-16 sm:pb-0">
                  <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full">
                    <div className="max-w-xl lg:max-w-2xl text-left">
                      {/* Upper Tagline */}
                      <div
                        className={`inline-flex items-center gap-2 mb-2 sm:mb-4 transition-all duration-700 delay-100 ${
                          isActive
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-3'
                        }`}
                      >
                        <span className="h-px w-5 sm:w-8 bg-heading" />
                        <span className="text-[10px] sm:text-xs font-sans tracking-[0.22em] sm:tracking-[0.25em] uppercase text-stone-200 font-medium drop-shadow-sm">
                          {slide.tag}
                        </span>
                      </div>

                      {/* Main Headline */}
                      <h2
                        className={`font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-normal text-white leading-[1.1] tracking-tight mb-3 sm:mb-5 drop-shadow-md transition-all duration-700 delay-200 ${
                          isActive
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-4'
                        }`}
                      >
                        {slide.titleLine1} <br />
                        <span className="font-light italic text-[#EBE0D2]">
                          {slide.titleLine2}
                        </span>
                      </h2>

                      {/* Description (line-clamped to 2 lines on mobile) */}
                      <p
                        className={`text-xs sm:text-sm md:text-base text-stone-200/90 font-sans font-light leading-relaxed mb-5 sm:mb-8 max-w-xs sm:max-w-lg line-clamp-2 sm:line-clamp-none drop-shadow-sm transition-all duration-700 delay-300 ${
                          isActive
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-4'
                        }`}
                      >
                        {slide.description}
                      </p>

                      {/* CTA Button */}
                      <div
                        className={`transition-all duration-700 delay-400 ${
                          isActive
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-4'
                        }`}
                      >
                        <OriginButton
                          as={Link}
                          to={slide.buttonLink}
                          variant="glass"
                          onClick={() => slide.scrollTo && setTimeout(() => smoothScrollTo(slide.scrollTo), 60)}
                          className="h-11 sm:h-12 px-5 sm:px-8 text-[11px] sm:text-xs uppercase tracking-[0.2em] shadow-md"
                        >
                          <span>{slide.buttonText}</span>
                          <ArrowRight
                            size={14}
                            className="group-hover/origin:translate-x-1 transition-transform duration-300"
                          />
                        </OriginButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Desktop Side Navigation Arrows (Floating) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            prevSlide()
          }}
          aria-label="Previous slide"
          className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/25 backdrop-blur-xs transition-all duration-200 cursor-pointer focus:outline-none"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            nextSlide()
          }}
          aria-label="Next slide"
          className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/25 backdrop-blur-xs transition-all duration-200 cursor-pointer focus:outline-none"
        >
          <ChevronRight size={20} />
        </button>

        {/* Floating Slide Control Pill (Bottom Right) */}
        <div
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          className="absolute bottom-3 right-3 sm:bottom-6 sm:right-8 lg:right-12 z-20 bg-black/80 sm:bg-black/60 backdrop-blur-md px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-full border border-white/25 shadow-xl flex items-center gap-2 sm:gap-3 text-white"
        >
          {/* Slide Indicator Dots/Pills */}
          <div className="flex items-center gap-1 sm:gap-1.5" aria-label="Slide indicators">
            {slides.map((_, index) => {
              const isCurrent = index === currentSlideIndex
              return (
                <button
                  key={index}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    goToSlide(index)
                  }}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus:outline-none ${
                    isCurrent
                      ? 'w-5 sm:w-7 bg-white'
                      : 'w-1.5 sm:w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              )
            })}
          </div>

          {/* Slide Index Counter */}
          <span className="text-[10px] sm:text-xs font-serif tracking-widest text-white/90 pl-1 border-l border-white/20 select-none">
            0{currentSlideIndex + 1} <span className="text-white/40 font-light mx-0.5">/</span> 0{totalSlides}
          </span>

          {/* Quick Prev / Next Arrows with generous touch targets */}
          <div className="flex items-center gap-1 border-l border-white/20 pl-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prevSlide()
              }}
              aria-label="Previous Slide"
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 active:bg-white/30 rounded-full transition-colors cursor-pointer focus:outline-none"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                nextSlide()
              }}
              aria-label="Next Slide"
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 active:bg-white/30 rounded-full transition-colors cursor-pointer focus:outline-none"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroCarousel
