# NỘI DUNG SLIDE POWERPOINT THUYẾT TRÌNH BẢO VỆ ĐỒ ÁN (18 SLIDES)

**Đề tài:** Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense)  
**Sinh viên thực hiện:** Trần Trí Dũng — MSSV: 2124110076  

---

## SLIDE 1: TRANG BÌA
- **Tên đề tài:** XÂY DỰNG ỨNG DỤNG QUẢN LÝ CHI TIÊU CÁ NHÂN THÔNG MINH (SMARTEXPENSE)
- **Sinh viên thực hiện:** Trần Trí Dũng — MSSV: 2124110076
- **Môn học / Đồ án:** Thực hành Lập trình Di động — Ngành Công nghệ thông tin
- **Lời dẫn thuyết trình:** *"Kính chào quý Thầy/Cô trong hội đồng chấm đồ án. Em là Trần Trí Dũng, MSSV 2124110076. Hôm nay em xin trình bày đồ án Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense) bao gồm Ứng dụng Mobile React Native, Backend Laravel 12, Cơ sở dữ liệu MySQL và Website Admin."*

---

## SLIDE 2: ĐẶT VẤN ĐỀ & LÝ DO CHỌN ĐỀ TÀI
- **Thực trạng:**
  - Sinh viên và người dùng cá nhân quản lý tiền trên nhiều nguồn (Tiền mặt, Ngân hàng, Ví điện tử, Tiết kiệm ngoại tệ).
  - Các ứng dụng thông thường bị gián đoạn khi mất kết nối Internet.
  - Sai lệch số liệu lịch sử khi tỷ giá ngoại tệ thay đổi hoặc sai số dấu phẩy động (`FLOAT/DOUBLE`).
- **Giải pháp SmartExpense:**
  - Kiến trúc **Offline-First** với **Expo SQLite**.
  - Chuẩn xác tài chính tuyệt đối với **`DECIMAL(19, 4)`**, **Tỷ giá lịch sử cố định** và **Database Transaction**.

---

## SLIDE 3: MỤC TIÊU & PHẠM VI HỆ THỐNG
- **Ứng dụng Mobile (React Native + Expo + TypeScript):** 31 màn hình chức năng, hỗ trợ **Light/Dark Mode** và **Chế độ chọn ngôn ngữ Tiếng Việt (`vi`) / Tiếng Anh (`en`)**.
- **Backend RESTful API (Laravel 12 + Sanctum):** 70 API Endpoints, 12 Ownership Policies, 10 Business Services.
- **Website Admin (Laravel Blade + Bootstrap 5 + Chart.js):** 12 trang quản trị chuyên nghiệp, chế độ kiểm toán giao dịch minh bạch (`admin_logs`).
- **Cơ sở dữ liệu MySQL:** 20 bảng nghiệp vụ chuẩn hóa 3NF.

---

## SLIDE 4: KIẾN TRÚC TỔNG THỂ HỆ THỐNG
- **Mô hình:** Client-Server kết hợp **Two-Way Offline Synchronization**.
- **Tầng Client:** Mobile App (`Zustand` + `Expo SQLite` + `Expo SecureStore` + `Axios`) & Website Admin (`Blade` + `Bootstrap 5` + `Chart.js`).
- **Tầng Backend:** Laravel 12 (`Sanctum Auth` -> `Middleware SetLocale / Active / Admin` -> `Policies` -> `Services` -> `Eloquent ORM`).
- **Tầng Dữ liệu:** MySQL (`smart_expense_db`) & Laravel Public Storage (Ảnh đại diện & Ảnh hóa đơn).

---

## SLIDE 5: THIẾT KẾ CƠ SỞ DỮ LIỆU MYSQL (20 BẢNG NGHIỆP VỤ)
- **Nhóm Tài khoản & Bảo mật:** `users`, `roles`, `user_roles`, `user_settings` (lưu `language` & `theme_mode`), `user_devices`.
- **Nhóm Đa tiền tệ & Ví:** `currencies` (VND, USD, EUR, JPY, KRW...), `exchange_rates` (`DECIMAL 19,8`), `wallets` (`DECIMAL 19,4`).
- **Nhóm Giao dịch & Chuyển tiền:** `categories`, `transactions`, `transaction_images`, `wallet_transfers`.
- **Nhóm Kế hoạch & Hệ thống:** `budgets`, `budget_categories`, `savings_goals`, `savings_contributions`, `recurring_transactions`, `notifications`, `sync_logs`, `admin_logs`.

---

## SLIDE 6: GIẢI QUYẾT BÀI TOÁN ĐA TIỀN TỆ & TỶ GIÁ LỊCH SỬ
- **Quy tắc 1:** Mỗi ví sử dụng 1 loại tiền tệ; người dùng chọn 1 tiền tệ chính (`primary_currency_id`) để tổng hợp tài sản.
- **Quy tắc 2:** Khi phát sinh giao dịch, hệ thống chốt cứng `exchange_rate` và `converted_amount` tại thời điểm đó vào bản ghi `transactions`.
- **Quy tắc 3:** Khi Admin hoặc người dùng cập nhật tỷ giá mới trong bảng `exchange_rates`, giá trị lịch sử của các giao dịch cũ giữ nguyên 100%, không làm sai lệch báo cáo các tháng trước.

---

## SLIDE 7: GIẢI QUYẾT BÀI TOÁN CHUYỂN TIỀN LIÊN VÍ (ACID & DB TRANSACTION)
- **Kiểm soát chặt chẽ:**
  - Kiểm tra cả 2 ví thuộc quyền sở hữu của người dùng và `from_wallet_id != to_wallet_id`.
  - Khóa 2 dòng ví theo thứ tự ID tăng dần bằng `lockForUpdate()` để chống Deadlock.
  - Kiểm tra số dư khả dụng: `current_balance >= (source_amount + transfer_fee)`.
  - Hỗ trợ chuyển tiền khác loại tiền tệ (ví dụ: chuyển `20 USD` sang ví `VND`).
  - Lưu riêng tại bảng `wallet_transfers`, **tuyệt đối không cộng vào tổng Thu nhập hay Chi tiêu**.

---

## SLIDE 8: GIẢI THUẬT ĐỒNG BỘ NGOẠI TUYẾN & CHỐNG TRÙNG LẶP (`EXPO SQLITE`)
- **Khi mất mạng (Offline):**
  - Lưu giao dịch vào bảng `local_transactions`, cập nhật số dư `local_wallets` trong `Expo SQLite`.
  - Đẩy thao tác vào bảng `sync_queue` kèm `entity_uuid` (UUID v4) và `idempotency_key` (UUID v4).
- **Khi có mạng trở lại (Online):**
  - `NetInfo SyncEngine` tự động đẩy `sync_queue` lên `/api/v1/sync/push`.
  - Server đối chiếu `idempotency_key` trong bảng `sync_logs`: nếu request bị gửi lặp do mạng chập chờn, Server trả kết quả cũ (`idempotent_replay = true`), không bao giờ trừ tiền ví 2 lần.

---

## SLIDE 9: CƠ CHẾ PHÁT HIỆN & GIẢI QUYẾT XUNG ĐỘT DỮ LIỆU (`CONFLICT RESOLUTION`)
- **Optimistic Concurrency Control:** Mỗi bản ghi có cột `version` tăng dần.
- Khi Mobile đẩy bản sửa ngoại tuyến với `client_version < server_version`:
  - Server **không âm thầm ghi đè** dữ liệu.
  - Ghi nhận trạng thái `conflict` kèm bản chụp dữ liệu Server (`conflict_server_snapshot`).
  - Trên màn hình **Trạng thái đồng bộ (#30)**, người dùng trực tiếp xem cả 2 bản và chọn **Giữ bản trên máy (`keep_client`)** hoặc **Giữ bản Server (`keep_server`)**.

---

## SLIDE 10: NGÂN SÁCH THÔNG MINH, TIẾT KIỆM & GIAO DỊCH ĐỊNH KỲ
- **Ngân sách (`BudgetService`):** Tự động tính lại `spent_amount` và `%` sử dụng ngay khi phát sinh khoản chi; tự động gửi thông báo khi chạm ngưỡng cảnh báo (`80%`) và khi vượt ngân sách (`100%`).
- **Mục tiêu tiết kiệm (`SavingsService`):** Hỗ trợ trích tiền trực tiếp từ ví nguồn đóng góp vào mục tiêu, tự động thông báo chúc mừng khi đạt `100%`.
- **Giao dịch định kỳ (`RecurringService`):** Kiểm tra `last_processed_date` và `next_due_date` để chống tạo giao dịch định kỳ trùng lặp.

---

## SLIDE 11: QUYỀN RIÊNG TƯ, PHÂN QUYỀN & NHẬT KÝ KIỂM TOÁN (`ADMIN_LOGS`)
- **Phân quyền User:** 12 Laravel Policies (`WalletPolicy`, `TransactionPolicy`...) đảm bảo người dùng chỉ truy cập được dữ liệu có `user_id` của chính mình.
- **Phân quyền Admin & Quyền riêng tư:**
  - Admin quản lý người dùng, danh mục hệ thống, tiền tệ, tỷ giá.
  - Admin được phép xem giao dịch để hỗ trợ kỹ thuật nhưng **không có quyền sửa/xóa giao dịch cá nhân**.
  - Mọi hành động xem hồ sơ/giao dịch hoặc khóa tài khoản của Admin đều tự động ghi vào bảng `admin_logs`.

---

## SLIDE 12: GIAO DIỆN MOBILE APP (31 MÀN HÌNH, LIGHT/DARK MODE, SONG NGỮ VI/EN)
- Thiết kế bằng **React Native Paper (Material Design 3)**.
- Hỗ trợ chuyển đổi tức thì:
  - **Chế độ ngôn ngữ:** Tiếng Việt (`vi` - Mặc định) & Tiếng Anh (`en`).
  - **Chế độ giao diện:** Sáng (`Light`), Tối (`Dark`), Tự động theo hệ thống (`System`).
- Đầy đủ trạng thái `Loading`, `Empty`, `Error`, `Success` và hộp thoại xác nhận trước khi xóa (`ConfirmDeleteDialog`).

---

## SLIDE 13: THỐNG KÊ BIỂU ĐỒ TRỰC QUAN & XUẤT BÁO CÁO PDF
- **3 loại biểu đồ tính toán 100% từ dữ liệu thật trong MySQL:**
  1. **Biểu đồ Tròn (`CategoryPieChart`):** Cơ cấu chi tiêu và thu nhập theo danh mục.
  2. **Biểu đồ Cột (`IncomeExpenseBarChart`):** So sánh trực quan Thu nhập và Chi tiêu.
  3. **Biểu đồ Đường (`CashflowLineChart`):** Xu hướng biến động dòng tiền theo thời gian.
- **Xuất báo cáo PDF (`expo-print` & `expo-sharing`):** Xuất file PDF báo cáo tài chính tháng đầy đủ bảng tổng hợp và chi tiết giao dịch.

---

## SLIDE 14: GIAO DIỆN WEBSITE ADMIN (12 TRANG QUẢN TRỊ BOOTSTRAP 5)
- Xây dựng bằng **Laravel Blade + Bootstrap 5 + Chart.js**.
- Đầy đủ 12 trang: Đăng nhập Admin, Dashboard biểu đồ, Quản lý người dùng, Chi tiết người dùng, Danh sách giao dịch, Chi tiết giao dịch, Quản lý danh mục, Quản lý tiền tệ, Quản lý tỷ giá, Thống kê hệ thống, Nhật ký hoạt động Admin (`admin_logs`), Cài đặt hệ thống.

---

## SLIDE 15: KẾT QUẢ KIỂM THỬ THỰC TẾ 24 TÌNH HUỐNG NGHIỆP VỤ
- Thực thi tự động bằng **PHPUnit (`php artisan test`)** trực tiếp trên MySQL `smart_expense_db`:
  - **18 Test Suites — 213 Assertions: 100% PASS (Thời gian chạy ~3.3 giây)**.
- Bao phủ trọn vẹn 24 kịch bản từ Đăng ký, Đăng nhập, Phân quyền, Đa ví đa tiền tệ, Thu/Chi/Sửa/Xóa, Chuyển tiền liên ví, Tỷ giá lịch sử, Ngân sách, Tiết kiệm, Thống kê, Ngoại tuyến SQLite, Chống trùng lặp, Xung đột dữ liệu, Admin Audit Log đến Light/Dark Mode.

---

## SLIDE 16: DEMO TRỰC TIẾP SẢN PHẨM (LIVE DEMO)
1. **Demo trên Mobile App:**
   - Đăng nhập tài khoản `trantridung` -> Chuyển đổi ngôn ngữ VI/EN & Giao diện Sáng/Tối.
   - Thêm khoản chi có ảnh hóa đơn -> Kiểm tra cảnh báo ngân sách.
   - Chuyển tiền từ ví USD sang ví VND.
   - Tạo giao dịch ngoại tuyến vào Expo SQLite & Đồng bộ lên Server.
   - Xem biểu đồ thống kê & Xuất file PDF.
2. **Demo trên Website Admin:**
   - Đăng nhập `admin` -> Xem Dashboard Chart.js -> Xem giao dịch người dùng -> Kiểm tra dòng nhật ký vừa tự động ghi vào bảng `admin_logs`.

---

## SLIDE 17: KẾT LUẬN & HƯỚNG PHÁT TRIỂN
- **Kết quả đạt được:** Hoàn thành 100% yêu cầu đề tài với chất lượng chạy thực tế, kiến trúc code sạch, bảo mật cao và kiểm thử bài bản.
- **Hướng phát triển:**
  - Tích hợp AI OCR tự động đọc số tiền và danh mục từ ảnh chụp hóa đơn.
  - Phát triển tính năng Ví chung cho gia đình / nhóm sinh viên.

---

## SLIDE 18: LỜI CẢM ƠN & HỎI ĐÁP (Q&A)
- Em xin chân thành cảm ơn quý Thầy/Cô trong hội đồng đã lắng nghe!
- Em rất mong nhận được các câu hỏi và ý kiến đóng góp từ quý Thầy/Cô.