'use client'
import { useEffect, useState } from 'react'
import { HERO_IMAGES, HERO_INTERVAL_SECONDS } from '@/lib/hero-images'

export default function HeroBackground() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (HERO_IMAGES.length < 2) return
    // Sin animación automática si la persona pidió menos movimiento
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setIndex(i => (i + 1) % HERO_IMAGES.length), HERO_INTERVAL_SECONDS * 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      {HERO_IMAGES.map((src, i) => (
        <div
          key={src}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `linear-gradient(rgba(0,0,0,0.40), rgba(0,0,0,0.40)), url("${src}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            opacity: i === index ? 1 : 0,
            transition: 'opacity 1.2s ease-in-out',
          }}
        />
      ))}
    </>
  )
}
