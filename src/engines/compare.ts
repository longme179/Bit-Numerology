import type { ChaldeanResult, ComparisonDiff, ComparisonResult, ModernResult, PhillipsResult } from './types';

export function compareSystems(
  phillips: PhillipsResult,
  modern: ModernResult,
  chaldean: ChaldeanResult
): ComparisonResult {
  const diffs: ComparisonDiff[] = [];

  const coreDiff =
    phillips.rulingNumber.display !== modern.lifePath.display ||
    modern.lifePath.display !== chaldean.destinyNumber.display;

  let coreExplain = 'Cả 3 trường phái đều cho ra cùng một con số cốt lõi từ ngày sinh.';
  if (coreDiff) {
    const reasons: string[] = [];
    if (phillips.rulingNumber.value === 10 && modern.lifePath.base === 1) {
      reasons.push('David Phillips giữ nguyên Số Chủ Đạo 10, còn Pythagoras Hiện đại & Chaldean rút tiếp 10 → 1');
    }
    if (modern.lifePath.karmicDebt) {
      reasons.push(`Pythagoras Hiện đại cộng 3 bước (M+D+Y) phát hiện Nợ Nghiệp ${modern.lifePath.display}`);
    }
    if (modern.lifePath.isMaster && chaldean.destinyNumber.value !== modern.lifePath.value) {
      reasons.push(`Pythagoras giữ Master ${modern.lifePath.value}, còn Chaldean rút gọn về số đơn ${chaldean.destinyNumber.value}`);
    }
    if (phillips.rulingNumber.display !== modern.lifePath.display && reasons.length === 0) {
      reasons.push('David Phillips cộng ngang toàn bộ chữ số (không dùng 33, giữ 10/11/22), còn Pythagoras Hiện đại rút gọn riêng Tháng/Ngày/Năm trước khi cộng');
    }
    coreExplain = reasons.join('; ') + '.';
  }

  diffs.push({
    topic: 'Con số cốt lõi từ Ngày sinh',
    phillips: `Chủ Đạo ${phillips.rulingNumber.display}`,
    modern: `Đường Đời ${modern.lifePath.display}`,
    chaldean: `Định Mệnh ${chaldean.destinyNumber.display} (${chaldean.destinyPlanet.western.split(' ')[0]} ${chaldean.destinyPlanet.western.split(' ')[1] ?? ''})`.trim(),
    explanation: coreExplain,
  });

  diffs.push({
    topic: 'Tên dùng để phân tích',
    phillips: 'Họ tên khai sinh (đổ vào Biểu đồ Tên 3×3)',
    modern: `Họ tên khai sinh → Sứ Mệnh ${modern.expression.display} / Linh Hồn ${modern.soulUrge.display}`,
    chaldean: `Tên thường gọi "${chaldean.activeNameUsed}" → Cheiro ${chaldean.cheiroName.display} / Goodman ${chaldean.goodmanName.display}`,
    explanation:
      'Hai nhánh Pitago dùng bảng chữ cái 1–9 trên Họ tên khai sinh; Chaldean dùng bảng tần số âm thanh 1–8 (bỏ 9) trên Tên thường gọi hằng ngày và đọc Số ghép 10–52 trước khi rút gọn.',
  });

  diffs.push({
    topic: 'Biểu đồ & Góc nhìn trực quan',
    phillips: `Biểu đồ 3×3 Pitago (${phillips.birthChart.strengthArrows.length} mũi tên mạnh, ${phillips.birthChart.weaknessArrows.length} mũi tên trống)`,
    modern: `${modern.karmicDebts.length} Nợ Nghiệp • ${modern.karmicLessons.length} Bài Học Nghiệp • 4 Thử Thách`,
    chaldean: `Lưới Lạc Thư (${chaldean.loShu.planes.filter((p) => p.complete).length}/8 trục hoàn chỉnh) & Hành tinh chủ quản`,
    explanation:
      'Mỗi trường phái soi sáng một khía cạnh khác nhau: Phillips mạnh về biểu đồ cân bằng 3×3, Pythagoras Hiện đại sâu về tâm lý & bài học, Chaldean mạnh về cộng hưởng tên gọi & hành tinh.',
  });

  return { hasCoreDifference: coreDiff, diffs };
}
