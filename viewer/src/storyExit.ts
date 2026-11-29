import { addStrings } from './i18n';

/**
 * How a story is closed on wide screens: a visitor setting in the ⚙ menu, remembered in
 * localStorage. Phones always use the browser's back and the hiding top bar instead.
 *   card   — a card over the dimmed mountain, ✕ in the corner, a click outside closes it (the default)
 *   rail   — the whole left edge is one big Back (the right edge in Arabic)
 *   corner — one Back button in the bottom-left corner (bottom-right in Arabic)
 * Chosen from six prototypes; see the prototype/story-back branch and docs/climb-v2.md. The sheet (the
 * story rising from below) was dropped later; a saved "sheet" falls back to the card.
 */
export const EXITS = ['card', 'rail', 'corner'] as const;
export type Exit = (typeof EXITS)[number];

const STORE_KEY = 'elbrus.storyExit.v1';
const isExit = (v: unknown): v is Exit => (EXITS as readonly unknown[]).includes(v);

let current: Exit = (() => {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (isExit(saved)) return saved;
  } catch {
    /* storage blocked */
  }
  return 'card';
})();
const listeners = new Set<(e: Exit) => void>();

export const storyExit = (): Exit => current;

export function setStoryExit(next: Exit): void {
  if (!isExit(next) || next === current) return;
  current = next;
  try {
    localStorage.setItem(STORE_KEY, next);
  } catch {
    /* not saved: still works for this visit */
  }
  listeners.forEach((fn) => fn(next));
}

export function onStoryExit(fn: (e: Exit) => void, now = false): void {
  listeners.add(fn);
  if (now) fn(current);
}

addStrings({
  ru: {
    'menu.wide': 'Настройки',
    'exit.label': 'Как закрывать историю',
    'exit.card': 'Карточка', 'exit.card.hint': 'Крестик в углу, щелчок мимо закрывает',
    'exit.rail': 'Полоса сбоку', 'exit.rail.hint': 'Весь левый край — кнопка «Назад»',
    'exit.corner': 'Кнопка в углу', 'exit.corner.hint': 'Одна кнопка «Назад» внизу слева',
  },
  en: {
    'menu.wide': 'Settings',
    'exit.label': 'Closing a story',
    'exit.card': 'Card', 'exit.card.hint': '✕ in the corner, or click outside the card',
    'exit.rail': 'Side rail', 'exit.rail.hint': 'The whole left edge is Back',
    'exit.corner': 'Corner button', 'exit.corner.hint': 'One Back button, bottom left',
  },
  zh: {
    'menu.wide': '设置',
    'exit.label': '如何关闭故事',
    'exit.card': '卡片', 'exit.card.hint': '点角落的 ✕，或点卡片外部',
    'exit.rail': '侧边栏', 'exit.rail.hint': '整个左边缘都是“返回”',
    'exit.corner': '角落按钮', 'exit.corner.hint': '左下角的一个“返回”按钮',
  },
  ar: {
    'menu.wide': 'الإعدادات',
    'exit.label': 'طريقة إغلاق القصة',
    'exit.card': 'بطاقة', 'exit.card.hint': 'زر ✕ في الزاوية، أو انقر خارج البطاقة',
    'exit.rail': 'شريط جانبي', 'exit.rail.hint': 'الحافة اليمنى كلها زر «رجوع»',
    'exit.corner': 'زر في الزاوية', 'exit.corner.hint': 'زر «رجوع» واحد في أسفل اليمين',
  },
});
