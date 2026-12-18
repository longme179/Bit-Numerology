import type { BirthInput, NumerologySystem } from '../engines';

export interface SaveSlotRecord {
  id: string;
  label: string;
  system: NumerologySystem;
  input: Pick<BirthInput, 'familyMiddleName' | 'givenName' | 'nickname' | 'birthDate' | 'yRule'>;
  savedAt: string;
}

const STORAGE_KEY = 'bit-numerology:save-slots:v1';
export const MAX_SAVE_SLOTS = 8;

export function loadSaveSlots(): SaveSlotRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVE_SLOTS) : [];
  } catch {
    return [];
  }
}

export function upsertSaveSlot(
  label: string,
  system: NumerologySystem,
  input: SaveSlotRecord['input']
): { slots: SaveSlotRecord[]; error?: string } {
  const slots = loadSaveSlots();
  const cleanLabel = label.trim() || `${input.givenName} (${input.birthDate})`;
  const id = `${input.familyMiddleName}|${input.givenName}|${input.birthDate}`.toLowerCase();

  const existingIdx = slots.findIndex((s) => s.id === id);
  const record: SaveSlotRecord = {
    id,
    label: cleanLabel,
    system,
    input: { ...input },
    savedAt: new Date().toISOString().slice(0, 10),
  };

  if (existingIdx >= 0) {
    slots[existingIdx] = record;
  } else {
    if (slots.length >= MAX_SAVE_SLOTS) {
      return { slots, error: `Đã đủ ${MAX_SAVE_SLOTS} Save Slots. Hãy xóa bớt 1 slot cũ để lưu hồ sơ mới.` };
    }
    slots.unshift(record);
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {
    return { slots, error: 'Trình duyệt không cho phép lưu localStorage.' };
  }
  return { slots };
}

export function deleteSaveSlot(id: string): SaveSlotRecord[] {
  const next = loadSaveSlots().filter((s) => s.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
