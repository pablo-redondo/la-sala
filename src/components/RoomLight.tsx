'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// La película que miras ilumina la sala. Cualquier elemento con data-light="url"
// tiñe la interfaz al señalarlo; data-light-base fija la luz de la página.

type Light = { hue: number; chroma: number }

const cache = new Map<string, Promise<Light>>()

function fallbackLight(url: string): Light {
  let h = 0
  for (const c of url) h = (h * 31 + c.charCodeAt(0)) % 360
  return { hue: h, chroma: 0.1 }
}

function rgbToOklch(r: number, g: number, b: number) {
  const lin = (v: number) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  const R = lin(r), G = lin(g), B = lin(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const BB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  return { L, C: Math.hypot(A, BB), H: (Math.atan2(BB, A) * 180 / Math.PI + 360) % 360 }
}

/** Tono dominante: histograma de 24 tramos ponderado por saturación. */
function readLight(img: HTMLImageElement): Light {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, size, size)
  const { data } = ctx.getImageData(0, 0, size, size)
  const bins = Array.from({ length: 24 }, () => ({ w: 0, x: 0, y: 0, c: 0 }))
  let total = 0
  for (let i = 0; i < data.length; i += 4) {
    const { L, C, H } = rgbToOklch(data[i], data[i + 1], data[i + 2])
    if (L < 0.12 || L > 0.97) continue
    const w = C * C
    const bin = bins[Math.floor(H / 15) % 24]
    bin.w += w; bin.c += C * w
    bin.x += Math.cos(H * Math.PI / 180) * w
    bin.y += Math.sin(H * Math.PI / 180) * w
    total += C
  }
  const top = bins.reduce((a, b) => (b.w > a.w ? b : a))
  if (!top.w) return { hue: 60, chroma: 0.01 }
  const grey = total / (size * size) < 0.012 // blanco y negro
  return {
    hue: (Math.atan2(top.y, top.x) * 180 / Math.PI + 360) % 360,
    chroma: grey ? 0.015 : Math.min(0.15, Math.max(0.07, top.c / top.w)),
  }
}

/**
 * TMDB solo envía el permiso CORS cuando se le pide: una imagen que la página ya
 * mostró queda en caché sin él y no se podría leer. Por eso se usa otra URL.
 */
function samplingUrl(url: string): string {
  return url.includes('image.tmdb.org') ? url.replace(/\/t\/p\/\w+\//, '/t/p/w92/') : `${url}?light`
}

function lightOf(url: string): Promise<Light> {
  let light = cache.get(url)
  if (!light) {
    light = new Promise(resolve => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        try { resolve(readLight(img)) } catch { resolve(fallbackLight(url)) }
      }
      img.onerror = () => resolve(fallbackLight(url))
      img.src = samplingUrl(url)
    })
    cache.set(url, light)
  }
  return light
}

export default function RoomLight() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    let current = ''
    let timer: ReturnType<typeof setTimeout>

    async function shine(url: string) {
      if (url === current) return
      current = url
      if (!url) {
        root.style.removeProperty('--h')
        root.style.removeProperty('--c')
        return
      }
      const { hue, chroma } = await lightOf(url)
      if (current !== url) return
      root.style.setProperty('--h', hue.toFixed(1))
      root.style.setProperty('--c', chroma.toFixed(3))
    }

    const base = () => document.querySelector<HTMLElement>('[data-light-base]')?.dataset.lightBase ?? ''

    function onPoint(e: Event) {
      if (e instanceof PointerEvent && e.pointerType !== 'mouse') return
      const target = (e.target as Element).closest?.<HTMLElement>('[data-light]')
      clearTimeout(timer)
      timer = setTimeout(() => shine(target?.dataset.light || base()), target ? 90 : 500)
    }

    let lastBase = base()
    shine(lastBase)
    // La portada cambia su luz base al elegir otra película; Mi lista la pone al cargar.
    const observer = new MutationObserver(() => {
      const next = base()
      if (next === lastBase) return
      lastBase = next
      shine(next)
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-light-base'] })
    document.addEventListener('pointerover', onPoint)
    document.addEventListener('focusin', onPoint)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('pointerover', onPoint)
      document.removeEventListener('focusin', onPoint)
    }
  }, [pathname])

  return null
}
