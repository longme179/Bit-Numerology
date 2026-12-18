import { CHALDEAN_PLANET_RELATIONS, getLoveProfile, PERSONAL_YEAR_LOVE } from '../content/love-content';
import { reduceSingle } from './normalizer';
import type {
  CompatibilityDynamics,
  CoupleAxisComparison,
  CoupleCompatibilityResult,
  FullReading,
  SoloLoveProfile,
} from './types';

function labelDynamics(d: CompatibilityDynamics): string {
  if (d === 'harmony') return '✦ Cộng hưởng tự nhiên';
  if (d === 'complement') return '◈ Bổ trợ cân bằng';
  return '▲ Thử thách cần đối thoại';
}

/**
 * Evaluate Pythagorean core-number pairing dynamics (1..9) without superstitious % judgments.
 */
function evaluatePythagoreanPair(aRaw: number, bRaw: number): { dynamics: CompatibilityDynamics; noteVi: string } {
  const a = reduceSingle(aRaw);
  const b = reduceSingle(bRaw);
  const pair = a <= b ? `${a}-${b}` : `${b}-${a}`;

  const naturalHarmony = new Set([
    '1-1', '1-3', '1-5', '1-9',
    '2-2', '2-4', '2-6', '2-8',
    '3-3', '3-5', '3-6', '3-9',
    '4-4', '4-6', '4-8',
    '5-5', '5-7', '5-9',
    '6-6', '6-9',
    '7-7',
    '8-8',
    '9-9',
  ]);
  const highFriction = new Set(['1-4', '1-8', '2-5', '3-4', '4-5', '5-8', '7-8', '4-9']);

  if (naturalHarmony.has(pair)) {
    return {
      dynamics: 'harmony',
      noteVi:
        a === b
          ? `Cùng tần số gốc ${a}: rất dễ thấu hiểu phản xạ tự nhiên của nhau, nhưng cần chú ý tránh cùng lúc khuếch đại chung một điểm mù.`
          : `Nhóm số ${a} và ${b} có nhịp điệu bổ trợ êm ái, dễ tìm thấy tiếng nói chung trong mục tiêu và cảm xúc.`,
    };
  }
  if (highFriction.has(pair)) {
    return {
      dynamics: 'challenge',
      noteVi:
        `Nhóm số ${a} và ${b} thường khác nhau về tốc độ hoặc cách ưu tiên (ví dụ tự do vs. nguyên tắc, hoặc cảm xúc vs. lý trí). Rất giàu tiềm năng trưởng thành nếu cả hai thống nhất ranh giới và trao đổi thẳng thắn.`,
    };
  }
  return {
    dynamics: 'complement',
    noteVi:
      `Nhóm số ${a} và ${b} mang hai sắc thái khác nhau nhưng không đối đầu — một người bù đắp góc nhìn mà người kia ít chú ý, tạo nên sự cân bằng thú vị.`,
  };
}

/**
 * Evaluate Chaldean planetary compatibility symmetrically between two single-digit numbers (1..9).
 */
export function evaluateChaldeanPlanetPair(
  aSingle: number,
  bSingle: number
): { dynamics: CompatibilityDynamics; labelVi: string; detailVi: string } {
  const relA = CHALDEAN_PLANET_RELATIONS[aSingle];
  const relB = CHALDEAN_PLANET_RELATIONS[bSingle];

  const aLikesB = relA?.friendly.includes(bSingle) ?? false;
  const bLikesA = relB?.friendly.includes(aSingle) ?? false;
  const aClashesB = relA?.challenging.includes(bSingle) ?? false;
  const bClashesA = relB?.challenging.includes(aSingle) ?? false;

  if (aClashesB || bClashesA) {
    return {
      dynamics: 'challenge',
      labelVi: labelDynamics('challenge'),
      detailVi: `Theo bảng hành tinh Cheiro, cặp số ${aSingle} – ${bSingle} có lực ma sát tự nhiên; cần tôn trọng cái tôi và trao đổi dịu dàng khi bất đồng.`,
    };
  }
  if (aLikesB && bLikesA) {
    return {
      dynamics: 'harmony',
      labelVi: labelDynamics('harmony'),
      detailVi: `Theo bảng hành tinh Cheiro, cặp số ${aSingle} – ${bSingle} là cặp hành tinh hữu hảo hai chiều, dễ nâng đỡ và tạo cảm giác thoải mái khi ở cạnh nhau.`,
    };
  }
  if (aLikesB || bLikesA) {
    return {
      dynamics: 'complement',
      labelVi: labelDynamics('complement'),
      detailVi: `Một chiều hữu hảo – một chiều trung tính giữa số ${aSingle} và ${bSingle}: dễ xây dựng sự gắn kết khi có sự chủ động sẻ chia từ cả hai phía.`,
    };
  }
  return {
    dynamics: 'complement',
    labelVi: labelDynamics('complement'),
    detailVi: `Cặp hành tinh trung tính (${aSingle} – ${bSingle}): không bị kéo lệch bởi xung khắc, độ bền hoàn toàn do trải nghiệm chung và cách đối xử hằng ngày quyết định.`,
  };
}

export function buildSoloLoveProfile(reading: FullReading, system: 'phillips' | 'modern' | 'chaldean'): SoloLoveProfile {
  const coreMetric =
    system === 'phillips'
      ? reading.phillips.rulingNumber
      : system === 'modern'
        ? reading.modern.lifePath
        : reading.chaldean.destinyNumber;

  const coreProfile = getLoveProfile(coreMetric.value);
  const soulProfile = reading.modern.soulUrge.value > 0 ? getLoveProfile(reading.modern.soulUrge.value) : null;
  const persProfile = reading.modern.personality.value > 0 ? getLoveProfile(reading.modern.personality.value) : null;
  const pyVal = reading.modern.cycles.personalYear.value;

  return {
    coreDisplay: coreMetric.display,
    coreProfile,
    soulDisplay: reading.modern.soulUrge.display,
    soulNeedVi: soulProfile
      ? soulProfile.emotionalNeedVi
      : 'Họ tên hiện tại chưa có nguyên âm để đọc chỉ số Linh Hồn.',
    personalityDisplay: reading.modern.personality.display,
    firstImpressionVi: persProfile
      ? `${persProfile.styleTitleVi} — ${persProfile.strengthsVi}`
      : 'Họ tên hiện tại chưa có phụ âm để đọc chỉ số Nhân Cách.',
    chaldeanPlanetVi: `${reading.chaldean.destinyPlanet.western} / ${reading.chaldean.destinyPlanet.vedic} (${reading.chaldean.destinyPlanet.element})`,
    personalYearNum: pyVal,
    personalYearLoveVi: PERSONAL_YEAR_LOVE[pyVal] ?? PERSONAL_YEAR_LOVE[1],
  };
}

export function computeCoupleCompatibility(
  readingA: FullReading,
  readingB: FullReading
): CoupleCompatibilityResult {
  const nameA = readingA.input.nickname || readingA.input.givenName;
  const nameB = readingB.input.nickname || readingB.input.givenName;

  // 1. David A. Phillips: Ruling Number + 3x3 Birth Chart Complementarity
  const phCore = evaluatePythagoreanPair(readingA.phillips.rulingNumber.value, readingB.phillips.rulingNumber.value);
  const countsA = readingA.phillips.birthChart.counts;
  const countsB = readingB.phillips.birthChart.counts;

  const aFillsForB: number[] = [];
  const bFillsForA: number[] = [];
  const sharedDigits: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (countsA[d] > 0 && countsB[d] > 0) sharedDigits.push(d);
    else if (countsA[d] > 0 && countsB[d] === 0) aFillsForB.push(d);
    else if (countsB[d] > 0 && countsA[d] === 0) bFillsForA.push(d);
  }

  const arrowsBFilledByA = readingB.phillips.birthChart.weaknessArrows
    .filter((a) => a.digits.some((d) => countsA[d] > 0))
    .map((a) => `${a.id} (${a.nameVi})`);
  const arrowsAFilledByB = readingA.phillips.birthChart.weaknessArrows
    .filter((a) => a.digits.some((d) => countsB[d] > 0))
    .map((a) => `${a.id} (${a.nameVi})`);

  // 2. Modern Pythagorean: Life Path, Soul Urge, Expression + Couple Bridge
  const lpEval = evaluatePythagoreanPair(readingA.modern.lifePath.value, readingB.modern.lifePath.value);
  const soulEval =
    readingA.modern.soulUrge.value > 0 && readingB.modern.soulUrge.value > 0
      ? evaluatePythagoreanPair(readingA.modern.soulUrge.value, readingB.modern.soulUrge.value)
      : { dynamics: 'complement' as CompatibilityDynamics, noteVi: 'Một trong hai hồ sơ thiếu nguyên âm nên chỉ đối chiếu mang tính tham khảo.' };
  const expEval = evaluatePythagoreanPair(readingA.modern.expression.value, readingB.modern.expression.value);
  const coupleBridge = Math.abs(readingA.modern.lifePath.base - readingB.modern.lifePath.base);

  const modernAxes: CoupleAxisComparison[] = [
    {
      axisVi: 'Đường Đời ↔ Đường Đời (Hướng đi dài hạn)',
      valueA: readingA.modern.lifePath.display,
      valueB: readingB.modern.lifePath.display,
      dynamics: lpEval.dynamics,
      dynamicsLabelVi: labelDynamics(lpEval.dynamics),
      explanationVi: lpEval.noteVi,
    },
    {
      axisVi: 'Linh Hồn ↔ Linh Hồn (Nhu cầu cảm xúc sâu)',
      valueA: readingA.modern.soulUrge.display,
      valueB: readingB.modern.soulUrge.display,
      dynamics: soulEval.dynamics,
      dynamicsLabelVi: labelDynamics(soulEval.dynamics),
      explanationVi: soulEval.noteVi,
    },
    {
      axisVi: 'Sứ Mệnh ↔ Sứ Mệnh (Nhịp sống & hợp tác)',
      valueA: readingA.modern.expression.display,
      valueB: readingB.modern.expression.display,
      dynamics: expEval.dynamics,
      dynamicsLabelVi: labelDynamics(expEval.dynamics),
      explanationVi: expEval.noteVi,
    },
  ];

  // 3. Chaldean Planetary Harmony (Psychic + Destiny)
  const chDestiny = evaluateChaldeanPlanetPair(
    readingA.chaldean.destinyNumber.value,
    readingB.chaldean.destinyNumber.value
  );
  const chPsychic = evaluateChaldeanPlanetPair(
    readingA.chaldean.psychicNumber.value,
    readingB.chaldean.psychicNumber.value
  );

  // 4. Science Lens for Couples (Age gap / developmental stage + Chronotype alignment)
  const ageGap = Math.abs(readingA.science.lifeStage.age - readingB.science.lifeStage.age);
  const sameStage = readingA.science.lifeStage.stageTitleVi === readingB.science.lifeStage.stageTitleVi;
  const ageStageNoteVi = sameStage
    ? `Cả hai đang ở cùng giai đoạn phát triển (${readingA.science.lifeStage.stageTitleVi}, chênh ${ageGap} tuổi) — thuận lợi vì thường có mối quan tâm và cột mốc đời sống tương đồng.`
    : `${nameA} (${readingA.science.lifeStage.age}t) và ${nameB} (${readingB.science.lifeStage.age}t) đang ở hai giai đoạn phát triển khác nhau (chênh ${ageGap} tuổi) — cần thường xuyên trao đổi kỳ vọng về nhịp sống và kế hoạch dài hạn.`;

  const chronoA = readingA.science.chronotype.chronotypeLeanVi;
  const chronoB = readingB.science.chronotype.chronotypeLeanVi;
  const bothNight = chronoA.includes('Cú đêm') && chronoB.includes('Cú đêm');
  const bothMorning = chronoA.includes('Chim sớm') && chronoB.includes('Chim sớm');
  const chronotypeNoteVi =
    bothNight || bothMorning
      ? `Xu hướng mùa sinh của hai người cùng nghiêng về một nhịp (${bothNight ? 'buổi tối' : 'buổi sáng'}) — hiệu ứng sinh học chỉ ở mức rất nhẹ, vẫn phụ thuộc chủ yếu vào giờ sinh hoạt thực tế.`
      : `Mùa sinh của hai người khác hướng nhịp sinh học nhẹ (một bên nghiêng sáng, một bên nghiêng tối) — nếu giờ ngủ thực tế khác nhau, hãy thống nhất khung giờ chất lượng chung thay vì ép nhau thức/ngủ giống hệt.`;

  return {
    personALabel: nameA,
    personBLabel: nameB,
    phillips: {
      rulingA: readingA.phillips.rulingNumber.display,
      rulingB: readingB.phillips.rulingNumber.display,
      dynamics: phCore.dynamics,
      dynamicsLabelVi: labelDynamics(phCore.dynamics),
      summaryVi: phCore.noteVi,
      sharedDigits,
      aFillsForB,
      bFillsForA,
      arrowsAFilledByB,
      arrowsBFilledByA,
    },
    modern: {
      axes: modernAxes,
      coupleBridge,
      bridgeNoteVi:
        coupleBridge === 0
          ? 'Cầu Nối Cặp Đôi = 0: Hai người có chung trục gốc Đường Đời — dễ đồng cảm tức thì, nhưng nhớ tạo không gian riêng để giữ sự mới mẻ.'
          : `Cầu Nối Cặp Đôi = ${coupleBridge}: Con số ${coupleBridge} gợi ý chiếc cầu trung gian giúp hai người điều tiết khoảng cách giữa hai lối tiếp cận cuộc sống.`,
    },
    chaldean: {
      destinyA: `${readingA.chaldean.destinyNumber.display} (${readingA.chaldean.destinyPlanet.western.split('(')[0].trim()})`,
      destinyB: `${readingB.chaldean.destinyNumber.display} (${readingB.chaldean.destinyPlanet.western.split('(')[0].trim()})`,
      destinyEval: chDestiny,
      psychicA: `${readingA.chaldean.psychicNumber.display} (${readingA.chaldean.psychicPlanet.western.split('(')[0].trim()})`,
      psychicB: `${readingB.chaldean.psychicNumber.display} (${readingB.chaldean.psychicPlanet.western.split('(')[0].trim()})`,
      psychicEval: chPsychic,
    },
    science: {
      ageStageNoteVi,
      chronotypeNoteVi,
      groundingNoteVi:
        'Khoa học tâm lý khẳng định không có cặp ngày sinh nào "khắc tuyệt đối": sự bền vững được quyết định bởi mức độ an toàn cảm xúc (Hazan & Shaver, 1987) và cách xử lý xung đột tôn trọng nhau (Gottman).',
    },
  };
}
