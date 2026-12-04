# TIẾN ĐỘ HOÀN THIỆN FRONTEND VÀ TÍCH HỢP REST API – CAPSTONE UTH
*Dự án: Hệ thống Tìm kiếm Đồ Thất lạc (Lost & Found) Trường Đại học Giao thông vận tải TP.HCM (UTH)*

---

## 1. Danh sách file đã tạo mới & thay đổi

### Frontend:
- **Cấu hình & Router:**
  - `frontend/vite.config.ts`: Cấu hình path alias `@types`, `@`, Vitest config (`defineConfig` từ `vitest/config`), dev proxy sang Backend `http://localhost:8080`.
  - `frontend/tsconfig.json`: Bổ sung `@types` alias map trực tiếp tới `src/types`, đồng bộ build script.
  - `frontend/package.json`: Cập nhật build script `tsc --noEmit && vite build`.
  - `frontend/src/app/providers.tsx`: Bọc ứng dụng trong `AuthProvider`.
  - `frontend/src/app/router.tsx`: Định tuyến bảo vệ với `ProtectedRoute` cho các trang riêng tư (`/posts/new`, `/claims/:postId`, `/my-claims`, `/my-posts`, `/profile`).
  - `frontend/src/components/common/ProtectedRoute.tsx`: Component bảo vệ route yêu cầu đăng nhập.
  - `frontend/tests/setup.ts`: Thiết lập môi trường kiểm thử Vitest + jsdom + localStorage mock.

- **Types & API Client:**
  - `frontend/src/types/index.ts`: Chuẩn hóa 100% khớp DTO backend Spring Boot (`ApiResponse`, `PageResponse`, `User`, `Role`, `Post`, `Claim`, `ImageUploadResponse`, v.v.).
  - `frontend/src/services/api/apiEndpoints.ts`: Định nghĩa tập trung tất cả endpoint API (Auth, Catalog, Upload, Posts, Claims, User, Admin).
  - `frontend/src/services/api/axiosClient.ts`: Axios instance cấu hình `baseURL`, `withCredentials`, timeout, request interceptor tự động gán Bearer token, response interceptor bóc tách dữ liệu và phát sự kiện `auth:session-expired` khi nhận HTTP 401.

- **Services:**
  - `frontend/src/services/authService.ts`: Đăng nhập Google (`/api/auth/google`), lấy thông tin user hiện tại (`/api/auth/me`), đăng xuất, quản lý token/user storage.
  - `frontend/src/services/postService.ts`: Tích hợp tìm kiếm full-text, lọc 4 tiêu chí, phân trang, lấy chi tiết bài đăng, tạo mới bài đăng, cập nhật bài đăng, xóa bài, cập nhật trạng thái "Đã nhận lại", upload tối đa 3 ảnh (<= 5MB), lấy danh mục & địa điểm UTH.
  - `frontend/src/services/claimService.ts`: Gửi yêu cầu xác minh nhận lại đồ (`/api/posts/{postId}/claims`), xem danh sách yêu cầu của tôi (`/api/claims/me`), xem các yêu cầu theo bài đăng (`/api/posts/{postId}/claims`), duyệt/từ chối claim (`/api/claims/{claimId}`).
  - `frontend/src/services/userService.ts`: Xem hồ sơ (`GET /api/profile`), cập nhật hồ sơ (`PUT /api/profile`).
  - `frontend/src/services/adminService.ts`: Thống kê dashboard (`/api/admin/dashboard`), danh sách bài chờ duyệt (`/api/admin/posts/pending`), duyệt/từ chối bài (`/api/admin/posts/{id}/moderation`), danh sách người dùng (`/api/admin/users`), khóa/mở khóa tài khoản (`/api/admin/users/{id}/status`).
  - `frontend/src/services/__tests__/services.test.ts`: Bộ kiểm thử unit tests cho `authService` và `apiEndpoints`.

- **Authentication & State Management:**
  - `frontend/src/contexts/AuthContext.tsx`: Quản lý trạng thái xác thực người dùng tập trung, phân quyền `isAdmin` (`ADMIN`, `SECURITY`, `SAC`), tự động bắt sự kiện hết hạn phiên để logout an toàn.
  - `frontend/src/hooks/useAuth.ts`: Custom hook sử dụng AuthContext.
  - `frontend/src/layouts/AuthLayout.tsx` & `frontend/src/layouts/AdminLayout.tsx`: Sử dụng `useAuth()`, kiểm tra role và tự động chuyển hướng.
  - `frontend/src/components/common/Header/Header.tsx`: Xóa bỏ hoàn toàn `MOCK_USER`, hiển thị avatar thật, tên người dùng thật, nhãn role thật và nút đăng xuất.
  - `frontend/src/pages/LoginPage.tsx` & `LoginPage.module.css`: Đăng nhập Google qua Google Identity Services SDK + form nhập token kiểm thử môi trường dev/staging.

- **Giao diện người dùng & Nghiệp vụ:**
  - `frontend/src/pages/HomePage.tsx`: Hiển thị bài đăng mới nhất từ API `postService.getPosts({ size: 6, sortBy: 'NEWEST' })`, số liệu thống kê thật.
  - `frontend/src/pages/PostsPage.tsx`: Kết nối API tìm kiếm, lọc theo loại (LOST/FOUND), danh mục, vị trí UTH, thời gian, debounce tìm kiếm, phân trang và sắp xếp.
  - `frontend/src/pages/PostDetailPage.tsx`: Xem chi tiết bài đăng từ API thật, slide ảnh + lightbox phóng to ảnh, kiểm tra quyền tác giả để hiển thị nút đánh dấu "Đã nhận lại" hoặc nút "Gửi yêu cầu nhận lại đồ (Claim)".
  - `frontend/src/pages/PostNewPage.tsx`: Form tạo tin nhanh < 2 phút, tải danh mục và địa điểm thật từ API, upload tối đa 3 ảnh (<= 5MB, multipart/form-data), thu hồi Object URL tránh rò rỉ bộ nhớ, cảnh báo bảo mật khi đăng giấy tờ CCCD/thẻ ngân hàng.
  - `frontend/src/pages/MyPostsPage.tsx`: Danh sách bài đăng của tôi lấy từ API, lọc theo tab, chức năng sửa bài đăng, xóa bài đăng (có modal xác nhận), đánh dấu "Đã nhận lại" cập nhật trạng thái thời gian thực.
  - `frontend/src/pages/ClaimPage.tsx` & `ClaimPage.module.css`: Gửi yêu cầu xác minh nhận lại đồ kèm mô tả nhận dạng chi tiết, SĐT liên hệ và hình ảnh minh chứng.
  - `frontend/src/pages/MyClaimsPage.tsx` & `MyClaimsPage.module.css`: Theo dõi trạng thái các yêu cầu Claim của tôi (PENDING, ACCEPTED, REJECTED) kèm ghi chú phản hồi.
  - `frontend/src/pages/ProfilePage.tsx` & `ProfilePage.module.css`: Xem và chỉnh sửa hồ sơ cá nhân (Họ tên, SĐT, MSSV, Email).
  - `frontend/src/pages/admin/AdminDashboardPage.tsx`: Thống kê tổng quan hệ thống (bài đăng, chờ duyệt, đã trao trả, người dùng).
  - `frontend/src/pages/admin/AdminPostsPage.tsx`: Kiểm duyệt bài đăng (Phê duyệt hoặc từ chối kèm lý do).
  - `frontend/src/pages/admin/AdminClaimsPage.tsx`: Tra cứu và duyệt/từ chối các yêu cầu Claim gửi tới bài viết.
  - `frontend/src/pages/admin/AdminUsersPage.tsx`: Quản lý danh sách người dùng, phân quyền và khóa/mở khóa tài khoản.

---

## 2. Các chức năng đã hoàn thành

1. **Chuẩn hóa API Client & Type Safety:**
   - Hoàn tất Axios instance tập trung với Request/Response Interceptor, xử lý mã lỗi HTTP 400, 401, 403, 404, 409, 500.
   - Thống nhất cấu trúc `ApiResponse<T>` (`code`, `message`, `result`, `timestamp`).
   - Xóa bỏ toàn bộ dữ liệu giả `MOCK_USER` và mock localStorage stubs.

2. **Authentication & Authorization:**
   - Đăng nhập Google qua ID Token, lưu JWT vào storage, xác thực phiên làm việc.
   - Phân quyền chặt chẽ theo Role (`STUDENT`, `STAFF`, `ADMIN`, `SECURITY`, `SAC`).
   - Bảo vệ toàn bộ trang người dùng bằng `ProtectedRoute` và trang quản trị bằng `AdminLayout`.

3. **Nghiệp vụ Quản lý Bài đăng (Posts):**
   - Danh sách bài đăng hiển thị card-based view với nhãn đỏ "Mất đồ" và nhãn xanh "Nhặt được".
   - Tìm kiếm full-text có debounce, kết hợp bộ lọc đa năng (loại, danh mục, vị trí, thời gian), sắp xếp và phân trang.
   - Tạo bài đăng mới tối ưu mobile, upload tối đa 3 ảnh (<= 5MB), cảnh báo CCCD/thẻ ngân hàng.
   - Chỉnh sửa bài đăng, xóa bài đăng có modal xác nhận, đánh dấu "Đã nhận lại".

4. **Nghiệp vụ Xác minh Nhận đồ (Claims):**
   - Gửi yêu cầu claim từ trang chi tiết bài đăng kèm mô tả nhận dạng và ảnh minh chứng.
   - Quản lý danh sách yêu cầu cá nhân với trạng thái cập nhật từ server (PENDING, ACCEPTED, REJECTED).
   - Tác giả hoặc Admin có thể duyệt/từ chối yêu cầu và mở khóa thông tin liên lạc.

5. **Hồ sơ Cá nhân & Quản trị Hệ thống (Profile & Admin):**
   - Cập nhật thông tin tài khoản cá nhân.
   - Bảng điều khiển admin thống kê thời gian thực.
   - Kiểm duyệt bài viết và quản lý trạng thái tài khoản người dùng.

---

## 3. Kết quả Kiểm thử & Build thực tế

- **Unit Test:**
  - Framework: Vitest + jsdom + testing-library
  - Lệnh chạy: `npm.cmd run test -- --run`
  - Kết quả: **4/4 tests passed (100% PASS)**
- **Type Check & Production Build:**
  - Lệnh chạy: `npm.cmd run build` (`tsc --noEmit && vite build`)
  - Kết quả: **Compile 0 lỗi, bundle thành công toàn bộ 139 modules trong 1.61 giây.**

---

## 4. Lỗi còn tồn tại & Lưu ý
- Không còn lỗi compile hay runtime chặn ở Frontend.
- Khi triển khai môi trường production, chỉ cần cung cấp biến môi trường `VITE_API_BASE_URL` và `VITE_GOOGLE_CLIENT_ID` trong file `.env`.
