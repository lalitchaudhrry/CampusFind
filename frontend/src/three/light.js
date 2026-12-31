import { AmbientLight, DirectionalLight, PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const makeRoom = (renderer) => {
  const generator = new PMREMGenerator(renderer)
  const texture = generator.fromScene(new RoomEnvironment(), 0.04).texture
  generator.dispose()
  return texture
}

export const addLights = (scene, room) => {
  scene.environment = room
  scene.environmentIntensity = 0.6
  const sun = new DirectionalLight('#fff3dc', 1.9)
  sun.position.set(-3, 5, 6)
  const back = new DirectionalLight('#9fe8ff', 1.2)
  back.position.set(5, 1, -4)
  scene.add(sun, back, new AmbientLight('#ffffff', 0.2))
}
