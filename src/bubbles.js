import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  SphereGeometry,
  ShaderMaterial,
  Mesh,
} from 'three'

// Position relative et rayon en proportion du petit côté de l’écran.
const positions = [
  [0.08, 0.32, 0.045],
  [0.135, 0.64, 0.069],
  [0.08, 0.72, 0.018],
  [0.28, 0.9, 0.026],
  [0.76, 0.14, 0.037],
  [0.28, 0.16, 0.021],
  [0.44, 0.11, 0.03],
  [0.59, 0.91, 0.023],
  [0.49, 0.845, 0.04],
]

export function mountBubbles(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 2000)
  camera.position.z = 1000
  const sphere = new SphereGeometry(1, 48, 32)
  const film = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 n;
      void main(){
        n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec3 n;
      void main(){
        vec3 v=normalize(n);
        float edge=pow(1.-v.z,2.);
        vec3 sheen=.62+.38*cos(vec3(0.,2.1,4.2)+v.z*9.+v.y*4.+v.x);
        float glint=pow(max(0.,dot(v,normalize(vec3(-.34,.74,.56)))),90.);
        float glow=pow(max(0.,dot(v,normalize(vec3(.25,-.85,.46)))),22.);
        float alpha=.025+edge*.85+glint+glow*.38;
        gl_FragColor=vec4(mix(sheen,vec3(1.),min(1.,glint*2.+edge*.65)),alpha);
        #include <colorspace_fragment>
      }
    `,
  })
  const bubbles = positions.map(() => {
    const mesh = new Mesh(sphere, film)
    scene.add(mesh)
    return mesh
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let width,
    height,
    animation,
    last = 0
  function draw(time) {
    const scale = Math.min(width, height)
    bubbles.forEach((bubble, i) => {
      const [x, y, size] = positions[i]
      bubble.position.set(
        (x - 0.5) * width + Math.sin(time * 0.0003 + i) * scale * 0.018,
        (0.5 - y) * height + Math.cos(time * 0.0005 + i * 3) * scale * 0.033,
        0,
      )
      bubble.scale.setScalar(size * scale)
    })
    renderer.render(scene, camera)
  }
  function frame(t) {
    if (t - last > 40) {
      draw(t)
      last = t
    }
    animation = requestAnimationFrame(frame)
  }
  function update() {
    cancelAnimationFrame(animation)
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
    renderer.setSize(width, height, false)
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.updateProjectionMatrix()
    draw(0)
    if (!reduced.matches) animation = requestAnimationFrame(frame)
  }
  reduced.addEventListener('change', update)
  new ResizeObserver(update).observe(canvas)
  update()
}
