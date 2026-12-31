import {
  Box3, CanvasTexture, Color, CylinderGeometry, GLSL3, Group, HalfFloatType, LinearFilter, Mesh, MeshPhysicalMaterial, OrthographicCamera,
  PerspectiveCamera, PlaneGeometry, RawShaderMaterial, Scene, Sphere, TextureLoader, TorusGeometry, Vector2, Vector3,
  WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { addLights, makeRoom } from './light'
import { campus, MODELS, POSES } from './models'
import { fragment, vertex } from './heroShader'

// Where each thing floats: x and y as a share of the screen from its middle, depth, size, and how it is turned
const WIDE = [
  ['HEADPHONES', -0.4, 0.13, 0, 1.0], ['UMBRELLA', 0.41, 0.26, -0.5, 1.25], ['KEYS', 0.44, -0.08, 0.4, 0.78],
  ['BOTTLE', -0.27, -0.09, 0.2, 0.72], ['ID_CARD', -0.31, 0.35, -0.6, 0.62], ['PHONE', -0.07, -0.1, 0, 0.55],
  ['BAG', -0.04, 0.35, -1, 0.68], ['GLASSES', 0.13, 0.35, 0, 0.6], ['OTHER', -0.445, -0.2, 0.5, 0.5],
]
const TALL = [
  ['HEADPHONES', -0.33, 0.1, 0, 0.62], ['UMBRELLA', 0.31, 0.3, -0.5, 0.75], ['KEYS', 0.37, 0.07, 0.4, 0.5],
  ['BOTTLE', -0.38, -0.07, 0.2, 0.42], ['ID_CARD', -0.36, 0.31, -0.6, 0.42], ['PHONE', 0.4, -0.08, 0, 0.36], ['GLASSES', 0.02, 0.36, 0, 0.42],
]

const DEPTH = 12
const FOV = 28
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)

function headline(lines, width, height, tall) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 2048 / Math.max(width, height))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  const area = width * (tall ? 0.9 : 0.94)
  const lineHeight = tall ? height * 0.17 : height * 0.41
  lines.forEach((line, i) => {
    c.font = '900 200px "Archivo Variable", Impact, sans-serif'
    const size = c.measureText(line)
    const cap = size.actualBoundingBoxAscent
    // Fill the line by stretching or narrowing the letters
    const sy = lineHeight / cap
    const sx = Math.min(area / size.width, sy * 1.25)
    c.save()
    c.translate(width / 2, height * (tall ? 0.29 : 0.56) + i * lineHeight * 1.1)
    c.scale(sx, sy)
    c.fillStyle = '#fff'
    c.fillText(line, 0, 0)
    c.restore()
  })
  const texture = new CanvasTexture(canvas)
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  return texture
}

// Draws two versions of one scene: a printed "lost" world, and the "found" world inside the magnifying glass.
// Returns { setProgress(0..1), destroy() }. At progress 1 the glass has grown over the whole screen.
export async function startHero(canvas, { onReady }) {
  const loader = new TextureLoader()
  const [puffA, puffB] = await Promise.all([
    loader.loadAsync('/art/puff-a-day.webp'), loader.loadAsync('/art/puff-b-day.webp'),
    document.fonts.load('900 200px "Archivo Variable"'), document.fonts.load('400 40px Shrikhand'),
    document.fonts.load('700 40px "Anek Latin Variable"'),
  ])
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.autoClear = false
  const room = makeRoom(renderer)

  const back = new Scene()
  const front = new Scene()
  const glassScene = new Scene()
  ;[back, front, glassScene].forEach((scene) => addLights(scene, room))

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60)
  camera.position.z = DEPTH
  const screen = new OrthographicCamera(-1, 1, 1, -1, -2000, 2000)
  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const building = new Group()
  building.add(campus())
  back.add(building)

  const things = Object.fromEntries([...new Set([...WIDE, ...TALL].map(([name]) => name))].map((name) => {
    const holder = new Group()
    const model = MODELS[name]()
    const ball = new Box3().setFromObject(model).getBoundingSphere(new Sphere())
    model.position.sub(ball.center)
    holder.add(model)
    front.add(holder)
    return [name, { holder, unit: 1 / ball.radius, push: new Vector2(), speed: new Vector2(), spin: 0 }]
  }))

  // The magnifying glass, built with a radius of 1
  const glass = new Group()
  const steel = new MeshPhysicalMaterial({ color: '#dfe8ec', metalness: 1, roughness: 0.16 })
  const grip = new MeshPhysicalMaterial({ color: '#ff6a1f', roughness: 0.35, clearcoat: 1 })
  const rim = new Mesh(new TorusGeometry(1.05, 0.085, 24, 120), steel)
  const neck = new Mesh(new CylinderGeometry(0.07, 0.07, 0.36, 24), steel)
  neck.position.y = -1.28
  const handle = new Mesh(new CylinderGeometry(0.12, 0.15, 1.05, 32), grip)
  handle.position.y = -1.95
  const cap = new Mesh(new CylinderGeometry(0.155, 0.155, 0.09, 32), steel)
  cap.position.y = -2.5
  const stick = new Group()
  stick.add(neck, handle, cap)
  stick.rotation.z = 0.72
  glass.add(rim, stick)
  glassScene.add(glass)

  const target = () => new WebGLRenderTarget(4, 4, { samples: 4, type: HalfFloatType })
  const backTarget = target()
  const frontTarget = target()
  const color = (hex) => { const c = new Color(hex).convertLinearToSRGB(); return new Vector3(c.r, c.g, c.b) }
  const uniforms = {
    size: { value: new Vector2() }, ratio: { value: 1 }, time: { value: 0 }, tall: { value: 0 }, shift: { value: new Vector2() },
    lens: { value: new Vector2() }, radius: { value: 100 }, grown: { value: 0 }, arrive: { value: 0 },
    backMap: { value: backTarget.texture }, frontMap: { value: frontTarget.texture },
    lostText: { value: null }, foundText: { value: null }, puffA: { value: puffA }, puffB: { value: puffB },
    teal: { value: color('#19aba5') }, marigold: { value: color('#ffc21a') }, sun: { value: color('#ff6a1f') },
    ink: { value: color('#10233b') }, cobalt: { value: color('#1f55e0') }, grass: { value: color('#0b7f70') },
  }
  const composite = new Scene()
  composite.add(new Mesh(new PlaneGeometry(2, 2), new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: vertex, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false,
  })))

  const state = { width: 0, height: 0, tall: false, progress: 0, base: 100 }
  const pointer = new Vector2()
  const mouse = { x: 0, y: 0, active: false, last: -10 }
  const lens = new Vector2()
  const lensSpeed = new Vector2()
  let layout = WIDE
  let quality = 1
  let drawnQuality = 1

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    // Phone browsers change the height while scrolling. Small changes are not worth a redraw of the letters
    if (!width || (drawnQuality === quality && width === state.width && Math.abs(height - state.height) < 2)) return
    const ratio = Math.min(window.devicePixelRatio || 1, width < 800 ? 2 : 1.5) * quality
    drawnQuality = quality
    const tall = width / height < 0.85
    Object.assign(state, { width, height, tall, base: tall ? width * 0.25 : Math.min(height * 0.25, width * 0.16) })
    layout = tall ? TALL : WIDE
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    backTarget.setSize(width * ratio, height * ratio)
    frontTarget.setSize(width * ratio, height * ratio)
    uniforms.size.value.set(width, height)
    uniforms.ratio.value = ratio
    uniforms.tall.value = tall ? 1 : 0
    uniforms.lostText.value?.dispose()
    uniforms.foundText.value?.dispose()
    uniforms.lostText.value = headline(tall ? ['LOST', 'IT?'] : ['LOST IT?'], width, height, tall)
    uniforms.foundText.value = headline(tall ? ['FOUND', 'IT!'] : ['FOUND IT!'], width, height, tall)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    Object.assign(screen, { left: 0, right: width, top: height, bottom: 0 })
    screen.updateProjectionMatrix()
    lens.set(width * (tall ? 0.6 : 0.66), height * 0.62)
    const names = layout.map(([name]) => name)
    Object.entries(things).forEach(([name, thing]) => { thing.holder.visible = names.includes(name) })
  }

  const place = (event) => {
    const box = canvas.getBoundingClientRect()
    mouse.x = event.clientX - box.left
    mouse.y = box.height - (event.clientY - box.top)
    mouse.last = performance.now() / 1000
  }
  const touch = (event) => place(event.touches[0])
  window.addEventListener('pointermove', place, { passive: true })
  window.addEventListener('touchmove', touch, { passive: true })

  const viewHeight = 2 * Math.tan((FOV * Math.PI) / 360) * DEPTH
  let before = 0
  let clock = 0

  function draw(now) {
    const seconds = now / 1000
    const step = Math.min(seconds - before || 0.016, 0.05)
    before = seconds
    clock += step
    resize()
    const { width, height, tall, base, progress } = state
    if (!width) return
    const arrive = clamp(clock / 1.6)
    const viewWidth = viewHeight * camera.aspect

    // The glass follows the pointer, and wanders across the letters when nobody moves it
    const idle = seconds - mouse.last > 3
    const grown = ease(clamp((progress - 0.04) / 0.8))
    const goalX = idle ? width * (0.5 + 0.33 * Math.sin(clock * 0.42 + 0.9)) : mouse.x
    const goalY = idle ? height * (tall ? 0.67 + 0.1 * Math.sin(clock * 0.8) : 0.62 + 0.1 * Math.sin(clock * 0.9)) : mouse.y
    const pull = idle ? 5 : 60
    lensSpeed.x += ((goalX - lens.x) * pull - lensSpeed.x * (idle ? 5 : 13)) * step
    lensSpeed.y += ((goalY - lens.y) * pull - lensSpeed.y * (idle ? 5 : 13)) * step
    lens.x += lensSpeed.x * step
    lens.y += lensSpeed.y * step
    const reach = Math.hypot(width, height) * 0.62
    const radius = base * ease(clamp((clock - 0.5) / 1.1)) * (1 - grown) + reach * grown
    const cx = lens.x + (width / 2 - lens.x) * grown
    const cy = lens.y + (height / 2 - lens.y) * grown
    uniforms.lens.value.set(cx, cy)
    uniforms.radius.value = Math.max(radius, 0.01)
    uniforms.grown.value = grown
    uniforms.time.value = clock
    uniforms.arrive.value = 1 - (1 - arrive) ** 3
    glass.position.set(cx, cy, 0)
    glass.scale.setScalar(Math.max(radius, 0.01))
    glass.rotation.set(clamp(-lensSpeed.y / 4000, -0.3, 0.3), clamp(lensSpeed.x / 4000, -0.3, 0.3), 0)
    glass.visible = radius > 1 && grown < 0.97

    pointer.set(lens.x / width - 0.5, lens.y / height - 0.5)
    uniforms.shift.value.lerp(pointer, 0.06)
    const shift = uniforms.shift.value

    // The college stands on the hill
    const size = tall ? viewWidth * 0.112 : Math.min(viewHeight * 0.094, viewWidth * 0.066)
    building.scale.setScalar(size)
    building.position.set((tall ? 0 : viewWidth * 0.115) - shift.x * 0.25, viewHeight * (tall ? -0.175 : -0.255) - (1 - uniforms.arrive.value) * 3, 0)
    building.rotation.set(0.06, 0.32 + shift.x * 0.5 - progress * 0.5, 0)

    layout.forEach(([name, x, y, z, scale], i) => {
      const thing = things[name]
      const { holder, push, speed } = thing
      const deep = (DEPTH - z) / DEPTH
      const homeX = x * viewWidth * deep
      const homeY = y * viewHeight * deep
      // The glass nudges things as it passes, and they drift back
      const dx = homeX + push.x - pointer.x * viewWidth
      const dy = homeY + push.y - pointer.y * viewHeight
      const away = Math.hypot(dx, dy)
      const near = clamp(1 - away / 2.2)
      speed.x += ((dx / (away + 0.01)) * near * 5 - push.x * 4 - speed.x * 2.2) * step
      speed.y += ((dy / (away + 0.01)) * near * 5 - push.y * 4 - speed.y * 2.2) * step
      push.addScaledVector(speed, step)
      thing.spin += (near * 1.4 + 0.12) * step
      const enter = 1 - (1 - clamp((clock - 0.15 - i * 0.07) / 1.1)) ** 4
      const leave = ease(clamp((progress - 0.35) / 0.65))
      holder.position.set(
        homeX * (1 + leave * 0.5) + push.x - shift.x * (0.5 + z * 0.4),
        homeY + push.y + Math.sin(clock * 0.8 + i * 1.7) * 0.09 - shift.y * (0.35 + z * 0.3) + (1 - enter) * 5 + leave * (1 + (i % 3)) * 0.8,
        z,
      )
      const [rx, ry, rz] = POSES[name]
      holder.rotation.set(
        rx + Math.sin(clock * 0.6 + i) * 0.13 + (1 - enter) * 2,
        ry + Math.sin(thing.spin * 1.2 + i * 2) * 0.55 + progress * 2.2,
        rz + Math.cos(clock * 0.5 + i * 1.3) * 0.12 + (1 - enter) * (i % 2 ? 1.5 : -1.5),
      )
      holder.scale.setScalar(thing.unit * scale * (tall ? 1.05 : clamp(viewWidth / 10.6, 0.8, 1.25)))
    })

    renderer.setClearColor('#000', 0)
    renderer.setRenderTarget(backTarget)
    renderer.clear()
    renderer.render(back, camera)
    renderer.setRenderTarget(frontTarget)
    renderer.clear()
    renderer.render(front, camera)
    renderer.setRenderTarget(null)
    renderer.render(composite, flat)
    if (glass.visible) {
      renderer.clearDepth()
      renderer.render(glassScene, screen)
    }
  }

  let frame = 0
  let running = false
  let slow = 0
  let previous = 0
  const loop = (now) => {
    // Slower than about 40 pictures a second for a while: draw fewer pixels instead of stuttering
    const gap = now - previous
    previous = now
    if (gap < 200) slow = Math.max(0, slow + (gap > 25 ? 1 : -1))
    if (slow > 30 && quality > 0.5) {
      quality *= 0.75
      slow = 0
    }
    draw(now)
    frame = requestAnimationFrame(loop)
  }
  // Stops drawing when the opening is off screen or the tab is hidden
  const setRunning = (on) => {
    if (on === running) return
    running = on
    before = performance.now() / 1000
    if (on) frame = requestAnimationFrame(loop)
    else cancelAnimationFrame(frame)
  }
  const seen = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting))
  await Promise.all([renderer.compileAsync(back, camera), renderer.compileAsync(front, camera), renderer.compileAsync(glassScene, screen)])
  draw(performance.now())
  clock = 0
  seen.observe(canvas)
  onReady()

  return {
    setProgress(value) { state.progress = value },
    destroy() {
      seen.disconnect()
      setRunning(false)
      window.removeEventListener('pointermove', place)
      window.removeEventListener('touchmove', touch)
      ;[backTarget, frontTarget, room, puffA, puffB, uniforms.lostText.value, uniforms.foundText.value].forEach((it) => it?.dispose())
      renderer.dispose()
    },
  }
}
