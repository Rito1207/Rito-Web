import { useEffect, useState } from 'react'

export function demoLink(project) {
  return project.local || project.mobile || project.options
    ? '/examples?demo=' + encodeURIComponent(project.name)
    : project.demoUrl
}

export default function ProjectCatalog({ children }) {
  const [projects, setProjects] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/projects.json', { signal: controller.signal })
        if (!response.ok) throw new Error('Catalog unavailable')
        setProjects(await response.json())
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }
    load()
    return () => controller.abort()
  }, [attempt])
  if (failed) return <p role="status">Төслүүдийг ачаалж чадсангүй. <button onClick={() => {
    setFailed(false)
    setAttempt(value => value + 1)
  }}>Дахин ачаалах</button></p>
  if (!projects) return <p role="status">Төслүүдийг ачаалж байна…</p>
  return children(projects)
}
