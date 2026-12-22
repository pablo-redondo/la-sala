import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lockup } from '../src/lib/lockup.ts'

const TITLES = ['Up', 'El Señor de los Anillos: El Retorno del Rey', 'Your Name. 君の名は。', '¿Teléfono rojo? Volamos hacia Moscú', '2001: Una odisea del espacio']

test('no pierde ni reordena palabras al repartir el título en líneas', () => {
  for (const title of TITLES) assert.equal(lockup(title).map(l => l.text).join(' '), title)
})

test('el estirado se queda dentro de lo que admite la fuente y el alto dentro del hueco', () => {
  for (const title of TITLES) {
    const lines = lockup(title, 0.5)
    for (const { stretch } of lines) assert.ok(stretch >= 62 && stretch <= 125, `${title}: ${stretch}`)
    assert.ok(lines.length * lines[0].size * 0.86 <= 50.01, title)
  }
})

test('un título vacío no rompe la página', () => assert.deepEqual(lockup('   '), []))
