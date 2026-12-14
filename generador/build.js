#!/usr/bin/env node
// Generates every illustration and the data files the component and the explorer read.
//
//   node generador/build.js           write assets/
//   node generador/build.js --check   fail if assets/ is out of date

import { mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ESPECIES, ESTACIONES, NOMBRE_ESTACION } from './especies.js'
import { contenidoParte } from './partes.js'
import { dibujarPlanta } from './plantas.js'
import { dibujarFlor } from './flores.js'
import { dibujarFruto, sicono } from './frutos.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'assets')
const VISTAS = ['planta', 'flor', 'fruto']

/** Part ids in document order, and the seasons each appears in. */
export function partesDe(svg) {
  const ids = []
  for (const m of svg.matchAll(/data-part="([^"]+)"/g)) if (!ids.includes(m[1])) ids.push(m[1])
  return ids
}

export function generar() {
  const files = new Map()
  const manifest = { version: 1, vistas: VISTAS, estaciones: ESTACIONES.map((id) => ({ id, nombre: NOMBRE_ESTACION[id] })), especies: [] }
  const contenido = { partes: {}, especies: {} }

  for (const sp of ESPECIES) {
    const svgs = {
      planta: dibujarPlanta(sp),
      flor: dibujarFlor(sp, sicono),
      fruto: dibujarFruto(sp),
    }
    const vistas = {}
    for (const v of VISTAS) {
      files.set(`svg/${sp.slug}.${v}.svg`, svgs[v] + '\n')
      vistas[v] = partesDe(svgs[v])
    }
    manifest.especies.push({
      slug: sp.slug, nombre: sp.nombre, cientifico: sp.cientifico, familia: sp.familia, grupo: sp.grupo, grupoGF: sp.grupoGF,
      estaciones: sp.estaciones ?? ESTACIONES,
      vistas,
      nombresVista: { planta: 'Planta', flor: 'Flor', fruto: sp.fruto.vistaNombre ?? 'Fruto' },
    })
    const partes = {}
    for (const id of new Set(Object.values(vistas).flat())) {
      const c = contenidoParte(id, sp.grupo)
      if (sp.nombresPartes?.[id]) c.nombre = sp.nombresPartes[id]
      partes[id] = c
    }
    contenido.especies[sp.slug] = {
      slug: sp.slug, nombre: sp.nombre, cientifico: sp.cientifico, familia: sp.familia, grupo: sp.grupoGF,
      tipoFruto: sp.tipoFruto, comestible: sp.comestible, polinizacion: sp.polinizacion, nota: sp.nota,
      partes,
    }
  }
  files.set('manifest.json', JSON.stringify(manifest, null, 2) + '\n')
  files.set('contenido.json', JSON.stringify(contenido, null, 1) + '\n')
  return files
}

async function main() {
  const check = process.argv.includes('--check')
  const files = generar()
  if (check) {
    const stale = []
    for (const [rel, text] of files) {
      const current = await readFile(join(OUT, rel), 'utf8').catch(() => null)
      if (current !== text) stale.push(rel)
    }
    if (stale.length) {
      console.error(`assets/ desactualizado (${stale.length} archivos). Ejecuta: npm run build`)
      process.exit(1)
    }
    console.log(`assets/ al día (${files.size} archivos)`)
    return
  }
  await rm(join(OUT, 'svg'), { recursive: true, force: true })
  await mkdir(join(OUT, 'svg'), { recursive: true })
  let bytes = 0
  for (const [rel, text] of files) {
    await writeFile(join(OUT, rel), text)
    bytes += Buffer.byteLength(text)
  }
  const n = (await readdir(join(OUT, 'svg'))).length
  console.log(`${n} ilustraciones, ${files.size} archivos, ${(bytes / 1024).toFixed(0)} KiB en assets/`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
