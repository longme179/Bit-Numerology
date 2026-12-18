import { analyzeWords, digitsOfDate, normalizeVietnamese, parseIsoDate, reduceSingle, sumDigits } from './normalizer';
import type {
  BirthInput,
  ChaldeanResult,
  ChaldeanWordResult,
  LoShuPlane,
  NumberMetric,
  PlanetaryRuler,
} from './types';

export const PLANETARY_RULERS: Record<number, PlanetaryRuler> = {
  1: { number: 1, western: 'Mặt Trời (Sun)', vedic: 'Surya (Sun)', element: 'Lửa / Tiên phong' },
  2: { number: 2, western: 'Mặt Trăng (Moon)', vedic: 'Chandra (Moon)', element: 'Nước / Trực giác' },
  3: { number: 3, western: 'Sao Mộc (Jupiter)', vedic: 'Guru (Jupiter)', element: 'Khí / Mở rộng' },
  4: { number: 4, western: 'Sao Thiên Vương (Uranus)', vedic: 'Rahu', element: 'Đất / Đột phá' },
  5: { number: 5, western: 'Sao Thủy (Mercury)', vedic: 'Budha (Mercury)', element: 'Khí / Linh hoạt' },
  6: { number: 6, western: 'Sao Kim (Venus)', vedic: 'Shukra (Venus)', element: 'Đất / Hài hòa' },
  7: { number: 7, western: 'Sao Hải Vương (Neptune)', vedic: 'Ketu', element: 'Nước / Chiêm nghiệm' },
  8: { number: 8, western: 'Sao Thổ (Saturn)', vedic: 'Shani (Saturn)', element: 'Đất / Kỷ luật' },
  9: { number: 9, western: 'Sao Hỏa (Mars)', vedic: 'Mangal (Mars)', element: 'Lửa / Nhân đạo' },
};

const LO_SHU_PLANES: Array<{ id: string; digits: [number, number, number]; kind: 'horizontal' | 'vertical' | 'diagonal'; nameVi: string }> = [
  { id: '4-9-2', digits: [4, 9, 2], kind: 'horizontal', nameVi: 'Hàng Trí Tuệ (Mind Plane)' },
  { id: '3-5-7', digits: [3, 5, 7], kind: 'horizontal', nameVi: 'Hàng Cảm Xúc (Emotion Plane)' },
  { id: '8-1-6', digits: [8, 1, 6], kind: 'horizontal', nameVi: 'Hàng Thực Tế (Practical Plane)' },
  { id: '4-3-8', digits: [4, 3, 8], kind: 'vertical', nameVi: 'Cột Tư Duy (Thought Plane)' },
  { id: '9-5-1', digits: [9, 5, 1], kind: 'vertical', nameVi: 'Cột Ý Chí (Will Plane)' },
  { id: '2-7-6', digits: [2, 7, 6], kind: 'vertical', nameVi: 'Cột Hành Động (Action Plane)' },
  { id: '4-5-6', digits: [4, 5, 6], kind: 'diagonal', nameVi: 'Đường Chéo Vàng — Quyết Tâm (Golden Yog)' },
  { id: '2-5-8', digits: [2, 5, 8], kind: 'diagonal', nameVi: 'Đường Chéo Bạc — Thực Tế & Tâm Linh (Silver Yog)' },
];

/**
 * Normalize a Chaldean sum into the Cheiro Compound Table range (10..52) if >= 10.
 * If > 52, sum digits once until <= 52; if that lands < 10, compound is null (single digit only).
 */
export function resolveChaldeanCompound(rawSum: number): { compound: number | null; single: number; steps: string[] } {
  const steps: string[] = [];
  let cur = Math.abs(Math.trunc(rawSum));
  while (cur > 52) {
    const next = sumDigits(cur);
    steps.push(`${cur} > 52 → cộng chữ số: ${String(cur).split('').join(' + ')} = ${next}`);
    cur = next;
  }
  const compound = cur >= 10 && cur <= 52 ? cur : null;
  const single = reduceSingle(cur);
  if (compound !== null) {
    steps.push(`Số ghép Chaldean: ${compound} → Rút gọn số đơn: ${single}`);
  } else {
    steps.push(`Số đơn Chaldean: ${single} (nhỏ hơn 10 nên không có số ghép)`);
  }
  return { compound, single, steps };
}

function buildGoodmanMetric(title: string, name: string): { metric: NumberMetric; words: ChaldeanWordResult[] } {
  const wordTraces = analyzeWords(name, 'chaldean', 'decoz');
  const words: ChaldeanWordResult[] = wordTraces.map((w) => {
    const res = resolveChaldeanCompound(w.allSum);
    return {
      word: w.word,
      rawSum: w.allSum,
      compound: res.compound,
      single: res.single,
      letters: w.letters,
    };
  });

  const directSum = words.reduce((a, w) => a + w.rawSum, 0);
  const directRes = resolveChaldeanCompound(directSum);
  const steps: string[] = words.map(
    (w) => `Từ "${w.word}": ${w.letters.map((l) => `${l.char}(${l.value})`).join(' + ')} = ${w.rawSum} → ${w.single}`
  );
  steps.push(`Tổng cộng thẳng toàn tên: ${directSum}`, ...directRes.steps);

  const metric: NumberMetric = {
    value: directRes.single,
    display: directRes.compound ? `${directRes.compound}/${directRes.single}` : String(directRes.single),
    base: directRes.single,
    compound: directRes.compound ?? undefined,
    trace: {
      title,
      formula: 'Cộng trực tiếp tất cả chữ cái theo bảng Chaldean (1–8, không có 9) → Đọc số ghép 10..52 → Rút gọn 1..9',
      steps,
      words: wordTraces,
    },
  };

  return { metric, words };
}

export function calculateChaldean(input: BirthInput): ChaldeanResult {
  const b = parseIsoDate(input.birthDate);
  const allDigits = digitsOfDate(b);

  // 1. Psychic Number (Mulank) = Birth Day
  const psychicSingle = reduceSingle(b.day);
  const psychicCompound = b.day >= 10 ? b.day : undefined;
  const psychicNumber: NumberMetric = {
    value: psychicSingle,
    display: psychicCompound ? `${psychicCompound}/${psychicSingle}` : String(psychicSingle),
    base: psychicSingle,
    compound: psychicCompound,
    trace: {
      title: 'Số Ngày Sinh (Psychic / Mulank)',
      formula: 'Ngày sinh dương lịch (giữ số ghép nếu >= 10) → Rút gọn về 1..9',
      steps: [
        `Ngày sinh: ${b.day}`,
        b.day >= 10 ? `Số ghép ${b.day} → Rút gọn: ${psychicSingle}` : `Số đơn: ${psychicSingle}`,
      ],
    },
  };

  // 2. Destiny Number (Bhagyank) = Sum of all digits -> single 1..9 (Chaldean reduces 11/22/33)
  const destRaw = allDigits.reduce((a, c) => a + c, 0);
  const destSingle = reduceSingle(destRaw);
  const destinyNumber: NumberMetric = {
    value: destSingle,
    display: String(destSingle),
    base: destSingle,
    trace: {
      title: 'Số Định Mệnh (Destiny / Bhagyank)',
      formula: 'Cộng toàn bộ chữ số DD/MM/YYYY → Rút gọn về 1 chữ số 1..9 (Chaldean rút gọn cả 11, 22, 33)',
      steps: [
        `${allDigits.join(' + ')} = ${destRaw}`,
        `Rút gọn đơn: ${destRaw} → ${destSingle}`,
      ],
    },
  };

  // 3. Active Name (Chaldean uses Name in Use: alphabetic nickname if valid, else givenName)
  const trimmedNick = (input.nickname ?? '').trim();
  const hasAlphaNick = normalizeVietnamese(trimmedNick).length > 0;
  const activeNameUsed = hasAlphaNick ? trimmedNick : input.givenName.trim();
  const activeNameSource: 'nickname' | 'givenName' = hasAlphaNick ? 'nickname' : 'givenName';

  const { metric: goodmanName, words } = buildGoodmanMetric(
    `Số Tên Chaldean — Tổng thẳng (Linda Goodman) cho "${activeNameUsed}"`,
    activeNameUsed
  );

  // Cheiro Method: sum single-digit value of each word (or single word raw sum if 1 word)
  const cheiroRaw = words.length === 1 ? words[0].rawSum : words.reduce((a, w) => a + w.single, 0);
  const cheiroRes = resolveChaldeanCompound(cheiroRaw);
  const cheiroName: NumberMetric = {
    value: cheiroRes.single,
    display: cheiroRes.compound ? `${cheiroRes.compound}/${cheiroRes.single}` : String(cheiroRes.single),
    base: cheiroRes.single,
    compound: cheiroRes.compound ?? undefined,
    trace: {
      title: `Số Tên Chaldean — Từng từ (Cheiro) cho "${activeNameUsed}"`,
      formula: 'Đọc từng từ riêng lẻ → Cộng các số đơn từng từ (nếu nhiều từ) → Số ghép 10..52 → Số đơn',
      steps: [
        ...words.map((w) => `Từ "${w.word}": tổng ${w.rawSum} → số đơn ${w.single}`),
        words.length > 1
          ? `Cộng số đơn các từ: ${words.map((w) => w.single).join(' + ')} = ${cheiroRaw}`
          : `Tên 1 từ nên giữ nguyên tổng ${cheiroRaw}`,
        ...cheiroRes.steps,
      ],
    },
  };

  const fullBirthName = `${input.familyMiddleName} ${input.givenName}`.trim();
  const { metric: fullBirthNameGoodman } = buildGoodmanMetric(
    `Tham chiếu Họ tên đầy đủ (Chaldean) cho "${fullBirthName}"`,
    fullBirthName
  );

  // 4. Lo Shu Grid (4-9-2 / 3-5-7 / 8-1-6)
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const d of allDigits) {
    if (d >= 1 && d <= 9) counts[d]++;
  }
  const planes: LoShuPlane[] = LO_SHU_PLANES.map((p) => ({
    ...p,
    complete: p.digits.every((d) => counts[d] > 0),
  }));

  return {
    system: 'chaldean',
    activeNameUsed,
    activeNameSource,
    psychicNumber,
    destinyNumber,
    psychicPlanet: PLANETARY_RULERS[psychicSingle],
    destinyPlanet: PLANETARY_RULERS[destSingle],
    words,
    cheiroName,
    goodmanName,
    fullBirthNameGoodman,
    loShu: { counts, planes },
  };
}
