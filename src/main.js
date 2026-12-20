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
  document.querySelector('#message').textContent = lines.join('\n').trim()
  document.querySelector('#signature').textContent = signature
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
