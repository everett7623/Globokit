// 名称: 静态导出产物本地预览服务
// 描述: 面向 Next.js output: export 的 out/ 目录提供静态服务，并还原 Cloudflare Pages 的 _headers 与 404.html 行为
// 路径: Globokit/scripts/serve-out.cjs
// 作者: everettlabs
// 更新时间: 2026-12-21

const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')

const OUT_DIR = path.resolve(__dirname, '..', 'out')
const PORT = Number(process.env.PORT || 3000)
const HOST = process.env.HOST || undefined

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
}

function loadGlobalHeaders() {
  const headersPath = path.join(OUT_DIR, '_headers')
  if (!fs.existsSync(headersPath)) return {}
  const lines = fs.readFileSync(headersPath, 'utf8').split(/\r?\n/)
  const headers = {}
  let inGlobalBlock = false
  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    if (!rawLine.startsWith(' ') && !rawLine.startsWith('\t')) {
      inGlobalBlock = trimmed === '/*'
      continue
    }
    if (!inGlobalBlock) continue
    const colonIndex = trimmed.indexOf(':')
    if (colonIndex <= 0) continue
    const key = trimmed.slice(0, colonIndex).trim()
    const value = trimmed.slice(colonIndex + 1).trim()
    if (key && value) headers[key] = value
  }
  return headers
}

function isFile(filePath) {
  try {
    return fs.statSync(filePath).isFile()
  } catch {
    return false
  }
}

function resolveStaticFile(requestPathname) {
  const decoded = decodeURIComponent(requestPathname)
  const safePath = path.posix.normalize('/' + decoded).replace(/^\/+/, '')
  const basePath = path.resolve(OUT_DIR, safePath)
  if (!basePath.startsWith(OUT_DIR)) return null

  if (!safePath) {
    const indexPath = path.join(OUT_DIR, 'index.html')
    return isFile(indexPath) ? indexPath : null
  }
  if (isFile(basePath)) return basePath
  if (isFile(basePath + '.html')) return basePath + '.html'
  const nestedIndex = path.join(basePath, 'index.html')
  if (isFile(nestedIndex)) return nestedIndex

  // 兼容 Windows 下 Next.js 16 静态导出将 __next.a.b.txt 输出为 __next.a/b.txt 子目录的情况
  const fileName = path.posix.basename(safePath)
  if (fileName.startsWith('__next.') && fileName.endsWith('.txt')) {
    const dirPart = path.posix.dirname(safePath)
    const inner = fileName.slice('__next.'.length, -'.txt'.length)
    const segments = inner.split('.')
    if (segments.length >= 2) {
      const candidateRel = path.posix.join(
        dirPart === '.' ? '' : dirPart,
        '__next.' + segments[0],
        ...segments.slice(1, -1),
        segments[segments.length - 1] + '.txt'
      )
      const candidatePath = path.resolve(OUT_DIR, candidateRel)
      if (candidatePath.startsWith(OUT_DIR) && isFile(candidatePath)) return candidatePath
    }
  }
  return null
}

function sendFile(req, res, statusCode, filePath, globalHeaders) {
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'
  const body = fs.readFileSync(filePath)
  res.writeHead(statusCode, {
    ...globalHeaders,
    'Content-Type': contentType,
    'Content-Length': body.length,
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  res.end(body)
}

if (!fs.existsSync(OUT_DIR)) {
  console.error('静态导出目录不存在，请先执行 npm run build：' + OUT_DIR)
  process.exit(1)
}

const globalHeaders = loadGlobalHeaders()
const notFoundPath = path.join(OUT_DIR, '404.html')

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  let filePath = null
  try {
    filePath = resolveStaticFile(url.pathname)
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Bad Request')
    return
  }

  if (filePath) {
    sendFile(req, res, 200, filePath, globalHeaders)
    return
  }

  if (isFile(notFoundPath)) {
    sendFile(req, res, 404, notFoundPath, globalHeaders)
    return
  }

  res.writeHead(404, { ...globalHeaders, 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('404 Not Found')
})

const onListening = () => {
  console.log(`Static preview server ready at http://${HOST || 'localhost'}:${PORT} (serving out/)`)
}

server.keepAliveTimeout = 60_000
server.headersTimeout = 65_000

if (HOST) {
  server.listen(PORT, HOST, onListening)
} else {
  server.listen(PORT, onListening)
}
