import { moveCursor } from './cursorline.js'
import { toggleScheme } from './scheme.js'

function isTyping(e: KeyboardEvent): boolean {
  const target = e.composedPath()[0] as HTMLElement | undefined
  if (!target) return false
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  )
}

/** j/k/g/G で行移動、t でテーマ切替、: でコマンドライン、? でヘルプ。入力中と修飾キー付きは無視する。 */
export function setupKeys(): () => void {
  const bindings: Record<string, () => void> = {
    j: () => moveCursor('next'),
    k: () => moveCursor('prev'),
    g: () => moveCursor('first'),
    G: () => moveCursor('last'),
    t: () => toggleScheme(),
    ':': () => window.dispatchEvent(new Event('me:command')),
    '?': () => window.dispatchEvent(new Event('me:help')),
  }
  const repeatable = new Set(['j', 'k'])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e)) return
    const binding = bindings[e.key]
    if (!binding || (e.repeat && !repeatable.has(e.key))) return
    e.preventDefault()
    binding()
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}
