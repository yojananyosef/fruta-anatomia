# fruta-anatomia

Láminas anatómicas interactivas de 30 frutales y la papa, y `<anatomia-planta>`, un componente
web sin dependencias para explorarlas.

**Visor en línea: https://yojananyosef.github.io/fruta-anatomia/**

Cada especie tiene tres láminas:

- **Planta**: la planta completa con el suelo en corte (raíces, tronco, injerto, ramas, dardos,
  chupones, brotes, yemas, hojas, flores y frutos) en cuatro temporadas: invierno, floración,
  verano y otoño. En invierno se ve la estructura que se poda.
- **Flor**: la flor en corte longitudinal según su tipo: perígina (carozos), epígina (pomáceas,
  granado), hipógina (cítricos, palto, olivo, vid con caliptra, kiwi, caqui, papa), con muchos
  pistilos (frutilla, frambueso, mora, chirimoyo), urceolada colgante (arándano), amentos y flor
  femenina (nogal, avellano) o el sicono (higuera).
- **Fruto**: el fruto en corte: drupa, pomo, hesperidio, bayas, balausta, sincarpo, polidrupa,
  eterio, frutos secos, sicono o tubérculo.

Cada parte trae su nombre, su identificador de la [Plant Ontology](https://planteome.org/) y tres
textos: qué es, para qué sirve y qué hacer con ella en el huerto, con variantes por grupo (por
ejemplo, «ramilletes de mayo» en los carozos y «dardos» en las pomáceas).

Todo es propio: las ilustraciones salen de un generador determinista en `generador/`, sin material
de terceros.

## Contenido

- [Tres formas de usarlo](#tres-formas-de-usarlo)
- [1. Como catálogo de datos e imágenes](#1-como-catálogo-de-datos-e-imágenes)
- [2. Como componente web](#2-como-componente-web)
- [3. Como visor incrustado](#3-como-visor-incrustado)
- [Integración con Next.js](#integración-con-nextjs)
- [Especies](#especies)
- [Partes](#partes)
- [Desarrollo](#desarrollo)

## Tres formas de usarlo

| Necesitas | Usa | Desde |
|---|---|---|
| Datos de especies y partes, o las láminas como imágenes | `assets/manifest.json`, `assets/contenido.json`, `assets/svg/*.svg` | Pages, jsDelivr o el repo |
| Una lámina interactiva dentro de tu página | `<anatomia-planta>` (`src/anatomia-planta.js`) | jsDelivr, npm desde GitHub o copiando `src/` y `assets/` |
| El explorador completo, sin programar | El visor (`index.html`) | Un `<iframe>` o un enlace |

Las rutas base que sirven en todos los ejemplos:

- GitHub Pages: `https://yojananyosef.github.io/fruta-anatomia/`
- jsDelivr (CDN, con versión fija): `https://cdn.jsdelivr.net/gh/yojananyosef/fruta-anatomia@v0.1.1/`

## 1. Como catálogo de datos e imágenes

### Las láminas como imágenes

Cada lámina es un SVG autónomo en `assets/svg/<slug>.<vista>.svg`, con `vista` igual a `planta`,
`flor` o `fruto`:

```html
<img src="https://yojananyosef.github.io/fruta-anatomia/assets/svg/cerezo.fruto.svg"
     alt="Cerezo: fruto en corte" width="300" height="300">
```

Como `<img>` la lámina de planta muestra las cuatro temporadas superpuestas. Para ver una sola
temporada usa el componente, o incrusta el SVG en la página y oculta las otras con CSS:

```css
/* solo invierno */
[data-temporada]:not([data-temporada~="invierno"]) { display: none; }
```

Dentro de cada SVG, cada parte es un grupo con id, código de la Plant Ontology y título:

```xml
<g data-part="endocarpo" data-po="PO:0009086"><title>Hueso (endocarpo)</title> … </g>
```

### `assets/manifest.json`: qué hay

```jsonc
{
  "vistas": ["planta", "flor", "fruto"],
  "estaciones": [{ "id": "invierno", "nombre": "Invierno (reposo)" }, …],
  "especies": [{
    "slug": "cerezo", "nombre": "Cerezo", "cientifico": "Prunus avium",
    "familia": "Rosáceas", "grupo": "carozo", "grupoGF": "Carozo",
    "estaciones": ["invierno", "floracion", "verano", "otono"],
    "vistas": { "planta": ["raices", "tronco", …], "flor": […], "fruto": […] },
    "nombresVista": { "planta": "Planta", "flor": "Flor", "fruto": "Fruto" }
  }, …]
}
```

### `assets/contenido.json`: qué dice cada parte

```jsonc
{
  "especies": {
    "cerezo": {
      "nombre": "Cerezo", "cientifico": "Prunus avium", "familia": "Rosáceas", "grupo": "Carozo",
      "tipoFruto": "Drupa", "comestible": "El mesocarpo (pulpa).",
      "polinizacion": "…", "nota": "…",
      "partes": {
        "dardos": { "id": "dardos", "nombre": "Ramilletes de mayo", "po": "PO:0004701",
                    "que": "…", "funcion": "…", "huerto": "…", "dato": "…" | null }
      }
    }
  }
}
```

Los textos ya vienen ajustados a cada especie: el nombre y los consejos de una parte cambian según
su grupo.

### Ejemplo: ficha de especie sin el componente

```js
const BASE = 'https://cdn.jsdelivr.net/gh/yojananyosef/fruta-anatomia@v0.1.1/assets/'
const contenido = await (await fetch(BASE + 'contenido.json')).json()

const e = contenido.especies['palto']
console.log(e.cientifico, '·', e.polinizacion)
for (const p of Object.values(e.partes)) console.log(p.nombre, '→', p.huerto)
```

Desde Node también puedes importar el generador y obtener los datos sin JSON intermedio:

```js
import { ESPECIES } from './generador/especies.js'
import { PARTES, contenidoParte } from './generador/partes.js'
```

## 2. Como componente web

### Instalación

Por CDN, sin instalar nada. Las láminas se buscan junto al módulo, así que no necesitas `base`:

```html
<script type="module"
  src="https://cdn.jsdelivr.net/gh/yojananyosef/fruta-anatomia@v0.1.1/src/anatomia-planta.js"></script>

<anatomia-planta especie="cerezo" vista="planta" temporada="invierno"></anatomia-planta>
```

Con npm, directo desde GitHub:

```sh
npm install github:yojananyosef/fruta-anatomia#v0.1.1
```

```js
import 'fruta-anatomia'                       // registra <anatomia-planta>
import { lista, rutaSvg } from 'fruta-anatomia/core'
```

Si tu empaquetador mueve el módulo, sirve `assets/` como archivos estáticos e indica la ruta con
`base="/ruta/a/assets/"`.

O copiando: `src/` y `assets/` en la misma carpeta de tu sitio, y el componente encuentra las
láminas por sí solo.

### Atributos y propiedades

| Atributo | Valores | |
|---|---|---|
| `especie` | slug (ver [Especies](#especies)) | Especie a dibujar. |
| `vista` | `planta`, `flor`, `fruto` | Lámina. Por defecto `planta`. |
| `temporada` | `invierno`, `floracion`, `verano`, `otono` | Qué se ve en la planta. Por defecto `verano`. |
| `seleccion` | id de parte (ver [Partes](#partes)) | Parte elegida: el resto se atenúa. |
| `resaltar` | ids separados por espacio o coma | Resalta varias partes sin elegirlas. |
| `base` | URL | Carpeta `assets/`. Por defecto, `../assets/` relativo al módulo. |

Todos existen también como propiedades (`lamina.temporada = 'otono'`). Además:

- `partes` (solo lectura): las partes visibles en la vista y temporada actual, como `{ id, nombre, po }`.
- `foco` (solo lectura): la parte bajo el cursor o el foco del teclado.
- `enfocarParte(id)`: lleva el foco del teclado a una parte, útil desde una lista externa.

Si eliges una parte que la temporada oculta (los frutos en invierno), se suelta sola.

### Eventos

| Evento | `detail` |
|---|---|
| `cargada` | `{ especie, vista, partes }` |
| `parteenter` / `parteleave` | `{ id, nombre, po, especie, vista }` |
| `partesel` | lo mismo, más `seleccionada` (`true` al elegir, `false` al soltar) |
| `temporadacambiada` | `{ temporada, partes }` |
| `errorcarga` | `{ especie, vista, error }` |

```js
const lamina = document.querySelector('anatomia-planta')
const { cargarContenido } = await import('https://cdn.jsdelivr.net/gh/yojananyosef/fruta-anatomia@v0.1.1/src/anatomia-planta.js')
const contenido = await cargarContenido()

lamina.addEventListener('partesel', (e) => {
  if (!e.detail.seleccionada) return
  const p = contenido.especies[e.detail.especie].partes[e.detail.id]
  document.querySelector('#ficha').textContent = `${p.nombre}: ${p.huerto}`
})
```

### Funciones exportadas

```js
import {
  cargarManifiesto,      // (base?) → manifest.json
  cargarContenido,       // (base?) → contenido.json
  registrarIlustracion,  // (especie, vista, svgTexto) entrega una lámina sin pedirla por red
  AnatomiaPlanta,        // la clase del elemento
} from './src/anatomia-planta.js'
```

`registrarIlustracion` sirve para páginas sin red o para empaquetar láminas dentro de tu código.

### Estilos

| Variable CSS | Por defecto | |
|---|---|---|
| `--ap-atenuada` | `0.22` | Opacidad de las partes atenuadas. |
| `--ap-transicion` | `180ms` | Duración del cambio de estado. |
| `--ap-foco` | `#0a7d3e` | Contorno del foco de teclado. |
| `--ap-fondo` | `transparent` | Fondo de la lámina. |

El componente ocupa el tamaño que le des. Las láminas de planta son 5:6 y las de flor y fruto,
cuadradas:

```css
anatomia-planta { width: 100%; aspect-ratio: 5 / 6; }
anatomia-planta[vista=flor], anatomia-planta[vista=fruto] { aspect-ratio: 1; }
anatomia-planta::part(svg) { filter: saturate(0.9); }
```

### Accesibilidad

Cada parte visible es un botón con nombre accesible. Tab entra a la lámina, las flechas recorren
las partes, Enter o Espacio eligen y Esc suelta. Nada depende solo del hover: en pantallas táctiles
se toca. Respeta `prefers-reduced-motion`. Conviene acompañar la lámina con una lista de partes
(`lamina.partes`), como hace el visor.

### Seguridad y CSP

El componente no usa scripts ni estilos en línea: se estiliza con una hoja construida
(`adoptedStyleSheets`) y las láminas usan atributos de presentación, no `style=""`. Funciona con
`script-src 'self'; style-src 'self'`. Antes de insertar un SVG le quita scripts, `foreignObject`,
manejadores `on*` y enlaces externos, y solo acepta slugs con letras minúsculas, números y guiones.

## 3. Como visor incrustado

El visor completo acepta la especie en el hash:

```html
<iframe src="https://yojananyosef.github.io/fruta-anatomia/#palto"
        title="Anatomía del palto" width="100%" height="900" loading="lazy"></iframe>
```

O enlázalo: `https://yojananyosef.github.io/fruta-anatomia/#nispero-japones`.

## Integración con Next.js

Los slugs coinciden con los de gardenfoodv2 (`/especies/<slug>`). Copia `src/` a `lib/anatomia/`
(lo empaqueta Next) y `assets/` a `public/anatomia/` (se sirve tal cual), y carga el módulo solo en
el cliente:

```tsx
'use client'
import { useEffect } from 'react'

export function Anatomia({ especie }: { especie: string }) {
  useEffect(() => { import('@/lib/anatomia/anatomia-planta.js') }, [])
  return <anatomia-planta especie={especie} base="/anatomia/assets/" />
}
```

Dentro del paquete `import.meta.url` ya no apunta a `assets/`, por eso `base` es obligatorio ahí.
Con React 19 los eventos personalizados se escuchan con `onpartesel` en minúsculas o con
`addEventListener` sobre una `ref`. Para TypeScript, declara el elemento:

```ts
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'anatomia-planta': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        especie?: string; vista?: 'planta' | 'flor' | 'fruto'
        temporada?: 'invierno' | 'floracion' | 'verano' | 'otono'
        seleccion?: string; resaltar?: string; base?: string
      }
    }
  }
}
```

## Especies

| Slug | Especie | Nombre científico | Grupo | Fruto |
|---|---|---|---|---|
| `duraznero` | Duraznero | *Prunus persica* | Carozo | Drupa |
| `nectarino` | Nectarino | *Prunus persica var. nucipersica* | Carozo | Drupa de piel lisa |
| `damasco` | Damasco | *Prunus armeniaca* | Carozo | Drupa |
| `ciruelo` | Ciruelo | *Prunus domestica y P. salicina* | Carozo | Drupa |
| `cerezo` | Cerezo | *Prunus avium* | Carozo | Drupa |
| `almendro` | Almendro | *Prunus dulcis* | Fruto seco | Drupa de mesocarpo seco |
| `manzano` | Manzano | *Malus domestica* | Pomácea | Pomo (falso fruto) |
| `peral` | Peral | *Pyrus communis* | Pomácea | Pomo (falso fruto) |
| `membrillo` | Membrillo | *Cydonia oblonga* | Pomácea | Pomo |
| `nispero-japones` | Níspero | *Eriobotrya japonica* | Pomácea | Pomo |
| `limonero` | Limonero | *Citrus × limon* | Cítrico | Hesperidio |
| `naranjo` | Naranjo | *Citrus × sinensis* | Cítrico | Hesperidio |
| `mandarino` | Mandarino | *Citrus reticulata* | Cítrico | Hesperidio |
| `pomelo` | Pomelo | *Citrus × paradisi* | Cítrico | Hesperidio |
| `palto` | Palto | *Persea americana* | Subtropical | Baya de una semilla |
| `olivo` | Olivo | *Olea europaea* | Otros | Drupa |
| `nogal` | Nogal | *Juglans regia* | Fruto seco | Drupa seca (trima) |
| `avellano-europeo` | Avellano europeo | *Corylus avellana* | Fruto seco | Nuez (aquenio con involucro) |
| `higuera` | Higuera | *Ficus carica* | Otros | Sicono (infrutescencia) |
| `granado` | Granado | *Punica granatum* | Otros | Balausta |
| `caqui` | Caqui | *Diospyros kaki* | Otros | Baya |
| `chirimoya` | Chirimoyo | *Annona cherimola* | Subtropical | Sincarpo (muchos carpelos fusionados) |
| `lucuma` | Lúcumo | *Pouteria lucuma* | Subtropical | Baya |
| `papayo-chileno` | Papayo chileno | *Vasconcellea pubescens* | Subtropical | Baya de cinco lados |
| `vid` | Vid | *Vitis vinifera* | Enredaderas | Baya, en racimos |
| `kiwi` | Kiwi | *Actinidia chinensis var. deliciosa* | Enredaderas | Baya |
| `arandano` | Arándano | *Vaccinium corymbosum* | Berries | Baya |
| `frambuesa` | Frambueso | *Rubus idaeus* | Berries | Polidrupa (agregado de drupéolas) |
| `mora` | Mora | *Rubus spp. (zarzamora cultivada)* | Berries | Polidrupa (agregado de drupéolas) |
| `frutilla` | Frutilla | *Fragaria × ananassa* | Berries | Eterio (receptáculo carnoso con aquenios) |
| `papa` | Papa | *Solanum tuberosum* | Hortaliza | Baya (no comestible); se cultiva por el tubérculo |
## Partes

Los nombres de esta tabla son los generales: algunas partes cambian de nombre según la especie o el
grupo (por ejemplo, `dardos` es «Ramilletes de mayo» en los carozos y `brotes` es «Sarmientos» en
la vid). El nombre definitivo está en `contenido.json` y en el `<title>` de cada SVG.

<details>
<summary>Las 65 partes</summary>

| id | Nombre | Plant Ontology | Vista |
|---|---|---|---|
| `raices` | Raíces | PO:0009005 | planta |
| `injerto` | Unión de injerto | null | planta |
| `tronco` | Tronco | PO:0009047 | planta |
| `ramas` | Ramas estructurales | PO:0025073 | planta |
| `brotes` | Brotes del año | PO:0004702 | planta |
| `dardos` | Dardos y ramilletes | PO:0004701 | planta |
| `chupones` | Chupones | PO:0004702 | planta |
| `yemas` | Yemas | PO:0000055 | planta, flor |
| `hojas` | Hojas | PO:0025034 | planta |
| `flores` | Flores | PO:0009046 | planta |
| `frutos` | Frutos | PO:0009001 | planta |
| `amentos` | Amentos | PO:0009049 | planta, flor |
| `racimos` | Racimos | PO:0006342 | planta |
| `zarcillos` | Zarcillos | null | planta |
| `canas` | Cañas | PO:0009047 | planta |
| `corona` | Corona | PO:0009047 | planta |
| `estolones` | Estolones | PO:0003024 | planta, fruto |
| `tallos` | Tallos | PO:0009047 | planta |
| `tuberculos` | Tubérculos | PO:0025522 | planta |
| `pedicelo` | Pedicelo | PO:0030112 | flor |
| `receptaculo` | Receptáculo | PO:0009064 | flor |
| `hipanto` | Hipanto | PO:0009065 | flor |
| `sepalos` | Sépalos | PO:0009031 | flor |
| `petalos` | Pétalos | PO:0009032 | flor |
| `anteras` | Anteras | PO:0009066 | flor |
| `filamentos` | Filamentos | PO:0009067 | flor |
| `estigma` | Estigma | PO:0009073 | flor |
| `estilo` | Estilo | PO:0009074 | flor |
| `ovario` | Ovario | PO:0009072 | flor |
| `ovulos` | Óvulos | PO:0020003 | flor |
| `nectario` | Nectario | PO:0009035 | flor |
| `pedunculo` | Pedúnculo | PO:0030112 | fruto, flor |
| `exocarpo` | Piel (exocarpo) | PO:0009085 | fruto |
| `mesocarpo` | Pulpa (mesocarpo) | PO:0009087 | fruto |
| `endocarpo` | Hueso (endocarpo) | PO:0009086 | fruto |
| `semilla` | Semilla | PO:0009010 | fruto |
| `tegumento` | Tegumento | PO:0009088 | fruto |
| `embrion` | Embrión | PO:0009009 | fruto |
| `hipanto_fruto` | Pulpa (hipanto) | PO:0009065 | fruto |
| `corazon` | Corazón (carpelos) | PO:0009086 | fruto |
| `caliz` | Restos del cáliz | PO:0009060 | fruto |
| `haces` | Haces vasculares | null | fruto |
| `flavedo` | Flavedo | PO:0009085 | fruto |
| `albedo` | Albedo | PO:0009087 | fruto |
| `gajos` | Gajos | PO:0009086 | fruto |
| `vesiculas` | Vesículas de jugo | PO:0006013 | fruto |
| `columela` | Eje central | null | fruto |
| `pulpa` | Pulpa | PO:0009087 | fruto |
| `arilos` | Arilos | PO:0009090 | fruto |
| `membranas` | Membranas | null | fruto |
| `corteza_fruto` | Corteza | PO:0009084 | fruto |
| `aquenios` | Aquenios | PO:0030107 | fruto |
| `receptaculo_fruto` | Receptáculo carnoso | PO:0009064 | fruto |
| `drupeolas` | Drupéolas | PO:0030103 | fruto |
| `ruezno` | Ruezno | null | fruto |
| `cascara` | Cáscara | PO:0009086 | fruto |
| `involucro` | Involucro | null | fruto |
| `ostiolo` | Ostiolo | null | flor, fruto |
| `flores_internas` | Flores internas | PO:0009046 | flor, fruto |
| `pared_sicono` | Pared del sicono | null | flor, fruto |
| `peridermis` | Piel (peridermis) | PO:0005046 | fruto |
| `ojos` | Ojos (yemas) | PO:0025042 | fruto |
| `corteza_tuberculo` | Corteza | null | fruto |
| `anillo_vascular` | Anillo vascular | null | fruto |
| `medula` | Médula | null | fruto |
</details>

## Desarrollo

```sh
npm run build   # regenera assets/ desde generador/
npm run check   # falla si assets/ no está al día
npm test        # pruebas (node:test)
npm start       # http://localhost:8080/ (visor) y /demo/galeria.html (revisión de láminas)
```

```
generador/   especies.js (botánica y parámetros de dibujo), partes.js (textos), plantas.js,
             flores.js, frutos.js, iconos.js, svg.js, build.js
src/         anatomia-planta.js (componente), core.js (funciones puras)
assets/      svg/, manifest.json, contenido.json (generados: no se editan a mano)
index.html   visor, publicado en GitHub Pages; demo/ tiene su JS, CSS y la galería
```

Para agregar una especie, añade su entrada en `generador/especies.js` y ejecuta `npm run build`.
Las láminas son deterministas: el mismo código produce los mismos archivos, y las pruebas fallan
si `assets/` queda desactualizado.

## Licencia

Apache 2.0.
