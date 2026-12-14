// Whole-plant view: tree, shrub, canes, vine, rosette, papaya and potato architectures.
// Above ground on a transparent background, below ground a soil cross-section with the roots.
// Seasons: parts or sub-groups carry data-temporada="invierno floracion verano otono".

import {
  rng, n, g, part, seasons, path, circle, ellipse, use, linear, radial, document,
  limb, limbPoint, polar, curve, mix, darken, lighten, transform,
} from './svg.js'
import { leafDef, flowerDef, fruitDef } from './iconos.js'
import { PARTES } from './partes.js'

const W = 600
const H = 720
const ALL = 'invierno floracion verano otono'

const name = (id, sp) => sp.nombresPartes?.[id] ?? PARTES[id].porGrupo?.[sp.grupo]?.nombre ?? PARTES[id].nombre
const po = (id) => PARTES[id].po

/** Collects drawing per part, then emits in z-order. */
class Canvas {
  constructor(sp) {
    this.sp = sp
    this.defs = []
    this.layers = {}
  }
  add(id, svg, temporada = null) {
    if (!svg) return
    const layer = (this.layers[id] ??= [])
    layer.push(temporada ? seasons(temporada, svg) : svg)
  }
  emit(order, { crown = null, ground } = {}) {
    const out = []
    for (const id of order) {
      if (id.startsWith('_')) { out.push(this.layers[id]?.join('') ?? ''); continue }
      const content = this.layers[id]
      if (!content?.length) continue
      const above = !['raices', 'tuberculos', 'estolones-bajo'].includes(id)
      const t = crown && above ? { transform: crown } : {}
      out.push(g(t, part(id.replace('-bajo', ''), po(id.replace('-bajo', '')), name(id.replace('-bajo', ''), this.sp), content)))
    }
    return out.join('')
  }
}

// --- Shared scenery ------------------------------------------------------------------------

function soil(c, gy, rand) {
  c.defs.push(linear('suelo', [[0, '#7a5a3e'], [0.08, '#6a4c33'], [1, '#3f2c1e']]))
  c.defs.push(linear('cielo-suelo', [[0, '#8fa35a', 0], [1, '#8fa35a', 0.5]]))
  const stones = []
  for (let i = 0; i < 46; i++) {
    const x = rand.range(8, W - 8)
    const y = rand.range(gy + 14, H - 6)
    stones.push(ellipse(x, y, rand.range(1.2, 4.2), rand.range(0.8, 2.6), { fill: rand.pick(['#8a6b4f', '#5a4030', '#9a7d60', '#4a3426']), 'fill-opacity': 0.7 }))
  }
  const grass = []
  for (let x = 6; x < W; x += rand.range(5, 11)) {
    const h = rand.range(4, 11)
    grass.push(`M${n(x)} ${gy + 1}q${n(rand.range(-2, 2))} ${n(-h / 2)} ${n(rand.range(-3, 3))} ${n(-h)}`)
  }
  c.add('_suelo', g({ 'pointer-events': 'none' },
    path(`M0 ${gy}H${W}V${H}H0Z`, { fill: 'url(#suelo)' }),
    path(`M0 ${gy}H${W}V${gy + 5}H0Z`, { fill: '#2f2418', 'fill-opacity': 0.25 }),
    stones.join(''),
    path(grass.join(''), { fill: 'none', stroke: '#6f8a3a', 'stroke-width': 1.1, 'stroke-linecap': 'round' }),
  ))
}

function shadow(c, gy, cx, rx) {
  c.add('_sombra', ellipse(cx, gy + 2, rx, Math.max(6, rx * 0.06), { fill: '#000', 'fill-opacity': 0.14, 'pointer-events': 'none' }))
}

/** Recursive roots below ground. */
function roots(c, x, gy, rand, { count = 5, len = 110, width = 18, depth = 3, color = '#86603f', spread = [20, 160] } = {}) {
  const shapes = []
  const fine = []
  const grow = (px, py, ang, l, w, d) => {
    const maxLen = Math.max(10, (H - 10 - py) / Math.max(0.2, Math.sin((ang * Math.PI) / 180)))
    l = Math.min(l, maxLen)
    const [ex, ey] = polar(px, py, ang, l)
    const [cx, cy] = polar(px, py, ang + rand.jitter(0, 14), l * 0.5)
    shapes.push(limb([px, py], [cx, cy], [ex, ey], w, w * 0.55))
    if (d >= depth) {
      for (let i = 0; i < 3; i++) {
        const a = ang + rand.jitter(0, 50)
        const [fx, fy] = polar(ex, ey, a, rand.range(8, 18))
        fine.push(`M${n(ex)} ${n(ey)}Q${n((ex + fx) / 2 + rand.jitter(0, 3))} ${n((ey + fy) / 2)} ${n(fx)} ${n(Math.min(fy, H - 3))}`)
      }
      return
    }
    const k = rand.int(2, 3)
    for (let i = 0; i < k; i++) {
      const a = Math.max(8, Math.min(172, ang + (i - (k - 1) / 2) * 38 + rand.jitter(0, 10)))
      grow(ex, ey, a, l * rand.range(0.5, 0.68), w * 0.55, d + 1)
    }
  }
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const a = spread[0] + (spread[1] - spread[0]) * t + rand.jitter(0, 8)
    grow(x + rand.jitter(0, width * 0.2), gy + 3, a, len * rand.range(0.8, 1.15), width * rand.range(0.7, 1), 1)
  }
  c.add('raices', g({},
    path(shapes.join(''), { fill: color }),
    path(shapes.join(''), { fill: 'none', stroke: darken(color, 0.35), 'stroke-width': 0.6, 'stroke-opacity': 0.6 }),
    path(fine.join(''), { fill: 'none', stroke: lighten(color, 0.15), 'stroke-width': 0.7, 'stroke-opacity': 0.85 }),
  ))
}

/** Leaf placement colour: lighter towards the upper-left (light source), darker inside. */
function leafColour(palette, light, rand) {
  const i = Math.max(0, Math.min(palette.length - 1, Math.round(light * (palette.length - 1) + rand.jitter(0, 1.1))))
  return palette[i]
}

/** Places a cluster of leaves around a point. Returns svg string. */
function leafCluster(rand, { x, y, ang = -90, count, radius, scale, palette, bounds, symbol = 'hoja', outward = true }) {
  const out = []
  const items = []
  for (let i = 0; i < count; i++) {
    const r = radius * Math.sqrt(rand())
    const a = rand() * Math.PI * 2
    const lx = x + Math.cos(a) * r
    const ly = y + Math.sin(a) * r * 0.85
    const dir = outward ? (Math.atan2(ly - y, lx - x) * 180) / Math.PI + rand.jitter(0, 55) : ang + rand.jitter(0, 70)
    const light = bounds ? Math.max(0, Math.min(1, 0.55 - (lx - bounds.cx) / bounds.w * 0.6 - (ly - bounds.cy) / bounds.h * 0.9)) : 0.5
    items.push({ lx, ly, dir, light, s: scale * rand.range(0.75, 1.15) })
  }
  items.sort((a, b) => a.light - b.light)
  for (const it of items) {
    out.push(use(symbol, { transform: transform(it.lx, it.ly, it.dir, it.s), fill: leafColour(palette, it.light, rand) }))
  }
  return out.join('')
}

/** Crown bounds helper. */
const boundsOf = (pts) => {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  return { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) }
}

function iconDefs(c, sp) {
  c.defs.push(leafDef('hoja', sp.hoja.forma))
  c.defs.push(flowerDef('flor', sp.flor.icono))
  c.defs.push(fruitDef('fruto', sp.fruto.icono))
  if (sp.planta.amentos) {
    c.defs.push(g({ id: 'amento' },
      path('M0 0C-1.6 4 -2.2 12 -1.4 22C-0.8 26 0.8 26 1.4 22C2.2 12 1.6 4 0 0Z', { fill: sp.planta.amentos.color ?? '#a99a4a' }),
      path('M-1.6 5h3.2M-2 9h4M-2.1 13h4.2M-1.9 17h3.8M-1.5 21h3', { stroke: darken(sp.planta.amentos.color ?? '#a99a4a', 0.3), 'stroke-width': 0.4 }),
    ))
  }
}

function seasonsFor(sp) {
  const t = sp.temporadas ?? {}
  return {
    flores: t.flores ?? 'floracion',
    frutos: t.frutos ?? 'verano',
    hojas: sp.planta.perenne ? ALL : (t.hojas ?? 'verano'),
    hojasJovenes: sp.planta.perenne ? null : (sp.planta.floraConHojas ? null : 'floracion'),
    hojasOtono: sp.planta.perenne ? null : 'otono',
    yemas: t.yemas ?? 'invierno floracion',
    amentos: t.amentos ?? 'floracion',
  }
}

// --- Tree ----------------------------------------------------------------------------------

const FORMS = {
  vaso: { trunkH: 105, scaffolds: [-140, -114, -68, -42], len: 150, prof: 3, hijos: () => 2, spread: 32, lenK: 0.7, afinar: 0.6, curva: 10 },
  globo: { trunkH: 58, scaffolds: [-162, -130, -100, -72, -42, -16], len: 112, prof: 3, hijos: () => 2, spread: 36, lenK: 0.72, afinar: 0.62, curva: 12 },
  extendida: { trunkH: 140, scaffolds: [-152, -120, -88, -58, -28], len: 165, prof: 3, hijos: () => 2, spread: 30, lenK: 0.68, afinar: 0.6, curva: 14 },
  irregular: { trunkH: 92, scaffolds: [-142, -98, -52], len: 140, prof: 3, hijos: (d) => (d === 1 ? 3 : 2), spread: 38, lenK: 0.68, afinar: 0.62, curva: 24 },
  eje: { trunkH: 82, tiers: 4, len: 165, prof: 2, hijos: () => 2, spread: 30, lenK: 0.6, afinar: 0.6, curva: 10 },
}

function tree(c, sp, rand) {
  const gy = 560
  const P = sp.planta
  const F = { ...FORMS[P.forma ?? 'vaso'], ...(P.ajustes ?? {}) }
  const alto = P.alto ?? 1
  const tw = P.tronco?.grosor ?? 30
  const barkColor = P.tronco?.color ?? '#6b4a33'
  const shootColor = P.brote ?? '#7a4a2a'
  const S = seasonsFor(sp)
  const x0 = 300

  soil(c, gy, rand)
  roots(c, x0, gy, rand, { width: tw * 0.75, len: 115 * (P.raiz ?? 1) })

  // Trunk
  const trunkH = F.trunkH * alto
  const lean = rand.jitter(0, P.forma === 'irregular' ? 14 : 5)
  const top = [x0 + lean, gy - trunkH]
  const ctrl = [x0 + rand.jitter(0, P.forma === 'irregular' ? 26 : 8), gy - trunkH * 0.5]
  c.defs.push(linear('corteza', [[0, darken(barkColor, 0.35)], [0.35, lighten(barkColor, 0.12)], [0.6, barkColor], [1, darken(barkColor, 0.45)]], { x1: 0, y1: 0, x2: 1, y2: 0 }))
  const segments = [] // {p0,p1,p2,w,depth}
  const tips = []
  const ramas = []

  const grow = (x, y, ang, len, w, depth) => {
    const [ex, ey] = polar(x, y, ang, len)
    const [cx, cy] = polar(x, y, ang + rand.jitter(0, F.curva), len * 0.5)
    const w1 = w * F.afinar
    ramas.push(limb([x, y], [cx, cy], [ex, ey], w, w1))
    segments.push({ p0: [x, y], p1: [cx, cy], p2: [ex, ey], w, depth, ang })
    if (depth >= F.prof) { tips.push({ x: ex, y: ey, ang }); return }
    const k = F.hijos(depth)
    for (let i = 0; i < k; i++) {
      let a = ang + (i - (k - 1) / 2) * F.spread + rand.jitter(0, 9)
      if (P.forma !== 'globo') a = Math.max(-172, Math.min(-8, a))
      grow(ex, ey, a, len * F.lenK * rand.range(0.85, 1.1), w1, depth + 1)
    }
  }

  const trunkPath = limb([x0, gy + 6], ctrl, top, tw, tw * 0.78)
  if (P.forma === 'eje') {
    // Central leader with tiers of laterals, shorter towards the top
    const leaderTop = [top[0] + rand.jitter(0, 6), gy - trunkH - 330 * alto]
    const leaderMid = [top[0] + rand.jitter(0, 10), (top[1] + leaderTop[1]) / 2]
    ramas.push(limb(top, leaderMid, leaderTop, tw * 0.78, tw * 0.16))
    segments.push({ p0: top, p1: leaderMid, p2: leaderTop, w: tw * 0.5, depth: 1, ang: -90 })
    tips.push({ x: leaderTop[0], y: leaderTop[1], ang: -90 })
    for (let tIdx = 0; tIdx < F.tiers; tIdx++) {
      const t = 0.04 + tIdx * (0.85 / F.tiers)
      const [px, py] = limbPoint(top, leaderMid, leaderTop, t)
      const len = F.len * alto * (1 - tIdx * 0.2)
      for (const side of [-1, 1]) {
        const a = -90 + side * rand.range(58, 72)
        grow(px, py, a, len * rand.range(0.85, 1.05), tw * 0.5 * (1 - tIdx * 0.15), 1)
      }
    }
  } else {
    for (const a of F.scaffolds) grow(top[0], top[1], a + rand.jitter(0, 6), F.len * alto * rand.range(0.88, 1.08), tw * 0.62, 1)
  }

  // Fit crown in the canvas: scale everything above ground about the trunk base
  const crownPts = tips.map((t) => [t.x, t.y]).concat(segments.map((s) => s.p2))
  const b0 = boundsOf(crownPts)
  const margin = 42
  const s = Math.min(1, (gy - margin - 8) / (gy - b0.minY + 30), (W / 2 - margin) / Math.max(x0 - b0.minX + 30, b0.maxX - x0 + 30))
  const crownTransform = s < 0.999 ? `translate(${x0} ${gy}) scale(${Math.round(s * 1000) / 1000}) translate(${-x0} ${-gy})` : null

  c.add('tronco', g({},
    path(trunkPath, { fill: 'url(#corteza)' }),
    barkTexture(trunkPath, x0, gy, top, tw, barkColor, rand, P.tronco?.corteza ?? 'agrietada'),
  ))
  if (P.injerto !== false) {
    const iy = gy - 24
    c.add('injerto', g({},
      ellipse(x0 + lean * 0.05, iy, tw * 0.58, 6.5, { fill: darken(barkColor, 0.12) }),
      path(`M${n(x0 - tw * 0.55)} ${iy}Q${x0} ${iy + 4} ${n(x0 + tw * 0.55)} ${iy}`, { fill: 'none', stroke: darken(barkColor, 0.45), 'stroke-width': 1.1 }),
      path(`M${n(x0 - tw * 0.5)} ${iy - 3}Q${x0} ${iy - 6} ${n(x0 + tw * 0.5)} ${iy - 3}`, { fill: 'none', stroke: lighten(barkColor, 0.25), 'stroke-width': 0.9 }),
    ))
  }
  c.add('ramas', g({}, path(ramas.join(''), { fill: 'url(#corteza)' }), path(ramas.join(''), { fill: 'none', stroke: darken(barkColor, 0.4), 'stroke-width': 0.5, 'stroke-opacity': 0.5 })))

  // Current-season shoots from each tip
  const shootEnds = []
  const shootPaths = []
  const buds = []
  for (const tip of tips) {
    const k = rand.int(1, 2)
    for (let i = 0; i < k; i++) {
      const a = tip.ang + (k === 1 ? rand.jitter(0, 12) : (i - 0.5) * 40 + rand.jitter(0, 8))
      const len = rand.range(24, 40) * (P.brotes ?? 1)
      const [ex, ey] = polar(tip.x, tip.y, a, len)
      const [cx, cy] = polar(tip.x, tip.y, a + rand.jitter(0, 12), len * 0.5)
      shootPaths.push(limb([tip.x, tip.y], [cx, cy], [ex, ey], 3, 1.1, 6))
      shootEnds.push({ x: ex, y: ey, ang: a })
      for (const t of [0.4, 0.75]) {
        const [bx, by] = limbPoint([tip.x, tip.y], [cx, cy], [ex, ey], t)
        const side = t < 0.5 ? 1 : -1
        buds.push(ellipse(bx, by, 1.4, 2.6, { transform: `rotate(${n(a + 90 + side * 50)} ${n(bx)} ${n(by)})` }))
      }
      buds.push(ellipse(ex, ey, 1.5, 2.8, { transform: `rotate(${n(a + 90)} ${n(ex)} ${n(ey)})` }))
    }
  }
  c.add('brotes', path(shootPaths.join(''), { fill: shootColor }))

  // Spurs along older wood
  const spurEnds = []
  if (P.dardos) {
    const spurs = []
    const spurBuds = []
    for (const sgm of segments.filter((x) => x.depth >= 2)) {
      for (const t of [0.35, 0.65, 0.9]) {
        if (rand() < 0.25) continue
        const [px, py] = limbPoint(sgm.p0, sgm.p1, sgm.p2, t)
        const a = Math.max(-170, Math.min(-10, sgm.ang + rand.pick([-1, 1]) * rand.range(50, 80)))
        const len = rand.range(7, 12)
        const [ex, ey] = polar(px, py, a, len)
        spurs.push(limb([px, py], [(px + ex) / 2, (py + ey) / 2], [ex, ey], 3.6, 2.8, 3))
        spurBuds.push(ellipse(ex, ey, 2.4, 3.4, { transform: `rotate(${n(a + 90)} ${n(ex)} ${n(ey)})` }))
        spurEnds.push({ x: ex, y: ey, ang: a })
      }
    }
    c.add('dardos', g({}, path(spurs.join(''), { fill: mix(barkColor, '#8a7a5a', 0.4) }), g({ fill: '#7a5232' }, spurBuds.join(''))))
  }

  // Water sprouts
  const sproutEnds = []
  if (P.chupones) {
    const sprouts = []
    const main = segments.filter((x) => x.depth === 1).sort(() => rand() - 0.5).slice(0, 2)
    for (const sgm of main) {
      const [px, py] = limbPoint(sgm.p0, sgm.p1, sgm.p2, 0.55)
      const len = rand.range(95, 130)
      const [ex, ey] = polar(px, py, -90 + rand.jitter(0, 5), len)
      sprouts.push(limb([px, py], [px + rand.jitter(0, 3), (py + ey) / 2], [ex, ey], 5, 1.8, 8))
      sproutEnds.push({ x: ex, y: ey, px, py })
    }
    c.add('chupones', path(sprouts.join(''), { fill: mix(shootColor, '#5f8a3a', 0.35) }))
  }

  c.add('yemas', g({ fill: P.yema ?? '#6b4a2e' }, buds.join('')), S.yemas)

  // Foliage: leaves along all young wood, not only at the tips
  const minDepth = Math.max(1, F.prof - 1)
  const leafAnchors = [...shootEnds]
  for (const sgm of segments.filter((x) => x.depth >= minDepth)) {
    for (const t of [0.45, 0.8]) {
      const [px, py] = limbPoint(sgm.p0, sgm.p1, sgm.p2, t)
      leafAnchors.push({ x: px + rand.jitter(0, 6), y: py + rand.jitter(0, 6), ang: sgm.ang })
    }
  }
  const leafPts = leafAnchors.map((e) => [e.x, e.y])
  const b = boundsOf(leafPts.length ? leafPts : [[300, 300]])
  const L = sp.hoja.largo ?? 20
  const scale = (L / 10) * 1.2
  const radius = L * 1.35 * (P.copaRadio ?? 1)
  const per = Math.round(9 * (P.densidad ?? 1))
  const palette = sp.hoja.colores
  const mass = []
  for (const e of leafAnchors) mass.push(circle(e.x, e.y, radius * rand.range(0.7, 0.95), {}))
  const massSvg = g({ fill: darken(palette[0], 0.2), 'fill-opacity': P.masa ?? 0.8 }, mass.join(''))

  const fullLeaves = leafAnchors.map((e) => leafCluster(rand, { ...e, count: per, radius: radius * 1.05, scale, palette, bounds: b })).join('') +
    sproutEnds.map((e) => leafCluster(rand, { x: e.x, y: e.y + 18, count: 6, radius: radius * 0.8, scale, palette, bounds: b })).join('')
  c.add('hojas', massSvg + fullLeaves, S.hojas)
  if (S.hojasJovenes) {
    const young = [lighten(palette[palette.length - 1], 0.25), lighten(palette[palette.length - 1], 0.4)]
    c.add('hojas', shootEnds.map((e) => leafCluster(rand, { ...e, count: 3, radius: radius * 0.4, scale: scale * 0.5, palette: young })).join(''), S.hojasJovenes)
  }
  if (S.hojasOtono) {
    const autumn = sp.hoja.otono ?? ['#a8452a', '#c9572a', '#d9a033', '#e6c04a']
    c.add('hojas', leafAnchors.filter(() => rand() < 0.55).map((e) => leafCluster(rand, { ...e, count: Math.round(per * 0.6), radius, scale, palette: autumn, bounds: b })).join(''), S.hojasOtono)
  }

  // Flowers, fruits, catkins
  const anchors = spurEnds.length ? spurEnds.concat(shootEnds) : shootEnds
  const flowerScale = (sp.flor.tamano ?? 8) / 10
  const flowers = []
  const nFlowers = Math.round((sp.flor.cantidad ?? 70))
  for (let i = 0; i < nFlowers; i++) {
    const a = anchors[Math.floor(rand() * anchors.length)]
    flowers.push(use('flor', { transform: transform(a.x + rand.jitter(0, 7), a.y + rand.jitter(0, 7), rand.range(0, 360), flowerScale * rand.range(0.8, 1.1)) }))
  }
  c.add('flores', flowers.join(''), S.flores)

  const fruits = []
  const nFruits = sp.fruto.cantidad ?? 18
  const fruitAnchors = [...anchors].sort(() => rand() - 0.5)
  for (let i = 0; i < Math.min(nFruits, fruitAnchors.length); i++) {
    const a = fruitAnchors[i]
    fruits.push(use('fruto', { transform: transform(a.x, a.y + 2, rand.jitter(0, 8), rand.range(0.9, 1.1)) }))
  }
  c.add('frutos', fruits.join(''), S.frutos)

  if (P.amentos) {
    const cat = []
    for (const a of shootEnds.filter(() => rand() < 0.7)) cat.push(use('amento', { transform: transform(a.x, a.y, rand.jitter(0, 10), rand.range(0.9, 1.2)) }))
    c.add('amentos', cat.join(''), S.amentos)
  }

  shadow(c, gy, x0, (b.w / 2) * s * 0.9)
  return {
    order: ['_suelo', '_sombra', 'raices', 'tronco', 'injerto', 'ramas', 'chupones', 'dardos', 'brotes', 'yemas', 'hojas', 'amentos', 'flores', 'frutos'],
    crown: crownTransform,
  }
}

function barkTexture(trunkPath, x0, gy, top, tw, color, rand, kind) {
  const lines = []
  const count = kind === 'lisa' ? 3 : 6
  for (let i = 0; i < count; i++) {
    const off = ((i + 0.5) / count - 0.5) * tw * 0.75
    const pts = []
    for (let k = 0; k <= 6; k++) {
      const t = k / 6
      const w = 1 - t * 0.22
      pts.push([x0 + (top[0] - x0) * t + off * w + rand.jitter(0, kind === 'lisa' ? 0.6 : 1.8), gy + 4 - (gy + 4 - top[1]) * t])
    }
    lines.push(curve(pts))
  }
  if (kind === 'lisa') {
    // Horizontal lenticels (cherry-like bark)
    for (let i = 0; i < 14; i++) {
      const y = rand.range(top[1] + 10, gy - 30)
      const x = x0 + (top[0] - x0) * ((gy - y) / (gy - top[1])) + rand.jitter(0, tw * 0.3)
      lines.push(`M${n(x - 3)} ${n(y)}h6`)
    }
  }
  return path(lines.join(''), { fill: 'none', stroke: darken(color, 0.5), 'stroke-width': kind === 'lisa' ? 0.8 : 1.1, 'stroke-opacity': 0.45, 'stroke-linecap': 'round' })
}

// --- Shrub (arándano, avellano) -------------------------------------------------------------

function shrub(c, sp, rand) {
  const gy = 560
  const P = sp.planta
  const S = seasonsFor(sp)
  const x0 = 300
  const stemColor = P.tronco?.color ?? '#7a5a3e'
  soil(c, gy, rand)
  roots(c, x0, gy, rand, { count: 7, width: 9, len: 80, depth: 3, spread: [15, 165] })

  const stems = []
  const ends = []
  const nStems = P.tallos ?? 6
  const height = (P.alto ?? 1) * 320
  for (let i = 0; i < nStems; i++) {
    const t = nStems === 1 ? 0.5 : i / (nStems - 1)
    const ang = -90 + (t - 0.5) * 70 + rand.jitter(0, 6)
    const base = [x0 + (t - 0.5) * 40, gy + 4]
    const len = height * rand.range(0.8, 1.05)
    const [ex, ey] = polar(base[0], base[1], ang, len)
    const [cx, cy] = polar(base[0], base[1], ang + rand.jitter(0, 10), len * 0.5)
    stems.push(limb(base, [cx, cy], [ex, ey], 11, 4))
    for (const tt of [0.35, 0.55, 0.75, 1]) {
      const [px, py] = limbPoint(base, [cx, cy], [ex, ey], tt)
      const sides = tt === 1 ? [-1, 1] : [rand.pick([-1, 1])]
      for (const sd of sides) {
        const a = ang + sd * rand.range(25, 45)
        const l = rand.range(45, 80)
        const [sx, sy] = polar(px, py, a, l)
        stems.push(limb([px, py], [(px + sx) / 2, (py + sy) / 2 - 4], [sx, sy], 3.5, 1.4, 6))
        ends.push({ x: sx, y: sy, ang: a })
      }
    }
  }
  c.defs.push(linear('corteza', [[0, darken(stemColor, 0.3)], [0.4, lighten(stemColor, 0.15)], [1, darken(stemColor, 0.4)]], { x1: 0, y1: 0, x2: 1, y2: 0 }))
  c.add('ramas', path(stems.join(''), { fill: stemColor }))

  const shoots = []
  const buds = []
  const shootEnds = []
  for (const e of ends) {
    const len = rand.range(18, 30)
    const [sx, sy] = polar(e.x, e.y, e.ang + rand.jitter(0, 15), len)
    shoots.push(limb([e.x, e.y], [(e.x + sx) / 2, (e.y + sy) / 2], [sx, sy], 2, 0.9, 4))
    buds.push(ellipse(sx, sy, 1.4, 2.4, { transform: `rotate(${n(e.ang + 90)} ${n(sx)} ${n(sy)})` }))
    shootEnds.push({ x: sx, y: sy, ang: e.ang })
  }
  c.add('brotes', path(shoots.join(''), { fill: P.brote ?? '#9a4a3a' }))
  c.add('yemas', g({ fill: '#7a3f2a' }, buds.join('')), S.yemas)

  const b = boundsOf(shootEnds.map((e) => [e.x, e.y]))
  const L = sp.hoja.largo ?? 14
  const palette = sp.hoja.colores
  const radius = L * 1.4
  const leaves = []
  for (const e of [...ends, ...shootEnds]) leaves.push(leafCluster(rand, { ...e, count: Math.round(9 * (P.densidad ?? 1)), radius, scale: L / 8, palette, bounds: b }))
  c.add('hojas', leaves.join(''), S.hojas)
  if (S.hojasOtono) {
    c.add('hojas', ends.filter(() => rand() < 0.6).map((e) => leafCluster(rand, { ...e, count: 5, radius, scale: L / 10, palette: sp.hoja.otono })).join(''), S.hojasOtono)
  }
  iconDefs(c, sp)
  const anchors = [...ends, ...shootEnds]
  const fl = []
  for (let i = 0; i < (sp.flor.cantidad ?? 40); i++) {
    const a = anchors[Math.floor(rand() * anchors.length)]
    fl.push(use('flor', { transform: transform(a.x + rand.jitter(0, 6), a.y + rand.jitter(0, 6), rand.range(-20, 20), (sp.flor.tamano ?? 8) / 10) }))
  }
  c.add('flores', fl.join(''), S.flores)
  const fr = []
  for (const a of [...anchors].sort(() => rand() - 0.5).slice(0, sp.fruto.cantidad ?? 14)) {
    fr.push(use('fruto', { transform: transform(a.x, a.y, rand.jitter(0, 10), rand.range(0.9, 1.1)) }))
  }
  c.add('frutos', fr.join(''), S.frutos)
  if (P.amentos) {
    c.add('amentos', shootEnds.filter(() => rand() < 0.75).map((a) => use('amento', { transform: transform(a.x, a.y, rand.jitter(0, 12), 1) })).join(''), S.amentos)
  }
  shadow(c, gy, x0, b.w / 2)
  return { order: ['_suelo', '_sombra', 'raices', 'ramas', 'brotes', 'yemas', 'hojas', 'amentos', 'flores', 'frutos'] }
}

// --- Canes (frambuesa, mora) ----------------------------------------------------------------

function trellisDecor(c, gy, wires, posts = [70, 530], top = 200) {
  const lines = posts.map((x) => path(`M${x - 4} ${gy + 30}V${top}h8V${gy + 30}Z`, { fill: '#9a8468' }))
  for (const y of wires) lines.push(path(`M${posts[0]} ${y}H${posts[1]}`, { stroke: '#8d8d8d', 'stroke-width': 1.2 }))
  c.add('_estructura', g({ 'pointer-events': 'none' }, lines.join('')))
}

function canes(c, sp, rand) {
  const gy = 560
  const S = seasonsFor(sp)
  const x0 = 300
  soil(c, gy, rand)
  trellisDecor(c, gy, [gy - 150, gy - 270], [70, 530], gy - 300)
  roots(c, x0, gy, rand, { count: 6, width: 8, len: 95, depth: 3, spread: [25, 155], color: '#8a5a3a' })
  iconDefs(c, sp)

  const floricanas = []
  const primocanas = []
  const laterals = []
  const anchors = []
  const leafSpots = []
  const thorns = []
  const nCanes = 7
  for (let i = 0; i < nCanes; i++) {
    const fruiting = i % 2 === 0
    const side = i < nCanes / 2 ? -1 : 1
    const base = [x0 + (i - (nCanes - 1) / 2) * 8, gy + 4]
    const h = rand.range(270, 330)
    const tip = [base[0] + side * rand.range(60, 150) * (fruiting ? 1 : 0.6), gy - h]
    const ctrl = [base[0] + side * rand.range(0, 20), gy - h * 0.8]
    const d = limb(base, ctrl, tip, 10, 3, 14)
    ;(fruiting ? floricanas : primocanas).push(d)
    for (let t = 0.3; t < 1; t += 0.12) {
      const [px, py] = limbPoint(base, ctrl, tip, t)
      leafSpots.push({ x: px, y: py, ang: side < 0 ? 200 : -20 })
      if (sp.planta.espinas) thorns.push(`M${n(px - 4)} ${n(py)}l-3 -1.5l3 -0.5Z M${n(px + 4)} ${n(py + 6)}l3 -1.5l-3 -0.5Z`)
      if (fruiting && rand() < 0.7) {
        const a = side < 0 ? rand.range(180, 220) : rand.range(-40, 0)
        const l = rand.range(28, 45)
        const [lx, ly] = polar(px, py, a, l)
        laterals.push(limb([px, py], [(px + lx) / 2, (py + ly) / 2 - 6], [lx, ly], 3, 1.2, 5))
        anchors.push({ x: lx, y: ly, ang: a })
      }
    }
  }
  c.add('canas', g({},
    path(floricanas.join(''), { fill: sp.planta.tronco?.color ?? '#8a6a4a' }),
    path(primocanas.join(''), { fill: sp.planta.brote ?? '#7a9a4a' }),
    thorns.length ? path(thorns.join(''), { fill: '#6a4a3a' }) : '',
  ))
  c.add('brotes', path(laterals.join(''), { fill: mix(sp.planta.tronco?.color ?? '#8a6a4a', '#7a9a4a', 0.4) }))
  const palette = sp.hoja.colores
  const L = sp.hoja.largo ?? 22
  const b = boundsOf(leafSpots.map((s) => [s.x, s.y]))
  c.add('hojas', leafSpots.map((s) => leafCluster(rand, { ...s, count: 3, radius: L * 0.9, scale: L / 10, palette, bounds: b })).join(''), S.hojas)
  if (S.hojasOtono) c.add('hojas', leafSpots.filter(() => rand() < 0.6).map((s) => leafCluster(rand, { ...s, count: 2, radius: L * 0.9, scale: L / 10, palette: sp.hoja.otono })).join(''), S.hojasOtono)
  c.add('flores', anchors.map((a) => use('flor', { transform: transform(a.x, a.y, rand.range(0, 360), (sp.flor.tamano ?? 8) / 10) })).join(''), S.flores)
  c.add('frutos', anchors.filter(() => rand() < 0.85).map((a) => use('fruto', { transform: transform(a.x, a.y, rand.jitter(0, 12), rand.range(0.9, 1.15)) })).join(''), S.frutos)
  shadow(c, gy, x0, 150)
  return { order: ['_suelo', '_sombra', '_estructura', 'raices', 'canas', 'brotes', 'hojas', 'flores', 'frutos'] }
}

// --- Vine on trellis (vid) or pergola (kiwi) ------------------------------------------------

function vine(c, sp, rand) {
  const gy = 560
  const S = seasonsFor(sp)
  const x0 = 300
  const pergola = sp.planta.forma === 'parron'
  const wireY = pergola ? 210 : 330
  soil(c, gy, rand)
  trellisDecor(c, gy, pergola ? [wireY] : [wireY, wireY - 70, wireY - 140], [60, 540], pergola ? wireY - 6 : wireY - 160)
  roots(c, x0, gy, rand, { count: 5, width: 14, len: 120, depth: 3 })
  iconDefs(c, sp)
  const bark = sp.planta.tronco?.color ?? '#6b4f3a'
  c.defs.push(linear('corteza', [[0, darken(bark, 0.35)], [0.4, lighten(bark, 0.15)], [1, darken(bark, 0.45)]], { x1: 0, y1: 0, x2: 1, y2: 0 }))

  const trunkTop = [x0 + rand.jitter(0, 4), wireY]
  const trunk = limb([x0, gy + 6], [x0 + rand.jitter(0, 12), (gy + wireY) / 2], trunkTop, 22, 15, 14)
  c.add('tronco', g({}, path(trunk, { fill: 'url(#corteza)' }), barkTexture(trunk, x0, gy, trunkTop, 20, bark, rand, 'agrietada')))

  // Cordons along the wire
  const arms = []
  const spurs = []
  const spurEnds = []
  for (const side of [-1, 1]) {
    const end = [x0 + side * 235, wireY + rand.jitter(0, 3)]
    const mid = [x0 + side * 120, wireY + 6]
    arms.push(limb(trunkTop, mid, end, 14, 6, 14))
    for (let t = 0.12; t < 1; t += 0.16) {
      const [px, py] = limbPoint(trunkTop, mid, end, t)
      const ex = px + rand.jitter(0, 3)
      const ey = pergola ? py - 8 : py - 12
      spurs.push(limb([px, py], [px, (py + ey) / 2], [ex, ey], 6, 4.5, 3))
      spurEnds.push({ x: ex, y: ey, side })
    }
  }
  c.add('ramas', path(arms.join(''), { fill: 'url(#corteza)' }))
  c.add('dardos', path(spurs.join(''), { fill: darken(bark, 0.1) }))

  // Canes: upright on a trellis, arching over the pergola
  const canesPaths = []
  const buds = []
  const leafSpots = []
  const clusterSpots = []
  const tendrils = []
  for (const s of spurEnds) {
    const k = 2
    for (let i = 0; i < k; i++) {
      let p0 = [s.x, s.y], p1, p2
      if (pergola) {
        const dir = rand.pick([-1, 1])
        p2 = [s.x + dir * rand.range(40, 70), wireY - rand.range(20, 50)]
        p1 = [s.x + dir * 10, wireY - 60]
      } else {
        p2 = [s.x + rand.jitter(0, 30), wireY - rand.range(150, 200)]
        p1 = [s.x + rand.jitter(0, 18), (s.y + p2[1]) / 2]
      }
      canesPaths.push(limb(p0, p1, p2, 4, 1.8, 10))
      for (let t = 0.15; t <= 1; t += pergola ? 0.3 : 0.17) {
        const [px, py] = limbPoint(p0, p1, p2, t)
        buds.push(ellipse(px + 2.5, py, 1.6, 2.4))
        leafSpots.push({ x: px + rand.jitter(0, 6), y: py, ang: -90 })
        if (!pergola && t > 0.6 && rand() < 0.5) tendrils.push(`M${n(px)} ${n(py)}q8 -6 6 -14q-2 -6 4 -8q5 0 3 6`)
      }
      if (pergola) {
        // Kiwi fruits hang under the canopy along the canes
        for (const t of [0.35, 0.55, 0.75]) {
          const [px, py] = limbPoint(p0, p1, p2, t)
          clusterSpots.push({ x: px, y: wireY + 4 + rand.range(0, 6) })
        }
      } else {
        const [px, py] = limbPoint(p0, p1, p2, 0.18)
        clusterSpots.push({ x: px + rand.jitter(0, 6), y: py + 4 })
      }
    }
  }
  c.add('brotes', path(canesPaths.join(''), { fill: sp.planta.brote ?? '#8a6a3a' }))
  c.add('yemas', g({ fill: '#6a4a2e' }, buds.join('')), S.yemas)
  const L = sp.hoja.largo ?? 28
  const palette = sp.hoja.colores
  const b = boundsOf(leafSpots.map((s) => [s.x, s.y]))
  c.add('hojas', leafSpots.map((s) => leafCluster(rand, { ...s, count: pergola ? 4 : 2, radius: L * 0.7, scale: L / 10, palette, bounds: b, outward: false })).join(''), S.hojas)
  if (S.hojasOtono) c.add('hojas', leafSpots.filter(() => rand() < 0.55).map((s) => leafCluster(rand, { ...s, count: pergola ? 3 : 2, radius: L * 0.7, scale: L / 10, palette: sp.hoja.otono, outward: false })).join(''), S.hojasOtono)
  if (tendrils.length) c.add('zarcillos', path(tendrils.join(''), { fill: 'none', stroke: '#7a9a3a', 'stroke-width': 1.1, 'stroke-linecap': 'round' }), 'floracion verano')
  c.add('flores', clusterSpots.map((a) => use('flor', { transform: transform(a.x, a.y + 4, 0, (sp.flor.tamano ?? 8) / 10) })).join(''), S.flores)
  c.add(pergola ? 'frutos' : 'racimos', clusterSpots.map((a) => use('fruto', { transform: transform(a.x, a.y, rand.jitter(0, 6), rand.range(0.95, 1.1)) })).join(''), S.frutos)
  shadow(c, gy, x0, 220)
  return { order: ['_suelo', '_sombra', '_estructura', 'raices', 'tronco', 'ramas', 'dardos', 'brotes', 'yemas', 'hojas', 'zarcillos', 'flores', 'frutos', 'racimos'] }
}

// --- Rosette (frutilla) --------------------------------------------------------------------

function rosette(c, sp, rand) {
  const gy = 520
  const S = seasonsFor(sp)
  const x0 = 300
  soil(c, gy, rand)
  iconDefs(c, sp)
  c.defs.push(leafDef('hoja3', 'trifoliada'))

  const fine = []
  const rootsAt = (x, y, count, len) => {
    for (let i = 0; i < count; i++) {
      const a = 30 + (i / (count - 1)) * 120 + rand.jitter(0, 8)
      const l = len * rand.range(0.7, 1.1)
      const [ex, ey] = polar(x, y, a, l)
      fine.push(`M${n(x)} ${n(y)}Q${n((x + ex) / 2 + rand.jitter(0, 10))} ${n((y + ey) / 2)} ${n(ex)} ${n(ey)}`)
    }
  }
  rootsAt(x0, gy + 2, 18, 150)
  const daughters = [[95, gy], [505, gy]]
  for (const [x, y] of daughters) rootsAt(x, y + 1, 8, 55)
  c.add('raices', path(fine.join(''), { fill: 'none', stroke: '#c9a77a', 'stroke-width': 1.6, 'stroke-linecap': 'round' }))

  c.add('corona', g({}, ellipse(x0, gy - 4, 22, 12, { fill: '#6b5a3a' }), ellipse(x0, gy - 8, 16, 7, { fill: '#8a7a4a' })))

  const leaves = []
  const petioles = []
  const nLeaves = 11
  for (let i = 0; i < nLeaves; i++) {
    const a = -90 + (i / (nLeaves - 1) - 0.5) * 140 + rand.jitter(0, 6)
    const len = rand.range(170, 260)
    const [ex, ey] = polar(x0, gy - 8, a, len)
    const ctrl = polar(x0, gy - 8, a - Math.sign(a + 90) * 12, len * 0.55)
    petioles.push(`M${x0} ${gy - 8}Q${n(ctrl[0])} ${n(ctrl[1])} ${n(ex)} ${n(ey)}`)
    leaves.push(use('hoja3', { transform: transform(ex, ey, a, rand.range(7.5, 9.5)), fill: leafColour(sp.hoja.colores, (ey < gy - 190 ? 0.8 : 0.4), rand) }))
  }
  for (const [x, y] of daughters) {
    for (let i = 0; i < 3; i++) {
      const a = -90 + (i - 1) * 45
      const [ex, ey] = polar(x, y - 4, a, 60)
      petioles.push(`M${x} ${y - 4}L${n(ex)} ${n(ey)}`)
      leaves.push(use('hoja3', { transform: transform(ex, ey, a, 3.2), fill: sp.hoja.colores[2] }))
    }
  }
  c.add('hojas', g({}, path(petioles.join(''), { fill: 'none', stroke: '#6f8a3a', 'stroke-width': 2.4, 'stroke-linecap': 'round' }), leaves.join('')), S.hojas)
  if (S.hojasOtono) c.add('hojas', '', S.hojasOtono)

  c.add('estolones', g({},
    path(`M${x0 + 10} ${gy - 6}Q${x0 + 100} ${gy - 30} ${daughters[1][0]} ${gy - 4}M${x0 - 10} ${gy - 6}Q${x0 - 100} ${gy - 30} ${daughters[0][0]} ${gy - 4}`, { fill: 'none', stroke: '#a0584a', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    ellipse(daughters[0][0], gy - 4, 10, 6, { fill: '#7a6a3a' }), ellipse(daughters[1][0], gy - 4, 10, 6, { fill: '#7a6a3a' }),
  ))

  const stalks = []
  const flowers = []
  const fruits = []
  for (let i = 0; i < 6; i++) {
    const a = -90 + (i - 2.5) * 22
    const [ex, ey] = polar(x0, gy - 10, a, rand.range(120, 170))
    stalks.push(`M${x0} ${gy - 10}Q${n((x0 + ex) / 2)} ${n(ey - 10)} ${n(ex)} ${n(ey)}`)
    flowers.push(use('flor', { transform: transform(ex, ey, rand.range(0, 60), (sp.flor.tamano ?? 14) / 10) }))
  }
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1
    const ex = x0 + side * rand.range(50, 170)
    const ey = gy - rand.range(30, 80)
    stalks.push(`M${x0} ${gy - 10}Q${n((x0 + ex) / 2)} ${n(ey - 60)} ${n(ex)} ${n(ey)}`)
    fruits.push(use('fruto', { transform: transform(ex, ey, rand.jitter(0, 12), rand.range(2.3, 2.8)) }))
  }
  c.add('flores', g({}, path(stalks.slice(0, 6).join(''), { fill: 'none', stroke: '#6f8a3a', 'stroke-width': 1.6 }), flowers.join('')), S.flores)
  c.add('frutos', g({}, path(stalks.slice(6).join(''), { fill: 'none', stroke: '#6f8a3a', 'stroke-width': 1.6 }), fruits.join('')), S.frutos)
  shadow(c, gy, x0, 170)
  return { order: ['_suelo', '_sombra', 'raices', 'estolones', 'corona', 'hojas', 'flores', 'frutos'] }
}

// --- Papaya (papayo chileno) ---------------------------------------------------------------

function papaya(c, sp, rand) {
  const gy = 560
  const S = seasonsFor(sp)
  const x0 = 300
  soil(c, gy, rand)
  roots(c, x0, gy, rand, { count: 5, width: 16, len: 100, depth: 3 })
  iconDefs(c, sp)
  const bark = sp.planta.tronco?.color ?? '#8a8a6a'
  c.defs.push(linear('corteza', [[0, darken(bark, 0.3)], [0.4, lighten(bark, 0.2)], [1, darken(bark, 0.4)]], { x1: 0, y1: 0, x2: 1, y2: 0 }))
  const top = [x0 + rand.jitter(0, 6), 210]
  const trunk = limb([x0, gy + 6], [x0 + rand.jitter(0, 10), 400], top, 30, 20, 14)
  const scars = []
  for (let y = gy - 20; y > top[1] + 20; y -= rand.range(14, 22)) scars.push(`M${n(x0 - 11)} ${n(y)}q11 5 22 0`)
  c.add('tronco', g({}, path(trunk, { fill: 'url(#corteza)' }), path(scars.join(''), { fill: 'none', stroke: darken(bark, 0.4), 'stroke-width': 1.2, 'stroke-opacity': 0.6 })))

  const petioles = []
  const blades = []
  const nLeaves = 12
  for (let i = 0; i < nLeaves; i++) {
    const a = -90 + (i / (nLeaves - 1) - 0.5) * 230 + rand.jitter(0, 8)
    const len = rand.range(110, 160)
    const [ex, ey] = polar(top[0], top[1], a, len)
    const sag = Math.abs(a + 90) > 60 ? 30 : 8
    petioles.push(`M${n(top[0])} ${n(top[1])}Q${n((top[0] + ex) / 2)} ${n((top[1] + ey) / 2 - sag)} ${n(ex)} ${n(ey)}`)
    blades.push(use('hoja', { transform: transform(ex, ey, a, rand.range(5.6, 7)), fill: leafColour(sp.hoja.colores, ey < top[1] ? 0.85 : 0.35, rand) }))
  }
  c.add('hojas', g({}, path(petioles.join(''), { fill: 'none', stroke: '#a3b36a', 'stroke-width': 3, 'stroke-linecap': 'round' }), blades.join('')), S.hojas)
  const fruits = []
  for (let i = 0; i < 9; i++) {
    const y = top[1] + 30 + rand.range(0, 70)
    const side = i % 2 === 0 ? -1 : 1
    fruits.push(use('fruto', { transform: transform(top[0] + side * rand.range(10, 20), y, side * rand.range(8, 20), rand.range(1.3, 1.6)) }))
  }
  c.add('frutos', fruits.join(''), S.frutos)
  const flowers = []
  for (let i = 0; i < 8; i++) flowers.push(use('flor', { transform: transform(top[0] + rand.jitter(0, 22), top[1] + rand.range(0, 30), 0, 0.8) }))
  c.add('flores', flowers.join(''), S.flores)
  shadow(c, gy, x0, 150)
  return { order: ['_suelo', '_sombra', 'raices', 'tronco', 'frutos', 'hojas', 'flores'] }
}

// --- Potato ---------------------------------------------------------------------------------

function potato(c, sp, rand) {
  const gy = 400
  const S = seasonsFor(sp)
  const x0 = 300
  soil(c, gy, rand)
  iconDefs(c, sp)
  // Hilled soil (aporca)
  c.add('_aporca', path(`M150 ${gy}Q300 ${gy - 46} 450 ${gy}Z`, { fill: '#6a4c33', 'pointer-events': 'none' }))

  const fine = []
  for (let i = 0; i < 22; i++) {
    const a = 25 + (i / 21) * 130 + rand.jitter(0, 6)
    const [ex, ey] = polar(x0, gy + 40, a, rand.range(90, 170))
    fine.push(`M${x0} ${gy + 40}Q${n((x0 + ex) / 2 + rand.jitter(0, 14))} ${n((gy + 40 + ey) / 2)} ${n(ex)} ${n(Math.min(ey, H - 6))}`)
  }
  c.add('raices', path(fine.join(''), { fill: 'none', stroke: '#d6c09a', 'stroke-width': 1.3, 'stroke-linecap': 'round' }))

  c.defs.push(radial('piel-papa', [[0, '#e6c590'], [0.6, '#c9a06a'], [1, '#9a7448']], { cx: 0.4, cy: 0.35, r: 0.7 }))
  const stol = []
  const tubers = []
  const targets = [[140, 470], [205, 545], [300, 600], [395, 540], [465, 480], [250, 470], [360, 470]]
  for (const [tx, ty] of targets) {
    const sx = x0 + rand.jitter(0, 6)
    const sy = gy + rand.range(10, 30)
    stol.push(`M${n(sx)} ${n(sy)}Q${n((sx + tx) / 2)} ${n(Math.max(sy, ty) + 10)} ${n(tx)} ${n(ty)}`)
    const rx = rand.range(20, 32)
    const ry = rx * rand.range(0.62, 0.78)
    const rot = rand.jitter(0, 25)
    const eyes = []
    for (let k = 0; k < 4; k++) {
      const a = rand.range(0, Math.PI * 2)
      eyes.push(path(`M${n(Math.cos(a) * rx * 0.7 - 2)} ${n(Math.sin(a) * ry * 0.7)}q2 -1.4 4 0`, { fill: 'none', stroke: '#6b4a2a', 'stroke-width': 0.9 }))
    }
    tubers.push(g({ transform: transform(tx, ty, rot) }, ellipse(0, 0, rx, ry, { fill: 'url(#piel-papa)' }), eyes.join('')))
  }
  // Mother tuber (seed potato), shrivelled
  tubers.push(g({ transform: transform(x0, gy + 48, -8) }, ellipse(0, 0, 24, 15, { fill: '#8a6a48' }), path('M-14 -4q6 3 12 -1M2 6q6 -3 10 1', { fill: 'none', stroke: '#5a4028', 'stroke-width': 1 })))
  c.add('estolones-bajo', path(stol.join(''), { fill: 'none', stroke: '#e8dcc0', 'stroke-width': 2.4, 'stroke-linecap': 'round' }))
  c.add('tuberculos', tubers.join(''))

  // Shoots above ground
  const stems = []
  const tops = []
  const leafSpots = []
  for (let i = 0; i < 5; i++) {
    const a = -90 + (i - 2) * 16 + rand.jitter(0, 5)
    const len = rand.range(200, 260)
    const base = [x0 + (i - 2) * 6, gy - 10]
    const [ex, ey] = polar(base[0], base[1], a, len)
    const ctrl = polar(base[0], base[1], a + rand.jitter(0, 14), len * 0.5)
    stems.push(limb(base, ctrl, [ex, ey], 9, 4, 12))
    tops.push({ x: ex, y: ey })
    for (let t = 0.25; t < 0.95; t += 0.18) {
      const [px, py] = limbPoint(base, ctrl, [ex, ey], t)
      leafSpots.push({ x: px, y: py, ang: a + rand.pick([-1, 1]) * rand.range(45, 75) })
    }
  }
  c.add('tallos', path(stems.join(''), { fill: '#5f8a3a' }))
  c.defs.push(leafDef('hoja-pinnada', 'pinnada'))
  c.add('hojas', leafSpots.map((s) => use('hoja-pinnada', { transform: transform(s.x, s.y, s.ang, rand.range(5, 6.2)), fill: leafColour(sp.hoja.colores, s.y < 200 ? 0.8 : 0.4, rand) })).join(''), S.hojas)
  c.add('flores', tops.map((t) => [0, 1, 2].map((k) => use('flor', { transform: transform(t.x + (k - 1) * 12, t.y - rand.range(4, 12), rand.range(0, 60), 1.1) })).join('')).join(''), S.flores)
  c.add('frutos', tops.slice(1, 3).map((t) => use('fruto', { transform: transform(t.x + 4, t.y, 0, 1) })).join(''), S.frutos)
  return { order: ['_suelo', '_aporca', 'raices', 'estolones-bajo', 'tuberculos', 'tallos', 'hojas', 'flores', 'frutos'] }
}

// ---------------------------------------------------------------------------------------------

const BUILDERS = { arbol: tree, arbusto: shrub, canas: canes, parra: vine, roseta: rosette, papayo: papaya, papa: potato }

export function dibujarPlanta(sp) {
  const rand = rng(`${sp.slug}:planta`)
  const c = new Canvas(sp)
  const build = BUILDERS[sp.planta.tipo]
  if (!build) throw new Error(`Tipo de planta desconocido: ${sp.planta.tipo}`)
  if (sp.planta.tipo === 'arbol') iconDefs(c, sp)
  const { order, crown } = build(c, sp, rand)
  return document({
    width: W,
    height: H,
    title: `${sp.nombre} (${sp.cientifico}): planta`,
    defs: c.defs.join(''),
    body: c.emit(order, { crown }),
  })
}
