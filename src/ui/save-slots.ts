import { parseIsoDate, type BirthInput, type NumerologySystem, type YRuleMode } from '../engines';

export interface SaveSlotRecord {
  id: string;
  label: string;
  system: NumerologySystem;
  input: Pick<BirthInput, 'familyMiddleName' | 'givenName' | 'nickname' | 'birthDate' | 'yRule'>;
  savedAt: string;
}

const STORAGE_KEY = 'bit-numerology:save-slots:v1';
export const MAX_SAVE_SLOTS = 8;

function sanitizeSaveSlot(raw: unknown): SaveSlotRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !r.id.trim()) return null;
  if (typeof r.label !== 'string' || !r.label.trim()) return null;
  if (!r.input || typeof r.input !== 'object') return null;
  const inp = r.input as Record<string, unknown>;
  if (typeof inp.familyMiddleName !== 'string' || !inp.familyMiddleName.trim()) return null;
  if (typeof inp.givenName !== 'string' || !inp.givenName.trim()) return null;
  if (typeof inp.birthDate !== 'string') return null;
  try {
    parseIsoDate(inp.birthDate);
  } catch {
    return null;
  }

  const system: NumerologySystem =
    r.system === 'phillips' || r.system === 'modern' || r.system === 'chaldean' ? r.system : 'phillips';
  const yRule: YRuleMode = inp.yRule === 'strict' ? 'strict' : 'decoz';
  const nickname = typeof inp.nickname === 'string' ? inp.nickname.trim().slice(0, 60) : '';
  const savedAt = typeof r.savedAt === 'string' ? r.savedAt.slice(0, 10) : '';

  return {
    id: r.id.slice(0, 220),
    label: r.label.trim().slice(0, 120),
    system,
    input: {
      familyMiddleName: inp.familyMiddleName.trim().slice(0, 80),
      givenName: inp.givenName.trim().slice(0, 40),
      nickname,
      birthDate: inp.birthDate.trim(),
      yRule,
    },
    savedAt,
  };
}

export function loadSaveSlots(): SaveSlotRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: SaveSlotRecord[] = [];
    for (const item of parsed) {
      const clean = sanitizeSaveSlot(item);
      if (clean) valid.push(clean);
      if (valid.length >= MAX_SAVE_SLOTS) break;
    }
    return valid;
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
  const cleanInput: SaveSlotRecord['input'] = {
    familyMiddleName: input.familyMiddleName.trim().slice(0, 80),
    givenName: input.givenName.trim().slice(0, 40),
    nickname: (input.nickname ?? '').trim().slice(0, 60),
    birthDate: input.birthDate.trim(),
    yRule: input.yRule === 'strict' ? 'strict' : 'decoz',
  };
  const cleanLabel = label.trim().slice(0, 120) || `${cleanInput.givenName} (${cleanInput.birthDate})`;
  const id = [
    cleanInput.familyMiddleName,
    cleanInput.givenName,
    cleanInput.nickname ?? '',
    cleanInput.birthDate,
    cleanInput.yRule ?? 'decoz',
  ]
    .join('|')
    .toLowerCase();

  const existingIdx = slots.findIndex((s) => s.id === id);
  const record: SaveSlotRecord = {
    id,
    label: cleanLabel,
    system,
    input: cleanInput,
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
