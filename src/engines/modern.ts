import { analyzeWords, parseIsoDate, reduceSingle, sumDigits } from './normalizer';
import { computePersonalCycles } from './phillips';
import type {
  BirthInput,
  ChallengeCycle,
  ModernResult,
  NumberMetric,
  PeakCycle,
  PeriodCycle,
  WordTrace,
} from './types';

const MASTERS = new Set([11, 22, 33]);
const KARMIC_SET = new Set([13, 14, 16, 19]);

/**
 * Reduce integer keeping Master Numbers {11, 22, 33}.
 * If `detectKarmic` is true, records Karmic Debt {13, 14, 16, 19} encountered
 * directly before final single-digit reduction (including 19 -> 10 -> 1).
 */
export function reduceMaster(
  n: number,
  detectKarmic = false
): { value: number; isMaster: boolean; karmicDebt?: 13 | 14 | 16 | 19; chain: number[] } {
  let cur = Math.abs(Math.trunc(n));
  const chain: number[] = [cur];
  let karmicDebt: 13 | 14 | 16 | 19 | undefined;

  while (cur >= 10 && !MASTERS.has(cur)) {
    if (detectKarmic && KARMIC_SET.has(cur)) {
      karmicDebt = cur as 13 | 14 | 16 | 19;
    }
    cur = sumDigits(cur);
    chain.push(cur);
  }

  return {
    value: cur,
    isMaster: MASTERS.has(cur),
    karmicDebt,
    chain,
  };
}

function formatMetricDisplay(value: number, karmicDebt?: 13 | 14 | 16 | 19): string {
  return karmicDebt ? `${karmicDebt}/${value}` : String(value);
}

function computeWordBasedCore(
  title: string,
  formula: string,
  words: WordTrace[],
  mode: 'all' | 'vowels' | 'consonants'
): NumberMetric {
  const steps: string[] = [];
  let sumWords = 0;

  for (const w of words) {
    const chosen =
      mode === 'all'
        ? w.letters
        : w.letters.filter((l) => (mode === 'vowels' ? l.isVowel : !l.isVowel));
    const raw = chosen.reduce((a, l) => a + l.value, 0);
    const red = reduceMaster(raw, false);
    sumWords += red.value;
    const expr = chosen.length > 0 ? chosen.map((l) => `${l.char}(${l.value})`).join(' + ') : '0';
    steps.push(
      `Từ "${w.word}": ${expr} = ${raw}${raw !== red.value ? ` → ${red.value}` : ''}`
    );
  }

  const finalRed = reduceMaster(sumWords, true);
  steps.push(
    `Cộng các từ: ${sumWords}${finalRed.chain.length > 1 ? ` → ${finalRed.chain.slice(1).join(' → ')}` : ''}`
  );
  if (finalRed.karmicDebt) {
    steps.push(`Phát hiện Nợ Nghiệp ${finalRed.karmicDebt}/${finalRed.value} ngay trước bước rút gọn cuối.`);
  }

  return {
    value: finalRed.value,
    display: formatMetricDisplay(finalRed.value, finalRed.karmicDebt),
    base: reduceSingle(finalRed.value),
    isMaster: finalRed.isMaster,
    karmicDebt: finalRed.karmicDebt,
    trace: { title, formula, steps, words },
  };
}

export function calculateModern(input: BirthInput, refIso: string): ModernResult {
  const yRule = input.yRule ?? 'decoz';
  const b = parseIsoDate(input.birthDate);
  const fullName = `${input.familyMiddleName} ${input.givenName}`.trim();
  const words = analyzeWords(fullName, 'pythagorean', yRule);
  const givenWords = analyzeWords(input.givenName, 'pythagorean', yRule);

  // 1. Life Path (3-Step Period Cycle Method — Decoz / Goodwin)
  const mRed = reduceMaster(b.month, false);
  const dRed = reduceMaster(b.day, false);
  const yRed = reduceMaster(b.year, false);
  const lpSum = mRed.value + dRed.value + yRed.value;
  const lpRed = reduceMaster(lpSum, true);

  const lifePath: NumberMetric = {
    value: lpRed.value,
    display: formatMetricDisplay(lpRed.value, lpRed.karmicDebt),
    base: reduceSingle(lpRed.value),
    isMaster: lpRed.isMaster,
    karmicDebt: lpRed.karmicDebt,
    trace: {
      title: 'Chỉ Số Đường Đời (Life Path — Phương pháp 3 bước)',
      formula: 'Rút gọn riêng Tháng (M), Ngày (D), Năm (Y) giữ Master → Rút gọn(M + D + Y)',
      steps: [
        `Tháng ${b.month} → ${mRed.chain.join(' → ')}`,
        `Ngày ${b.day} → ${dRed.chain.join(' → ')}`,
        `Năm ${b.year} → ${yRed.chain.join(' → ')}`,
        `Tổng 3 thành phần: ${mRed.value} + ${dRed.value} + ${yRed.value} = ${lpSum} → ${lpRed.chain.slice(1).join(' → ') || lpRed.value}`,
      ],
      note: lpRed.karmicDebt ? `Có Nợ Nghiệp ${lpRed.karmicDebt}/${lpRed.value}.` : undefined,
    },
  };

  // 2. Expression, Soul Urge, Personality
  const expression = computeWordBasedCore(
    'Chỉ Số Sứ Mệnh (Expression / Destiny)',
    'Rút gọn từng từ trong Họ tên khai sinh (giữ Master) → Cộng tổng các từ → Rút gọn',
    words,
    'all'
  );
  const soulUrge = computeWordBasedCore(
    'Chỉ Số Linh Hồn (Soul Urge / Heart\'s Desire)',
    'Chỉ cộng các Nguyên âm trong từng từ → Rút gọn từng từ → Cộng lại → Rút gọn',
    words,
    'vowels'
  );
  const personality = computeWordBasedCore(
    'Chỉ Số Nhân Cách (Personality)',
    'Chỉ cộng các Phụ âm trong từng từ → Rút gọn từng từ → Cộng lại → Rút gọn',
    words,
    'consonants'
  );

  // 3. Birthday Number
  const bdRed = reduceMaster(b.day, true);
  const birthday: NumberMetric = {
    value: b.day,
    display: bdRed.karmicDebt
      ? `${bdRed.karmicDebt}/${bdRed.value}`
      : b.day >= 10
        ? `${b.day}/${b.day === bdRed.value ? reduceSingle(b.day) : bdRed.value}`
        : String(b.day),
    base: reduceSingle(b.day),
    isMaster: MASTERS.has(b.day),
    karmicDebt: bdRed.karmicDebt,
    trace: {
      title: 'Chỉ Số Ngày Sinh (Birthday Number)',
      formula: 'Giữ nguyên ngày sinh trong tháng (1..31) kèm giá trị rút gọn',
      steps: [
        `Ngày sinh dương lịch: ${b.day}`,
        `Rút gọn: ${bdRed.chain.join(' → ')}`,
      ],
    },
  };

  // 4. Secondary Numbers
  const matSum = lifePath.value + expression.value;
  const matRed = reduceMaster(matSum, false);
  const maturity: NumberMetric = {
    value: matRed.value,
    display: String(matRed.value),
    base: reduceSingle(matRed.value),
    isMaster: matRed.isMaster,
    trace: {
      title: 'Chỉ Số Trưởng Thành (Maturity)',
      formula: 'Rút gọn(Đường Đời + Sứ Mệnh, giữ Master)',
      steps: [`${lifePath.value} + ${expression.value} = ${matSum} → ${matRed.chain.join(' → ')}`],
    },
  };

  const initials = words.map((w) => w.letters[0]).filter(Boolean);
  const balSum = initials.reduce((a, l) => a + l.value, 0);
  const balVal = reduceSingle(balSum);
  const balance: NumberMetric = {
    value: balVal,
    display: String(balVal),
    base: balVal,
    trace: {
      title: 'Chỉ Số Cân Bằng (Balance)',
      formula: 'Cộng chữ cái đầu tiên của mỗi từ trong Họ tên khai sinh → Rút gọn về 1..9',
      steps: [
        `Chữ cái đầu: ${initials.map((l) => `${l.char}(${l.value})`).join(' + ')} = ${balSum}`,
        `Rút gọn: ${balSum} → ${balVal}`,
      ],
    },
  };

  // Rational Thought = reduceMaster(reduceMaster(GivenName) + reduceMaster(BirthDay))
  const givenSum = givenWords.reduce((a, w) => a + w.allSum, 0);
  const givenRed = reduceMaster(givenSum, false);
  const rtSum = givenRed.value + dRed.value;
  const rtRed = reduceMaster(rtSum, false);
  const rationalThought: NumberMetric = {
    value: rtRed.value,
    display: String(rtRed.value),
    base: reduceSingle(rtRed.value),
    isMaster: rtRed.isMaster,
    trace: {
      title: 'Tư Duy Lý Trí (Rational Thought)',
      formula: 'Rút gọn(Tổng Tên Chính + Ngày Sinh)',
      steps: [
        `Tên chính "${input.givenName.trim()}" → tổng ${givenSum} → ${givenRed.value}`,
        `Ngày sinh ${b.day} → ${dRed.value}`,
        `Tổng: ${givenRed.value} + ${dRed.value} = ${rtSum} → ${rtRed.chain.join(' → ')}`,
      ],
      words: givenWords,
      note: 'Sử dụng đúng ô [Tên chính] theo chuẩn tên Tiếng Việt (không lấy nhầm Họ).',
    },
  };

  // Hidden Passion, Karmic Lessons, Subconscious Self
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const w of words) {
    for (const l of w.letters) {
      if (l.value >= 1 && l.value <= 9) counts[l.value]++;
    }
  }
  const maxCount = Math.max(...Object.values(counts));
  const hiddenDigits = maxCount > 0 ? Object.keys(counts).map(Number).filter((d) => counts[d] === maxCount) : [];
  const karmicLessons = Object.keys(counts).map(Number).filter((d) => counts[d] === 0);
  const subconsciousSelf = 9 - karmicLessons.length;

  const bridges = {
    lifePathExpression: Math.abs(lifePath.base - expression.base),
    soulPersonality:
      soulUrge.value === 0 || personality.value === 0
        ? null
        : Math.abs(soulUrge.base - personality.base),
  };

  // Collect all unique Karmic Debts across the 5 Core Numbers
  const karmicDebts: Array<{ code: '13/4' | '14/5' | '16/7' | '19/1'; source: string }> = [];
  const coreSources: Array<[string, NumberMetric]> = [
    ['Đường Đời', lifePath],
    ['Sứ Mệnh', expression],
    ['Linh Hồn', soulUrge],
    ['Nhân Cách', personality],
    ['Ngày Sinh', birthday],
  ];
  for (const [label, metric] of coreSources) {
    if (metric.karmicDebt) {
      const code = `${metric.karmicDebt}/${reduceSingle(metric.karmicDebt)}` as '13/4' | '14/5' | '16/7' | '19/1';
      karmicDebts.push({ code, source: label });
    }
  }

  // 5. Forecasting Cycles (3 Period Cycles, 4 Pinnacles keeping Master, 4 Challenges single-digit)
  const lp1 = lifePath.base;
  const a1 = 36 - lp1;
  const a2 = a1 + 9;
  const a3 = a2 + 9;

  const periodCycles: PeriodCycle[] = [
    { index: 1, value: mRed.value, display: String(mRed.value), ageRange: `0 – ${a1} tuổi` },
    { index: 2, value: dRed.value, display: String(dRed.value), ageRange: `${a1 + 1} – ${a1 + 27} tuổi` },
    { index: 3, value: yRed.value, display: String(yRed.value), ageRange: `Từ ${a1 + 28} tuổi trở đi` },
  ];

  const p1 = reduceMaster(mRed.value + dRed.value, false).value;
  const p2 = reduceMaster(dRed.value + yRed.value, false).value;
  const p3 = reduceMaster(p1 + p2, false).value;
  const p4 = reduceMaster(mRed.value + yRed.value, false).value;

  const pinnacles: PeakCycle[] = [
    {
      index: 1,
      value: p1,
      display: String(p1),
      startAge: 0,
      endAge: a1,
      peakAge: a1,
      peakYear: b.year + a1,
      trace: `M(${mRed.value}) + D(${dRed.value}) → ${p1} (0 – ${a1} tuổi)`,
    },
    {
      index: 2,
      value: p2,
      display: String(p2),
      startAge: a1 + 1,
      endAge: a2,
      peakAge: a2,
      peakYear: b.year + a2,
      trace: `D(${dRed.value}) + Y(${yRed.value}) → ${p2} (${a1 + 1} – ${a2} tuổi)`,
    },
    {
      index: 3,
      value: p3,
      display: String(p3),
      startAge: a2 + 1,
      endAge: a3,
      peakAge: a3,
      peakYear: b.year + a3,
      trace: `P1(${p1}) + P2(${p2}) → ${p3} (${a2 + 1} – ${a3} tuổi)`,
    },
    {
      index: 4,
      value: p4,
      display: String(p4),
      startAge: a3 + 1,
      endAge: null,
      peakAge: a3 + 9,
      peakYear: b.year + a3 + 9,
      trace: `M(${mRed.value}) + Y(${yRed.value}) → ${p4} (từ ${a3 + 1} tuổi trở đi)`,
    },
  ];

  const m1 = reduceSingle(b.month);
  const d1 = reduceSingle(b.day);
  const y1 = reduceSingle(b.year);
  const c1 = Math.abs(m1 - d1);
  const c2 = Math.abs(d1 - y1);
  const c3 = Math.abs(c1 - c2);
  const c4 = Math.abs(m1 - y1);

  const challenges: ChallengeCycle[] = [
    { index: 1, value: c1, label: 'Thử thách 1 (Đầu đời)', trace: `|${m1} - ${d1}| = ${c1}` },
    { index: 2, value: c2, label: 'Thử thách 2 (Trung niên)', trace: `|${d1} - ${y1}| = ${c2}` },
    { index: 3, value: c3, label: 'Thử thách 3 (Chính — Xuyên suốt)', trace: `|${c1} - ${c2}| = ${c3}` },
    { index: 4, value: c4, label: 'Thử thách 4 (Hậu vận)', trace: `|${m1} - ${y1}| = ${c4}` },
  ];

  return {
    system: 'modern',
    yRule,
    lifePath,
    expression,
    soulUrge,
    personality,
    birthday,
    maturity,
    balance,
    rationalThought,
    hiddenPassion: { digits: hiddenDigits, maxCount, counts },
    karmicLessons,
    subconsciousSelf,
    bridges,
    karmicDebts,
    periodCycles,
    pinnacles,
    challenges,
    cycles: computePersonalCycles(input.birthDate, refIso),
  };
}
