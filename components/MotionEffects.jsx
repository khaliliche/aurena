'use client'

import { useEffect, useRef, useState } from 'react'

export default function MotionEffects() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const sections = document.querySelectorAll(
      '#quality, #ingredients, #vedette, #packs, #products, #avis'
    )

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('aurena-reveal')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -10% 0px'
      }
    )

    sections.forEach((section) => {
      // Do not animate content already visible on page load.
      if (section.getBoundingClientRect().top >= window.innerHeight) {
        observer.observe(section)
      }
    })

    return () => observer.disconnect()
  }, [])

  return null
}

export function SwipeDots({ lang }) {
  const ref = useRef(null)
  const [active, setActive] = useState(0)
  const [count, setCount] = useState(0)

  const getTrack = () =>
    ref.current?.closest('section')?.querySelector('.snap-x')

  const getCards = (track) =>
    Array.from(track?.children || []).filter(
      (card) => card.matches('article, figure')
    )

  useEffect(() => {
    const track = getTrack()
    if (!track) return

    const update = () => {
      const cards = getCards(track)
      const bounds = track.getBoundingClientRect()
      const center = bounds.left + bounds.width / 2

      setCount(cards.length)

      let closest = 0
      let distance = Infinity

      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect()
        const d = Math.abs(rect.left + rect.width / 2 - center)

        if (d < distance) {
          closest = index
          distance = d
        }
      })

      setActive(closest)
    }

    update()

    track.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    const frame = requestAnimationFrame(update)

    const resize = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(update)
      : null

    resize?.observe(track)

    return () => {
      track.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
      resize?.disconnect()
    }
  }, [lang])

  const navigate = (index) => {
    const track = getTrack()
    const card = getCards(track)[index]

    if (!track || !card) return

    const a = track.getBoundingClientRect()
    const b = card.getBoundingClientRect()

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    track.scrollBy({
      left: b.left + b.width / 2 - a.left - a.width / 2,
      behavior: reduced ? 'instant' : 'smooth'
    })
  }

  return (
    <div
      ref={ref}
      className="aurena-dots md:hidden"
      role="group"
      aria-label={lang === 'ar' ? 'التنقل بين البطاقات' : 'Navigation des cartes'}
    >
      {count > 1 && Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`${lang === 'ar' ? 'البطاقة' : 'Carte'} ${index + 1}`}
          aria-current={active === index ? 'true' : undefined}
          onClick={() => navigate(index)}
          className={`aurena-dot ${active === index ? 'is-active' : ''}`}
        >
          <span />
        </button>
      ))}
    </div>
  )
}