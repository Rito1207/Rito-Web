import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { demoAddress } from './demoPorts.js'
import { demoLauncher } from './scripts/demo-launcher.mjs'
import { projectCatalog } from './scripts/project-catalog.mjs'

export default defineConfig(({ mode }) => ({
  plugins: [react(), demoLauncher(), projectCatalog(mode === 'hosted')],
  server: {
    proxy: {
      '^/test-api/loancorp/(?:status|docs)$': {
        target: demoAddress('LoanCorp-API'),
        rewrite: path => path.endsWith('/docs') ? '/api/docs' : '/'
      }
    }
  }
}))
