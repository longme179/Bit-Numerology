export interface ScienceSourceEntry {
  id: string;
  group: 'birth' | 'name' | 'psychology';
  groupLabelVi: string;
  citation: string;
  topicVi: string;
  findingVi: string;
  limitVi: string;
}

export interface TipiItem {
  index: number; // 1..10
  trait: 'extraversion' | 'agreeableness' | 'conscientiousness' | 'emotionalStability' | 'openness';
  reverse: boolean;
  labelVi: string;
  originalEn: string;
}

/**
 * 11 verified academic / peer-reviewed references grounding Bit-Numerology's Science Lens.
 */
export const SCIENCE_SOURCES: ScienceSourceEntry[] = [
  {
    id: 'bedard-dhuey-2006',
    group: 'birth',
    groupLabelVi: 'Ngày & Mùa Sinh',
    citation: 'Bedard & Dhuey (2006), Quarterly Journal of Economics',
    topicVi: 'Hiệu ứng Tuổi Tương Đối (Relative Age Effect)',
    findingVi: 'Trẻ sinh gần sau mốc nhập học (ở VN là Quý 1: tháng 1–3) lớn hơn bạn cùng lớp sinh Quý 4 tới 9–11 tháng, tạo lợi thế thực về điểm số sớm, tự tin học đường và thể thao.',
    limitVi: 'Rõ nhất ở bậc tiểu học–THCS và giảm dần khi trưởng thành; không quyết định năng lực trọn đời.',
  },
  {
    id: 'natale-2009',
    group: 'birth',
    groupLabelVi: 'Ngày & Mùa Sinh',
    citation: 'Natale, Adan & Fabbri (2009), Chronobiology International',
    topicVi: 'Mùa sinh & Nhịp sinh học (Chronotype)',
    findingVi: 'Nhóm sinh mùa Xuân–Hè (quang chu kỳ dài) có xu hướng nhẹ nghiêng về "cú đêm"; nhóm sinh Thu–Đông (ngày ngắn) nghiêng nhẹ về "chim sớm".',
    limitVi: 'Hiệu ứng nhẹ và rõ nhất ở vùng ôn đới (4 mùa); tại khí hậu nhiệt đới Việt Nam biên độ ngày/đêm chênh ít hơn nhiều.',
  },
  {
    id: 'boland-2015',
    group: 'birth',
    groupLabelVi: 'Ngày & Mùa Sinh',
    citation: 'Boland et al. (2015), JAMIA — ĐH Columbia (1,7 triệu hồ sơ)',
    topicVi: 'Tháng sinh & Yếu tố môi trường đầu đời',
    findingVi: 'Phát hiện tương quan thống kê giữa tháng sinh với 55 nhóm bệnh do môi trường sơ sinh (nắng/vitamin D, dịch theo mùa).',
    limitVi: 'Tác giả nhấn mạnh tác động của tháng sinh rất nhỏ so với ăn uống, vận động, giấc ngủ và di truyền.',
  },
  {
    id: 'sidhu-pexman-2015',
    group: 'name',
    groupLabelVi: 'Tâm Lý Học Tên Gọi',
    citation: 'Sidhu & Pexman (2015), PLOS ONE',
    topicVi: 'Biểu tượng Âm thanh trong Tên thật (Bouba–Kiki)',
    findingVi: 'Tên giàu âm vang tròn/mềm (m, n, l, nguyên âm tròn) gợi ấn tượng xã hội ấm áp, dịu dàng; tên giàu âm tắc bật (k, t, p, đ, tr, ch) gợi ấn tượng sắc bén, năng động.',
    limitVi: 'Đo ấn tượng cảm nhận xã hội từ âm thanh tên, không phải "năng lượng siêu nhiên" tạo ra tính cách.',
  },
  {
    id: 'nuttin-1985-simonsohn-2011',
    group: 'name',
    groupLabelVi: 'Tâm Lý Học Tên Gọi',
    citation: 'Nuttin (1985, EJSP) & Phản biện Simonsohn (2011, JPSP)',
    topicVi: 'Hiệu ứng Chữ cái Tên & Giới hạn Implicit Egotism',
    findingVi: 'Nuttin chứng minh con người có thiện cảm vô thức nhẹ với chữ cái trong tên mình; nhưng Simonsohn (2011) chỉ ra các tuyên bố "tên quyết định nghề nghiệp/nơi ở" chủ yếu do nhiễu thống kê.',
    limitVi: 'Ví dụ điển hình về tự sửa sai khoa học: chỉ giữ phần hiệu ứng lặp lại được, bác bỏ phần phóng đại.',
  },
  {
    id: 'arnett-mcadams',
    group: 'psychology',
    groupLabelVi: 'Tâm Lý Phát Triển & Nhận Thức',
    citation: 'Arnett (2000, American Psychologist) & McAdams (2001, Rev. Gen. Psych.)',
    topicVi: 'Giai đoạn Tuổi trưởng thành & Bản sắc Tự sự (Narrative Identity)',
    findingVi: 'Con người xây dựng ý nghĩa cuộc sống qua câu chuyện tự sự gắn với các cột mốc phát triển thực tế theo độ tuổi (như giai đoạn 18–29 tuổi khám phá bản sắc).',
    limitVi: 'Linh hoạt theo bối cảnh văn hóa – gia đình, không đóng khung cứng nhắc như chu kỳ 9 năm cố định.',
  },
  {
    id: 'forer-1949',
    group: 'psychology',
    groupLabelVi: 'Tâm Lý Phát Triển & Nhận Thức',
    citation: 'Forer (1949), Journal of Abnormal and Social Psychology',
    topicVi: 'Hiệu ứng Forer / Barnum (Ảo giác Xác thực Cá nhân)',
    findingVi: 'Các mô tả tính cách chung chung, thiên hướng tích cực thường được người đọc chấm đúng tới 4,26/5 dù hoàn toàn giống nhau cho mọi người.',
    limitVi: 'Nhắc người đọc luôn tự đặt câu hỏi phản biện thay vì tin tuyệt đối vào mọi hệ thống bói toán.',
  },
  {
    id: 'hartmann-2006',
    group: 'psychology',
    groupLabelVi: 'Tâm Lý Phát Triển & Nhận Thức',
    citation: 'Hartmann, Reuter & Nyborg (2006), Personality and Individual Differences',
    topicVi: 'Kiểm định mẫu lớn Ngày sinh vs Tính cách & IQ (N > 15.000)',
    findingVi: 'Phân tích trên hơn 15.000 người cho thấy ngày/tháng sinh không có tương quan với đặc điểm nhân cách hay trí thông minh tổng quát (g).',
    limitVi: 'Khẳng định tính cách hình thành từ di truyền + môi trường sống + rèn luyện, không phải con số ngày sinh.',
  },
  {
    id: 'genovese-2017-huffman',
    group: 'psychology',
    groupLabelVi: 'Tâm Lý Phát Triển & Nhận Thức',
    citation: 'Genovese (2017, JASNH) & Carl Huffman (Stanford Encyclopedia of Philosophy)',
    topicVi: 'Kiểm định Thần số học & Lịch sử Pythagoras',
    findingVi: 'Genovese ghi nhận kết quả null khi kiểm định thống kê số ngày sinh; Huffman làm rõ Pythagoras lịch sử không phải tác giả hệ quy đổi chữ cái Latinh hiện đại.',
    limitVi: 'Đặt 3 hệ Thần số học về đúng vị trí: di sản văn hóa – lăng kính gợi mở tự nhận thức.',
  },
  {
    id: 'gosling-tipi-2003',
    group: 'psychology',
    groupLabelVi: 'Tâm Lý Phát Triển & Nhận Thức',
    citation: 'Gosling, Rentfrow & Swann (2003), Journal of Research in Personality',
    topicVi: 'Thang đo Big Five rút gọn 10 câu (TIPI)',
    findingVi: 'Công cụ đo nhanh 5 trục nhân cách Big Five (OCEAN) chuẩn học thuật, miễn phí cho mục đích giáo dục và tự khám phá.',
    limitVi: 'Bản rút gọn 10 câu chỉ mang tính phác thảo nhanh, không thay thế bộ đánh giá tâm lý chuyên sâu (NEO-PI-R).',
  },
  {
    id: 'hazan-shaver-gottman',
    group: 'psychology',
    groupLabelVi: 'Tâm Lý Học Tình Yêu',
    citation: 'Hazan & Shaver (1987, JPSP) & John Gottman (1994, 1999)',
    topicVi: 'Thuyết Gắn Bó (Attachment) & 4 Điều Cần Tránh Khi Tranh Luận',
    findingVi: 'Chất lượng tình yêu phụ thuộc vào sự an toàn gắn bó và kỹ năng đối thoại (tránh 4 kiểu giao tiếp gây rạn nứt: Chỉ trích, Khinh miệt, Phòng thủ, Im lặng rút lui) hơn là sự trùng hợp ngày sinh.',
    limitVi: 'Mọi cặp đôi đều có thể học và cải thiện kỹ năng giao tiếp theo thời gian.',
  },
];

/**
 * Official 10-item TIPI (Gosling, Rentfrow & Swann, 2003) adapted into clear Vietnamese.
 * Reverse-scored items: 2, 4, 6, 8, 10 (8 - rawScore).
 */
export const TIPI_ITEMS: TipiItem[] = [
  { index: 1, trait: 'extraversion', reverse: false, labelVi: 'Hướng ngoại, nhiệt tình, giàu năng lượng giao tiếp', originalEn: 'Extraverted, enthusiastic' },
  { index: 2, trait: 'agreeableness', reverse: true, labelVi: 'Hay phê phán, dễ tranh luận gay gắt', originalEn: 'Critical, quarrelsome' },
  { index: 3, trait: 'conscientiousness', reverse: false, labelVi: 'Đáng tin cậy, có kỷ luật và giữ cam kết', originalEn: 'Dependable, self-disciplined' },
  { index: 4, trait: 'emotionalStability', reverse: true, labelVi: 'Hay lo âu, dễ căng thẳng hoặc bối rối', originalEn: 'Anxious, easily upset' },
  { index: 5, trait: 'openness', reverse: false, labelVi: 'Cởi mở với trải nghiệm mới, tư duy đa chiều', originalEn: 'Open to new experiences, complex' },
  { index: 6, trait: 'extraversion', reverse: true, labelVi: 'Kín đáo, ít nói, thích không gian yên tĩnh', originalEn: 'Reserved, quiet' },
  { index: 7, trait: 'agreeableness', reverse: false, labelVi: 'Đồng cảm, ấm áp và biết quan tâm người khác', originalEn: 'Sympathetic, warm' },
  { index: 8, trait: 'conscientiousness', reverse: true, labelVi: 'Thiếu ngăn nắp, đôi khi sơ suất hoặc trì hoãn', originalEn: 'Disorganized, careless' },
  { index: 9, trait: 'emotionalStability', reverse: false, labelVi: 'Điềm tĩnh, giữ cảm xúc ổn định trước áp lực', originalEn: 'Calm, emotionally stable' },
  { index: 10, trait: 'openness', reverse: true, labelVi: 'Ưa lối quen truyền thống, ít thích đổi mới mạo hiểm', originalEn: 'Conventional, uncreative' },
];
