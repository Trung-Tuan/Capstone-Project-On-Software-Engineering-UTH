import { DEFAULT_CATEGORIES, DEFAULT_LOCATIONS } from '@constants/index';
import type { ClaimRequest, Post, User } from '@/types';

// Clean inline SVG illustrations for seeded item cards (zero broken external image URLs)
function makeItemIllustration(bg: string, accent: string, title: string, subtitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#ffffff"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" fill="url(#g)"/>
    <circle cx="670" cy="95" r="130" fill="${accent}" fill-opacity="0.08"/>
    <circle cx="110" cy="440" r="150" fill="${accent}" fill-opacity="0.06"/>
    <rect x="260" y="135" width="280" height="190" rx="22" fill="#ffffff" stroke="${accent}" stroke-opacity="0.3" stroke-width="2"/>
    <rect x="292" y="170" width="96" height="16" rx="8" fill="${accent}" fill-opacity="0.22"/>
    <rect x="292" y="204" width="216" height="12" rx="6" fill="#cbd5e1"/>
    <rect x="292" y="228" width="170" height="12" rx="6" fill="#e2e8f0"/>
    <rect x="292" y="264" width="120" height="32" rx="16" fill="${accent}"/>
    <text x="352" y="285" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#ffffff">UTH CLFS</text>
    <text x="400" y="382" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#0f172a">${title}</text>
    <text x="400" y="414" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#475569">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const DEMO_USERS: User[] = [
  {
    userId: 1,
    email: '2251120001@ut.edu.vn',
    fullName: 'Đào Trung Tuấn',
    studentId: '2251120001',
    phoneNumber: '0901234567',
    role: 'STUDENT',
    status: 'ACTIVE',
  },
  {
    userId: 2,
    email: '2251120042@ut.edu.vn',
    fullName: 'Trần Quốc Việt',
    studentId: '2251120042',
    phoneNumber: '0918765432',
    role: 'STUDENT',
    status: 'ACTIVE',
  },
  {
    userId: 3,
    email: 'giangvien.cntt@ut.edu.vn',
    fullName: 'ThS. Lê Minh Hải',
    studentId: 'CB00215',
    phoneNumber: '0987654321',
    role: 'STAFF',
    status: 'ACTIVE',
  },
  {
    userId: 4,
    email: 'baove.cs1@ut.edu.vn',
    fullName: 'Nguyễn Văn Hùng (Đội Bảo vệ)',
    studentId: 'BV00012',
    phoneNumber: '02838991373',
    role: 'SECURITY',
    status: 'ACTIVE',
  },
  {
    userId: 5,
    email: 'ctsv@ut.edu.vn',
    fullName: 'Phạm Thị Lan (Phòng CTSV)',
    studentId: 'SAC0005',
    phoneNumber: '02838992862',
    role: 'SAC',
    status: 'ACTIVE',
  },
  {
    userId: 6,
    email: 'admin@ut.edu.vn',
    fullName: 'Quản trị viên Hệ thống UTH',
    studentId: 'ADM0001',
    phoneNumber: '0900000001',
    role: 'ADMIN',
    status: 'ACTIVE',
  },
  {
    userId: 7,
    email: '2251129999@ut.edu.vn',
    fullName: 'Tài khoản Vi phạm (Spam)',
    studentId: '2251129999',
    phoneNumber: '0909999999',
    role: 'STUDENT',
    status: 'LOCKED',
  },
];

const cat = (id: number) => DEFAULT_CATEGORIES.find((c) => c.categoryId === id) ?? DEFAULT_CATEGORIES[0];
const loc = (buildingSubstr: string, roomZone: string) =>
  DEFAULT_LOCATIONS.find(
    (l) => l.buildingName.includes(buildingSubstr) && l.roomZone === roomZone,
  ) ?? DEFAULT_LOCATIONS[0];
const pubAuthor = (u: User) => ({
  userId: u.userId,
  fullName: u.fullName,
  email: u.email,
  studentId: u.studentId,
  role: u.role,
});

export const INITIAL_DEMO_POSTS: Post[] = [
  {
    postId: 101,
    title: 'Nhặt được tai nghe AirPods Pro 2 vỏ silicon xanh ngọc',
    itemType: 'FOUND',
    description:
      'Mình nhặt được hộp tai nghe AirPods Pro 2 rơi dưới gầm bàn dãy thứ 2 sau ca học sáng. Có gắn móc khóa nhỏ đặc biệt (xin giữ kín đặc điểm để chủ nhân xác minh khi gửi Claim).',
    incidentDate: '2026-12-02T09:30:00',
    status: 'APPROVED',
    createdAt: '2026-12-02T10:05:00',
    category: cat(1),
    location: loc('Tòa B', 'Phòng B101'),
    author: pubAuthor(DEMO_USERS[1]),
    images: [
      {
        imageId: 1,
        imageUrl: makeItemIllustration('#ecfdf5', '#059669', 'AirPods Pro 2', 'Nhặt được tại Phòng B101 • Võ Oanh'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#ecfdf5', '#059669', 'AirPods Pro 2', 'Nhặt được tại Phòng B101 • Võ Oanh'),
    ],
  },
  {
    postId: 102,
    title: 'Làm rơi ví da màu nâu có thẻ sinh viên UTH & thẻ giữ xe',
    itemType: 'LOST',
    description:
      'Khoảng 11h45 trưa mình di chuyển từ Nhà ăn ra Bãi giữ xe Cơ sở Võ Oanh có làm rơi một chiếc ví da màu nâu dáng ngang. Bên trong có thẻ sinh viên UTH, thẻ ngân hàng và một ít tiền mặt. Ai nhặt được xin liên hệ giúp mình.',
    incidentDate: '2026-12-02T11:45:00',
    status: 'APPROVED',
    createdAt: '2026-12-02T12:20:00',
    category: cat(3),
    location: loc('UTH-01 (Võ Oanh) • Khu tiện ích', 'Nhà ăn'),
    author: pubAuthor(DEMO_USERS[0]),
    images: [
      {
        imageId: 2,
        imageUrl: makeItemIllustration('#fef2f2', '#e51923', 'Ví da màu nâu', 'Báo mất tại Nhà ăn • Võ Oanh'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#fef2f2', '#e51923', 'Ví da màu nâu', 'Báo mất tại Nhà ăn • Võ Oanh'),
    ],
  },
  {
    postId: 103,
    title: '[Lưu kho trường] Laptop Dell XPS 13 kèm túi chống sốc xám',
    itemType: 'FOUND',
    description:
      'Sinh viên nhặt được tại Thư viện Võ Oanh và đã bàn giao trực tiếp về Khu tiếp sinh viên (Tầng 1 Tòa A). Chủ nhân vui lòng gửi yêu cầu nhận đồ mô tả sticker mặt lưng và hình nền màn hình khóa hoặc mang thẻ SV đến đối chiếu.',
    incidentDate: '2026-12-01T16:15:00',
    status: 'APPROVED',
    createdAt: '2026-12-01T16:40:00',
    isStoragePost: true,
    handoverBy: 'Lê Minh Khoa (2251120188)',
    handoverCode: 'BB-UTH-20261201-01',
    category: cat(1),
    location: loc('Tòa A', 'Khu tiếp sinh viên'),
    author: pubAuthor(DEMO_USERS[3]),
    images: [
      {
        imageId: 3,
        imageUrl: makeItemIllustration('#effafa', '#007b83', 'Laptop Dell XPS 13', 'Lưu giữ tại Khu tiếp sinh viên • Tòa A'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#effafa', '#007b83', 'Laptop Dell XPS 13', 'Lưu giữ tại Khu tiếp sinh viên • Tòa A'),
    ],
  },
  {
    postId: 104,
    title: 'Nhặt được chùm chìa khóa xe Honda + thẻ từ chung cư',
    itemType: 'FOUND',
    description:
      'Chùm chìa khóa gồm 1 chìa khóa cơ Honda và 1 thẻ từ tròn rơi gần lối ra Bãi giữ xe cơ sở Võ Oanh. Mình đang giữ hộ, bạn nào bị rơi gửi mô tả màu móc khóa để nhận lại nhé.',
    incidentDate: '2026-12-01T17:10:00',
    status: 'APPROVED',
    createdAt: '2026-12-01T17:25:00',
    category: cat(4),
    location: loc('UTH-01 (Võ Oanh) • Khu tiện ích', 'Bãi giữ xe'),
    author: pubAuthor(DEMO_USERS[2]),
    images: [
      {
        imageId: 4,
        imageUrl: makeItemIllustration('#ecfdf5', '#059669', 'Chùm chìa khóa xe', 'Nhặt được tại Bãi giữ xe • Võ Oanh'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#ecfdf5', '#059669', 'Chùm chìa khóa xe', 'Nhặt được tại Bãi giữ xe • Võ Oanh'),
    ],
  },
  {
    postId: 105,
    title: 'Thất lạc Balo đen đựng giáo trình Công nghệ Phần mềm & bình giữ nhiệt',
    itemType: 'LOST',
    description:
      'Mình để quên balo vải dù màu đen ở hàng ghế cuối Phòng B205 sau giờ thực hành chiều thứ Hai. Trong balo có sổ tay ghi chép và bình giữ nhiệt inox.',
    incidentDate: '2026-11-30T15:50:00',
    status: 'APPROVED',
    createdAt: '2026-11-30T18:10:00',
    category: cat(5),
    location: loc('Tòa B', 'Phòng B205'),
    author: pubAuthor(DEMO_USERS[0]),
    images: [
      {
        imageId: 5,
        imageUrl: makeItemIllustration('#fef2f2', '#e51923', 'Balo đen + Giáo trình', 'Báo mất tại Phòng B205 • Tòa B'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#fef2f2', '#e51923', 'Balo đen + Giáo trình', 'Báo mất tại Phòng B205 • Tòa B'),
    ],
  },
  {
    postId: 106,
    title: 'Nhặt được thẻ sinh viên và giấy đăng ký xe (đã che thông tin)',
    itemType: 'FOUND',
    description:
      'Mình nhặt được túi đựng thẻ màu trong suốt gần Sảnh chung Tòa A. Vì bảo mật nên mình không đăng ảnh rõ chữ/số. Chủ nhân vui lòng gửi Claim ghi rõ họ tên và 4 số cuối MSSV để nhận lại.',
    incidentDate: '2026-11-29T08:40:00',
    status: 'CLAIMED',
    createdAt: '2026-11-29T09:00:00',
    category: cat(2),
    location: loc('Tòa A', 'Sảnh chung Tòa A'),
    author: pubAuthor(DEMO_USERS[1]),
    images: [
      {
        imageId: 6,
        imageUrl: makeItemIllustration('#eff6ff', '#0284c7', 'Giấy tờ & Thẻ SV', 'Đã xác minh chủ sở hữu • Sảnh Tòa A'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#eff6ff', '#0284c7', 'Giấy tờ & Thẻ SV', 'Đã xác minh chủ sở hữu • Sảnh Tòa A'),
    ],
  },
  {
    postId: 107,
    title: 'Báo mất máy tính Casio fx-580VN X tại Phòng C101',
    itemType: 'LOST',
    description:
      'Đã nhận lại được từ bạn cùng lớp nhặt hộ. Cảm ơn hệ thống Lost & Found UTH!',
    incidentDate: '2026-11-25T13:15:00',
    status: 'RESOLVED',
    createdAt: '2026-11-25T14:00:00',
    category: cat(1),
    location: loc('Tòa C', 'Phòng C101'),
    author: pubAuthor(DEMO_USERS[0]),
    images: [
      {
        imageId: 7,
        imageUrl: makeItemIllustration('#eff6ff', '#0284c7', 'Casio fx-580VN X', 'Đã hoàn trả thành công • Phòng C101'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#eff6ff', '#0284c7', 'Casio fx-580VN X', 'Đã hoàn trả thành công • Phòng C101'),
    ],
  },
  {
    postId: 108,
    title: 'Nhặt được sạc dự phòng Anker 10.000mAh màu trắng tại Thư viện',
    itemType: 'FOUND',
    description:
      'Sạc dự phòng cắm quên tại ổ điện bàn sát cửa sổ Thư viện cơ sở Võ Oanh, kèm dây cáp Type-C ngắn.',
    incidentDate: '2026-12-02T14:20:00',
    status: 'PENDING',
    createdAt: '2026-12-02T14:45:00',
    category: cat(1),
    location: loc('UTH-01 (Võ Oanh) • Khu tiện ích', 'Thư viện'),
    author: pubAuthor(DEMO_USERS[0]),
    images: [
      {
        imageId: 8,
        imageUrl: makeItemIllustration('#fffbeb', '#d97706', 'Sạc dự phòng Anker', 'Chờ kiểm duyệt • Thư viện Võ Oanh'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#fffbeb', '#d97706', 'Sạc dự phòng Anker', 'Chờ kiểm duyệt • Thư viện Võ Oanh'),
    ],
  },
  {
    postId: 109,
    title: 'Làm rơi thẻ giữ xe và móc khóa logo UTH ở Sân thể thao Tô Ký',
    itemType: 'LOST',
    description:
      'Tối qua tập bóng rổ xong mình làm rơi móc khóa kèm thẻ giữ xe quanh khu vực Sân thể thao cơ sở Tô Ký. Mong bạn nào nhặt được nhắn tin giúp mình.',
    incidentDate: '2026-12-01T19:00:00',
    status: 'APPROVED',
    createdAt: '2026-12-02T07:30:00',
    category: cat(6),
    location: loc('UTH-03 (Tô Ký) • Khu tiện ích', 'Sân thể thao'),
    author: pubAuthor(DEMO_USERS[1]),
    images: [],
    imageUrls: [],
  },
  {
    postId: 110,
    title: '[Lưu kho trường] Đồng hồ Casio dây kim loại nhặt tại Giảng đường 2',
    itemType: 'FOUND',
    description:
      'Đoàn Thanh niên thu nhận sau buổi tọa đàm sinh viên tại Giảng đường 2. Hiện đang bảo quản tại Khu tiếp sinh viên Tầng 1 Tòa A.',
    incidentDate: '2026-11-28T11:20:00',
    status: 'RESOLVED',
    createdAt: '2026-11-28T11:45:00',
    isStoragePost: true,
    handoverBy: 'Ban Tổ chức Hội thảo',
    handoverCode: 'BB-UTH-20261128-04',
    category: cat(8),
    location: loc('Tòa A', 'Giảng đường 2'),
    author: pubAuthor(DEMO_USERS[4]),
    images: [
      {
        imageId: 9,
        imageUrl: makeItemIllustration('#eff6ff', '#0284c7', 'Đồng hồ Casio', 'Đã hoàn trả • Giảng đường 2 Tòa A'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#eff6ff', '#0284c7', 'Đồng hồ Casio', 'Đã hoàn trả • Giảng đường 2 Tòa A'),
    ],
  },
  {
    postId: 111,
    title: 'Nhặt được áo khoác đồng phục UTH size L tại Khu ký túc xá An Khánh',
    itemType: 'FOUND',
    description:
      'Mình nhặt được áo khoác đồng phục UTH để quên trên ghế đá sân Khu ký túc xá sinh viên cơ sở An Khánh. Bạn nào đánh rơi liên hệ để nhận lại nhé.',
    incidentDate: '2026-12-02T17:15:00',
    status: 'APPROVED',
    createdAt: '2026-12-02T17:40:00',
    category: cat(7),
    location: loc('UTH-02 (An Khánh)', 'Khu ký túc xá sinh viên'),
    author: pubAuthor(DEMO_USERS[1]),
    images: [
      {
        imageId: 10,
        imageUrl: makeItemIllustration('#ecfdf5', '#059669', 'Áo khoác đồng phục UTH', 'Nhặt được tại KTX • An Khánh'),
      },
    ],
    imageUrls: [
      makeItemIllustration('#ecfdf5', '#059669', 'Áo khoác đồng phục UTH', 'Nhặt được tại KTX • An Khánh'),
    ],
  },
];

export const INITIAL_DEMO_CLAIMS: ClaimRequest[] = [
  {
    claimId: 501,
    postId: 101,
    postTitle: 'Nhặt được tai nghe AirPods Pro 2 vỏ silicon xanh ngọc',
    postItemType: 'FOUND',
    postStatus: 'APPROVED',
    postLocationLabel: 'UTH-01 (Võ Oanh) • Tòa B • Tầng 2 • Phòng B101',
    postAuthorId: 2,
    postAuthorName: DEMO_USERS[1].fullName,
    postAuthorEmail: DEMO_USERS[1].email,
    claimantUserId: 1,
    claimantName: DEMO_USERS[0].fullName,
    claimantEmail: DEMO_USERS[0].email,
    claimantStudentId: DEMO_USERS[0].studentId,
    proofDescription:
      'Tai nghe của mình có khắc chữ "TT-UTH" nhỏ mặt trước hộp sạc, bên trong tai phải có vết xước nhẹ và móc khóa silicon hình mỏ neo màu trắng.',
    proofAttachmentUrl: makeItemIllustration('#effafa', '#007b83', 'Hóa đơn Apple Store', 'Ảnh minh chứng số Serial'),
    status: 'SUBMITTED',
    escalatedToAdmin: false,
    createdAt: '2026-12-02T13:15:00',
  },
  {
    claimId: 502,
    postId: 106,
    postTitle: 'Nhặt được thẻ sinh viên và giấy đăng ký xe (đã che thông tin)',
    postItemType: 'FOUND',
    postStatus: 'CLAIMED',
    postLocationLabel: 'UTH-01 (Võ Oanh) • Tòa A • Tầng 1 • Sảnh chung Tòa A',
    postAuthorId: 2,
    postAuthorName: DEMO_USERS[1].fullName,
    postAuthorEmail: DEMO_USERS[1].email,
    postAuthorPhone: DEMO_USERS[1].phoneNumber ?? undefined,
    claimantUserId: 1,
    claimantName: DEMO_USERS[0].fullName,
    claimantEmail: DEMO_USERS[0].email,
    claimantStudentId: DEMO_USERS[0].studentId,
    claimantPhone: DEMO_USERS[0].phoneNumber ?? undefined,
    proofDescription:
      'Thẻ sinh viên mang tên Đào Trung Tuấn, 4 số cuối MSSV là 0001, giấy đăng ký xe biển số 59-S2 màu xanh đậm.',
    status: 'ACCEPTED',
    escalatedToAdmin: false,
    processedAt: '2026-11-29T11:30:00',
    createdAt: '2026-11-29T10:12:00',
  },
  {
    claimId: 503,
    postId: 103,
    postTitle: '[Lưu kho trường] Laptop Dell XPS 13 kèm túi chống sốc xám',
    postItemType: 'FOUND',
    postStatus: 'APPROVED',
    postLocationLabel: 'UTH-01 (Võ Oanh) • Tòa A • Tầng 1 • Khu tiếp sinh viên',
    postAuthorId: 4,
    postAuthorName: DEMO_USERS[3].fullName,
    postAuthorEmail: DEMO_USERS[3].email,
    claimantUserId: 2,
    claimantName: DEMO_USERS[1].fullName,
    claimantEmail: DEMO_USERS[1].email,
    claimantStudentId: DEMO_USERS[1].studentId,
    proofDescription:
      'Mặt lưng có dán sticker UTH IT Club và hình nền khóa là ảnh cầu Thủ Thiêm. Có 2 người cùng nhận máy nên xin nhờ Phòng CTSV & Bảo vệ xác minh trực tiếp.',
    status: 'SUBMITTED',
    escalatedToAdmin: true,
    escalateNote: 'Có 2 sinh viên cùng khai nhận đặc điểm tương đồng — chuyển Phòng CTSV & Đội Bảo vệ kiểm tra trực tiếp mật khẩu đăng nhập máy.',
    createdAt: '2026-12-01T18:05:00',
  },
];
