/**
 * Crisp Stardew-inspired RPG Typewriter Effect
 * - Zero layout shift (locks min-height before animating)
 * - Click paragraph to reveal full text immediately
 * - Respects prefers-reduced-motion and cleans up prior timers safely
 */

const activeTimers = new WeakMap<HTMLElement, number>();

export function runTypewriter(
  el: HTMLElement | null,
  fullText: string,
  speedMs = 15,
  onTick?: () => void
): void {
  if (!el) return;

  const prev = activeTimers.get(el);
  if (prev !== undefined) {
    window.clearInterval(prev);
    activeTimers.delete(el);
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion || fullText.length === 0) {
    el.textContent = fullText;
    return;
  }

  // Reserve exact height first so cards underneath never jump while typing
  el.textContent = fullText;
  const lockedHeight = el.getBoundingClientRect().height;
  if (lockedHeight > 0) {
    el.style.minHeight = `${Math.ceil(lockedHeight)}px`;
  }

  const chars = [...fullText];
  let idx = 0;

  const textNode = document.createTextNode('');
  const caret = document.createElement('span');
  caret.className = 'bn-caret';
  caret.setAttribute('aria-hidden', 'true');
  caret.textContent = '▌';

  el.textContent = '';
  el.appendChild(textNode);
  el.appendChild(caret);
  el.title = 'Bấm để hiện toàn bộ ngay';

  const finish = () => {
    const id = activeTimers.get(el);
    if (id !== undefined) {
      window.clearInterval(id);
      activeTimers.delete(el);
    }
    el.textContent = fullText;
    el.style.minHeight = '';
    el.removeAttribute('title');
  };

  el.addEventListener('click', finish, { once: true });

  const timerId = window.setInterval(() => {
    if (!document.contains(el)) {
      window.clearInterval(timerId);
      activeTimers.delete(el);
      return;
    }
    // Step 2 characters per tick on long text so reading feels snappy (~1-1.5s total)
    const step = chars.length > 140 ? 2 : 1;
    idx = Math.min(chars.length, idx + step);
    textNode.nodeValue = chars.slice(0, idx).join('');
    if (onTick) onTick();
    if (idx >= chars.length) {
      finish();
    }
  }, speedMs);

  activeTimers.set(el, timerId);
}
