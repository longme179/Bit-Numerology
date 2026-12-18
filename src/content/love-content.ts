export interface LoveNumberProfile {
  key: string;
  styleTitleVi: string;
  emotionalNeedVi: string;
  strengthsVi: string;
  blindSpotVi: string;
  idealPartnerHintVi: string;
}

export const LOVE_PROFILES: Record<string, LoveNumberProfile> = {
  '1': {
    key: '1',
    styleTitleVi: 'Người Yêu Chủ Động & Thẳng Thắn',
    emotionalNeedVi: 'Cần sự tôn trọng tự chủ, không gian cá nhân rõ ràng và một người bạn đồng hành ngang tầm.',
    strengthsVi: 'Chân thành, dám bày tỏ, sẵn sàng bảo vệ và chủ động kiến tạo kế hoạch chung cho cả hai.',
    blindSpotVi: 'Đôi khi vô tình áp đặt cách giải quyết của mình hoặc giấu đi sự yếu mềm khi tổn thương.',
    idealPartnerHintVi: 'Hợp người biết lắng nghe tinh tế (2, 6), giàu cảm hứng sáng tạo (3, 5) hoặc có bản lĩnh độc lập (9).',
  },
  '2': {
    key: '2',
    styleTitleVi: 'Người Yêu Tinh Tế & Sâu Sắc',
    emotionalNeedVi: 'Cần sự an toàn cảm xúc, lời nói dịu dàng, lắng nghe chân thành và cảm giác được trân trọng từng chi tiết nhỏ.',
    strengthsVi: 'Giàu thấu cảm, chu đáo, giỏi hòa giải mâu thuẫn và tạo ra bầu không khí ấm áp, tin cậy.',
    blindSpotVi: 'Dễ nhạy cảm quá mức, hay suy diễn khi đối phương im lặng hoặc nhịn chịu thay vì nói thẳng nhu cầu.',
    idealPartnerHintVi: 'Hợp người ấm áp có trách nhiệm (6), vững vàng đáng tin (4, 8) hoặc rõ ràng quyết đoán (1, 9).',
  },
  '3': {
    key: '3',
    styleTitleVi: 'Người Yêu Lãng Mạn & Giàu Cảm Hứng',
    emotionalNeedVi: 'Cần sự trò chuyện thú vị, tiếng cười, không gian chia sẻ ý tưởng và cảm giác mối quan hệ luôn tươi mới.',
    strengthsVi: 'Khéo bày tỏ tình cảm, mang lại niềm vui, sự lạc quan và giúp người yêu cảm thấy được khen ngợi.',
    blindSpotVi: 'Dễ né tránh những cuộc đối thoại nặng nề hoặc nhanh chán nếu mối quan hệ rơi vào lối mòn im ắng.',
    idealPartnerHintVi: 'Hợp người thích phiêu lưu trò chuyện (5), giàu năng lượng tiên phong (1) hoặc đồng điệu cảm xúc (2, 7).',
  },
  '4': {
    key: '4',
    styleTitleVi: 'Người Yêu Chung Thủy & Đáng Tin Cậy',
    emotionalNeedVi: 'Cần sự minh bạch, nhất quán giữa lời nói – hành động và một kế hoạch tương lai rõ ràng, ổn định.',
    strengthsVi: 'Yêu bằng hành động thực tế, kiên định, biết chăm lo nền tảng tài chính – đời sống lâu dài.',
    blindSpotVi: 'Đôi khi khô khan trong lời ngọt ngào hoặc quá nguyên tắc khi người kia muốn linh hoạt đột xuất.',
    idealPartnerHintVi: 'Hợp người ấm áp biết chăm sóc (2, 6), sâu sắc chân thành (7) hoặc chung tầm nhìn thực tế (8).',
  },
  '5': {
    key: '5',
    styleTitleVi: 'Người Yêu Tự Do & Tràn Đầy Sức Sống',
    emotionalNeedVi: 'Cần sự tin tưởng, không bị kiểm soát ngột ngạt và một người bạn đời sẵn sàng cùng khám phá trải nghiệm mới.',
    strengthsVi: 'Linh hoạt, hài hước, dễ làm mới tình yêu và luôn mang tới góc nhìn phóng khoáng, trẻ trung.',
    blindSpotVi: 'Dễ lúng túng trước sự ràng buộc gắt gao hoặc trì hoãn cam kết nếu cảm thấy mất không gian riêng.',
    idealPartnerHintVi: 'Hợp người cởi mở vui vẻ (3), độc lập mạnh mẽ (1) hoặc biết giữ neo ấm áp không kiểm soát (6, 7).',
  },
  '6': {
    key: '6',
    styleTitleVi: 'Người Yêu Ấm Áp & Hết Lòng Vì Tổ Ấm',
    emotionalNeedVi: 'Cần sự gắn kết bền chặt, cảm giác được ghi nhận công sức chăm sóc và giá trị gia đình đồng điệu.',
    strengthsVi: 'Tận tụy, dịu dàng, có gu chăm chút không gian chung và rất sẵn lòng nâng đỡ người mình thương.',
    blindSpotVi: 'Dễ lo lắng thái quá, ôm hết trách nhiệm hoặc tủi thân âm thầm khi cho đi nhiều mà ngại mở lời nhờ giúp.',
    idealPartnerHintVi: 'Hợp người đáng tin cậy (4, 8), tình cảm tinh tế (2), nhân ái (9) hoặc mang lại làn gió mới (5).',
  },
  '7': {
    key: '7',
    styleTitleVi: 'Người Yêu Sâu Lắng & Chân Thành',
    emotionalNeedVi: 'Cần những cuộc trò chuyện có chiều sâu trí tuệ, sự tôn trọng khoảng lặng riêng và niềm tin tuyệt đối.',
    strengthsVi: 'Trung thực sâu sắc, không yêu hời hợt, giỏi quan sát thấu hiểu bản chất và giữ tình cảm bền lâu.',
    blindSpotVi: 'Hay thu mình tự xử lý cảm xúc một mình khiến đối phương dễ hiểu nhầm là lạnh nhạt hoặc xa cách.',
    idealPartnerHintVi: 'Hợp người kiên nhẫn tôn trọng không gian riêng (4, 7), ấm áp thực tế (6) hoặc sáng tạo cởi mở (3, 5).',
  },
  '8': {
    key: '8',
    styleTitleVi: 'Người Yêu Bản Lĩnh & Hào Phóng',
    emotionalNeedVi: 'Cần sự tôn trọng lẫn nhau, lòng trung thành rõ ràng và người đồng hành cùng chí hướng phát triển.',
    strengthsVi: 'Mạnh mẽ, biết che chở, thực tế và sẵn sàng đầu tư nghiêm túc cho cuộc sống vững chắc của cả hai.',
    blindSpotVi: 'Dễ mang tư duy "điều hành" vào tình yêu hoặc đặt công việc lên trước cảm xúc nếu thiếu cân bằng.',
    idealPartnerHintVi: 'Hợp người tinh tế dung hòa (2, 6), vững vàng đồng điệu mục tiêu (4) hoặc lạc quan tiếp lửa (3).',
  },
  '9': {
    key: '9',
    styleTitleVi: 'Người Yêu Bao Dung & Giàu Lý Tưởng',
    emotionalNeedVi: 'Cần sự đồng điệu về giá trị sống, lòng nhân hậu và cảm giác tình yêu hướng tới điều tốt đẹp lớn hơn.',
    strengthsVi: 'Rộng lượng, giàu cảm xúc, biết tha thứ và yêu bằng sự chân thành không tính toán vụn vặt.',
    blindSpotVi: 'Dễ kỳ vọng lý tưởng hóa người yêu hoặc khó buông bỏ những tổn thương cũ từ quá khứ.',
    idealPartnerHintVi: 'Hợp người chủ động rõ ràng (1), giàu tình cảm gia đình (6) hoặc cùng chiều sâu sáng tạo (3, 5).',
  },
  '10': {
    key: '10',
    styleTitleVi: 'Người Yêu Linh Hoạt & Truyền Năng Lượng',
    emotionalNeedVi: 'Cần sự tự do tích cực, đối thoại cởi mở và một mối quan hệ năng động cùng nhau tiến lên.',
    strengthsVi: 'Vui vẻ, chủ động, dễ thích nghi với tính cách người yêu và nhanh chóng hóa giải không khí căng thẳng.',
    blindSpotVi: 'Đôi khi thiếu kiên nhẫn với những vấn đề cảm xúc cần thời gian lắng nghe chậm rãi.',
    idealPartnerHintVi: 'Hợp người tinh tế cân bằng (2, 6), sáng tạo đồng nhịp (3, 5) hoặc chung chí hướng (9).',
  },
  '11': {
    key: '11',
    styleTitleVi: 'Người Yêu Giàu Trực Giác & Cảm Xúc Sâu',
    emotionalNeedVi: 'Cần kết nối tâm hồn chân thật, sự bình yên cảm xúc và người hiểu được độ nhạy cảm tinh tế của mình.',
    strengthsVi: 'Thấu cảm sâu sắc, lãng mạn, giàu cảm hứng tinh thần và thường nhìn thấy phiên bản tốt đẹp nhất ở người thương.',
    blindSpotVi: 'Dễ hấp thụ tâm trạng tiêu cực của đối phương hoặc kỳ vọng quá cao gây áp lực vô hình cho cả hai.',
    idealPartnerHintVi: 'Hợp người vững chãi tiếp đất (4, 6), tinh tế đồng cảm (2) hoặc cởi mở chia sẻ chiều sâu (7, 9).',
  },
  '22': {
    key: '22',
    styleTitleVi: 'Người Yêu Tầm Nhìn & Kiến Tạo Bền Vững',
    emotionalNeedVi: 'Cần một người bạn đời đáng tin cậy, cùng tôn trọng mục tiêu lớn và biết chia sẻ trách nhiệm đời thực.',
    strengthsVi: 'Nghiêm túc, bền bỉ, biết biến lời hứa thành hành động cụ thể và xây dựng tương lai vững vàng.',
    blindSpotVi: 'Dễ tự gánh quá nhiều áp lực dẫn đến căng thẳng, quên dành thời gian thư giãn giản dị bên người yêu.',
    idealPartnerHintVi: 'Hợp người ấm áp biết chăm sóc (2, 6), thực tế đồng hành (4, 8) hoặc mang lại niềm vui nhẹ nhàng (3).',
  },
  '33': {
    key: '33',
    styleTitleVi: 'Người Yêu Chữa Lành & Giàu Lòng Trắc Ẩn',
    emotionalNeedVi: 'Cần tình yêu chân thành, không phán xét, có sự sẻ chia cân bằng cả cho đi lẫn đón nhận.',
    strengthsVi: 'Ấm áp, kiên nhẫn lắng nghe, mang lại cảm giác an toàn và nâng đỡ tinh thần rất lớn cho đối phương.',
    blindSpotVi: 'Dễ tự đặt vai trò "người cứu rỗi" trong tình yêu, quên chăm sóc cảm xúc và ranh giới của chính mình.',
    idealPartnerHintVi: 'Hợp người biết trân trọng và chủ động chăm sóc lại bạn (4, 6, 8) hoặc đồng điệu cảm xúc (2, 9).',
  },
};

export function getLoveProfile(value: number | string): LoveNumberProfile {
  const key = String(value).replace('/4', '');
  return LOVE_PROFILES[key] ?? LOVE_PROFILES['1'];
}

export const PERSONAL_YEAR_LOVE: Record<number, string> = {
  1: 'Năm Khởi Đầu: Thuận lợi làm mới hình ảnh cá nhân, chủ động mở lòng hoặc thiết lập lại cách yêu lành mạnh hơn.',
  2: 'Năm Kết Nối & Lắng Nghe: Rất đẹp cho tình cảm, sự dịu dàng, hàn gắn hiểu lầm và xây dựng sự gắn bó sâu sắc.',
  3: 'Năm Lãng Mạn & Giao Tiếp: Đầy sức hút xã hội, dễ gặp kết nối vui vẻ mới hoặc hâm nóng tình yêu bằng trải nghiệm chung.',
  4: 'Năm Củng Cố Nền Tảng: Ưu tiên sự rõ ràng, cam kết thực tế và cùng nhau xây dựng kế hoạch sống/tài chính ổn định.',
  5: 'Năm Đổi Mới & Tự Do: Cần thêm không gian thở và sự mới mẻ; các cặp đôi nên cùng du lịch/thử điều mới để tránh nhàm chán.',
  6: 'Năm Tổ Ấm & Trách Nhiệm: Một trong những năm vượng tình duyên, gia đình, đính ước và chăm sóc nhau sâu sắc nhất.',
  7: 'Năm Chiêm Nghiệm Nội Tâm: Cần nhiều khoảng lặng hiểu rõ bản thân hơn; tránh vội vàng, ưu tiên đối thoại chân thật sâu sắc.',
  8: 'Năm Cân Bằng Quyền Lực & Thực Tế: Chú ý đừng để áp lực công việc lấn át thời gian dành cho người thương; tôn trọng bình đẳng.',
  9: 'Năm Thanh Lọc & Chín Muồi: Khép lại các kỳ vọng/mô thức cũ không còn phù hợp để mở cánh cửa cho một chương tình cảm lành mạnh hơn.',
};

/**
 * Traditional Cheiro / Chaldean Planetary Compatibility Matrix (1..9).
 * Returns 'friendly' | 'neutral' | 'challenging'.
 */
export const CHALDEAN_PLANET_RELATIONS: Record<
  number,
  { friendly: number[]; challenging: number[]; neutral: number[] }
> = {
  1: { friendly: [1, 2, 3, 5, 6, 9], challenging: [8], neutral: [4, 7] },
  2: { friendly: [1, 2, 3, 5], challenging: [4, 8, 9], neutral: [6, 7] },
  3: { friendly: [1, 2, 3, 5, 7], challenging: [6], neutral: [4, 8, 9] },
  4: { friendly: [1, 5, 6, 7], challenging: [2, 9], neutral: [3, 4, 8] },
  5: { friendly: [1, 2, 3, 5, 6], challenging: [], neutral: [4, 7, 8, 9] },
  6: { friendly: [1, 5, 6, 7], challenging: [3], neutral: [2, 8, 9] },
  7: { friendly: [1, 3, 4, 5, 6], challenging: [8, 9], neutral: [2, 7] },
  8: { friendly: [3, 5, 6, 7], challenging: [1, 2], neutral: [4, 8, 9] },
  9: { friendly: [1, 3, 5, 9], challenging: [2, 4], neutral: [6, 7, 8] },
};

export const LOVE_SCIENCE_TIPS = {
  attachment: {
    titleVi: 'Thuyết Gắn Bó trong Tình Yêu (Hazan & Shaver, 1987)',
    summaryVi:
      'Nghiên cứu tâm lý học chỉ ra cách ta yêu chịu ảnh hưởng mạnh từ kiểu gắn bó (An toàn · Lo âu · Né tránh), không phải con số định mệnh — và kiểu gắn bó hoàn toàn có thể rèn luyện để trở nên An toàn hơn qua đối thoại chân thành.',
    citation: 'Hazan & Shaver (1987), Journal of Personality and Social Psychology',
  },
  gottman: {
    titleVi: '4 Kỵ Sĩ Cần Tránh Khi Tranh Luận (John Gottman)',
    summaryVi:
      '40+ năm quan sát cặp đôi của Viện Gottman cho thấy 4 kiểu giao tiếp bào mòn tình yêu mạnh nhất là: (1) Chỉ trích nhân cách, (2) Khinh miệt/mỉa mai, (3) Phòng thủ đổ lỗi, và (4) Im lặng cắt đứt kết nối. Thay bằng góp ý nhẹ nhàng và biết tạm nghỉ 20 phút khi nóng giận.',
    citation: 'Gottman (1994), Why Marriages Succeed or Fail; The Sound Relationship House',
  },
};
