import { normalizeVietnamese, parseIsoDate } from './normalizer';
import type {
  DevelopmentalStageInfo,
  NamePhoneticsInfo,
  RelativeAgeInfo,
  ScienceLensResult,
  SeasonChronotypeInfo,
  TipiBigFiveResult,
  TipiTraitScore,
} from './types';

/**
 * 1. Relative Age Effect (Bedard & Dhuey, 2006 — QJE)
 * Vietnam school-entry cutoff is Jan 1 (same calendar year enters Grade 1 together).
 */
export function computeRelativeAgeEffect(birthIso: string): RelativeAgeInfo {
  const { month } = parseIsoDate(birthIso);
  if (month <= 3) {
    return {
      quarter: 1,
      quarterLabelVi: `Quý 1 (Tháng ${month}) — Nhóm lớn tuổi đầu lớp`,
      effectStrength: 'Trung bình ở tuổi học đường, giảm dần khi trưởng thành',
      summaryVi:
        'Theo mốc nhập học 01/01 tại Việt Nam, bạn thường lớn hơn bạn cùng lớp sinh cuối năm từ 7–11 tháng. Các nghiên cứu RAE ghi nhận nhóm Quý 1 có lợi thế trưởng thành sớm hơn ở giai đoạn tiểu học–THCS, dễ sớm đảm nhận vai trò nhóm trưởng hoặc nổi bật về thể chất/tự tin ban đầu.',
      adviceVi:
        'Tận dụng sự chủ động sẵn có, đồng thời tránh tâm lý chủ quan khi bước vào môi trường đại học/công sở — nơi khoảng cách vài tháng tuổi không còn tạo lợi thế.',
      citation: 'Bedard & Dhuey (2006), Quarterly Journal of Economics',
    };
  }
  if (month <= 6) {
    return {
      quarter: 2,
      quarterLabelVi: `Quý 2 (Tháng ${month}) — Nhóm trên trung bình độ tuổi lớp`,
      effectStrength: 'Nhẹ',
      summaryVi:
        'Bạn nằm ở nửa lớn hơn của lứa tuổi đi học theo mốc 01/01, có nhịp phát triển cân bằng — đủ độ chín sớm mà không chịu quá nhiều áp lực kỳ vọng dẫn đầu như nhóm đầu năm.',
      adviceVi:
        'Phát huy sự cân bằng giữa hợp tác ngang hàng và khả năng tự học bền bỉ.',
      citation: 'Bedard & Dhuey (2006), Quarterly Journal of Economics',
    };
  }
  if (month <= 9) {
    return {
      quarter: 3,
      quarterLabelVi: `Quý 3 (Tháng ${month}) — Nhóm nửa sau độ tuổi lớp`,
      effectStrength: 'Nhẹ',
      summaryVi:
        'Bạn trẻ hơn một phần bạn cùng khóa vài tháng trong giai đoạn đi học. Nhiều nghiên cứu giáo dục ghi nhận nhóm nửa sau thường rèn được khả năng thích nghi và tự điều chỉnh tốt khi trưởng thành.',
      adviceVi:
        'Không cần so sánh tốc độ xuất phát sớm; lợi thế dài hạn nằm ở thói quen tích lũy đều đặn.',
      citation: 'Bedard & Dhuey (2006), Quarterly Journal of Economics',
    };
  }
  return {
    quarter: 4,
    quarterLabelVi: `Quý 4 (Tháng ${month}) — Nhóm nhỏ tuổi nhất lớp`,
    effectStrength: 'Trung bình ở tuổi học đường, đảo chiều tích cực khi trưởng thành',
    summaryVi:
      'Theo mốc nhập học 01/01 tại Việt Nam, bạn thường nhỏ hơn bạn sinh đầu năm tới 9–11 tháng. Ở tuổi nhỏ điều này đôi khi tạo cảm giác "chạy theo", nhưng các nghiên cứu sau này còn ghi nhận "hiệu ứng underdog": nhóm vượt qua chênh lệch tuổi sớm thường rèn được sức bền tâm lý và năng lực tự xoay xở rất tốt.',
    adviceVi:
      'Nếu từng cảm thấy mình chín chậm hơn bạn đồng trang lứa thời đi học, hãy nhớ đó là chênh lệch tháng sinh tự nhiên — hoàn toàn không phải giới hạn năng lực.',
    citation: 'Bedard & Dhuey (2006), Quarterly Journal of Economics',
  };
}

/**
 * 2. Season of Birth & Chronotype (Natale, Adan & Fabbri, 2009 + Boland et al., 2015)
 */
export function computeSeasonChronotype(birthIso: string): SeasonChronotypeInfo {
  const { month } = parseIsoDate(birthIso);
  const tropicalCaveat =
    'Lưu ý khoa học quan trọng: Tương quan mùa sinh chủ yếu đo ở vùng ôn đới (chênh lệch giờ nắng lớn); tại khí hậu nhiệt đới Việt Nam hiệu ứng này nhỏ hơn nhiều và lối sống hiện tại vẫn là yếu tố quyết định chính.';

  if (month >= 3 && month <= 5) {
    return {
      seasonVi: `Mùa Xuân (Tháng ${month}) — Quang chu kỳ tăng dần`,
      chronotypeLeanVi: 'Nghiêng rất nhẹ về "Cú đêm" (Eveningness)',
      summaryVi:
        'Nghiên cứu đồng hồ sinh học (Natale et al., 2009) ghi nhận nhóm sinh vào giai đoạn ngày dài dần (Xuân–Hè) có xu hướng nhẹ nghiêng về nhịp hoạt động muộn hơn về chiều tối.',
      caveatVi: tropicalCaveat,
      citation: 'Natale, Adan & Fabbri (2009), Chronobiology International; Boland et al. (2015), JAMIA',
    };
  }
  if (month >= 6 && month <= 8) {
    return {
      seasonVi: `Mùa Hè (Tháng ${month}) — Quang chu kỳ dài nhất`,
      chronotypeLeanVi: 'Nghiêng nhẹ về "Cú đêm" (Eveningness)',
      summaryVi:
        'Trong các khảo sát lớn trên thang đo MEQ, nhóm sinh mùa Hè có tỷ lệ nghiêng nhẹ về nhịp sinh học buổi tối cao hơn một chút so với nhóm sinh mùa Đông.',
      caveatVi: tropicalCaveat,
      citation: 'Natale, Adan & Fabbri (2009), Chronobiology International; Boland et al. (2015), JAMIA',
    };
  }
  if (month >= 9 && month <= 11) {
    return {
      seasonVi: `Mùa Thu (Tháng ${month}) — Quang chu kỳ ngắn dần`,
      chronotypeLeanVi: 'Nghiêng rất nhẹ về "Chim sớm" (Morningness)',
      summaryVi:
        'Nghiên cứu quang chu kỳ ghi nhận nhóm sinh vào giai đoạn ngày ngắn dần (Thu–Đông) có xu hướng nhẹ thức dậy và tỉnh táo sớm hơn vào buổi sáng.',
      caveatVi: tropicalCaveat,
      citation: 'Natale, Adan & Fabbri (2009), Chronobiology International; Boland et al. (2015), JAMIA',
    };
  }
  return {
    seasonVi: `Mùa Đông (Tháng ${month}) — Quang chu kỳ ngắn nhất`,
    chronotypeLeanVi: 'Nghiêng nhẹ về "Chim sớm" (Morningness)',
    summaryVi:
      'Khảo sát liên bán cầu của Natale et al. cho thấy nhóm sinh mùa Đông có điểm trung bình nghiêng nhẹ về nhịp buổi sáng ("early bird").',
    caveatVi: tropicalCaveat,
    citation: 'Natale, Adan & Fabbri (2009), Chronobiology International; Boland et al. (2015), JAMIA',
  };
}

/**
 * 3. Sound Symbolism / Bouba-Kiki Phonetics in Real Names (Sidhu & Pexman, 2015 — PLOS ONE)
 * Tokenizes Vietnamese digraphs first (NG, NH, CH, TR, KH, PH, TH, GH, GI, QU) then single letters.
 */
const SOFT_DIGRAPHS = new Set(['NG', 'NH', 'PH', 'TH', 'GH', 'GI']);
const SHARP_DIGRAPHS = new Set(['CH', 'TR', 'KH', 'QU']);
const SOFT_SINGLES = new Set(['M', 'N', 'L', 'R', 'V', 'W', 'Y', 'O', 'U', 'A', 'H', 'F']);
const SHARP_SINGLES = new Set(['K', 'C', 'Q', 'T', 'P', 'B', 'D', 'G', 'X', 'S', 'Z', 'J', 'I', 'E']);

export function analyzeNameSoundSymbolism(rawName: string): NamePhoneticsInfo {
  const clean = normalizeVietnamese(rawName);
  const words = clean ? clean.split(' ') : [];
  let softCount = 0;
  let sharpCount = 0;

  for (const word of words) {
    let i = 0;
    while (i < word.length) {
      const pair = word.slice(i, i + 2);
      if (pair.length === 2 && (SOFT_DIGRAPHS.has(pair) || SHARP_DIGRAPHS.has(pair))) {
        if (SOFT_DIGRAPHS.has(pair)) softCount++;
        else sharpCount++;
        i += 2;
        continue;
      }
      const ch = word[i];
      if (SOFT_SINGLES.has(ch)) softCount++;
      else if (SHARP_SINGLES.has(ch)) sharpCount++;
      i += 1;
    }
  }

  const total = Math.max(1, softCount + sharpCount);
  // -100 = 100% sharp/angular, 0 = balanced, +100 = 100% soft/round
  const softnessIndex = Math.round(((softCount - sharpCount) / total) * 100);
  const softPct = Math.round((softCount / total) * 100);

  let profileLabelVi: string;
  let impressionVi: string;
  if (softnessIndex >= 22) {
    profileLabelVi = 'Âm sắc Tròn & Ấm (Bouba-leaning)';
    impressionVi =
      `Tên "${rawName.trim()}" giàu âm vang mềm (${softPct}% âm tròn/mềm như m, n, l, ng, nh, o, u). Theo nghiên cứu Sound Symbolism (Sidhu & Pexman, 2015), nhóm âm này thường tạo ấn tượng giao tiếp đầu tiên gần gũi, ấm áp và dễ tiếp cận.`;
  } else if (softnessIndex <= -22) {
    profileLabelVi = 'Âm sắc Sắc & Năng Động (Kiki-leaning)';
    impressionVi =
      `Tên "${rawName.trim()}" nổi bật với các âm tắc bật/sắc nét (${100 - softPct}% âm sắc như k, t, c, tr, ch, i, e). Theo Sidhu & Pexman (2015), nhóm âm này thường gợi ấn tượng đầu tiên gọn gàng, quyết đoán và nhanh nhạy.`;
  } else {
    profileLabelVi = 'Âm sắc Hài Hòa (Cân bằng Bouba–Kiki)';
    impressionVi =
      `Tên "${rawName.trim()}" pha trộn cân đối giữa âm vang mềm (${softPct}%) và âm tắc sắc nét (${100 - softPct}%), tạo cảm giác vừa thân thiện vừa rõ ràng khi phát âm.`;
  }

  return {
    nameAnalyzed: rawName.trim(),
    softCount,
    sharpCount,
    softnessIndex,
    softPct,
    profileLabelVi,
    impressionVi,
    caveatVi:
      'Góc nhìn phản biện: Hiệu ứng Chữ cái Tên (Nuttin, 1985) là có thật, nhưng Simonsohn (2011, JPSP) chứng minh tên gọi KHÔNG quyết định nghề nghiệp hay định mệnh — âm thanh tên chỉ tác động nhẹ tới ấn tượng ban đầu trong giao tiếp.',
    citation: 'Sidhu & Pexman (2015), PLOS ONE; Nuttin (1985); Simonsohn (2011), JPSP',
  };
}

/**
 * 4. Exact Age & Developmental Psychology Stage (Arnett, 2000; Erikson; McAdams, 2001)
 */
export function computeExactAge(birthIso: string, refIso: string): number {
  const b = parseIsoDate(birthIso);
  const r = parseIsoDate(refIso);
  let age = r.year - b.year;
  if (r.month < b.month || (r.month === b.month && r.day < b.day)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function computeDevelopmentalStage(birthIso: string, refIso: string): DevelopmentalStageInfo {
  const b = parseIsoDate(birthIso);
  const r = parseIsoDate(refIso);
  const isFuture =
    b.year > r.year ||
    (b.year === r.year && b.month > r.month) ||
    (b.year === r.year && b.month === r.month && b.day > r.day);
  const age = computeExactAge(birthIso, refIso);

  if (isFuture) {
    return {
      age: 0,
      stageTitleVi: 'Ngày sinh trong tương lai (dự sinh — chưa sinh)',
      frameworkVi: 'Cảnh báo mốc thời gian thực tế',
      focusVi:
        'Ngày sinh được nhập lớn hơn ngày mốc hiện tại (thường dùng khi tra cứu ngày dự sinh cho em bé). Khung tâm lý học phát triển theo độ tuổi thực chỉ áp dụng sau khi chào đời.',
      narrativePromptsVi: [
        'Môi trường gia đình ấm áp và nhịp sinh hoạt nào bạn mong muốn chuẩn bị cho bé trong những năm đầu đời?',
        'Những giá trị sống cốt lõi nào gia đình muốn làm gương cho con?',
      ],
      citation: 'Mốc ngày thực tế; Erikson (1968)',
    };
  }

  if (age < 18) {
    return {
      age,
      stageTitleVi: 'Hình thành Bản sắc & Khám phá Năng lực (< 18 tuổi)',
      frameworkVi: 'Erikson (Identity vs. Role Confusion)',
      focusVi:
        'Giai đoạn xây dựng nền tảng học tập, thử nghiệm sở thích đa dạng và định hình hệ giá trị cá nhân độc lập.',
      narrativePromptsVi: [
        'Hoạt động nào khiến bạn quên mất thời gian khi tự tay thực hiện?',
        'Một kỹ năng nhỏ nào bạn muốn tự tin làm giỏi hơn trong 6 tháng tới?',
      ],
      citation: 'Erikson (1968); McAdams (2001), Review of General Psychology',
    };
  }
  if (age <= 29) {
    return {
      age,
      stageTitleVi: 'Tuổi Trưởng Thành Mới Nổi — Emerging Adulthood (18–29 tuổi)',
      frameworkVi: 'Jeffrey Arnett (2000) & Narrative Identity (McAdams, 2001)',
      focusVi:
        'Theo Arnett (2000), đây là giai đoạn giàu thử nghiệm nhất về bản sắc nghề nghiệp, quan hệ và thế giới quan — cảm giác "chưa ổn định" là hoàn toàn bình thường về mặt phát triển tâm lý, không phải do "số xấu".',
      narrativePromptsVi: [
        'Trải nghiệm thử sai nào gần đây giúp bạn hiểu rõ hơn điều mình KHÔNG muốn?',
        'Nếu viết chương tiếp theo của tuổi 20s thành một tựa đề sách, bạn sẽ đặt tên gì?',
      ],
      citation: 'Arnett (2000), American Psychologist; McAdams (2001)',
    };
  }
  if (age <= 39) {
    return {
      age,
      stageTitleVi: 'Thiết Lập Nền Tảng & Cam Kết Sâu (30–39 tuổi)',
      frameworkVi: 'Tâm lý học Phát triển Trưởng thành & Bản sắc Tự sự',
      focusVi:
        'Trọng tâm dịch chuyển từ "thử nhiều hướng" sang "chọn lọc và đào sâu": củng cố chuyên môn lõi, xây dựng mối quan hệ tin cậy và cân bằng năng lượng dài hạn.',
      narrativePromptsVi: [
        'Đâu là 2 trụ cột quan trọng nhất bạn muốn đầu tư sâu trong 3 năm tới?',
        'Thói quen cũ nào từ tuổi 20s nay đã không còn phục vụ mục tiêu hiện tại?',
      ],
      citation: 'Erikson (1968); McAdams (2001), Review of General Psychology',
    };
  }
  if (age <= 59) {
    return {
      age,
      stageTitleVi: 'Chín Muồi, Dẫn Dắt & Kiến Tạo Giá Trị (40–59 tuổi)',
      frameworkVi: 'Erikson (Generativity) & McAdams (Redemptive Self)',
      focusVi:
        'Giai đoạn chín muồi về kinh nghiệm thực tiễn: nhu cầu lớn nhất chuyển sang tạo ảnh hưởng bền vững, dìu dắt thế hệ sau và bảo toàn sức khỏe thể chất–tinh thần.',
      narrativePromptsVi: [
        'Bài học thực tế nào bạn rút ra mà người đi sau có thể hưởng lợi ngay?',
        'Bạn đang tái tạo năng lượng cá nhân bằng cách nào giữa lịch trình bận rộn?',
      ],
      citation: 'Erikson (1968); McAdams (2001), Review of General Psychology',
    };
  }
  return {
    age,
    stageTitleVi: 'Tích Hợp Trí Tuệ & Di Sản Tinh Thần (60+ tuổi)',
    frameworkVi: 'Erikson (Ego Integrity) & Narrative Identity',
    focusVi:
      'Giai đoạn chiêm nghiệm sâu sắc, trân trọng hành trình đã qua, giữ kết nối cộng đồng ấm áp và truyền trao trí tuệ sống.',
    narrativePromptsVi: [
      'Khoảnh khắc tự hào nhất trong câu chuyện cuộc đời bạn là gì?',
      'Điều giản dị nào mỗi ngày mang lại cho bạn cảm giác bình yên nhất?',
    ],
    citation: 'Erikson (1968); McAdams (2001), Review of General Psychology',
  };
}

/**
 * 5. Official TIPI Big Five Scoring (Gosling, Rentfrow & Swann, 2003)
 * Input: 10 integers in 1..7 (index 0 = Item 1 ... index 9 = Item 10).
 * Reverse-scored items: 2, 4, 6, 8, 10 -> (8 - raw).
 */
export function scoreTipiBigFive(answers: number[]): TipiBigFiveResult {
  if (answers.length !== 10 || answers.some((v) => !Number.isFinite(v) || v < 1 || v > 7)) {
    throw new Error('Cần chấm đủ 10 mục TIPI theo thang điểm 1–7.');
  }
  const rev = (v: number) => 8 - v;
  const round1 = (n: number) => Math.round(n * 10) / 10;
  const toPct = (score: number) => Math.round(((score - 1) / 6) * 100);
  const toLevel = (score: number): 'Thấp' | 'Trung bình' | 'Cao' =>
    score >= 5 ? 'Cao' : score <= 3 ? 'Thấp' : 'Trung bình';

  const makeTrait = (
    key: TipiTraitScore['key'],
    code: TipiTraitScore['code'],
    labelVi: string,
    score: number,
    highVi: string,
    midVi: string,
    lowVi: string
  ): TipiTraitScore => {
    const s = round1(score);
    const level = toLevel(s);
    return {
      key,
      code,
      labelVi,
      score: s,
      pct: toPct(s),
      levelVi: level,
      summaryVi: level === 'Cao' ? highVi : level === 'Thấp' ? lowVi : midVi,
    };
  };

  const o = (answers[4] + rev(answers[9])) / 2; // Items 5 & 10R
  const c = (answers[2] + rev(answers[7])) / 2; // Items 3 & 8R
  const e = (answers[0] + rev(answers[5])) / 2; // Items 1 & 6R
  const a = (rev(answers[1]) + answers[6]) / 2; // Items 2R & 7
  const es = (rev(answers[3]) + answers[8]) / 2; // Items 4R & 9

  return {
    traits: [
      makeTrait(
        'openness',
        'O',
        'Cởi Mở Trải Nghiệm (Openness)',
        o,
        'Giàu tò mò trí tuệ, thích ý tưởng mới và sáng tạo đa chiều.',
        'Cân bằng giữa tính thực tế quen thuộc và sự sẵn sàng thử điều mới.',
        'Ưa sự rõ ràng, thực tế và những phương pháp đã được kiểm chứng.'
      ),
      makeTrait(
        'conscientiousness',
        'C',
        'Tận Tâm & Kỷ Luật (Conscientiousness)',
        c,
        'Ngăn nắp, có kế hoạch rõ ràng, giữ cam kết và bám mục tiêu tốt.',
        'Linh hoạt giữa việc tuân thủ kế hoạch và ứng biến theo tình huống.',
        'Ưa sự tự phát, thoải mái; sẽ bứt phá mạnh hơn khi dùng checklist nhỏ.'
      ),
      makeTrait(
        'extraversion',
        'E',
        'Hướng Ngoại (Extraversion)',
        e,
        'Nạp năng lượng tốt từ giao tiếp, nhiệt tình và chủ động kết nối.',
        'Linh hoạt giữa tương tác xã hội và khoảng lặng cá nhân (ambivert).',
        'Hướng nội sâu sắc, nạp năng lượng tốt nhất trong không gian yên tĩnh.'
      ),
      makeTrait(
        'agreeableness',
        'A',
        'Hòa Nhã & Thấu Cảm (Agreeableness)',
        a,
        'Ấm áp, dễ hợp tác, giàu lòng trắc ẩn và ưu tiên sự hài hòa.',
        'Vừa biết lắng nghe vừa giữ được lập trường khách quan khi tranh luận.',
        'Thẳng thắn, tư duy phản biện sắc bén và không ngại đặt câu hỏi gai góc.'
      ),
      makeTrait(
        'emotionalStability',
        'ES',
        'Ổn Định Cảm Xúc (Emotional Stability)',
        es,
        'Điềm tĩnh, chịu áp lực tốt và nhanh phục hồi sau biến cố.',
        'Nhạy cảm ở mức lành mạnh, vẫn giữ được cân bằng trong đa số tình huống.',
        'Cảm nhận căng thẳng mạnh; rất hợp các thói quen giảm tải và viết nhật ký.'
      ),
    ],
    citation: 'Gosling, Rentfrow & Swann (2003), Journal of Research in Personality (TIPI)',
  };
}

export function calculateScienceLens(
  birthIso: string,
  refIso: string,
  activeName: string
): ScienceLensResult {
  return {
    relativeAge: computeRelativeAgeEffect(birthIso),
    chronotype: computeSeasonChronotype(birthIso),
    phonetics: analyzeNameSoundSymbolism(activeName),
    lifeStage: computeDevelopmentalStage(birthIso, refIso),
  };
}
