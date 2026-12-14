// Drawing helpers for the illustration generator. Pure functions that return SVG strings.
// Everything is deterministic: randomness comes from a seeded generator so the output is stable.

/** Mulberry32: small, fast, seeded PRNG. */
export function rng(seed) {
  let a = typeof seed === 'string' ? hash(seed) : seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  next.range = (min, max) => min + next() * (max - min)
  next.int = (min, max) => Math.floor(next.range(min, max + 1))
  next.pick = (arr) => arr[Math.floor(next() * arr.length)]
  next.jitter = (v, amount) => v + (next() * 2 - 1) * amount
  return next
}

export function hash(str) {
  let h = 2166136261
  for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return h >>> 0
}

/** Number formatting: 1 decimal, no trailing zeros. Keeps files small. */
export const n = (v) => {
  const r = Math.round(v * 10) / 10
  return Object.is(r, -0) ? '0' : String(r)
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${typeof v === 'number' ? n(v) : esc(v)}"`)
    .join('')

export const el = (name, a = {}, children = '') =>
  children === '' || children == null ? `<${name}${attrs(a)}/>` : `<${name}${attrs(a)}>${children}</${name}>`

export const g = (a, ...children) => el('g', a, children.flat().join(''))

/** A selectable part. `id` is our own id; `po` the Plant Ontology id. */
export const part = (id, po, title, ...children) =>
  g({ 'data-part': id, 'data-po': po || undefined }, `<title>${esc(title)}</title>`, ...children)

/** Group shown only in some seasons (space separated). */
export const seasons = (list, ...children) => g({ 'data-temporada': list }, ...children)

export const path = (d, a = {}) => el('path', { d, ...a })
export const circle = (cx, cy, r, a = {}) => el('circle', { cx, cy, r, ...a })
export const ellipse = (cx, cy, rx, ry, a = {}) => el('ellipse', { cx, cy, rx, ry, ...a })
export const use = (href, a = {}) => el('use', { href: `#${href}`, ...a })

export const linear = (id, stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1, units } = {}) =>
  el('linearGradient', { id, x1, y1, x2, y2, gradientUnits: units },
    stops.map(([o, c, op]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op })).join(''))

export const radial = (id, stops, { cx = 0.5, cy = 0.5, r = 0.5, fx, fy, units } = {}) =>
  el('radialGradient', { id, cx, cy, r, fx, fy, gradientUnits: units },
    stops.map(([o, c, op]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op })).join(''))

export function document({ width, height, title, defs = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title>` +
    (defs ? `<defs>${defs}</defs>` : '') +
    body +
    `</svg>\n`
}

// ---------------------------------------------------------------------------------------------
// Colour

export function hexToRgb(hex) {
  const h = hex.replace('#', '')
  const v = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}
export const rgbToHex = (r, g2, b) =>
  '#' + [r, g2, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')

/** Mixes two hex colours. t=0 -> a, t=1 -> b */
export function mix(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}
export const lighten = (c, t) => mix(c, '#ffffff', t)
export const darken = (c, t) => mix(c, '#000000', t)

// ---------------------------------------------------------------------------------------------
// Geometry

export const rad = (deg) => (deg * Math.PI) / 180
export const polar = (x, y, angleDeg, len) => [x + Math.cos(rad(angleDeg)) * len, y + Math.sin(rad(angleDeg)) * len]

/** Point on a quadratic Bézier. */
const qPoint = (p0, p1, p2, t) => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
]
const qTangent = (p0, p1, p2, t) => [
  2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
  2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
]

/**
 * A tapered limb (root, trunk, branch) along a quadratic curve, as a closed filled path.
 * w0 = width at start, w1 = width at end.
 */
export function limb(p0, p1, p2, w0, w1, steps = 10) {
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const [x, y] = qPoint(p0, p1, p2, t)
    let [tx, ty] = qTangent(p0, p1, p2, t)
    const len = Math.hypot(tx, ty) || 1
    tx /= len
    ty /= len
    const w = (w0 + (w1 - w0) * t) / 2
    left.push([x - ty * w, y + tx * w])
    right.push([x + ty * w, y - tx * w])
  }
  const pts = [...left, ...right.reverse()]
  return 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z'
}

/** Point along a limb, for attaching children. */
export const limbPoint = (p0, p1, p2, t) => qPoint(p0, p1, p2, t)
export const limbAngle = (p0, p1, p2, t) => {
  const [tx, ty] = qTangent(p0, p1, p2, t)
  return (Math.atan2(ty, tx) * 180) / Math.PI
}

/** Smooth closed blob through points (Catmull-Rom converted to cubic Bézier). */
export function blob(points, tension = 1) {
  const p = points
  const len = p.length
  let d = `M${n(p[0][0])} ${n(p[0][1])}`
  for (let i = 0; i < len; i++) {
    const p0 = p[(i - 1 + len) % len]
    const p1 = p[i]
    const p2 = p[(i + 1) % len]
    const p3 = p[(i + 2) % len]
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension]
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension]
    d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`
  }
  return d + 'Z'
}

/** Smooth open curve through points. */
export function curve(points, tension = 1) {
  const p = points
  let d = `M${n(p[0][0])} ${n(p[0][1])}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(i - 1, 0)]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[Math.min(i + 2, p.length - 1)]
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension]
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension]
    d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`
  }
  return d
}

/**
 * Organic closed outline around a centre: radius function r(angle) plus noise.
 * `shape(a)` returns a radius multiplier for angle a (radians).
 */
export function organic(cx, cy, rx, ry, { points = 24, noise = 0.04, shape = () => 1, rand = Math.random, rotate = 0 } = {}) {
  const pts = []
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2
    const k = shape(a) * (1 + (rand() * 2 - 1) * noise)
    const x = Math.cos(a) * rx * k
    const y = Math.sin(a) * ry * k
    const r = rad(rotate)
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)])
  }
  return blob(pts)
}

/** Points scattered in an ellipse, roughly evenly (golden angle spiral + jitter). */
export function scatterEllipse(cx, cy, rx, ry, count, rand, jitter = 0.08) {
  const out = []
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt((i + 0.5) / count)
    const a = i * 2.39996323
    out.push([
      cx + Math.cos(a) * rx * r + (rand() * 2 - 1) * rx * jitter,
      cy + Math.sin(a) * ry * r + (rand() * 2 - 1) * ry * jitter,
    ])
  }
  return out
}

export const transform = (x, y, rot = 0, s = 1) =>
  `translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${s !== 1 ? ` scale(${Math.round(s * 100) / 100})` : ''}`

/**
 * Spindle along a quadratic curve with a custom width profile (petals, sepals, leaves in profile).
 * wFn(t) returns the full width at t in [0, 1]. `bias` shifts the shape to one side (-1..1).
 */
export function spindle(p0, p1, p2, wFn, { steps = 16, bias = 0 } = {}) {
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0]
    const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]
    let tx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
    let ty = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])
    const len = Math.hypot(tx, ty) || 1
    tx /= len
    ty /= len
    const w = wFn(t) / 2
    left.push([x - ty * w * (1 + bias), y + tx * w * (1 + bias)])
    right.push([x + ty * w * (1 - bias), y - tx * w * (1 - bias)])
  }
  return blobOpen([...left, ...right.reverse()])
}

/** Smooth closed path through points without wrap-around tangent artefacts at the ends. */
function blobOpen(pts) {
  return blob(pts, 0.9)
}

/** Petal-like width profile: narrow base, broad rounded tip. */
export const petalWidth = (max, base = 0.12, peak = 0.62) => (t) =>
  max * (t < peak ? base + (1 - base) * Math.sin((t / peak) * Math.PI / 2) : Math.cos(((t - peak) / (1 - peak)) * Math.PI / 2) ** 0.6)
