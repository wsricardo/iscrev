import { saveEntry, newEntry, deleteEntry } from '../app/actions.js';
import { setMode, currentMode } from './modes.js';
import { isSidebarOpen, setSidebarOpen } from '../shared/utils.js';
import { toggleFullscreen } from './fullscreen.js';
import { Pen } from '../editor/pen.js';
import { showToast } from './toast.js';
import { t } from './i18n.js';

/* ──────────────────────────────────────────────────────────────────
   SEÇÃO 14 — ATALHOS DE TECLADO

   Ctrl+S / Cmd+S — Salvar entrada
   Ctrl+E / Cmd+E — Alternar entre Editar e Caneta
   Ctrl+P / Cmd+P — Alternar Preview (intercepta diálogo de impressão)
   Ctrl+Z / Cmd+Z — Desfazer traço (modo caneta)
   Shift+F        — Tela cheia (fora de inputs)
   Escape         — Fechar sidebar / modal
   ────────────────────────────────────────────────────────────────── */

document.addEventListener('keydown', function (ev) {
  /* Ctrl+S / Cmd+S — salvar */
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 's') {
    ev.preventDefault();
    saveEntry();
    showToast(t('toast.saved'));
    return;
  }
  /* Ctrl+E / Cmd+E — alternar entre modo editar e caneta */
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 'e') {
    ev.preventDefault();
    if (currentMode === 'edit') {
      setMode('pen');
    } else {
      setMode('edit');
    }
    return;
  }
  /* Ctrl+P / Cmd+P — alternar modo preview (intercepta diálogo de impressão nativo) */
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 'p') {
    ev.preventDefault();
    if (currentMode === 'preview') {
      setMode('edit');
    } else {
      setMode('preview');
    }
    return;
  }
  /* Ctrl+Z / Cmd+Z — desfazer traço (apenas no modo caneta) */
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z'
      && document.getElementById('mode-pen').classList.contains('active')) {
    ev.preventDefault();
    Pen.undo();
    return;
  }
  /* F — alternar tela cheia (apenas quando foco não está em input/textarea) */
  if (ev.key === 'F' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      ev.preventDefault();
      toggleFullscreen();
      return;
    }
  }
  /* Escape — fechar sidebar ou modal de equação */
  if (ev.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
    setSidebarOpen(false);
    return;
  }
  if (ev.key === 'Escape') {
    var eqOverlay = document.getElementById('eq-overlay');
    if (eqOverlay) eqOverlay.classList.remove('open');
    var supOverlay = document.getElementById('support-overlay');
    if (supOverlay) supOverlay.classList.remove('open');
  }
});
