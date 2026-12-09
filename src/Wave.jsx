import { useEffect, useRef } from 'react'

const width = 880
const height = 600
// Paint the soft highlight once. Each moving fold shares the same texture.
function brushedLight() {
  const texture = document.createElement('canvas')
  texture.width = 160
  texture.height = 320
  const brush = texture.getContext('2d')
  const pixels = brush.createImageData(texture.width, texture.height)
  for (let y = 0; y < texture.height; y++) {
    const v = y / texture.height
    for (let x = 0; x < texture.width; x++) {
      const u = x / texture.width - .55 + .09 * Math.sin(v * 4)
      const edge = u < 0 ? .21 : .075
      const light = Math.exp(-((u / edge) ** 2)) * Math.sin(Math.PI * v) ** 1.5
      const i = (y * texture.width + x) * 4
      const grain = Math.random() * 9
      pixels.data.set([234 + grain, 232 + grain, 214 + grain, 244 * light], i)
    }
  }
  brush.putImageData(pixels, 0, 0)
  return texture
}

const folds = [
  { x: 270, y: 170, span: 150, length: 980, opacity: .26 },
  { x: 420, y: 310, span: 320, length: 1180, opacity: .42 },
  { x: 535, y: 120, span: 380, length: 1080, opacity: .94 },
  { x: 645, y: 320, span: 100, length: 920, opacity: .70 },
  { x: 765, y: 200, span: 225, length: 1000, opacity: .53 }
]

export default function Wave() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const hero = canvas.closest('.hero')
    const ctx = canvas.getContext('2d')
    if (!ctx || !hero) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const target = { x: 0, y: 0, strength: 0 }
    const pointer = { ...target }
    const light = brushedLight()
    let frame = 0
    let visible = true

    function draw(time, animated) {
      ctx.clearRect(0, 0, width, height)
      folds.forEach(({ x, y, span, length, opacity }, index) => {
        const phase = animated ? time * .00024 : 0
        const distance = Math.hypot(pointer.x - x, (pointer.y - y) * .45)
        const pull = animated ? Math.max(0, 1 - distance / 420) * pointer.strength : 0
        const drift = 16 * Math.sin(phase + index)
        ctx.save()
        ctx.translate(x + drift + (pointer.x - x) * pull * .13, y + 10 * Math.sin(phase - index))
        ctx.rotate(.15 + .045 * Math.sin(phase + index) + (index - 2) * pull * .035)
        ctx.globalAlpha = opacity
        ctx.drawImage(light, -span / 2, -length / 2, span, length)
        ctx.restore()
      })
    }

    function animate(time) {
      pointer.x += (target.x - pointer.x) * .15
      pointer.y += (target.y - pointer.y) * .15
      pointer.strength += (target.strength - pointer.strength) * .10
      draw(time, true)
      frame = requestAnimationFrame(animate)
    }

    function updateMotion() {
      cancelAnimationFrame(frame)
      if (reducedMotion.matches) draw(0, false)
      else if (visible) frame = requestAnimationFrame(animate)
    }

    function move(event) {
      if (event.pointerType === 'touch') return
      const bounds = canvas.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      target.x = (event.clientX - bounds.left) * width / bounds.width
      target.y = (event.clientY - bounds.top) * height / bounds.height
      if (pointer.strength < .004) Object.assign(pointer, { x: target.x, y: target.y })
      target.strength = event.buttons ? 1.35 : 1
    }

    function leave() {
      target.strength = 0
    }

    const observer = new ResizeObserver(([entry]) => {
      const size = entry.contentRect
      if (!size.width || !size.height) return
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(size.width * scale)
      canvas.height = Math.round(size.height * scale)
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      draw(performance.now(), !reducedMotion.matches)
    })
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      updateMotion()
    })
    observer.observe(canvas)
    visibility.observe(hero)
    for (const event of ['pointermove', 'pointerdown', 'pointerup']) hero.addEventListener(event, move, { passive: true })
    hero.addEventListener('pointerleave', leave)
    hero.addEventListener('pointercancel', leave)
    reducedMotion.addEventListener('change', updateMotion)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
      for (const event of ['pointermove', 'pointerdown', 'pointerup']) hero.removeEventListener(event, move)
      hero.removeEventListener('pointerleave', leave)
      hero.removeEventListener('pointercancel', leave)
      reducedMotion.removeEventListener('change', updateMotion)
    }
  }, [])
  return <canvas className="ribbon" ref={ref} aria-hidden="true" />
}
