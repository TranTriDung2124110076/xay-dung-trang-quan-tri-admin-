#!/usr/bin/env bash
set -e

cd /var/www/html

# 1. Tạo file .env hoàn chỉnh từ biến môi trường Docker (tránh giá trị mặc định SQLite/127.0.0.1 của .env.example)
cat > .env <<EOF
APP_NAME="${APP_NAME:-SmartExpense}"
APP_ENV=${APP_ENV:-local}
APP_KEY=${APP_KEY:-base64:3q69qUt80d2rJxGFnTtdmLdXHqRkkJJ80czyMHrCHhY=}
APP_DEBUG=${APP_DEBUG:-true}
APP_URL=${APP_URL:-http://localhost:8000}
APP_TIMEZONE=${APP_TIMEZONE:-Asia/Ho_Chi_Minh}
APP_LOCALE=${APP_LOCALE:-vi}
APP_FALLBACK_LOCALE=${APP_FALLBACK_LOCALE:-en}
LOG_CHANNEL=stack
LOG_LEVEL=debug
DB_CONNECTION=${DB_CONNECTION:-mysql}
DB_HOST=${DB_HOST:-mysql}
DB_PORT=${DB_PORT:-3306}
DB_DATABASE=${DB_DATABASE:-smart_expense_db}
DB_USERNAME=${DB_USERNAME:-root}
DB_PASSWORD=${DB_PASSWORD:-secret}
SESSION_DRIVER=${SESSION_DRIVER:-database}
SESSION_LIFETIME=120
CACHE_STORE=${CACHE_STORE:-database}
QUEUE_CONNECTION=${QUEUE_CONNECTION:-database}
FILESYSTEM_DISK=local
EOF

# 2. Đảm bảo quyền ghi storage và liên kết public/storage cho ảnh hóa đơn & avatar
mkdir -p storage/app/public/avatars storage/app/public/receipts storage/logs bootstrap/cache
chmod -R 775 storage bootstrap/cache || true
if [ ! -L public/storage ]; then
  php artisan storage:link || true
fi

# 3. Đợi MySQL container sẵn sàng nhận kết nối
echo "[SmartExpense Backend] Đang đợi MySQL (${DB_HOST:-mysql}:${DB_PORT:-3306}) sẵn sàng..."
until php -r "
  try {
    new PDO(
      'mysql:host=' . getenv('DB_HOST') . ';port=' . (getenv('DB_PORT') ?: '3306') . ';dbname=' . getenv('DB_DATABASE'),
      getenv('DB_USERNAME'),
      getenv('DB_PASSWORD')
    );
    exit(0);
  } catch (Throwable \$e) {
    exit(1);
  }
" >/dev/null 2>&1; do
  sleep 2
done
echo "[SmartExpense Backend] Kết nối MySQL thành công!"

# 4. Tự động chạy migrate (an toàn, không xóa dữ liệu cũ)
php artisan migrate --force

# 5. Tự động seed dữ liệu mẫu nếu bảng users đang trống
USER_COUNT=$(php -r "
  require 'vendor/autoload.php';
  \$app = require 'bootstrap/app.php';
  \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
  echo App\Models\User::count();
" 2>/dev/null || echo "0")

if [ "${USER_COUNT}" = "0" ]; then
  echo "[SmartExpense Backend] Database đang trống — đang khởi tạo dữ liệu mẫu (DatabaseSeeder)..."
  php artisan db:seed --force
fi

# 6. Dọn cache cấu hình cũ và khởi chạy máy chủ Laravel API + Admin Web
php artisan optimize:clear || true
echo "[SmartExpense Backend] Đang khởi chạy Laravel tại http://0.0.0.0:8000 ..."
exec php artisan serve --host=0.0.0.0 --port=8000
