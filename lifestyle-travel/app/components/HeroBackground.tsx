'use client'
import { useEffect, useState } from 'react'
import { HERO_IMAGES, HERO_INTERVAL_SECONDS } from '@/lib/hero-images'

export default function HeroBackground() {
  const [index, setIndex] = useState(0)
  // Solo se descargan la foto actual y la siguiente (las demás, cuando les toca)
  const [seen, setSeen] = useState(0)

  useEffect(() => {
    if (HERO_IMAGES.length < 2) return
    // Sin animación automática si la persona pidió menos movimiento
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setIndex(i => {
      const next = (i + 1) % HERO_IMAGES.length
      setSeen(s => Math.max(s, next))
      return next
    }), HERO_INTERVAL_SECONDS * 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      {HERO_IMAGES.map((img, i) => i <= seen + 1 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={img.src}
          src={img.src}
          srcSet={img.srcSet}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: img.position || 'center',
            opacity: i === index ? 1 : 0,
            transition: 'opacity 1.2s ease-in-out',
          }}
        />
      ))}
      {/* Velo oscuro para que el texto blanco se lea */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.40)' }} />
    </>
  )
}
