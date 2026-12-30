# Finora - Quản lý chi tiêu cá nhân

Ứng dụng gồm hai phần độc lập:

- `mobile/`: ứng dụng Expo / React Native.
- `backend/`: Laravel 12 REST API và trang quản trị tài chính.

Laravel cũ ở thư mục gốc đã được loại khỏi luồng chạy. Cơ sở dữ liệu SQLite và các tệp tải lên cũ được giữ lại, không bị xóa.

## Chạy backend

Mở terminal:

```powershell
cd backend
php artisan serve --host=0.0.0.0 --port=8000
```

API có tiền tố `/api/v1`; kiểm tra nhanh tại `http://127.0.0.1:8000/api/v1/currencies`.

## Chạy ứng dụng mobile

Mở terminal thứ hai:

```powershell
cd mobile
npm install
npm run start
```

Expo Go tự dò địa chỉ LAN của máy chạy Metro; Android Emulator dùng `10.0.2.2`. Để chỉ định API thủ công, tạo `mobile/.env`:

```dotenv
EXPO_PUBLIC_API_URL=http://<IP_MAY_CHAY_BACKEND>:8000/api/v1
```

Trên web local, ứng dụng mặc định gọi API cùng hostname ở cổng `8000`.

## Chạy bằng Docker

Cần cài đặt [Docker Desktop](https://www.docker.com/products/docker-desktop/) và bật sẵn. Tại thư mục gốc của dự án, chạy:

```powershell
docker compose up --build -d
```

Sau khi khởi động xong:

- **Ứng dụng Web (Expo):** `http://localhost:8081`
- **Backend Laravel API & Admin:** `http://localhost:8000` (API: `http://localhost:8000/api/v1/currencies`)
- **MySQL 8.0:** cổng `3307` (user `smart_expense`, password `smart_expense_password`, DB `smart_expense_db`)

Backend trong Docker sẽ tự động chạy `migrate` và `db:seed` dữ liệu mẫu (tài khoản user `trantridung@student.edu.vn` / `User@123456`, admin `admin@smartexpense.vn` / `Admin@123456`).

Dừng toàn bộ container:

```powershell
docker compose down
```

*(Nếu muốn chạy điện thoại thật Android/iOS bằng Expo Go kết nối tới Backend Docker, chỉ cần giữ `docker compose up -d` rồi chạy `npx.cmd expo start -c --lan` ở thư mục `mobile/`.)*

## Kiểm tra

```powershell
cd backend
php artisan test

cd ..\mobile
npm run typecheck
```
