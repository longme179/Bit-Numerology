import { analyzeWords, digitsOfDate, parseIsoDate, reduceSingle, sumDigits } from './normalizer';
import type {
  ArrowInfo,
  BirthInput,
  Grid3x3Data,
  NumberMetric,
  PeakCycle,
  PersonalCycles,
  PhillipsResult,
} from './types';

// 8 Arrows of Strength in David A. Phillips system
const STRENGTH_ARROWS: Array<{ id: string; digits: [number, number, number]; nameVi: string; shortDesc: string }> = [
  { id: '1-2-3', digits: [1, 2, 3], nameVi: 'Mũi tên Kế Hoạch', shortDesc: 'Ngăn nắp, thích lên lộ trình rõ ràng trước khi hành động.' },
  { id: '4-5-6', digits: [4, 5, 6], nameVi: 'Mũi tên Ý Chí', shortDesc: 'Kiên định, bền bỉ vượt qua trở ngại để đi tới mục tiêu.' },
  { id: '7-8-9', digits: [7, 8, 9], nameVi: 'Mũi tên Hoạt Động', shortDesc: 'Năng nổ, thực tế, thích xắn tay vào làm thay vì nói suông.' },
  { id: '1-4-7', digits: [1, 4, 7], nameVi: 'Mũi tên Thực Tế', shortDesc: 'Khéo léo, cẩn trọng, giỏi tổ chức công việc đời thực.' },
  { id: '2-5-8', digits: [2, 5, 8], nameVi: 'Mũi tên Cân Bằng Cảm Xúc', shortDesc: 'Giàu thấu cảm, trực giác sâu sắc và điều tiết cảm xúc tốt.' },
  { id: '3-6-9', digits: [3, 6, 9], nameVi: 'Mũi tên Trí Tuệ', shortDesc: 'Trí nhớ tốt, tư duy sắc bén, thích học hỏi phân tích.' },
  { id: '1-5-9', digits: [1, 5, 9], nameVi: 'Mũi tên Quyết Tâm', shortDesc: 'Quyết đoán, đã nhận việc là theo đuổi đến cùng.' },
  { id: '3-5-7', digits: [3, 5, 7], nameVi: 'Mũi tên Tâm Linh / Nhạy Bén', shortDesc: 'Tin vào trải nghiệm trực tiếp, sáng suốt và giàu chiêm nghiệm.' },
];

// 7 Arrows of Weakness (Empty Arrows) per David Phillips (1-2-3 is never empty in 19xx/20xx)
const WEAKNESS_ARROWS: Array<{ id: string; digits: [number, number, number]; nameVi: string; shortDesc: string }> = [
  { id: '1-5-9', digits: [1, 5, 9], nameVi: 'Mũi tên Trì Hoãn', shortDesc: 'Dễ chần chừ trước bước đầu; cần chia việc nhỏ và đặt hạn cụ thể.' },
  { id: '3-5-7', digits: [3, 5, 7], nameVi: 'Mũi tên Hoài Nghi', shortDesc: 'Cần bằng chứng rõ ràng mới tin; rất hợp nghiên cứu kiểm chứng.' },
  { id: '3-6-9', digits: [3, 6, 9], nameVi: 'Mũi tên Trí Nhớ Ngắn Hạn', shortDesc: 'Dễ quên chi tiết nhỏ nếu không ghi chép; cần sổ tay/checklist.' },
  { id: '2-5-8', digits: [2, 5, 8], nameVi: 'Mũi tên Nhạy Cảm', shortDesc: 'Dễ tổn thương nhưng giàu lòng trắc ẩn; nên rèn ranh giới cá nhân.' },
  { id: '1-4-7', digits: [1, 4, 7], nameVi: 'Mũi tên Thiếu Trật Tự', shortDesc: 'Không thích gò bó quy trình cứng; nên tập thói quen gọn từng bước.' },
  { id: '4-5-6', digits: [4, 5, 6], nameVi: 'Mũi tên Dễ Nản / Uất Ức', shortDesc: 'Hay kỳ vọng cao rồi thất vọng; học cách linh hoạt đón nhận thay đổi.' },
  { id: '7-8-9', digits: [7, 8, 9], nameVi: 'Mũi tên Thụ Động', shortDesc: 'Thích quan sát hơn là vội vã; phát huy tốt khi có môi trường chủ động.' },
];

const ISOLATED_NEIGHBORS: Record<number, number[]> = {
  1: [2, 4, 5],
  3: [2, 5, 6],
  7: [4, 5, 8],
  9: [5, 6, 8],
};

function makeEmptyCounts(): Record<number, number> {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
}

export function buildGrid3x3(counts: Record<number, number>): Grid3x3Data {
  const strengthArrows: ArrowInfo[] = STRENGTH_ARROWS
    .filter((a) => a.digits.every((d) => counts[d] > 0))
    .map((a) => ({ ...a, kind: 'strength' }));

  const weaknessArrows: ArrowInfo[] = WEAKNESS_ARROWS
    .filter((a) => a.digits.every((d) => counts[d] === 0))
    .map((a) => ({ ...a, kind: 'weakness' }));

  const isolatedNumbers = [1, 3, 7, 9].filter(
    (n) => counts[n] > 0 && ISOLATED_NEIGHBORS[n].every((nb) => counts[nb] === 0)
  );

  return { counts, strengthArrows, weaknessArrows, isolatedNumbers };
}

/**
 * Reduce keeping 1..11 (used for Phillips Peak 3 & Peak 4).
 */
function reduceKeep10_11(n: number): number {
  let cur = Math.abs(Math.trunc(n));
  while (cur > 11) {
    cur = sumDigits(cur);
  }
  return cur;
}

/**
 * Compute Personal Year / Month / Day (1..9, calendar year rollover on Jan 1).
 */
export function computePersonalCycles(birthIso: string, refIso: string): PersonalCycles {
  const b = parseIsoDate(birthIso);
  const r = parseIsoDate(refIso);

  const pyRaw = sumDigits(b.day) + sumDigits(b.month) + sumDigits(r.year);
  const py = reduceSingle(pyRaw);
  const pmRaw = py + r.month;
  const pm = reduceSingle(pmRaw);
  const pdRaw = pm + r.day;
  const pd = reduceSingle(pdRaw);

  const wave9Years = [];
  for (let offset = -3; offset <= 5; offset++) {
    const yr = r.year + offset;
    const val = reduceSingle(sumDigits(b.day) + sumDigits(b.month) + sumDigits(yr));
    wave9Years.push({ year: yr, personalYear: val, isCurrent: yr === r.year });
  }

  return {
    referenceDate: refIso,
    personalYear: {
      value: py,
      display: String(py),
      base: py,
      trace: {
        title: `Năm Cá Nhân (${r.year})`,
        formula: 'Rút gọn(Ngày sinh + Tháng sinh + Năm dương lịch hiện tại)',
        steps: [
          `Ngày ${b.day} (${sumDigits(b.day)}) + Tháng ${b.month} (${sumDigits(b.month)}) + Năm ${r.year} (${sumDigits(r.year)}) = ${pyRaw}`,
          `Rút gọn về 1 chữ số: ${pyRaw} → ${py}`,
        ],
        note: 'Chu kỳ Năm Cá Nhân đổi theo mốc 01/01 dương lịch.',
      },
    },
    personalMonth: {
      value: pm,
      display: String(pm),
      base: pm,
      trace: {
        title: `Tháng Cá Nhân (Tháng ${r.month}/${r.year})`,
        formula: 'Rút gọn(Năm Cá Nhân + Tháng hiện tại)',
        steps: [`${py} + ${r.month} = ${pmRaw} → ${pm}`],
      },
    },
    personalDay: {
      value: pd,
      display: String(pd),
      base: pd,
      trace: {
        title: `Ngày Cá Nhân (${String(r.day).padStart(2, '0')}/${String(r.month).padStart(2, '0')}/${r.year})`,
        formula: 'Rút gọn(Tháng Cá Nhân + Ngày hiện tại)',
        steps: [`${pm} + ${r.day} = ${pdRaw} → ${pd}`],
      },
    },
    wave9Years,
  };
}

export function calculatePhillips(input: BirthInput, refIso: string): PhillipsResult {
  const b = parseIsoDate(input.birthDate);
  const allDigits = digitsOfDate(b);

  // 1. Ruling Number (2..11 or 22/4; never 1, never 33)
  const initialSum = allDigits.reduce((a, c) => a + c, 0);
  const rnSteps: string[] = [
    `Cộng toàn bộ chữ số ngày sinh: ${allDigits.join(' + ')} = ${initialSum}`,
  ];
  let cur = initialSum;
  while (cur > 11 && cur !== 22) {
    const next = sumDigits(cur);
    rnSteps.push(
      cur === 33
        ? `33 → 3 + 3 = 6 (Hệ David Phillips không dùng 33, rút về 6)`
        : `${cur} → ${String(cur).split('').join(' + ')} = ${next}`
    );
    cur = next;
  }

  const is22 = cur === 22;
  const display = is22 ? '22/4' : String(cur);
  const base = reduceSingle(cur);
  const rulingNumber: NumberMetric = {
    value: cur,
    display,
    base,
    isMaster: cur === 11 || is22,
    trace: {
      title: 'Con Số Chủ Đạo (Ruling Number — David Phillips)',
      formula: 'Cộng ngang toàn bộ chữ số DD/MM/YYYY, giữ 2..11 và 22/4 (không dùng số 1 & 33)',
      steps: rnSteps,
      note:
        cur === 10
          ? 'Hệ David Phillips giữ nguyên Số Chủ Đạo 10 (khác với Pythagoras Hiện đại rút về 1).'
          : is22
            ? 'Số 22/4 là con số Bậc thầy đặc biệt trong hệ David Phillips.'
            : undefined,
    },
  };

  // 2. Birth, Name & Combined 3x3 Charts
  const birthCounts = makeEmptyCounts();
  for (const d of allDigits) {
    if (d >= 1 && d <= 9) birthCounts[d]++;
  }

  const fullName = `${input.familyMiddleName} ${input.givenName}`.trim();
  const nameWords = analyzeWords(fullName, 'pythagorean', input.yRule ?? 'decoz');
  const nameCounts = makeEmptyCounts();
  for (const w of nameWords) {
    for (const l of w.letters) {
      if (l.value >= 1 && l.value <= 9) nameCounts[l.value]++;
    }
  }

  const combinedCounts = makeEmptyCounts();
  for (let d = 1; d <= 9; d++) {
    combinedCounts[d] = birthCounts[d] + nameCounts[d];
  }

  // 3. Four Pyramid Peaks (Phillips rules: 3 base digits reduced 1..9; P3 & P4 keep 10, 11)
  const bMonth = reduceSingle(b.month);
  const bDay = reduceSingle(b.day);
  const bYear = reduceSingle(b.year);

  const p1 = reduceSingle(bMonth + bDay);
  const p2 = reduceSingle(bDay + bYear);
  const p3 = reduceKeep10_11(p1 + p2);
  const p4 = reduceKeep10_11(bMonth + bYear);

  // David A. Phillips rule: Peak 1 age = 36 - Ruling Number (2..11 subtract directly; 22/4 subtracts 4)
  const phillipsAgeSub = cur === 22 ? 4 : cur;
  const age1 = 36 - phillipsAgeSub; // 10->26, 11->25, 22/4->32
  const age2 = age1 + 9;
  const age3 = age2 + 9;
  const age4 = age3 + 9;

  const pyramids: PeakCycle[] = [
    {
      index: 1,
      value: p1,
      display: String(p1),
      startAge: 0,
      endAge: age1,
      peakAge: age1,
      peakYear: b.year + age1,
      trace: `Chân đế Tháng (${bMonth}) + Ngày (${bDay}) = ${bMonth + bDay} → ${p1} (Đạt đỉnh năm ${age1} tuổi)`,
    },
    {
      index: 2,
      value: p2,
      display: String(p2),
      startAge: age1 + 1,
      endAge: age2,
      peakAge: age2,
      peakYear: b.year + age2,
      trace: `Chân đế Ngày (${bDay}) + Năm (${bYear}) = ${bDay + bYear} → ${p2} (Đạt đỉnh năm ${age2} tuổi)`,
    },
    {
      index: 3,
      value: p3,
      display: String(p3),
      startAge: age2 + 1,
      endAge: age3,
      peakAge: age3,
      peakYear: b.year + age3,
      trace: `Đỉnh 1 (${p1}) + Đỉnh 2 (${p2}) = ${p1 + p2} → ${p3} (Đỉnh 3 giữ 10/11, đạt năm ${age3} tuổi)`,
    },
    {
      index: 4,
      value: p4,
      display: String(p4),
      startAge: age3 + 1,
      endAge: null,
      peakAge: age4,
      peakYear: b.year + age4,
      trace: `Chân đế Tháng (${bMonth}) + Năm (${bYear}) = ${bMonth + bYear} → ${p4} (Đỉnh 4 giữ 10/11, đạt năm ${age4} tuổi)`,
    },
  ];

  return {
    system: 'phillips',
    rulingNumber,
    birthChart: buildGrid3x3(birthCounts),
    nameChart: buildGrid3x3(nameCounts),
    combinedChart: buildGrid3x3(combinedCounts),
    pyramids,
    cycles: computePersonalCycles(input.birthDate, refIso),
  };
}
