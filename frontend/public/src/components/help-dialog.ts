import { css, html, LitElement } from 'lit'
import { customElement, query } from 'lit/decorators.js'

const KEYS: Array<[string, string]> = [
  ['j / k', 'move cursor down / up'],
  ['g / G', 'jump to first / last line'],
  ['/', 'search (writing)'],
  ['t', 'toggle light / dark'],
  [':', 'open command line'],
  ['?', 'show this help'],
]

const COMMANDS: Array<[string, string]> = [
  [':cd ~/about', 'change page'],
  [':set bg=dark', 'set background'],
  [':help', 'show this help'],
  ['<Tab>', 'complete command'],
]

/** `?` / `:help` で開くキーバインド一覧。 */
@customElement('help-dialog')
export class HelpDialog extends LitElement {
  @query('dialog')
  private dialog!: HTMLDialogElement

  private onOpen = () => this.open()

  connectedCallback() {
    super.connectedCallback()
    window.addEventListener('me:help', this.onOpen)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    window.removeEventListener('me:help', this.onOpen)
  }

  open() {
    if (!this.dialog.open) this.dialog.showModal()
  }

  render() {
    return html`
      <dialog closedby="any" aria-labelledby="title" @click=${this.onBackdrop} @keydown=${this.onKeyDown}>
        <h2 id="title">:help <span>— press q or Esc to close</span></h2>
        ${this.renderSection('keys', KEYS)}
        ${this.renderSection('commands', COMMANDS)}
      </dialog>
    `
  }

  private renderSection(title: string, rows: Array<[string, string]>) {
    return html`
      <h3>*${title}*</h3>
      <dl>
        ${rows.map(([key, desc]) => html`<dt>${key}</dt><dd>${desc}</dd>`)}
      </dl>
    `
  }

  private onBackdrop(e: MouseEvent) {
    if (e.target === this.dialog) this.dialog.close()
  }

  private onKeyDown(e: KeyboardEvent) {
    if (e.key === 'q') this.dialog.close()
  }

  static styles = css`
    dialog {
      width: min(520px, calc(100vw - 32px));
      margin: auto;
      padding: 24px;
      border: 1px solid var(--color-border);
      background: var(--color-bg-deep);
      color: var(--color-text-primary);
      font-family: var(--font-mono);
      font-size: 13px;
      line-height: 1.9;
      opacity: 1;
      transform: translateY(0);
      transition:
        opacity 0.16s ease,
        transform 0.16s ease,
        overlay 0.16s allow-discrete,
        display 0.16s allow-discrete;
    }

    dialog:not([open]) {
      opacity: 0;
      transform: translateY(6px);
    }

    dialog::backdrop {
      background: rgb(0 0 0 / 0.4);
      transition:
        background-color 0.16s ease,
        overlay 0.16s allow-discrete,
        display 0.16s allow-discrete;
    }

    dialog:not([open])::backdrop {
      background: rgb(0 0 0 / 0);
    }

    @starting-style {
      dialog[open] {
        opacity: 0;
        transform: translateY(6px);
      }

      dialog[open]::backdrop {
        background: rgb(0 0 0 / 0);
      }
    }

    h2 {
      font-size: inherit;
      font-weight: normal;
      color: var(--color-accent);
    }

    h2 span,
    dd {
      color: var(--color-text-tertiary);
    }

    h3 {
      margin-top: 16px;
      font-size: inherit;
      font-weight: normal;
    }

    dl {
      display: grid;
      grid-template-columns: 14ch 1fr;
    }

    @media (prefers-reduced-motion: reduce) {
      dialog,
      dialog::backdrop {
        transition: none;
      }
    }
  `
}

declare global {
  interface HTMLElementTagNameMap {
    'help-dialog': HelpDialog
  }
}
