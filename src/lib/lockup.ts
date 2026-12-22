// Compone títulos como en un cartel: cada línea se estira o se comprime (eje wdth
// de Archivo) hasta llenar el ancho. Se calcula con las medidas reales de la
// fuente, así que no hace falta JavaScript en el navegador ni hay saltos.

const CHARS = " ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789.,:;-–'’!?¡¿&()/ÁÉÍÓÚÜÇ"
// Avance de cada letra (milésimas de em) con peso 850.
const NARROW = [113, 515, 490, 509, 506, 457, 399, 538, 509, 253, 440, 506, 422, 691, 513, 513, 549, 479, 549, 503, 461, 466, 499, 481, 716, 493, 480, 469, 435, 366, 422, 432, 425, 432, 436, 388, 424, 436, 217, 217, 222, 222, 240, 310, 206, 201, 262, 417, 262, 417, 550, 377, 377, 275, 515, 457, 253, 549, 499, 499, 509]
const NORMAL = [185, 762, 762, 765, 767, 711, 654, 824, 810, 349, 648, 801, 645, 943, 810, 810, 821, 710, 821, 764, 709, 698, 808, 754, 989, 757, 755, 702, 646, 646, 646, 646, 646, 646, 646, 646, 646, 646, 325, 325, 334, 334, 333, 500, 271, 278, 324, 611, 324, 611, 852, 382, 382, 304, 762, 711, 349, 821, 808, 808, 765]
const WIDE = [297, 943, 922, 941, 933, 861, 803, 1012, 999, 384, 749, 970, 770, 1163, 997, 997, 1010, 863, 1010, 938, 875, 863, 979, 921, 1221, 950, 942, 867, 799, 717, 796, 801, 800, 801, 803, 740, 816, 803, 365, 365, 358, 365, 416, 625, 301, 315, 374, 729, 374, 729, 1033, 380, 380, 308, 943, 861, 384, 1010, 979, 979, 941]

const INDEX = new Map([...CHARS].map((c, i) => [c, i]))

function indexOf(c: string): number | undefined {
  // Las tildes que no están en la tabla miden lo mismo que su letra base.
  return INDEX.get(c) ?? INDEX.get(c.normalize('NFD')[0])
}

type Widths = { narrow: number; normal: number; wide: number }

function measure(text: string): Widths {
  let narrow = 0, normal = 0, wide = 0
  for (const c of text.toUpperCase()) {
    const i = indexOf(c)
    if (i === undefined) {
      // Otros alfabetos (japonés, coreano, cirílico…) usan una fuente del sistema que no se estira.
      const w = c.codePointAt(0)! >= 0x1100 ? 1030 : 900
      narrow += w; normal += w; wide += w
      continue
    }
    narrow += NARROW[i]; normal += NORMAL[i]; wide += WIDE[i]
  }
  return { narrow: narrow / 1000, normal: normal / 1000, wide: wide / 1000 }
}

/** Valor de wdth (62–125) con el que el texto mide `target` em. */
function stretchFor(w: Widths, target: number): number {
  if (w.wide === w.narrow) return 100
  const t = target <= w.normal
    ? 62 + 38 * (target - w.narrow) / (w.normal - w.narrow)
    : 100 + 25 * (target - w.normal) / (w.wide - w.normal)
  return Math.round(Math.min(125, Math.max(62, t)) * 10) / 10
}

/** `size` en porcentaje del ancho del contenedor (cqw). */
export type LockupLine = { text: string; size: number; stretch: number }

const FULL = 98.5

/** Reparte las palabras en `n` líneas lo más igualadas posible. */
function balance(words: string[], n: number): string[] {
  const lens = words.map(w => measure(w).normal + 0.185)
  const best: { cost: number; cut: number }[][] = Array.from({ length: n + 1 }, () =>
    Array.from({ length: words.length + 1 }, () => ({ cost: Infinity, cut: 0 })))
  best[0][0].cost = 0
  for (let k = 1; k <= n; k++) {
    for (let end = k; end <= words.length; end++) {
      let sum = 0
      for (let start = end - 1; start >= k - 1; start--) {
        sum += lens[start]
        const cost = Math.max(best[k - 1][start].cost, sum)
        if (cost < best[k][end].cost) best[k][end] = { cost, cut: start }
      }
    }
  }
  const lines: string[] = []
  let end = words.length
  for (let k = n; k > 0; k--) {
    const start = best[k][end].cut
    lines.unshift(words.slice(start, end).join(' '))
    end = start
  }
  return lines
}

/** Título a sangre. `maxHeight` es el alto máximo del bloque respecto a su ancho. */
export function lockup(title: string, maxHeight = 0.5): LockupLine[] {
  const words = title.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  let bestScore = -1
  let best: LockupLine[] = []
  for (let n = 1; n <= Math.min(6, words.length); n++) {
    const lines = balance(words, n)
    const widths = lines.map(measure)
    const size = Math.min(
      (maxHeight * 100) / (n * 0.86),
      ...widths.map(w => FULL / w.narrow),
    )
    const fill = Math.min(...widths.map(w => Math.min(1, (w.wide * size) / FULL)))
    const score = size * fill * fill
    if (score > bestScore) {
      bestScore = score
      best = lines.map((text, i) => ({
        text,
        size: Math.round(size * 100) / 100,
        stretch: stretchFor(widths[i], FULL / size),
      }))
    }
  }
  return best
}

export type WallRow<T> = { items: T[]; size: number; stretch: number }

/** Muro de títulos: agrupa varios títulos por línea y ajusta cada línea al ancho. */
export function wall<T extends { title: string }>(items: T[], targetSize = 7): WallRow<T>[] {
  const GAP = '  '
  const rows: WallRow<T>[] = []
  let group: T[] = []
  const text = (g: T[]) => g.map(i => i.title).join(GAP)
  const flush = () => {
    if (!group.length) return
    const w = measure(text(group))
    const size = Math.min(targetSize * 1.7, Math.max(FULL / w.wide, Math.min(targetSize, FULL / w.narrow)))
    rows.push({ items: group, size: Math.round(size * 100) / 100, stretch: stretchFor(w, FULL / size) })
    group = []
  }
  for (const item of items) {
    const next = [...group, item]
    if (group.length && measure(text(next)).narrow * targetSize > FULL) flush()
    group.push(item)
  }
  flush()
  return rows
}
