import { NAV } from './nav.js'
import type { Scheme } from './scheme.js'

export type CommandAction =
  | { type: 'none' }
  | { type: 'navigate'; path: string }
  | { type: 'scheme'; scheme: Scheme }
  | { type: 'help' }
  | { type: 'error'; message: string }

/** Tab 補完の候補。 */
export const COMMAND_CANDIDATES = [
  ...NAV.map((item) => `cd ${item.path === '/' ? '~' : `~${item.path}`}`),
  'set background=dark',
  'set background=light',
  'help',
  'quit',
]

/** "~/about" / "/about" / "about" をナビのパスに解決する。 */
export function resolvePath(arg: string): string | undefined {
  const name = arg.replace(/^~/, '').replace(/^\/+|\/+$/g, '')
  if (name === '') return '/'
  return NAV.find((item) => item.path === `/${name}` || item.label === name)
    ?.path
}

/** Vim 風のコマンド文字列を解釈する。先頭の ":" は無くてもよい。 */
export function parseCommand(input: string): CommandAction {
  const [cmd = '', ...rest] = input.trim().replace(/^:/, '').split(/\s+/)
  const arg = rest.join(' ')
  switch (cmd) {
    case '':
      return { type: 'none' }
    case 'cd':
    case 'e':
    case 'edit': {
      const path = resolvePath(arg || '~')
      return path
        ? { type: 'navigate', path }
        : { type: 'error', message: `E344: Can't find directory "${arg}"` }
    }
    case 'set':
    case 'se': {
      const m = arg.match(/^(?:background|bg)=(dark|light)$/)
      return m
        ? { type: 'scheme', scheme: m[1] as Scheme }
        : { type: 'error', message: `E518: Unknown option: ${arg}` }
    }
    case 'h':
    case 'help':
      return { type: 'help' }
    case 'q':
    case 'q!':
    case 'quit':
    case 'wq':
    case 'x':
      return {
        type: 'error',
        message: 'E37: no exit from here — close the tab',
      }
    default:
      return { type: 'error', message: `E492: Not an editor command: ${cmd}` }
  }
}

/** 入力に前方一致する最初の候補。 */
export function complete(input: string): string | undefined {
  const head = input.replace(/^:/, '')
  if (!head) return undefined
  return COMMAND_CANDIDATES.find((c) => c.startsWith(head) && c !== head)
}
