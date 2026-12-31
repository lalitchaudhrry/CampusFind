import Matter from 'matter-js'

const { Bodies, Body, Composite, Engine, Query, Vector } = Matter

// Drops every picture in `box` into it. Returns a function that stops the show.
export function startPile(box) {
  const pictures = [...box.querySelectorAll('img')]
  const engine = Engine.create({ gravity: { y: 1.1 }, enableSleeping: true })
  let { clientWidth: width, clientHeight: height } = box
  const size = Math.max(84, Math.min(190, width * 0.13))

  const things = pictures.map((picture, i) => {
    const ratio = picture.naturalWidth / picture.naturalHeight || 1
    const w = ratio > 1 ? size : size * ratio
    const h = ratio > 1 ? size / ratio : size
    Object.assign(picture.style, { width: `${w}px`, height: `${h}px`, opacity: 1 })
    const body = Bodies.rectangle(width * (0.1 + 0.8 * ((i * 0.37) % 1)), -size - i * size * 0.75, w * 0.86, h * 0.86, {
      restitution: 0.35, friction: 0.5, angle: i * 1.3, chamfer: { radius: Math.min(w, h) * 0.25 },
    })
    return { picture, body, w, h }
  })
  Composite.add(engine.world, things.map(({ body }) => body))

  let walls = []
  const build = () => {
    Composite.remove(engine.world, walls)
    const solid = { isStatic: true }
    walls = [
      Bodies.rectangle(width / 2, height + 50, width * 3, 100, solid),
      Bodies.rectangle(-50, height / 2 - 2000, 100, height + 6000, solid),
      Bodies.rectangle(width + 50, height / 2 - 2000, 100, height + 6000, solid),
    ]
    Composite.add(engine.world, walls)
  }
  build()

  let held = null
  let hand = Vector.create()
  const point = (event) => {
    const edge = box.getBoundingClientRect()
    return Vector.create(event.clientX - edge.left, event.clientY - edge.top)
  }
  const grab = (event) => {
    hand = point(event)
    held = Query.point(things.map(({ body }) => body), hand)[0] ?? null
    if (held) box.setPointerCapture(event.pointerId)
  }
  const drag = (event) => { if (held) hand = point(event) }
  const release = () => { held = null }
  box.addEventListener('pointerdown', grab)
  box.addEventListener('pointermove', drag)
  box.addEventListener('pointerup', release)
  box.addEventListener('pointercancel', release)

  let frame
  let last = performance.now()
  const step = (now) => {
    const time = Math.min(now - last, 32)
    last = now
    if (held) {
      Matter.Sleeping.set(held, false)
      Body.setVelocity(held, Vector.mult(Vector.sub(hand, held.position), 0.22))
    }
    Engine.update(engine, time)
    things.forEach(({ picture, body, w, h }) => {
      picture.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`
    })
    frame = requestAnimationFrame(step)
  }
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(step) }
  })
  seen.observe(box)
  const sized = new ResizeObserver(() => {
    if (box.clientWidth === width && box.clientHeight === height) return
    width = box.clientWidth
    height = box.clientHeight
    build()
    things.forEach(({ body }) => {
      Matter.Sleeping.set(body, false)
      Body.setPosition(body, { x: Math.min(Math.max(body.position.x, size), width - size), y: Math.min(body.position.y, height - size) })
    })
  })
  sized.observe(box)

  return () => {
    cancelAnimationFrame(frame)
    seen.disconnect()
    sized.disconnect()
    box.removeEventListener('pointerdown', grab)
    box.removeEventListener('pointermove', drag)
    box.removeEventListener('pointerup', release)
    box.removeEventListener('pointercancel', release)
    Engine.clear(engine)
  }
}
