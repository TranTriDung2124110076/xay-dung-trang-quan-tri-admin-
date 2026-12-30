# BÁO CÁO ĐỒ ÁN MÔN HỌC / ĐỒ ÁN CÔNG NGHỆ THÔNG TIN

## ĐỀ TÀI: XÂY DỰNG ỨNG DỤNG QUẢN LÝ CHI TIÊU CÁ NHÂN THÔNG MINH (SMARTEXPENSE)

- **Sinh viên thực hiện:** Trần Trí Dũng
- **Mã số sinh viên:** 2124110076
- **Ngành:** Công nghệ thông tin (Sinh viên năm 2)
- **Môn học:** Thực hành Lập trình Di động (THLTDD)

---

## LỜI CẢM ƠN

Trước hết, em xin gửi lời cảm ơn chân thành và sâu sắc nhất tới quý Thầy/Cô giảng viên khoa Công nghệ thông tin đã tận tình giảng dạy, truyền đạt những kiến thức nền tảng và chuyên sâu quý báu về lập trình di động đa nền tảng, thiết kế cơ sở dữ liệu và phát triển hệ thống Web/API trong suốt quá trình học tập.

Đặc biệt, em xin bày tỏ lòng biết ơn tới Giảng viên hướng dẫn môn **Thực hành Lập trình Di động** đã định hướng đề tài, góp ý chuyên môn và tạo điều kiện thuận lợi để em hoàn thành đồ án **"Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense)"**.

Mặc dù đã nỗ lực nghiên cứu, xây dựng sản phẩm chạy thực tế trên cơ sở dữ liệu MySQL, Backend Laravel 12, Website Admin và ứng dụng di động React Native (Expo + TypeScript) kèm kiểm thử tự động 24 kịch bản nghiệp vụ, song do thời gian và kinh nghiệm thực tiễn còn hạn chế nên đồ án khó tránh khỏi những thiếu sót. Em rất mong nhận được những ý kiến đóng góp quý báu của quý Thầy/Cô để sản phẩm ngày càng hoàn thiện hơn.

Em xin chân thành cảm ơn!

---

## LỜI CAM ĐOAN

Em xin cam đoan đồ án **"Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense)"** là sản phẩm do chính em nghiên cứu, thiết kế và triển khai thực tế.

Toàn bộ mã nguồn trong ba phân hệ (`backend/`, `mobile/`, `documents/`), cấu trúc cơ sở dữ liệu MySQL 20 bảng nghiệp vụ, 70 RESTful API Endpoints, 31 màn hình ứng dụng di động, 12 trang Website Admin và kết quả kiểm thử tự động **18 Test Suites (213 Assertions - 100% PASS)** đều được thực thi thật trên môi trường phát triển, tuyệt đối không sao chép bất hợp pháp hoặc sử dụng số liệu kiểm thử giả mạo.

Nếu có bất kỳ sai phạm nào, em xin hoàn toàn chịu trách nhiệm trước Khoa và Nhà trường.

**Sinh viên thực hiện**  
*Trần Trí Dũng (2124110076)*

---

## MỤC LỤC

- **LỜI CẢM ƠN**
- **LỜI CAM ĐOAN**
- **DANH MỤC HÌNH ẢNH & SƠ ĐỒ**
- **DANH MỤC BẢNG BIỂU**
- **CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI**
  - 1.1. Lý do chọn đề tài
  - 1.2. Mục tiêu của đề tài
  - 1.3. Phạm vi đề tài
  - 1.4. Đối tượng sử dụng
  - 1.5. Công nghệ sử dụng
- **CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG**
  - 2.1. Khảo sát yêu cầu thực tế
  - 2.2. Yêu cầu chức năng
  - 2.3. Yêu cầu phi chức năng
  - 2.4. Sơ đồ Use Case (Use Case Diagram)
  - 2.5. Đặc tả Use Case trọng tâm
  - 2.6. Sơ đồ hoạt động (Activity Diagram)
  - 2.7. Sơ đồ tuần tự (Sequence Diagram)
  - 2.8. Sơ đồ lớp (Class Diagram)
  - 2.9. Sơ đồ thực thể liên kết (ERD)
- **CHƯƠNG 3: XÂY DỰNG HỆ THỐNG**
  - 3.1. Thiết kế Cơ sở dữ liệu MySQL chuẩn hóa
  - 3.2. Thiết kế và xây dựng Backend Laravel 12 & RESTful API
  - 3.3. Thiết kế và xây dựng Mobile App (React Native + Expo + TypeScript)
  - 3.4. Thiết kế và xây dựng Website Admin (Laravel Blade + Bootstrap 5 + Chart.js)
  - 3.5. Giải thuật Đồng bộ dữ liệu ngoại tuyến (`Expo SQLite` + `Idempotency` + `Conflict Resolution`)
  - 3.6. Giải thuật Đa ngôn ngữ (`vi`/`en`) và Chế độ giao diện Sáng/Tối (`Light/Dark Mode`)
- **CHƯƠNG 4: KIỂM THỬ VÀ ĐÁNH GIÁ**
  - 4.1. Môi trường kiểm thử thực tế
  - 4.2. Kịch bản và Kết quả kiểm thử 24 tình huống nghiệp vụ
  - 4.3. Đánh giá ưu điểm của hệ thống
  - 4.4. Những hạn chế còn tồn tại
- **CHƯƠNG 5: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - 5.1. Kết quả đạt được
  - 5.2. Hạn chế
  - 5.3. Hướng phát triển trong tương lai
- **TÀI LIỆU THAM KHẢO**

---

## DANH MỤC HÌNH ẢNH & SƠ ĐỒ

- **Hình 1.1:** Sơ đồ kiến trúc tổng thể hệ thống Client-Server & Offline-First Synchronization.
- **Hình 2.1:** Sơ đồ Use Case tổng quát của hệ thống SmartExpense.
- **Hình 2.2:** Sơ đồ Activity Diagram quy trình thêm giao dịch chi tiêu (Trực tuyến / Ngoại tuyến) & Cảnh báo ngân sách.
- **Hình 2.3:** Sơ đồ Activity Diagram quy trình chuyển tiền liên ví trong DB Transaction.
- **Hình 2.4:** Sơ đồ Activity Diagram quy trình đồng bộ ngoại tuyến và xử lý xung đột phiên bản.
- **Hình 2.5:** Sơ đồ Sequence Diagram quy trình xác thực Sanctum, quản lý thiết bị và đổi ngôn ngữ.
- **Hình 2.6:** Sơ đồ Sequence Diagram quy trình lưu giao dịch SQLite ngoại tuyến và đồng bộ lên MySQL.
- **Hình 2.7:** Sơ đồ Sequence Diagram quy trình Admin tra cứu giao dịch và ghi nhật ký `admin_logs`.
- **Hình 2.8:** Sơ đồ Lớp (Class Diagram) toàn hệ thống.
- **Hình 2.9:** Sơ đồ Thực thể liên kết (ERD) 20 bảng nghiệp vụ trong MySQL.

*(Chi tiết các sơ đồ Mermaid xem trực tiếp tại file [uml_diagrams.md](file:///e:/HOC%20TAP%201/THLTDD/TranTriDung_2124110076/documents/uml_diagrams.md))*

---

## DANH MỤC BẢNG BIỂU

- **Bảng 1.1:** Bảng phân loại đối tượng sử dụng và nền tảng tương ứng.
- **Bảng 1.2:** Bảng tổng hợp các công nghệ và thư viện sử dụng trong dự án.
- **Bảng 2.1 – 2.4:** Các bảng đặc tả Use Case trọng tâm (`UC04`, `UC05`, `UC11`, `UC13`).
- **Bảng 3.1:** Bảng tổng hợp 20 bảng dữ liệu nghiệp vụ trong cơ sở dữ liệu MySQL `smart_expense_db`.
- **Bảng 3.2:** Bảng tổng hợp 70 RESTful API Endpoints trên Backend Laravel 12.
- **Bảng 3.3:** Bảng danh mục 31 màn hình chức năng trên ứng dụng di động React Native + Expo.
- **Bảng 3.4:** Bảng danh mục 12 trang quản trị trên Website Admin.
- **Bảng 4.1:** Bảng kết quả kiểm thử thực tế 24 tình huống nghiệp vụ bắt buộc.

---

# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

## 1.1. Lý do chọn đề tài
Trong bối cảnh chuyển đổi số và sự phổ biến của các phương thức thanh toán không dùng tiền mặt (chuyển khoản ngân hàng, ví điện tử MoMo/ZaloPay, thẻ quốc tế), sinh viên và người lao động trẻ thường sở hữu đồng thời nhiều nguồn tiền khác nhau. Tuy nhiên, việc tiền phân tán ở nhiều ví và nhiều loại tiền tệ khiến người dùng rất dễ rơi vào tình trạng mất kiểm soát chi tiêu, thâm hụt ngân sách hàng tháng và không đạt được các mục tiêu tiết kiệm dài hạn.

Các ứng dụng ghi chép chi tiêu hiện có trên thị trường thường gặp một số rào cản đối với sinh viên Việt Nam:
1. Yêu cầu kết nối Internet liên tục mới có thể ghi chép hoặc xem lịch sử giao dịch.
2. Xử lý đa tiền tệ chưa chặt chẽ: khi tỷ giá hối đoái biến động, nhiều ứng dụng tính lại toàn bộ giao dịch quá khứ theo tỷ giá mới, làm sai lệch báo cáo lịch sử các tháng trước.
3. Thiếu sự kết hợp đồng bộ giữa ứng dụng di động cá nhân (Offline-First) và hệ thống quản trị minh bạch có kiểm toán (Audit Log).

Xuất phát từ nhu cầu thực tiễn đó, em đã lựa chọn đề tài **"Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense)"** nhằm áp dụng kiến thức lập trình di động với **React Native (Expo + TypeScript)** kết hợp **Laravel 12 RESTful API** và **MySQL** để giải quyết trọn vẹn bài toán trên.

## 1.2. Mục tiêu của đề tài
- Xây dựng hoàn chỉnh hệ thống phần mềm gồm 3 thành phần chạy thực tế: **Ứng dụng Mobile (31 màn hình)**, **Backend RESTful API (70 endpoints)** và **Website Admin (12 trang quản trị)**.
- Thiết kế cơ sở dữ liệu MySQL chuẩn hóa gồm **20 bảng nghiệp vụ** sử dụng kiểu dữ liệu `DECIMAL(19, 4)` cho tiền tệ và `DECIMAL(19, 8)` cho tỷ giá, tuyệt đối không dùng `FLOAT` hay `DOUBLE`.
- Xây dựng cơ chế **Lưu trữ ngoại tuyến (Expo SQLite)** và **Đồng bộ hai chiều (Offline Sync Engine)** sử dụng `UUID v4`, `Idempotency Key` và kiểm soát xung đột phiên bản (`version`).
- Hỗ trợ **Chế độ chọn ngôn ngữ song ngữ (Tiếng Việt `vi` mặc định & Tiếng Anh `en`)** và **Chế độ giao diện Sáng / Tối / Tự động theo hệ thống (`Light / Dark / System Mode`)**.

## 1.3. Phạm vi đề tài
- **Phạm vi chức năng người dùng (User trên Mobile App):** Quản lý tài khoản, thiết bị đăng nhập, đa ví tiền, đa tiền tệ & tỷ giá lịch sử, giao dịch thu/chi kèm ảnh hóa đơn, chuyển tiền liên ví có phí, ngân sách tháng/danh mục, mục tiêu tiết kiệm, giao dịch định kỳ, thông báo, biểu đồ thống kê (Tròn, Cột, Đường), xuất báo cáo PDF và đồng bộ ngoại tuyến SQLite.
- **Phạm vi chức năng quản trị (Admin trên Website Admin):** Dashboard thống kê Chart.js, quản lý người dùng (khóa/mở khóa), tra cứu giao dịch kiểm toán (chỉ xem, không sửa/xóa giao dịch cá nhân, tự động ghi `admin_logs`), quản lý danh mục mặc định, tiền tệ, tỷ giá, nhật ký hoạt động và cài đặt hệ thống.

## 1.4. Đối tượng sử dụng
- **Sinh viên và người dùng cá nhân (User):** Sử dụng ứng dụng di động trên Android/iOS để quản lý tài chính cá nhân hàng ngày.
- **Quản trị viên hệ thống (Admin):** Sử dụng Website Admin trên trình duyệt máy tính để vận hành danh mục hệ thống, tỷ giá tiền tệ và hỗ trợ người dùng.

## 1.5. Công nghệ sử dụng
| Thành phần | Công nghệ & Thư viện | Phiên bản thực tế | Vai trò chính |
| :--- | :--- | :--- | :--- |
| **Mobile App** | React Native + Expo + TypeScript | RN `0.76.5` / Expo `~52.0` | Phát triển ứng dụng di động đa nền tảng |
| | Expo Router | `~4.0.15` | Điều hướng File-based Routing cho 31 màn hình |
| | React Native Paper | `^5.12.5` | Hệ thống UI Material Design 3 (Light/Dark Mode) |
| | Expo SQLite & SecureStore | `~15.0.3` / `~14.0.0` | CSDL ngoại tuyến SQLite & Lưu trữ Token an toàn |
| | Zustand & Axios | `^5.0.2` / `^1.7.9` | Quản lý State & Gọi RESTful API kèm Interceptor |
| | Expo Image Picker, Print, Notifications | SDK 52 | Chụp ảnh hóa đơn, Xuất PDF, Thông báo nhắc nhở |
| **Backend API** | PHP & Laravel Framework | PHP `8.2.12` / Laravel `12.74.0` | Xử lý nghiệp vụ Backend, Eloquent ORM, Validation |
| | Laravel Sanctum, Middleware & Policy | `v4.5.0` | Xác thực Bearer Token & Phân quyền sở hữu dữ liệu |
| **Website Admin** | Laravel Blade + Bootstrap 5 + Chart.js | Bootstrap `5.3.3` / Chart.js `4.4` | Giao diện quản trị Responsive & Biểu đồ trực quan |
| **Database** | MySQL (InnoDB, `utf8mb4_unicode_ci`) | XAMPP MySQL | Lưu trữ dữ liệu tài chính chuẩn hóa (`DECIMAL`, `UUID`) |

---

# CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 2.1. Khảo sát yêu cầu thực tế
Qua khảo sát thói quen quản lý chi tiêu của sinh viên đại học, người dùng cần một ứng dụng có tốc độ mở nhanh, ghi nhận một khoản chi ăn uống/đi lại chỉ trong vài giây ngay cả khi đang ở tầng hầm giữ xe hoặc nơi không có sóng 4G/Wi-Fi. Đồng thời, khi sinh viên nhận học bổng, làm thêm (Freelance bằng USD) hoặc tiết kiệm mua laptop, ứng dụng phải quy đổi được tổng tài sản về tiền tệ chính (VND) mà không làm nhảy số liệu thu chi của các tháng đã qua khi tỷ giá thị trường thay đổi.

## 2.2. Yêu cầu chức năng
1. **Nhóm chức năng Tài khoản & Cá nhân hóa:** Đăng ký, đăng nhập (`username` + `password`), đăng xuất, đổi mật khẩu, quên mật khẩu qua OTP 6 số, cập nhật hồ sơ, tải ảnh đại diện, quản lý thiết bị đăng nhập, chọn ngôn ngữ (`vi`/`en`) và giao diện (`light`/`dark`/`system`).
2. **Nhóm chức năng Ví tiền & Đa tiền tệ:** Quản lý nhiều loại ví (tiền mặt, ngân hàng, ví điện tử, tiết kiệm, khác) với đơn vị tiền tệ riêng (VND, USD, EUR, JPY, KRW...); quy đổi tổng tài sản về tiền tệ chính; lưu tỷ giá lịch sử tại thời điểm giao dịch.
3. **Nhóm chức năng Giao dịch & Chuyển tiền liên ví:** Thêm/sửa/xóa mềm khoản thu và khoản chi; đính kèm ảnh hóa đơn; tìm kiếm và lọc đa chiều; chuyển tiền nội bộ giữa 2 ví (hỗ trợ khác loại tiền và phí chuyển tiền) trong `DB::transaction()`.
4. **Nhóm chức năng Kế hoạch Tài chính (Ngân sách, Tiết kiệm, Định kỳ):** Lập ngân sách theo tháng và theo danh mục kèm cảnh báo 80% và 100%; tạo mục tiêu tiết kiệm và ghi nhận đóng góp trích từ ví; thiết lập giao dịch định kỳ có cơ chế chống tạo trùng.
5. **Nhóm chức năng Thống kê, Xuất PDF & Đồng bộ Ngoại tuyến:** Biểu đồ Tròn, Biểu đồ Cột, Biểu đồ Đường tính từ dữ liệu thật; xuất báo cáo PDF; lưu ngoại tuyến bằng Expo SQLite và đồng bộ hai chiều có kiểm soát xung đột.
6. **Nhóm chức năng Quản trị Website Admin:** Dashboard tổng quan, quản lý người dùng, tra cứu giao dịch kiểm toán (Read-Only + ghi `admin_logs`), quản lý danh mục hệ thống, tiền tệ, tỷ giá, thống kê hệ thống và cài đặt hệ thống.

## 2.3. Yêu cầu phi chức năng
- **Độ chính xác số học tài chính:** 100% trường tiền tệ dùng `DECIMAL(19, 4)`, tỷ giá dùng `DECIMAL(19, 8)`.
- **Tính toàn vẹn giao dịch (ACID):** Mọi thao tác thay đổi số dư ví đều bọc trong `DB::transaction()` kèm khóa dòng `lockForUpdate()`.
- **Bảo mật & Quyền riêng tư:** Mật khẩu băm Bcrypt (12 rounds), Token lưu trong `Expo SecureStore`, chống Brute-force bằng Rate Limiter, kiểm tra quyền sở hữu bằng 12 Laravel Policies, ghi vết mọi thao tác Admin vào `admin_logs`.
- **Khả năng hoạt động ngoại tuyến:** Thời gian phản hồi thao tác cục bộ trên SQLite `< 100ms`, chống tạo bản ghi trùng bằng `UUID` + `idempotency_key`.

## 2.4 – 2.9. Hệ thống Sơ đồ UML & ERD
Toàn bộ sơ đồ **Use Case Diagram**, **Đặc tả Use Case**, **Activity Diagram**, **Sequence Diagram**, **Class Diagram** và **ERD** đã được thiết kế chi tiết bằng Mermaid chuẩn tại tài liệu đính kèm [uml_diagrams.md](file:///e:/HOC%20TAP%201/THLTDD/TranTriDung_2124110076/documents/uml_diagrams.md).

---

# CHƯƠNG 3: XÂY DỰNG HỆ THỐNG

## 3.1. Thiết kế Cơ sở dữ liệu MySQL chuẩn hóa
Cơ sở dữ liệu `smart_expense_db` gồm 20 bảng nghiệp vụ chính (và bảng `system_settings` + các bảng lõi của Laravel/Sanctum):
1. `users`: Lưu thông tin tài khoản, khóa ngoại `primary_currency_id`, cờ `is_active`, `SoftDeletes`.
2. `roles` & 3. `user_roles`: Phân quyền `admin` và `user`.
4. `user_settings`: Lưu chế độ giao diện (`theme_mode`: `light`/`dark`/`system`), chế độ ngôn ngữ (`language`: `vi`/`en`), ngưỡng cảnh báo ngân sách.
5. `user_devices`: Quản lý thiết bị đăng nhập, liên kết `personal_access_token_id` và `expo_push_token`.
6. `currencies` & 7. `exchange_rates`: Lưu thông tin tiền tệ (`decimal_places`, `symbol`) và bảng tỷ giá `DECIMAL(19, 8)`.
8. `wallets`: Lưu ví tiền của người dùng (`initial_balance`, `current_balance` kiểu `DECIMAL(19, 4)`, `uuid`, `version`).
9. `categories`: Lưu danh mục thu/chi mặc định hệ thống (`is_system = true`) và danh mục cá nhân, hỗ trợ song ngữ (`name`, `name_en`).
10. `transactions` & 11. `transaction_images`: Lưu giao dịch thu/chi, chốt cứng `exchange_rate` lịch sử, `converted_amount` và ảnh hóa đơn đính kèm.
12. `wallet_transfers`: Lưu lịch sử chuyển tiền nội bộ liên ví (`source_amount`, `exchange_rate`, `destination_amount`, `transfer_fee`).
13. `budgets` & 14. `budget_categories`: Lưu ngân sách tháng và hạn mức chi tiết từng danh mục.
15. `savings_goals` & 16. `savings_contributions`: Lưu mục tiêu tiết kiệm và lịch sử các lần đóng góp.
17. `recurring_transactions`: Lưu cấu hình giao dịch định kỳ (`frequency`, `next_due_date`, `last_processed_date`).
18. `notifications`: Lưu thông báo song ngữ (`title`/`title_en`, `message`/`message_en`).
19. `sync_logs`: Lưu nhật ký đồng bộ ngoại tuyến, khóa `idempotency_key` (`UNIQUE`) và bản chụp xung đột `conflict_server_snapshot`.
20. `admin_logs`: Lưu nhật ký kiểm toán không thể sửa/xóa của Admin.

## 3.2. Thiết kế và xây dựng Backend Laravel 12 & RESTful API
Backend được tổ chức theo kiến trúc phân tầng rõ ràng:
- **Middleware (`app/Http/Middleware/`):** `SetLocale` (tự động nhận diện ngôn ngữ `vi`/`en`), `EnsureAccountIsActive` (chặn tài khoản bị khóa), `EnsureUserIsAdmin` (bảo vệ vùng quản trị).
- **Policies (`app/Policies/`):** 12 lớp Policy kế thừa `OwnedModelPolicy` kiểm tra nghiêm ngặt `model.user_id === user.id`.
- **Services (`app/Services/`):** 10 lớp Service tách biệt hoàn toàn logic nghiệp vụ khỏi Controller (`AuthService`, `PasswordResetService`, `CurrencyService`, `WalletService`, `TransactionService`, `TransferService`, `BudgetService`, `SavingsService`, `RecurringService`, `ReportService`, `SyncService`, `AdminAuditService`).

## 3.3. Thiết kế và xây dựng Mobile App (React Native + Expo + TypeScript)
Ứng dụng Mobile gồm **31 màn hình** trong thư mục `mobile/app/` điều hướng bằng `Expo Router`, kết nối với `useAppStore` (`Zustand`), `apiClient` (`Axios`) và `sqlite.ts` (`Expo SQLite`). Giao diện tuân thủ Material Design 3 qua `React Native Paper`, hỗ trợ chuyển đổi tức thì giữa **Light Mode / Dark Mode** và **Tiếng Việt / Tiếng Anh**.

## 3.4. Thiết kế và xây dựng Website Admin (Laravel Blade + Bootstrap 5 + Chart.js)
Website Admin gồm **12 trang quản trị** tại `backend/resources/views/admin/` kết nối trực tiếp vào MySQL thật, sử dụng Bootstrap 5.3.3, Bootstrap Icons và Chart.js 4.4.3. Trang tra cứu giao dịch thực thi nghiêm ngặt chế độ chỉ đọc (Read-Only) và tự động ghi vết vào bảng `admin_logs`.

## 3.5. Giải thuật Đồng bộ dữ liệu ngoại tuyến
- **Tại Mobile (`src/database/sqlite.ts` & `src/services/syncEngine.ts`):** Khi gọi API tạo giao dịch gặp lỗi mạng (`!err.response`), ứng dụng sinh `entity_uuid` và `idempotency_key`, ghi giao dịch vào bảng `local_transactions`, cập nhật số dư `local_wallets` và chèn lệnh vào `sync_queue` (`status = 'pending'`). Khi `NetInfo` báo có mạng trở lại, `executeTwoWaySync()` tự động đẩy `sync_queue` lên `/api/v1/sync/push` và kéo dữ liệu mới qua `/api/v1/sync/pull`.
- **Tại Server (`app/Services/SyncService.php`):** Kiểm tra `idempotency_key` trong `sync_logs` để chống thực thi lặp; kiểm tra `server_version > client_version` để phát hiện xung đột và lưu `conflict_server_snapshot` cho người dùng quyết định.

---

# CHƯƠNG 4: KIỂM THỬ VÀ ĐÁNH GIÁ

## 4.1. Môi trường kiểm thử thực tế
- Hệ điều hành: Windows 11 Pro 64-bit.
- Web Server & Database: PHP 8.2.12, MySQL (XAMPP), Laravel 12 (`v12.74.0`).
- Công cụ kiểm thử: PHPUnit 11.5 (`php artisan test`) chạy trực tiếp trên MySQL `smart_expense_db` kết hợp kiểm thử thực tế trên Expo Mobile App và trình duyệt Web Admin.

## 4.2. Kết quả kiểm thử 24 tình huống nghiệp vụ
Toàn bộ **24 tình huống kiểm thử bắt buộc** (từ đăng ký, đăng nhập, phân quyền, bảo vệ dữ liệu cá nhân, đa ví đa tiền tệ, thu/chi/sửa/xóa, chuyển tiền cùng/khác loại tiền, tỷ giá lịch sử, ngân sách, tiết kiệm, thống kê, thêm ngoại tuyến, đồng bộ chống trùng, xử lý xung đột, Admin xem giao dịch, ghi `admin_logs`, chế độ Sáng/Tối & ngôn ngữ, đến khởi động lại ứng dụng) đều đạt kết quả **100% PASS (18 Test Suites, 213 Assertions)**. Chi tiết từng trường hợp kiểm thử được trình bày tại tài liệu [kich_ban_kiem_thu.md](file:///e:/HOC%20TAP%201/THLTDD/TranTriDung_2124110076/documents/kich_ban_kiem_thu.md).

## 4.3. Ưu điểm của hệ thống
1. **Độ chính xác tài chính cao:** Sử dụng `DECIMAL(19, 4)` và `DECIMAL(19, 8)`, bảo toàn tỷ giá lịch sử và đảm bảo tính nguyên tử bằng `DB::transaction()` + `lockForUpdate()`.
2. **Hoạt động mượt mà cả khi không có Internet:** Tích hợp `Expo SQLite` với cơ chế đồng bộ hai chiều, chống trùng lặp và giải quyết xung đột minh bạch.
3. **Đa ngôn ngữ & Giao diện hiện đại:** Hỗ trợ chuyển đổi Tiếng Việt (`vi`) / Tiếng Anh (`en`) và chế độ Sáng / Tối / Tự động theo hệ thống trên cả Mobile và Backend.
4. **Bảo mật và minh bạch quyền riêng tư:** Phân tách rõ quyền User và Admin, mọi thao tác tra cứu của Admin đều lưu vết không thể xóa trong `admin_logs`.

## 4.4. Hạn chế
- Ứng dụng hiện mới hỗ trợ nhập liệu thủ công hoặc chụp ảnh hóa đơn đính kèm, chưa tích hợp nhận diện ký tự quang học AI (OCR) để tự động bóc tách số tiền từ ảnh chụp hóa đơn.
- Theo cơ chế quản lý tiến trình của hệ điều hành Android/iOS, khi ứng dụng bị người dùng hoặc hệ điều hành đóng hoàn toàn (Force Kill), tiến trình đồng bộ chỉ chạy lại khi người dùng mở ứng dụng.

---

# CHƯƠNG 5: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 5.1. Kết quả đạt được
Đồ án đã hoàn thành 100% các mục tiêu và yêu cầu nghiệp vụ đề ra:
- Xây dựng thành công cơ sở dữ liệu MySQL chuẩn hóa với 20 bảng nghiệp vụ, đầy đủ Migrations và Seeders.
- Xây dựng hoàn chỉnh Backend Laravel 12 với 70 RESTful API Endpoints, 12 Policies và 10 Services nghiệp vụ.
- Xây dựng hoàn chỉnh Mobile App bằng React Native + Expo + TypeScript với 31 màn hình, biểu đồ SVG, xuất báo cáo PDF và cơ sở dữ liệu ngoại tuyến Expo SQLite.
- Xây dựng hoàn chỉnh Website Admin 12 trang bằng Laravel Blade + Bootstrap 5 + Chart.js.
- Vượt qua 100% bài kiểm thử tự động và thực tế cho 24 kịch bản nghiệp vụ.

## 5.2. Hướng phát triển trong tương lai
1. **Tích hợp AI OCR quét hóa đơn:** Sử dụng mô hình nhận diện văn bản để tự động trích xuất tổng tiền, ngày giờ và danh mục ngay khi người dùng chụp ảnh hóa đơn.
2. **Tích hợp thông báo biến động số dư tự động:** Đọc hoặc liên kết chuẩn Open Banking để gợi ý ghi nhận giao dịch tự động.
3. **Mở rộng tính năng Ví gia đình / Nhóm (Shared Wallets):** Cho phép nhiều thành viên cùng quản lý chung một quỹ chi tiêu nhóm hoặc gia đình.

---

## TÀI LIỆU THAM KHẢO

1. Laravel 12 Official Documentation — *https://laravel.com/docs/12.x*
2. Laravel Sanctum & API Authentication — *https://laravel.com/docs/12.x/sanctum*
3. React Native Official Documentation — *https://reactnative.dev/docs/getting-started*
4. Expo SDK 52 & Expo Router Documentation — *https://docs.expo.dev/*
5. Expo SQLite Local Database Documentation — *https://docs.expo.dev/versions/latest/sdk/sqlite/*
6. React Native Paper (Material Design 3) — *https://callstack.github.io/react-native-paper/*
7. MySQL 8.0 Reference Manual (Fixed-Point Types `DECIMAL` & InnoDB Locking) — *https://dev.mysql.com/doc/*