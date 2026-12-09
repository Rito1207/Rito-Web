import { spawn } from 'node:child_process'
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Script } from 'node:vm'
import { demoAddress, demoHost, demoPorts } from '../demoPorts.js'

const repoRoot = fileURLToPath(new URL('../../Rito-Demo-Sources/', import.meta.url))
const localRoot = join(repoRoot, '.runtime')
const [name, mode] = process.argv.slice(2)
const dashboard = 'Hynaltiin-sambar'

async function dashboardEntry(source) {
  const cwd = join(localRoot, dashboard)
  await mkdir(join(cwd, 'config'), { recursive: true })
  for (const folder of ['public', 'assets']) {
    await cp(join(source, folder), join(cwd, folder), { recursive: true })
  }
  const loginPage = join(cwd, 'public', 'index.html')
  const html = await readFile(loginPage, 'utf8')
  await writeFile(loginPage, html.replace('id="loginUsername"', 'id="loginUsername" value="rito-demo"')
    .replace('id="loginPassword"', 'id="loginPassword" value="RitoDemo-Local-5311"')
    .replace('<div class="login-error"', '<p>Локал тест сервер · Туршилтын эрхээр нэвтрэхийн тулд «Нэвтрэх» товчийг дарна уу.</p><div class="login-error"'))
  const config = join(cwd, 'config', 'master-data.json')
  if (!existsSync(config)) await writeFile(config, '{}\n', { flag: 'wx' })
  return { cwd, entry: join(cwd, 'server.js') }
}

async function prepareDemo() {
  if (!Object.hasOwn(demoPorts, name)) {
    throw new Error('Төслийн нэр өгнө үү. ' + Object.keys(demoPorts).join(', '))
  }
  const source = join(repoRoot, name)
  const original = await readFile(join(source, 'server.js'), 'utf8')
  if (name === dashboard) {
    new Script(original)
    return mode === '--check' ? null : dashboardEntry(source)
  }

  const listen = 'app.listen({ port: PORT, exclusive: true }'
  if (!original.includes(listen) || existsSync(join(source, '.env'))) {
    throw new Error('GitHub хувилбарын серверийн тохиргоог дахин шалгана уу. Тест хуулбар .env ашиглахгүй.')
  }
  const loopbackSource = original.replace(listen, 'app.listen({ port: PORT, host: process.env.HOST, exclusive: true }')
  new Script(loopbackSource)
  if (mode === '--check') return null
  if (!existsSync(join(source, 'node_modules', 'express', 'package.json'))) {
    throw new Error('Төслийн хавтсанд npm.cmd ci --ignore-scripts ажиллуулна уу.')
  }
  return { cwd: source, entry: join(source, '.rito-demo-server.cjs'), code: loopbackSource }
}

try {
  const prepared = await prepareDemo()
  if (!prepared) {
    console.log(`${name}: эх код болон локал тохиргоог шалгалаа.`)
  } else {
    const { cwd, entry, code } = prepared
    await writeFile(entry, code ?? await readFile(join(repoRoot, name, 'server.js')))
    const osVariables = ['Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'ComSpec', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA']
    const env = Object.fromEntries(osVariables.filter(key => process.env[key]).map(key => [key, process.env[key]]))
    const port = String(demoPorts[name])
    const args = process.send ? ['--require', fileURLToPath(new URL('./demo-ready.cjs', import.meta.url)), entry] : [entry]
    if (name !== dashboard) args.unshift('--require', fileURLToPath(new URL('./demo-database.cjs', import.meta.url)))
    const child = spawn(process.execPath, args, {
      cwd,
      stdio: process.send ? ['ignore', 'inherit', 'inherit', 'ipc'] : 'inherit',
      env: {
        ...env, HOST: demoHost, PORT: port, NODE_ENV: 'development',
        ZH_ROLE: 'custom', ZH_NO_HTTPS: '1', ZH_PDF_BROWSER: 'off',
        ZH_ADMIN_USER: 'rito-demo', ZH_ADMIN_PASS: 'RitoDemo-Local-5311',
        USE_REAL_API: 'false', USE_AI: 'false', DISABLE_OCR: 'true',
        DATABASE_URL: 'postgresql://rito_demo@127.0.0.1:1/rito_demo'
      }
    })
    if (process.send) {
      child.on('message', message => { if (process.connected) process.send(message) })
      process.once('disconnect', () => child.kill())
      child.once('exit', () => { if (process.connected) process.disconnect() })
    }
    console.log(`${name} → ${demoAddress(name)}`)
    if (name === dashboard) console.log('Тест хэрэглэгч: rito-demo / RitoDemo-Local-5311')
    process.once('SIGINT', () => child.kill())
    process.once('SIGTERM', () => child.kill())
    child.once('error', error => { console.error(error.message); process.exitCode = 1 })
    child.once('exit', code => { process.exitCode = code ?? 0 })
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
