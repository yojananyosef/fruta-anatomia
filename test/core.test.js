import { test } from 'node:test'
import assert from 'node:assert/strict'
import { enTemporada, estacionValida, estadoParte, lista, parteVisible, rutaSvg, slugValido, vecino, vistaValida } from '../src/core.js'

test('lista normaliza texto y arreglos', () => {
  assert.deepEqual(lista(' hojas, frutos  flores,,hojas '), ['hojas', 'frutos', 'flores'])
  assert.deepEqual(lista(['a', ' b ', '']), ['a', 'b'])
  assert.deepEqual(lista(null), [])
})

test('vistas y temporadas inválidas vuelven al valor por defecto', () => {
  assert.equal(vistaValida('flor'), 'flor')
  assert.equal(vistaValida('raiz'), 'planta')
  assert.equal(estacionValida('otono'), 'otono')
  assert.equal(estacionValida(undefined), 'verano')
})

test('rutaSvg arma la URL y rechaza slugs peligrosos', () => {
  assert.equal(rutaSvg('/assets', 'nispero-japones', 'fruto'), '/assets/svg/nispero-japones.fruto.svg')
  assert.equal(rutaSvg('https://x.cl/a/', 'vid', 'nada'), 'https://x.cl/a/svg/vid.planta.svg')
  for (const malo of ['../secreto', 'Vid', 'a/b', '', 'x--y', '-x']) assert.equal(slugValido(malo), false, malo)
  assert.throws(() => rutaSvg('/assets', '../../etc', 'planta'))
})

test('temporadas: grupos marcados y sin marca', () => {
  assert.equal(enTemporada(null, 'invierno'), true)
  assert.equal(enTemporada('floracion verano', 'verano'), true)
  assert.equal(enTemporada('floracion verano', 'invierno'), false)
  assert.equal(parteVisible(['verano'], 'invierno'), false)
  assert.equal(parteVisible(['verano', null], 'invierno'), true)
  assert.equal(parteVisible([], 'verano'), false)
})

test('vecino recorre en círculo', () => {
  const ids = ['a', 'b', 'c']
  assert.equal(vecino(ids, 'c', 1), 'a')
  assert.equal(vecino(ids, 'a', -1), 'c')
  assert.equal(vecino(ids, 'zz', 1), 'a')
  assert.equal(vecino(ids, 'zz', -1), 'c')
  assert.equal(vecino([], 'a', 1), null)
})

test('estadoParte: foco > selección > resaltado', () => {
  assert.equal(estadoParte('a'), 'normal')
  assert.equal(estadoParte('a', { resaltar: ['a'] }), 'resaltada')
  assert.equal(estadoParte('b', { resaltar: ['a'] }), 'atenuada')
  assert.equal(estadoParte('a', { seleccion: 'a', resaltar: ['b'] }), 'seleccion')
  assert.equal(estadoParte('a', { foco: 'b', seleccion: 'a' }), 'seleccion')
  assert.equal(estadoParte('b', { foco: 'b', seleccion: 'a' }), 'foco')
  assert.equal(estadoParte('c', { foco: 'b', seleccion: 'a' }), 'atenuada')
})
