import { css, html, LitElement, nothing } from 'lit'
import { customElement, query, state } from 'lit/decorators.js'
import { complete, parseCommand } from '../utils/commands.js'
import { setScheme } from '../utils/scheme.js'

/** `:` で開く Vim 風コマンドライン。ステータスラインの上に top layer で重なる。 */
@customElement('command-line')
export class CommandLine extends LitElement {
  @state()
  private value = ''

  @state()
  private error = ''

  @query('[popover]')
  private panel!: HTMLElement

  @query('input')
  private input!: HTMLInputElement

  private onOpen = () => this.open()

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('me:command', this.onOpen)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    window.removeEventListener('me:command', this.onOpen)
  }

  open() {
    this.value = ''
    this.error = ''
    this.panel.showPopover()
    this.input.focus()
  }

  render() {
    return html`
      <div popover @toggle=${this.onToggle}>
        <form @submit=${this.onSubmit}>
          <label for="cmd">:</label>
          <input
            id="cmd"
            autocomplete="off"
            spellcheck="false"
            aria-label="command"
            .value=${this.value}
            @input=${this.onInput}
            @keydown=${this.onKeyDown}
          />
          ${this.error ? html`<output role="alert">${this.error}</output>` : nothing}
        </form>
      </div>
    `
  }

  private onToggle(e: ToggleEvent) {
    if (e.newState === 'open') this.input.focus()
  }

  private onInput(e: InputEvent) {
    this.value = (e.target as HTMLInputElement).value
    this.error = ''
  }

  private onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Tab') {
      e.preventDefault()
      const next = complete(this.value)
      if (next) this.value = next
    } else if (e.key === 'Backspace' && this.value === '') {
      this.panel.hidePopover()
    }
  }

  private onSubmit(e: SubmitEvent) {
    e.preventDefault()
    const action = parseCommand(this.value)
    if (action.type === 'error') {
      this.error = action.message
      return
    }
    this.panel.hidePopover()
    if (action.type === 'navigate') {
      window.dispatchEvent(
        new CustomEvent('app-navigate', { detail: { path: action.path } }),
      )
    } else if (action.type === 'scheme') {
      setScheme(action.scheme)
    } else if (action.type === 'help') {
      window.dispatchEvent(new Event('me:help'))
    }
  }

  static styles = css`
    [popover] {
      inset: auto 0 0 0;
      width: 100%;
      margin: 0;
      padding: 0 0 env(safe-area-inset-bottom, 0px);
      border: 0;
      border-top: 1px solid var(--color-accent);
      background: var(--color-bg-deep);
      color: var(--color-text-primary);
      font-family: var(--font-mono);
      font-size: 12px;
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 0.12s ease,
        transform 0.12s ease,
        overlay 0.12s allow-discrete,
        display 0.12s allow-discrete;
    }

    [popover]:not(:popover-open) {
      opacity: 0;
      transform: translateY(4px);
    }

    @starting-style {
      [popover]:popover-open {
        opacity: 0;
        transform: translateY(4px);
      }
    }

    form {
      max-width: var(--content-width);
      height: var(--statusline-height);
      margin: 0 auto;
      padding-inline: 24px;
      display: flex;
      align-items: center;
      gap: 2px;
    }

    label {
      color: var(--color-accent);
    }

    input {
      flex: 1;
      min-width: 0;
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      outline: none;
      caret-color: var(--color-accent);
    }

    output {
      color: var(--color-accent);
      white-space: nowrap;
    }

    @media (prefers-reduced-motion: reduce) {
      [popover] {
        transition: none;
      }
    }
  `
}

declare global {
  interface HTMLElementTagNameMap {
    'command-line': CommandLine
  }
}
