/**
 * Single configuration file for Bit-Numerology site metadata & static QR Donate.
 */
export const SITE_CONFIG = {
  siteName: 'Bit-Numerology',
  siteTagline: 'Thần Số Học 3 Hệ • 100% Chạy Trên Máy Bạn • Miễn Phí Mãi Mãi',
  siteUrl: 'bit-numerology.longme.workers.dev',
  repoUrl: 'https://github.com/longme179/Bit-Numerology',
  donate: {
    buttonLabel: 'Mời cà phê',
    title: 'Ủng Hộ Tác Giả Duy Trì Web',
    qrImagePath: './donate-qr.png',
    qrDownloadFilename: 'bit-numerology-vietqr-mbbank.png',
    bankName: 'MBBank (Ngân hàng Quân Đội)',
    accountNumber: '0779754102',
    accountHolder: 'KIM HOÀNG LONG',
    transferNote: 'Ung ho Bit-Numerology',
    commitments: [
      'Miễn phí 100% mãi mãi — không khóa tính năng trả phí',
      'Không quảng cáo rác — không pop-up làm phiền',
      'Bảo mật tuyệt đối — Họ tên & Ngày sinh không bao giờ rời khỏi máy bạn',
    ],
    message:
      'Dự án được xây dựng phi lợi nhuận bằng tâm huyết độc lập. Mọi ly cà phê ủng hộ đều dùng để duy trì tên miền và phát triển thêm tính năng mới!',
  },
} as const;
