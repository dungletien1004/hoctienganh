export type Child = Node | string | null | undefined | false;
type Attrs = Record<string, unknown>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (Child | Child[])[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'class') el.className = v as string;
    else if (k === 'style') el.setAttribute('style', v as string);
    else if (k in el) (el as unknown as Record<string, unknown>)[k] = v;
    else el.setAttribute(k, String(v));
  }
  for (const c of children.flat()) if (c) el.append(c);
  return el;
}

export const ui = () => document.getElementById('ui')!;

export interface Modal { el: HTMLElement; body: HTMLElement; close(): void; /** resolves when the panel goes away */ closed: Promise<null>; }

let open = 0;
/** panels on the screen, the last one on top */
const stack: { el: HTMLElement; esc: () => void }[] = [];
// heard on the page, not on the panel: pressing a button that is then replaced leaves the focus nowhere
if (typeof document !== 'undefined') document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.defaultPrevented) stack[stack.length - 1]?.esc();
});
let onChange: (open: boolean) => void = () => {};
export const onModalChange = (f: (open: boolean) => void) => { onChange = f; };

/** A panel over the game. The world freezes while any panel is open. */
export function modal(title: string, opts: { onClose?: () => void; closable?: boolean; wide?: boolean } = {}): Modal {
  const body = h('div', { class: 'modal-body' });
  let closed = false;
  let gone!: (v: null) => void;
  const whenClosed = new Promise<null>((r) => (gone = r));
  const before = document.activeElement as HTMLElement | null;
  const close = () => {
    if (closed) return;
    closed = true;
    el.remove();
    stack.splice(stack.findIndex((s) => s.el === el), 1);
    onChange(--open > 0);
    // after onChange: the menu button is hidden with the HUD until then
    before?.focus?.();
    opts.onClose?.();
    gone(null);
  };
  const el = h('div', { class: 'overlay', role: 'dialog', 'aria-label': title },
    h('div', { class: `modal${opts.wide ? ' wide' : ''}` },
      h('header', {}, h('h2', {}, title), opts.closable === false ? null : h('button', { class: 'x', 'aria-label': 'Đóng', onclick: close }, '✕')),
      body));
  // keyboard: focus moves in, Tab stays inside, Esc closes
  const box = el.firstElementChild as HTMLElement;
  box.tabIndex = -1;
  el.addEventListener('keydown', (e) => {
    const k = e as KeyboardEvent;
    if (k.key !== 'Tab') return;
    const stops = [...box.querySelectorAll<HTMLElement>('button, input, select, textarea, audio')].filter((x) => !(x as HTMLButtonElement).disabled && x.offsetParent);
    if (!stops.length) return;
    const at = stops.indexOf(document.activeElement as HTMLElement);
    if (k.shiftKey ? at <= 0 : at === stops.length - 1) {
      k.preventDefault();
      stops[k.shiftKey ? stops.length - 1 : 0].focus();
    }
  });
  ui().append(el);
  stack.push({ el, esc: () => { if (opts.closable !== false) close(); } });
  box.focus({ preventScroll: true });
  onChange(++open > 0);
  new MutationObserver(() => body.querySelector('.feedback:not(:empty)')?.scrollIntoView({ block: 'nearest' })).observe(body, { childList: true, subtree: true });
  return { el, body, close, closed: whenClosed };
}

export function toast(text: string, ms = 2600) {
  let box = document.getElementById('toasts');
  if (!box) ui().append((box = h('div', { id: 'toasts' })));
  const t = h('div', { class: 'toast' }, text);
  box.append(t);
  while (box.children.length > 3) box.firstElementChild!.remove();
  setTimeout(() => t.remove(), ms);
}

/**
 * Enter in a text box. The answer usually moves focus to a "continue" button, and without stopping
 * the key there the same press would push that button and hide the result before it was read.
 */
export function onEnter(input: HTMLInputElement, send: () => void) {
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) send();
  });
}
