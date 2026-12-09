import { projectDemos } from '../src/projectDemos.js'

const resource = 'api/projects.json'

export function projectCatalog(hosted = false) {
  const projects = hosted ? projectDemos.map(project => {
    switch (project.name) {
      case 'Hynaltiin-sambar':
        return { ...project, local: false, demoUrl: '/open/dashboard', description: 'Туршилтын эрхээр дуудлагын системд нэвтэрнэ.' }
      case 'Chatbot-AI':
        return { ...project, local: false, demoUrl: '/widget.html' }
      case 'LoanCorp-API':
        return { ...project, local: false }
      case 'hi-crush-app':
        return { ...project, mobile: false, demoUrl: '/demos/hi-crush-app/', description: 'Аппын бүртгэл, нэвтрэлт, профайлыг браузерт туршина. Тест эрх: demo@rito.test / MobileDemo-123.' }
      default:
        return project
    }
  }) : projectDemos
  const body = JSON.stringify(projects)
  function register(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url.split('?')[0] !== '/' + resource) return next()
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(405, { Allow: 'GET, HEAD' }).end()
        return
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' })
      res.end(req.method === 'HEAD' ? undefined : body)
    })
  }
  return {
    name: 'rito-project-catalog',
    configureServer: register,
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: resource, source: body })
    }
  }
}
