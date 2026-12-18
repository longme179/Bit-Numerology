export type CompoundCategory = 'fortunate' | 'transform' | 'neutral' | 'caution';

export interface ChaldeanCompoundEntry {
  number: number;
  single: number;
  symbolName: string;
  category: CompoundCategory;
  categoryLabelVi: string;
  meaning: string;
}

const CAT_LABEL: Record<CompoundCategory, string> = {
  fortunate: '✦ Cát tường',
  transform: '◈ Chuyển hóa',
  neutral: '● Trung tính',
  caution: '▲ Cần cẩn trọng',
};

function e(
  number: number,
  single: number,
  symbolName: string,
  category: CompoundCategory,
  meaning: string
): ChaldeanCompoundEntry {
  return { number, single, symbolName, category, categoryLabelVi: CAT_LABEL[category], meaning };
}

/**
 * Complete 43 Chaldean Compound Numbers (10..52) from Cheiro's Book of Numbers (1926).
 */
export const CHALDEAN_COMPOUNDS: Record<number, ChaldeanCompoundEntry> = {
  10: e(10, 1, 'The Wheel of Fortune', 'fortunate', 'Danh dự, niềm tin và sự tự tin; vận trình lên xuống tùy bản lĩnh nắm bắt thời cơ.'),
  11: e(11, 2, 'The Clenched Hand', 'caution', 'Tiềm ẩn thử thách và rủi ro đặt niềm tin quá vội; nên minh bạch và thận trọng trong cam kết.'),
  12: e(12, 3, 'The Sacrifice', 'caution', 'Dễ lo âu tinh thần hoặc hy sinh quá mức cho kế hoạch của người khác; cần giữ chủ động.'),
  13: e(13, 4, 'Upheaval', 'transform', 'Biến chuyển lớn và sức mạnh đổi mới; dùng khéo sẽ tạo bước ngoặt, bất cẩn dễ vấp ngã.'),
  14: e(14, 5, 'Movement', 'neutral', 'Thuận lợi cho giao tiếp, di chuyển và dòng tiền, nhưng cần tránh chủ quan hay rủi ro quá đà.'),
  15: e(15, 6, 'The Magician', 'fortunate', 'Hùng biện, sức hút cá nhân, năng khiếu nghệ thuật/âm nhạc và dễ thu hút quý nhân trợ giúp.'),
  16: e(16, 7, 'The Shattered Tower', 'caution', 'Lời nhắc chuẩn bị phương án dự phòng và giữ sự khiêm tốn khi đang ở vị trí thuận lợi.'),
  17: e(17, 8, 'The Star of the Magi', 'fortunate', 'Chiều sâu tinh thần và trí tuệ; vượt qua giai đoạn đầu vất vả để tạo danh tiếng bền lâu.'),
  18: e(18, 9, 'The Materialist', 'caution', 'Dễ gặp mâu thuẫn lợi ích nếu thiếu minh bạch; càng sống ngay thẳng càng hóa giải tốt.'),
  19: e(19, 1, 'The Prince of Heaven', 'fortunate', 'Một trong những số cát tường nhất bảng Cheiro: thành công, danh dự, hạnh phúc và vinh quang.'),
  20: e(20, 2, 'The Awakening', 'transform', 'Tiếng gọi thức tỉnh cho mục tiêu mới lớn hơn; có thể chậm nhịp ban đầu nhưng giàu nội lực.'),
  21: e(21, 3, 'The Crown of the Magi', 'fortunate', 'Thăng tiến, vinh dự và thắng lợi chung sau một chặng đường bền bỉ nỗ lực.'),
  22: e(22, 4, 'Blinded by Folly', 'caution', 'Nhắc giữ lý trí tỉnh táo, kiểm chứng thông tin thay vì tin vào ảo tưởng hay lời hứa hoa mỹ.'),
  23: e(23, 5, 'The Royal Star of the Lion', 'fortunate', 'Một trong những số đẹp nhất bảng Cheiro: thuận lợi thành công, dễ được cấp trên/quý nhân nâng đỡ.'),
  24: e(24, 6, 'Fortunate Associations', 'fortunate', 'Hưởng lợi từ các mối quan hệ tốt đẹp, tình yêu chân thành và sự hợp tác đáng tin cậy.'),
  25: e(25, 7, 'Strength Through Experience', 'neutral', 'Thời gian đầu thử sức nhiều nhưng tích lũy bản lĩnh vững vàng nhờ quan sát và trải nghiệm thật.'),
  26: e(26, 8, 'Grave Warnings', 'caution', 'Cần kiểm tra kỹ hợp đồng, đối tác và quyết định tài chính để tránh tổn thất không đáng có.'),
  27: e(27, 9, 'The Sceptre', 'fortunate', 'Năng lực lãnh đạo, uy tín và thành quả xứng đáng từ trí tuệ sáng tạo độc lập.'),
  28: e(28, 1, 'Contradictions', 'caution', 'Triển vọng lớn nhưng dễ gặp cạnh tranh hoặc tranh chấp pháp lý nếu thiếu giấy tờ rõ ràng.'),
  29: e(29, 2, 'Uncertainties', 'caution', 'Dễ gặp hiểu lầm hoặc thất vọng từ người thân cận; cần kiên nhẫn quan sát trước khi giao phó.'),
  30: e(30, 3, 'Thoughtful Deduction', 'neutral', 'Trí tuệ sắc sảo, hướng nội, thích suy tư phân tích; thành bại phụ thuộc vào định hướng tập trung.'),
  31: e(31, 4, 'The Recluse', 'neutral', 'Độc lập, sâu sắc và ưu tiên đời sống tinh thần hơn là chạy theo danh vọng ồn ào.'),
  32: e(32, 5, 'Magical Power', 'fortunate', 'Rất thuận lợi và có sức thuyết phục cao khi kiên định theo phán đoán sáng suốt của chính mình.'),
  33: e(33, 6, 'Fortunate Associations (như 24)', 'fortunate', 'Quý nhân phù trợ, thuận lợi trong tình cảm và các mối hợp tác hài hòa.'),
  34: e(34, 7, 'Strength Through Experience (như 25)', 'neutral', 'Trưởng thành vững chãi qua trải nghiệm thực tế và bài học từ giai đoạn đầu.'),
  35: e(35, 8, 'Grave Warnings (như 26)', 'caution', 'Nên thận trọng với đối tác tài chính, đầu cơ và đọc kỹ mọi điều khoản hợp tác.'),
  36: e(36, 9, 'The Sceptre (như 27)', 'fortunate', 'Uy quyền, năng lực tổ chức chỉ huy và thành tựu từ việc tự chủ kế hoạch.'),
  37: e(37, 1, 'Good Friendships', 'fortunate', 'Đặc biệt cát tường cho tình bạn chân thành, tình yêu bền chặt và hợp tác cùng thắng.'),
  38: e(38, 2, 'Uncertainties (như 29)', 'caution', 'Nhắc rèn sự kiên nhẫn và xây dựng lòng tin từng bước trong các mối quan hệ gần.'),
  39: e(39, 3, 'Thoughtful Deduction (như 30)', 'neutral', 'Tư duy phân tích sắc bén, sống có chiều sâu lý trí và quan sát tinh tường.'),
  40: e(40, 4, 'The Recluse (như 31)', 'neutral', 'Bản lĩnh độc lập, thiên về giá trị nội tâm và sự tự chủ hơn phô trương vật chất.'),
  41: e(41, 5, 'Magical Power (như 32)', 'fortunate', 'Sức hút và sự hanh thông khi giữ vững chính kiến cùng kế hoạch rõ ràng.'),
  42: e(42, 6, 'Fortunate Associations (như 24)', 'fortunate', 'May mắn từ hợp tác tốt, tình yêu ấm áp và sự giúp đỡ đúng lúc.'),
  43: e(43, 7, 'Revolution', 'caution', 'Dễ gặp biến động hoặc thay đổi đột ngột trong kế hoạch; cần sự điềm tĩnh và linh hoạt.'),
  44: e(44, 8, 'Grave Warnings (như 26)', 'caution', 'Cảnh báo tránh quyết định tài chính vội vàng hoặc hợp tác thiếu cơ sở chắc chắn.'),
  45: e(45, 9, 'The Sceptre (như 27)', 'fortunate', 'Khả năng lãnh đạo sáng suốt và gặt hái kết quả lớn từ tầm nhìn tự chủ.'),
  46: e(46, 1, 'Good Friendships (như 37)', 'fortunate', 'Rất thuận lợi cho tình bạn, đối tác bền vững và đời sống tình cảm hòa hợp.'),
  47: e(47, 2, 'Uncertainties (như 29)', 'caution', 'Đề phòng sự thiếu rõ ràng từ môi trường xung quanh; ưu tiên giao tiếp minh bạch.'),
  48: e(48, 3, 'Thoughtful Deduction (như 30)', 'neutral', 'Năng lực tư duy logic vượt trội; chọn đúng một mục tiêu trọng tâm sẽ tiến rất xa.'),
  49: e(49, 4, 'The Recluse (như 31)', 'neutral', 'Chiều sâu tinh thần nổi bật, thích không gian yên tĩnh để nghiên cứu sáng tạo.'),
  50: e(50, 5, 'Magical Power (như 32)', 'fortunate', 'Hanh thông và nhiều cơ hội khi tự tin thực thi quyết định độc lập của bản thân.'),
  51: e(51, 6, 'The Warrior', 'fortunate', 'Bản lĩnh đột phá, rất hợp vai trò tiên phong/cạnh tranh, nhưng luôn cần phòng ngừa rủi ro bất ngờ.'),
  52: e(52, 7, 'Revolution (như 43)', 'caution', 'Nhiều xáo trộn chuyển pha; sự bình tĩnh và kế hoạch dự phòng là chìa khóa vượt qua.'),
};

export function getChaldeanCompound(n?: number | null): ChaldeanCompoundEntry | null {
  if (!n) return null;
  return CHALDEAN_COMPOUNDS[n] ?? null;
}
