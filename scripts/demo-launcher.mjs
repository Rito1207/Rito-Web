import { fork } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { demoPorts } from '../demoPorts.js'

export function demoLauncher() {
  const running = new Map()
  function start(name) {
    if (running.has(name)) return running.get(name).ready
    const script = name === 'hi-crush-app' ? './mobile/start.mjs' : './run-demo.mjs'
    const child = fork(fileURLToPath(new URL(script, import.meta.url)), [name], { execArgv: [] })
    const ready = new Promise((resolve, reject) => {
      const timer = setTimeout(() => { reject(new Error('timeout')); child.kill() }, 60000)
      child.on('message', message => {
        if (message === 'ready') { clearTimeout(timer); resolve() }
        if (name === 'hi-crush-app' && message?.urls) { clearTimeout(timer); resolve(message) }
      })
      function ended() {
        clearTimeout(timer)
        running.delete(name)
        reject(new Error('startup'))
      }
      child.once('exit', ended)
      child.once('error', ended)
    })
    running.set(name, { child, ready })
    return ready
  }
  return {
    name: 'rito-local-demos',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (/^\/demos\/hi-crush-app\/(?:[\w/-]*)(?:\?.*)?$/.test(req.url) && req.headers.accept?.includes('text/html')) {
          req.url = '/demos/hi-crush-app/index.html'
        }
        next()
      })
      server.httpServer?.once('close', () => {
        for (const { child } of running.values()) child.kill()
      })
      server.middlewares.use('/__rito/demo', async (req, res) => {
        const name = req.url.slice(1)
        const host = req.headers.host
        if (req.method !== 'POST' || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
            req.headers.origin !== 'http://' + host || !Object.hasOwn(demoPorts, name)) {
          res.writeHead(403).end()
          return
        }
        try {
          const details = await start(name)
          if (details) res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify(details))
          else res.writeHead(204).end()
        } catch {
          res.writeHead(503).end()
        }
      })
    }
  }
}
