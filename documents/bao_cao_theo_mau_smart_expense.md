# BÁO CÁO ĐỒ ÁN

## XÂY DỰNG ỨNG DỤNG QUẢN LÝ CHI TIÊU CÁ NHÂN SMARTEXPENSE

| Thông tin | Nội dung |
|---|---|
| Sinh viên thực hiện | Trần Trí Dũng |
| Mã số sinh viên | 2124110076 |
| Học phần | Thực hành Lập trình Di động (THLTDD) |
| Ngày hoàn thiện báo cáo | 16/12/2026 |

> Báo cáo được biên soạn theo cấu trúc mẫu đã cung cấp, dựa trên mã nguồn hiện có trong `mobile/`, `backend/` và kết quả kiểm thử thực tế. Tên trường, lớp hành chính và giảng viên hướng dẫn không được ghi vì chưa có thông tin xác nhận.

---

## MỤC LỤC

1. [Chương 1. Tổng quan về đề tài](#chương-1-tổng-quan-về-đề-tài)
2. [Chương 2. Cơ sở lý thuyết và công nghệ](#chương-2-cơ-sở-lý-thuyết-và-công-nghệ)
3. [Chương 3. Các màn hình và trang quản lý](#chương-3-các-màn-hình-và-trang-quản-lý)
4. [Chương 4. Backend và các API](#chương-4-backend-và-các-api)
5. [Kết luận và hướng phát triển](#kết-luận-và-hướng-phát-triển)
6. [Kết quả kiểm thử](#kết-quả-kiểm-thử)
7. [Tài liệu tham khảo](#tài-liệu-tham-khảo)

---

# Chương 1. Tổng quan về đề tài

## 1.1. Tên đề tài

**Xây dựng ứng dụng quản lý chi tiêu cá nhân SmartExpense.**

## 1.2. Mô tả đề tài

SmartExpense là hệ thống quản lý tài chính cá nhân gồm ứng dụng React Native/Expo, dịch vụ REST API xây dựng bằng Laravel và website quản trị. Người dùng có thể theo dõi tiền trong nhiều ví, ghi nhận thu nhập và chi tiêu, đặt ngân sách, lập mục tiêu tiết kiệm, xem báo cáo và đồng bộ dữ liệu.

Hệ thống hỗ trợ nhiều loại tiền tệ. Mỗi giao dịch lưu số tiền theo tiền tệ của ví và tỷ giá tại thời điểm ghi nhận, để báo cáo có thể quy đổi về tiền tệ chính mà không phải dùng tỷ giá hiện tại để viết lại lịch sử.

Ứng dụng có chế độ lưu dữ liệu cục bộ khi mất kết nối. Trên thiết bị di động, dữ liệu ngoại tuyến được lưu bằng Expo SQLite; trên web, một phần dữ liệu cục bộ được lưu trong `localStorage`. Các thao tác đang chờ được đưa vào hàng đợi để đồng bộ khi kết nối trở lại.

## 1.3. Lý do chọn đề tài

Người dùng thường có tiền mặt, tài khoản ngân hàng, ví điện tử và có thể phát sinh giao dịch bằng ngoại tệ. Việc ghi chép thủ công khiến số dư khó đối soát, khó theo dõi mức chi theo tháng và dễ bỏ sót khoản thu/chi. Một ứng dụng hoạt động trên điện thoại, có báo cáo tập trung và hỗ trợ ghi chép khi mất mạng giúp việc quản lý thuận tiện hơn.

Đề tài cũng tạo cơ hội áp dụng kiến thức lập trình di động, thiết kế API, cơ sở dữ liệu quan hệ, xác thực, phân quyền và kiểm thử phần mềm trong một sản phẩm có luồng nghiệp vụ xuyên suốt.

## 1.4. Mục tiêu

- Xây dựng ứng dụng đa nền tảng bằng React Native và Expo.
- Xây dựng API để ứng dụng trao đổi dữ liệu với máy chủ Laravel.
- Quản lý ví, giao dịch thu/chi, danh mục và số dư có kiểm soát.
- Hỗ trợ ngân sách, mục tiêu tiết kiệm, giao dịch định kỳ và báo cáo.
- Hỗ trợ đa tiền tệ và lưu tỷ giá lịch sử của giao dịch.
- Bổ sung cơ chế lưu cục bộ và đồng bộ thao tác ngoại tuyến.
- Xây dựng website quản trị cho các tác vụ vận hành hệ thống.
- Kiểm tra các luồng chính bằng kiểm thử tự động.

## 1.5. Phạm vi và đối tượng sử dụng

### Người dùng cá nhân

Sử dụng ứng dụng để quản lý hồ sơ, ví, thu nhập, chi tiêu, chuyển tiền nội bộ, ngân sách, mục tiêu tiết kiệm, giao dịch định kỳ, thông báo và báo cáo.

### Quản trị viên

Sử dụng website quản trị để xem thống kê, quản lý trạng thái người dùng, danh mục hệ thống, tiền tệ, tỷ giá, cài đặt và nhật ký hoạt động. Màn hình kiểm toán giao dịch cho phép tra cứu, không phải nơi sửa giao dịch cá nhân.

### Phạm vi không bao gồm

- Không kết nối trực tiếp với ngân hàng để lấy số dư hoặc giao dịch thật.
- Không thực hiện thanh toán hoặc chuyển tiền thật qua ngân hàng.
- Lãi suất tiền gửi trong ứng dụng là giá trị ước tính phục vụ minh họa, không thay thế thông tin xác nhận từ ngân hàng.

---

# Chương 2. Cơ sở lý thuyết và công nghệ

## 2.1. Ngôn ngữ và nền tảng

| Thành phần | Công nghệ xác nhận trong dự án | Vai trò |
|---|---|---|
| Ứng dụng | React Native 0.76.5, React 18, Expo SDK 52 | Xây dựng ứng dụng di động và bản web |
| Ngôn ngữ ứng dụng | TypeScript | Kiểm tra kiểu dữ liệu cho mã ứng dụng |
| Điều hướng | Expo Router 4 | Ánh xạ cấu trúc tệp trong `mobile/app/` thành các route |
| Kết xuất web | React Native Web | Chạy giao diện React Native trên trình duyệt |
| Giao diện | React Native Paper | Thành phần giao diện ứng dụng |
| Quản lý trạng thái | Zustand | Lưu trạng thái đăng nhập và dữ liệu nghiệp vụ phía ứng dụng |
| Gọi API | Axios | Gửi yêu cầu HTTP đến backend |
| Lưu trữ ngoại tuyến | Expo SQLite; `localStorage` trên web | Lưu bản sao dữ liệu và hàng đợi đồng bộ cục bộ |
| Backend | PHP 8.2+, Laravel 12 | Xử lý API, nghiệp vụ và website quản trị |
| Xác thực API | Laravel Sanctum | Xác thực yêu cầu API bằng token |
| Cơ sở dữ liệu máy chủ | MySQL | Lưu dữ liệu tài khoản và nghiệp vụ |

## 2.2. Cơ sở dữ liệu và dữ liệu tài chính

Các thực thể nghiệp vụ chính gồm:

- **users, roles, user_roles:** tài khoản và vai trò.
- **user_settings, user_devices:** tùy chọn cá nhân và thiết bị đăng nhập.
- **currencies, exchange_rates:** tiền tệ và tỷ giá.
- **wallets:** ví và số dư.
- **categories:** danh mục thu/chi.
- **transactions, transaction_images:** giao dịch và ảnh chứng từ.
- **wallet_transfers:** chuyển tiền giữa các ví.
- **budgets, budget_categories:** ngân sách và hạn mức theo danh mục.
- **savings_goals, savings_contributions:** mục tiêu tiết kiệm và khoản đóng góp.
- **recurring_transactions:** cấu hình giao dịch định kỳ.
- **notifications:** thông báo.
- **sync_logs:** kết quả và xung đột đồng bộ.
- **admin_logs, system_settings:** nhật ký quản trị và cài đặt hệ thống.

Số dư và số tiền giao dịch được lưu dưới dạng số thập phân trong cơ sở dữ liệu, không dùng số thực nhị phân cho phép tính tiền. Trong lược đồ hiện tại, số dư ví và số tiền giao dịch dùng `DECIMAL(19,4)`, tỷ giá giao dịch dùng `DECIMAL(19,8)`.

## 2.3. Các nguyên lý nghiệp vụ chính

### Ghi nhận thu và chi

Khi tạo giao dịch thu, hệ thống cộng số tiền vào số dư ví được chọn. Khi tạo giao dịch chi, hệ thống trừ số tiền khỏi ví. Backend kiểm tra quyền sở hữu ví, danh mục và dữ liệu đầu vào; cập nhật giao dịch và số dư trong một transaction cơ sở dữ liệu.

### Chuyển tiền giữa các ví

Chuyển tiền là nghiệp vụ riêng, không được tính là thu nhập hoặc chi tiêu. Ví nguồn bị trừ số tiền chuyển và phí (nếu có); ví đích nhận số tiền sau quy đổi theo tỷ giá được ghi lại cho lần chuyển.

### Ngoại tuyến và đồng bộ

Ứng dụng lưu các thao tác cần đồng bộ vào hàng đợi. `UUID` giúp nhận diện bản ghi; `idempotency_key` giúp máy chủ nhận biết yêu cầu được gửi lại; trường phiên bản được dùng để phát hiện một số xung đột khi cập nhật hoặc xóa.

### Lãi tiền gửi ước tính

Các ví ngân hàng VND có thể có cấu hình lãi suất minh họa. Tác vụ `wallets:accrue-interest` được lập lịch chạy hằng ngày; phần lãi được tính theo ngày và được ghi nhận thành giao dịch thu vào cuối tháng. Mức lãi cấu hình trong dữ liệu mẫu không phải cam kết hoặc xác nhận lãi suất của ngân hàng.

## 2.4. Kiến trúc tổng thể

```mermaid
flowchart LR
    U[Người dùng] --> M[React Native / Expo]
    A[Quản trị viên] --> W[Website Admin Laravel]
    M -->|REST API /api/v1| B[Laravel 12 API]
    W --> B
    B --> D[(MySQL)]
    M --> L[(Expo SQLite trên thiết bị)]
    M --> LS[(localStorage trên web)]
    L -->|Hàng đợi đồng bộ| B
    LS -->|Hàng đợi đồng bộ| B
```

---

# Chương 3. Các màn hình và trang quản lý

## 3.1. Ứng dụng người dùng

Các đường dẫn sau được Expo Router sinh từ cấu trúc tệp trong `mobile/app/`. Các nhóm thư mục trong dấu ngoặc đơn như `(tabs)` là nhóm điều hướng và được lược bỏ khỏi URL trình duyệt.

| Nhóm chức năng | URL thực tế | Tệp màn hình | Mục đích |
|---|---|---|---|
| Xác thực | `/login`, `/register`, `/forgot-password` | `mobile/app/(auth)/` | Đăng nhập, đăng ký và khôi phục mật khẩu |
| Tổng quan | `/` | `mobile/app/(tabs)/index.tsx` | Xem tài sản, thu/chi, ví và giao dịch gần đây |
| Ví | `/wallets`, `/wallet/add`, `/wallet/[id]` | `mobile/app/(tabs)/wallets.tsx`, `mobile/app/wallet/` | Xem, thêm và xem chi tiết ví |
| Giao dịch | `/transactions`, `/transaction/add-income`, `/transaction/add-expense`, `/transaction/[id]`, `/transaction/edit/[id]` | `mobile/app/(tabs)/transactions.tsx`, `mobile/app/transaction/` | Tra cứu, tạo, xem và cập nhật giao dịch |
| Chuyển ví | `/wallet/transfer` | `mobile/app/wallet/transfer.tsx` | Chuyển tiền nội bộ giữa các ví |
| Ngân sách | `/budget`, `/budget/create`, `/budget/[id]` | `mobile/app/(tabs)/budget.tsx`, `mobile/app/budget/` | Theo dõi và quản lý ngân sách |
| Tiết kiệm | `/savings`, `/savings/create`, `/savings/[id]` | `mobile/app/savings/` | Tạo mục tiêu và quản lý đóng góp |
| Thống kê | `/statistics`, `/report/monthly` | `mobile/app/(tabs)/statistics.tsx`, `mobile/app/report/monthly.tsx` | Xem thống kê và báo cáo tháng |
| Danh mục | `/category`, `/category/form` | `mobile/app/category/` | Xem và quản lý danh mục cá nhân |
| Cài đặt | `/settings`, `/settings/currencies`, `/settings/exchange-rates`, `/settings/recurring`, `/settings/sync-status` | `mobile/app/settings/` | Cài đặt, tỷ giá, giao dịch định kỳ và trạng thái đồng bộ |
| Thông báo | `/notifications` | `mobile/app/notifications.tsx` | Xem và xử lý thông báo |
| Cá nhân | `/profile` | `mobile/app/(tabs)/profile.tsx` | Hồ sơ và tùy chọn người dùng |

Ví dụ: route `http://localhost:8081/transaction/add-expense` tương ứng màn hình trong `mobile/app/transaction/add-expense.tsx`.

## 3.2. Website quản trị

Các route quản trị được khai báo trong `backend/routes/web.php`. Những route quản lý yêu cầu đăng nhập, tài khoản đang hoạt động và quyền quản trị.

| Trang | Route | Chức năng |
|---|---|---|
| Đăng nhập quản trị | `/admin/login` | Xác thực quản trị viên |
| Bảng điều khiển | `/admin/dashboard` | Xem chỉ số tổng quan |
| Người dùng | `/admin/users` | Tra cứu người dùng |
| Chi tiết người dùng | `/admin/users/{user}` | Xem thông tin chi tiết |
| Khóa/mở tài khoản | `/admin/users/{user}/toggle-status` | Thay đổi trạng thái tài khoản |
| Giao dịch | `/admin/transactions` | Tra cứu giao dịch |
| Chi tiết giao dịch | `/admin/transactions/{transaction}` | Kiểm toán thông tin giao dịch theo chế độ chỉ đọc |
| Danh mục hệ thống | `/admin/categories` | Tạo, sửa, xóa danh mục hệ thống |
| Tiền tệ | `/admin/currencies` | Quản lý danh sách tiền tệ |
| Tỷ giá | `/admin/exchange-rates` | Quản lý tỷ giá |
| Thống kê hệ thống | `/admin/statistics` | Xem báo cáo quản trị |
| Nhật ký quản trị | `/admin/logs` | Tra cứu các thao tác đã được ghi nhận |
| Cài đặt hệ thống | `/admin/settings` | Xem và cập nhật cấu hình hệ thống |

> Route `toggle-status` là thao tác cập nhật, không phải trang riêng. Danh sách trên phân biệt giữa trang hiển thị và hành động xử lý.

---

# Chương 4. Backend và các API

## 4.1. Cấu trúc và xác thực

Backend nằm trong thư mục `backend/`, sử dụng Laravel 12 và tiền tố API `/api/v1`. Các route công khai phục vụ đăng ký, đăng nhập, khôi phục mật khẩu, danh sách tiền tệ và trạng thái hệ thống. Phần lớn API nghiệp vụ nằm trong middleware xác thực Sanctum và kiểm tra trạng thái tài khoản.

Quyền truy cập dữ liệu được kiểm tra theo người dùng sở hữu tài nguyên. Nhóm API quản trị yêu cầu vai trò Admin. Danh sách route được xác nhận bằng `php artisan route:list --path=api/v1`, hiện ghi nhận **73 route**.

## 4.2. Nhóm API công khai

| Phương thức | Endpoint | Mục đích |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Đăng ký tài khoản |
| `POST` | `/api/v1/auth/login` | Đăng nhập |
| `POST` | `/api/v1/auth/forgot-password` | Yêu cầu khôi phục mật khẩu |
| `POST` | `/api/v1/auth/reset-password` | Đặt lại mật khẩu |
| `GET` | `/api/v1/currencies` | Lấy danh sách tiền tệ |
| `GET` | `/api/v1/system-status` | Kiểm tra trạng thái hệ thống |

## 4.3. Nhóm API nghiệp vụ

Các route dưới đây yêu cầu xác thực, trừ khi ghi chú khác.

| Nhóm | Phương thức và endpoint chính |
|---|---|
| Tài khoản | `GET /auth/me`, `POST /auth/logout`, `PUT /auth/password` |
| Hồ sơ | `PUT /profile`, `POST /profile/avatar`, `DELETE /profile/avatar` |
| Cài đặt | `GET /settings`, `PUT /settings` |
| Thiết bị | `GET /devices`, `PATCH /devices/current`, `DELETE /devices/{device}` |
| Tiền tệ và tỷ giá | `GET /currencies/convert`, `GET /exchange-rates`, `POST /exchange-rates` |
| Ví | `GET/POST /wallets`, `GET/PUT/PATCH/DELETE /wallets/{wallet}` |
| Danh mục | `GET/POST /categories`, `GET/PUT/PATCH/DELETE /categories/{category}` |
| Giao dịch | `GET/POST /transactions`, `GET/PUT/PATCH/DELETE /transactions/{transaction}` |
| Ảnh chứng từ | `POST /transactions/{transaction}/images`, `DELETE /transaction-images/{image}` |
| Chuyển ví | `GET/POST /wallet-transfers`, `GET/DELETE /wallet-transfers/{wallet_transfer}` |
| Ngân sách | Các thao tác `GET/POST/PUT/PATCH/DELETE` trên `/budgets` |
| Mục tiêu tiết kiệm | Các thao tác CRUD trên `/savings-goals`; `POST /savings-goals/{savings_goal}/contributions`; `DELETE /savings-contributions/{contribution}` |
| Giao dịch định kỳ | Các thao tác CRUD trên `/recurring-transactions`; `POST /recurring-transactions/check-due`; `POST /recurring-transactions/{recurring_transaction}/record` |
| Thông báo | `GET /notifications`, `POST /notifications/read-all`, `PATCH /notifications/{notification}/read`, `DELETE /notifications/{notification}` |
| Báo cáo | `GET /reports/overview`, `GET /reports/monthly-export` |
| Đồng bộ | `POST /sync/push`, `GET /sync/pull`, `GET /sync/status`, `POST /sync/resolve-conflict` |
| Kiểm tra quyền Admin qua API | `GET /admin/ping` |

## 4.4. Ví dụ tạo khoản thu

```http
POST /api/v1/transactions
Authorization: Bearer <access-token>
Accept: application/json
Content-Type: application/json
```

```json
{
  "wallet_id": 1,
  "category_id": 1,
  "type": "income",
  "amount": 500000,
  "transaction_date": "2026-12-16T08:00:00Z",
  "title": "Thu nhập làm thêm",
  "note": "Ví dụ minh họa"
}
```

Backend kiểm tra số tiền, ví, danh mục và quyền sở hữu. Nếu hợp lệ, giao dịch thu được ghi vào cơ sở dữ liệu và số dư ví nhận tiền được cộng. Với giao dịch chi, số dư bị trừ. Ví dụ trên chỉ minh họa cấu trúc request; ID ví và danh mục cần lấy từ dữ liệu thực của tài khoản đang đăng nhập.

## 4.5. Một số quy tắc bảo vệ dữ liệu

- API dùng xác thực token; không gửi token vào báo cáo hoặc chia sẻ công khai.
- Dữ liệu ví và giao dịch được giới hạn theo người dùng sở hữu.
- Các thay đổi số dư được xử lý trong transaction cơ sở dữ liệu để tránh lưu trạng thái dở dang.
- Giao dịch ngoại tuyến dùng UUID và khóa idempotency để hạn chế tạo bản ghi trùng khi gửi lại.
- Website Admin giới hạn thao tác theo vai trò; thao tác xem/kiểm toán được ghi vào nhật ký quản trị.
- Thông tin lãi tiền gửi trong sản phẩm là mô phỏng, không đại diện cho cam kết tài chính của ngân hàng.

---

# Kết luận và hướng phát triển

SmartExpense kết hợp ứng dụng đa nền tảng, REST API, cơ sở dữ liệu quan hệ và website quản trị trong cùng một hệ thống. Các chức năng cốt lõi gồm quản lý ví, giao dịch thu/chi, đa tiền tệ, chuyển ví, ngân sách, tiết kiệm, báo cáo, đồng bộ ngoại tuyến và quản trị dữ liệu hệ thống.

Trong các phiên bản tiếp theo, có thể xem xét bổ sung nhập giao dịch từ sao kê ngân hàng, nhận diện thông tin hóa đơn bằng OCR, cải thiện kiểm thử giao diện trên thiết bị thật, và mở rộng cơ chế đồng bộ tệp chứng từ trong các tình huống ngoại tuyến.

---

# Kết quả kiểm thử

Kết quả dưới đây được ghi nhận trong môi trường phát triển tại thời điểm hoàn thiện báo cáo:

| Hạng mục | Lệnh | Kết quả |
|---|---|---|
| Kiểm thử backend | `cd backend; php artisan test` | **23 test passed, 241 assertions** |
| Kịch bản nghiệp vụ tổng hợp | `Phase10Complete24ScenariosTest` trong bộ backend | 24 tình huống được test tổng hợp báo cáo PASS |
| Kiểm tra kiểu TypeScript | `cd mobile; npm run typecheck` | PASS |
| Xuất bản web Expo | `npx expo export --platform web` | PASS |

> Kết quả kiểm thử phản ánh lần chạy tại thời điểm lập báo cáo; nên chạy lại các lệnh trên môi trường triển khai cuối cùng trước khi nộp hoặc phát hành.

---

# Tài liệu tham khảo

1. Laravel Documentation: <https://laravel.com/docs/12.x>
2. Laravel Sanctum: <https://laravel.com/docs/12.x/sanctum>
3. React Native Documentation: <https://reactnative.dev/docs/getting-started>
4. Expo Documentation: <https://docs.expo.dev/>
5. Expo Router: <https://docs.expo.dev/router/introduction/>
6. Expo SQLite: <https://docs.expo.dev/versions/latest/sdk/sqlite/>
7. MySQL Reference Manual: <https://dev.mysql.com/doc/>

