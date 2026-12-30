# HƯỚNG DẪN CÀI ĐẶT MÔI TRƯỜNG TRÊN WINDOWS 11 & HƯỚNG DẪN SỬ DỤNG HỆ THỐNG

**Đề tài:** Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense)  
**Sinh viên thực hiện:** Trần Trí Dũng — MSSV: 2124110076  
**Thư mục gốc dự án:** `e:\HOC TAP 1\THLTDD\TranTriDung_2124110076`

---

## PHẦN 1: YÊU CẦU MÔI TRƯỜNG TRÊN WINDOWS 11

Hệ thống yêu cầu các công cụ sau (đã được kiểm tra và cài đặt sẵn trên máy của bạn):
1. **XAMPP (PHP 8.2+ & MySQL):** Đặt tại `C:\xampp` (`php.exe` phiên bản `8.2.12`, `mysqld.exe`).
2. **Composer:** Phiên bản `2.9.5`.
3. **Node.js & NPM:** Phiên bản `v24.15.0`.
4. **Thiết bị chạy Mobile App:** Máy ảo Android Studio (Android Emulator) hoặc điện thoại thật cài ứng dụng **Expo Go** từ Google Play / App Store.

> **Lưu ý quan trọng về PowerShell trên Windows 11:**  
> Nếu PowerShell báo lỗi `running scripts is disabled on this system` khi gõ lệnh `npm` hoặc `npx`, bạn có thể chạy lệnh sau một lần trong PowerShell:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```
> Hoặc gọi trực tiếp qua `npm.cmd` và `npx.cmd`.

---

## PHẦN 2: HƯỚNG DẪN KHỞI CHẠY BACKEND LARAVEL 12 & WEBSITE ADMIN

### Bước 1: Khởi động dịch vụ MySQL trên XAMPP
Mở **XAMPP Control Panel** và nhấn **Start** ở dòng **MySQL** (hoặc chạy bằng lệnh PowerShell):
```powershell
Start-Process -FilePath "C:\xampp\mysql\bin\mysqld.exe" -ArgumentList "--defaults-file=C:\xampp\mysql\bin\my.ini" -WindowStyle Hidden
```

### Bước 2: Chạy Migration & Seeder (Khởi tạo 20 bảng MySQL & dữ liệu mẫu)
Mở PowerShell và chạy:
```powershell
cd "e:\HOC TAP 1\THLTDD\TranTriDung_2124110076\backend"
php artisan migrate:fresh --seed
php artisan storage:link
```
*Giải thích câu lệnh:*
- `php artisan migrate:fresh --seed`: Tạo mới toàn bộ 20 bảng nghiệp vụ trong database `smart_expense_db` và nạp dữ liệu mẫu (2 vai trò, 5 loại tiền tệ VND/USD/EUR/JPY/KRW, 20 cặp tỷ giá, 13 danh mục mặc định song ngữ VI/EN, tài khoản Admin và tài khoản Sinh viên mẫu).
- `php artisan storage:link`: Tạo liên kết thư mục `public/storage` tới `storage/app/public` để hiển thị ảnh đại diện và ảnh chụp hóa đơn.

### Bước 3: Chạy bộ kiểm thử tự động 24 kịch bản nghiệp vụ
```powershell
cd "e:\HOC TAP 1\THLTDD\TranTriDung_2124110076\backend"
php artisan test
```
*Kết quả mong đợi:* Toàn bộ **18 Test Suites (213 Assertions)** hiển thị màu xanh lá **`PASS`**.

### Bước 4: Khởi động Web Server Laravel 12
```powershell
cd "e:\HOC TAP 1\THLTDD\TranTriDung_2124110076\backend"
php artisan serve --host=0.0.0.0 --port=8000
```
*Giải thích câu lệnh:* Tham số `--host=0.0.0.0 --port=8000` giúp Laravel lắng nghe trên cả `http://localhost:8000` (cho trình duyệt Web Admin) và địa chỉ IP mạng LAN Wi-Fi (cho điện thoại thật hoặc máy ảo Android kết nối vào RESTful API).

---

## PHẦN 3: HƯỚNG DẪN KHỞI CHẠY MOBILE APP (REACT NATIVE + EXPO)

### Bước 1: Cấu hình địa chỉ IP kết nối Backend (`mobile/.env`)
Mở file `e:\HOC TAP 1\THLTDD\TranTriDung_2124110076\mobile\.env`:
- Nếu dùng **Máy ảo Android Emulator** trên cùng máy tính:
  ```env
  EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api/v1
  ```
- Nếu dùng **Điện thoại thật quét QR qua Expo Go** (cùng mạng Wi-Fi với máy tính): Mở PowerShell gõ `ipconfig` để xem `IPv4 Address` của máy tính (ví dụ `192.168.1.15`), sau đó sửa lại:
  ```env
  EXPO_PUBLIC_API_URL=http://192.168.1.15:8000/api/v1
  ```

### Bước 2: Cài đặt thư viện và chạy Expo
Mở một cửa sổ PowerShell thứ hai:
```powershell
cd "e:\HOC TAP 1\THLTDD\TranTriDung_2124110076\mobile"
npm.cmd install
npx.cmd expo start
```
- Nhấn phím **`a`** để mở trên máy ảo Android.
- Hoặc dùng ứng dụng **Expo Go** trên điện thoại thật quét mã QR hiển thị trên màn hình Terminal.

---

## PHẦN 4: TÀI KHOẢN ĐĂNG NHẬP MẪU & HƯỚNG DẪN SỬ DỤNG

### 1. Tài khoản Quản trị viên (Website Admin)
- **URL truy cập:** `http://localhost:8000/admin/login`
- **Tên đăng nhập:** `admin`
- **Mật khẩu:** `Admin@123456`
- **Các chức năng chính trên 12 trang Website Admin:**
  1. Chuyển đổi ngôn ngữ **🇻🇳 Tiếng Việt / 🇬🇧 English** ngay ở góc phải Header.
  2. Xem **Dashboard** với biểu đồ Chart.js thống kê thu/chi 6 tháng và cơ cấu chi tiêu.
  3. Vào **Quản lý người dùng** để xem chi tiết ví của sinh viên hoặc nhấn **Khóa / Mở khóa** tài khoản.
  4. Vào **Danh sách giao dịch** để tra cứu chi tiết giao dịch ở chế độ Kiểm toán (Read-Only).
  5. Vào **Nhật ký hoạt động Admin (`admin_logs`)** để kiểm chứng mọi lượt xem giao dịch và thao tác của Admin đều đã được tự động ghi vết.

### 2. Tài khoản Sinh viên / Người dùng (Mobile App)
- **Tên đăng nhập:** `trantridung`
- **Mật khẩu:** `User@123456`
- **Các bước trải nghiệm & demo khi bảo vệ đồ án:**
  1. **Chọn ngôn ngữ & Giao diện Sáng/Tối:** Ngay tại màn hình Chào mừng (#1) hoặc trong **Cá nhân -> Cài đặt ứng dụng (#27)**, chọn chuyển đổi tức thì giữa **Tiếng Việt / English** và **Chế độ Sáng (Light) / Tối (Dark) / Tự động theo hệ thống**.
  2. **Quản lý đa ví & đa tiền tệ:** Vào tab **Ví tiền (#13)** xem 3 ví mẫu (*Ví Tiền Mặt VND*, *Ngân hàng Vietcombank VND*, *Quỹ Dự Phòng USD*) và tổng tài sản ròng đã quy đổi về tiền tệ chính.
  3. **Thêm khoản thu / khoản chi kèm ảnh hóa đơn:** Nhấn **Thêm khoản chi (#8)**, chọn ví, danh mục, nhập số tiền, chụp ảnh hóa đơn bằng Camera và nhấn Lưu.
  4. **Chuyển tiền liên ví:** Nhấn **Chuyển tiền (#16)**, chọn chuyển từ ví USD sang ví VND (hệ thống tự động tính tỷ giá) hoặc chuyển VND sang VND có phí chuyển tiền.
  5. **Ngân sách & Mục tiêu tiết kiệm:** Vào **Ngân sách (#17)** xem thanh tiến độ `%` và cảnh báo vượt hạn mức; vào **Tiết kiệm (#22)** để trích tiền từ ví đóng góp vào mục tiêu mua MacBook.
  6. **Biểu đồ & Xuất báo cáo PDF:** Vào tab **Thống kê (#20)** xem Biểu đồ Tròn, Biểu đồ Cột, Biểu đồ Đường theo Ngày/Tuần/Tháng/Năm; nhấn **Xuất báo cáo PDF (#21)** để tạo và chia sẻ file PDF báo cáo tháng.
  7. **Demo Lưu trữ Ngoại tuyến SQLite & Đồng bộ:** Vào **Cá nhân -> Trạng thái đồng bộ ngoại tuyến (#30)**, nhấn nút **"Tạo thử giao dịch Ngoại tuyến vào SQLite"** để xem bản ghi xuất hiện trong hàng đợi `sync_queue` kèm `UUID` và `Idempotency Key`, sau đó nhấn **"Đồng bộ ngay"** để đẩy lên MySQL.