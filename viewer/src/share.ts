import qrcode from 'qrcode-generator';
import {
  siBluesky, siDiscord, siFacebook, siInstagram, siLine, siOdnoklassniki, siPinterest, siQq, siReddit, siSignal,
  siSinaweibo, siSnapchat, siTelegram, siThreads, siTiktok, siViber, siVk, siWechat, siWhatsapp, siX,
  siXiaohongshu, siYoutube, type SimpleIcon,
} from 'simple-icons';
import { addStrings, lang, t, type Lang } from './i18n';

/**
 * "Share this story": one round button per network or messenger, in the order people of the page's
 * language most likely use them, then copy link, embed code and the system's own share sheet.
 *
 * Three kinds of button:
 *  - a share address the network offers (Telegram, VK, X, …): a plain link in a new tab;
 *  - WeChat: no web share address exists, so a QR code to scan with WeChat (phones: the system sheet);
 *  - apps that take no link from a web page (Instagram, YouTube, TikTok, Signal, …): the system share
 *    sheet on phones, where the app is; elsewhere the link is copied and a note says where to paste it.
 * Logos: Simple Icons (CC0). LinkedIn and Botim have no logo there; the system sheet covers them on phones.
 */

type Kind = { url: (u: string, text: string) => string } | { qr: true } | { paste: true };
interface Net { id: string; name: string; icon?: SimpleIcon; svg?: string; kind: Kind }

const e = encodeURIComponent;
const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 6h18v12H3zM3 6l9 7 9-7"/></svg>';
const LINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
const CODE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg>';
const MORE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg>';

const NETS: Net[] = [
  { id: 'telegram', name: 'Telegram', icon: siTelegram, kind: { url: (u, x) => `https://t.me/share/url?url=${e(u)}&text=${e(x)}` } },
  { id: 'whatsapp', name: 'WhatsApp', icon: siWhatsapp, kind: { url: (u, x) => `https://wa.me/?text=${e(`${x} ${u}`)}` } },
  { id: 'wechat', name: 'WeChat', icon: siWechat, kind: { qr: true } },
  { id: 'vk', name: 'VK', icon: siVk, kind: { url: (u, x) => `https://vk.com/share.php?url=${e(u)}&title=${e(x)}` } },
  { id: 'ok', name: 'OK', icon: siOdnoklassniki, kind: { url: (u, x) => `https://connect.ok.ru/offer?url=${e(u)}&title=${e(x)}` } },
  { id: 'x', name: 'X', icon: siX, kind: { url: (u, x) => `https://x.com/intent/post?url=${e(u)}&text=${e(x)}` } },
  { id: 'facebook', name: 'Facebook', icon: siFacebook, kind: { url: (u) => `https://www.facebook.com/sharer/sharer.php?u=${e(u)}` } },
  { id: 'instagram', name: 'Instagram', icon: siInstagram, kind: { paste: true } },
  { id: 'pinterest', name: 'Pinterest', icon: siPinterest, kind: { url: (u, x) => `https://www.pinterest.com/pin/create/button/?url=${e(u)}&description=${e(x)}` } },
  { id: 'youtube', name: 'YouTube', icon: siYoutube, kind: { paste: true } },
  { id: 'signal', name: 'Signal', icon: siSignal, kind: { paste: true } },
  { id: 'viber', name: 'Viber', icon: siViber, kind: { url: (u, x) => `viber://forward?text=${e(`${x} ${u}`)}` } },
  { id: 'weibo', name: 'Weibo', icon: siSinaweibo, kind: { url: (u, x) => `https://service.weibo.com/share/share.php?url=${e(u)}&title=${e(x)}` } },
  { id: 'qq', name: 'QQ', icon: siQq, kind: { url: (u, x) => `https://connect.qq.com/widget/shareqq/index.html?url=${e(u)}&title=${e(x)}` } },
  { id: 'xiaohongshu', name: 'Xiaohongshu', icon: siXiaohongshu, kind: { paste: true } },
  { id: 'snapchat', name: 'Snapchat', icon: siSnapchat, kind: { url: (u) => `https://www.snapchat.com/scan?attachmentUrl=${e(u)}` } },
  { id: 'tiktok', name: 'TikTok', icon: siTiktok, kind: { paste: true } },
  { id: 'threads', name: 'Threads', icon: siThreads, kind: { url: (u, x) => `https://www.threads.net/intent/post?text=${e(`${x} ${u}`)}` } },
  { id: 'bluesky', name: 'Bluesky', icon: siBluesky, kind: { url: (u, x) => `https://bsky.app/intent/compose?text=${e(`${x} ${u}`)}` } },
  { id: 'reddit', name: 'Reddit', icon: siReddit, kind: { url: (u, x) => `https://www.reddit.com/submit?url=${e(u)}&title=${e(x)}` } },
  { id: 'line', name: 'LINE', icon: siLine, kind: { url: (u) => `https://social-plugins.line.me/lineit/share?url=${e(u)}` } },
  { id: 'discord', name: 'Discord', icon: siDiscord, kind: { paste: true } },
  { id: 'email', name: 'Email', svg: MAIL, kind: { url: (u, x) => `mailto:?subject=${e(x)}&body=${e(`${x}\n${u}`)}` } },
];

/** What people of each language reach for first; the rest follow in the list's order. */
const FIRST: Record<Lang, string[]> = {
  ru: ['telegram', 'vk', 'whatsapp', 'ok', 'email'],
  en: ['whatsapp', 'x', 'facebook', 'instagram', 'telegram', 'email'],
  zh: ['wechat', 'weibo', 'qq', 'xiaohongshu', 'whatsapp', 'telegram'],
  ar: ['whatsapp', 'x', 'snapchat', 'instagram', 'telegram', 'tiktok', 'facebook'],
};

addStrings({
  ru: {
    'share.title': 'Поделиться историей', 'share.embed': 'Код для вставки', 'share.more': 'Другие приложения',
    'share.paste': 'Ссылка скопирована — вставьте её в {app}', 'share.embedCopied': 'Код для вставки скопирован',
    'share.wechat': 'Откройте WeChat, нажмите «+» → «Сканировать» и наведите на код', 'share.email': 'Почта',
    'share.ok': 'Одноклассники', 'share.vk': 'ВКонтакте', 'share.close': 'Закрыть', 'share.manual': 'Скопируйте вручную:',
  },
  en: {
    'share.title': 'Share this story', 'share.embed': 'Embed code', 'share.more': 'More apps',
    'share.paste': 'Link copied: paste it into {app}', 'share.embedCopied': 'Embed code copied',
    'share.wechat': 'Open WeChat, tap + → Scan and point it at the code', 'share.email': 'Email',
    'share.ok': 'Odnoklassniki', 'share.vk': 'VK', 'share.close': 'Close', 'share.manual': 'Copy it by hand:',
  },
  zh: {
    'share.title': '分享这个故事', 'share.embed': '嵌入代码', 'share.more': '更多应用',
    'share.paste': '链接已复制，请粘贴到 {app}', 'share.embedCopied': '嵌入代码已复制',
    'share.wechat': '打开微信，点“+”→“扫一扫”，扫描此二维码', 'share.email': '邮件',
    'share.ok': 'Odnoklassniki', 'share.vk': 'VK', 'share.close': '关闭', 'share.manual': '请手动复制：',
  },
  ar: {
    'share.title': 'شارك هذه القصة', 'share.embed': 'كود التضمين', 'share.more': 'تطبيقات أخرى',
    'share.paste': 'نُسخ الرابط: الصقه في {app}', 'share.embedCopied': 'نُسخ كود التضمين',
    'share.wechat': 'افتح WeChat واضغط + ← «مسح» ووجّه الكاميرا إلى الرمز', 'share.email': 'البريد',
    'share.ok': 'Odnoklassniki', 'share.vk': 'VK', 'share.close': 'إغلاق', 'share.manual': 'انسخه يدويًا:',
  },
});

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const label = (n: Net) => (n.id === 'email' ? t('share.email') : n.id === 'ok' ? t('share.ok') : n.id === 'vk' ? t('share.vk') : n.name);
/** Light brand colours (Snapchat yellow, …) get a dark logo on hover. */
const isLight = (hex: string) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
};
const phoneShare = () => 'share' in navigator && matchMedia('(pointer: coarse)').matches;

function ordered(): Net[] {
  const first = FIRST[lang()] ?? [];
  return [...first.map((id) => NETS.find((n) => n.id === id)!), ...NETS.filter((n) => !first.includes(n.id))];
}

/** The share block's HTML for one story. */
export function shareHtml(url: string, text: string): string {
  const nets = ordered().map((n) => {
    const icon = n.icon ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n.icon.path}"/></svg>` : n.svg!;
    const hex = n.icon?.hex ?? 'dce8f2';
    const style = `--brand:#${hex};--on-brand:${isLight(hex) ? '#0b1626' : '#fff'}`;
    const attrs = `class="sh-net" data-net="${n.id}" style="${style}" title="${esc(label(n))}" aria-label="${esc(label(n))}"`;
    return 'url' in n.kind
      ? `<a ${attrs} href="${esc(n.kind.url(url, text))}"${n.id === 'email' || n.id === 'viber' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${icon}</a>`
      : `<button type="button" ${attrs}>${icon}</button>`;
  }).join('');
  return `<section class="sh" aria-labelledby="sh-title">
    <h2 class="sh-title" id="sh-title">${esc(t('share.title'))}</h2>
    <div class="sh-nets">${nets}</div>
    <div class="sh-row">
      <button type="button" class="sh-btn" data-act="copy">${LINK}<span>${esc(t('copyLink'))}</span></button>
      <button type="button" class="sh-btn" data-act="embed">${CODE}<span>${esc(t('share.embed'))}</span></button>
      ${'share' in navigator ? `<button type="button" class="sh-btn" data-act="more">${MORE}<span>${esc(t('share.more'))}</span></button>` : ''}
    </div>
    <p class="sh-note" role="status" aria-live="polite"></p>
    <div class="sh-qr" hidden><div class="sh-qr-code"></div><p></p><button type="button" class="sh-btn" data-act="qr-close">${esc(t('share.close'))}</button></div>
  </section>`;
}

/** Make a share block work: copying, the QR code, the system sheet. */
export function wireShare(root: Element, url: string, text: string): void {
  const note = root.querySelector('.sh-note') as HTMLElement;
  const qr = root.querySelector('.sh-qr') as HTMLElement;
  let timer = 0;
  const say = (msg: string) => {
    note.textContent = msg;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (note.textContent = ''), 4000);
  };
  const copy = async (s: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(s);
      say(msg);
    } catch {
      say(`${t('share.manual')} ${s}`); // no clipboard: show it, so it can be selected
    }
  };
  const system = async () => {
    try {
      await navigator.share({ title: text, text, url });
    } catch {
      /* cancelled */
    }
  };
  root.querySelectorAll<HTMLButtonElement>('button.sh-net').forEach((b) => b.addEventListener('click', () => {
    const net = NETS.find((n) => n.id === b.dataset.net)!;
    if (phoneShare()) return void system(); // the app is on the phone: the system sheet reaches it
    if ('qr' in net.kind) {
      const code = qrcode(0, 'M');
      code.addData(url);
      code.make();
      qr.querySelector('.sh-qr-code')!.innerHTML = code.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      qr.querySelector('p')!.textContent = t('share.wechat');
      qr.hidden = false;
      return;
    }
    void copy(url, t('share.paste', { app: label(net) }));
  }));
  root.querySelector('[data-act="copy"]')!.addEventListener('click', () => void copy(url, t('copied')));
  root.querySelector('[data-act="embed"]')!.addEventListener('click', () => void copy(
    `<iframe src="${url}" title="${esc(text)}" width="100%" height="640" style="border:0;border-radius:12px" loading="lazy" allow="fullscreen"></iframe>`,
    t('share.embedCopied'),
  ));
  root.querySelector('[data-act="more"]')?.addEventListener('click', () => void system());
  root.querySelector('[data-act="qr-close"]')!.addEventListener('click', () => (qr.hidden = true));
}
