import type { LetterTrace, ParsedDate, WordTrace, YRuleMode } from './types';

export const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
  J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
  S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8,
};

// Chaldean sound vibration table (1..8; 9 is never assigned to any letter)
export const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const FIXED_VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Normalize Vietnamese text strictly to basic uppercase A-Z words:
 * Ă, Â -> A; Đ -> D; Ê -> E; Ô, Ơ -> O; Ư -> U; strip tone marks & punctuation.
 */
export function normalizeVietnamese(input: string): string {
  return input
    .replace(/[Đđ]/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function splitNormalizedWords(input: string): string[] {
  const norm = normalizeVietnamese(input);
  return norm ? norm.split(' ') : [];
}

/**
 * Evaluate whether 'Y' at index `idx` inside a normalized uppercase word is a vowel
 * following the 8 Hans Decoz rules (or strict A/E/I/O/U mode).
 */
export function classifyY(word: string, idx: number, yRule: YRuleMode): { isVowel: boolean; reason: string } {
  if (yRule === 'strict') {
    return { isVowel: false, reason: 'Chế độ chặt (chỉ A,E,I,O,U là nguyên âm)' };
  }

  const len = word.length;
  if (len === 1) {
    return { isVowel: true, reason: 'Y đứng một mình tạo âm tiết (nguyên âm)' };
  }

  const prev = idx > 0 ? word[idx - 1] : null;
  const next = idx < len - 1 ? word[idx + 1] : null;
  const prevVowel = prev !== null && FIXED_VOWELS.has(prev);
  const nextVowel = next !== null && FIXED_VOWELS.has(next);

  // Rule 1 & 3: Y at start of word
  if (idx === 0) {
    if (!nextVowel) {
      return { isVowel: true, reason: 'Decoz #1: Y đầu từ + theo sau là phụ âm -> Nguyên âm' };
    }
    return { isVowel: false, reason: 'Decoz #3: Y đầu từ + theo sau là nguyên âm -> Phụ âm' };
  }

  // Rule 2 & 4: Y at end of word
  if (idx === len - 1) {
    if (!prevVowel) {
      return { isVowel: true, reason: 'Decoz #2: Y cuối từ + đi sau phụ âm -> Nguyên âm' };
    }
    return { isVowel: false, reason: 'Decoz #4: Y cuối từ + đi sau nguyên âm -> Phụ âm' };
  }

  // Rules 5..8: Y in middle of word
  if (!prevVowel && !nextVowel) {
    return { isVowel: true, reason: 'Decoz #5: Y giữa 2 phụ âm -> Nguyên âm' };
  }
  if (prevVowel && nextVowel) {
    return { isVowel: false, reason: 'Decoz #6: Y giữa 2 nguyên âm -> Phụ âm' };
  }
  if (!prevVowel && nextVowel) {
    return { isVowel: false, reason: 'Decoz #7: Y giữa phụ âm & nguyên âm -> Phụ âm' };
  }
  return { isVowel: false, reason: 'Decoz #8: Y giữa nguyên âm & phụ âm -> Phụ âm' };
}

export function analyzeWords(
  input: string,
  table: 'pythagorean' | 'chaldean',
  yRule: YRuleMode = 'decoz'
): WordTrace[] {
  const map = table === 'pythagorean' ? PYTHAGOREAN_MAP : CHALDEAN_MAP;
  return splitNormalizedWords(input).map((word) => {
    const letters: LetterTrace[] = [];
    let allSum = 0;
    let vowelSum = 0;
    let consonantSum = 0;

    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const value = map[ch] ?? 0;
      const isY = ch === 'Y';
      let isVowel = FIXED_VOWELS.has(ch);
      let yReason: string | undefined;

      if (isY) {
        const res = classifyY(word, i, yRule);
        isVowel = res.isVowel;
        yReason = res.reason;
      }

      letters.push({ char: ch, value, isVowel, isY, yReason });
      allSum += value;
      if (isVowel) vowelSum += value;
      else consonantSum += value;
    }

    return { word, letters, allSum, vowelSum, consonantSum };
  });
}

export function sumDigits(n: number): number {
  let acc = 0;
  let cur = Math.abs(Math.trunc(n));
  while (cur > 0) {
    acc += cur % 10;
    cur = Math.floor(cur / 10);
  }
  return acc;
}

export function reduceSingle(n: number): number {
  let cur = Math.abs(Math.trunc(n));
  while (cur >= 10) {
    cur = sumDigits(cur);
  }
  return cur;
}

export function parseIsoDate(iso: string): ParsedDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? '').trim());
  if (!match) {
    throw new Error(`Ngày không hợp lệ (cần định dạng YYYY-MM-DD): "${iso}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1800 || year > 2100) {
    throw new Error(`Năm phải nằm trong khoảng 1800–2100: "${iso}"`);
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    throw new Error(`Ngày dương lịch không tồn tại: "${iso}"`);
  }
  return { year, month, day };
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function digitsOfDate(d: ParsedDate): number[] {
  const str = `${String(d.day).padStart(2, '0')}${String(d.month).padStart(2, '0')}${d.year}`;
  return [...str].map(Number);
}
