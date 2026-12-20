import '@fontsource-variable/nunito/index.css'
import './style.css'
import site from '../site.js'

const $ = (selector) => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
document.title = site.birthday
  ? site.greeting + ' ' + site.name + '!'
  : site.name
$('.brand span').textContent = site.name
$('#greeting').textContent = site.birthday
  ? site.greeting
  : 'Bonjour, moi c’est'
$('strong').textContent = site.name + (site.birthday ? '!' : '')
$('#intro').textContent = site.birthday ? site.invitation : site.intro
$('.actions').hidden = $('#sound').hidden = !site.birthday
const palette = ['#ffffff', '#ff83b0', '#ffcf59', '#a28af4', '#7bdfcc']
const bubbles = [
  [11, 16, 6],
  [24, 10, 2.1],
  [38, 77, 3],
  [49, 33, 3.8],
  [54, 25, 1.9],
  [69, 10, 4.2],
  [88, 16, 7],
  [95, 74, 3.7],
  [5, 62, 2],
]
for (const [x, y, size] of bubbles) {
  const orb = document.createElement('i')
  orb.style.cssText =
    'left:' +
    x +
    '%;top:' +
    y +
    '%;width:' +
    size +
    'vmin;animation-delay:-' +
    x / 10 +
    's'
  $('.decor').append(orb)
}
let lit = site.birthday
let revealTimer
const preview = $('#fallback')
function showPreview(active) {
  preview.src = active ? '/cake.webp' : '/wish.webp'
}
let candles = showPreview
candles(lit)
preview.hidden = false
function fallback() {
  $('canvas').hidden = $('.tip').hidden = true
  candles = showPreview
  candles(lit)
  $('#fallback').hidden = false
}
$('canvas').addEventListener('webglcontextlost', fallback)
import('./cake.js')
  .then(({ mountCake }) => {
    candles = mountCake($('canvas'), reduced)
    candles(lit)
    preview.hidden = true
  })
  .catch(fallback)

let audio
const sound = $('#sound')
function chime(notes) {
  if (sound.ariaPressed !== 'true') return
  audio ??= new AudioContext()
  audio.resume()
  notes.forEach((hz, i) => {
    const start = audio.currentTime + i * 0.14
    const tone = audio.createOscillator(),
      gain = audio.createGain()
    tone.frequency.value = hz
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.09, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85)
    tone.connect(gain).connect(audio.destination)
    tone.start(start)
    tone.stop(start + 0.9)
  })
}
sound.onclick = () => {
  const active = sound.ariaPressed !== 'true'
  sound.ariaPressed = String(active)
  sound.title = active ? 'Désactiver le son' : 'Activer le son'
  if (!active) audio?.suspend()
  else chime([523, 784])
}

function celebrate() {
  if (reduced.matches) return
  const layer = document.createElement('div')
  layer.className = 'confetti'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  for (let i = 0; i < 100; i++) {
    const bit = document.createElement('i')
    bit.style.background = palette[i % 5]
    bit.style.left = Math.random() * 100 + '%'
    layer.append(bit)
    bit.animate(
      [
        { transform: 'translateY(-5vh)' },
        {
          transform:
            'translate(8vw,110vh) rotate(' + Math.random() * 1080 + 'deg)',
        },
      ],
      { duration: 1600 + Math.random() * 1600, delay: Math.random() * 600 },
    )
  }
  setTimeout(() => layer.remove(), 4000)
}
let hasLetter = false
async function readLetter() {
  const response = await fetch('/message.txt', { cache: 'no-store' })
  if (
    !response.ok ||
    !response.headers.get('content-type')?.startsWith('text/plain')
  )
    return
  const text = (await response.text()).trim()
  if (!text) return
  const lines = text.split(/\r?\n/)
  const signature = lines.length > 1 ? lines.pop() : ''
  const body = lines.join('\n').trim()
  $('article').textContent = body
  $('dialog b').textContent = signature
  $('#letter').hidden = false
  hasLetter = true
  // Short notes appear immediately. Long letters stay readable in the dialog.
  if (body.length <= 135 && lines.length <= 4 && signature.length <= 50) {
    $('#intro').textContent = body
    $('#signature').textContent = signature
  }
}
if (site.birthday) readLetter().catch(() => {})
const letter = $('dialog')
$('#letter').onclick = () => {
  clearTimeout(revealTimer)
  letter.showModal()
}
$('#close').onclick = () => letter.close()
letter.onclick = (e) => {
  const bounds = letter.getBoundingClientRect()
  if (
    e.target === letter &&
    (e.clientX < bounds.left ||
      e.clientX > bounds.right ||
      e.clientY < bounds.top ||
      e.clientY > bounds.bottom)
  )
    letter.close()
}
$('#wish').onclick = () => {
  clearTimeout(revealTimer)
  lit = !lit
  candles(lit)
  $('#wish span').textContent = lit ? 'Faire un vœu' : 'Rallumer les bougies'
  if (!hasLetter)
    $('#intro').textContent = lit ? site.invitation : 'Que ton vœu se réalise !'
  if (lit) return
  celebrate()
  chime([523, 659, 784, 1047, 988, 784, 1175, 1047])
  revealTimer = setTimeout(
    () => {
      if (!lit && !letter.open && hasLetter) letter.showModal()
    },
    reduced.matches ? 0 : 1150,
  )
}
