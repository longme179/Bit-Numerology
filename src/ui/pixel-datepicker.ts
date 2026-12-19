/**
 * Stardew-Inspired Crisp Pixel-Art Date Picker (Vietnamese DD/MM/YYYY)
 * Syncs with a hidden ISO input (#inp-dob, YYYY-MM-DD) so engine/save-slots/URL share stay unchanged.
 */

const MONTH_NAMES = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
];
const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function isoToDisplay(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

function parseDisplayToIso(display: string): string | null {
  const clean = display.trim().replace(/[-.]/g, '/');
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(clean);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad2(mo)}-${pad2(d)}`;
}

export interface PixelDatePickerHandle {
  setIsoDate: (iso: string) => void;
  getIsoDate: () => string;
  destroy: () => void;
}

export function initPixelDatePicker(
  hiddenInput: HTMLInputElement,
  displayInput: HTMLInputElement,
  toggleBtn: HTMLButtonElement,
  popoverEl: HTMLElement,
  onChange?: (iso: string) => void
): PixelDatePickerHandle {
  let selectedIso = hiddenInput.value || '1971-10-02';
  let viewYear = Number(selectedIso.slice(0, 4)) || 1971;
  let viewMonth = (Number(selectedIso.slice(5, 7)) || 10) - 1; // 0..11

  const syncInputs = (iso: string, notify = false) => {
    selectedIso = iso;
    hiddenInput.value = iso;
    displayInput.value = isoToDisplay(iso);
    viewYear = Number(iso.slice(0, 4));
    viewMonth = Number(iso.slice(5, 7)) - 1;
    if (notify && onChange) onChange(iso);
  };

  const renderCalendar = () => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    // Monday-first weekday index (0=T2..6=CN)
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    const years: number[] = [];
    const safeViewYear = Math.min(2100, Math.max(1900, viewYear));
    viewYear = safeViewYear;
    const minYear = Math.max(1900, Math.min(1920, safeViewYear));
    const maxYear = Math.min(2100, Math.max(new Date().getFullYear(), safeViewYear));
    for (let y = maxYear; y >= minYear; y--) years.push(y);

    const cells: string[] = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push('<span class="bn-dp__empty" aria-hidden="true"></span>');
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`;
      const isSelected = iso === selectedIso;
      cells.push(
        `<button type="button" class="bn-dp__day ${isSelected ? 'is-selected' : ''}" data-dp-iso="${iso}" aria-pressed="${isSelected}">${d}</button>`
      );
    }

    popoverEl.innerHTML = `
      <div class="bn-dp__header">
        <button type="button" class="bn-dp__nav" data-dp-nav="-1" aria-label="Tháng trước">
          <span class="sdv-icon sdv-icon--arrow-left bn-dp__arrow" aria-hidden="true"></span>
        </button>

        <div class="bn-dp__selects">
          <select class="bn-dp__select" data-dp-month aria-label="Chọn tháng">
            ${MONTH_NAMES.map((name, i) => `<option value="${i}" ${i === viewMonth ? 'selected' : ''}>${name}</option>`).join('')}
          </select>
          <select class="bn-dp__select" data-dp-year aria-label="Chọn năm">
            ${years.map((y) => `<option value="${y}" ${y === viewYear ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>

        <button type="button" class="bn-dp__nav" data-dp-nav="1" aria-label="Tháng sau">
          <span class="sdv-icon sdv-icon--arrow-right bn-dp__arrow" aria-hidden="true"></span>
        </button>
      </div>

      <div class="bn-dp__weekdays">
        ${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}
      </div>

      <div class="bn-dp__grid">
        ${cells.join('')}
      </div>

      <div class="bn-dp__footer">
        <button type="button" class="sdv-9slice sdv-frame-btn sdv-btn" data-dp-today>Hôm nay</button>
        <button type="button" class="sdv-9slice sdv-frame-btn-amber sdv-btn" data-dp-close>Đóng</button>
      </div>
    `;

    popoverEl.querySelectorAll<HTMLButtonElement>('[data-dp-nav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const delta = Number(btn.dataset.dpNav);
        viewMonth += delta;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear = Math.max(1900, viewYear - 1);
        } else if (viewMonth > 11) {
          viewMonth = 0;
          viewYear = Math.min(2100, viewYear + 1);
        }
        renderCalendar();
      });
    });

    popoverEl.querySelector<HTMLSelectElement>('[data-dp-month]')?.addEventListener('change', (e) => {
      e.stopPropagation();
      viewMonth = Number((e.target as HTMLSelectElement).value);
      renderCalendar();
    });

    popoverEl.querySelector<HTMLSelectElement>('[data-dp-year]')?.addEventListener('change', (e) => {
      e.stopPropagation();
      viewYear = Number((e.target as HTMLSelectElement).value);
      renderCalendar();
    });

    popoverEl.querySelectorAll<HTMLButtonElement>('[data-dp-iso]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iso = btn.dataset.dpIso!;
        syncInputs(iso, true);
        popoverEl.hidden = true;
      });
    });

    popoverEl.querySelector<HTMLButtonElement>('[data-dp-today]')?.addEventListener('click', () => {
      const now = new Date();
      const iso = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
      syncInputs(iso, true);
      popoverEl.hidden = true;
    });

    popoverEl.querySelector<HTMLButtonElement>('[data-dp-close]')?.addEventListener('click', () => {
      popoverEl.hidden = true;
    });
  };

  const toggle = () => {
    const willOpen = popoverEl.hidden;
    if (willOpen) {
      const parsed = parseDisplayToIso(displayInput.value);
      if (parsed) syncInputs(parsed, false);
      renderCalendar();
      popoverEl.hidden = false;
    } else {
      popoverEl.hidden = true;
    }
  };

  // Prevent clicks inside popover (even when innerHTML re-renders!) from triggering outside-close
  popoverEl.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });

  // Allow direct manual DD/MM/YYYY typing
  displayInput.addEventListener('change', () => {
    const parsed = parseDisplayToIso(displayInput.value);
    if (parsed) {
      syncInputs(parsed, true);
    }
  });

  // Close when clicking outside or pressing Escape
  const onDocClick = (e: MouseEvent) => {
    if (popoverEl.hidden) return;
    const target = e.target as Node;
    if (!popoverEl.contains(target) && target !== toggleBtn && !toggleBtn.contains(target) && target !== displayInput) {
      popoverEl.hidden = true;
    }
  };
  const onDocKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !popoverEl.hidden) popoverEl.hidden = true;
  };
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onDocKeydown);

  syncInputs(selectedIso, false);

  return {
    setIsoDate: (iso: string) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? '').trim());
      if (!m) return;
      const y = Number(m[1]);
      if (y >= 1900 && y <= 2100) syncInputs(iso.trim(), false);
    },
    getIsoDate: () => {
      const parsed = parseDisplayToIso(displayInput.value);
      if (parsed) {
        syncInputs(parsed, false);
        return parsed;
      }
      throw new Error(`Ngày sinh "${displayInput.value}" không hợp lệ (cần đúng dạng DD/MM/YYYY, ví dụ 02/10/1971).`);
    },
    destroy: () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onDocKeydown);
    },
  };
}
