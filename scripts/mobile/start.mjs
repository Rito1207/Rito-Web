import { spawn } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runtime } from './prepare.mjs'
import { demoPorts } from '../../demoPorts.js'
const port = demoPorts['hi-crush-app']
const hosts = Object.values(networkInterfaces()).flat().filter(n=>n?.family==='IPv4' && !n.internal).map(n=>n.address)
if (!hosts.length) throw Error('Wi-Fi сүлжээний IPv4 хаяг олдсонгүй.')
const child = spawn(process.execPath,['--require',fileURLToPath(new URL('./parent.cjs',import.meta.url)),join(runtime,'node_modules/expo/bin/cli'),'start','--go','--lan','--port',String(port)], {
  cwd: runtime, stdio:['ignore','pipe','inherit','ipc'], env:{...process.env,CI:'1',EXPO_NO_TELEMETRY:'1',EXPO_OFFLINE:'1',REACT_NATIVE_PACKAGER_HOSTNAME:hosts[0], FORCE_COLOR:'0'}
})
let log = ''
child.stdout.on('data',data=>{
  process.stdout.write(data)
  log = (log + data).slice(-4096)
  if (process.connected && log.includes('Waiting on') && log.includes(String(port))) {
    process.send({urls:hosts.map(host=>'exp://'+host+':'+port)})
    log = ''
  }
})
process.once('disconnect',()=>child.kill())
process.once('SIGTERM',()=>child.kill())
child.once('exit',code=>process.exit(code ?? 1))

