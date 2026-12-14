#!/usr/bin/env node
// Tiny static file server for the viewer, no dependencies.  node scripts/serve.js [port]
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.argv[2] ?? process.env.PORT ?? 8080)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.md': 'text/markdown; charset=utf-8',
}

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost')
    let file = path.join(root, decodeURIComponent(pathname))
    if (!file.startsWith(root + path.sep)) throw Object.assign(new Error('Forbidden'), { status: 403 })
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html')
    await stat(file)
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    })
    createReadStream(file).pipe(res)
  } catch (err) {
    const status = err.status ?? 404
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(status === 404 ? 'Not found' : err.message)
  }
}).listen(port, () => console.log(`Visor: http://localhost:${port}/  ·  galería: http://localhost:${port}/demo/galeria.html`))
