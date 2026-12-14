// <anatomia-planta>: an interactive plant illustration with selectable parts.
// Zero dependencies, works under a strict Content-Security-Policy (no inline scripts or styles:
// it styles itself through a constructable stylesheet). See README.md for the API.

import { ESTACIONES, estacionValida, estadoParte, lista, parteVisible, rutaSvg, slugValido, vecino, vistaValida } from './core.js'

export * from './core.js'

const BASE_POR_DEFECTO = new URL('../assets/', import.meta.url).href

// --- Loading -----------------------------------------------------------------------------------

const cache = new Map()
const registradas = new Map()

function traer(url, como) {
  const key = `${como}:${url}`
  if (!cache.has(key)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} al cargar ${url}`)
      return r[como]()
    })
    p.catch(() => cache.delete(key))
    cache.set(key, p)
  }
  return cache.get(key)
}

const resolverBase = (base) => {
  const url = new URL(base || BASE_POR_DEFECTO, document.baseURI).href
  return url.endsWith('/') ? url : `${url}/`
}

/** Species, views, seasons and the parts of each view. */
export const cargarManifiesto = (base) => traer(new URL('manifest.json', resolverBase(base)).href, 'json')

/** Texts for every part of every species (what it is, what it does, garden advice). */
export const cargarContenido = (base) => traer(new URL('contenido.json', resolverBase(base)).href, 'json')

/** Supplies an illustration without a network request (for bundlers or offline pages). */
export function registrarIlustracion(especie, vista, svgTexto) {
  registradas.set(`${especie}.${vistaValida(vista)}`, svgTexto)
}

// --- Styles ------------------------------------------------------------------------------------

const CSS = `
:host { display: block; position: relative; contain: content;
  --ap-atenuada: 0.22; --ap-transicion: 180ms; --ap-foco: #0a7d3e; --ap-fondo: transparent; }
:host([hidden]) { display: none; }
.lienzo { width: 100%; height: 100%; background: var(--ap-fondo); }
svg { display: block; width: 100%; height: 100%; overflow: visible; }
[data-part] { cursor: pointer; outline: none; transition: opacity var(--ap-transicion) ease, filter var(--ap-transicion) ease; }
[data-part][data-estado="atenuada"] { opacity: var(--ap-atenuada); filter: saturate(0.35); }
[data-part][data-estado="foco"], [data-part][data-estado="seleccion"], [data-part][data-estado="resaltada"] { opacity: 1; }
[data-part][data-estado="foco"] { filter: brightness(1.06) saturate(1.1); }
[data-part]:focus-visible { filter: drop-shadow(0 0 1.5px var(--ap-foco)) drop-shadow(0 0 1.5px var(--ap-foco)); }
${ESTACIONES.map((t) => `svg[data-t="${t}"] [data-temporada]:not([data-temporada~="${t}"])`).join(',\n')} { display: none; }
.estado { position: absolute; inset: 0; display: grid; place-items: center; font: 500 0.875rem/1.4 system-ui, sans-serif; color: #6b6b6b; text-align: center; padding: 1rem; }
@media (prefers-reduced-motion: reduce) { [data-part] { transition: none; } }
`

let hoja = null
function adoptarEstilos(root) {
  if ('adoptedStyleSheets' in root && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
    hoja ??= Object.assign(new CSSStyleSheet(), {})
    if (!hoja.cssRules.length) hoja.replaceSync(CSS)
    root.adoptedStyleSheets = [hoja]
  } else {
    const style = document.createElement('style')
    style.textContent = CSS
    root.append(style)
  }
}

// --- SVG preparation ---------------------------------------------------------------------------

/** Inlined SVG must be inert: drop scripts, foreign content, event handlers and JS URLs. */
function sanear(svg) {
  for (const el of svg.querySelectorAll('script, foreignObject, iframe')) el.remove()
  for (const el of [svg, ...svg.querySelectorAll('*')]) {
    for (const attr of [...el.attributes]) {
      if (/^on/i.test(attr.name) || (attr.localName === 'href' && !/^#/.test(attr.value.trim()))) el.removeAttributeNode(attr)
    }
  }
}

function parsear(texto) {
  const doc = new DOMParser().parseFromString(texto, 'image/svg+xml')
  const svg = doc.documentElement
  if (svg.localName !== 'svg' || doc.querySelector('parsererror')) throw new Error('La ilustración no es un SVG válido')
  sanear(svg)
  return document.importNode(svg, true)
}

const tituloDe = (el) => el.querySelector(':scope > title')?.textContent.trim() ?? el.dataset.part

// --- Element -----------------------------------------------------------------------------------

export class AnatomiaPlanta extends HTMLElement {
  static observedAttributes = ['especie', 'vista', 'temporada', 'seleccion', 'resaltar', 'base']

  #root
  #lienzo
  #svg = null
  #partes = new Map() // id → { id, nombre, po, els: Element[] }
  #visibles = []
  #foco = null
  #token = 0
  #pendiente = false

  constructor() {
    super()
    this.#root = this.attachShadow({ mode: 'open', delegatesFocus: false })
    adoptarEstilos(this.#root)
    this.#lienzo = document.createElement('div')
    this.#lienzo.className = 'lienzo'
    this.#lienzo.setAttribute('part', 'lienzo')
    this.#root.append(this.#lienzo)
    this.#lienzo.addEventListener('pointerover', (e) => this.#sobre(e))
    this.#lienzo.addEventListener('pointerleave', () => this.#ponerFoco(null))
    this.#lienzo.addEventListener('click', (e) => this.#clic(e))
    this.#lienzo.addEventListener('keydown', (e) => this.#tecla(e))
    this.#lienzo.addEventListener('focusin', (e) => this.#entraFoco(e))
    this.#lienzo.addEventListener('focusout', (e) => {
      if (!this.#lienzo.contains(e.relatedTarget)) this.#ponerFoco(null)
    })
  }

  // Attributes reflected as properties
  get especie() { return this.getAttribute('especie') ?? '' }
  set especie(v) { this.setAttribute('especie', v) }
  get vista() { return vistaValida(this.getAttribute('vista')) }
  set vista(v) { this.setAttribute('vista', v) }
  get temporada() { return estacionValida(this.getAttribute('temporada')) }
  set temporada(v) { this.setAttribute('temporada', v) }
  get seleccion() { return this.getAttribute('seleccion') || null }
  set seleccion(v) { v ? this.setAttribute('seleccion', v) : this.removeAttribute('seleccion') }
  get resaltar() { return lista(this.getAttribute('resaltar')) }
  set resaltar(v) { const l = lista(v); l.length ? this.setAttribute('resaltar', l.join(' ')) : this.removeAttribute('resaltar') }
  get base() { return this.getAttribute('base') ?? BASE_POR_DEFECTO }
  set base(v) { this.setAttribute('base', v) }

  /** Parts that can be seen in the current view and season, in drawing order. */
  get partes() { return this.#visibles.map(({ id, nombre, po }) => ({ id, nombre, po })) }
  /** The part under the pointer or keyboard focus. */
  get foco() { return this.#foco }

  connectedCallback() { this.#programar() }

  attributeChangedCallback(name, antes, ahora) {
    if (antes === ahora) return
    if (name === 'especie' || name === 'vista' || name === 'base') this.#programar()
    else if (name === 'temporada') this.#aplicarTemporada()
    else this.#pintar()
  }

  /** Moves keyboard focus to a part (for "skip to" lists outside the drawing). */
  enfocarParte(id) {
    this.#partes.get(id)?.els[0]?.focus({ preventScroll: true })
  }

  // Loading, batched so that setting several attributes in a row loads once
  #programar() {
    if (this.#pendiente || !this.isConnected) return
    this.#pendiente = true
    queueMicrotask(() => {
      this.#pendiente = false
      this.#cargar()
    })
  }

  async #cargar() {
    const token = ++this.#token
    const especie = this.especie
    const vista = this.vista
    if (!especie) return this.#mensaje('Elige una especie')
    if (!slugValido(especie)) return this.#fallo(especie, vista, new Error(`Especie no válida: ${especie}`))
    this.setAttribute('aria-busy', 'true')
    try {
      const texto = registradas.get(`${especie}.${vista}`) ?? await traer(rutaSvg(resolverBase(this.getAttribute('base')), especie, vista), 'text')
      if (token !== this.#token) return
      this.#montar(parsear(texto))
      this.removeAttribute('aria-busy')
      this.dispatchEvent(new CustomEvent('cargada', { detail: { especie, vista, partes: this.partes } }))
    } catch (err) {
      if (token === this.#token) this.#fallo(especie, vista, err)
    }
  }

  #fallo(especie, vista, err) {
    this.removeAttribute('aria-busy')
    this.#svg = null
    this.#partes.clear()
    this.#visibles = []
    this.#mensaje('No se pudo cargar la ilustración')
    this.dispatchEvent(new CustomEvent('errorcarga', { detail: { especie, vista, error: err } }))
  }

  #mensaje(texto) {
    const p = document.createElement('p')
    p.className = 'estado'
    p.setAttribute('part', 'estado')
    p.textContent = texto
    this.#lienzo.replaceChildren(p)
  }

  #montar(svg) {
    svg.setAttribute('part', 'svg')
    svg.setAttribute('role', 'group')
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    this.#partes.clear()
    for (const el of svg.querySelectorAll('[data-part]')) {
      const id = el.dataset.part
      const p = this.#partes.get(id) ?? { id, nombre: tituloDe(el), po: el.dataset.po ?? null, els: [] }
      p.els.push(el)
      this.#partes.set(id, p)
      el.setAttribute('role', 'button')
      el.setAttribute('aria-label', p.nombre)
    }
    this.#svg = svg
    this.#foco = null
    this.#lienzo.replaceChildren(svg)
    this.#aplicarTemporada()
  }

  #aplicarTemporada() {
    if (!this.#svg) return
    const t = this.temporada
    this.#svg.dataset.t = t
    this.#visibles = []
    for (const p of this.#partes.values()) {
      const visible = p.els.some((el) => parteVisible([...el.children].filter((c) => c.localName !== 'title').map((c) => c.getAttribute('data-temporada')), t))
      for (const el of p.els) {
        if (visible) el.setAttribute('tabindex', '0')
        else el.removeAttribute('tabindex')
        el.toggleAttribute('aria-hidden', !visible)
      }
      if (visible) this.#visibles.push(p)
    }
    if (this.#foco && !this.#visibles.some((p) => p.id === this.#foco)) this.#foco = null
    // A selected part that this season hides is let go, so nothing invisible stays selected
    if (this.seleccion && !this.#visibles.some((p) => p.id === this.seleccion)) this.removeAttribute('seleccion')
    this.#pintar()
    this.dispatchEvent(new CustomEvent('temporadacambiada', { detail: { temporada: t, partes: this.partes } }))
  }

  #pintar() {
    const estado = { foco: this.#foco, seleccion: this.seleccion, resaltar: this.resaltar }
    for (const p of this.#partes.values()) {
      const e = estadoParte(p.id, estado)
      for (const el of p.els) {
        el.dataset.estado = e
        el.setAttribute('aria-pressed', String(p.id === estado.seleccion))
      }
    }
  }

  #parteDe(target) {
    const el = target instanceof Element ? target.closest('[data-part]') : null
    if (!el || !this.#lienzo.contains(el) || !el.hasAttribute('tabindex')) return null
    return this.#partes.get(el.dataset.part) ?? null
  }

  #ponerFoco(id) {
    if (id === this.#foco) return
    const antes = this.#foco ? this.#partes.get(this.#foco) : null
    this.#foco = id
    this.#pintar()
    if (antes) this.dispatchEvent(new CustomEvent('parteleave', { detail: this.#detalle(antes) }))
    if (id) this.dispatchEvent(new CustomEvent('parteenter', { detail: this.#detalle(this.#partes.get(id)) }))
  }

  #detalle(p) {
    return { id: p.id, nombre: p.nombre, po: p.po, especie: this.especie, vista: this.vista }
  }

  #sobre(e) {
    if (e.pointerType === 'touch') return
    this.#ponerFoco(this.#parteDe(e.target)?.id ?? null)
  }

  #entraFoco(e) {
    const p = this.#parteDe(e.target)
    // Only keyboard focus highlights: a mouse click also focuses, and hover already did that
    if (p && e.target.matches(':focus-visible')) this.#ponerFoco(p.id)
  }

  #elegir(p) {
    this.seleccion = p.id === this.seleccion ? null : p.id
    this.dispatchEvent(new CustomEvent('partesel', { detail: { ...this.#detalle(p), seleccionada: this.seleccion === p.id } }))
  }

  #clic(e) {
    const p = this.#parteDe(e.target)
    if (p) this.#elegir(p)
  }

  #tecla(e) {
    const p = this.#parteDe(e.target)
    if (!p) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      this.#elegir(p)
    } else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const sig = vecino(this.#visibles.map((v) => v.id), p.id, e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1)
      this.enfocarParte(sig)
    } else if (e.key === 'Escape' && this.seleccion) {
      this.seleccion = null
      this.dispatchEvent(new CustomEvent('partesel', { detail: { ...this.#detalle(p), seleccionada: false } }))
    }
  }
}

if (!customElements.get('anatomia-planta')) customElements.define('anatomia-planta', AnatomiaPlanta)
