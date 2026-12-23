import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isImdbId, isTmdbId } from '../src/lib/ids.ts'

test('acepta identificadores reales', () => {
  assert.ok(isImdbId('tt0111161'))
  assert.ok(isTmdbId('550'))
})

test('rechaza lo que podría cambiar la dirección a la que se llama', () => {
  for (const id of ['../person/1', '550?api_key=x', '550/credits', '', 'tt', '-1']) {
    assert.ok(!isImdbId(id) && !isTmdbId(id), id)
  }
})
