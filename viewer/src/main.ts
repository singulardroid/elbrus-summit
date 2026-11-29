import './style.css';
import { ElbrusMap } from './ElbrusMap';
import { applyDocument, t } from './i18n';

applyDocument();

const container = document.getElementById('app')!;
const map = new ElbrusMap(container, { dataUrl: './elbrus/' });
map.load().catch((err) => {
  console.error(err);
  window.elbrusBoot?.error();
  container.insertAdjacentHTML('beforeend', `<div class="eu-error">${t('loadError')}</div>`);
});

// PROTOTYPE — dev server only: one bottom bar in three sections (?bar=A…E).

// Handy for debugging in the browser console.
(window as unknown as { elbrus: ElbrusMap }).elbrus = map;
