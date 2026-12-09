import { useEffect, useState } from 'react'
import { site } from './content'
import ProjectCatalog, { demoLink } from './ProjectCatalog'
import './examples.css'

async function launch(name) {
  const response = await fetch('/__rito/demo/' + name, {method:'POST'})
  if (!response.ok) throw Error('Демо сервер ассангүй. VS Code терминал дахь мэдээллийг шалгаад дахин оролдоно уу.')
  return response.status === 204 ? null : response.json()
}

function DemoTab({project}) {
  const [choice, setChoice] = useState(0)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [addresses, setAddresses] = useState([])
  const [attempt, setAttempt] = useState(0)
  useEffect(()=>{
    if (!project.local || !project.demoUrl) return
    let active = true
    setMessage('Тест серверийг бэлтгэж байна…')
    launch(project.name).then(()=>{
      if (active) location.replace(project.demoUrl)
    }).catch(error=>{if (active) setMessage(error.message)})
    return ()=>{active=false}
  },[project,attempt])
  async function test() {
    setBusy(true)
    setMessage('')
    try {
      const info = project.local || project.mobile ? await launch(project.name) : null
      if (project.mobile) setAddresses(info.urls)
      else {
        const response = await fetch(project.options[choice][1])
        setMessage('HTTP ' + response.status + '\n' + JSON.stringify(await response.json(),null,2))
      }
    } catch(error) { setMessage(error.message) }
    finally { setBusy(false) }
  }
  return <section className="shell section project-demo">
    <h1>{project.name}</h1><p>{project.description}</p>
    {project.mobile && <>
      <a className="project-live" href="/demos/hi-crush-app/">Аппыг браузерт турших →</a>
      <button className="project-run" disabled={busy} onClick={test}>Expo Go-д холбох</button>
      {addresses.length > 0 && <div><p>Утас, компьютерээ нэг Wi-Fi сүлжээнд холбоно уу. SDK 58 дэмждэг Expo Go-ийн Enter URL хэсэгт Wi-Fi хаягаа оруулна уу.</p>
        {addresses.map(address=><p key={address}><code>{address}</code></p>)}</div>}
    </>}
    {project.options && <form onSubmit={e=>{e.preventDefault();test()}}>
      <label>GET хүсэлт<select value={choice} onChange={e=>{setChoice(Number(e.target.value));setMessage('')}}>
        {project.options.map(([label],index)=><option value={index} key={label}>{label}</option>)}
      </select></label><button className="project-run" disabled={busy}>Хүсэлт турших</button>
    </form>}
    {busy && <p role="status">Бэлтгэж байна…</p>}
    {message && <output className="project-result">{message}</output>}
    {project.local && project.demoUrl && message && !message.endsWith('…') &&
      <button className="project-run" onClick={()=>setAttempt(n=>n+1)}>Дахин оролдох</button>}
  </section>
}
export default function ExamplesPage() {
  return <ProjectCatalog>{projects => <Examples projectDemos={projects} />}</ProjectCatalog>
}

function Examples({ projectDemos }) {
  const selected = projectDemos.find(project => project.name === new URLSearchParams(location.search).get("demo"))
  if (selected) return <DemoTab project={selected} />
  return (
    <div className="shell examples-page">
      <section className="section example split">
        <h1>{site.example.label}</h1>
        <div>
          <p className="case-copy">{site.exampleDescription}</p>
          <p className="status">{site.exampleStatus}</p>
        </div>
      </section>
      <section className="section" aria-labelledby="demo-heading">
        <h2 id="demo-heading">Төслүүдийг турших</h2>
        <p className="examples-note">Төслөө сонгоод энэ компьютер дээр туршаарай.</p>
        <div className="project-demos">
          {projectDemos.map(project => <article key={project.name} className="project-demo">
            {project.cover && <img className="project-cover" src={project.cover} alt="" loading="lazy" />}
            <h2>{project.name}</h2><p>{project.description}</p>
            <a className="project-run" style={{alignSelf:"start",marginTop:"auto"}} target="_blank" rel="noopener noreferrer"
              href={demoLink(project)}>Төслийн демо нээх ↗</a>
          </article>)}
        </div>
      </section>
    </div>
  )
}



