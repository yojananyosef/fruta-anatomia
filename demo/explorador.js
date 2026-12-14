// Explorer page around <anatomia-planta>. Everything loaded from JSON is set with textContent.

import { cargarContenido, cargarManifiesto } from '../src/anatomia-planta.js'

const BASE = new URL('../assets/', import.meta.url).href
const $ = (id) => document.getElementById(id)
const lamina = $('lamina')
lamina.base = BASE

// --- Sound: short synthesised sounds, like tapping paper and wood ----------------------------

const sonido = (() => {
  let ctx = null
  let activo = true
  try { activo = localStorage.getItem('fa-sonido') !== 'no' } catch {}
  const ruido = (c) => {
    const b = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate)
    const d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    return b
  }
  let buffer = null
  const listo = () => {
    if (!activo) return null
    try {
      ctx ??= new AudioContext()
      if (ctx.state === 'suspended') ctx.resume()
      buffer ??= ruido(ctx)
      return ctx
    } catch { return null }
  }
  // Filtered noise burst: paper, leaves
  const roce = (c, { f = 2400, q = 0.8, dur = 0.06, vol = 0.05, barrido = 1 } = {}) => {
    const s = c.createBufferSource()
    s.buffer = buffer
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = q
    bp.frequency.setValueAtTime(f, c.currentTime)
    bp.frequency.exponentialRampToValueAtTime(f * barrido, c.currentTime + dur)
    const g = c.createGain()
    g.gain.setValueAtTime(vol, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur)
    s.connect(bp).connect(g).connect(c.destination)
    s.start()
    s.stop(c.currentTime + dur + 0.02)
  }
  // Damped tone: a wooden knock
  const golpe = (c, { f = 420, dur = 0.12, vol = 0.12, tipo = 'triangle' } = {}) => {
    const o = c.createOscillator()
    o.type = tipo
    o.frequency.setValueAtTime(f, c.currentTime)
    o.frequency.exponentialRampToValueAtTime(f * 0.6, c.currentTime + dur)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, c.currentTime)
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur)
    o.connect(g).connect(c.destination)
    o.start()
    o.stop(c.currentTime + dur + 0.02)
  }
  let ultimo = 0
  return {
    get activo() { return activo },
    set activo(v) {
      activo = v
      try { localStorage.setItem('fa-sonido', v ? 'si' : 'no') } catch {}
    },
    // Only after the person has interacted: browsers block audio before that
    despertar() { listo() },
    sobre() {
      const now = performance.now()
      if (now - ultimo < 45 || !ctx) return
      ultimo = now
      const c = listo()
      if (c) roce(c, { f: 3200 + Math.random() * 600, dur: 0.035, vol: 0.025 })
    },
    elegir() {
      const c = listo()
      if (!c) return
      golpe(c, { f: 520, dur: 0.11, vol: 0.09 })
      roce(c, { f: 1800, dur: 0.05, vol: 0.03 })
    },
    soltar() {
      const c = listo()
      if (c) golpe(c, { f: 330, dur: 0.08, vol: 0.06 })
    },
    hoja() {
      const c = listo()
      if (c) roce(c, { f: 900, q: 0.6, dur: 0.22, vol: 0.06, barrido: 3 })
    },
    estacion() {
      const c = listo()
      if (!c) return
      roce(c, { f: 1400, q: 1.4, dur: 0.14, vol: 0.04, barrido: 0.5 })
    },
  }
})()

// --- State ------------------------------------------------------------------------------------

let manifiesto
let orden = []
let contenido
let especie = null
let pestana = 'que'
let parteFoco = null

const especieActual = () => manifiesto.especies.find((e) => e.slug === especie)

function textoEspecie() {
  const e = contenido.especies[especie]
  const filas = [
    ['Nombre científico', e.cientifico],
    ['Familia', e.familia],
    ['Grupo', e.grupo],
    ['Tipo de fruto', e.tipoFruto],
    ['Lo que comes', e.comestible],
    ['Polinización', e.polinizacion],
  ]
  const dl = document.createElement('dl')
  for (const [k, v] of filas) {
    const dt = document.createElement('dt')
    dt.textContent = k
    const dd = document.createElement('dd')
    dd.textContent = v
    if (k === 'Nombre científico') dd.style.fontStyle = 'italic'
    dl.append(dt, dd)
  }
  const nota = document.createElement('p')
  nota.textContent = e.nota
  nota.style.marginTop = '1em'
  return [dl, nota]
}

// --- Rendering ----------------------------------------------------------------------------------

function pintarFicha() {
  const e = contenido.especies[especie]
  const id = parteFoco ?? lamina.seleccion
  const p = id ? e.partes[id] : null
  const ruta = $('ruta')
  ruta.replaceChildren(document.createTextNode(`${e.nombre} · `), Object.assign(document.createElement('i'), { textContent: e.cientifico }))
  $('titulo').textContent = p ? p.nombre : e.nombre
  $('po').textContent = p ? `${p.po}  Plant Ontology` : ''
  for (const b of $('pestanas').querySelectorAll('.pestana')) {
    b.hidden = !p && b.dataset.p !== 'especie'
  }
  const activa = p ? pestana : 'especie'
  for (const b of $('pestanas').querySelectorAll('.pestana')) {
    b.setAttribute('aria-selected', String(b.dataset.p === activa))
    b.tabIndex = b.dataset.p === activa ? 0 : -1
  }
  const panel = $('panel')
  panel.setAttribute('aria-labelledby', `p-${activa}`)
  if (activa === 'especie') {
    panel.replaceChildren(...textoEspecie())
    if (!p) {
      const ayuda = document.createElement('p')
      ayuda.textContent = 'Toca o pasa el cursor sobre la ilustración, o elige una parte de la lista, para ver qué es, para qué sirve y cómo manejarla.'
      ayuda.style.color = 'var(--suave)'
      panel.prepend(ayuda)
    }
  } else {
    const t = document.createElement('p')
    t.textContent = p[activa]
    panel.replaceChildren(t)
  }
  const dato = $('dato')
  dato.hidden = !(p && p.dato)
  dato.textContent = p?.dato ?? ''
}

function pintarPartes() {
  const ul = $('partes')
  const sel = lamina.seleccion
  ul.replaceChildren(...lamina.partes.map((p) => {
    const li = document.createElement('li')
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = p.nombre
    b.dataset.id = p.id
    b.setAttribute('aria-pressed', String(p.id === sel))
    b.classList.toggle('foco', p.id === parteFoco)
    li.append(b)
    return li
  }))
}

function pintarVistas() {
  const sp = especieActual()
  for (const b of $('vistas').querySelectorAll('button')) {
    const v = b.dataset.vista
    b.textContent = sp.nombresVista[v]
    b.setAttribute('aria-selected', String(lamina.vista === v))
    b.tabIndex = lamina.vista === v ? 0 : -1
  }
  const conTemporada = lamina.vista === 'planta' && sp.estaciones.length > 1
  $('bloque-temporada').hidden = !conTemporada
  const tit = { planta: 'Planta completa · corte del suelo', flor: 'Flor en corte longitudinal', fruto: `${sp.nombresVista.fruto} en corte` }
  $('pie').textContent = tit[lamina.vista]
}

function pintarTemporadas() {
  const sp = especieActual()
  const cont = $('temporadas')
  cont.replaceChildren(...manifiesto.estaciones.filter((t) => sp.estaciones.includes(t.id)).map((t) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'pill'
    b.setAttribute('role', 'radio')
    b.dataset.t = t.id
    b.textContent = t.nombre
    b.setAttribute('aria-checked', String(lamina.temporada === t.id))
    b.tabIndex = lamina.temporada === t.id ? 0 : -1
    return b
  }))
}

function elegirEspecie(slug, { sonar = true } = {}) {
  const sp = manifiesto.especies.find((e) => e.slug === slug) ?? manifiesto.especies[0]
  especie = sp.slug
  $('especie').value = sp.slug
  parteFoco = null
  lamina.seleccion = null
  if (!sp.estaciones.includes(lamina.temporada)) lamina.temporada = sp.estaciones[0]
  lamina.especie = sp.slug
  if (location.hash.slice(1) !== sp.slug) history.replaceState(null, '', `#${sp.slug}`)
  pintarVistas()
  pintarTemporadas()
  pintarFicha()
  if (sonar) sonido.hoja()
}

// --- Events ------------------------------------------------------------------------------------

lamina.addEventListener('cargada', () => { pintarPartes(); pintarFicha() })
lamina.addEventListener('temporadacambiada', () => { pintarPartes(); pintarFicha() })
lamina.addEventListener('errorcarga', () => { $('partes').replaceChildren() })
lamina.addEventListener('parteenter', (e) => {
  parteFoco = e.detail.id
  sonido.sobre()
  pintarFicha()
  for (const b of $('partes').querySelectorAll('button')) b.classList.toggle('foco', b.dataset.id === parteFoco)
})
lamina.addEventListener('parteleave', (e) => {
  if (parteFoco === e.detail.id) parteFoco = null
  pintarFicha()
  for (const b of $('partes').querySelectorAll('button')) b.classList.remove('foco')
})
lamina.addEventListener('partesel', (e) => {
  e.detail.seleccionada ? sonido.elegir() : sonido.soltar()
  if (e.detail.seleccionada && pestana === 'especie') pestana = 'que'
  pintarPartes()
  pintarFicha()
})

$('partes').addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  sonido.despertar()
  const id = b.dataset.id
  const elegida = lamina.seleccion !== id
  lamina.seleccion = elegida ? id : null
  if (elegida && pestana === 'especie') pestana = 'que'
  elegida ? sonido.elegir() : sonido.soltar()
  pintarPartes()
  pintarFicha()
})
$('partes').addEventListener('pointerover', (e) => {
  const b = e.target.closest('button')
  if (!b || e.pointerType === 'touch') return
  lamina.resaltar = b.dataset.id
})
$('partes').addEventListener('pointerout', (e) => {
  if (e.target.closest('button')) lamina.resaltar = null
})

$('vistas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-vista]')
  if (!b || lamina.vista === b.dataset.vista) return
  sonido.despertar()
  lamina.seleccion = null
  parteFoco = null
  lamina.vista = b.dataset.vista
  sonido.hoja()
  pintarVistas()
  pintarFicha()
})
$('temporadas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-t]')
  if (!b) return
  sonido.despertar()
  lamina.temporada = b.dataset.t
  sonido.estacion()
  pintarTemporadas()
})

// Arrow keys inside each group of tabs or radios
for (const grupo of [$('vistas'), $('temporadas'), $('pestanas')]) {
  grupo.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    const items = [...grupo.querySelectorAll('button:not([hidden])')]
    const i = items.indexOf(document.activeElement)
    if (i === -1) return
    e.preventDefault()
    const sig = items[(i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length]
    sig.focus()
    sig.click()
  })
}

$('pestanas').addEventListener('click', (e) => {
  const b = e.target.closest('.pestana')
  if (!b) return
  pestana = b.dataset.p
  sonido.despertar()
  sonido.estacion()
  pintarFicha()
})

$('especie').addEventListener('change', (e) => { sonido.despertar(); elegirEspecie(e.target.value) })
const mover = (paso) => {
  sonido.despertar()
  const i = orden.indexOf(especie)
  elegirEspecie(orden[(i + paso + orden.length) % orden.length])
}
$('anterior').addEventListener('click', () => mover(-1))
$('siguiente').addEventListener('click', () => mover(1))

const botonSonido = $('sonido')
botonSonido.setAttribute('aria-pressed', String(sonido.activo))
botonSonido.addEventListener('click', () => {
  sonido.activo = !sonido.activo
  botonSonido.setAttribute('aria-pressed', String(sonido.activo))
  if (sonido.activo) { sonido.despertar(); sonido.elegir() }
})
document.addEventListener('pointerdown', () => sonido.despertar(), { once: true })
addEventListener('hashchange', () => {
  const slug = location.hash.slice(1)
  if (slug && slug !== especie) elegirEspecie(slug, { sonar: false })
})

// --- Start -------------------------------------------------------------------------------------

;[manifiesto, contenido] = await Promise.all([cargarManifiesto(BASE), cargarContenido(BASE)])
{
  const sel = $('especie')
  const grupos = new Map()
  for (const e of manifiesto.especies) {
    if (!grupos.has(e.grupoGF)) grupos.set(e.grupoGF, [])
    grupos.get(e.grupoGF).push(e)
  }
  for (const [nombre, lista] of grupos) {
    const og = document.createElement('optgroup')
    og.label = nombre
    for (const e of lista) { og.append(new Option(e.nombre, e.slug)); orden.push(e.slug) }
    sel.append(og)
  }
}
elegirEspecie(location.hash.slice(1) || 'duraznero', { sonar: false })
lamina.temporada = 'verano'
pintarTemporadas()
