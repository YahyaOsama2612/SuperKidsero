const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const distDirectory = path.resolve(__dirname, 'dist')
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function sendFile(response, filePath) {
  response.writeHead(200, {
    'Content-Type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
  })
  fs.createReadStream(filePath).pipe(response)
}

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' })
    response.end()
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  } catch {
    response.writeHead(400)
    response.end('Bad request')
    return
  }

  const requestedPath = pathname.endsWith('/') ? `${pathname}index.html` : pathname
  const filePath = path.resolve(distDirectory, `.${requestedPath}`)
  if (filePath !== distDirectory && !filePath.startsWith(`${distDirectory}${path.sep}`)) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }

  fs.stat(filePath, (error, stats) => {
    if (!error && stats.isFile()) {
      if (request.method === 'HEAD') {
        response.writeHead(200, {
          'Content-Type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        })
        response.end()
      } else {
        sendFile(response, filePath)
      }
      return
    }

    if (request.headers.accept && request.headers.accept.includes('text/html')) {
      const indexPath = path.join(distDirectory, 'index.html')
      if (request.method === 'HEAD') {
        response.writeHead(200, { 'Content-Type': contentTypes['.html'] })
        response.end()
      } else {
        sendFile(response, indexPath)
      }
      return
    }

    response.writeHead(404)
    response.end('Not found')
  })
})

server.listen(process.env.PORT || 3000)
