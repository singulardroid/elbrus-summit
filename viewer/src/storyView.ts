import type { DoorState } from './doors';
import { stageText } from './climbHud';
import { applyI18n, dateLong, km, lang, loc, elevationParts, metres, num, onLang, plural, t, type Localized } from './i18n';
import { shareHtml, wireShare } from './share';
import { onStoryExit } from './storyExit';

/**
 * The story view: when you step onto a stone, its story takes over the frame (the 3D stays
 * behind it, dimmed, slowly circling the stone). Layout from the "Открытая история" artboard of
 * the "Вершина России — 250 историй" design: the article, and "You are here" with the mountain
 * of 250 cells, your position and the next opening. All text comes from i18n.ts or the story data.
 */

/** A text field: one string, or one per language ({ ru, en, zh, ar }). */
type Text = string | Localized;

export interface Story {
  n: number;
  title?: Text;
  date?: string;
  rubric?: Text;
  lead?: Text;
  body?: Text[] | Partial<Record<keyof Localized, string[]>>;
  media?: { type: 'image' | 'video'; src: string; alt?: Text; credit?: Text };
}

export interface StoriesFile {
  opened?: number;
  nextOpensAt?: string | null;
  stories?: Story[];
}

export interface StoryContext {
  n: number;
  total: number;
  state: DoorState;
  opened: number;
  elevation: number;
  distance: number;
  stage: { at?: string; from?: string; to?: string };
  stateOf: (n: number) => DoorState;
}

export interface StoryActions {
  onClose(): void;
  onGo(n: number): void;
  shareUrl(n: number): string;
}

// The design's mountain: 29 columns, filled bottom-up, 250 cells.
const H = [2, 3, 4, 6, 7, 9, 11, 13, 14, 15, 15, 14, 12, 12, 13, 14, 14, 12, 11, 9, 8, 7, 6, 5, 4, 3, 3, 2, 2];

/** Body paragraphs in the current language (a list of texts, or a list per language). */
function bodyOf(s?: Story): string[] {
  const b = s?.body;
  if (!b) return [];
  if (Array.isArray(b)) return b.map((p) => loc(p));
  return b[lang()] ?? b.en ?? b.ru ?? [];
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const BACK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const BELL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>';
const CROSS_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>';
const DOWN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>';

export class StoryView {
  readonly el: HTMLElement;
  private readonly stories = new Map<number, Story>();
  private nextOpensAt?: number;
  private ctx?: StoryContext;
  private cells: HTMLButtonElement[] = [];
  private timer?: number;
  private returnFocus?: Element | null;
  private pos?: Pick<StoryContext, 'elevation' | 'distance' | 'stage'>;

  constructor(root: HTMLElement, data: StoriesFile, private readonly a: StoryActions) {
    for (const s of data.stories ?? []) this.stories.set(s.n, s);
    if (data.nextOpensAt) this.nextOpensAt = Date.parse(data.nextOpensAt);

    this.el = document.createElement('div');
    this.el.className = 'sv';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-modal', 'true');
    this.el.setAttribute('aria-labelledby', 'sv-title');
    this.el.hidden = true;
    this.el.innerHTML = `
      <div class="sv-scrim" aria-hidden="true"></div>
      <button type="button" class="sv-exit sv-pull">${DOWN_ICON}<span data-i18n="back"></span></button>
      <button type="button" class="sv-exit sv-x" data-i18n-aria="back" data-i18n-title="back">${CROSS_ICON}</button>
      <button type="button" class="sv-exit sv-rail">${BACK_ICON}<span data-i18n="back"></span></button>
      <button type="button" class="sv-exit sv-corner">${BACK_ICON}<span data-i18n="back"></span></button>
      <div class="sv-frame">
        <header class="sv-head">
          <button type="button" class="sv-btn sv-back sv-exit">${BACK_ICON}<span data-i18n="back"></span></button>
          <div class="sv-brand" data-i18n="brand"></div>
          <nav class="sv-nav" data-i18n-aria="nav.stories">
            <button type="button" class="sv-btn sv-prev"></button>
            <button type="button" class="sv-btn sv-next"></button>
          </nav>
        </header>
        <div class="sv-body">
          <article class="sv-article"></article>
          <aside class="sv-where" data-i18n-aria="here">
            <div class="sv-grid" dir="ltr" role="group" data-i18n-aria="grid.aria"></div>
            <div class="sv-scale" dir="ltr"><span class="sv-scale-lo"></span><span class="sv-scale-n"></span><span class="sv-scale-hi"></span></div>
            <div class="sv-pos"></div>
            <button type="button" class="sv-opening">
              <span class="sv-opening-text"><span data-i18n="opensIn"></span><b class="sv-countdown"></b></span>
              <span class="sv-opening-remind">${BELL_ICON}<span data-i18n="cta.remind"></span></span>
            </button>
          </aside>
        </div>
      </div>`;
    root.appendChild(this.el);
    for (const ev of ['pointerdown', 'wheel', 'touchstart'] as const) {
      this.el.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    }

    const grid = this.q('.sv-grid');
    let n = 0;
    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < H.length; c++) {
        if (H[c] <= r) continue;
        n++;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sv-cell';
        b.style.gridColumn = String(c + 1);
        b.style.gridRow = String(15 - r);
        const k = n;
        b.addEventListener('click', () => this.a.onGo(k));
        grid.appendChild(b);
        this.cells[k - 1] = b;
      }
    }
    // Every way out (storyExit.ts: the visitor's choice on wide screens; the top Back on phones),
    // and the mountain around the page in the card and sheet styles. The wheel over the mountain
    // and the side rail still scrolls the story.
    const frame = this.q('.sv-frame');
    this.el.querySelectorAll('.sv-exit, .sv-scrim').forEach((b) => b.addEventListener('click', () => this.a.onClose()));
    this.el.querySelectorAll('.sv-scrim, .sv-rail').forEach((el) =>
      el.addEventListener('wheel', (e) => frame.scrollBy({ top: (e as WheelEvent).deltaY, left: 0 }), { passive: true }));
    onStoryExit((e) => (this.el.dataset.exit = e), true);
    // Phone: the top bar slides away while reading down and comes back on any scroll up.
    let lastY = 0;
    frame.addEventListener('scroll', () => {
      const y = frame.scrollTop;
      if (Math.abs(y - lastY) < 6) return;
      this.el.classList.toggle('is-reading', y > lastY && y > 80);
      lastY = y;
    }, { passive: true });
    this.q('.sv-prev').addEventListener('click', () => this.ctx && this.ctx.n > 1 && this.a.onGo(this.ctx.n - 1));
    this.q('.sv-next').addEventListener('click', () => this.ctx && this.ctx.n < this.ctx.total && this.a.onGo(this.ctx.n + 1));
    // One button for the next opening: the countdown and "remind me" (reminders are not wired up yet).
    this.q('.sv-opening').addEventListener('click', () => {
      const label = this.q('.sv-opening-remind [data-i18n]') as HTMLElement;
      label.textContent = t('remindSoon');
      setTimeout(() => (label.textContent = t('cta.remind')), 1800);
    });
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.a.onClose();
      else if (e.key === 'ArrowLeft' && this.ctx && this.ctx.n > 1) this.a.onGo(this.ctx.n - 1);
      else if (e.key === 'ArrowRight' && this.ctx && this.ctx.n < this.ctx.total) this.a.onGo(this.ctx.n + 1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    onLang(() => {
      applyI18n(this.el);
      this.q('.sv-scale-lo').textContent = metres(2350);
      this.q('.sv-scale-hi').textContent = metres(5642);
      if (this.isOpen) {
        this.render();
        if (this.pos) this.updatePosition(this.pos);
      }
    }, true);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  get current(): number | undefined {
    return this.isOpen ? this.ctx?.n : undefined;
  }

  open(ctx: StoryContext): void {
    const wasOpen = this.isOpen;
    const same = wasOpen && this.ctx?.n === ctx.n && this.ctx?.state === ctx.state;
    this.ctx = ctx;
    if (!wasOpen) {
      this.returnFocus = document.activeElement;
      this.el.hidden = false;
      this.el.classList.remove('is-in');
      void this.el.offsetWidth; // restart the entrance transition
      this.el.classList.add('is-in');
    }
    if (!same) this.render();
    this.updatePosition(ctx);
    if (!wasOpen) this.exitButton()?.focus({ preventScroll: true });
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.tick(), 1000);
    this.tick();
  }

  close(): void {
    if (!this.isOpen) return;
    this.el.hidden = true;
    this.el.classList.remove('is-reading');
    window.clearInterval(this.timer);
    (this.returnFocus as HTMLElement | null)?.focus?.({ preventScroll: true });
  }

  /** The way out that is on screen now (it depends on the screen width and the chosen style). */
  private exitButton(): HTMLButtonElement | undefined {
    return [...this.el.querySelectorAll<HTMLButtonElement>('.sv-exit')].find((b) => b.getClientRects().length > 0);
  }

  /** Keep "where you are" current while the camera walks to another stone in the background:
   *  the height and the distance from Azau on the left, the stage to the right of them. */
  updatePosition(ctx: Pick<StoryContext, 'elevation' | 'distance' | 'stage'>): void {
    this.pos = ctx;
    const el = elevationParts(ctx.elevation);
    this.q('.sv-pos').innerHTML = `<div class="sv-pos-main"><div class="sv-alt${el.aslFirst ? ' asl-first' : ''}">${esc(el.v)}<span>${esc(el.u)}</span><small>${esc(el.asl)}</small></div>
      <div class="sv-pos-meta">${esc(t('fromAzau', { km: km(ctx.distance) }))}</div></div><div class="sv-pos-stage">${esc(stageText(ctx.stage))}</div>`;
  }

  private render(): void {
    const c = this.ctx!;
    const open = c.state === 'open' || c.state === 'last';
    const s = this.stories.get(c.n);
    this.el.dataset.state = c.state;
    const art = this.q('.sv-article');
    if (open) {
      const date = s?.date ? dateLong(s.date) : t('ph.date');
      const media = s?.media
        ? s.media.type === 'video'
          ? `<video src="${esc(s.media.src)}" controls playsinline preload="metadata"></video>`
          : `<img src="${esc(s.media.src)}" alt="${esc(loc(s.media.alt))}" loading="lazy">`
        : `<div class="sv-media-ph">${esc(t('ph.media'))}</div>`;
      const paras = bodyOf(s);
      const url = this.a.shareUrl(c.n);
      const shareText = `${t('shareTitle', { n: num(c.n) })}: ${loc(s?.title, t('ph.title'))}`;
      const body = (paras.length ? paras : [t('ph.body')]).map((p) => `<p>${esc(p)}</p>`).join('');
      art.innerHTML = `
        <div class="sv-meta">
          <span class="sv-badge">${esc(t('num', { n: num(c.n) }))}</span>
          <span class="sv-sub">${esc(t(c.state === 'last' ? 'lastOpenedOn' : 'openedOn', { date }))} · ${esc(loc(s?.rubric, t('ph.rubric')))}</span>
        </div>
        <h1 id="sv-title">${esc(loc(s?.title, t('ph.title')))}</h1>
        <figure class="sv-media">${media}${s?.media?.credit ? `<figcaption>${esc(loc(s.media.credit))}</figcaption>` : ''}</figure>
        <p class="sv-lead">${esc(loc(s?.lead, t('ph.lead')))}</p>
        <div class="sv-text">${body}</div>
        ${shareHtml(url, shareText)}`;
      wireShare(art, url, shareText);
    } else {
      const ahead = plural('ahead', c.n - c.opened - 1);
      art.innerHTML = `
        <div class="sv-meta"><span class="sv-badge sv-badge--closed">${esc(t('num', { n: num(c.n) }))}</span>
          <span class="sv-sub">${esc(t(c.state === 'next' ? 'state.next' : 'state.closed'))}</span></div>
        <div class="sv-locked">
          <svg class="sv-lock" viewBox="0 0 64 64" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"
            d="M20 54 14 30 26 14h12l12 16-6 24z M26 14l6 16 6-16 M14 30h36 M32 30v24"/></svg>
          <h1 id="sv-title">${esc(t('closed.title'))}</h1>
          <p class="sv-lead">${esc(c.state === 'next'
            ? t('next.lead')
            : t('closed.lead', { date: t('ph.date'), time: t('ph.time'), ahead }))}</p>
          <div class="sv-countdown sv-countdown--big" ${c.state === 'next' ? '' : 'hidden'}></div>
          <button type="button" class="sv-cta sv-remind2">${esc(t('cta.remind'))}</button>
        </div>`;
      art.querySelector('.sv-remind2')!.addEventListener('click', (e) => this.flash(e.currentTarget as HTMLButtonElement, t('remindSoon')));
    }
    (this.q('.sv-prev') as HTMLButtonElement).disabled = c.n <= 1;
    (this.q('.sv-next') as HTMLButtonElement).disabled = c.n >= c.total;
    this.q('.sv-prev').innerHTML = `<span class="sv-arrow" aria-hidden="true">‹</span> ${esc(t('num', { n: num(Math.max(1, c.n - 1)) }))}`;
    this.q('.sv-next').innerHTML = `${esc(t('num', { n: num(Math.min(c.total, c.n + 1)) }))} <span class="sv-arrow" aria-hidden="true">›</span>`;
    this.q('.sv-prev').setAttribute('aria-label', t('prevStory', { n: num(c.n - 1) }));
    this.q('.sv-next').setAttribute('aria-label', t('nextStory', { n: num(c.n + 1) }));
    this.q('.sv-scale-n').textContent = t('storyN', { n: num(c.n) });
    this.q('.sv-opening').setAttribute('aria-label', `${t('nextStation', { n: num(Math.min(c.total, c.opened + 1)) })}. ${t('cta.remind')}`);
    this.cells.forEach((cell, i) => {
      const n = i + 1;
      cell.dataset.state = c.stateOf(n);
      cell.classList.toggle('is-here', n === c.n);
      cell.setAttribute('aria-label', t('storyCell', { n: num(n) }));
      cell.toggleAttribute('aria-current', n === c.n);
    });
    (this.q('.sv-frame') as HTMLElement).scrollTop = 0;
    this.q('.sv-article').classList.remove('is-swap');
    void (this.q('.sv-article') as HTMLElement).offsetWidth;
    this.q('.sv-article').classList.add('is-swap');
  }

  private tick(): void {
    const text = this.nextOpensAt ? countdown(this.nextOpensAt - Date.now()) : t('ph.time');
    this.el.querySelectorAll('.sv-countdown').forEach((e) => (e.textContent = text));
  }

  private flash(btn: HTMLButtonElement, text: string, back = btn.textContent ?? ''): void {
    btn.textContent = text;
    setTimeout(() => (btn.textContent = back), 1800);
  }

  private q(sel: string): Element {
    return this.el.querySelector(sel)!;
  }
}

function countdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const s = Math.floor(ms / 1000);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
