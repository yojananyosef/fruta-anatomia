import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { generar, partesDe } from '../generador/build.js'
import { ESPECIES } from '../generador/especies.js'
import { PARTES } from '../generador/partes.js'

const archivos = generar()

test('cada especie tiene sus tres láminas', () => {
  assert.equal(ESPECIES.length, 31)
  for (const sp of ESPECIES) {
    for (const v of ['planta', 'flor', 'fruto']) {
      const svg = archivos.get(`svg/${sp.slug}.${v}.svg`)
      assert.ok(svg, `${sp.slug}.${v}`)
      assert.match(svg, /^<svg [^>]*viewBox="0 0 \d+ \d+"/)
      assert.ok(partesDe(svg).length >= 4, `${sp.slug}.${v} tiene pocas partes`)
    }
  }
})

test('sin valores rotos en los dibujos', () => {
  for (const [ruta, texto] of archivos) {
    assert.doesNotMatch(texto, /NaN|undefined|Infinity|\[object Object\]/, ruta)
  }
})

test('las partes dibujadas existen en el catálogo con un ID de la Plant Ontology', () => {
  for (const [ruta, texto] of archivos) {
    if (!ruta.endsWith('.svg')) continue
    for (const m of texto.matchAll(/data-part="([^"]+)" data-po="([^"]+)"/g)) {
      assert.ok(PARTES[m[1]], `${ruta}: parte ${m[1]} sin ficha`)
      assert.match(m[2], /^PO:\d{7}$/, `${ruta}: ${m[1]}`)
      assert.equal(m[2], PARTES[m[1]].po)
    }
  }
})

test('cada parte tiene sus textos completos', () => {
  const c = JSON.parse(archivos.get('contenido.json'))
  for (const [slug, e] of Object.entries(c.especies)) {
    for (const [id, p] of Object.entries(e.partes)) {
      for (const k of ['nombre', 'que', 'funcion', 'huerto']) assert.ok(p[k] && p[k].length > 3, `${slug}/${id}/${k}`)
    }
    for (const k of ['nota', 'tipoFruto', 'comestible', 'polinizacion', 'cientifico', 'familia']) assert.ok(e[k], `${slug}/${k}`)
  }
})

test('las ids del SVG son únicas dentro de cada lámina', () => {
  for (const [ruta, texto] of archivos) {
    if (!ruta.endsWith('.svg')) continue
    const ids = [...texto.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, ruta)
    for (const m of texto.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.includes(m[1]), `${ruta}: referencia rota #${m[1]}`)
  }
})

test('la generación es determinista', () => {
  const otra = generar()
  for (const [ruta, texto] of archivos) assert.equal(otra.get(ruta), texto, ruta)
})

test('assets/ está al día con el generador', async () => {
  for (const [ruta, texto] of archivos) {
    assert.equal(await readFile(new URL(`../assets/${ruta}`, import.meta.url), 'utf8'), texto, `${ruta} desactualizado: npm run build`)
  }
})
