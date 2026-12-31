// Draws each 3D model as a still picture. tools/pictures.mjs opens this page and saves them.
import '@fontsource-variable/anek-latin/wdth.css'
import '@fontsource/shrikhand/latin-400.css'
import { Box3, PerspectiveCamera, Scene, Sphere, WebGLRenderer } from 'three'
import { addLights, makeRoom } from '../src/three/light.js'
import { campus, MODELS, POSES } from '../src/three/models.js'

await Promise.all([document.fonts.load('400 40px Shrikhand'), document.fonts.load('700 40px "Anek Latin Variable"')])
const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setSize(960, 960, false)
const room = makeRoom(renderer)

window.shoot = (name) => {
  const scene = new Scene()
  addLights(scene, room)
  const model = name === 'CAMPUS' ? campus() : MODELS[name]()
  if (POSES[name]) model.rotation.set(...POSES[name])
  scene.add(model)
  const ball = new Box3().setFromObject(model).getBoundingSphere(new Sphere())
  const camera = new PerspectiveCamera(24, 1, 0.1, 50)
  camera.position.copy(ball.center)
  camera.position.z += (ball.radius * 0.93) / Math.sin((12 * Math.PI) / 180)
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL('image/png')
}
window.names = [...Object.keys(MODELS), 'CAMPUS']
