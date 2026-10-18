import { describe, expect, it } from 'vitest'
import { complete, parseCommand, resolvePath } from './commands.js'

describe('resolvePath', () => {
  it('~ 表記・ラベル・絶対パスを解決する', () => {
    expect(resolvePath('~')).toBe('/')
    expect(resolvePath('~/about')).toBe('/about')
    expect(resolvePath('/articles/')).toBe('/articles')
    expect(resolvePath('writing')).toBe('/articles')
    expect(resolvePath('nope')).toBeUndefined()
  })
})

describe('parseCommand', () => {
  it('cd で遷移する', () => {
    expect(parseCommand(':cd ~/about')).toEqual({
      type: 'navigate',
      path: '/about',
    })
    expect(parseCommand('cd')).toEqual({ type: 'navigate', path: '/' })
  })

  it('存在しないパスはエラー', () => {
    expect(parseCommand('cd ~/x')).toMatchObject({ type: 'error' })
  })

  it('set background でテーマを切り替える', () => {
    expect(parseCommand('set bg=dark')).toEqual({
      type: 'scheme',
      scheme: 'dark',
    })
    expect(parseCommand('set background=light')).toEqual({
      type: 'scheme',
      scheme: 'light',
    })
    expect(parseCommand('set nu')).toMatchObject({ type: 'error' })
  })

  it('help と空入力', () => {
    expect(parseCommand('h')).toEqual({ type: 'help' })
    expect(parseCommand('  ')).toEqual({ type: 'none' })
  })

  it('未知のコマンドは E492', () => {
    expect(parseCommand('foo')).toEqual({
      type: 'error',
      message: 'E492: Not an editor command: foo',
    })
  })
})

describe('complete', () => {
  it('前方一致する候補を返す', () => {
    expect(complete('set b')).toBe('set background=dark')
    expect(complete('cd ~/a')).toBe('cd ~/articles')
    expect(complete('')).toBeUndefined()
    expect(complete('zzz')).toBeUndefined()
  })
})
