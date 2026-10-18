import { withViewTransition } from './view-transition.js'

const SCHEME_KEY = 'me.scheme'

export type Scheme = 'light' | 'dark'

/** 明示指定がなければ OS 設定に従う。 */
export function currentScheme(): Scheme {
  const explicit = document.documentElement.getAttribute('data-scheme')
  if (explicit === 'light' || explicit === 'dark') return explicit
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

/** 指定のテーマにして保存する。 */
export function setScheme(next: Scheme): Scheme {
  void withViewTransition('scheme', () => {
    document.documentElement.setAttribute('data-scheme', next)
  })
  try {
    localStorage.setItem(SCHEME_KEY, next)
  } catch {}
  return next
}

/** ライト/ダークを切り替えて保存する。 */
export function toggleScheme(): Scheme {
  return setScheme(currentScheme() === 'dark' ? 'light' : 'dark')
}
