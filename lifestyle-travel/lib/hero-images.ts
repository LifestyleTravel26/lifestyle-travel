// Fotos del hero de la home. Se muestran en orden y cambian solas.
// Para añadir una: copia el archivo a public/hero/ (una versión de 1400px y otra de 2000px de ancho)
// y agrégala aquí. "position" es el punto de la foto que debe quedar visible al recortarla.
export type HeroImage = { src: string; srcSet?: string; position?: string }

const local = (name: string, position = 'center'): HeroImage => ({
  src: `/hero/${name}.jpg`,
  srcSet: `/hero/${name}.jpg 1400w, /hero/${name}-2000.jpg 2000w`,
  position,
})

export const HERO_IMAGES: HeroImage[] = [
  local('sunset-wing', 'center 50%'),
  local('pink-window', 'center 45%'),
  local('night-wing', 'center 40%'),
  local('city-window', 'center 48%'),
  local('night-window', 'center 45%'),
  { src: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?q=80&w=1331&auto=format&fit=crop', position: 'center' },
]

// Segundos entre cada cambio de foto
export const HERO_INTERVAL_SECONDS = 6
