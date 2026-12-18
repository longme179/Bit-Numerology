import { calculateChaldean } from './chaldean';
import { compareSystems } from './compare';
import { calculateModern } from './modern';
import { normalizeVietnamese, todayIsoDate } from './normalizer';
import { calculatePhillips } from './phillips';
import { calculateScienceLens } from './science-lens';
import type { BirthInput, FullReading } from './types';

export * from './types';
export * from './normalizer';
export * from './phillips';
export * from './modern';
export * from './chaldean';
export * from './compare';
export * from './science-lens';
export * from './love';

export function computeFullReading(raw: BirthInput): FullReading {
  const familyMiddleName = raw.familyMiddleName.trim();
  const givenName = raw.givenName.trim();
  const nickname = (raw.nickname ?? '').trim();
  const yRule = raw.yRule ?? 'decoz';
  const referenceDate = raw.referenceDate ?? todayIsoDate();

  if (!familyMiddleName || !givenName) {
    throw new Error('Vui lòng nhập đầy đủ cả [Họ & Tên đệm] và [Tên chính].');
  }
  if (!normalizeVietnamese(familyMiddleName) || !normalizeVietnamese(givenName)) {
    throw new Error('[Họ & Tên đệm] và [Tên chính] phải chứa chữ cái Tiếng Việt / Latinh hợp lệ.');
  }

  const normalizedInput: BirthInput = {
    familyMiddleName,
    givenName,
    nickname,
    birthDate: raw.birthDate.trim(),
    yRule,
    referenceDate,
  };

  const phillips = calculatePhillips(normalizedInput, referenceDate);
  const modern = calculateModern(normalizedInput, referenceDate);
  const chaldean = calculateChaldean(normalizedInput);
  const comparison = compareSystems(phillips, modern, chaldean);
  const science = calculateScienceLens(normalizedInput.birthDate, referenceDate, chaldean.activeNameUsed);

  return {
    input: {
      familyMiddleName,
      givenName,
      nickname,
      fullBirthName: `${familyMiddleName} ${givenName}`.trim(),
      birthDate: normalizedInput.birthDate,
      yRule,
      referenceDate,
    },
    phillips,
    modern,
    chaldean,
    comparison,
    science,
  };
}
