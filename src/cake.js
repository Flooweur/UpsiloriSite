import * as T from 'three'
import site from '../site.js'

const tau = Math.PI * 2
const sphere = new T.SphereGeometry(1, 28, 20)
const materials = new Map()
const milk = '#fff6e6',
  pink = site.frosting,
  cocoa = '#4d2840'

function part(parent, geometry, color, x, y, z) {
  if (!materials.has(color))
    materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.36 }))
  const mesh = new T.Mesh(geometry, materials.get(color))
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function puff(parent, color, x, y, z, width, height = width, depth = width) {
  const mesh = part(parent, sphere, color, x, y, z)
  mesh.scale.set(width, height, depth)
  return mesh
}
function group(parent, x = 0, y = 0, z = 0) {
  const node = new T.Group()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}
function line(parent, points, radius, color) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  return part(
    parent,
    new T.TubeGeometry(curve, points.length * 3, radius, 8),
    color,
    0,
    0,
    0,
  )
}
function lathe(parent, color, profile) {
  const geometry = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    192,
  )
  return part(parent, geometry, color, 0, 0, 0)
}

// Seeds and frosting pearls share geometry. Batch these static details by color.
function batchDetails(root) {
  root.updateMatrixWorld()
  const byMaterial = new Map()
  root.traverse((node) => {
    if (node.geometry !== sphere) return
    if (!byMaterial.has(node.material)) byMaterial.set(node.material, [])
    byMaterial.get(node.material).push(node)
  })
  for (const [material, nodes] of byMaterial) {
    const tiny = nodes[0].scale.x < 0.08
    const geometry = tiny ? new T.SphereGeometry(1, 10, 8) : sphere
    const batch = new T.InstancedMesh(geometry, material, nodes.length)
    nodes.forEach((node, i) => {
      batch.setMatrixAt(i, node.matrixWorld)
      node.removeFromParent()
    })
    root.add(batch)
  }
}

function layers(root) {
  lathe(root, '#0786cb', [
    [0, -1.62],
    [1.64, -1.62],
    [1.78, -1.59],
    [2.09, -1.48],
    [2.16, -1.41],
    [2.15, -1.36],
    [2.08, -1.32],
    [1.82, -1.4],
    [0, -1.4],
  ])
  lathe(root, '#95e6ff', [
    [0, -1.39],
    [1.81, -1.39],
    [2.06, -1.32],
    [2.11, -1.33],
    [2.08, -1.3],
    [1.88, -1.31],
    [1.76, -1.35],
    [0, -1.35],
  ])
  lathe(root, pink, [
    [0, -1.35],
    [1.49, -1.35],
    [1.57, -1.3],
    [1.59, -1.24],
    [1.59, -0.19],
    [1.54, -0.14],
    [0, -0.14],
  ])
  lathe(root, milk, [
    [0, -0.82],
    [1.56, -0.82],
    [1.61, -0.79],
    [1.61, -0.7],
    [1.57, -0.66],
    [0, -0.66],
  ])
  const icing = lathe(root, milk, [
    [0, -0.36],
    [1.55, -0.36],
    [1.61, -0.36],
    [1.65, -0.33],
    [1.67, -0.28],
    [1.67, -0.16],
    [1.66, -0.1],
    [1.62, -0.045],
    [1.56, -0.01],
    [1.48, 0],
    [0, 0],
  ])
  const pos = icing.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getX(i), pos.getZ(i))
    const dip =
      ((1 + Math.cos(16 * a)) / 2) ** 1.45 * (0.21 + 0.075 * Math.cos(8 * a))
    pos.setY(
      i,
      pos.getY(i) -
        dip * Math.min(1, Math.max(0, (-pos.getY(i) - 0.12) / 0.16)),
    )
  }
  icing.geometry.computeVertexNormals()
  for (let i = 0; i < 38; i++) {
    const a = (i * tau) / 38
    puff(
      root,
      milk,
      1.56 * Math.sin(a),
      -1.22,
      1.56 * Math.cos(a),
      0.154,
      0.147,
      0.154,
    )
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    puff(
      root,
      i % 2 ? '#f54470' : '#ffe07b',
      1.596 * Math.sin(a),
      -0.96,
      1.596 * Math.cos(a),
      0.047,
    )
  }
}

function berry(root, a) {
  const fruit = group(root, 1.28 * Math.sin(a), 0.21, 1.28 * Math.cos(a))
  fruit.rotation.y = a
  fruit.rotation.x = 0.27
  const body = puff(fruit, '#ef3156', 0, 0, 0, 0.24, 0.31, 0.24)
  body.geometry = sphere.clone()
  const p = body.geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const w = 1 - 0.28 * p.getY(i)
    p.setXYZ(i, p.getX(i) * w, p.getY(i), p.getZ(i) * w)
  }
  body.geometry.computeVertexNormals()
  for (let j = 0; j < 3; j++) {
    const y = j * 0.47 - 0.35
    const radius = 0.24 * Math.sqrt(1 - y * y) * (1 - 0.28 * y)
    for (let k = -2; k <= 2; k++) {
      const t = (k + (j % 2) * 0.5) * 0.74
      puff(
        fruit,
        '#ffcc7c',
        radius * Math.sin(t),
        0.31 * y,
        radius * Math.cos(t),
        0.014,
        0.025,
        0.014,
      )
    }
  }
}

function cream(root, a) {
  const dollop = group(root, 1.32 * Math.sin(a), 0.11, 1.32 * Math.cos(a))
  const geo = new T.LatheGeometry(
    [
      [0, -0.13],
      [0.16, -0.13],
      [0.22, -0.08],
      [0.23, 0],
      [0.21, 0.07],
      [0.16, 0.13],
      [0.12, 0.17],
      [0.08, 0.22],
      [0.04, 0.27],
      [0, 0.32],
    ].map((p) => new T.Vector2(...p)),
    64,
  )
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const w = 1 + 0.14 * Math.sin(6 * Math.atan2(x, z) + y * 14)
    p.setXYZ(i, x * w + y * y, y, z * w)
  }
  geo.computeVertexNormals()
  part(dollop, geo, milk, 0, 0, 0)
}

function bunny(root) {
  const head = group(root, 0, 0.62, 0.04)
  const eyes = group(head, 0, 0.088, 0)
  const happyEyes = group(head, 0, 0.088, 0)
  const ears = []
  puff(head, milk, 0, 0, 0, 0.73, 0.62, 0.59)
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.31, 0.47, 0)
    ears.push(ear)
    puff(ear, milk, 0, 0.35, 0, 0.196, 0.53, 0.166)
    puff(ear, '#ff9bb0', 0, 0.38, 0.085, 0.118, 0.41, 0.091)
    puff(eyes, cocoa, s * 0.26, 0, 0.554, 0.061, 0.084, 0.044)
    puff(eyes, 'white', s * 0.25, 0.029, 0.591, 0.016)
    line(
      happyEyes,
      [
        [s * 0.18, 0, 0.574],
        [s * 0.26, 0.066, 0.551],
        [s * 0.34, 0, 0.526],
      ],
      0.021,
      cocoa,
    )
    puff(
      head,
      '#ff8fa8',
      s * 0.434,
      -0.027,
      0.468,
      0.116,
      0.061,
      0.025,
    ).rotation.y = s * 0.52
    puff(head, milk, s * 0.44, -0.45, 0.42, 0.18, 0.16, 0.19)
    line(
      head,
      [
        [0, 0.03, 0.591],
        [s * 0.055, -0.02, 0.593],
        [s * 0.115, 0.013, 0.584],
      ],
      0.016,
      cocoa,
    )
  }
  puff(head, cocoa, 0, 0.052, 0.59, 0.041, 0.028, 0.026)
  const bow = group(head, 0.46, 0.54, 0.24)
  bow.rotation.z = -0.31
  for (const s of [-1, 1])
    puff(bow, '#fb487b', s * 0.14, 0, 0, 0.15, 0.13, 0.087).rotation.z =
      s * 0.23
  puff(bow, '#ff779d', 0, 0, 0.055, 0.091)
  return { head, eyes, happyEyes, ears }
}

function candle(root, x, z, color, height) {
  const holder = group(root, x, 0, z)
  part(
    holder,
    new T.CylinderGeometry(0.087, 0.087, height, 24),
    milk,
    0,
    height / 2,
    0,
  )
  const spiral = Array.from({ length: 81 }, (_, i) => {
    const y = (i / 80) * (height - 0.06) + 0.03
    return [0.081 * Math.cos(y * 26), y, 0.081 * Math.sin(y * 26)]
  })
  line(holder, spiral, 0.018, color)
  line(
    holder,
    [
      [0, height, 0],
      [0, height + 0.06, 0],
      [0.013, height + 0.14, 0],
    ],
    0.014,
    cocoa,
  )
  const flame = group(holder, 0, height + 0.09, 0)
  const fire = lathe(flame, '#ff9c18', [
    [0, 0],
    [0.062, 0.018],
    [0.107, 0.08],
    [0.106, 0.151],
    [0.075, 0.216],
    [0, 0.36],
  ])
  fire.material.emissive.set('#ff7600')
  puff(
    flame,
    '#fff688',
    0,
    0.116,
    0.071,
    0.068,
    0.107,
    0.041,
  ).material.emissive.set('#ffd944')
  const glow = new T.PointLight('#ffab39', 0.42, 1.6)
  flame.add(glow)
  return flame
}

export function mountCake(canvas, reduced) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 30)
  camera.position.set(0, 3.8, 12)
  camera.lookAt(0, 0, 0)
  scene.add(new T.HemisphereLight('#fffafa', '#c6d9fc', 1.72))
  const sun = new T.DirectionalLight('#fff7e7', 1.63)
  sun.position.set(-4, 7, 5)
  scene.add(sun)
  const rim = new T.DirectionalLight('#e1ffff', 1.8)
  rim.position.set(4, 4, -4)
  scene.add(rim)
  const root = group(scene)
  layers(root)
  for (let i = 0; i < 16; i++) (i % 2 ? berry : cream)(root, (tau * i) / 16)
  batchDetails(root)
  const { head, eyes, happyEyes, ears } = bunny(root)
  let wishStart = -Infinity
  const flames = site.birthday
    ? [
        candle(root, -0.94, 0.39, '#9979ff', 1.15),
        candle(root, 0.94, 0.39, '#fe5887', 1.15),
      ]
    : []
  let angle = 0,
    grab = null,
    last = 0
  function render(t = performance.now()) {
    const time = reduced.matches ? 0 : t * 0.001
    root.rotation.y = angle + 0.072 * Math.sin(time * 0.83)
    head.rotation.z = 0.055 * Math.sin(time * 1.5)
    // Two small hops with a delayed ear flick when the candles go out.
    const elapsed = (t - wishStart) / 1000
    const u = reduced.matches ? 1 : Math.min(1, elapsed / 0.94)
    const phase = (u * 2) % 1
    head.position.y = 0.62 + 4 * phase * (1 - phase) * (u < 0.5 ? 0.24 : 0.12)
    ears.forEach((ear, i) => {
      ear.rotation.z =
        (i === 0 ? 1 : -1) * (0.2 + 0.17 * Math.sin(u * tau * 2) * (1 - u))
    })
    eyes.scale.y =
      1 - 0.94 * Math.max(0, 1 - Math.abs((time % 4.1) - 3.85) / 0.115)
    flames.forEach((f, i) => {
      f.rotation.z = 0.092 * Math.sin(time * 6 + i)
      f.scale.y = 0.98 + 0.07 * Math.sin(time * 9 + i)
    })
    renderer.render(scene, camera)
  }
  let animation
  function frame(t) {
    if (t - last >= 30) {
      render(t)
      last = t
    }
    animation = requestAnimationFrame(frame)
  }
  function updateMotion() {
    cancelAnimationFrame(animation)
    if (!reduced.matches && !canvas.hidden)
      animation = requestAnimationFrame(frame)
    else if (!canvas.hidden) render()
  }
  reduced.addEventListener('change', updateMotion)
  canvas.addEventListener('webglcontextlost', updateMotion)
  new ResizeObserver(() => {
    const size = canvas.clientWidth
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
    renderer.setSize(size, size, false)
    const radius = 2.52
    camera.top = camera.right = radius
    camera.bottom = camera.left = -radius
    camera.updateProjectionMatrix()
    render()
  }).observe(canvas)
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    grab = { x: e.clientX, angle }
  }
  canvas.onpointermove = (e) => {
    if (grab) {
      angle = grab.angle + ((e.clientX - grab.x) * tau) / canvas.clientWidth
      render(performance.now())
    }
  }
  canvas.onlostpointercapture = () => {
    grab = null
  }
  canvas.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      angle += e.key === 'ArrowRight' ? 0.25 : -0.25
      render()
    }
  }
  updateMotion()
  return (lit) => {
    if (!lit && site.birthday) wishStart = performance.now()
    happyEyes.visible = site.birthday && !lit
    eyes.visible = !happyEyes.visible
    flames.forEach((f) => (f.visible = lit))
    render(performance.now())
  }
}
