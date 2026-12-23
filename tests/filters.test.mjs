import test from 'node:test'
import assert from 'node:assert/strict'
import { activeFilters, discoverHref, yearOptions } from '../src/lib/filters.ts'

test('los años sueltos llegan hasta el actual y enlazan con los tramos', () => {
  assert.deepEqual(yearOptions(2026).slice(1, 7).map(o => o.value), ['2026', '2025', '2024', '2023', '2022', '2020'])
})

test('quitar un filtro conserva los demás y vuelve a la primera página', () => {
  const active = activeFilters({ type: 'tv', genre: '18', rating: '7', page: '3' }, 'Drama')
  assert.deepEqual(active, [
    { label: 'Drama', href: '/discover?type=tv&rating=7' },
    { label: 'Nota 7 o más', href: '/discover?type=tv&genre=18' },
  ])
})

test('los valores por defecto o desconocidos no cuentan como filtros', () => {
  assert.deepEqual(activeFilters({ sort: 'popularity.desc', provider: 'nada', genre: '999' }), [])
  assert.equal(discoverHref({}), '/discover')
})
