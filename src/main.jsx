import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/standard.css'
import { site } from './content'
import Wave from './Wave'
import ExamplesPage from './ExamplesPage'
import ProjectCatalog, { demoLink } from './ProjectCatalog'
import workspaceImage from './assets/portfolio-workspace.jpg'
import './style.css'
import './home.css'

const topics = [site.process, site.example]
const pages = [site.home, site.about, ...topics, site.plan]
const pathname = location.pathname.replace(/\/$/, '') || '/'
const legacyPages = pathname === site.about.href ? topics : []
const legacyDestination = legacyPages.find(page => '#' + page.id === location.hash)
if (legacyDestination) {
  location.replace(legacyDestination.href)
}
const currentPage = pages.find(page => page.href === pathname) ?? site.home
document.title = (currentPage === site.home ? site.name : currentPage.label) + ' · ' + site.brand

const homeSection = page => `#${page.id}`

function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const toggle = useRef(null)

  useEffect(() => {
    let lastY = window.scrollY

    function updateHeader() {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const y = Math.min(maxY, Math.max(0, window.scrollY))
      if (y <= 24) {
        setHidden(false)
      } else if (Math.abs(y - lastY) >= 6) {
        setHidden(y > lastY)
      } else {
        return
      }
      lastY = y
    }

    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  useEffect(() => {
    if (currentPage !== site.home) return
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return <header className={hidden && !open ? 'header-hidden' : undefined} onKeyDown={e => {
    if (open && e.key === 'Escape') { setOpen(false); toggle.current.focus() }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
    <div className="shell header-inner">
      <a className="brand" href={site.home.href} onClick={() => setOpen(false)}>
        <span aria-hidden="true" className="mark" />{site.brand}
      </a>
      <>
        <button className="menu" ref={toggle} aria-label={open ? site.labels.close : site.labels.open}
          aria-controls="nav" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
        <a className="header-plan" href={site.plan.href}
          aria-current={currentPage === site.plan ? 'page' : undefined}>{site.plan.label}</a>
        <nav id="nav" aria-label={site.labels.navigation} className={open ? 'open' : ''}>
          {pages.map(page => <a key={page.id} href={page.href}
            aria-current={currentPage === page ? 'page' : undefined}
            onClick={() => setOpen(false)}>{page.label}</a>)}
        </nav>
      </>
      <a className="header-work" href={site.example.href}>{site.example.label} ↗</a>
    </div>
  </header>
}

function Hero() {
  return <section className="hero" id={site.home.id} aria-labelledby="name">
    <div className="art" aria-hidden="true">
      {site.heroImage ? <img className="ribbon" alt="" src={site.heroImage} /> : <Wave />}
    </div>
    <div className="shell hero-inner">
      <img className="hero-still" src={workspaceImage} alt="" />
      <h1 id="name">{site.name}<small>Веб ба апп хөгжүүлэлт</small></h1>
      <p>{site.intro}</p>
      <div className="hero-links">
        {[site.example, site.process, site.about].map(page => (
          <a className={`hero-card hero-card--${page.id}`} href={homeSection(page)} key={page.id}>
            {page !== site.about && <span className="hero-card-art" aria-hidden="true" />}
            <span className="hero-card-arrow" aria-hidden="true">↗</span>
            <span className="hero-card-label">{page.label}</span>
          </a>
        ))}
      </div>
      <a className="hero-scroll" href={homeSection(site.about)}>Доош гүйлгэх <span aria-hidden="true">↓</span></a>
    </div>
  </section>
}

function ProjectIndex({ projects }) {
  const [active, setActive] = useState(0)
  const project = projects[active]
  if (!project) return null
  return <div className="index-layout">
    <div className="index-links">{projects.map((item, i) =>
      <a key={item.name} href={demoLink(item)} target="_blank" rel="noopener noreferrer"
        data-active={i === active} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
        <span aria-hidden="true">↳</span>{item.name}
      </a>
    )}</div>
    <figure className="index-preview" key={project.name}>
      {project.cover ? <img src={project.cover} alt="" /> : <strong>{project.name}</strong>}
      <figcaption>{project.description.split(' Нэвтрэх нэр:')[0].split(' Тест эрх:')[0]}</figcaption>
    </figure>
  </div>
}

function followProjectPointer(event) {
  if (event.pointerType === 'touch') return
  const frame = event.currentTarget
  const bounds = frame.getBoundingClientRect()
  frame.style.setProperty('--pointer-x', (event.clientX - bounds.left) + 'px')
  frame.style.setProperty('--pointer-y', (event.clientY - bounds.top) + 'px')
}

function HomePage() {
  const [showImage, setShowImage] = useState(false)

  return <>
    <Hero />
    <div className="employer-strip">{site.experience.map(job =>
      <a href={site.about.href} key={job.company}>{job.company}</a>
    )}</div>
    <section className="home-section home-about" id={site.about.id} aria-labelledby="home-about-title">
      <div className="shell home-section-inner">
        <h2 id="home-about-title">{site.about.label}</h2>
        <div>
          <p className="home-section-lead">{site.about.preview}</p>
          <button type="button" className="home-reveal" aria-label="Зураг" aria-pressed={showImage}
            onClick={() => setShowImage(value => !value)} onPointerMove={event => {
            if (event.pointerType === 'touch') return
            const frame = event.currentTarget
            const bounds = frame.getBoundingClientRect()
            frame.style.setProperty('--reveal-x', `${event.clientX - bounds.left}px`)
            frame.style.setProperty('--reveal-y', `${event.clientY - bounds.top}px`)
          }}>
            <img src={workspaceImage} alt="" width="900" height="600" />
          </button>
          <a className="home-detail" href={site.about.href}>Дэлгэрэнгүй <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
    <section className="home-index">
      <div className="shell">
        <h2>Төслүүдийг турших</h2>
        <ProjectCatalog>{projects => <ProjectIndex projects={projects} />}</ProjectCatalog>
      </div>
    </section>
    {[site.example, site.process].map(section => (
      <section key={section.id} id={section.id} className={`home-section home-section--${section.id}`}
        aria-labelledby={`home-${section.id}-title`}>
        <div className="shell home-section-inner">
          <h2 id={`home-${section.id}-title`}>{section.label}</h2>
          <div>
            <p className="home-section-lead">{section.preview}</p>
            {section === site.process && <ol className="process-list">{site.steps.map(step =>
              <li key={step}>{step}</li>
            )}</ol>}
            {section === site.example && <ProjectCatalog>{projects =>
              <div className="work-gallery">{projects.filter(project => project.cover).map(project =>
                <a key={project.name} href={demoLink(project)} target="_blank" rel="noopener noreferrer">
                  <div className="work-print" onPointerMove={followProjectPointer}>
                    <img src={project.cover} alt="" loading="lazy" />
                    <b className="work-pointer" aria-hidden="true">Нээх ↗</b>
                  </div>
                  <span>{project.name} <i aria-hidden="true">↗</i></span>
                </a>
              )}</div>
            }</ProjectCatalog>}
            <a className="home-detail" href={section.href}>Дэлгэрэнгүй <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
    ))}
    <section className="experience-spread" aria-labelledby="experience-title">
      <div className="shell">
        <h2 id="experience-title">Ажлын туршлага</h2>
        <div className="experience-columns">{site.experience.map(job =>
          <article key={job.company}>
            <small>{job.dates}</small><h3>{job.company}</h3>
            <p>{job.role}</p><p>{job.description}</p>
          </article>
        )}</div>
      </div>
    </section>
  </>
}

function Experience() {
  return <section id={site.about.id} className="section about">
    <div className="about-intro"><h1>{site.about.label}</h1><p>{site.education}</p></div>
    <ol className="timeline">
      {site.experience.map(job => <li key={job.company}>
        <div className="dates">{job.dates}</div>
        <h2 className="company">{job.company}</h2><div className="role">{job.role}</div>
        <p>{job.description}</p>
      </li>)}
    </ol>
  </section>
}

function AboutPage() {
  return <div className="shell"><Experience /></div>
}

function ProcessPage() {
  return <section id={site.process.id} className="shell section split">
    <div className="about-intro"><h1>{site.process.title}</h1></div>
    <ol className="steps">{site.steps.map(step => <li key={step}>{step}</li>)}</ol>
  </section>
}

function PlanPage() {
  const { title, items, empty } = site.plan
  return <section className="shell section split about">
    <h1>{title}</h1>
    {items.length > 0
      ? <ol className="process-list">{items.map((item, index) => <li key={index}>{item}</li>)}</ol>
      : <p className="case-copy">{empty}</p>}
  </section>
}

function BackLink() {
  function goBack(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const previousPage = document.referrer && new URL(document.referrer)
    if (previousPage.origin === location.origin && history.length > 1) {
      event.preventDefault()
      history.back()
    }
  }

  return <div className="shell">
    <a className="back page-back" href={site.home.href} onClick={goBack}>
      <span aria-hidden="true">←</span> {site.labels.back}
    </a>
  </div>
}

function CursorRing() {
  const ring = useRef(null)
  useEffect(() => {
    const element = ring.current
    function hide() { element.hidden = true }
    function move(event) {
      if (event.pointerType !== 'mouse') return hide()
      element.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      element.hidden = false
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      document.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])
  return <div ref={ring} className="cursor-ring" hidden aria-hidden="true" />
}

function App() {
  let page = <HomePage />
  if (currentPage === site.about) page = <AboutPage />
  if (currentPage === site.example) page = <ExamplesPage />
  if (currentPage === site.process) page = <ProcessPage />
  if (currentPage === site.plan) page = <PlanPage />
  return <><CursorRing /><Header /><main>
    {currentPage !== site.home && <BackLink />}
    {page}
  </main><footer className={currentPage === site.home ? 'home-footer' : 'shell'}>
    {currentPage === site.home && <div className="footer-links">
      {pages.filter(page => page !== site.home).map(page =>
        <a key={page.id} href={page.href}>{page.label}</a>
      )}
    </div>}
    <a className="brand" href={site.home.href}><span className="mark" aria-hidden="true" />{site.brand}</a>
    <a className="back" href={currentPage === site.home ? homeSection(site.home) : currentPage.href}>{site.labels.top} ↑</a>
  </footer></>
}

createRoot(document.getElementById('root')).render(<App />)
