import assert from 'node:assert/strict'
import { test } from 'node:test'
import { edgeCacheControl } from '../worker/cache-policy.mjs'

const maxAge = path => Number(edgeCacheControl(path).match(/max-age=(\d+)/)[1])

test('las fichas se guardan un día', () => {
  for (const path of ['/tmdb/movie/550', '/tmdb/tv/1399/temporada/2', '/person/287', '/movie/tt0111161']) {
    assert.equal(maxAge(path), 86_400, path)
  }
})

test('las portadas y las listas se guardan una hora', () => {
  for (const path of ['/', '/tv', '/top', '/estrenos', '/search']) assert.equal(maxAge(path), 3_600, path)
})

test('no usa s-maxage, que desactivaría servir la copia mientras se renueva', () => {
  assert.doesNotMatch(edgeCacheControl('/'), /s-maxage/)
  assert.match(edgeCacheControl('/'), /stale-while-revalidate=\d+, stale-if-error=\d+/)
})
