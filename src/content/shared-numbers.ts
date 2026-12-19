export interface NumberArchetype {
  key: string;
  title: string;
  artifactName: string;
  keywords: [string, string, string];
  summary: string;
  strengths: string;
  growth: string;
  careerHint: string;
}

export const NUMBER_ARCHETYPES: Record<string, NumberArchetype> = {
  '1': {
    key: '1',
    title: 'Người Tiên Phong Độc Lập',
    artifactName: 'Ngọn Đuốc Bình Minh',
    keywords: ['Chủ động', 'Độc lập', 'Tiên phong'],
    summary: 'Mang năng lượng khởi nguồn, tự tin dẫn lối và thích tự tay mở ra con đường riêng thay vì đi theo lối mòn có sẵn.',
    strengths: 'Quyết đoán, dám chịu trách nhiệm, tư duy sáng tạo giải pháp mới và có sức bật mạnh sau vấp ngã.',
    growth: 'Học cách lắng nghe góc nhìn khác, chia sẻ quyền kiểm soát và tránh áp lực phải tự gánh vác mọi thứ một mình.',
    careerHint: 'Khởi nghiệp, trưởng nhóm dự án, thiết kế sản phẩm độc lập, cố vấn chiến lược.',
  },
  '2': {
    key: '2',
    title: 'Người Kết Nối & Thấu Cảm',
    artifactName: 'Gương Trăng Yên Bình',
    keywords: ['Tinh tế', 'Hòa giải', 'Trực giác'],
    summary: 'Nhạy bén với cảm xúc xung quanh, giỏi lắng nghe và tạo ra sự gắn kết hài hòa trong tập thể cũng như gia đình.',
    strengths: 'Kiên nhẫn, khéo léo trong ngoại giao, có trực giác tốt và làm việc nhóm cực kỳ đáng tin cậy.',
    growth: 'Xây dựng ranh giới cá nhân rõ ràng, dám nói "không" khi cần và không để sự do dự làm chậm quyết định quan trọng.',
    careerHint: 'Nhân sự, tâm lý – tham vấn, chăm sóc khách hàng, quản lý cộng đồng, nghệ thuật.',
  },
  '3': {
    key: '3',
    title: 'Người Truyền Cảm Hứng Sáng Tạo',
    artifactName: 'Cây Bút Lông Vũ Vàng',
    keywords: ['Sáng tạo', 'Hoạt ngôn', 'Lạc quan'],
    summary: 'Tràn đầy trí tưởng tượng, ngôn từ sống động và khả năng lan tỏa niềm vui cùng góc nhìn tươi mới cho người khác.',
    strengths: 'Giao tiếp cuốn hút, nhạy bén thẩm mỹ, linh hoạt ý tưởng và dễ truyền động lực cho đội nhóm.',
    growth: 'Rèn kỷ luật hoàn thành trọn vẹn từng dự án thay vì phân tán năng lượng sang quá nhiều ý tưởng dang dở.',
    careerHint: 'Nội dung sáng tạo, truyền thông, thiết kế, giảng dạy, diễn thuyết, nghệ thuật biểu diễn.',
  },
  '4': {
    key: '4',
    title: 'Kiến Trúc Sư Bền Bỉ',
    artifactName: 'Tảng Đá Nền Vững',
    keywords: ['Kỷ luật', 'Thực tế', 'Đáng tin'],
    summary: 'Yêu thích trật tự, hệ thống rõ ràng và xây dựng thành quả lâu dài từng bước chắc chắn bằng nỗ lực thật sự.',
    strengths: 'Tổ chức chặt chẽ, trung thực, kiên trì bền bỉ và xử lý chi tiết kỹ thuật rất chuẩn xác.',
    growth: 'Mở lòng đón nhận phương pháp linh hoạt mới, cho phép bản thân nghỉ ngơi thay vì quá khắt khe cứng nhắc.',
    careerHint: 'Kỹ thuật phần mềm, kiến trúc, tài chính – kế toán, vận hành hệ thống, quản lý dự án.',
  },
  '5': {
    key: '5',
    title: 'Nhà Thám Hiểm Tự Do',
    artifactName: 'La Bàn Gió Mới',
    keywords: ['Tự do', 'Linh hoạt', 'Trải nghiệm'],
    summary: 'Khao khát khám phá điều mới mẻ, thích nghi nhanh với biến đổi và học hỏi mạnh mẽ nhất qua trải nghiệm trực tiếp.',
    strengths: 'Đa tài, giao tiếp cởi mở, ứng biến nhanh trong môi trường biến động và truyền năng lượng tươi trẻ.',
    growth: 'Chuyển hóa sự tự do thành tự chủ có định hướng; giữ cam kết dài hạn với 1–2 mục tiêu cốt lõi.',
    careerHint: 'Marketing tăng trưởng, du lịch – sự kiện, kinh doanh, báo chí, sản phẩm số linh hoạt.',
  },
  '6': {
    key: '6',
    title: 'Người Chăm Sóc & Kiến Tạo Tổ Ấm',
    artifactName: 'Ngọn Đèn Bếp Ấm',
    keywords: ['Trách nhiệm', 'Yêu thương', 'Thẩm mỹ'],
    summary: 'Đặt trọng tâm vào sự ấm áp, công bằng và tinh thần phụng sự gia đình, cộng đồng bằng trái tim chân thành.',
    strengths: 'Đáng tin cậy, có gu thẩm mỹ hài hòa, giỏi chăm lo người khác và tạo cảm giác an toàn cho mọi người.',
    growth: 'Tránh ôm đồm lo thay phần việc của người khác; chăm sóc nhu cầu bản thân trước khi hy sinh quá mức.',
    careerHint: 'Giáo dục, y tế – sức khỏe, thiết kế nội thất, ẩm thực, quản trị cộng đồng, tư vấn gia đình.',
  },
  '7': {
    key: '7',
    title: 'Nhà Chiêm Nghiệm & Phân Tích',
    artifactName: 'Kính Lúp Tri Thức',
    keywords: ['Sâu sắc', 'Phân tích', 'Độc bản'],
    summary: 'Thích đi tận cùng bản chất của sự việc, yêu khoảng lặng để tự học hỏi, nghiên cứu và đúc kết trí tuệ riêng.',
    strengths: 'Tư duy phản biện sắc bén, trực giác kết hợp logic, tự học xuất sắc và không dễ bị cuốn theo đám đông.',
    growth: 'Mở lòng chia sẻ tri thức ra bên ngoài và kết nối ấm áp hơn thay vì thu mình quá lâu trong thế giới riêng.',
    careerHint: 'Nghiên cứu khoa học, phân tích dữ liệu, kiến trúc hệ thống, viết lách chuyên sâu, triết học.',
  },
  '8': {
    key: '8',
    title: 'Nhà Điều Hành & Thực Thi',
    artifactName: 'Chiếc Cân Hoàng Kim',
    keywords: ['Bản lĩnh', 'Quản trị', 'Thành tựu'],
    summary: 'Sở hữu tầm nhìn thực tế về nguồn lực, tài chính và tổ chức; giỏi biến ý tưởng lớn thành kết quả đo đếm được.',
    strengths: 'Tư duy chiến lược, năng lực lãnh đạo mạnh, bản lĩnh trước áp lực và giỏi quản lý ngân sách/quy mô.',
    growth: 'Cân bằng giữa mục tiêu vật chất với giá trị tinh thần; dẫn dắt bằng sự thấu hiểu thay vì áp đặt.',
    careerHint: 'Quản trị doanh nghiệp, tài chính – đầu tư, bất động sản, điều hành sản phẩm, luật kinh tế.',
  },
  '9': {
    key: '9',
    title: 'Người Nhân Ái & Tầm Nhìn Rộng',
    artifactName: 'Ngọn Hải Đăng Biển Đêm',
    keywords: ['Bao dung', 'Lý tưởng', 'Phụng sự'],
    summary: 'Mang tâm hồn rộng mở, giàu lòng nhân ái và thường tìm thấy ý nghĩa sâu sắc nhất khi đóng góp giá trị cho số đông.',
    strengths: 'Tầm nhìn bao quát, giàu cảm hứng nghệ thuật – nhân văn, vị tha và có sức ảnh hưởng tự nhiên.',
    growth: 'Học cách buông bỏ quá khứ nhẹ nhàng và gắn lý tưởng cao đẹp với kế hoạch tài chính thực tế.',
    careerHint: 'Giáo dục cộng đồng, dự án xã hội, nghệ thuật, xuất bản, trị liệu, truyền cảm hứng.',
  },
  '10': {
    key: '10',
    title: 'Người Thích Nghi & Mở Lối (David Phillips)',
    artifactName: 'Bánh Xe Mặt Trời',
    keywords: ['Linh hoạt', 'Tự tin', 'Đột phá'],
    summary: 'Trong hệ David Phillips, Số Chủ Đạo 10 mang năng lượng vừa mạnh mẽ tự chủ (1) vừa giàu tiềm năng biến hóa (0), cực kỳ dễ thích nghi.',
    strengths: 'Vui vẻ, can đảm trước thay đổi, có sức hút tự nhiên và khả năng xoay chuyển tình thế rất nhanh.',
    growth: 'Tránh sống quá an toàn theo lối mòn dễ chịu; đặt thử thách xứng tầm để kích hoạt hết tiềm năng số 10.',
    careerHint: 'Kinh doanh sáng tạo, lãnh đạo linh hoạt, nghệ thuật, công nghệ, dẫn dắt đổi mới.',
  },
  '11': {
    key: '11',
    title: 'Bậc Thầy Trực Giác & Truyền Sáng (Master 11)',
    artifactName: 'Tinh Thể Ánh Sáng',
    keywords: ['Trực giác', 'Cảm hứng', 'Nhạy bén'],
    summary: 'Số Bậc Thầy khuếch đại năng lượng số 2: giàu trực giác, tinh tế sâu sắc và có sứ mệnh khơi mở cảm hứng tinh thần cho cộng đồng.',
    strengths: 'Tư duy đột phá, cảm nhận tinh tế, truyền cảm hứng mạnh mẽ và sống giàu lý tưởng chân thành.',
    growth: 'Giữ đôi chân chạm đất bằng thói quen thực tế mỗi ngày để tránh quá tải cảm xúc hay căng thẳng thần kinh.',
    careerHint: 'Cố vấn sáng tạo, viết lách, nghệ thuật, tâm lý học, giáo dục khai phóng, thiết kế.',
  },
  '22': {
    key: '22',
    title: 'Kiến Trúc Sư Vĩ Đại (Master 22 / 22-4)',
    artifactName: 'Bản Thiết Kế Hoàng Gia',
    keywords: ['Tầm vóc', 'Thực thi', 'Di sản'],
    summary: 'Kết hợp trực giác lớn của 11 với nền tảng kỷ luật thép của số 4 — khả năng biến những tầm nhìn táo bạo thành công trình thực tế bền vững.',
    strengths: 'Tư duy hệ thống quy mô lớn, khả năng tổ chức xuất chúng, kiên nhẫn biến ước mơ thành sản phẩm thật.',
    growth: 'Bắt đầu từ từng viên gạch nhỏ thay vì tự áp lực hoàn hảo ngay lập tức; chia sẻ gánh nặng cùng cộng sự.',
    careerHint: 'Kiến trúc sư hệ thống, sáng lập tổ chức/sản phẩm quy mô lớn, quy hoạch, kỹ thuật đỉnh cao.',
  },
  '33': {
    key: '33',
    title: 'Người Thầy Chữa Lành (Master 33)',
    artifactName: 'Hạt Giống Hy Vọng',
    keywords: ['Phụng sự', 'Chữa lành', 'Sáng tạo'],
    summary: 'Số Bậc Thầy hiếm trong nhánh Pythagoras Hiện đại: hòa quyện sức biểu đạt của 3 với tình yêu thương trách nhiệm của 6 để nâng đỡ cộng đồng.',
    strengths: 'Lòng trắc ẩn sâu rộng, khả năng giảng dạy và lan tỏa giá trị tích cực bằng sự chân thành không phán xét.',
    growth: 'Giữ cân bằng năng lượng bản thân, tránh tự trách khi không thể giúp được tất cả mọi người cùng lúc.',
    careerHint: 'Giảng dạy, tham vấn chữa lành, sáng tạo nội dung nhân văn, lãnh đạo tổ chức phi lợi nhuận.',
  },
};

const EMPTY_ARCHETYPE: NumberArchetype = {
  key: '0',
  title: 'Chưa xác định (Không có chữ cái thuộc nhóm này)',
  artifactName: 'Trang Giấy Trắng',
  keywords: ['Trống', 'Trung tính', 'Mở rộng'],
  summary: 'Họ tên hiện tại không chứa chữ cái thuộc nhóm cần rút gọn (ví dụ thiếu nguyên âm hoặc phụ âm).',
  strengths: 'Không áp đặt nhãn số khi dữ liệu đầu vào rỗng.',
  growth: 'Kiểm tra lại họ tên đầy đủ hoặc chế độ quy tắc chữ Y nếu muốn phân tích nhóm chữ này.',
  careerHint: 'Chưa áp dụng.',
};

export function getArchetype(value: number | string): NumberArchetype {
  const key = String(value).replace('/4', '');
  if (key === '0') return EMPTY_ARCHETYPE;
  return NUMBER_ARCHETYPES[key] ?? NUMBER_ARCHETYPES['1'];
}

export const KARMIC_DEBT_CONTENT: Record<'13/4' | '14/5' | '16/7' | '19/1', { title: string; lesson: string }> = {
  '13/4': {
    title: 'Nợ Nghiệp 13/4 — Bài học về Kỷ luật & Tập trung',
    lesson: 'Thử thách là dễ muốn đi đường tắt hoặc bỏ cuộc giữa chừng. Chìa khóa bứt phá là làm việc có kế hoạch, kiên nhẫn hoàn tất từng bước nhỏ.',
  },
  '14/5': {
    title: 'Nợ Nghiệp 14/5 — Bài học về Tự do có Trách nhiệm',
    lesson: 'Dễ bị cuốn vào thay đổi liên tục hoặc ham muốn nhất thời. Chìa khóa là rèn sự điều độ, giữ cam kết và chủ động thích nghi tích cực.',
  },
  '16/7': {
    title: 'Nợ Nghiệp 16/7 — Bài học về Khiêm nhường & Tỉnh thức',
    lesson: 'Các biến cố bất ngờ thường xuất hiện để phá vỡ cái tôi cứng nhắc, giúp bạn xây dựng nền tảng nội tâm chân thật và bền vững hơn.',
  },
  '19/1': {
    title: 'Nợ Nghiệp 19/1 — Bài học về Độc lập đi đôi với Thấu cảm',
    lesson: 'Học cách tự đứng vững trên đôi chân mình nhưng vẫn mở lòng lắng nghe, hợp tác và đón nhận sự hỗ trợ từ người xung quanh.',
  },
};

export const CHALLENGE_CONTENT: Record<number, string> = {
  0: 'Thử thách số 0 (Lựa chọn toàn diện): Không bị bó buộc bởi 1 rào cản cố định, nhưng cần tự giác chọn lọc kỷ luật và phát huy năng lực làm chủ.',
  1: 'Thử thách số 1: Rèn sự tự tin đứng lên bảo vệ chính kiến mà không trở nên nóng nảy hay bảo thủ.',
  2: 'Thử thách số 2: Vượt qua sự tự ti, nhạy cảm quá mức và học cách hợp tác trên nền tảng ranh giới rõ ràng.',
  3: 'Thử thách số 3: Dám thể hiện bản thân chân thật thay vì giấu cảm xúc hoặc sợ bị đánh giá.',
  4: 'Thử thách số 4: Tập thói quen ngăn nắp, kỷ luật tài chính – thời gian và kiên trì theo đuổi đến cuối.',
  5: 'Thử thách số 5: Học cách đón nhận thay đổi lành mạnh mà vẫn giữ được sự ổn định trong các cam kết quan trọng.',
  6: 'Thử thách số 6: Cân bằng trách nhiệm với gia đình/cộng đồng mà không kiểm soát hay tự làm kiệt sức.',
  7: 'Thử thách số 7: Tin vào giá trị tri thức bên trong và mở lòng kết nối tin cậy với thế giới xung quanh.',
  8: 'Thử thách số 8: Xây dựng mối quan hệ lành mạnh với quyền lực và tiền bạc — tự tin nhưng công bằng, tử tế.',
};

export const PERSONAL_YEAR_CONTENT: Record<number, { theme: string; advice: string }> = {
  1: { theme: 'Khởi Đầu Chu Kỳ Mới', advice: 'Năm gieo hạt, dám bắt đầu dự án mới, học kỹ năng mới và định hình bản sắc độc lập.' },
  2: { theme: 'Ươm Mầm & Hợp Tác', advice: 'Năm chậm lại quan sát, nuôi dưỡng quan hệ chất lượng và kiên nhẫn chờ hạt giống bén rễ.' },
  3: { theme: 'Sáng Tạo & Mở Rộng Giao Tiếp', advice: 'Năm thể hiện tiếng nói cá nhân, sáng tạo nội dung, mở rộng kết nối xã hội và niềm vui.' },
  4: { theme: 'Củng Cố Nền Tảng & Kỷ Luật', advice: 'Năm sắp xếp lại quy trình, chăm sức khỏe, quản lý tài chính chặt và xây nền bền vững.' },
  5: { theme: 'Chuyển Mình & Bứt Phá Tự Do', advice: 'Năm nhiều cơ hội bất ngờ, dịch chuyển, thử nghiệm hướng đi mới — hãy giữ tâm thế linh hoạt.' },
  6: { theme: 'Gia Đình, Trách Nhiệm & Chăm Sóc', advice: 'Năm ưu tiên người thân, tổ ấm, các cam kết bền chặt và dự án mang giá trị phụng sự.' },
  7: { theme: 'Chiêm Nghiệm & Nâng Cấp Tri Thức', advice: 'Năm tuyệt vời để học sâu, nghiên cứu, nhìn lại chiến lược và nạp lại năng lượng nội tâm.' },
  8: { theme: 'Thu Hoạch & Khẳng Định Thành Tựu', advice: 'Năm gặt hái quả ngọt từ những năm trước, đẩy mạnh sự nghiệp, tài chính và năng lực quản trị.' },
  9: { theme: 'Hoàn Tất, Buông Bỏ & Sẵn Sàng Mới', advice: 'Năm khép lại điều không còn phù hợp, chia sẻ trải nghiệm và dọn đường cho chu kỳ 9 năm tiếp theo.' },
};

export const ISOLATED_CONTENT: Record<number, string> = {
  1: 'Số 1 cô lập (thiếu 2, 4, 5): Đôi khi cảm thấy khó diễn đạt trọn vẹn suy nghĩ bên trong ra bên ngoài; tập viết nhật ký và rèn giao tiếp chậm rãi sẽ giúp bạn rất nhiều.',
  3: 'Số 3 cô lập (thiếu 2, 5, 6): Giàu ý tưởng sáng tạo nhưng dễ thiếu cầu nối thực tế; nên ghi chép kế hoạch và phối hợp với cộng sự thực thi.',
  7: 'Số 7 cô lập (thiếu 4, 5, 8): Học được nhiều bài học quý qua trải nghiệm cá nhân; hãy chia sẻ chiêm nghiệm của mình để tránh cảm giác đơn độc.',
  9: 'Số 9 cô lập (thiếu 5, 6, 8): Có nhiều hoài bão đẹp nhưng dễ xa thực tế nếu thiếu bước thực hành; hãy chia lý tưởng lớn thành các mục tiêu hàng tuần.',
};
