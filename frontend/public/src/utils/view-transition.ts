export type TransitionType = 'route' | 'scheme'

/** View Transition 対応かつ動きを減らす設定でなければ遷移付きで更新する。 */
export function withViewTransition(
  type: TransitionType,
  update: () => void | Promise<void>,
): Promise<void> {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced) return Promise.resolve(update())
  return document.startViewTransition({ update, types: [type] })
    .updateCallbackDone
}

/** View Transitions API が使えるか。 */
export function supportsViewTransition(): boolean {
  return typeof document.startViewTransition === 'function'
}
