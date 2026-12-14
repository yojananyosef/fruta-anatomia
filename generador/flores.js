// Flower view: a longitudinal section (cut down the middle), the way it is drawn in botany books.
// Seven templates by where the ovary sits and how the flower is built.

import {
  rng, n, g, part, path, circle, ellipse, linear, radial, document,
  limb, spindle, petalWidth, blob, mix, darken, lighten, polar,
} from './svg.js'
import { PARTES } from './partes.js'

const W = 600
const H = 600
const CX = 300

const P = (id, sp, ...children) => part(id, PARTES[id].po, sp.nombresPartes?.[id] ?? PARTES[id].porGrupo?.[sp.grupo]?.nombre ?? PARTES[id].nombre, ...children)

function baseDefs(F) {
  return [
    linear('tallo', [[0, '#5d7a34'], [0.45, '#8fb05a'], [1, '#4f6a2c']], { x1: 0, y1: 0, x2: 1, y2: 0 }),
    linear('petalo', [[0, mix(F.petalo, F.petaloBase ?? F.petalo, 0.9)], [0.35, F.petalo], [1, lighten(F.petalo, 0.35)]], { x1: 0, y1: 1, x2: 0, y2: 0 }),
    linear('petalo-atras', [[0, darken(mix(F.petalo, F.petaloBase ?? F.petalo, 0.5), 0.12)], [1, darken(F.petalo, 0.06)]], { x1: 0, y1: 1, x2: 0, y2: 0 }),
    linear('sepalo', [[0, F.sepalo ?? '#6f8f3a'], [1, lighten(F.sepalo ?? '#6f8f3a', 0.2)]]),
    linear('corte', [[0, lighten(F.corte ?? '#d9e3a8', 0.2)], [1, F.corte ?? '#d9e3a8']]),
    radial('ovario', [[0, lighten(F.ovario ?? '#8fb34a', 0.35)], [0.7, F.ovario ?? '#8fb34a'], [1, darken(F.ovario ?? '#8fb34a', 0.2)]], { cx: 0.4, cy: 0.35, r: 0.7 }),
    radial('antera', [[0, lighten(F.antera ?? '#e8b830', 0.4)], [1, F.antera ?? '#e8b830']], { cx: 0.35, cy: 0.35, r: 0.7 }),
  ].join('')
}

const pedicel = (sp, from, to, w0 = 12, w1 = 9) => P('pedicelo', sp, path(limb(from, [from[0] + 6, (from[1] + to[1]) / 2], to, w0, w1), { fill: 'url(#tallo)' }))

/** Two petals in profile plus one behind, attached at (rx, ry) on each side. */
function petals(sp, F, rand, { rimY, rimX, reach = 230, height = 170, width = 92, behind = true, droop = 0 }) {
  const shapes = []
  if (behind) {
    // Petals at the back of the flower, seen from the inside
    for (const side of [-1, 1]) {
      const p0 = [CX + side * rimX * 0.5, rimY - 4]
      const p2 = [CX + side * reach * 0.42, rimY - height - 18]
      const p1 = [CX + side * reach * 0.3, rimY - height * 0.45]
      shapes.push(path(spindle(p0, p1, p2, petalWidth(width * 0.95, F.unaBase ?? 0.12)), { fill: 'url(#petalo-atras)', stroke: darken(F.petalo, 0.3), 'stroke-width': 0.7 }))
    }
  }
  for (const side of [-1, 1]) {
    const p0 = [CX + side * rimX, rimY]
    const p2 = [CX + side * reach, rimY - height + droop]
    const p1 = [CX + side * (rimX + reach) * 0.55, rimY - height * 0.25]
    const d = spindle(p0, p1, p2, petalWidth(width, F.unaBase ?? 0.12))
    shapes.push(path(d, { fill: 'url(#petalo)', stroke: darken(F.petalo, 0.32), 'stroke-width': 0.9 }))
    // veins
    const veins = []
    for (let k = -2; k <= 2; k++) {
      const end = [p2[0] - side * 6 + k * 3, p2[1] + k * 12]
      veins.push(`M${n(p0[0])} ${n(p0[1])}Q${n(p1[0] + k * 6)} ${n(p1[1] + k * 8)} ${n(end[0])} ${n(end[1])}`)
    }
    shapes.push(path(veins.join(''), { fill: 'none', stroke: darken(F.petalo, 0.25), 'stroke-opacity': 0.25, 'stroke-width': 0.8 }))
  }
  return P('petalos', sp, shapes.join(''))
}

function sepals(sp, F, { rimY, rimX, reach = 150, drop = 40, width = 34 }) {
  const shapes = []
  for (const side of [-1, 1]) {
    const p0 = [CX + side * rimX, rimY]
    const p2 = [CX + side * reach, rimY + drop]
    const p1 = [CX + side * (rimX + reach) * 0.6, rimY - 6]
    shapes.push(path(spindle(p0, p1, p2, petalWidth(width, 0.5, 0.35)), { fill: 'url(#sepalo)', stroke: darken(F.sepalo ?? '#6f8f3a', 0.25), 'stroke-width': 0.8 }))
  }
  return P('sepalos', sp, shapes.join(''))
}

/** Stamens: filaments from a ring, curving up; anthers at the tips. */
function stamens(sp, F, rand, { baseY, baseX, count = 10, height = 150, spread = 90, anther = 12 }) {
  const fil = []
  const ant = []
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1
    const k = Math.floor(i / 2) / Math.max(1, Math.floor(count / 2) - 1)
    const p0 = [CX + side * (baseX - k * 6), baseY]
    const p2 = [CX + side * (baseX * 0.4 + spread * (0.3 + 0.7 * k)), baseY - height * (0.75 + 0.25 * rand())]
    const p1 = [CX + side * (baseX + 8), (p0[1] + p2[1]) / 2]
    fil.push(`M${n(p0[0])} ${n(p0[1])}Q${n(p1[0])} ${n(p1[1])} ${n(p2[0])} ${n(p2[1])}`)
    const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI
    ant.push(g({ transform: `translate(${n(p2[0])} ${n(p2[1])}) rotate(${n(ang + 90)})` },
      ellipse(-anther * 0.32, 0, anther * 0.36, anther * 0.62, { fill: 'url(#antera)', stroke: darken(F.antera ?? '#e8b830', 0.3), 'stroke-width': 0.6 }),
      ellipse(anther * 0.32, 0, anther * 0.36, anther * 0.62, { fill: 'url(#antera)', stroke: darken(F.antera ?? '#e8b830', 0.3), 'stroke-width': 0.6 }),
      circle(-anther * 0.5, -anther * 0.6, 1.1, { fill: lighten(F.antera ?? '#e8b830', 0.5) }),
    ))
  }
  return P('filamentos', sp, path(fil.join(''), { fill: 'none', stroke: F.filamento ?? '#d9cc98', 'stroke-width': 2.4, 'stroke-linecap': 'round' })) +
    P('anteras', sp, ant.join(''))
}

/** Ovary cut lengthwise: wall, cavity and ovules. */
function ovary(sp, F, { cx = CX, cy, rx, ry, ovules = 2, locules = 1 }) {
  const parts = [ellipse(cx, cy, rx, ry, { fill: 'url(#ovario)', stroke: darken(F.ovario ?? '#8fb34a', 0.3), 'stroke-width': 1 })]
  const ov = []
  for (let l = 0; l < locules; l++) {
    const lx = locules === 1 ? cx : cx + (l === 0 ? -rx * 0.42 : rx * 0.42)
    const lrx = locules === 1 ? rx * 0.55 : rx * 0.3
    parts.push(ellipse(lx, cy, lrx, ry * 0.62, { fill: '#f3f2d8', stroke: darken(F.ovario ?? '#8fb34a', 0.15), 'stroke-width': 0.6 }))
    for (let i = 0; i < ovules; i++) {
      const oy = cy - ry * 0.3 + (i / Math.max(1, ovules - 1)) * ry * 0.6
      const side = i % 2 === 0 ? -1 : 1
      ov.push(path(`M${n(lx + side * lrx * 0.9)} ${n(oy)}L${n(lx + side * lrx * 0.35)} ${n(oy)}`, { stroke: '#b8b88a', 'stroke-width': 0.8 }))
      ov.push(ellipse(lx + side * lrx * 0.15, oy, Math.min(lrx * 0.42, 8), Math.min(ry * 0.18, 10), { fill: '#fffdf0', stroke: '#c9c39a', 'stroke-width': 0.7 }))
    }
  }
  return P('ovario', sp, parts.join('')) + P('ovulos', sp, ov.join(''))
}

function pistilTop(sp, F, { fromY, toY, x = CX, w = 7, stigma = 9, bend = 0 }) {
  const st = path(limb([x, fromY], [x + bend, (fromY + toY) / 2], [x + bend * 1.6, toY], w, w * 0.65), { fill: lighten(F.ovario ?? '#8fb34a', 0.25), stroke: darken(F.ovario ?? '#8fb34a', 0.15), 'stroke-width': 0.6 })
  const sg = ellipse(x + bend * 1.6, toY - stigma * 0.4, stigma, stigma * 0.7, { fill: F.estigma ?? '#c9d36a', stroke: darken(F.estigma ?? '#c9d36a', 0.3), 'stroke-width': 0.6 })
  return P('estilo', sp, st) + P('estigma', sp, sg)
}

// --- Templates -------------------------------------------------------------------------------

function perigina(sp, F, rand) {
  const rimY = 330
  const cup = `M${CX - 82} ${rimY}C${CX - 80} 392 ${CX - 42} 412 ${CX} 412C${CX + 42} 412 ${CX + 80} 392 ${CX + 82} ${rimY}L${CX + 71} ${rimY - 2}C${CX + 67} 380 ${CX + 34} 398 ${CX} 398C${CX - 34} 398 ${CX - 67} 380 ${CX - 71} ${rimY - 2}Z`
  const nectar = `M${CX - 69} ${rimY + 4}C${CX - 65} 378 ${CX - 33} 394 ${CX} 394C${CX + 33} 394 ${CX + 65} 378 ${CX + 69} ${rimY + 4}`
  return [
    pedicel(sp, [CX - 6, 590], [CX, 412]),
    P('receptaculo', sp, ellipse(CX, 414, 22, 10, { fill: '#9ab55a', stroke: '#5d7a34', 'stroke-width': 0.8 })),
    sepals(sp, F, { rimY: rimY + 10, rimX: 78, reach: 175, drop: 55 }),
    petals(sp, F, rand, { rimY, rimX: 78 }),
    P('hipanto', sp, path(cup, { fill: 'url(#corte)', stroke: '#7a8a3a', 'stroke-width': 1 })),
    P('nectario', sp, path(nectar, { fill: 'none', stroke: F.nectario ?? '#e8a33a', 'stroke-width': 5, 'stroke-linecap': 'round' })),
    stamens(sp, F, rand, { baseY: rimY, baseX: 70, count: F.estambres ?? 20, height: 175, spread: 110 }),
    ovary(sp, F, { cy: 365, rx: 26, ry: 30, ovules: 2 }),
    pistilTop(sp, F, { fromY: 338, toY: 200 }),
  ].join('')
}

function epigina(sp, F, rand) {
  const top = 300
  const bulb = `M${CX - 70} ${top}C${CX - 92} 360 ${CX - 70} 430 ${CX} 446C${CX + 70} 430 ${CX + 92} 360 ${CX + 70} ${top}C${CX + 40} ${top + 14} ${CX - 40} ${top + 14} ${CX - 70} ${top}Z`
  const fleshy = F.carnoso
  return [
    pedicel(sp, [CX - 6, 590], [CX, 444]),
    sepals(sp, F, { rimY: top + 4, rimX: 64, reach: fleshy ? 110 : 160, drop: fleshy ? -60 : -10, width: fleshy ? 30 : 26 }),
    petals(sp, F, rand, { rimY: top, rimX: 62, height: 160 }),
    P('hipanto', sp, path(bulb, { fill: fleshy ? 'url(#sepalo)' : 'url(#corte)', stroke: '#6a7a3a', 'stroke-width': 1 }),
      path(`M${CX - 50} ${top + 30}Q${CX - 60} 390 ${CX - 8} 432M${CX + 50} ${top + 30}Q${CX + 60} 390 ${CX + 8} 432`, { fill: 'none', stroke: '#9aaa5a', 'stroke-width': 1, 'stroke-dasharray': '3 4' })),
    ovary(sp, F, { cy: 372, rx: 44, ry: 40, ovules: 2, locules: 2 }),
    P('nectario', sp, path(`M${CX - 30} ${top + 10}Q${CX} ${top + 20} ${CX + 30} ${top + 10}`, { fill: 'none', stroke: F.nectario ?? '#e8b33a', 'stroke-width': 5, 'stroke-linecap': 'round' })),
    stamens(sp, F, rand, { baseY: top + 2, baseX: 60, count: F.estambres ?? 14, height: 140, spread: 95 }),
    P('estilo', sp, [-14, 0, 14].map((dx) => path(limb([CX + dx * 0.5, 340], [CX + dx, 280], [CX + dx * 2.2, 205], 6, 4), { fill: lighten(F.ovario ?? '#a9c060', 0.2), stroke: '#8a9a4a', 'stroke-width': 0.5 })).join('')),
    P('estigma', sp, [-14, 0, 14].map((dx) => ellipse(CX + dx * 2.2, 200, 7, 5, { fill: F.estigma ?? '#d8d36a', stroke: '#9a944a', 'stroke-width': 0.6 })).join('')),
  ].join('')
}

function hipogina(sp, F, rand) {
  const forma = F.forma ?? 'delicado'
  const recY = 430
  const out = [pedicel(sp, [CX - 6, 590], [CX, recY + 8])]
  out.push(P('receptaculo', sp, path(`M${CX - 40} ${recY}Q${CX} ${recY - 18} ${CX + 40} ${recY}Q${CX + 26} ${recY + 18} ${CX} ${recY + 18}Q${CX - 26} ${recY + 18} ${CX - 40} ${recY}Z`, { fill: '#9ab55a', stroke: '#5d7a34', 'stroke-width': 0.8 })))
  out.push(sepals(sp, F, { rimY: recY - 4, rimX: 34, reach: F.sepalosGrandes ? 150 : 95, drop: F.sepalosGrandes ? -40 : 10, width: F.sepalosGrandes ? 50 : 22 }))
  if (forma === 'caliptra') {
    // Vine flower: petals stay fused in a cap that pops off
    // Calyptra lifting off: five fused petals shaped like a little cap
    out.push(P('petalos', sp, g({ transform: `translate(${CX + 36} 168) rotate(-18)` },
      path('M-44 22C-48 -10 -30 -42 0 -44C30 -42 48 -10 44 22C30 14 -30 14 -44 22Z', { fill: 'url(#sepalo)', stroke: '#5d7a34', 'stroke-width': 0.9 }),
      path('M-26 16C-28 -8 -18 -30 -6 -38M0 14V-42M26 16C28 -8 18 -30 6 -38', { fill: 'none', stroke: '#5d7a34', 'stroke-width': 0.8, 'stroke-opacity': 0.6 }),
      path('M-44 22C-30 30 30 30 44 22', { fill: 'none', stroke: '#c9d68a', 'stroke-width': 2 }))))
  } else if (forma === 'estrella') {
    // Potato: fused, flat corolla
    out.push(P('petalos', sp, path(`M${CX - 30} ${recY - 40}C${CX - 120} ${recY - 70} ${CX - 190} ${recY - 70} ${CX - 230} ${recY - 98}C${CX - 170} ${recY - 120} ${CX - 90} ${recY - 110} ${CX - 30} ${recY - 60}ZM${CX + 30} ${recY - 40}C${CX + 120} ${recY - 70} ${CX + 190} ${recY - 70} ${CX + 230} ${recY - 98}C${CX + 170} ${recY - 120} ${CX + 90} ${recY - 110} ${CX + 30} ${recY - 60}Z`, { fill: 'url(#petalo)', stroke: darken(F.petalo, 0.2), 'stroke-width': 0.8 })))
  } else {
    const thick = forma === 'grueso'
    const tiny = forma === 'diminuto'
    out.push(petals(sp, F, rand, { rimY: recY - 10, rimX: 36, reach: tiny ? 150 : thick ? 200 : 225, height: tiny ? 120 : 175, width: tiny ? 46 : thick ? 70 : 90, behind: !tiny }))
  }
  out.push(P('nectario', sp, ellipse(CX, recY - 14, 38, 10, { fill: F.nectario ?? '#e8a33a', stroke: darken(F.nectario ?? '#e8a33a', 0.25), 'stroke-width': 0.6 })))
  const ovY = recY - 70
  if (forma === 'estrella') {
    out.push(ovary(sp, F, { cy: ovY + 18, rx: 26, ry: 26, ovules: 3, locules: 2 }))
    // Potato anthers form a cone around the style
    out.push(P('filamentos', sp, path(`M${CX - 14} ${ovY - 6}L${CX - 12} ${ovY - 20}M${CX + 14} ${ovY - 6}L${CX + 12} ${ovY - 20}`, { stroke: '#e8d080', 'stroke-width': 3 })))
    out.push(P('anteras', sp, path(`M${CX - 22} ${ovY - 18}L${CX - 6} ${ovY - 120}L${CX + 6} ${ovY - 120}L${CX + 22} ${ovY - 18}Z`, { fill: 'url(#antera)', stroke: '#b8902a', 'stroke-width': 0.8 }) +
      path(`M${CX - 14} ${ovY - 30}L${CX - 4} ${ovY - 110}M${CX + 14} ${ovY - 30}L${CX + 4} ${ovY - 110}`, { stroke: '#b8902a', 'stroke-width': 0.6 })))
    out.push(pistilTop(sp, F, { fromY: ovY - 4, toY: ovY - 150, w: 4, stigma: 6 }))
    return out.join('')
  }
  out.push(ovary(sp, F, { cy: ovY, rx: F.ovarioGrande ? 46 : 32, ry: F.ovarioGrande ? 50 : 38, ovules: F.ovulos ?? 2, locules: F.loculos ?? 2 }))
  if (F.glandulas) {
    const dots = []
    for (let i = 0; i < 26; i++) dots.push(circle(CX + rand.jitter(0, 36), ovY + rand.jitter(0, 40), 1.6, { fill: lighten(F.ovario, 0.4), 'fill-opacity': 0.8 }))
    out.push(g({ 'pointer-events': 'none' }, dots.join('')))
  }
  out.push(stamens(sp, F, rand, { baseY: recY - 18, baseX: 40, count: F.estambres ?? 12, height: F.forma === 'caliptra' ? 160 : 160, spread: F.forma === 'caliptra' ? 70 : 85 }))
  out.push(pistilTop(sp, F, { fromY: ovY - (F.ovarioGrande ? 44 : 34), toY: F.estiloCorto ? ovY - 70 : 220, w: F.estiloGrueso ? 14 : 7, stigma: F.estigmaGrande ? 18 : 9 }))
  return out.join('')
}

function multipistilo(sp, F, rand) {
  const baseY = 420
  const domeTop = F.cono ? 250 : 300
  const dome = `M${CX - 60} ${baseY}C${CX - 64} ${baseY - 70} ${CX - 30} ${domeTop} ${CX} ${domeTop}C${CX + 30} ${domeTop} ${CX + 64} ${baseY - 70} ${CX + 60} ${baseY}Z`
  const pistils = []
  const styles = []
  const stigmas = []
  const ovules = []
  for (let i = 0; i < 26; i++) {
    const t = i / 25
    const ang = -170 + t * 160
    const r = 1
    const px = CX + Math.cos((ang * Math.PI) / 180) * 60 * r
    const py = baseY - 10 + Math.sin((ang * Math.PI) / 180) * (baseY - domeTop) * r
    const [ox, oy] = polar(px, py, ang, 8)
    pistils.push(ellipse(ox, oy, 7, 5, { transform: `rotate(${n(ang)} ${n(ox)} ${n(oy)})` }))
    ovules.push(circle(ox, oy, 1.8))
    const [sx, sy] = polar(ox, oy, ang - 8, 22)
    styles.push(`M${n(ox)} ${n(oy)}L${n(sx)} ${n(sy)}`)
    stigmas.push(circle(sx, sy, 2.2))
  }
  const petalForm = F.forma === 'grueso'
    ? petals(sp, F, rand, { rimY: baseY - 6, rimX: 58, reach: 160, height: 230, width: 48, behind: false })
    : petals(sp, F, rand, { rimY: baseY - 6, rimX: 58, reach: 220, height: 150, width: 110 })
  return [
    pedicel(sp, [CX - 6, 590], [CX, baseY + 14], 14, 12),
    sepals(sp, F, { rimY: baseY + 4, rimX: 58, reach: 170, drop: 30, width: 36 }),
    petalForm,
    P('receptaculo', sp, path(dome, { fill: 'url(#corte)', stroke: '#8a9a4a', 'stroke-width': 1 }),
      path(`M${CX} ${baseY}L${CX} ${domeTop + 12}M${CX - 30} ${baseY}Q${CX - 30} ${baseY - 60} ${CX - 12} ${domeTop + 30}M${CX + 30} ${baseY}Q${CX + 30} ${baseY - 60} ${CX + 12} ${domeTop + 30}`, { fill: 'none', stroke: '#a9b56a', 'stroke-width': 1.2 })),
    stamens(sp, F, rand, { baseY: baseY - 4, baseX: 64, count: F.estambres ?? 16, height: 110, spread: 110, anther: 7 }),
    P('ovario', sp, g({ fill: F.ovario ?? '#b9cf6a', stroke: darken(F.ovario ?? '#b9cf6a', 0.3), 'stroke-width': 0.6 }, pistils.join(''))),
    P('ovulos', sp, g({ fill: '#fffdf0' }, ovules.join(''))),
    P('estilo', sp, path(styles.join(''), { fill: 'none', stroke: lighten(F.ovario ?? '#b9cf6a', 0.3), 'stroke-width': 1.6 })),
    P('estigma', sp, g({ fill: F.estigma ?? '#d8c95a' }, stigmas.join(''))),
  ].join('')
}

function urceolada(sp, F, rand) {
  // Hanging flower (blueberry): stalk at the top, mouth at the bottom
  const ovTop = 150
  const ovBot = 240
  return [
    pedicel(sp, [CX + 10, 10], [CX, ovTop + 6], 8, 9),
    P('ovario', sp, path(`M${CX - 46} ${ovTop + 10}C${CX - 50} ${ovTop + 70} ${CX - 30} ${ovBot} ${CX} ${ovBot}C${CX + 30} ${ovBot} ${CX + 50} ${ovTop + 70} ${CX + 46} ${ovTop + 10}C${CX + 20} ${ovTop - 2} ${CX - 20} ${ovTop - 2} ${CX - 46} ${ovTop + 10}Z`, { fill: 'url(#ovario)', stroke: '#5d7a34', 'stroke-width': 1 }),
      [-24, -8, 8, 24].map((dx) => ellipse(CX + dx, (ovTop + ovBot) / 2, 6, 26, { fill: '#f3f2d8', stroke: '#9aaa5a', 'stroke-width': 0.5 })).join('')),
    P('ovulos', sp, g({ fill: '#fffdf0', stroke: '#c9c39a', 'stroke-width': 0.4 }, [-24, -8, 8, 24].flatMap((dx) => [-12, 0, 12].map((dy) => circle(CX + dx, (ovTop + ovBot) / 2 + dy, 2.8))).join(''))),
    P('sepalos', sp, path(`M${CX - 44} ${ovBot - 6}l-14 18l20 -6ZM${CX + 44} ${ovBot - 6}l14 18l-20 -6Z`, { fill: 'url(#sepalo)', stroke: '#5d7a34', 'stroke-width': 0.6 })),
    P('nectario', sp, path(`M${CX - 30} ${ovBot + 4}Q${CX} ${ovBot + 14} ${CX + 30} ${ovBot + 4}`, { fill: 'none', stroke: F.nectario ?? '#e8b33a', 'stroke-width': 6, 'stroke-linecap': 'round' })),
    P('petalos', sp, path(`M${CX - 40} ${ovBot}C${CX - 110} ${ovBot + 40} ${CX - 120} ${ovBot + 190} ${CX - 40} ${ovBot + 250}C${CX - 30} ${ovBot + 258} ${CX - 34} ${ovBot + 270} ${CX - 46} ${ovBot + 282}L${CX - 30} ${ovBot + 286}C${CX - 22} ${ovBot + 274} ${CX - 18} ${ovBot + 262} ${CX - 24} ${ovBot + 248}C${CX - 98} ${ovBot + 190} ${CX - 92} ${ovBot + 50} ${CX - 28} ${ovBot + 12}Z` +
      `M${CX + 40} ${ovBot}C${CX + 110} ${ovBot + 40} ${CX + 120} ${ovBot + 190} ${CX + 40} ${ovBot + 250}C${CX + 30} ${ovBot + 258} ${CX + 34} ${ovBot + 270} ${CX + 46} ${ovBot + 282}L${CX + 30} ${ovBot + 286}C${CX + 22} ${ovBot + 274} ${CX + 18} ${ovBot + 262} ${CX + 24} ${ovBot + 248}C${CX + 98} ${ovBot + 190} ${CX + 92} ${ovBot + 50} ${CX + 28} ${ovBot + 12}Z`, { fill: 'url(#petalo)', stroke: darken(F.petalo, 0.2), 'stroke-width': 0.8 }),
      path(`M${CX - 30} ${ovBot + 14}C${CX - 90} ${ovBot + 60} ${CX - 92} ${ovBot + 190} ${CX - 26} ${ovBot + 246}L${CX + 26} ${ovBot + 246}C${CX + 92} ${ovBot + 190} ${CX + 90} ${ovBot + 60} ${CX + 30} ${ovBot + 14}Z`, { fill: darken(F.petalo, 0.06), 'fill-opacity': 0.55 })),
    P('filamentos', sp, path([-22, -12, 12, 22].map((dx) => `M${CX + dx} ${ovBot + 14}Q${CX + dx * 1.4} ${ovBot + 60} ${CX + dx * 0.9} ${ovBot + 110}`).join(''), { fill: 'none', stroke: '#f3ead0', 'stroke-width': 3 })),
    P('anteras', sp, [-22, -12, 12, 22].map((dx) => g({},
      ellipse(CX + dx * 0.9, ovBot + 128, 5, 18, { fill: 'url(#antera)', stroke: '#9a6a2a', 'stroke-width': 0.6 }),
      path(`M${n(CX + dx * 0.9)} ${ovBot + 146}l0 34`, { stroke: '#9a6a2a', 'stroke-width': 1.4 }))).join('')),
    P('estilo', sp, path(limb([CX, ovBot], [CX, ovBot + 130], [CX, ovBot + 262], 7, 5), { fill: lighten(F.ovario ?? '#8fb34a', 0.3), stroke: '#8a9a4a', 'stroke-width': 0.5 })),
    P('estigma', sp, ellipse(CX, ovBot + 268, 8, 6, { fill: F.estigma ?? '#c9d36a', stroke: '#8a944a', 'stroke-width': 0.6 })),
  ].join('')
}

function amento(sp, F, rand) {
  // Left: male catkin with a magnified floret. Right: female flower.
  const twig = path(limb([40, 70], [150, 50], [270, 80], 10, 6), { fill: '#7a5a3e' }) + path(limb([330, 470], [420, 420], [520, 300], 12, 7), { fill: '#7a5a3e' })
  const catkin = []
  for (let y = 0; y < 300; y += 12) {
    const w = 22 - Math.abs(y - 150) * 0.03
    catkin.push(ellipse(140 + Math.sin(y / 40) * 6, 110 + y, w, 8, { fill: y % 24 ? '#b5a650' : '#9a8a3a', stroke: '#6a5a2a', 'stroke-width': 0.5 }))
  }
  const zoom = [
    circle(140, 500, 70, { fill: '#fbf7e8', stroke: '#8a7a5a', 'stroke-width': 1.4 }),
    path('M140 410L140 430', { stroke: '#8a7a5a', 'stroke-width': 1, 'stroke-dasharray': '3 3' }),
  ].join('')
  const anthers = []
  for (let i = 0; i < 6; i++) {
    const x = 104 + i * 14
    anthers.push(path(`M${x} 530L${x + 2} 495`, { stroke: '#e6dcb0', 'stroke-width': 2 }))
    anthers.push(ellipse(x + 2, 486, 5, 9, { fill: 'url(#antera)', stroke: '#9a7a2a', 'stroke-width': 0.6 }))
  }
  const female = F.estigmaRojo
    ? [
        P('yemas', sp, path('M520 300C506 290 500 262 512 246C522 236 538 246 540 262C542 280 534 296 520 300Z', { fill: '#7a5232', stroke: '#4a321e', 'stroke-width': 0.8 }),
          path('M510 270q10 -8 26 -4M508 284q14 -6 30 0', { fill: 'none', stroke: '#4a321e', 'stroke-width': 0.8 })),
        P('ovario', sp, ellipse(523, 252, 9, 10, { fill: 'url(#ovario)' })),
        P('estigma', sp, path('M520 246c-6 -18 -24 -26 -30 -44M524 244c0 -20 -6 -38 -2 -56M528 246c8 -16 22 -24 30 -40M522 245c-14 -10 -30 -8 -42 -20M527 245c14 -8 30 -6 42 -16', { fill: 'none', stroke: '#c8203a', 'stroke-width': 3, 'stroke-linecap': 'round' })),
      ].join('')
    : [
        P('ovario', sp, ellipse(520, 270, 26, 34, { fill: 'url(#ovario)', stroke: '#5d7a34', 'stroke-width': 1 }),
          ellipse(520, 270, 12, 18, { fill: '#f3f2d8', stroke: '#9aaa5a', 'stroke-width': 0.6 })),
        P('ovulos', sp, ellipse(520, 270, 5, 8, { fill: '#fffdf0', stroke: '#c9c39a', 'stroke-width': 0.6 })),
        P('estigma', sp, path('M512 240C490 220 470 230 452 206C470 210 486 204 500 214M528 240C550 220 570 230 588 206C570 210 554 204 540 214', { fill: '#d6c04a', stroke: '#9a8a2a', 'stroke-width': 1 }),
          path('M506 234l-30 -18M534 234l30 -18', { stroke: '#9a8a2a', 'stroke-width': 0.6 })),
      ].join('')
  return [
    g({ 'pointer-events': 'none' }, twig),
    P('amentos', sp, path('M140 80L140 112', { stroke: '#6a5a2a', 'stroke-width': 3 }), catkin.join('')),
    g({ 'pointer-events': 'none' }, zoom),
    P('anteras', sp, anthers.join('')),
    female,
  ].join('')
}

export function dibujarFlor(sp, dibujarSicono) {
  const F = { petalo: "#f4f0e0", ...sp.flor }
  const rand = rng(`${sp.slug}:flor`)
  const builders = { perigina, epigina, hipogina, multipistilo, urceolada, amento }
  let body
  let defs = baseDefs(F)
  if (F.plantilla === 'sicono') {
    const r = dibujarSicono(sp, { joven: true })
    body = r.body
    defs += r.defs
  } else {
    const b = builders[F.plantilla]
    if (!b) throw new Error(`Plantilla de flor desconocida: ${F.plantilla}`)
    body = b(sp, F, rand)
  }
  return document({ width: W, height: H, title: `${sp.nombre} (${sp.cientifico}): flor en corte`, defs, body })
}
