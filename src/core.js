// Pure helpers shared by the component and its tests. No DOM access here.

export const VISTAS = ['planta', 'flor', 'fruto']
export const ESTACIONES = ['invierno', 'floracion', 'verano', 'otono']

/** "a, b  c" or ["a","b"] → ["a","b","c"] (trimmed, unique, no blanks). */
export function lista(value) {
  if (value == null) return []
  const items = Array.isArray(value) ? value : String(value).split(/[\s,]+/)
  return [...new Set(items.map((s) => String(s).trim()).filter(Boolean))]
}

/** Valid view, falling back to the first one. */
export const vistaValida = (v) => (VISTAS.includes(v) ? v : VISTAS[0])

/** Valid season, falling back to summer (the season where the most parts are on show). */
export const estacionValida = (t) => (ESTACIONES.includes(t) ? t : 'verano')

/** Slugs are lowercase words joined by hyphens: anything else is rejected before building a URL. */
export const slugValido = (s) => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)

/** URL of one illustration inside an assets folder. */
export function rutaSvg(base, especie, vista) {
  if (!slugValido(especie)) throw new Error(`Especie no válida: ${especie}`)
  const b = base.endsWith('/') ? base : `${base}/`
  return `${b}svg/${especie}.${vistaValida(vista)}.svg`
}

/** Whether a group marked data-temporada="..." is shown in season t (no mark: always). */
export function enTemporada(marca, t) {
  if (marca == null) return true
  return lista(marca).includes(t)
}

/**
 * Whether a part has something to show in season t, given the season marks of its direct
 * children (null for an unmarked child). A part with no children shows nothing.
 */
export const parteVisible = (marcasHijos, t) => marcasHijos.some((m) => enTemporada(m, t))

/** Next id in a list for arrow-key travel, wrapping around. */
export function vecino(ids, actual, paso) {
  if (!ids.length) return null
  const i = ids.indexOf(actual)
  if (i === -1) return paso > 0 ? ids[0] : ids[ids.length - 1]
  return ids[(i + paso + ids.length) % ids.length]
}

/**
 * The state each part is drawn in. `foco` (hover or keyboard) wins over `seleccion`; with neither
 * and with `resaltar` empty every part is in full colour ("normal").
 */
export function estadoParte(id, { foco = null, seleccion = null, resaltar = [] } = {}) {
  if (foco) return id === foco ? 'foco' : id === seleccion ? 'seleccion' : 'atenuada'
  if (seleccion) return id === seleccion ? 'seleccion' : 'atenuada'
  if (resaltar.length) return resaltar.includes(id) ? 'resaltada' : 'atenuada'
  return 'normal'
}
