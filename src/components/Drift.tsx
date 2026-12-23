'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useMotion } from '@/lib/use-motion'

const SPEED = 26 // px por segundo
const REST = 2500 // ms quieta después de tocarla o moverla a mano

/** Con decimales: offsetLeft redondea y el bucle daría un saltito. */
const distance = (a: Element, b: Element) => b.getBoundingClientRect().left - a.getBoundingClientRect().left

/**
 * Fila que avanza sola, despacio y en bucle. Se detiene al señalarla, al tocarla o al
 * entrar con el teclado, y se puede arrastrar. Es un scroll normal: el dedo y el
 * trackpad funcionan igual que siempre.
 */
export default function Drift({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const copy = useRef<HTMLUListElement>(null)
  const motion = useMotion()
  const [overflows, setOverflows] = useState(false)
  const [near, setNear] = useState(false)
  const loops = motion && overflows && near

  // Solo se mueven las filas que no caben, y la copia que cierra el bucle se crea al acercarse.
  useEffect(() => {
    const el = box.current!
    const resize = new ResizeObserver(() => {
      // Durante el cambio de página React ya ha soltado la lista y esto aún puede llegar.
      if (list.current) setOverflows(list.current.offsetWidth > el.clientWidth)
    })
    resize.observe(el)
    resize.observe(list.current!)
    const approach = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      approach.disconnect()
    }, { rootMargin: '300px 0px' })
    approach.observe(el)
    return () => {
      resize.disconnect()
      approach.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!loops) return
    const el = box.current!
    // La copia es para la vista y el ratón; el teclado recorre solo la lista original.
    copy.current!.querySelectorAll('a').forEach(a => { a.tabIndex = -1 })

    let frame = 0
    let last = 0
    let position = el.scrollLeft
    let speed = 0
    let visible = false
    let hovered = false
    let touching = false
    let restUntil = 0

    const tabbed = () => el.contains(document.activeElement) && document.activeElement!.matches(':focus-visible')

    function step(now: number) {
      if (!list.current || !copy.current) return
      const dt = Math.min(now - last, 50) / 1000
      last = now
      const still = hovered || touching || now < restUntil || tabbed()
      // Arranca y frena con suavidad.
      speed += ((still ? 0 : SPEED) - speed) * Math.min(1, dt * 4)
      // Si alguien la ha movido a mano, se sigue desde ahí.
      if (Math.abs(el.scrollLeft - position) > 2) position = el.scrollLeft
      if (speed > 0.5) {
        position += speed * dt
        const period = distance(list.current, copy.current)
        if (position >= period + list.current.offsetLeft) position -= period
        el.scrollLeft = position
      }
      frame = requestAnimationFrame(step)
    }

    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (visible) {
        last = performance.now()
        frame = requestAnimationFrame(step)
      }
    })
    watch.observe(el)

    const rest = () => { restUntil = performance.now() + REST }
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') hovered = true }
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') hovered = false }
    const touch = () => { touching = true }
    const release = (e: TouchEvent) => { touching = e.touches.length > 0; rest() }
    // Mientras dura la inercia del dedo no se toca el scroll.
    const scrolled = () => { if (Math.abs(el.scrollLeft - position) > 2) rest() }
    const passive = { passive: true }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('touchstart', touch, passive)
    el.addEventListener('touchend', release, passive)
    el.addEventListener('touchcancel', release, passive)
    el.addEventListener('scroll', scrolled, passive)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('touchstart', touch)
      el.removeEventListener('touchend', release)
      el.removeEventListener('touchcancel', release)
      el.removeEventListener('scroll', scrolled)
    }
  }, [loops])

  // Arrastrar con el ratón.
  useEffect(() => {
    const el = box.current!
    let from: { x: number; left: number } | null = null
    let dragged = false

    function down(e: PointerEvent) {
      dragged = false
      if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, left: el.scrollLeft }
    }
    function move(e: PointerEvent) {
      if (!from) return
      const dx = e.clientX - from.x
      if (!dragged && Math.abs(dx) < 6) return
      dragged = true
      el.classList.add('is-dragging')
      let left = from.left - dx
      // Con la copia puesta se puede arrastrar sin fin en los dos sentidos.
      if (copy.current) {
        const start = list.current!.offsetLeft
        const period = distance(list.current!, copy.current)
        const wrap = left < 0 ? period : left >= period + start ? -period : 0
        from.left += wrap
        left += wrap
      }
      el.scrollLeft = left
    }
    function up() {
      from = null
      el.classList.remove('is-dragging')
    }
    // Soltar después de arrastrar no debe abrir la ficha.
    function click(e: MouseEvent) {
      if (!dragged) return
      dragged = false
      e.preventDefault()
      e.stopPropagation()
    }
    const noGhost = (e: DragEvent) => e.preventDefault()
    el.addEventListener('pointerdown', down)
    el.addEventListener('click', click, true)
    el.addEventListener('dragstart', noGhost)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('click', click, true)
      el.removeEventListener('dragstart', noGhost)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  return (
    <div ref={box} className={`drift ${className}`}>
      <ul ref={list}>{children}</ul>
      {loops && <ul ref={copy} aria-hidden>{children}</ul>}
    </div>
  )
}
