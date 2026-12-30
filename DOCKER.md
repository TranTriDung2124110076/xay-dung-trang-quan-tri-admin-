# Hướng dẫn Chạy Toàn Bộ Hệ Thống SmartExpense Bằng Docker

Hệ thống **SmartExpense** đã được đóng gói hoàn chỉnh với **Docker & Docker Compose** gồm 4 container đồng bộ tự động trên mạng nội bộ `smartexpense_net`:

| Container | Dịch vụ | Địa chỉ truy cập |
| :--- | :--- | :--- |
| `smartexpense_frontend` | **Trang Người dùng** (Expo Web + Nginx) | http://localhost:8081 |
| `smartexpense_backend` | **Backend API Laravel 12** + **Trang Quản trị Admin** | http://localhost:8000/admin/login |
| `smartexpense_mysql` | **Cơ sở dữ liệu MySQL 8.0** (`smart_expense_db`) | `localhost:3307` (user `root`, pass `secret`) |
| `smartexpense_phpmyadmin` | **phpMyAdmin** quản trị bảng MySQL trực quan | http://localhost:8082 |

> **Lưu ý về cổng:** MySQL trong Docker được ánh xạ ra cổng `3307` để **không xung đột với XAMPP (`3306`)** nếu bạn vẫn đang cài XAMPP trên máy.

---

## Bước 1: Cài đặt Docker Desktop trên Windows 11 (nếu máy chưa có)
1. Tải và cài đặt **Docker Desktop for Windows**: https://www.docker.com/products/docker-desktop/  
   *(Hoặc cài nhanh qua PowerShell bằng lệnh: `winget install Docker.DockerDesktop`)*
2. Mở **Docker Desktop** và đợi biểu tượng Docker chuyển trạng thái **Engine running** (màu xanh lá).

---

## Bước 2: Khởi chạy toàn bộ hệ thống bằng 1 lệnh duy nhất
Mở PowerShell tại thư mục dự án (`TranTriDung_2124110076`) và chạy:

```powershell
docker compose up -d --build
```

Quá trình tự động thực hiện:
1. Khởi tạo MySQL 8.0 với volume dữ liệu bền vững (`smartexpense_mysql_data`).
2. Build Backend Laravel 12, tự đợi MySQL sẵn sàng, tự chạy `php artisan migrate --force`, tự seed dữ liệu mẫu nếu database đang trống (`DatabaseSeeder`), và liên kết `storage:link`.
3. Build bản tối ưu Web của ứng dụng Người dùng (`npx expo export --platform web`) và phục vụ qua Nginx tại cổng `8081`.

---

## Bước 3: Đăng nhập kiểm thử song song
- **Trang Người dùng:** http://localhost:8081  
  - Tài khoản: `trantridung` / `User@123456`
- **Trang Quản trị Admin:** http://localhost:8000/admin/login  
  - Tài khoản: `admin` / `Admin@123456`
- **phpMyAdmin:** http://localhost:8082  
  - Tự động kết nối `root` / `secret` → database `smart_expense_db`.

---

## Các lệnh Docker thường dùng

```powershell
# Xem trạng thái 4 container
docker compose ps

# Xem log trực tiếp của Backend Laravel
docker compose logs -f backend

# Dừng toàn bộ hệ thống (giữ nguyên dữ liệu MySQL & ảnh đã tải lên)
docker compose down

# Dừng và xóa sạch dữ liệu MySQL để cài mới hoàn toàn
docker compose down -v

# Chạy lại bộ test PHPUnit bên trong container Backend
docker compose exec backend php artisan test
```
