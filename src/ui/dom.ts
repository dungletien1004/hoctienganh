type Child = Node | string | null | undefined | false;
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
let onChange: (open: boolean) => void = () => {};
export const onModalChange = (f: (open: boolean) => void) => { onChange = f; };

/** A panel over the game. The world freezes while any panel is open. */
export function modal(title: string, opts: { onClose?: () => void; closable?: boolean; wide?: boolean } = {}): Modal {
  const body = h('div', { class: 'modal-body' });
  let closed = false;
  let gone!: (v: null) => void;
  const whenClosed = new Promise<null>((r) => (gone = r));
  const close = () => {
    if (closed) return;
    closed = true;
    el.remove();
    onChange(--open > 0);
    opts.onClose?.();
    gone(null);
  };
  const el = h('div', { class: 'overlay', role: 'dialog', 'aria-label': title },
    h('div', { class: `modal${opts.wide ? ' wide' : ''}` },
      h('header', {}, h('h2', {}, title), opts.closable === false ? null : h('button', { class: 'x', 'aria-label': 'Đóng', onclick: close }, '✕')),
      body));
  ui().append(el);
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
