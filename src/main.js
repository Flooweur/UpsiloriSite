import '@fontsource-variable/nunito/index.css'
import '@fontsource/great-vibes/latin-400.css'
import './style.css'
import site from '../site.js'

document.title = `${site.greeting} ${site.name} !`
document.querySelector('h1 span').textContent = site.greeting
document.querySelector('strong').textContent = site.name

async function showMessage() {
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
  document.querySelector('#message').textContent = lines
    .join('\n')
    .trim()
    .replace(/ (?=[!?:;])/g, '\u00a0')
  document.querySelector('#signature').textContent = signature
  document
    .querySelector('article')
    .classList.toggle('long-note', text.length > 200)
  document.querySelector('.note').hidden = false
}

showMessage().catch(() => {
  // Le titre reste visible même si le serveur ne fournit pas de message.
})

if (site.bubbles && window.WebGL2RenderingContext) {
  import('./bubbles.js')
    .then(({ mountBubbles }) => mountBubbles(document.querySelector('canvas')))
    .catch(() => {
      // Le décor et le texte ne dépendent pas de WebGL.
    })
}

const guide = document.querySelector('details')
const copy = guide.querySelector('.copy')
guide.addEventListener('toggle', () => {
  if (guide.open) guide.scrollIntoView({ block: 'start' })
})
copy.addEventListener('click', async () => {
  const commands = guide.querySelector('pre code')
  try {
    await navigator.clipboard.writeText(commands.textContent)
    copy.textContent = 'Commandes copiées !'
  } catch {
    window.getSelection().selectAllChildren(commands)
    copy.textContent = 'Utilise Ctrl+C ou ⌘C'
  }
  setTimeout(() => {
    copy.textContent = 'Copier les commandes'
  }, 3000)
})
