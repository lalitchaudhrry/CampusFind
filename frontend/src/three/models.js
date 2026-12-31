import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, ConeGeometry, CylinderGeometry, DoubleSide,
  ExtrudeGeometry, Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshPhysicalMaterial, Path, Shape,
  SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Every lost thing is built here from simple shapes, about 2 units tall and centred on 0.

const C = {
  ink: '#10233b', teal: '#0fa39c', sun: '#ff6a1f', marigold: '#ffc21a', cobalt: '#1f55e0', white: '#ffffff',
  steel: '#c9d3da', brass: '#e0a92e', wood: '#a8612a', leather: '#8a4a22', brick: '#e9824a', stone: '#fff1d8',
}

const plastic = (color, more) => new MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25, ...more })
const cloth = (color, more) => new MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 0.6, sheenRoughness: 0.5, ...more })
const metal = (color) => new MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.95 })

const add = (parent, geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) => {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.rotation.set(rx, ry, rz)
  parent.add(mesh)
  return mesh
}

const box = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
const tube = (points, radius, closed = false) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed), 90, radius, 12, closed)

const drawn = (width, height, draw) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function key(color, teeth) {
  const part = new Group()
  const head = new Shape().absarc(0, 0, 0.36, 0, Math.PI * 2)
  head.holes.push(new Path().absarc(0, 0.14, 0.11, 0, Math.PI * 2))
  const blade = new Shape()
  blade.moveTo(-0.1, -0.3).lineTo(-0.1, -1.35).lineTo(0, -1.45).lineTo(0.1, -1.35)
  teeth.forEach((size, i) => {
    const y = -1.25 + i * 0.17
    blade.lineTo(0.1, y).lineTo(0.1 + size, y + 0.03).lineTo(0.1 + size, y + 0.1).lineTo(0.1, y + 0.13)
  })
  blade.lineTo(0.1, -0.3)
  const solid = { depth: 0.07, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 40 }
  add(part, new ExtrudeGeometry(head, solid), metal(color))
  add(part, new ExtrudeGeometry(blade, solid), metal(color))
  return part
}

function keys() {
  const g = new Group()
  add(g, new TorusGeometry(0.42, 0.045, 14, 70), metal(C.steel), [0, 0.72, 0])
  const one = key(C.brass, [0.12, 0.06, 0.14, 0.09])
  one.position.set(-0.2, 0.2, 0.06)
  one.rotation.z = -0.34
  const two = key(C.steel, [0.06, 0.13, 0.08, 0.12])
  two.position.set(0.12, 0.18, -0.1)
  two.rotation.z = 0.12
  const tag = new Group()
  add(tag, box(0.5, 0.84, 0.1, 0.14), plastic(C.sun), [0, -0.5, 0])
  add(tag, box(0.32, 0.42, 0.02, 0.04), plastic(C.white), [0, -0.58, 0.055])
  add(tag, new TorusGeometry(0.07, 0.025, 10, 30), metal(C.steel), [0, -0.05, 0])
  tag.position.set(0.44, 0.42, 0.04)
  tag.rotation.z = 0.62
  g.add(one, two, tag)
  return g
}

function bottle() {
  const g = new Group()
  const side = [[0, -1.05], [0.36, -1.05], [0.42, -1], [0.43, -0.9], [0.43, 0.42], [0.41, 0.56], [0.3, 0.7], [0.25, 0.76]]
  add(g, new LatheGeometry(side.map((p) => new Vector2(...p)), 64), plastic(C.marigold))
  add(g, new CylinderGeometry(0.432, 0.432, 0.1, 64), metal(C.steel), [0, -0.86, 0])
  add(g, new CylinderGeometry(0.25, 0.25, 0.1, 48), metal(C.steel), [0, 0.8, 0])
  add(g, new CylinderGeometry(0.29, 0.29, 0.26, 48), plastic(C.ink), [0, 0.96, 0])
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    add(g, new CylinderGeometry(0.018, 0.018, 0.22, 6), plastic(C.ink), [Math.cos(a) * 0.29, 0.96, Math.sin(a) * 0.29])
  }
  add(g, tube([[-0.24, 1.02, 0], [-0.2, 1.26, 0], [0, 1.34, 0], [0.2, 1.26, 0], [0.24, 1.02, 0]], 0.045), plastic(C.sun))
  const label = drawn(512, 256, (c, w, h) => {
    c.fillStyle = C.marigold; c.fillRect(0, 0, w, h)
    c.fillStyle = C.cobalt
    c.beginPath()
    for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.5 + Math.sin((x / w) * Math.PI * 8) * 34)
    c.lineTo(w, h); c.lineTo(0, h); c.fill()
  })
  add(g, new CylinderGeometry(0.434, 0.434, 0.62, 64, 1, true), plastic('#fff', { map: label }), [0, -0.3, 0])
  return g
}

function bag() {
  const g = new Group()
  add(g, box(1.45, 1.8, 0.62, 0.3), cloth(C.teal), [0, 0, 0])
  add(g, box(1.16, 0.8, 0.32, 0.16), cloth(C.sun), [0, -0.38, 0.36])
  add(g, box(1.0, 0.05, 0.05, 0.02), metal(C.steel), [0, -0.1, 0.52])
  add(g, box(0.06, 0.18, 0.04, 0.02), cloth(C.ink), [0.36, -0.2, 0.55])
  add(g, tube([[-0.62, 0.05, 0.32], [-0.6, 0.55, 0.34], [-0.3, 0.72, 0.36], [0.3, 0.72, 0.36], [0.6, 0.55, 0.34], [0.62, 0.05, 0.32]], 0.028), metal(C.steel))
  add(g, tube([[-0.26, 0.84, 0], [-0.2, 1.12, 0], [0, 1.18, 0], [0.2, 1.12, 0], [0.26, 0.84, 0]], 0.06), cloth(C.ink))
  for (const x of [-0.42, 0.42]) {
    add(g, tube([[x, 0.8, -0.25], [x * 1.1, 0.5, -0.62], [x * 1.2, -0.2, -0.66], [x * 1.1, -0.75, -0.3]], 0.085), cloth(C.ink))
  }
  add(g, new CircleGeometry(0.16, 40), plastic(C.marigold), [-0.38, -0.5, 0.525])
  return g
}

function phone() {
  const g = new Group()
  const screen = drawn(400, 800, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#0c7f86'); sky.addColorStop(1, '#6fdcc9')
    c.fillStyle = sky; c.fillRect(0, 0, w, h)
    c.fillStyle = C.sun; c.beginPath(); c.arc(w / 2, h * 0.68, 120, 0, 7); c.fill()
    c.fillStyle = C.ink; c.beginPath(); c.ellipse(w / 2, h * 1.02, 330, 190, 0, 0, 7); c.fill()
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 118px "Anek Latin Variable", sans-serif'
    c.fillText('9:41', w / 2, 230)
  })
  add(g, box(1.08, 2.12, 0.16, 0.08), plastic(C.marigold))
  add(g, box(0.98, 2.0, 0.17, 0.07), plastic('#0b1420', { roughness: 0.1 }), [0, 0, 0.01])
  const glass = add(g, new BoxGeometry(0.9, 1.88, 0.01), plastic('#fff', { map: screen, roughness: 0.12 }), [0, 0, 0.095])
  glass.material.emissive.set('#fff')
  glass.material.emissiveMap = screen
  glass.material.emissiveIntensity = 0.35
  add(g, box(0.44, 0.44, 0.08, 0.12), plastic(C.ink), [-0.24, 0.72, -0.1])
  return g
}

function headphones() {
  const g = new Group()
  const blue = plastic(C.cobalt)
  add(g, new TorusGeometry(0.86, 0.085, 18, 80, Math.PI), blue, [0, 0.12, 0])
  add(g, new TorusGeometry(0.78, 0.07, 14, 60, Math.PI * 0.6), cloth(C.ink), [0, 0.12, 0], [0, 0, Math.PI * 0.2])
  for (const side of [-1, 1]) {
    const cup = new Group()
    add(cup, new CylinderGeometry(0.42, 0.46, 0.22, 48), blue, [0, 0, 0], [0, 0, Math.PI / 2])
    add(cup, new TorusGeometry(0.31, 0.14, 18, 48), cloth(C.ink), [-side * 0.16, 0, 0], [0, Math.PI / 2, 0])
    add(cup, new CylinderGeometry(0.27, 0.27, 0.05, 40), plastic(side < 0 ? C.marigold : C.sun), [side * 0.12, 0, 0], [0, 0, Math.PI / 2])
    add(cup, new CylinderGeometry(0.045, 0.045, 0.5, 12), metal(C.steel), [0, 0.5, 0])
    cup.position.set(side * 0.88, -0.42, 0)
    cup.rotation.z = side * 0.06
    g.add(cup)
  }
  return g
}

function idCard() {
  const g = new Group()
  const face = drawn(720, 1000, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h)
    c.fillStyle = C.teal; c.fillRect(0, 0, w, 250)
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 84px "Anek Latin Variable", sans-serif'
    c.fillText('Student', w / 2, 160)
    c.fillStyle = C.marigold; c.beginPath(); c.roundRect(200, 300, 320, 360, 28); c.fill()
    c.fillStyle = C.ink; c.beginPath(); c.arc(360, 440, 76, 0, 7); c.fill()
    c.beginPath(); c.ellipse(360, 662, 135, 120, 0, Math.PI, 0); c.fill()
    c.fillRect(140, 730, 440, 44)
    c.fillStyle = '#9fb0bd'; c.fillRect(200, 806, 320, 28)
    c.fillStyle = C.ink
    for (let x = 150; x < 570; x += 14) c.fillRect(x, 880, (x * 7) % 9 + 3, 70)
  })
  add(g, box(1.16, 1.6, 0.05, 0.02), plastic('#fff', { roughness: 0.2 }), [0, -0.3, 0])
  add(g, new BoxGeometry(1.1, 1.53, 0.01), plastic('#fff', { map: face, roughness: 0.25 }), [0, -0.3, 0.027])
  add(g, box(0.26, 0.2, 0.09, 0.03), metal(C.steel), [0, 0.54, 0.01])
  add(g, tube([[-0.05, 0.6, 0], [-0.5, 1.0, 0.1], [-0.42, 1.42, 0.05], [0.1, 1.42, -0.1], [0.52, 1.12, 0], [0.05, 0.6, 0.04]], 0.05), cloth(C.marigold))
  return g
}

function book() {
  const g = new Group()
  add(g, box(1.42, 1.96, 0.05, 0.02), cloth(C.teal), [0, 0, 0.17])
  add(g, box(1.42, 1.96, 0.05, 0.02), cloth(C.teal), [0, 0, -0.17])
  add(g, box(0.06, 1.96, 0.38, 0.02), cloth(C.teal), [-0.7, 0, 0])
  add(g, new BoxGeometry(1.32, 1.86, 0.29), plastic('#fffaf0', { clearcoat: 0, roughness: 0.9 }), [0.0, 0, 0])
  add(g, box(0.07, 1.98, 0.41, 0.02), cloth(C.sun), [0.5, 0, 0])
  const label = drawn(500, 300, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h)
    c.strokeStyle = C.ink; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36)
    c.fillStyle = C.ink; c.font = '400 92px Shrikhand, serif'; c.textAlign = 'center'; c.fillText('Notes', w / 2, 175)
    c.fillRect(120, 215, 260, 10)
  })
  add(g, new BoxGeometry(0.84, 0.5, 0.012), plastic('#fff', { map: label, clearcoat: 0 }), [-0.12, 0.42, 0.2])
  return g
}

function glasses() {
  const g = new Group()
  const frame = plastic(C.ink)
  const lens = plastic('#bfeef0', { transparent: true, opacity: 0.45, roughness: 0.05, side: DoubleSide })
  for (const side of [-1, 1]) {
    add(g, new TorusGeometry(0.46, 0.065, 16, 64), frame, [side * 0.58, 0, 0])
    add(g, new CircleGeometry(0.45, 48), lens, [side * 0.58, 0, 0])
    add(g, box(0.16, 0.14, 0.1, 0.03), plastic(C.sun), [side * 1.08, 0.12, -0.02])
    add(g, tube([[side * 1.12, 0.12, -0.02], [side * 1.14, 0.12, -0.6], [side * 1.1, 0.08, -1.05], [side * 1.04, -0.2, -1.3]], 0.05), frame)
  }
  add(g, tube([[-0.16, 0.12, 0], [0, 0.2, 0.05], [0.16, 0.12, 0]], 0.055), frame)
  g.children.forEach((part) => { part.position.z += 0.4 })
  return g
}

function umbrella() {
  const g = new Group()
  const panels = 8
  const step = (Math.PI * 2) / panels
  for (let i = 0; i < panels; i++) {
    const skin = cloth(i % 2 ? C.white : C.sun, { side: DoubleSide })
    // Each panel dips between its ribs, like stretched cloth
    const panel = new SphereGeometry(1.25, 14, 14, i * step, step, 0, Math.PI * 0.4)
    const at = panel.attributes.position
    for (let v = 0; v < at.count; v++) {
      const y = at.getY(v)
      const across = ((Math.atan2(at.getZ(v), -at.getX(v)) + Math.PI * 4) % step) / step
      const dip = Math.sin(across * Math.PI) * 0.09 * (1 - y / 1.25)
      at.setXYZ(v, at.getX(v) * (1 - dip), y * 0.8 + dip * 0.8, at.getZ(v) * (1 - dip))
    }
    panel.computeVertexNormals()
    add(g, panel, skin, [0, 0.05, 0])
  }
  add(g, new ConeGeometry(0.05, 0.22, 16), metal(C.steel), [0, 1.14, 0])
  add(g, new CylinderGeometry(0.035, 0.035, 1.9, 14), metal(C.steel), [0, 0.15, 0])
  add(g, tube([[0, -0.75, 0], [0, -1.05, 0], [0.12, -1.26, 0], [0.3, -1.2, 0], [0.34, -1.02, 0]], 0.065), plastic(C.wood))
  g.children.forEach((part) => { part.position.y += 0.1 })
  return g
}

function wallet() {
  const g = new Group()
  const leather = cloth(C.leather, { clearcoat: 0.3, roughness: 0.6 })
  add(g, box(1.8, 1.25, 0.1, 0.06), leather, [0, 0, 0.12])
  add(g, box(1.8, 1.25, 0.1, 0.06), leather, [0, 0, -0.12])
  add(g, box(0.14, 1.25, 0.34, 0.07), leather, [-0.86, 0, 0])
  add(g, new BoxGeometry(1.5, 0.8, 0.03), plastic('#7fd6a8', { clearcoat: 0 }), [0.02, 0.36, 0], [0, 0, 0.05])
  add(g, box(1.1, 0.72, 0.03, 0.02), plastic(C.cobalt), [0.12, 0.42, 0.05], [0, 0, -0.1])
  add(g, box(0.3, 0.36, 0.13, 0.05), leather, [0.8, 0, 0.13])
  add(g, new CylinderGeometry(0.08, 0.08, 0.05, 24), metal(C.brass), [0.8, 0, 0.21], [Math.PI / 2, 0, 0])
  const stitch = plastic(C.marigold)
  for (let x = -0.78; x < 0.6; x += 0.11) for (const y of [-0.54, 0.54]) add(g, new BoxGeometry(0.06, 0.018, 0.01), stitch, [x, y, 0.172])
  return g
}

function cube() {
  const g = new Group()
  const faces = [C.sun, C.marigold, C.white, C.cobalt, '#1fa35c', '#e5344a']
  const sticker = faces.map((color) => plastic(color))
  const body = plastic(C.ink)
  let n = 5
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
    const piece = new Group()
    add(piece, box(0.58, 0.58, 0.58, 0.06), body)
    const next = () => sticker[(n = (n * 17 + 11) % 97) % 6]
    if (z) add(piece, box(0.48, 0.48, 0.03, 0.014), next(), [0, 0, z * 0.29])
    if (y) add(piece, box(0.48, 0.03, 0.48, 0.014), next(), [0, y * 0.29, 0])
    if (x) add(piece, box(0.03, 0.48, 0.48, 0.014), next(), [x * 0.29, 0, 0])
    piece.position.set(x * 0.6, y * 0.6, z * 0.6)
    const layer = y === 1 ? 0.42 : 0
    piece.position.applyAxisAngle(new Vector3(0, 1, 0), layer)
    piece.rotation.y = layer
    g.add(piece)
  }
  g.scale.setScalar(0.95)
  return g
}

export const MODELS = {
  KEYS: keys, BOTTLE: bottle, BAG: bag, PHONE: phone, HEADPHONES: headphones, ID_CARD: idCard,
  BOOK: book, GLASSES: glasses, UMBRELLA: umbrella, WALLET: wallet, OTHER: cube,
}

// The way each thing is turned in its still picture
export const POSES = {
  KEYS: [0.1, -0.35, 0.12], BOTTLE: [0.28, 0.3, -0.32], BAG: [0.14, -0.5, 0.06], PHONE: [-0.12, 0.5, 0.16], HEADPHONES: [0.12, 0.55, -0.1],
  ID_CARD: [0, -0.4, -0.1], BOOK: [-0.18, 0.55, 0.1], GLASSES: [0.4, -0.45, 0.08], UMBRELLA: [0.5, 0.2, -0.45], WALLET: [-0.2, -0.45, 0.1], OTHER: [0.55, 0.7, 0],
}

// The college on the hill, about 4 units wide. Its base is at y = 0
export function campus() {
  const g = new Group()
  const wall = plastic(C.brick, { clearcoat: 0, roughness: 0.8 })
  const trim = plastic(C.stone, { clearcoat: 0, roughness: 0.8 })
  const glass = plastic('#17466b', { roughness: 0.15 })
  const roof = plastic(C.teal, { clearcoat: 0.2 })

  const arch = (w, h) => {
    const s = new Shape()
    s.moveTo(-w / 2, 0).lineTo(-w / 2, h - w / 2).absarc(0, h - w / 2, w / 2, Math.PI, 0, true).lineTo(w / 2, 0)
    return new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 20 })
  }
  const opening = (x, y, z, w, h, turn = 0) => {
    const part = new Group()
    add(part, arch(w * 1.35, h * 1.14), trim)
    add(part, arch(w, h), glass, [0, h * 0.02, 0.02])
    part.position.set(x, y, z)
    part.rotation.y = turn
    g.add(part)
  }

  // Wings
  add(g, new BoxGeometry(4.6, 1.15, 1), wall, [0, 0.57, 0])
  add(g, new BoxGeometry(4.75, 0.1, 1.12), trim, [0, 1.17, 0])
  add(g, new BoxGeometry(4.7, 0.09, 1.08), trim, [0, 0.6, 0])
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (0.86 + i * 0.4)
      opening(x, 0.1, 0.5, 0.2, 0.4)
      opening(x, 0.7, 0.5, 0.17, 0.34)
    }
    // End blocks with domes
    add(g, new BoxGeometry(0.62, 1.55, 1.2), wall, [side * 2.35, 0.77, 0])
    add(g, new BoxGeometry(0.74, 0.1, 1.32), trim, [side * 2.35, 1.56, 0])
    add(g, new SphereGeometry(0.31, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), roof, [side * 2.35, 1.61, 0.1])
    add(g, new ConeGeometry(0.03, 0.26, 10), metal(C.brass), [side * 2.35, 2.02, 0.1])
    opening(side * 2.35, 0.75, 0.6, 0.26, 0.55)
  }

  // Porch
  for (const x of [-0.52, -0.2, 0.2, 0.52]) add(g, new CylinderGeometry(0.055, 0.065, 0.92, 20), trim, [x, 0.5, 0.82])
  add(g, new BoxGeometry(1.34, 0.12, 0.5), trim, [0, 1.0, 0.72])
  const gable = new Shape()
  gable.moveTo(-0.7, 0).lineTo(0, 0.34).lineTo(0.7, 0)
  add(g, new ExtrudeGeometry(gable, { depth: 0.44, bevelEnabled: false }), wall, [0, 1.06, 0.5])
  for (let i = 0; i < 3; i++) add(g, new BoxGeometry(1.5 + i * 0.2, 0.06, 0.3), trim, [0, 0.09 - i * 0.05, 1.0 + i * 0.12])
  opening(0, 0.06, 0.51, 0.36, 0.7)

  // Clock tower
  add(g, new BoxGeometry(0.86, 2.7, 0.86), wall, [0, 1.6, 0])
  for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) add(g, new BoxGeometry(0.12, 2.8, 0.12), trim, [x, 1.6, z])
  add(g, new BoxGeometry(1.06, 0.1, 1.06), trim, [0, 2.06, 0])
  add(g, new BoxGeometry(1.08, 0.12, 1.08), trim, [0, 3.0, 0])
  opening(0, 1.45, 0.43, 0.24, 0.52)
  const face = drawn(512, 512, (c) => {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill()
    c.strokeStyle = C.ink; c.lineCap = 'round'
    c.translate(256, 256)
    for (let i = 0; i < 12; i++) { c.lineWidth = i % 3 ? 12 : 24; c.beginPath(); c.moveTo(0, -222); c.lineTo(0, i % 3 ? -192 : -176); c.stroke(); c.rotate(Math.PI / 6) }
    c.lineWidth = 26; c.beginPath(); c.moveTo(0, 0); c.lineTo(-92, -62); c.stroke()
    c.lineWidth = 18; c.beginPath(); c.moveTo(0, 0); c.lineTo(112, -128); c.stroke()
  })
  for (const turn of [0, Math.PI / 2, -Math.PI / 2]) {
    const clock = new Group()
    add(clock, new CylinderGeometry(0.37, 0.37, 0.06, 48), metal(C.brass), [0, 0, 0.44], [Math.PI / 2, 0, 0])
    add(clock, new CircleGeometry(0.32, 48), plastic('#fff', { map: face, clearcoat: 0 }), [0, 0, 0.475])
    clock.position.y = 2.53
    clock.rotation.y = turn
    g.add(clock)
  }
  // Belfry
  for (const x of [-0.34, 0.34]) for (const z of [-0.34, 0.34]) add(g, new CylinderGeometry(0.05, 0.05, 0.5, 14), trim, [x, 3.3, z])
  add(g, new SphereGeometry(0.17, 24, 16), metal(C.brass), [0, 3.32, 0])
  add(g, new BoxGeometry(0.98, 0.09, 0.98), trim, [0, 3.58, 0])
  add(g, new ConeGeometry(0.66, 0.95, 4), roof, [0, 4.1, 0], [0, Math.PI / 4, 0])
  add(g, new CylinderGeometry(0.015, 0.015, 0.6, 8), metal(C.brass), [0, 4.8, 0])
  const flag = new Shape()
  flag.moveTo(0, 0).lineTo(0.42, -0.12).lineTo(0, -0.24)
  add(g, new ExtrudeGeometry(flag, { depth: 0.015, bevelEnabled: false }), cloth(C.sun), [0.01, 5.08, 0])

  // Trees
  const leaf = [cloth(C.marigold), cloth('#ff9a1f'), cloth('#1f9e77')]
  const tree = (x, z, size, color) => {
    add(g, new CylinderGeometry(0.05 * size, 0.07 * size, 0.7 * size, 10), plastic(C.wood), [x, 0.3 * size, z])
    for (const [dx, dy, dz, r] of [[0, 1, 0, 0.42], [-0.28, 0.82, 0.08, 0.3], [0.28, 0.84, -0.05, 0.32], [0.08, 1.24, 0.05, 0.28], [-0.12, 0.8, 0.26, 0.26]]) {
      add(g, new IcosahedronGeometry(r * size, 3), leaf[color], [x + dx * size, dy * size * 0.9, z + dz * size])
    }
  }
  tree(-3.15, 0.3, 1.15, 0)
  tree(3.2, 0.2, 1.3, 1)
  tree(-1.75, 1.0, 0.62, 2)
  tree(1.75, 1.05, 0.7, 0)
  tree(-3.8, -0.1, 0.8, 1)
  tree(3.95, 0.3, 0.75, 2)
  return g
}
