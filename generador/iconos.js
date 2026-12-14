// Small reusable pieces drawn many times inside the whole-plant view: leaves, flowers, fruits.
// Each returns {defs, id}: the defs hold a <g id> that the plant drawing places with <use>.

import { circle, ellipse, path, g, linear, radial, darken, lighten, mix, n, blob } from './svg.js'

// --- Leaves: drawn pointing along +x, base at 0,0, length 10 units --------------------------

const LEAF_SHAPES = {
  lanceolada: 'M0 0C2 -1.5 6.5 -1.4 10 0C6.5 1.4 2 1.5 0 0Z',
  ovada: 'M0 0C1 -3 6 -3.4 10 0C6 3.4 1 3 0 0Z',
  eliptica: 'M0 0C1.5 -2.6 7 -2.8 10 0C7 2.8 1.5 2.6 0 0Z',
  estrecha: 'M0 0C2 -0.9 7 -0.9 10 0C7 0.9 2 0.9 0 0Z',
  redonda: 'M0 0C0 -4 7 -5.2 10 0C7 5.2 0 4 0 0Z',
  cordada: 'M0.6 0C-0.6 -3.5 5 -5.6 10 0C5 5.6 -0.6 3.5 0.6 0Z',
  // Palmate, 5 lobes (vid, higuera, papayo): drawn around the base
  palmeada: 'M0 0C1 -1 2 -3.6 3.6 -4.6C3.8 -3 4.6 -2.6 6 -4C6.2 -2.4 7.2 -1.6 10 0C7.2 1.6 6.2 2.4 6 4C4.6 2.6 3.8 3 3.6 4.6C2 3.6 1 1 0 0Z',
  lobulada: 'M0 0C1.4 -0.6 1.6 -4.8 3.2 -5.2C3.8 -3 4 -1.6 4.6 -1.4C5 -3.6 6 -4.6 7 -4C6.6 -2.6 6.4 -1.2 7 -1C8.2 -1.4 9.4 -0.8 10 0C9.4 0.8 8.2 1.4 7 1C6.4 1.2 6.6 2.6 7 4C6 4.6 5 3.6 4.6 1.4C4 1.6 3.8 3 3.2 5.2C1.6 4.8 1.4 0.6 0 0Z',
}

const MIDRIB = 'M0.3 0L9.2 0'

/** Leaf shapes that are compound are built from several leaflets. */
function compound(kind) {
  const leaflet = LEAF_SHAPES.eliptica
  if (kind === 'trifoliada') {
    return [
      path('M0 0L3.5 0', { fill: 'none', stroke: '#4a5a2a', 'stroke-width': 0.35 }),
      g({ transform: 'translate(3.5 0) scale(0.6)' }, path(leaflet)),
      g({ transform: 'translate(3.5 0) rotate(-52) scale(0.5)' }, path(leaflet)),
      g({ transform: 'translate(3.5 0) rotate(52) scale(0.5)' }, path(leaflet)),
    ].join('')
  }
  // pinnada: 7 leaflets (nogal, papa)
  const parts = [path('M0 0L9.4 0', { fill: 'none', stroke: '#4a5a2a', 'stroke-width': 0.3 })]
  for (const [x, s] of [[2.4, 0.38], [4.4, 0.42], [6.4, 0.42]]) {
    parts.push(g({ transform: `translate(${x} 0) rotate(-62) scale(${s})` }, path(leaflet)))
    parts.push(g({ transform: `translate(${x} 0) rotate(62) scale(${s})` }, path(leaflet)))
  }
  parts.push(g({ transform: 'translate(8 0) scale(0.42)' }, path(leaflet)))
  return parts.join('')
}

export function leafDef(id, forma) {
  const body = forma === 'trifoliada' || forma === 'pinnada'
    ? compound(forma)
    : path(LEAF_SHAPES[forma] ?? LEAF_SHAPES.ovada) +
      path(MIDRIB, { fill: 'none', stroke: '#1f2a12', 'stroke-opacity': 0.28, 'stroke-width': 0.3 })
  return g({ id }, body)
}

// --- Flowers --------------------------------------------------------------------------------

/**
 * Flower seen from the front, centred at 0,0, radius ~10 units.
 * tipo: 'rosacea' (5 free petals), 'estrella' (papa), 'citrico' (thick white), 'diminuta' (cluster),
 * 'campana' (arándano), 'roja' (granado).
 */
export function flowerDef(id, { tipo = 'rosacea', petalo = '#ffffff', centro = '#e8c23a', petalos = 5 }) {
  const parts = []
  const edge = darken(petalo, 0.12)
  if (tipo === 'diminuta') {
    // Cluster of tiny flowers (palto, olivo, vid, lúcuma, caqui)
    for (const [x, y, r] of [[0, 0, 2.6], [-3.6, 1.8, 2.2], [3.4, 2.2, 2.3], [-1.4, -3.4, 2.1], [2.2, -3, 2], [0.4, 4.4, 2]]) {
      parts.push(circle(x, y, r, { fill: petalo, stroke: edge, 'stroke-width': 0.3 }))
      parts.push(circle(x, y, r * 0.38, { fill: centro }))
    }
    return g({ id }, parts.join(''))
  }
  if (tipo === 'campana') {
    for (const [x, y] of [[0, 0], [-4.4, 2.6], [4.2, 3]]) {
      parts.push(path(`M${x - 2.4} ${y - 3}C${x - 3} ${y + 1} ${x - 2} ${y + 3.6} ${x} ${y + 3.6}C${x + 2} ${y + 3.6} ${x + 3} ${y + 1} ${x + 2.4} ${y - 3}Z`, { fill: petalo, stroke: edge, 'stroke-width': 0.35 }))
      parts.push(path(`M${x - 1} ${y + 3.5}L${x} ${y + 4.4}L${x + 1} ${y + 3.5}`, { fill: 'none', stroke: edge, 'stroke-width': 0.35 }))
    }
    return g({ id }, parts.join(''))
  }
  const count = tipo === 'estrella' ? 5 : petalos
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 360 - 90
    const petal = tipo === 'estrella'
      ? 'M0 0C2.2 -2.6 6 -2.4 9 0C6 2.4 2.2 2.6 0 0Z'
      : tipo === 'citrico'
        ? 'M0 0C1.4 -2.4 7 -2.6 9.2 0C7 2.6 1.4 2.4 0 0Z'
        : 'M0 0C0 -4.6 8.6 -6 9.4 -1.2C9.8 1 8.6 4.8 4.2 4.6C1.6 4.4 0 2 0 0Z'
    parts.push(g({ transform: `rotate(${n(a)})` }, path(petal, { fill: petalo, stroke: edge, 'stroke-width': 0.35 }),
      tipo === 'rosacea' ? path('M1 0C3 -0.6 5 -0.8 7.6 -0.6', { fill: 'none', stroke: edge, 'stroke-opacity': 0.6, 'stroke-width': 0.3 }) : ''))
  }
  if (tipo === 'estrella') {
    parts.push(path('M-1.6 1L0 -4.6L1.6 1Z', { fill: centro, stroke: darken(centro, 0.2), 'stroke-width': 0.3 }))
  } else {
    const stamens = tipo === 'citrico' ? 14 : 18
    for (let i = 0; i < stamens; i++) {
      const a = (i / stamens) * Math.PI * 2
      const r = 2.6 + (i % 2) * 0.9
      parts.push(path(`M0 0L${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`, { stroke: lighten(centro, 0.5), 'stroke-width': 0.25 }))
      parts.push(circle(Math.cos(a) * r, Math.sin(a) * r, 0.55, { fill: centro }))
    }
    parts.push(circle(0, 0, 1.3, { fill: tipo === 'citrico' ? '#c9d36a' : mix(centro, '#7a9a3a', 0.5) }))
  }
  return g({ id }, parts.join(''))
}

// --- Fruits, hanging from a stalk whose top is at 0,0 ---------------------------------------

/**
 * @param {string} id
 * @param {{forma: string, color: string, color2?: string, r: number}} f
 * Returns {defs} with gradients and the <g id>.
 */
export function fruitDef(id, f) {
  const { forma, color, color2 = darken(color, 0.25), r = 8 } = f
  const gid = `${id}-g`
  const hl = lighten(color, 0.45)
  const grad = radial(gid, [[0, hl], [0.45, color], [1, color2]], { cx: 0.38, cy: 0.34, r: 0.7 })
  const stem = (len, w = 0.9, c = '#5b4126') => path(`M0 0Q1 ${n(len * 0.5)} 0.4 ${n(len)}`, { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' })
  const fill = `url(#${gid})`
  const sheen = (cx, cy, rx, ry) => ellipse(cx, cy, rx, ry, { fill: '#ffffff', 'fill-opacity': 0.28, transform: `rotate(-30 ${n(cx)} ${n(cy)})` })
  let body

  switch (forma) {
    case 'pera':
      body = stem(5) + path(`M0 ${n(4)}C${n(-r * 0.4)} ${n(4)} ${n(-r * 0.45)} ${n(r * 0.9)} ${n(-r * 0.9)} ${n(r * 1.5)}C${n(-r * 1.3)} ${n(r * 2.2)} ${n(-r * 0.8)} ${n(r * 2.9)} 0 ${n(r * 2.9)}C${n(r * 0.8)} ${n(r * 2.9)} ${n(r * 1.3)} ${n(r * 2.2)} ${n(r * 0.9)} ${n(r * 1.5)}C${n(r * 0.45)} ${n(r * 0.9)} ${n(r * 0.4)} 4 0 4Z`, { fill }) + sheen(-r * 0.4, r * 1.6, r * 0.22, r * 0.45)
      break
    case 'cereza':
      body = path(`M0 0Q${n(-r * 0.6)} ${n(r * 1.2)} ${n(-r * 0.9)} ${n(r * 2.2)}M0 0Q${n(r * 0.5)} ${n(r * 1.4)} ${n(r * 0.9)} ${n(r * 2.4)}`, { fill: 'none', stroke: '#5f7a2e', 'stroke-width': 0.6 }) +
        circle(-r * 0.9, r * 2.2 + r * 0.8, r * 0.8, { fill }) + circle(r * 0.9, r * 2.4 + r * 0.8, r * 0.8, { fill }) +
        sheen(-r * 1.15, r * 2.75, r * 0.15, r * 0.26) + sheen(r * 0.65, r * 2.95, r * 0.15, r * 0.26)
      break
    case 'oval':
      body = stem(3) + ellipse(0, 3 + r * 1.2, r * 0.75, r * 1.2, { fill }) + sheen(-r * 0.3, r * 1.4, r * 0.15, r * 0.4)
      break
    case 'limon':
      body = stem(3) + path(`M0 2.6C${n(r * 0.2)} 2.6 ${n(r * 0.3)} 3.6 ${n(r * 0.5)} 4.4C${n(r * 1.2)} ${n(r * 0.9)} ${n(r * 1.1)} ${n(r * 2.4)} ${n(r * 0.3)} ${n(r * 2.6)}L0 ${n(r * 2.9)}L${n(-r * 0.3)} ${n(r * 2.6)}C${n(-r * 1.1)} ${n(r * 2.4)} ${n(-r * 1.2)} ${n(r * 0.9)} ${n(-r * 0.5)} 4.4C${n(-r * 0.3)} 3.6 ${n(-r * 0.2)} 2.6 0 2.6Z`, { fill }) + sheen(-r * 0.35, r * 1.3, r * 0.18, r * 0.45)
      break
    case 'palta':
      body = stem(6, 1.1) + path(`M0 5C${n(-r * 0.4)} 5 ${n(-r * 0.6)} ${n(r * 1.2)} ${n(-r * 0.9)} ${n(r * 2)}C${n(-r * 1.1)} ${n(r * 2.8)} ${n(-r * 0.6)} ${n(r * 3.1)} 0 ${n(r * 3.1)}C${n(r * 0.6)} ${n(r * 3.1)} ${n(r * 1.1)} ${n(r * 2.8)} ${n(r * 0.9)} ${n(r * 2)}C${n(r * 0.6)} ${n(r * 1.2)} ${n(r * 0.4)} 5 0 5Z`, { fill }) +
        circle(-r * 0.2, r * 2.2, r * 0.05, { fill: '#000', 'fill-opacity': 0.2 })
      break
    case 'higo':
      body = stem(3) + path(`M0 3C${n(-r * 0.25)} 3 ${n(-r * 0.3)} ${n(r * 0.7)} ${n(-r * 0.75)} ${n(r * 1.4)}C${n(-r * 1.2)} ${n(r * 2.1)} ${n(-r * 0.8)} ${n(r * 2.7)} 0 ${n(r * 2.7)}C${n(r * 0.8)} ${n(r * 2.7)} ${n(r * 1.2)} ${n(r * 2.1)} ${n(r * 0.75)} ${n(r * 1.4)}C${n(r * 0.3)} ${n(r * 0.7)} ${n(r * 0.25)} 3 0 3Z`, { fill }) +
        path(`M${n(-r * 0.3)} ${n(r * 1)}Q${n(-r * 0.5)} ${n(r * 2)} ${n(-r * 0.2)} ${n(r * 2.6)}M${n(r * 0.3)} ${n(r * 1)}Q${n(r * 0.5)} ${n(r * 2)} ${n(r * 0.2)} ${n(r * 2.6)}`, { fill: 'none', stroke: darken(color2, 0.2), 'stroke-opacity': 0.35, 'stroke-width': 0.4 })
      break
    case 'granada':
      body = stem(3) + circle(0, 3 + r, r, { fill }) +
        path(`M${n(-r * 0.35)} ${n(3 + r * 2 - 1)}l${n(r * 0.1)} ${n(r * 0.45)}l${n(r * 0.15)} ${n(-r * 0.2)}l${n(r * 0.1)} ${n(r * 0.3)}l${n(r * 0.1)} ${n(-r * 0.3)}l${n(r * 0.15)} ${n(r * 0.2)}l${n(r * 0.1)} ${n(-r * 0.45)}Z`, { fill: darken(color, 0.2) }) +
        sheen(-r * 0.4, 3 + r * 0.6, r * 0.2, r * 0.32)
      break
    case 'kiwi':
      body = stem(4) + ellipse(0, 4 + r * 1.1, r * 0.8, r * 1.1, { fill }) +
        ellipse(0, 4 + r * 1.1, r * 0.8, r * 1.1, { fill: 'none', stroke: darken(color, 0.3), 'stroke-opacity': 0.4, 'stroke-width': 0.6, 'stroke-dasharray': '0.6 1' })
      break
    case 'caqui':
      body = stem(2.5) + ellipse(0, 3 + r * 0.85, r * 1.1, r * 0.85, { fill }) +
        path(`M0 3.4l${n(-r * 0.6)} ${n(r * 0.15)}l${n(r * 0.3)} ${n(r * 0.2)}l${n(r * 0.3)} ${n(r * 0.2)}l${n(r * 0.3)} ${n(-r * 0.2)}l${n(r * 0.3)} ${n(-r * 0.2)}Z`, { fill: '#5a6a2a' }) +
        sheen(-r * 0.45, 3 + r * 0.6, r * 0.25, r * 0.18)
      break
    case 'chirimoya':
      body = stem(4) + path(`M0 4C${n(-r * 0.8)} 4 ${n(-r * 1.2)} ${n(r * 1.1)} ${n(-r)} ${n(r * 1.8)}C${n(-r * 0.7)} ${n(r * 2.6)} ${n(-r * 0.2)} ${n(r * 2.8)} 0 ${n(r * 2.8)}C${n(r * 0.2)} ${n(r * 2.8)} ${n(r * 0.7)} ${n(r * 2.6)} ${n(r)} ${n(r * 1.8)}C${n(r * 1.2)} ${n(r * 1.1)} ${n(r * 0.8)} 4 0 4Z`, { fill }) +
        path(`M${n(-r * 0.6)} ${n(r * 1.2)}l${n(r * 1.2)} ${n(r * 0.6)}M${n(-r * 0.8)} ${n(r * 1.9)}l${n(r * 1.5)} ${n(r * 0.3)}M${n(r * 0.6)} ${n(r * 1.2)}l${n(-r * 1.1)} ${n(r * 1)}`, { stroke: darken(color2, 0.25), 'stroke-opacity': 0.5, 'stroke-width': 0.45 })
      break
    case 'papayo':
      body = path(`M0 0C${n(-r * 0.7)} 0 ${n(-r * 0.75)} ${n(r * 1.8)} ${n(-r * 0.35)} ${n(r * 2.8)}C${n(-r * 0.2)} ${n(r * 3.2)} ${n(r * 0.2)} ${n(r * 3.2)} ${n(r * 0.35)} ${n(r * 2.8)}C${n(r * 0.75)} ${n(r * 1.8)} ${n(r * 0.7)} 0 0 0Z`, { fill }) +
        path(`M0 ${n(r * 0.3)}L0 ${n(r * 3)}M${n(-r * 0.4)} ${n(r * 0.6)}Q${n(-r * 0.55)} ${n(r * 1.8)} ${n(-r * 0.25)} ${n(r * 2.8)}`, { fill: 'none', stroke: darken(color2, 0.2), 'stroke-opacity': 0.4, 'stroke-width': 0.5 })
      break
    case 'racimo': {
      // Grape bunch
      const parts = [path(`M0 0L0 ${n(r * 1.2)}`, { stroke: '#6b5a2e', 'stroke-width': 0.9 })]
      const rows = [[1, 3], [2, 4], [3, 4], [4, 3], [5, 3], [6, 2], [7, 1]]
      for (const [row, count] of rows) {
        for (let i = 0; i < count; i++) {
          const x = (i - (count - 1) / 2) * r * 0.85 + ((row % 2) * r * 0.2)
          parts.push(circle(x, r * 0.6 + row * r * 0.72, r * 0.48, { fill, stroke: darken(color2, 0.15), 'stroke-width': 0.25 }))
        }
      }
      body = parts.join('')
      break
    }
    case 'baya': {
      // Small cluster of berries (arándano)
      const parts = [path(`M0 0L0 ${n(r)}M0 ${n(r)}L${n(-r * 1.2)} ${n(r * 1.8)}M0 ${n(r)}L${n(r * 1.2)} ${n(r * 2)}`, { fill: 'none', stroke: '#6a5a3a', 'stroke-width': 0.5 })]
      for (const [x, y] of [[-r * 1.2, r * 2.4], [r * 1.2, r * 2.6], [0, r * 2.2], [-r * 0.5, r * 3.4], [r * 0.6, r * 3.5]]) {
        parts.push(circle(x, y, r * 0.62, { fill }))
        parts.push(circle(x, y + r * 0.45, r * 0.18, { fill: darken(color2, 0.3) }))
      }
      body = parts.join('')
      break
    }
    case 'frambuesa':
    case 'mora': {
      const parts = [stem(3, 0.6, '#5f7a2e')]
      const pts = []
      for (let row = 0; row < 5; row++) {
        const count = [3, 4, 4, 3, 2][row]
        for (let i = 0; i < count; i++) pts.push([(i - (count - 1) / 2) * r * 0.5, 3 + r * 0.4 + row * r * 0.42])
      }
      for (const [x, y] of pts) parts.push(circle(x, y, r * 0.3, { fill, stroke: darken(color2, 0.2), 'stroke-width': 0.2 }))
      body = parts.join('')
      break
    }
    case 'frutilla':
      body = path(`M0 0L0 3`, { stroke: '#5f7a2e', 'stroke-width': 0.6 }) +
        path(`M0 3C${n(-r * 1.1)} 3 ${n(-r * 1.1)} ${n(r * 1.1)} ${n(-r * 0.4)} ${n(r * 2)}L0 ${n(r * 2.6)}L${n(r * 0.4)} ${n(r * 2)}C${n(r * 1.1)} ${n(r * 1.1)} ${n(r * 1.1)} 3 0 3Z`, { fill }) +
        path(`M${n(-r * 0.8)} 3.2l${n(r * 0.4)} -1l${n(r * 0.4)} 1l${n(r * 0.4)} -1l${n(r * 0.4)} 1Z`, { fill: '#4f7a2a' })
      break
    case 'nuez':
      body = stem(3) + circle(0, 3 + r, r, { fill }) + circle(-r * 0.3, 3 + r * 0.6, r * 0.08, { fill: '#000', 'fill-opacity': 0.25 }) + circle(r * 0.2, 3 + r * 1.3, r * 0.06, { fill: '#000', 'fill-opacity': 0.25 })
      break
    case 'avellana': {
      const parts = []
      for (const [x, rot] of [[-r * 0.7, -15], [r * 0.7, 15]]) {
        parts.push(g({ transform: `translate(${n(x)} ${n(r * 0.6)}) rotate(${rot})` },
          ellipse(0, r * 1.2, r * 0.6, r * 0.75, { fill: '#a0632e' }),
          path(`M${n(-r * 0.75)} ${n(r * 0.9)}C${n(-r * 0.9)} 0 ${n(r * 0.9)} 0 ${n(r * 0.75)} ${n(r * 0.9)}L${n(r * 0.5)} ${n(r * 0.5)}L${n(r * 0.3)} ${n(r * 0.95)}L0 ${n(r * 0.45)}L${n(-r * 0.3)} ${n(r * 0.95)}L${n(-r * 0.5)} ${n(r * 0.5)}Z`, { fill }),
        ))
      }
      body = path(`M0 0L0 ${n(r * 0.8)}`, { stroke: '#5b4126', 'stroke-width': 0.8 }) + parts.join('')
      break
    }
    case 'aceituna':
      body = stem(3, 0.5) + ellipse(0, 3 + r * 0.9, r * 0.65, r * 0.9, { fill }) + sheen(-r * 0.2, 3 + r * 0.6, r * 0.12, r * 0.25)
      break
    case 'tomate':
      body = stem(3, 0.6, '#5f7a2e') + circle(0, 3 + r, r, { fill }) + sheen(-r * 0.35, 3 + r * 0.6, r * 0.18, r * 0.3)
      break
    default: // redonda (durazno, manzana, damasco, ciruela, naranja...)
      body = stem(4) + circle(0, 4 + r, r, { fill }) + path(`M0 ${n(4 + r * 0.15)}Q${n(r * 0.18)} ${n(4 + r)} 0 ${n(4 + r * 1.9)}`, { fill: 'none', stroke: darken(color2, 0.15), 'stroke-opacity': f.sutura ? 0.45 : 0, 'stroke-width': 0.5 }) +
        sheen(-r * 0.38, 4 + r * 0.6, r * 0.2, r * 0.32)
  }
  return grad + g({ id }, body)
}

export { blob }
