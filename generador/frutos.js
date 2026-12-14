// Fruit view: the fruit cut open (lengthwise, or crosswise for citrus, kiwi and papaya),
// with the uncut half behind it to read as a solid object. Not to scale: every fruit fills the frame.

import {
  rng, n, g, part, path, circle, ellipse, linear, radial, document,
  limb, organic, blob, mix, darken, lighten, polar, scatterEllipse,
} from './svg.js'
import { PARTES } from './partes.js'

const W = 600
const H = 600
const CX = 300
const CY = 315

const P = (id, sp, ...children) => part(id, PARTES[id].po, sp.nombresPartes?.[id] ?? PARTES[id].porGrupo?.[sp.grupo]?.nombre ?? PARTES[id].nombre, ...children)

/** Shape of a fruit outline as radius multiplier around the centre. */
const SHAPES = {
  redonda: () => 1,
  oval: (a) => 1 + 0.12 * Math.sin(a) ** 2,
  acorazonada: (a) => 1 - 0.07 * Math.cos(a * 2) + 0.05 * Math.sin(a),
  pera: (a) => (Math.sin(a) < 0 ? 0.7 + 0.3 * (1 - Math.abs(Math.sin(a))) ** 0.5 : 1.05),
  aplanada: (a) => 1 - 0.1 * Math.sin(a) ** 2,
}

function outline(rand, rx, ry, forma = 'redonda', { noise = 0.015, cy = CY, cx = CX } = {}) {
  return organic(cx, cy, rx, ry, { points: 32, noise, shape: SHAPES[forma] ?? SHAPES.redonda, rand })
}

/** Fine speckles on a cut surface. */
function specks(rand, cx, cy, rx, ry, count, colour, opacity = 0.35, size = 1.2) {
  const out = []
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand())
    out.push(circle(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, rand.range(size * 0.5, size)))
  }
  return g({ fill: colour, 'fill-opacity': opacity, 'pointer-events': 'none' }, out.join(''))
}

/** Stalk attached at (x, y), growing up, or down when the fruit hangs from its base. */
const stalk = (sp, x, y, len = 60, colour = '#6b4a2a', w = 9, abajo = false) => {
  const d = abajo ? 1 : -1
  return P('pedunculo', sp, path(limb([x, y], [x + 8, y + d * len * 0.5], [x + 18, y + d * len], w, w * 0.7), { fill: colour, stroke: darken(colour, 0.3), 'stroke-width': 0.8 }),
    ellipse(x + 18, y + d * len, w * 0.4, w * 0.25, { fill: lighten(colour, 0.25) }))
}

/** Where the outline of a shaped fruit really starts and ends (shapes shrink the top or bottom). */
const arriba = (forma, ry, cy = CY) => cy - ry * (SHAPES[forma] ?? SHAPES.redonda)(Math.PI * 1.5)
const abajoDe = (forma, ry, cy = CY) => cy + ry * (SHAPES[forma] ?? SHAPES.redonda)(Math.PI * 0.5)

/** The uncut back half, peeking out behind the cut face. */
function backHalf(rx, ry, forma, rand, colours, { dx = 24, dy = 14 } = {}) {
  return path(outline(rand, rx, ry, forma, { cx: CX + dx, cy: CY + dy }), { fill: `url(#piel)`, stroke: darken(colours[1] ?? colours[0], 0.3), 'stroke-width': 1 })
}

function skinDefs(F) {
  const [a, b = darken(a, 0.2)] = F.piel
  return radial('piel', [[0, lighten(a, 0.25)], [0.55, a], [1, b]], { cx: 0.3, cy: 0.3, r: 0.85 })
}

function fleshDefs(F, id = 'pulpa') {
  const [inner, outer = inner] = F.pulpa
  return radial(id, [[0, inner], [0.75, mix(inner, outer, 0.6)], [1, outer]], { cx: 0.5, cy: 0.5, r: 0.55 })
}

// --- Drupe -----------------------------------------------------------------------------------

function drupa(sp, F, rand) {
  const rx = F.rx ?? 190
  const ry = F.ry ?? 200
  const forma = F.forma ?? 'redonda'
  const defs = [skinDefs(F), fleshDefs(F),
    radial('hueso', [[0, lighten(F.hueso ?? '#a9795a', 0.25)], [1, darken(F.hueso ?? '#a9795a', 0.15)]], { cx: 0.4, cy: 0.4, r: 0.7 }),
  ].join('')
  const outer = outline(rand, rx, ry, forma)
  const inner = outline(rng(`${sp.slug}:in`), rx - (F.grosorPiel ?? 7), ry - (F.grosorPiel ?? 7), forma, { noise: 0.012 })
  const stoneRx = rx * (F.hueso === null ? 0 : F.tamanoHueso ?? 0.42)
  const stoneRy = ry * (F.tamanoHueso ?? 0.42) * (F.huesoAlargado ? 1.25 : 1.05)
  const stoneCy = CY + (F.huesoAbajo ?? 0)
  const big = F.semillaGrande
  const body = []

  body.push(P('exocarpo', sp,
    backHalf(rx, ry, forma, rand, F.piel),
    path(outer, { fill: 'url(#piel)' }),
    F.pelusa ? path(outer, { fill: 'none', stroke: lighten(F.piel[0], 0.5), 'stroke-width': 2, 'stroke-dasharray': '1 2', 'stroke-opacity': 0.8 }) : '',
    F.cera ? path(outer, { fill: '#c9d3e8', 'fill-opacity': 0.12 }) : '',
  ))
  body.push(P('mesocarpo', sp,
    path(inner, { fill: 'url(#pulpa)' }),
    specks(rand, CX, CY, rx * 0.8, ry * 0.8, 140, darken(F.pulpa[0], 0.25), 0.18, 1.4),
    // Fibres from the stem to the stone
    path([-0.6, -0.3, 0.3, 0.6].map((k) => `M${n(CX + k * 20)} ${n(arriba(forma, ry) + 10)}Q${n(CX + k * rx * 0.9)} ${n(CY)} ${n(CX + k * 30)} ${n(abajoDe(forma, ry) - 14)}`).join(''), { fill: 'none', stroke: darken(F.pulpa[0], 0.12), 'stroke-opacity': 0.35, 'stroke-width': 1.2 }),
    F.rojoHueso ? ellipse(CX, stoneCy, stoneRx * 1.35, stoneRy * 1.2, { fill: F.rojoHueso, 'fill-opacity': 0.45 }) : '',
  ))
  if (big) {
    // Avocado: thin endocarp, large seed with brown seed coat
    body.push(P('endocarpo', sp, ellipse(CX, stoneCy, stoneRx + 6, stoneRy + 6, { fill: 'none', stroke: lighten(F.pulpa[0], 0.4), 'stroke-width': 3 })))
    body.push(P('tegumento', sp, ellipse(CX, stoneCy, stoneRx, stoneRy, { fill: '#8a5a3a' })))
    body.push(P('embrion', sp, ellipse(CX, stoneCy, stoneRx - 6, stoneRy - 6, { fill: '#e8d6a0' }),
      path(`M${CX} ${n(stoneCy - stoneRy + 8)}C${CX - 10} ${stoneCy} ${CX + 10} ${stoneCy} ${CX} ${n(stoneCy + stoneRy - 8)}`, { fill: 'none', stroke: '#b89a60', 'stroke-width': 1.5 })))
  } else {
    const furrows = []
    for (let i = 0; i < (F.huesoLiso ? 4 : 14); i++) {
      const y = stoneCy - stoneRy * 0.8 + (i / 13) * stoneRy * 1.6
      const w = Math.sqrt(Math.max(0, 1 - ((y - stoneCy) / stoneRy) ** 2)) * stoneRx
      furrows.push(`M${n(CX - w * 0.9)} ${n(y + rand.jitter(0, 3))}Q${n(CX)} ${n(y + rand.jitter(0, 6))} ${n(CX - w * 0.2)} ${n(y + rand.jitter(0, 3))}`)
    }
    body.push(P('endocarpo', sp,
      path(organic(CX, stoneCy, stoneRx, stoneRy, { points: 20, noise: F.huesoLiso ? 0.01 : 0.05, rand, shape: (a) => 1 - 0.18 * Math.abs(Math.cos(a)) * (Math.sin(a) < 0 ? 1 : 0.4) }), { fill: 'url(#hueso)', stroke: darken(F.hueso ?? '#a9795a', 0.35), 'stroke-width': 1.2 }),
      path(furrows.join(''), { fill: 'none', stroke: darken(F.hueso ?? '#a9795a', 0.4), 'stroke-width': 1.2, 'stroke-opacity': 0.55 })))
    const sRx = stoneRx * 0.48
    const sRy = stoneRy * 0.62
    body.push(P('tegumento', sp, ellipse(CX + stoneRx * 0.18, stoneCy, sRx, sRy, { fill: F.semilla ?? '#9a6a42', stroke: darken(F.semilla ?? '#9a6a42', 0.3), 'stroke-width': 0.8 })))
    body.push(P('embrion', sp, ellipse(CX + stoneRx * 0.18, stoneCy, sRx * 0.72, sRy * 0.82, { fill: '#f4ecd2' }),
      path(`M${n(CX + stoneRx * 0.18)} ${n(stoneCy - sRy * 0.75)}L${n(CX + stoneRx * 0.18)} ${n(stoneCy + sRy * 0.75)}`, { stroke: '#d8c89a', 'stroke-width': 1 })))
  }
  body.push(stalk(sp, CX - 6, arriba(forma, ry) + 10, F.pedunculo ?? 50, F.colorPedunculo ?? '#6b4a2a', F.grosorPedunculo ?? 10))
  return { defs, body: body.join('') }
}

// --- Pome -------------------------------------------------------------------------------------

function pomo(sp, F, rand) {
  const rx = F.rx ?? 200
  const ry = F.ry ?? 190
  const forma = F.forma ?? 'redonda'
  const defs = [skinDefs(F), fleshDefs(F)].join('')
  const outer = outline(rand, rx, ry, forma, { cy: CY + 10 })
  const inner = outline(rng(`${sp.slug}:in`), rx - 6, ry - 6, forma, { cy: CY + 10, noise: 0.01 })
  const coreCy = forma === 'pera' ? CY + 70 : CY + 10
  const body = []
  const streaks = []
  if (F.rayas) {
    for (let i = 0; i < 26; i++) {
      const x = CX + 24 + rand.range(-rx, rx) * 0.9
      streaks.push(`M${n(x)} ${n(CY - ry * 0.7)}Q${n(x + rand.jitter(0, 10))} ${n(CY + 20)} ${n(x + rand.jitter(0, 6))} ${n(CY + ry * 0.75)}`)
    }
  }
  body.push(P('exocarpo', sp,
    backHalf(rx, ry, forma, rand, F.piel, { dx: 26, dy: 24 }),
    streaks.length ? path(streaks.join(''), { fill: 'none', stroke: darken(F.piel[1] ?? F.piel[0], 0.1), 'stroke-width': 3, 'stroke-opacity': 0.35 }) : '',
    path(outer, { fill: 'url(#piel)' }),
    F.lenticelas ? specks(rand, CX + 24, CY + 24, rx * 0.95, ry * 0.95, 60, lighten(F.piel[0], 0.6), 0.5, 1.6) : '',
  ))
  body.push(P('hipanto_fruto', sp,
    path(inner, { fill: 'url(#pulpa)' }),
    F.petreas ? specks(rand, CX, coreCy, rx * 0.7, ry * 0.7, 160, '#b8a878', 0.45, 1.8) : specks(rand, CX, CY, rx * 0.8, ry * 0.8, 80, darken(F.pulpa[0], 0.15), 0.15, 1.2),
  ))
  // Core line: the ring of vascular bundles around the core
  body.push(P('haces', sp, path(organic(CX, coreCy, rx * 0.45, ry * 0.5, { points: 14, noise: 0.04, rand }), { fill: 'none', stroke: darken(F.pulpa[0], 0.25), 'stroke-width': 1.6, 'stroke-dasharray': '2 5', 'stroke-opacity': 0.7 })))
  const seeds = []
  if (F.semillasGrandes) {
    // Loquat: 2 large seeds, thin core
    body.push(P('corazon', sp, ellipse(CX, coreCy, rx * 0.36, ry * 0.42, { fill: lighten(F.pulpa[0], 0.3), stroke: darken(F.pulpa[0], 0.2), 'stroke-width': 1 })))
    for (const dx of [-1, 1]) seeds.push(ellipse(CX + dx * rx * 0.15, coreCy, rx * 0.17, ry * 0.3, { fill: '#7a4a2a', stroke: '#4a2a18', 'stroke-width': 1 }), ellipse(CX + dx * rx * 0.15 - 8, coreCy - 14, 5, 9, { fill: '#ffffff', 'fill-opacity': 0.25 }))
  } else {
    const carpels = []
    for (const dx of [-1, 1]) {
      const x = CX + dx * rx * 0.16
      carpels.push(path(`M${n(x)} ${n(coreCy - ry * 0.32)}C${n(x + dx * rx * 0.14)} ${n(coreCy - ry * 0.18)} ${n(x + dx * rx * 0.14)} ${n(coreCy + ry * 0.18)} ${n(x)} ${n(coreCy + ry * 0.32)}C${n(x - dx * rx * 0.08)} ${n(coreCy + ry * 0.1)} ${n(x - dx * rx * 0.08)} ${n(coreCy - ry * 0.1)} ${n(x)} ${n(coreCy - ry * 0.32)}Z`, { fill: '#f6f0d8', stroke: '#c9b88a', 'stroke-width': 2 }))
      seeds.push(path(`M${n(x)} ${n(coreCy - ry * 0.2)}C${n(x + dx * rx * 0.08)} ${n(coreCy - ry * 0.1)} ${n(x + dx * rx * 0.07)} ${n(coreCy + ry * 0.14)} ${n(x + dx * 2)} ${n(coreCy + ry * 0.2)}C${n(x - dx * rx * 0.04)} ${n(coreCy + ry * 0.1)} ${n(x - dx * rx * 0.03)} ${n(coreCy - ry * 0.08)} ${n(x)} ${n(coreCy - ry * 0.2)}Z`, { fill: F.semilla ?? '#5a3420', stroke: '#2e1a0e', 'stroke-width': 0.8 }))
    }
    body.push(P('corazon', sp, carpels.join('')))
  }
  body.push(P('semilla', sp, seeds.join('')))
  // Calyx basin at the bottom
  const by = CY + 10 + ry * (forma === 'pera' ? 1.05 : 1) - 6
  body.push(P('caliz', sp,
    path(`M${CX - 22} ${n(by)}Q${CX} ${n(by - 26)} ${CX + 22} ${n(by)}`, { fill: darken(F.pulpa[0], 0.1), stroke: darken(F.piel[1] ?? F.piel[0], 0.2), 'stroke-width': 1 }),
    path(`M${CX - 16} ${n(by - 4)}l-6 16M${CX - 6} ${n(by - 10)}l-2 22M${CX + 6} ${n(by - 10)}l2 22M${CX + 16} ${n(by - 4)}l6 16`, { stroke: '#4a3a22', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    path(`M${CX} ${n(by - 22)}L${CX} ${n(coreCy + ry * 0.32)}`, { stroke: darken(F.pulpa[0], 0.2), 'stroke-width': 1.2, 'stroke-dasharray': '2 3' }),
  ))
  const topY = CY + 10 - ry * (forma === 'pera' ? 0.72 : 1) + 14
  body.push(P('pedunculo', sp, path(`M${CX - 28} ${n(topY)}Q${CX} ${n(topY + 24)} ${CX + 28} ${n(topY)}`, { fill: darken(F.pulpa[0], 0.08) }),
    path(limb([CX, topY + 10], [CX + 4, topY - 30], [CX + 14, topY - 70], 8, 6), { fill: '#6b4a2a', stroke: '#3a2614', 'stroke-width': 0.8 })))
  return { defs, body: body.join('') }
}

// --- Hesperidium (citrus), cross-section ----------------------------------------------------

function hesperidio(sp, F, rand) {
  const r = F.r ?? 200
  const flav = F.flavedo ?? 9
  const alb = F.albedo ?? 16
  const segs = F.gajos ?? 10
  const defs = [skinDefs(F),
    radial('vesicula', [[0, lighten(F.pulpa[0], 0.35)], [1, F.pulpa[0]]], { cx: 0.5, cy: 0.5, r: 0.6 }),
  ].join('')
  const body = []
  // Body of the fruit behind the cut face
  body.push(P('flavedo', sp,
    ellipse(CX + 6, CY + 26, r + 2, r + 4, { fill: 'url(#piel)', stroke: darken(F.piel[1] ?? F.piel[0], 0.3), 'stroke-width': 1 }),
    circle(CX, CY, r, { fill: F.piel[0], stroke: darken(F.piel[0], 0.25), 'stroke-width': 1 }),
    specks(rand, CX, CY, r - 2, r - 2, 0, '#000'),
    g({ fill: darken(F.piel[0], 0.18), 'fill-opacity': 0.55 }, Array.from({ length: 60 }, (_, i) => {
      const a = (i / 60) * Math.PI * 2 + rand.jitter(0, 0.04)
      return circle(CX + Math.cos(a) * (r - flav * 0.5), CY + Math.sin(a) * (r - flav * 0.5), rand.range(1.4, 2.6))
    }).join('')),
  ))
  body.push(P('albedo', sp, circle(CX, CY, r - flav, { fill: F.albedoColor ?? '#f8f2dc' }), specks(rand, CX, CY, r - flav - 3, r - flav - 3, 90, '#e8dcb0', 0.4, 1.2)))
  const inner = r - flav - alb
  const segPaths = []
  const vesicles = []
  const membranes = []
  const seeds = []
  const axis = inner * (F.eje ?? 0.13)
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2 + rand.jitter(0, 0.03)
    const a1 = ((i + 1) / segs) * Math.PI * 2
    const gap = 0.018
    const pA = [CX + Math.cos(a0 + gap) * inner, CY + Math.sin(a0 + gap) * inner]
    const pB = [CX + Math.cos(a1 - gap) * inner, CY + Math.sin(a1 - gap) * inner]
    const cA = [CX + Math.cos(a0 + gap * 3) * axis, CY + Math.sin(a0 + gap * 3) * axis]
    const cB = [CX + Math.cos(a1 - gap * 3) * axis, CY + Math.sin(a1 - gap * 3) * axis]
    segPaths.push(`M${n(cA[0])} ${n(cA[1])}L${n(pA[0])} ${n(pA[1])}A${n(inner)} ${n(inner)} 0 0 1 ${n(pB[0])} ${n(pB[1])}L${n(cB[0])} ${n(cB[1])}Z`)
    // Juice vesicles: elongated drops pointing to the centre
    const am = (a0 + a1) / 2
    for (let k = 0; k < 34; k++) {
      const rr = rand.range(axis + 14, inner - 10)
      const aa = rand.range(a0 + 0.05, a1 - 0.05)
      const len = rand.range(10, 22)
      vesicles.push(ellipse(CX + Math.cos(aa) * rr, CY + Math.sin(aa) * rr, len / 2, rand.range(2.6, 4.2), { transform: `rotate(${n((aa * 180) / Math.PI)} ${n(CX + Math.cos(aa) * rr)} ${n(CY + Math.sin(aa) * rr)})` }))
    }
    membranes.push(`M${n(cA[0])} ${n(cA[1])}L${n(pA[0])} ${n(pA[1])}`)
    if (F.semillas && i % Math.max(1, Math.round(segs / F.semillas)) === 0) {
      const sr = axis + 22
      seeds.push(ellipse(CX + Math.cos(am) * sr, CY + Math.sin(am) * sr, 11, 6.5, { transform: `rotate(${n((am * 180) / Math.PI)} ${n(CX + Math.cos(am) * sr)} ${n(CY + Math.sin(am) * sr)})` }))
    }
  }
  body.push(P('gajos', sp, path(segPaths.join(''), { fill: darken(F.pulpa[0], 0.08), stroke: '#fbf4e0', 'stroke-width': 2.4 })))
  body.push(P('vesiculas', sp, g({ fill: 'url(#vesicula)', stroke: darken(F.pulpa[0], 0.18), 'stroke-width': 0.5, 'stroke-opacity': 0.6 }, vesicles.join(''))))
  body.push(g({ 'pointer-events': 'none' }, path(membranes.join(''), { stroke: '#fbf4e0', 'stroke-width': 2.4 })))
  body.push(P('columela', sp, circle(CX, CY, axis, { fill: '#f8f2dc', stroke: '#e8dcb0', 'stroke-width': 1 }), specks(rand, CX, CY, axis * 0.8, axis * 0.8, 14, '#d8c89a', 0.5, 1.4)))
  if (seeds.length) body.push(P('semilla', sp, g({ fill: '#f4ecc8', stroke: '#c9b888', 'stroke-width': 1 }, seeds.join(''))))
  return { defs, body: body.join('') }
}

// --- Berries ----------------------------------------------------------------------------------

// --- Blueberry --------------------------------------------------------------------------------

/** Blueberry cut lengthwise: flattened berry with a calyx crown sunk in the blossom end,
 *  pale flesh under a thin purple layer, a central column and tiny seeds on the placentas. */
function arandano(sp, F, rand) {
  const rx = 212
  const ry = 176
  const cy = CY + 14
  // Round outline with a cup at the blossom end (top) and a small scar at the stalk end (bottom)
  const dent = (a, at, depth, width) => {
    let d = Math.abs(a - at) % (Math.PI * 2)
    if (d > Math.PI) d = Math.PI * 2 - d
    return depth * Math.exp(-((d / width) ** 2))
  }
  const shape = (a) => 1 - 0.035 * Math.sin(a) ** 2 - dent(a, Math.PI * 1.5, 0.14, 0.3) - dent(a, Math.PI * 0.5, 0.035, 0.16)
  const fruit = (k, cx = CX, y = cy, seed = 'out', noise = 0.006) =>
    organic(cx, y, rx * k, ry * k, { points: 72, noise, shape, rand: rng(`${sp.slug}:${seed}`) })
  const top = cy - ry * shape(Math.PI * 1.5)
  const bot = cy + ry * shape(Math.PI * 0.5)
  const [skin, skinDark] = F.piel
  const defs = [
    radial('piel', [[0, lighten(skin, 0.3)], [0.6, skin], [1, skinDark]], { cx: 0.32, cy: 0.28, r: 0.9 }),
    radial('pulpa', [[0, '#eef0cf'], [0.7, '#d8dfa6'], [1, '#bfc98a']], { cx: 0.5, cy: 0.55, r: 0.55 }),
    radial('lucillo', [[0, '#ffffff'], [1, '#ffffff', 0]], { cx: 0.5, cy: 0.5, r: 0.5 }),
    linear('bloom', [[0, '#e4ecf8'], [1, '#9aa8cc']], { x2: 1, y2: 1 }),
  ].join('')
  const body = []

  // Skin: the uncut half behind, dusted with wax bloom, then the cut rim
  body.push(P('exocarpo', sp,
    path(fruit(1, CX + 26, cy + 16, 'back'), { fill: 'url(#piel)', stroke: darken(skinDark, 0.3), 'stroke-width': 1 }),
    path(fruit(1, CX + 26, cy + 16, 'back'), { fill: 'url(#bloom)', 'fill-opacity': 0.38 }),
    g({ fill: '#e8eef8', 'fill-opacity': 0.25 }, ...scatterEllipse(CX + 120, cy + 40, 90, 120, 70, rand, 0.3).map(([x, y]) => circle(x, y, rand.range(1.5, 4)))),
    path(fruit(1), { fill: darken(skinDark, 0.15) }),
    // The purple layer just under the skin: where blueberries keep their pigment
    path(fruit(0.975, CX, cy, 'p1', 0.004), { fill: '#5a3a6e' }),
  ))
  body.push(P('pulpa', sp,
    path(fruit(0.945, CX, cy, 'p2', 0.004), { fill: '#8a6a8e', 'fill-opacity': 0.55 }),
    path(fruit(0.92, CX, cy, 'p3', 0.004), { fill: 'url(#pulpa)' }),
    specks(rand, CX, cy, rx * 0.8, ry * 0.75, 140, '#9aa860', 0.35, 1.6),
    ellipse(CX - 70, cy - 50, 70, 40, { fill: 'url(#lucillo)', 'fill-opacity': 0.35 }),
  ))

  // Vascular strands: from the stalk, around the locules, up to the calyx
  const strands = []
  for (const k of [-1, 1]) for (const s of [0.42, 0.72, 0.9]) {
    strands.push(`M${CX + k * 6} ${n(bot - 12)}C${n(CX + k * rx * s * 0.9)} ${n(cy + ry * 0.55)} ${n(CX + k * rx * s * 1.05)} ${n(cy - ry * 0.45)} ${n(CX + k * 22)} ${n(top + 18)}`)
  }
  body.push(P('haces', sp, path(strands.join(''), { fill: 'none', stroke: '#f6f4dc', 'stroke-width': 2, 'stroke-opacity': 0.85 })))

  // Locules: two each side of the column in a cut through the middle, seeds along the axis
  const locules = []
  const seeds = []
  for (const k of [-1, 1]) for (const [yc, h] of [[cy - 44, 62], [cy + 46, 60]]) {
    const x0 = CX + k * 20
    const x1 = CX + k * 118
    locules.push(`M${x0} ${n(yc - h * 0.7)}C${n(x0 + k * 70)} ${n(yc - h * 1.05)} ${n(x1)} ${n(yc - h * 0.3)} ${n(x1)} ${n(yc)}C${n(x1)} ${n(yc + h * 0.3)} ${n(x0 + k * 70)} ${n(yc + h * 1.05)} ${x0} ${n(yc + h * 0.7)}Z`)
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11
      const sy = yc + (t - 0.5) * h * 1.15
      const reach = Math.sin(t * Math.PI)
      const sx = x0 + k * (10 + reach * rand.range(14, 62))
      seeds.push(ellipse(sx, sy, 4.2, 2.6, { transform: `rotate(${n(k * rand.range(-25, 25))} ${n(sx)} ${n(sy)})` }))
    }
  }
  body.push(g({ 'pointer-events': 'none' }, path(locules.join(''), { fill: '#c9d39a', stroke: '#e9edc8', 'stroke-width': 1.5 })))
  body.push(P('semilla', sp, g({ fill: '#9a6a32', stroke: '#6a4418', 'stroke-width': 0.6 }, seeds.join(''))))
  body.push(P('columela', sp, path(limb([CX, bot - 14], [CX, cy], [CX, top + 16], 22, 12), { fill: '#f0f0d4', stroke: '#dcdfae', 'stroke-width': 1 })))

  // Calyx: five lobes standing in the cup at the blossom end, the dry style in the middle
  const cup = top + 2
  const lobe = (x, lean, h, w, colour) => path(`M${n(x - w)} ${n(cup + 6)}Q${n(x - w * 0.4 + lean * 0.3)} ${n(cup - h * 0.5)} ${n(x + lean)} ${n(cup - h)}Q${n(x + w * 0.4 + lean * 0.3)} ${n(cup - h * 0.5)} ${n(x + w)} ${n(cup + 6)}Z`, { fill: colour, stroke: darken(skinDark, 0.4), 'stroke-width': 1 })
  body.push(P('caliz', sp,
    path(`M${CX - 52} ${n(cup + 8)}Q${CX} ${n(cup + 30)} ${CX + 52} ${n(cup + 8)}Q${CX} ${n(cup - 4)} ${CX - 52} ${n(cup + 8)}Z`, { fill: '#3a2a4e' }),
    lobe(CX - 18, -6, 30, 14, darken(skin, 0.35)),
    lobe(CX + 20, 8, 28, 14, darken(skin, 0.35)),
    lobe(CX - 46, -22, 36, 15, darken(skin, 0.1)),
    lobe(CX + 46, 22, 36, 15, darken(skin, 0.1)),
    lobe(CX + 2, 2, 40, 15, skin),
    path(`M${CX - 50} ${n(cup - 4)}l-6 -20M${CX + 50} ${n(cup - 4)}l7 -20`, { stroke: '#c8d0e8', 'stroke-width': 2, 'stroke-opacity': 0.5, 'stroke-linecap': 'round' }),
    path(`M${CX} ${n(cup + 12)}L${CX + 1} ${n(cup - 16)}`, { stroke: '#6a4a3a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
  ))
  body.push(stalk(sp, CX - 4, bot - 6, F.pedunculo ?? 46, F.colorPedunculo ?? '#6a7a3a', 9, true))
  return { defs, body: body.join('') }
}

function baya(sp, F, rand) {
  const modo = F.modo
  if (modo === 'arandano') return arandano(sp, F, rand)
  const defs = [skinDefs(F), fleshDefs(F)].join('')
  const body = []
  if (modo === 'kiwi') {
    const rx = 230, ry = 170
    body.push(P('exocarpo', sp,
      ellipse(CX + 8, CY + 24, rx, ry + 4, { fill: 'url(#piel)' }),
      path(Array.from({ length: 160 }, () => {
        const a = rand() * Math.PI * 2
        const x = CX + 8 + Math.cos(a) * (rx + 1), y = CY + 24 + Math.sin(a) * (ry + 5)
        return `M${n(x)} ${n(y)}l${n(Math.cos(a) * 4)} ${n(Math.sin(a) * 4)}`
      }).join(''), { stroke: darken(F.piel[0], 0.3), 'stroke-width': 1 }),
      ellipse(CX, CY, rx, ry, { fill: darken(F.piel[0], 0.15) })))
    body.push(P('pulpa', sp, ellipse(CX, CY, rx - 7, ry - 7, { fill: 'url(#pulpa)' }),
      ellipse(CX, CY, rx * 0.52, ry * 0.52, { fill: lighten(F.pulpa[0], 0.3), 'fill-opacity': 0.7 }),
      path(Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2
        return `M${n(CX + Math.cos(a) * rx * 0.2)} ${n(CY + Math.sin(a) * ry * 0.2)}L${n(CX + Math.cos(a) * rx * 0.62)} ${n(CY + Math.sin(a) * ry * 0.62)}`
      }).join(''), { stroke: lighten(F.pulpa[0], 0.55), 'stroke-width': 1.2, 'stroke-opacity': 0.8 })))
    const seeds = []
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2
      const k = 0.38 + (i % 3) * 0.04 + rand.jitter(0, 0.015)
      seeds.push(ellipse(CX + Math.cos(a) * rx * k, CY + Math.sin(a) * ry * k, 3.4, 1.8, { transform: `rotate(${n((a * 180) / Math.PI)} ${n(CX + Math.cos(a) * rx * k)} ${n(CY + Math.sin(a) * ry * k)})` }))
    }
    body.push(P('semilla', sp, g({ fill: '#1e1a12' }, seeds.join(''))))
    body.push(P('columela', sp, ellipse(CX, CY, rx * 0.2, ry * 0.2, { fill: '#f4f0d6', stroke: '#dcd6a8', 'stroke-width': 1 })))
    return { defs, body: body.join('') }
  }
  if (modo === 'papayo') {
    const R = 200
    const star = (rr, cx = CX, cy = CY) => blob(Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2
      const k = i % 2 === 0 ? 1 : 0.86
      return [cx + Math.cos(a) * rr * k, cy + Math.sin(a) * rr * k]
    }))
    body.push(P('exocarpo', sp, path(star(R, CX + 8, CY + 22), { fill: 'url(#piel)' }), path(star(R), { fill: darken(F.piel[0], 0.1) })))
    body.push(P('mesocarpo', sp, path(star(R - 8), { fill: 'url(#pulpa)' }), specks(rand, CX, CY, R * 0.7, R * 0.7, 80, darken(F.pulpa[0], 0.15), 0.2)))
    body.push(P('pulpa', sp, path(star(R * 0.45), { fill: F.cavidad ?? '#f7e6a0', stroke: darken(F.pulpa[0], 0.15), 'stroke-width': 1 })))
    const seeds = []
    for (const [x, y] of scatterEllipse(CX, CY, R * 0.36, R * 0.36, 38, rand, 0.05)) seeds.push(ellipse(x, y, 5, 4, { transform: `rotate(${n(rand.range(0, 180))} ${n(x)} ${n(y)})` }))
    body.push(P('semilla', sp, g({ fill: '#3a2a1a', stroke: '#f3e6b0', 'stroke-width': 1.4 }, seeds.join(''))))
    return { defs, body: body.join('') }
  }
  // Lengthwise berries: vid, arándano, caqui, lúcuma
  const rx = F.rx ?? 180
  const ry = F.ry ?? 200
  const forma = F.forma ?? 'redonda'
  const top = arriba(forma, ry)
  const bot = abajoDe(forma, ry)
  body.push(P('exocarpo', sp, backHalf(rx, ry, forma, rand, F.piel), path(outline(rand, rx, ry, forma), { fill: 'url(#piel)' }),
    F.cera ? path(outline(rand, rx, ry, forma, { cx: CX + 24, cy: CY + 14 }), { fill: '#d0d8ee', 'fill-opacity': 0.3 }) : ''))
  body.push(P('pulpa', sp, path(outline(rng(`${sp.slug}:in`), rx - (F.grosorPiel ?? 6), ry - (F.grosorPiel ?? 6), forma, { noise: 0.01 }), { fill: 'url(#pulpa)' }),
    specks(rand, CX, CY, rx * 0.7, ry * 0.7, 60, darken(F.pulpa[0], 0.15), 0.2)))
  const seeds = []
  if (modo === 'vid') {
    for (const [dx, dy, rot] of [[-40, 30, -20], [40, 34, 20], [0, -30, 0]]) {
      seeds.push(path(`M0 -26C14 -26 18 6 0 26C-18 6 -14 -26 0 -26Z`, { transform: `translate(${CX + dx} ${CY + dy}) rotate(${rot})`, fill: '#8a5a2a', stroke: '#4a2a12', 'stroke-width': 1 }))
    }
    body.push(P('semilla', sp, seeds.join('')))
    body.push(P('haces', sp, path(`M${CX} ${n(top + 10)}L${CX} ${CY - 40}M${CX} ${n(top + 10)}Q${CX - 30} ${CY - 60} ${CX - 40} ${CY + 4}M${CX} ${n(top + 10)}Q${CX + 30} ${CY - 60} ${CX + 40} ${CY + 8}`, { fill: 'none', stroke: lighten(F.pulpa[0], 0.4), 'stroke-width': 2.4, 'stroke-opacity': 0.8 })))
  } else {
    // caqui / lúcuma: few large seeds
    const count = F.semillas ?? 2
    if (F.loculos) {
      const lines = []
      for (let i = 0; i < F.loculos; i++) {
        const a = (i / F.loculos) * Math.PI * 2
        lines.push(`M${CX} ${CY}L${n(CX + Math.cos(a) * rx * 0.62)} ${n(CY + Math.sin(a) * ry * 0.62)}`)
      }
      body.push(P('haces', sp, path(lines.join(''), { stroke: lighten(F.pulpa[0], 0.35), 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.8 }), circle(CX, CY, rx * 0.1, { fill: lighten(F.pulpa[0], 0.3) })))
    }
    const POS = F.posSemillas ?? null
    for (let i = 0; i < count; i++) {
      const [px, py, rot] = POS ? POS[i] : [count === 1 ? 0 : (i - (count - 1) / 2) * 0.42, 0, 0]
      const dx = px * rx
      if (POS) {
        const sx = CX + dx, sy = CY + py * ry
        seeds.push(ellipse(sx, sy, F.semillaRx ?? 26, F.semillaRy ?? 44, { transform: `rotate(${rot} ${n(sx)} ${n(sy)})`, fill: F.semilla ?? '#6a3a1e', stroke: darken(F.semilla ?? '#6a3a1e', 0.4), 'stroke-width': 1 }))
        continue
      }
      seeds.push(ellipse(CX + dx, CY + 6, F.semillaRx ?? 26, F.semillaRy ?? 44, { fill: F.semilla ?? '#6a3a1e', stroke: darken(F.semilla ?? '#6a3a1e', 0.4), 'stroke-width': 1 }))
      seeds.push(ellipse(CX + dx - 8, CY - 10, 6, 12, { fill: '#ffffff', 'fill-opacity': 0.25 }))
      if (F.hilo) seeds.push(path(`M${n(CX + dx - (F.semillaRx ?? 26) * 0.7)} ${CY + 6}Q${n(CX + dx)} ${CY + 20} ${n(CX + dx + (F.semillaRx ?? 26) * 0.7)} ${CY + 6}`, { fill: 'none', stroke: '#e8d8b0', 'stroke-width': 6, 'stroke-opacity': 0.7 }))
    }
    body.push(P('semilla', sp, seeds.join('')))
    if (F.caliz) body.push(P('caliz', sp, path(`M${CX - 80} ${top + 14}C${CX - 60} ${top - 20} ${CX - 20} ${top - 6} ${CX} ${top - 10}C${CX + 20} ${top - 6} ${CX + 60} ${top - 20} ${CX + 80} ${top + 14}C${CX + 40} ${top + 2} ${CX - 40} ${top + 2} ${CX - 80} ${top + 14}Z`, { fill: '#6a7a3a', stroke: '#3a4a1a', 'stroke-width': 1 })))
  }
  body.push(stalk(sp, CX - 4, top + 10, F.pedunculo ?? 40, F.colorPedunculo ?? '#6a7a3a', 8))
  return { defs, body: body.join('') }
}

// --- Pomegranate ------------------------------------------------------------------------------

function granada(sp, F, rand) {
  const r = 200
  const defs = [skinDefs(F), radial('arilo', [[0, lighten(F.arilo ?? '#c2183a', 0.45)], [0.6, F.arilo ?? '#c2183a'], [1, darken(F.arilo ?? '#c2183a', 0.25)]], { cx: 0.35, cy: 0.3, r: 0.7 })].join('')
  const body = []
  body.push(P('corteza_fruto', sp, circle(CX + 22, CY + 18, r, { fill: 'url(#piel)' }), circle(CX, CY, r, { fill: 'url(#piel)' }), circle(CX, CY, r - 12, { fill: '#f0dcb0' })))
  const chambers = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]
  const membranes = [`M${CX} ${CY - r + 14}L${CX} ${CY + r - 14}M${CX - r + 14} ${CY}L${CX + r - 14} ${CY}`, `M${CX - r * 0.6} ${CY - r * 0.6}Q${CX} ${CY - 30} ${CX + r * 0.6} ${CY - r * 0.6}`]
  body.push(P('membranas', sp, path(membranes.join(''), { stroke: '#f4e2b8', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' })))
  const arils = []
  const seeds = []
  for (const [x, y] of scatterEllipse(CX, CY, r - 26, r - 26, 150, rand, 0.03)) {
    if (Math.abs(x - CX) < 9 || Math.abs(y - CY) < 9) continue
    const rot = rand.range(0, 180)
    arils.push(path(organic(x, y, 10, 13, { points: 6, noise: 0.12, rand, rotate: rot }), {}))
    seeds.push(ellipse(x + 2, y + 2, 2.4, 4, { transform: `rotate(${n(rot)} ${n(x + 2)} ${n(y + 2)})` }))
  }
  body.push(P('arilos', sp, g({ fill: 'url(#arilo)', stroke: darken(F.arilo ?? '#c2183a', 0.35), 'stroke-width': 0.6 }, arils.join(''))))
  body.push(P('semilla', sp, g({ fill: '#fbf0dc', 'fill-opacity': 0.85 }, seeds.join(''))))
  body.push(P('caliz', sp, path(`M${CX - 34} ${CY - r + 8}l-8 -44l16 18l8 -32l8 28l8 -28l8 32l16 -18l-8 44Z`, { fill: darken(F.piel[0], 0.12), stroke: darken(F.piel[0], 0.4), 'stroke-width': 1 })))
  return { defs, body: body.join('') }
}

// --- Cherimoya (syncarp) ----------------------------------------------------------------------

function sincarpo(sp, F, rand) {
  const rx = 190, ry = 215
  const defs = [skinDefs(F), fleshDefs(F)].join('')
  const body = []
  const scales = []
  for (const [x, y] of scatterEllipse(CX + 24, CY + 14, rx - 10, ry - 10, 70, rand, 0.02)) scales.push(`M${n(x - 10)} ${n(y - 6)}Q${n(x)} ${n(y + 10)} ${n(x + 10)} ${n(y - 6)}`)
  body.push(P('exocarpo', sp, path(outline(rand, rx, ry, 'acorazonada', { cx: CX + 24, cy: CY + 14 }), { fill: 'url(#piel)' }),
    path(scales.join(''), { fill: 'none', stroke: darken(F.piel[0], 0.35), 'stroke-width': 1.4, 'stroke-opacity': 0.7 }),
    path(outline(rand, rx, ry, 'acorazonada'), { fill: darken(F.piel[0], 0.1) })))
  body.push(P('pulpa', sp, path(outline(rng('cm'), rx - 8, ry - 8, 'acorazonada'), { fill: 'url(#pulpa)' }), specks(rand, CX, CY, rx * 0.8, ry * 0.8, 120, '#d8d0b8', 0.4, 1.6)))
  body.push(P('columela', sp, path(limb([CX, CY - ry + 20], [CX + 4, CY], [CX, CY + ry * 0.7], 26, 10), { fill: '#ece2c4', stroke: '#d0c39a', 'stroke-width': 1 })))
  const seeds = []
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -1 : 1
    const y = CY - ry * 0.6 + (Math.floor(i / 2) / 6) * ry * 1.2
    const x = CX + side * rand.range(50, 110)
    const ang = side * 60 + rand.jitter(0, 15)
    seeds.push(ellipse(x, y, 7, 15, { transform: `rotate(${n(ang)} ${n(x)} ${n(y)})` }))
  }
  body.push(P('semilla', sp, g({ fill: '#1e1610', stroke: '#000', 'stroke-width': 0.6 }, seeds.join(''))))
  body.push(stalk(sp, CX - 4, CY - ry + 16, 50, '#6a5a3a', 12))
  return { defs, body: body.join('') }
}

// --- Aggregate fruits (frambuesa, mora) and strawberry --------------------------------------

/** Raspberry and blackberry cut lengthwise: a single wall of drupelets around the receptacle.
 *  The raspberry is drawn as picked: a hollow thimble lifted off the white cone that stays on the cane. */
function agregado(sp, F, rand) {
  const hollow = F.hueca
  const [skin] = F.piel
  const [flesh] = F.pulpa
  const defs = [
    radial('drupeola', [[0, lighten(skin, 0.5)], [0.45, skin], [1, darken(skin, 0.45)]], { cx: 0.32, cy: 0.28, r: 0.8 }),
    radial('drupeola-corte', [[0, lighten(flesh, 0.35)], [0.7, flesh], [1, darken(flesh, 0.2)]], { cx: 0.5, cy: 0.5, r: 0.55 }),
    linear('cavidad', [[0, '#f8dde0'], [1, '#eab4ba']]),
    linear('receptaculo', [[0, '#fbf6e6'], [1, '#e6d9b4']], { x2: 1, y2: 0 }),
  ].join('')
  const body = []

  // Bullet profile: half-width at height t (0 = base, 1 = tip)
  const prof = (t) => Math.sqrt(Math.max(0, 1 - t ** 2.4))
  const dims = hollow
    ? { base: 282, height: 250, half: 126 }
    : { base: 470, height: 360, half: 132 }
  const { base, height, half } = dims
  const cx = CX
  const wall = hollow ? 46 : 50
  const at = (t, inset, side) => [cx + side * (half - inset) * prof(t), base - t * (height - inset)]
  const outlinePts = (inset, steps = 40) => {
    const pts = []
    for (let i = 0; i <= steps; i++) pts.push(at(i / steps, inset, -1))
    for (let i = steps; i >= 0; i--) pts.push(at(i / steps, inset, 1))
    return pts
  }
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z'
  const inner = outlinePts(wall)

  // Drupelets along the cut wall, spaced evenly along its centre line
  const centre = []
  for (let i = 0; i <= 400; i++) {
    const s = i / 400
    centre.push(s < 0.5 ? at(s * 2, wall / 2, -1) : at((1 - s) * 2, wall / 2, 1))
  }
  const pts = [centre[0]]
  let acc = 0
  const step = wall * 0.78
  for (let i = 1; i < centre.length; i++) {
    acc += Math.hypot(centre[i][0] - centre[i - 1][0], centre[i][1] - centre[i - 1][1])
    if (acc >= step) { pts.push(centre[i]); acc = 0 }
  }
  if (Math.hypot(pts.at(-1)[0] - centre.at(-1)[0], pts.at(-1)[1] - centre.at(-1)[1]) > step * 0.5) pts.push(centre.at(-1))

  // Behind the cut: the whole drupelets of the far half, as a knobbly silhouette
  const knobs = []
  for (const [x, y] of outlinePts(wall * 0.5, 22)) knobs.push(circle(x + 10, y + 6, wall * 0.52 + rand.range(-2, 2)))
  body.push(g({ 'pointer-events': 'none' }, g({ fill: darken(skin, 0.35) }, knobs.join(''))))

  const whole = []
  const cut = []
  const seeds = []
  const hairs = []
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i]
    const prev = pts[Math.max(0, i - 1)]
    const next = pts[Math.min(pts.length - 1, i + 1)]
    // Inward normal (towards the axis of the fruit)
    let nx = -(next[1] - prev[1])
    let ny = next[0] - prev[0]
    const len = Math.hypot(nx, ny) || 1
    nx /= len; ny /= len
    if ((cx - x) * nx + (base - height / 2 - y) * ny < 0) { nx = -nx; ny = -ny }
    const r = wall * 0.52 + rand.range(-2.5, 2.5)
    const d = organic(x, y, r, r * rand.range(0.9, 1.05), { points: 12, noise: 0.05, rand })
    whole.push(path(d))
    cut.push(path(organic(x + nx * 2, y + ny * 2, r * 0.8, r * 0.76, { points: 12, noise: 0.04, rand })))
    const sx = x + nx * r * 0.28
    const sy = y + ny * r * 0.28
    const ang = (Math.atan2(ny, nx) * 180) / Math.PI
    seeds.push(ellipse(sx, sy, r * 0.36, r * 0.24, { transform: `rotate(${n(ang)} ${n(sx)} ${n(sy)})` }))
    // A few fine hairs on the outer side: the dry styles
    if (hollow && i % 2 === 0) hairs.push(`M${n(x - nx * r * 0.9)} ${n(y - ny * r * 0.9)}l${n(-nx * 9 + rand.jitter(0, 3))} ${n(-ny * 9 + rand.jitter(0, 3))}`)
  }

  body.push(P('drupeolas', sp,
    path(poly(outlinePts(wall * 0.25)), { fill: darken(flesh, 0.25) }),
    g({ fill: 'url(#drupeola)', stroke: darken(skin, 0.5), 'stroke-width': 0.8 }, whole.join('')),
    g({ fill: 'url(#drupeola-corte)', stroke: lighten(flesh, 0.25), 'stroke-width': 0.6 }, cut.join('')),
    hairs.length ? path(hairs.join(''), { stroke: lighten(skin, 0.55), 'stroke-width': 0.9, 'stroke-opacity': 0.8 }) : '',
  ))
  body.push(P('semilla', sp, g({ fill: '#f2e6c2', stroke: '#b09a62', 'stroke-width': 0.8 }, seeds.join(''))))

  // The receptacle: its shape is the cavity of the raspberry
  const coneShape = (dy) => poly(outlinePts(wall + 3).map(([x, y]) => [x, y + dy]))
  const pits = (dy, count) => {
    const out = []
    for (let i = 0; i < count; i++) {
      const t = rand.range(0.04, 0.92)
      const w = (half - wall - 12) * prof(t)
      out.push(ellipse(cx + rand.range(-w, w), base - t * (height - wall) + dy, 2.6, 1.8))
    }
    return g({ fill: '#c9b682' }, out.join(''))
  }
  if (hollow) {
    body.push(g({ 'pointer-events': 'none' }, path(poly(inner), { fill: 'url(#cavidad)' }),
      path(poly(inner), { fill: 'none', stroke: '#d8949c', 'stroke-width': 1.5 }),
      specks(rand, cx, base - (height - wall) * 0.45, half - wall - 16, (height - wall) * 0.4, 50, '#d08a92', 0.6, 1.8)))
    // Lifted off: the cone below, with the same shape as the hollow
    const dy = 236
    const rBase = base + dy
    body.push(g({ 'pointer-events': 'none' }, path(`M${n(cx - half + wall + 3)} ${base + 10}L${n(cx - half + wall + 3)} ${rBase - height + wall + 40}M${n(cx + half - wall - 3)} ${base + 10}L${n(cx + half - wall - 3)} ${rBase - height + wall + 40}`, { stroke: '#b0aa96', 'stroke-width': 1.2, 'stroke-dasharray': '3 5' })))
    body.push(P('receptaculo_fruto', sp, path(coneShape(dy), { fill: 'url(#receptaculo)', stroke: '#c9b88a', 'stroke-width': 1.2 }), pits(dy, 70),
      path(`M${n(cx - half + wall + 12)} ${rBase - 8}Q${cx - 30} ${rBase - 120} ${cx - 12} ${rBase - height + wall + 30}`, { fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'stroke-opacity': 0.6, 'stroke-linecap': 'round' })))
    sepals(rBase)
  } else {
    body.push(P('receptaculo_fruto', sp, path(poly(inner), { fill: 'url(#receptaculo)', stroke: '#d8c89a', 'stroke-width': 1.2 }), pits(0, 60),
      path(`M${cx} ${base - 4}C${cx - 4} ${base - 120} ${cx + 4} ${base - 220} ${cx} ${base - height + wall + 20}`, { fill: 'none', stroke: '#efe2b8', 'stroke-width': 5 })))
    sepals(base + 4)
  }
  return { defs, body: body.join('') }

  function sepals(y) {
    // Remains of the stamens, then five sepals bent back, and the stalk
    const stamens = []
    for (let i = 0; i < 16; i++) {
      const x = cx + (i / 15 - 0.5) * (half - wall) * 1.7
      stamens.push(`M${n(x)} ${n(y - 2)}q${n(rand.jitter(0, 4))} ${n(10)} ${n((x - cx) * 0.25 + rand.jitter(0, 3))} ${n(16)}`)
    }
    const sep = (dir, len, col) => path(`M${cx + dir * 10} ${n(y + 4)}Q${n(cx + dir * len * 0.55)} ${n(y - 6)} ${n(cx + dir * len)} ${n(y + 30)}Q${n(cx + dir * len * 0.5)} ${n(y + 16)} ${cx + dir * 6} ${n(y + 16)}Z`, { fill: col, stroke: '#3a5a1a', 'stroke-width': 1 })
    body.push(P('caliz', sp,
      path(stamens.join(''), { fill: 'none', stroke: '#9a7a4a', 'stroke-width': 1.2 }),
      sep(-1, 74, '#4f6e26'), sep(1, 74, '#4f6e26'), sep(-1, 108, '#628a32'), sep(1, 108, '#628a32'),
      path(`M${cx - 16} ${n(y + 6)}Q${cx} ${n(y - 2)} ${cx + 16} ${n(y + 6)}L${cx + 12} ${n(y + 34)}Q${cx} ${n(y + 40)} ${cx - 12} ${n(y + 34)}Z`, { fill: '#6e9638', stroke: '#3a5a1a', 'stroke-width': 1 })))
    body.push(P('pedunculo', sp, path(limb([cx, y + 30], [cx + 4, y + 60], [cx + 12, Math.min(598, y + 100)], 12, 9), { fill: '#6a8a3a', stroke: '#3e5a1e', 'stroke-width': 0.8 })))
  }
}

function frutilla(sp, F, rand) {
  const defs = [skinDefs(F), radial('medula', [[0, '#fbe8e0'], [1, '#f3a6a0']], { cx: 0.5, cy: 0.45, r: 0.6 })].join('')
  const shape = (dx = 0, dy = 0, s = 1) => `M${CX + dx} ${CY - 170 * s + dy}C${CX + 150 * s + dx} ${CY - 190 * s + dy} ${CX + 200 * s + dx} ${CY - 40 * s + dy} ${CX + 120 * s + dx} ${CY + 110 * s + dy}C${CX + 70 * s + dx} ${CY + 200 * s + dy} ${CX + 20 * s + dx} ${CY + 230 * s + dy} ${CX + dx} ${CY + 232 * s + dy}C${CX - 20 * s + dx} ${CY + 230 * s + dy} ${CX - 70 * s + dx} ${CY + 200 * s + dy} ${CX - 120 * s + dx} ${CY + 110 * s + dy}C${CX - 200 * s + dx} ${CY - 40 * s + dy} ${CX - 150 * s + dx} ${CY - 190 * s + dy} ${CX + dx} ${CY - 170 * s + dy}Z`
  const body = []
  body.push(g({ 'pointer-events': 'none' }, path(shape(22, 14), { fill: 'url(#piel)' })))
  body.push(P('receptaculo_fruto', sp, path(shape(), { fill: F.piel[0] }), path(shape(0, 6, 0.93), { fill: '#e8574e' }), path(shape(0, 18, 0.62), { fill: 'url(#medula)' })))
  // Vascular strands from the stem to each achene
  const strands = []
  const achenes = []
  for (let i = 0; i < 18; i++) {
    const t = i / 17
    const a = Math.PI * (0.05 + t * 0.9)
    const x = CX + Math.cos(a) * -170
    const y = CY + 20 + Math.sin(a) * 190 - 60 * Math.cos(a) ** 2
    strands.push(`M${CX} ${CY - 150}Q${n(CX + (x - CX) * 0.4)} ${n(CY)} ${n(x)} ${n(y)}`)
    achenes.push(g({ transform: `translate(${n(x)} ${n(y)}) rotate(${n((a * 180) / Math.PI - 90)})` }, ellipse(0, 0, 4, 6.5, { fill: '#e8c050', stroke: '#9a7a2a', 'stroke-width': 0.6 })))
  }
  for (const [x, y] of scatterEllipse(CX + 22, CY + 40, 150, 150, 40, rand, 0.05)) {
    if (Math.hypot(x - CX, y - CY) < 170) continue
    achenes.push(ellipse(x, y, 3.6, 5.6, { fill: '#e8c050', stroke: '#9a7a2a', 'stroke-width': 0.5 }))
  }
  body.push(P('haces', sp, path(strands.join(''), { fill: 'none', stroke: '#fbe8e0', 'stroke-width': 1.6, 'stroke-opacity': 0.8 })))
  body.push(P('aquenios', sp, achenes.join('')))
  body.push(P('caliz', sp, path(`M${CX} ${CY - 168}C${CX - 60} ${CY - 200} ${CX - 140} ${CY - 180} ${CX - 170} ${CY - 214}C${CX - 110} ${CY - 220} ${CX - 60} ${CY - 220} ${CX - 30} ${CY - 196}C${CX - 50} ${CY - 240} ${CX - 30} ${CY - 260} ${CX} ${CY - 250}C${CX + 30} ${CY - 260} ${CX + 50} ${CY - 240} ${CX + 30} ${CY - 196}C${CX + 60} ${CY - 220} ${CX + 110} ${CY - 220} ${CX + 170} ${CY - 214}C${CX + 140} ${CY - 180} ${CX + 60} ${CY - 200} ${CX} ${CY - 168}Z`, { fill: '#4f7a2a', stroke: '#2f4a1a', 'stroke-width': 1 })))
  body.push(P('pedunculo', sp, path(limb([CX, CY - 220], [CX + 6, CY - 250], [CX + 20, 20], 10, 7), { fill: '#6a8a3a' })))
  return { defs, body: body.join('') }
}

// --- Nuts: nogal, almendro, avellano -----------------------------------------------------------

function nuez(sp, F, rand) {
  const modo = F.modo
  const defs = [skinDefs(F), radial('cascara', [[0, lighten(F.cascara ?? '#c9a46e', 0.25)], [1, darken(F.cascara ?? '#c9a46e', 0.2)]], { cx: 0.35, cy: 0.35, r: 0.7 })].join('')
  const body = []
  const shellRx = modo === 'almendro' ? 90 : modo === 'avellano' ? 120 : 130
  const shellRy = modo === 'almendro' ? 150 : modo === 'avellano' ? 125 : 145
  if (modo === 'avellano') {
    const fringe = []
    for (let i = 0; i < 9; i++) {
      const a = -160 + i * 17.5
      const [x, y] = polar(CX, CY - 40, a, 175)
      fringe.push(path(`M${CX - 120} ${CY + 40}Q${n((CX + x) / 2)} ${n((CY + y) / 2 + 30)} ${n(x)} ${n(y)}L${n(x + 18)} ${n(y + 14)}Q${n((CX + x) / 2 + 20)} ${n((CY + y) / 2 + 50)} ${CX + 120} ${CY + 40}Z`, {}))
    }
    body.push(P('involucro', sp, g({ fill: 'url(#piel)', stroke: darken(F.piel[0], 0.35), 'stroke-width': 1 }, fringe.join(''))))
  } else {
    body.push(P('ruezno', sp,
      ellipse(CX + 22, CY + 14, shellRx + 60, shellRy + 50, { fill: 'url(#piel)' }),
      ellipse(CX, CY, shellRx + 60, shellRy + 50, { fill: darken(F.piel[0], 0.05) }),
      ellipse(CX, CY, shellRx + 52, shellRy + 42, { fill: F.pulpa?.[0] ?? '#d8e0a0' }),
      specks(rand, CX, CY, shellRx + 50, shellRy + 40, 80, '#8a9a4a', 0.25)))
  }
  const pits = []
  for (let i = 0; i < (modo === 'almendro' ? 50 : 26); i++) {
    const a = rand() * Math.PI * 2
    const k = rand.range(0.85, 0.97)
    pits.push(circle(CX + Math.cos(a) * shellRx * k, CY + Math.sin(a) * shellRy * k, modo === 'almendro' ? 2 : 3))
  }
  body.push(P('cascara', sp, ellipse(CX, CY, shellRx, shellRy, { fill: 'url(#cascara)', stroke: darken(F.cascara ?? '#c9a46e', 0.45), 'stroke-width': 1.4 }),
    g({ fill: darken(F.cascara ?? '#c9a46e', 0.35), 'fill-opacity': 0.5 }, pits.join('')),
    modo === 'nogal' ? path(`M${CX} ${CY - shellRy}L${CX} ${CY + shellRy}`, { stroke: darken(F.cascara ?? '#c9a46e', 0.4), 'stroke-width': 8 }) : '',
    ellipse(CX, CY, shellRx - 14, shellRy - 14, { fill: '#5a3a22', 'fill-opacity': 0.25 })))
  if (modo === 'nogal') {
    // Walnut kernel: two lobed halves either side of the septum
    const lobes = []
    for (const side of [-1, 1]) {
      lobes.push(path(organic(CX + side * 56, CY, 44, shellRy - 30, { points: 18, noise: 0.08, rand, shape: (a) => 1 - 0.12 * Math.abs(Math.sin(a * 3)) }), {}))
    }
    body.push(P('tegumento', sp, g({ fill: '#b8864a', stroke: '#7a5226', 'stroke-width': 1 }, lobes.join(''))))
    body.push(P('embrion', sp, g({ fill: '#f2e6c4', 'fill-opacity': 0.75 }, [-1, 1].map((s) => ellipse(CX + s * 56, CY, 26, shellRy - 60)).join(''))))
  } else {
    body.push(P('tegumento', sp, ellipse(CX, CY, shellRx - 24, shellRy - 26, { fill: modo === 'avellano' ? '#9a5a2e' : '#a8683a', stroke: '#5a3418', 'stroke-width': 1 }),
      path(Array.from({ length: 8 }, (_, i) => `M${n(CX - shellRx * 0.5 + i * shellRx * 0.14)} ${n(CY - shellRy * 0.6)}Q${n(CX - shellRx * 0.45 + i * shellRx * 0.14)} ${CY} ${n(CX - shellRx * 0.5 + i * shellRx * 0.14)} ${n(CY + shellRy * 0.6)}`).join(''), { fill: 'none', stroke: '#6a3a1a', 'stroke-width': 1, 'stroke-opacity': 0.5 })))
    body.push(P('embrion', sp, ellipse(CX, CY, shellRx - 34, shellRy - 36, { fill: '#f6eed6' }),
      path(`M${CX} ${n(CY - shellRy + 40)}L${CX} ${n(CY + shellRy - 40)}`, { stroke: '#dccca0', 'stroke-width': 1.5 })))
  }
  body.push(modo === 'avellano'
    ? stalk(sp, CX - 4, CY + shellRy - 4, 50, '#6a5a3a', 10, true)
    : stalk(sp, CX - 4, CY - shellRy - 44, 40, '#6a5a3a', 10))
  return { defs, body: body.join('') }
}

// --- Syconium (fig) -------------------------------------------------------------------------

export function sicono(sp, { joven = false } = {}) {
  const F = sp.fruto.corte
  const rand = rng(`${sp.slug}:sicono:${joven}`)
  const skin = joven ? ['#8aa84a', '#5f7a2e'] : F.piel
  const defs = [radial('piel', [[0, lighten(skin[0], 0.25)], [0.55, skin[0]], [1, skin[1]]], { cx: 0.3, cy: 0.3, r: 0.85 })].join('')
  const shape = (dx = 0, dy = 0, s = 1) => `M${CX + dx} ${CY - 200 * s + dy}C${CX + 40 * s + dx} ${CY - 200 * s + dy} ${CX + 60 * s + dx} ${CY - 120 * s + dy} ${CX + 140 * s + dx} ${CY - 40 * s + dy}C${CX + 220 * s + dx} ${CY + 40 * s + dy} ${CX + 190 * s + dx} ${CY + 230 * s + dy} ${CX + dx} ${CY + 230 * s + dy}C${CX - 190 * s + dx} ${CY + 230 * s + dy} ${CX - 220 * s + dx} ${CY + 40 * s + dy} ${CX - 140 * s + dx} ${CY - 40 * s + dy}C${CX - 60 * s + dx} ${CY - 120 * s + dy} ${CX - 40 * s + dx} ${CY - 200 * s + dy} ${CX + dx} ${CY - 200 * s + dy}Z`
  const body = []
  body.push(P('pared_sicono', sp, path(shape(22, 12), { fill: 'url(#piel)' }), path(shape(), { fill: skin[0] }), path(shape(0, 8, 0.95), { fill: joven ? '#e8ecc8' : '#f2e6c8' })))
  const florets = []
  const seeds = []
  const cavity = shape(0, 36, 0.72)
  for (let i = 0; i < 120; i++) {
    const a = rand() * Math.PI * 2
    const r = rand.range(0.2, 1)
    const x = CX + Math.cos(a) * 120 * r
    const y = CY + 60 + Math.sin(a) * 120 * r
    const ang = (Math.atan2(y - CY - 60, x - CX) * 180) / Math.PI
    const [x2, y2] = polar(x, y, ang + 180, rand.range(16, 30))
    florets.push(`M${n(x)} ${n(y)}L${n(x2)} ${n(y2)}`)
    if (!joven && rand() < 0.5) seeds.push(ellipse(x, y, 2.6, 3.4))
  }
  body.push(g({ 'pointer-events': 'none' }, path(cavity, { fill: joven ? '#f4f0dc' : '#d8556a' })))
  body.push(P('flores_internas', sp, path(florets.join(''), { fill: 'none', stroke: joven ? '#d8dca0' : '#b8243e', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }),
    joven ? g({ fill: '#c9d080' }, scatterEllipse(CX, CY + 60, 110, 110, 70, rand, 0.05).map(([x, y]) => circle(x, y, 3)).join('')) : ''))
  if (seeds.length) body.push(P('semilla', sp, g({ fill: '#f4d890', stroke: '#9a7a3a', 'stroke-width': 0.5 }, seeds.join(''))))
  body.push(P('ostiolo', sp, path(`M${CX - 16} ${CY + 226}Q${CX} ${CY + 200} ${CX + 16} ${CY + 226}`, { fill: '#7a3a3a', stroke: '#4a1a1a', 'stroke-width': 1.2 }), circle(CX, CY + 214, 4, { fill: '#3a1a1a' })))
  body.push(stalk(sp, CX - 6, CY - 196, 40, '#7a8a4a', 14))
  return { defs, body: body.join('') }
}

// --- Potato tuber --------------------------------------------------------------------------

function tuberculo(sp, F, rand) {
  const rx = 230, ry = 165
  const defs = [skinDefs(F), radial('medula-papa', [[0, '#f4ecc0'], [1, '#efe0a8']])].join('')
  const body = []
  const eyes = []
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.9 + i * 0.5
    const x = CX + 24 + Math.cos(a) * rx * 0.98
    const y = CY + 18 + Math.sin(a) * ry * 0.98
    eyes.push(path(`M${n(x - 9)} ${n(y)}q9 -8 18 0`, { fill: 'none', stroke: '#6b4a2a', 'stroke-width': 2 }), circle(x, y - 2, 3.2, { fill: '#a87a5a' }))
  }
  body.push(P('peridermis', sp, path(organic(CX + 24, CY + 18, rx, ry, { points: 24, noise: 0.04, rand }), { fill: 'url(#piel)' }),
    specks(rand, CX + 24, CY + 18, rx * 0.95, ry * 0.95, 70, '#7a5a3a', 0.4, 1.6),
    path(organic(CX, CY, rx, ry, { points: 24, noise: 0.03, rand: rng('papa-corte') }), { fill: '#b8925a' })))
  body.push(P('ojos', sp, eyes.join('')))
  body.push(P('corteza_tuberculo', sp, path(organic(CX, CY, rx - 6, ry - 6, { points: 24, noise: 0.03, rand: rng('papa-corte') }), { fill: '#f6ecc4' })))
  body.push(P('anillo_vascular', sp, path(organic(CX, CY, rx - 30, ry - 28, { points: 24, noise: 0.03, rand: rng('papa-corte') }), { fill: 'none', stroke: '#d8c48a', 'stroke-width': 2.4 })))
  const rays = []
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2
    rays.push(`M${CX} ${CY}Q${n(CX + Math.cos(a + 0.3) * rx * 0.3)} ${n(CY + Math.sin(a + 0.3) * ry * 0.3)} ${n(CX + Math.cos(a) * rx * 0.58)} ${n(CY + Math.sin(a) * ry * 0.58)}`)
  }
  body.push(P('medula', sp, ellipse(CX, CY, rx * 0.35, ry * 0.32, { fill: 'url(#medula-papa)', 'fill-opacity': 0.9 }), path(rays.join(''), { fill: 'none', stroke: '#e6d49a', 'stroke-width': 3, 'stroke-opacity': 0.8 })))
  body.push(P('estolones', sp, path(limb([CX - rx + 6, CY + 10], [CX - rx - 40, CY + 30], [40, CY + 120], 12, 7), { fill: '#e8dcc0', stroke: '#b8a880', 'stroke-width': 0.8 })))
  return { defs, body: body.join('') }
}

// ---------------------------------------------------------------------------------------------

const TEMPLATES = { drupa, pomo, hesperidio, baya, granada, sincarpo, agregado, frutilla, nuez, tuberculo }

export function dibujarFruto(sp) {
  const F = sp.fruto.corte
  const rand = rng(`${sp.slug}:fruto`)
  let r
  if (F.plantilla === 'sicono') r = sicono(sp)
  else {
    const t = TEMPLATES[F.plantilla]
    if (!t) throw new Error(`Plantilla de fruto desconocida: ${F.plantilla}`)
    r = t(sp, F, rand)
  }
  const cut = F.plantilla === 'hesperidio' || F.modo === 'kiwi' || F.modo === 'papayo' || F.loculos ? 'corte transversal' : 'corte longitudinal'
  return document({ width: W, height: H, title: `${sp.nombre} (${sp.cientifico}): ${sp.fruto.nombreOrgano ?? 'fruto'} en ${cut}`, defs: r.defs, body: r.body })
}
