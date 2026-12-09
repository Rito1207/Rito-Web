import { fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
const root = fileURLToPath(new URL('../../Rito-Demo-Sources/Hicrush-Social/hicrush-social/', import.meta.url))
const { build } = await import(pathToFileURL(join(root, 'node_modules/vite/dist/node/index.js')))
await build({
  root,
  base: './',
  envDir: false,
  resolve: { alias: { '@clerk/react': fileURLToPath(new URL('./social-demo-auth.jsx', import.meta.url)) } },
  plugins: [{
    name: 'local-social-entry', enforce: 'pre',
    transform(code, id) {
      if (id.replaceAll('\\', '/').endsWith('/src/main.jsx')) return `
        import React from 'react'
        import {createRoot} from 'react-dom/client'
        import {HashRouter} from 'react-router-dom'
        import App from './App.jsx'
        import './index.css'
        createRoot(document.querySelector('#root')).render(<HashRouter><App /></HashRouter>)
      `
    }
  }],
  build: {outDir: fileURLToPath(new URL('../public/demos/hicrush-social/', import.meta.url)), emptyOutDir: false}
})
