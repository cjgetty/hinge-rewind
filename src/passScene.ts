import {
  AmbientLight, CanvasTexture, DirectionalLight, DoubleSide, FrontSide, Group, MathUtils, Mesh, MeshPhongMaterial,
  PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three'

export type PassScene = {
  flip: (back: boolean) => void
  tilt: (x: number, y: number) => void
  dispose: () => void
}

function ticketTexture(days: number, face: 'front' | 'back' | 'stack') {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 472
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 768, 472)
  gradient.addColorStop(0, face === 'front' ? '#f3f7c0' : face === 'back' ? '#453052' : '#f7cbc1')
  gradient.addColorStop(1, face === 'front' ? '#cddc76' : face === 'back' ? '#281935' : '#db95ab')
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.roundRect(0, 0, 768, 472, 35)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  for (const x of [0, 768]) {
    ctx.beginPath()
    ctx.arc(x, 237, 30, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(17, 17, 734, 438, 25)
  ctx.clip()
  ctx.globalAlpha = 0.07
  ctx.strokeStyle = face === 'back' ? '#fffaf3' : '#332042'
  ctx.lineWidth = 1.5
  for (let x = -400; x < 800; x += 9) {
    ctx.beginPath()
    ctx.moveTo(x, 472)
    ctx.lineTo(x + 390, 0)
    ctx.stroke()
  }
  ctx.restore()
  const ink = face === 'back' ? '#edf3ad' : '#34233f'
  ctx.strokeStyle = ink
  ctx.lineWidth = 2
  ctx.setLineDash([7, 8])
  ctx.beginPath()
  ctx.moveTo(597, 35)
  ctx.lineTo(597, 437)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = ink
  ctx.font = '700 23px system-ui'
  ctx.fillText(face === 'front' ? 'R E C A P   P A S S' : 'H I N G E   R E W I N D', 65, 89)
  ctx.font = '170px Georgia'
  ctx.fillText(face === 'front' ? String(days) : '↶', 55, 307)
  ctx.font = '700 26px system-ui'
  ctx.fillText(face === 'front' ? 'DAYS' : 'THE STORY SO FAR', 66, 389)
  ctx.font = '86px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText('✦', 672, 261)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function createPassScene(host: HTMLDivElement, days: number, onUnavailable: () => void, onFirstFrame: () => void): PassScene | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    return null
  }

  const world = new Scene()
  world.add(new AmbientLight(0xfff3ed, 1.75))
  const keyLight = new DirectionalLight(0xfff4d4, 2.0)
  keyLight.position.set(-2.5, 3.25, 4)
  world.add(keyLight)
  const rimLight = new DirectionalLight(0xe0bbfa, 0.85)
  rimLight.position.set(3, -1.5, -2)
  world.add(rimLight)
  const camera = new PerspectiveCamera(35, 1, 0.1, 40)
  camera.position.z = 7.4
  const geometry = new PlaneGeometry(3.2, 1.97)
  const textures = (['front', 'back', 'stack'] as const).map(face => ticketTexture(days, face))
  const materials = textures.map(map => new MeshPhongMaterial({ map, alphaTest: 0.4, side: DoubleSide, shininess: 28, specular: 0x363636 }))
  const stack = new Mesh(geometry, materials[2])
  stack.position.set(-0.29, 0.04, -0.37)
  stack.rotation.set(-0.09, -0.28, 0.27)
  world.add(stack)

  const pass = new Group()
  pass.position.set(0.27, 0.01, 0.07)
  pass.rotation.set(-0.27, -0.2, -0.19)
  const front = new Mesh(geometry, materials[0])
  const back = new Mesh(geometry, materials[1])
  back.rotation.y = Math.PI
  back.position.z = -0.012
  front.material.side = back.material.side = FrontSide
  pass.add(front, back)
  world.add(pass)
  renderer.domElement.className = 'pass-canvas'
  host.appendChild(renderer.domElement)

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let requestId = 0
  let firstFrame = true
  let unavailable = false
  let backVisible = false
  let tiltX = 0
  let tiltY = 0

  function render() {
    requestId = 0
    if (unavailable) return
    const destinationX = reduced.matches ? 0 : 0.13 + tiltY
    const destinationY = (backVisible ? Math.PI : 0) + (reduced.matches ? 0 : -0.2 + tiltX)
    const easing = reduced.matches ? 1 : 0.19
    pass.rotation.x = MathUtils.lerp(pass.rotation.x, destinationX, easing)
    pass.rotation.y = MathUtils.lerp(pass.rotation.y, destinationY, easing)
    stack.rotation.y = -0.28 + (reduced.matches ? 0 : pass.rotation.y % Math.PI * 0.13)
    renderer.render(world, camera)
    if (firstFrame) {
      firstFrame = false
      onFirstFrame()
    }

    if (Math.abs(pass.rotation.x - destinationX) + Math.abs(pass.rotation.y - destinationY) > 0.001) schedule()
  }

  function schedule() {
    if (!unavailable && !requestId) requestId = requestAnimationFrame(render)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    camera.aspect = width / height
    camera.position.z = Math.max(7.1, 8.2 / camera.aspect)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.setSize(width, height, false)
    schedule()
  }

  function contextLost(event: Event) {
    event.preventDefault()
    unavailable = true
    cancelAnimationFrame(requestId)
    onUnavailable()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(host)
  reduced.addEventListener('change', schedule)
  renderer.domElement.addEventListener('webglcontextlost', contextLost)
  resize()

  return {
    flip(back) {
      backVisible = back
      schedule()
    },
    tilt(x, y) {
      if (reduced.matches) return
      tiltX = MathUtils.clamp(x, -0.7, 0.7)
      tiltY = MathUtils.clamp(y, -0.45, 0.45)
      schedule()
    },
    dispose() {
      cancelAnimationFrame(requestId)
      observer.disconnect()
      reduced.removeEventListener('change', schedule)
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      geometry.dispose()
      materials.forEach(material => material.dispose())
      textures.forEach(texture => texture.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
