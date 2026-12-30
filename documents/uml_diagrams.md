# BỘ SƠ ĐỒ PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG UML & ERD

**Đề tài:** Xây dựng Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh (SmartExpense)  
**Sinh viên thực hiện:** Trần Trí Dũng — MSSV: 2124110076  

---

## 1. SƠ ĐỒ USE CASE (USE CASE DIAGRAM)

### 1.1. Sơ đồ Use Case Tổng quát Hệ thống

```mermaid
flowchart LR
    User(["👤 Người dùng cá nhân (User)"])
    Admin(["🛡️ Quản trị viên (Admin)"])

    subgraph SmartExpense_System["HỆ THỐNG QUẢN LÝ CHI TIÊU CÁ NHÂN THÔNG MINH (SMARTEXPENSE)"]
        direction TB
        UC01(["UC01: Đăng ký / Đăng nhập / Khôi phục mật khẩu"])
        UC02(["UC02: Quản lý Hồ sơ, Ngôn ngữ (VI/EN) & Giao diện (Sáng/Tối)"])
        UC03(["UC03: Quản lý Đa ví tiền (Thêm, Sửa, Xóa mềm, Xem chi tiết)"])
        UC04(["UC04: Quản lý Giao dịch Thu/Chi & Đính kèm ảnh hóa đơn"])
        UC05(["UC05: Chuyển tiền nội bộ liên ví (Đa tiền tệ & Phí)"])
        UC06(["UC06: Quản lý Danh mục cá nhân"])
        UC07(["UC07: Lập Ngân sách tháng/danh mục & Nhận cảnh báo"])
        UC08(["UC08: Quản lý Mục tiêu tiết kiệm & Ghi nhận đóng góp"])
        UC09(["UC09: Quản lý Giao dịch định kỳ (Chống trùng lặp)"])
        UC10(["UC10: Xem Thống kê Biểu đồ (Tròn/Cột/Đường) & Xuất PDF"])
        UC11(["UC11: Ghi chép Ngoại tuyến (SQLite) & Đồng bộ 2 chiều"])
        
        UC12(["UC12: Quản lý Người dùng (Xem, Khóa / Mở khóa tài khoản)"])
        UC13(["UC13: Tra cứu Giao dịch Kiểm toán (Read-Only) & Ghi admin_logs"])
        UC14(["UC14: Quản lý Danh mục mặc định Hệ thống"])
        UC15(["UC15: Quản lý Đa tiền tệ & Bảng tỷ giá chuẩn"])
        UC16(["UC16: Xem Thống kê hệ thống & Nhật ký hoạt động Admin"])
    end

    User --> UC01
    User --> UC02
    User --> UC03
    User --> UC04
    User --> UC05
    User --> UC06
    User --> UC07
    User --> UC08
    User --> UC09
    User --> UC10
    User --> UC11

    Admin --> UC01
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
```

---

## 2. ĐẶC TẢ USE CASE TRỌNG TÂM (USE CASE SPECIFICATIONS)

### 2.1. Đặc tả Use Case UC04: Quản lý Giao dịch Thu/Chi & Đính kèm ảnh hóa đơn
| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã & Tên Use Case** | **UC04:** Thêm, sửa, xóa mềm giao dịch Thu/Chi kèm tỷ giá lịch sử và ảnh hóa đơn |
| **Tác nhân (Actor)** | Người dùng cá nhân (`User`) |
| **Tiền điều kiện (Pre-conditions)** | Người dùng đã đăng nhập vào ứng dụng Mobile và có ít nhất 1 ví tiền đang hoạt động. |
| **Hậu điều kiện (Post-conditions)** | Giao dịch được lưu vào MySQL (hoặc `Expo SQLite` nếu ngoại tuyến), số dư ví được cập nhật chính xác, tiến độ ngân sách tháng được tính lại. |
| **Luồng sự kiện chính (Basic Flow)** | 1. Người dùng chọn **Thêm khoản thu** hoặc **Thêm khoản chi**.<br>2. Người dùng chọn Ví tiền, Danh mục, nhập Số tiền (`> 0`), Tiêu đề, Ngày giờ, Ghi chú và chụp/chọn ảnh hóa đơn (nếu có).<br>3. Hệ thống kiểm tra tính hợp lệ của dữ liệu (`StoreTransactionRequest`).<br>4. Hệ thống mở `DB::transaction()`, khóa dòng ví (`lockForUpdate()`), tra cứu tỷ giá tại thời điểm giao dịch và tính `converted_amount`.<br>5. Hệ thống cộng/trừ `wallets.current_balance`, lưu bản ghi vào bảng `transactions` và `transaction_images`.<br>6. Nếu là khoản chi, `BudgetService` tự động tính lại `spent_amount` và gửi thông báo nếu chạm ngưỡng 80% hoặc vượt 100%.<br>7. Hệ thống trả về thông báo thành công. |
| **Luồng ngoại lệ (Alternative / Exception Flow)** | **4a. Thiết bị mất kết nối Internet:** Ứng dụng tự động sinh `UUID v4` và `idempotency_key`, lưu giao dịch vào bảng `local_transactions` và `sync_queue` trong `Expo SQLite`, cập nhật số dư ví cục bộ và hiển thị nhãn `[Ngoại tuyến]`.<br>**3a. Dữ liệu không hợp lệ (số tiền `<= 0` hoặc loại danh mục lệch loại giao dịch):** Hiển thị thông báo lỗi tiếng Việt rõ ràng trên Form. |

### 2.2. Đặc tả Use Case UC05: Chuyển tiền nội bộ giữa các ví
| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã & Tên Use Case** | **UC05:** Chuyển tiền liên ví (Cùng loại tiền hoặc Khác loại tiền tệ, có phí) |
| **Tác nhân (Actor)** | Người dùng cá nhân (`User`) |
| **Tiền điều kiện** | Người dùng có từ 2 ví tiền trở lên trong tài khoản của mình. |
| **Hậu điều kiện** | Ví nguồn bị trừ `(source_amount + transfer_fee)`, ví nhận được cộng `destination_amount`, bản ghi lưu vào `wallet_transfers`, tổng thu/chi không bị thay đổi. |
| **Luồng sự kiện chính** | 1. Người dùng mở màn hình **Chuyển tiền (#16)**, chọn Ví nguồn và Ví nhận.<br>2. Nếu 2 ví khác loại tiền tệ (ví dụ `USD -> VND`), hệ thống tự động gợi ý tỷ giá hiện hành từ bảng `exchange_rates` và cho phép người dùng điều chỉnh.<br>3. Người dùng nhập Số tiền chuyển, Phí chuyển tiền và Ghi chú, sau đó nhấn **Xác nhận chuyển tiền**.<br>4. `TransferService` mở `DB::transaction()`, khóa cả 2 ví theo thứ tự ID tăng dần để chống Deadlock, kiểm tra quyền sở hữu 2 ví và kiểm tra `from_wallet.current_balance >= (source_amount + transfer_fee)`.<br>5. Hệ thống trừ tiền ví nguồn, cộng tiền ví nhận theo tỷ giá đã chốt và lưu lịch sử vào `wallet_transfers`. |
| **Luồng ngoại lệ** | **4a. Ví nguồn và ví nhận trùng nhau:** Từ chối và báo lỗi *"Ví nguồn và ví nhận không được trùng nhau"*.<br>**4b. Số dư ví nguồn không đủ:** Từ chối giao dịch (`HTTP 422`), rollback toàn bộ và báo lỗi *"Số dư ví nguồn không đủ để thực hiện chuyển tiền và trả phí"*. |

### 2.3. Đặc tả Use Case UC11: Đồng bộ dữ liệu ngoại tuyến & Giải quyết xung đột
| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã & Tên Use Case** | **UC11:** Đồng bộ hai chiều `Expo SQLite <-> MySQL` và Xử lý xung đột phiên bản |
| **Tác nhân (Actor)** | Người dùng cá nhân (`User`) / Bộ lắng nghe tự động (`NetInfo SyncEngine`) |
| **Tiền điều kiện** | Có các thao tác ngoại tuyến đang nằm trong bảng `sync_queue` của `Expo SQLite` và thiết bị vừa kết nối lại Internet. |
| **Hậu điều kiện** | Các thao tác hợp lệ được đồng bộ lên MySQL không trùng lặp; các bản ghi xung đột được tách riêng để người dùng lựa chọn phiên bản giữ lại. |
| **Luồng sự kiện chính** | 1. `SyncEngine` phát hiện có mạng (hoặc người dùng nhấn nút **Đồng bộ ngay** tại màn hình `#30`).<br>2. Mobile gửi danh sách thao tác kèm `device_uuid`, `idempotency_key`, `entity_uuid`, `client_version` và `payload` lên `POST /api/v1/sync/push`.<br>3. `SyncService` kiểm tra `idempotency_key` trong bảng `sync_logs`. Nếu đã `success` trước đó thì trả kết quả cũ ngay lập tức (chống tạo trùng).<br>4. Với thao tác `create`, nếu `entity_uuid` chưa tồn tại thì tạo bản ghi mới; nếu đã tồn tại thì bỏ qua tạo trùng.<br>5. Với thao tác `update`/`delete`, nếu `server_version == client_version` thì cập nhật và tăng `version + 1`.<br>6. Mobile gọi tiếp `GET /api/v1/sync/pull` để cập nhật dữ liệu mới nhất từ Server về `Expo SQLite`. |
| **Luồng ngoại lệ** | **5a. Xảy ra xung đột dữ liệu (`server_version > client_version`):** Server không ghi đè mà lưu vào `sync_logs` với `status = 'conflict'` kèm `conflict_server_snapshot`. Trên màn hình `#30`, người dùng xem cả 2 phiên bản và chọn **Giữ bản trên máy (`keep_client`)** hoặc **Giữ bản Server (`keep_server`)**. |

### 2.4. Đặc tả Use Case UC13: Admin tra cứu giao dịch kiểm toán & Ghi `admin_logs`
| Thuộc tính | Nội dung chi tiết |
| :--- | :--- |
| **Mã & Tên Use Case** | **UC13:** Xem danh sách/chi tiết giao dịch người dùng trên Website Admin & Tự động ghi nhật ký kiểm toán |
| **Tác nhân (Actor)** | Quản trị viên hệ thống (`Admin`) |
| **Tiền điều kiện** | Đăng nhập thành công vào Website Admin với tài khoản có vai trò `admin`. |
| **Hậu điều kiện** | Admin xem được thông tin giao dịch ở chế độ chỉ đọc (Read-Only); một bản ghi kiểm toán mới được thêm vào bảng `admin_logs`. |
| **Luồng sự kiện chính** | 1. Admin truy cập trang **Danh sách giao dịch (`/admin/transactions`)** hoặc **Chi tiết giao dịch (`/admin/transactions/{id}`)**.<br>2. Middleware `EnsureUserIsAdmin` xác thực quyền Admin.<br>3. `TransactionAuditController` truy vấn thông tin giao dịch và gọi `AdminAuditService::log()` ghi nhận `admin_id`, `target_user_id`, `action` (`VIEW_USER_TRANSACTIONS_LIST` / `VIEW_TRANSACTION_DETAIL`), `target_record_id`, `ip_address`, `user_agent` và thời gian vào bảng `admin_logs`.<br>4. Giao diện hiển thị chi tiết giao dịch mà không cung cấp bất kỳ nút hay API sửa/xóa giao dịch cá nhân nào. |

---

## 3. SƠ ĐỒ HOẠT ĐỘNG (ACTIVITY DIAGRAMS)

### 3.1. Activity Diagram: Thêm giao dịch Chi tiêu (Hỗ trợ cả Trực tuyến & Ngoại tuyến + Cảnh báo Ngân sách)

```mermaid
flowchart TD
    Start(["Bắt đầu: Mở màn hình Thêm khoản chi (#8)"]) --> Input["Chọn Ví, Danh mục, nhập Số tiền, Ngày giờ & Đính kèm ảnh hóa đơn"]
    Input --> Validate{"Kiểm tra dữ liệu Form\n(Số tiền > 0, đã chọn Ví & Danh mục?)"}
    Validate -- "Không hợp lệ" --> ShowErr["Hiển thị thông báo lỗi Tiếng Việt trên Form"] --> Input
    Validate -- "Hợp lệ" --> GenUUID["Sinh mã định danh duy nhất UUID v4 cho giao dịch"]
    GenUUID --> CheckNet{"Gửi Request POST /api/v1/transactions\nCó kết nối được Server?"}

    CheckNet -- "Mất kết nối mạng (Offline)" --> SaveSQLite["Lưu vào bảng local_transactions &\nTrừ số dư tạm trong local_wallets (Expo SQLite)"]
    SaveSQLite --> Enqueue["Đẩy thao tác kèm idempotency_key vào bảng sync_queue (status = pending)"]
    Enqueue --> NotifyOffline["Hiển thị thông báo: Đã lưu ngoại tuyến vào SQLite"] --> End(["Kết thúc"])

    CheckNet -- "Kết nối thành công (Online)" --> BeginTx["Server mở DB::transaction() &\nKhóa dòng ví lockForUpdate()"]
    BeginTx --> CalcRate["Tra cứu tỷ giá tại thời điểm giao dịch &\nTính converted_amount (DECIMAL 19,4)"]
    CalcRate --> UpdateWallet["Trừ số tiền khỏi wallets.current_balance &\nLưu bản ghi transactions + transaction_images"]
    UpdateWallet --> RecalcBudget["BudgetService tính lại spent_amount của Ngân sách tháng & danh mục"]
    RecalcBudget --> CheckThreshold{"Kiểm tra tỷ lệ % sử dụng ngân sách"}
    CheckThreshold -- ">= 100%" --> AlertExceed["Tạo thông báo Vượt ngân sách (budget_exceeded)"]
    CheckThreshold -- ">= 80% và < 100%" --> AlertWarn["Tạo thông báo Gần vượt ngân sách (budget_warning)"]
    CheckThreshold -- "< 80%" --> CommitTx["Commit DB Transaction & Cập nhật Cache SQLite"]
    AlertExceed --> CommitTx
    AlertWarn --> CommitTx
    CommitTx --> End
```

### 3.2. Activity Diagram: Chuyển tiền nội bộ giữa các ví (DB Transaction)

```mermaid
flowchart TD
    Start(["Bắt đầu: Mở màn hình Chuyển tiền (#16)"]) --> SelectWallets["Chọn Ví nguồn, Ví nhận, Số tiền chuyển & Phí chuyển"]
    SelectWallets --> CheckDiff{"Ví nguồn != Ví nhận?"}
    CheckDiff -- "Trùng nhau" --> ErrSame["Báo lỗi: Ví nguồn và ví nhận không được trùng nhau"] --> SelectWallets
    CheckDiff -- "Khác nhau" --> CheckCurrency{"Hai ví khác loại tiền tệ?"}
    CheckCurrency -- "Khác loại tiền" --> LoadRate["Lấy tỷ giá quy đổi hiện hành & Tính số tiền ví nhận"]
    CheckCurrency -- "Cùng loại tiền" --> RateOne["Tỷ giá = 1.00000000, Số tiền nhận = Số tiền chuyển"]
    LoadRate --> Submit["Gửi POST /api/v1/wallet-transfers"]
    RateOne --> Submit

    Submit --> LockWallets["Server mở DB::transaction() &\nKhóa 2 ví theo thứ tự ID tăng dần (lockForUpdate)"]
    LockWallets --> CheckOwner{"Cả 2 ví thuộc quyền sở hữu của User?"}
    CheckOwner -- "Không" --> RollbackOwner["Rollback & Trả lỗi 403/422"] --> End(["Kết thúc"])
    CheckOwner -- "Đúng" --> CheckBalance{"Số dư ví nguồn >=\n(Số tiền chuyển + Phí)?"}
    CheckBalance -- "Không đủ số dư" --> RollbackBal["Rollback & Báo lỗi: Số dư ví nguồn không đủ"] --> End
    CheckBalance -- "Đủ số dư" --> DeductSource["Trừ (source_amount + transfer_fee) khỏi Ví nguồn"]
    DeductSource --> AddDest["Cộng destination_amount vào Ví nhận"]
    AddDest --> SaveTransfer["Lưu lịch sử vào bảng wallet_transfers\n(Không tính vào Thu nhập hay Chi tiêu)"]
    SaveTransfer --> Commit["Commit DB Transaction & Trả kết quả thành công"] --> End
```

### 3.3. Activity Diagram: Đồng bộ Ngoại tuyến & Xử lý Xung đột dữ liệu

```mermaid
flowchart TD
    Start(["Bắt đầu: Có kết nối Internet trở lại hoặc nhấn Đồng bộ ngay"]) --> ReadQueue["Đọc các mục status IN (pending, failed) từ bảng sync_queue (SQLite)"]
    ReadQueue --> HasItems{"Có mục chờ đồng bộ?"}
    HasItems -- "Không" --> PullOnly["Gọi GET /api/v1/sync/pull để cập nhật dữ liệu mới về SQLite"] --> End(["Kết thúc"])
    HasItems -- "Có" --> PushBatch["Gửi POST /api/v1/sync/push kèm device_uuid & danh sách items"]

    PushBatch --> LoopItem["Server duyệt từng item theo idempotency_key"]
    LoopItem --> CheckIdem{"idempotency_key đã có\ntrong sync_logs (success)?"}
    CheckIdem -- "Đã xử lý trước đó" --> ReturnReplay["Trả về kết quả thành công cũ (idempotent_replay = true)\nKhông thực thi lặp lần 2"]
    CheckIdem -- "Chưa xử lý" --> CheckOp{"Loại thao tác (operation)?"}

    CheckOp -- "create" --> CheckUUID{"entity_uuid đã tồn tại\ntrong MySQL?"}
    CheckUUID -- "Đã tồn tại" --> PreventDup["Chống tạo trùng UUID & Đánh dấu success"]
    CheckUUID -- "Chưa tồn tại" --> CreateRecord["Tạo bản ghi mới trong MySQL & Cập nhật số dư ví"]

    CheckOp -- "update / delete" --> CheckVersion{"server_version > client_version?"}
    CheckVersion -- "Không (Hợp lệ)" --> ApplyChange["Áp dụng cập nhật/xóa & Tăng version + 1"]
    CheckVersion -- "Có (Xung đột!)" --> SaveConflict["Lưu vào sync_logs với status = conflict\nkèm conflict_server_snapshot"]
    SaveConflict --> UserChoice["Hiển thị 2 phiên bản trên màn hình #30 để User chọn:\nGiữ bản trên máy (keep_client) hoặc Giữ bản Server (keep_server)"]

    ReturnReplay --> PullOnly
    PreventDup --> PullOnly
    CreateRecord --> PullOnly
    ApplyChange --> PullOnly
    UserChoice --> PullOnly
```

---

## 4. SƠ ĐỒ TUẦN TỰ (SEQUENCE DIAGRAMS)

### 4.1. Sequence Diagram: Đăng nhập, Quản lý Thiết bị và Đồng bộ Chế độ Ngôn ngữ (`vi`/`en`)

```mermaid
sequenceDiagram
    actor User as Người dùng (Mobile App)
    participant UI as LoginScreen / SettingsScreen
    participant Store as Zustand (useAppStore)
    participant Secure as Expo SecureStore
    participant API as Laravel AuthController / SettingController
    participant DB as MySQL Database

    User->>UI: Nhập username, password & nhấn Đăng nhập
    UI->>Store: login(username, password)
    Store->>API: POST /api/v1/auth/login (username, password, device_uuid, device_name)
    API->>DB: Kiểm tra User & Hash::check(password)
    API->>DB: Tạo Sanctum Token & Lưu/Cập nhật bảng user_devices
    API->>DB: Đọc user_settings (language: vi/en, theme_mode: light/dark/system)
    DB-->>API: Trả về User + Setting + PrimaryCurrency + PlainTextToken
    API-->>Store: HTTP 200 OK { user, token, device_uuid }
    Store->>Secure: Lưu token vào Expo SecureStore
    Store->>Store: Áp dụng ngôn ngữ (vi/en) & chế độ giao diện (Light/Dark)
    Store-->>UI: Điều hướng vào màn hình Tổng quan /(tabs)

    User->>UI: Chọn chuyển ngôn ngữ sang English (hoặc Tiếng Việt)
    UI->>Store: setLanguage('en', true)
    Store->>API: PUT /api/v1/settings { language: 'en' } (Header: Bearer Token)
    API->>DB: UPDATE user_settings SET language = 'en'
    API-->>Store: HTTP 200 OK (Content-Language: en)
    Store-->>UI: Cập nhật tức thì toàn bộ nhãn giao diện & tên danh mục
```

### 4.2. Sequence Diagram: Thêm giao dịch khi Ngoại tuyến và Tự động Đồng bộ khi có Internet

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant App as Mobile App (AddExpenseScreen)
    participant SQLite as Expo SQLite (local_transactions & sync_queue)
    participant Watcher as NetInfo SyncEngine
    participant Server as Laravel SyncController & SyncService
    participant MySQL as MySQL (transactions, wallets, sync_logs)

    Note over User,SQLite: Giai đoạn 1: Thiết bị đang mất kết nối Internet (Offline)
    User->>App: Nhập khoản chi 150.000 ₫ & nhấn Lưu
    App->>App: Sinh entity_uuid (UUID v4) & idempotency_key (UUID v4)
    App->>SQLite: INSERT vào local_transactions & UPDATE local_wallets
    App->>SQLite: INSERT vào sync_queue (status = 'pending')
    SQLite-->>App: Lưu cục bộ thành công
    App-->>User: Hiển thị giao dịch kèm nhãn [Ngoại tuyến]

    Note over Watcher,MySQL: Giai đoạn 2: Thiết bị có kết nối Internet trở lại (Online)
    Watcher->>Watcher: NetInfo phát hiện isConnected = true
    Watcher->>SQLite: Đọc các mục pending từ sync_queue
    Watcher->>Server: POST /api/v1/sync/push { device_uuid, items: [...] }
    Server->>MySQL: Kiểm tra idempotency_key trong sync_logs & uuid trong transactions
    Server->>MySQL: DB::transaction() -> Trừ số dư ví & INSERT transactions + sync_logs
    MySQL-->>Server: Commit thành công (server_version = 1)
    Server-->>Watcher: HTTP 200 OK { results: [{ status: 'success' }] }
    Watcher->>SQLite: Cập nhật sync_queue status = 'success'
    Watcher->>Server: GET /api/v1/sync/pull
    Server-->>Watcher: Dữ liệu mới nhất từ MySQL
    Watcher->>SQLite: Đồng bộ lại local_wallets & local_transactions
```

### 4.3. Sequence Diagram: Admin Tra cứu Giao dịch Người dùng và Tự động Ghi `admin_logs`

```mermaid
sequenceDiagram
    actor Admin as Quản trị viên (Trình duyệt)
    participant Route as Web Route + Middleware (auth, active, admin)
    participant Ctrl as TransactionAuditController
    participant Audit as AdminAuditService
    participant MySQL as MySQL (transactions, admin_logs)

    Admin->>Route: GET /admin/transactions/{id}
    Route->>Route: Kiểm tra phiên đăng nhập & user->isAdmin()
    Route->>Ctrl: show(Transaction $transaction)
    Ctrl->>MySQL: Truy vấn chi tiết giao dịch, ví, danh mục, tỷ giá lịch sử, ảnh hóa đơn
    Ctrl->>Audit: log('VIEW_TRANSACTION_DETAIL', description, 'transactions', id, user_id)
    Audit->>MySQL: INSERT INTO admin_logs (admin_id, target_user_id, action, ip_address, created_at...)
    MySQL-->>Ctrl: Hoàn tất ghi vết kiểm toán
    Ctrl-->>Admin: Render giao diện Chi tiết giao dịch (Chế độ Read-Only, không cho sửa/xóa)
```

---

## 5. SƠ ĐỒ LỚP (CLASS DIAGRAM)

```mermaid
classDiagram
    class User {
        +bigint id
        +string uuid
        +string username
        +string email
        +string full_name
        +bigint primary_currency_id
        +bool is_active
        +isAdmin() bool
        +hasRole(string slug) bool
    }

    class UserSetting {
        +bigint id
        +bigint user_id
        +string theme_mode
        +string language
        +bool daily_reminder_enabled
        +decimal budget_warning_threshold
        +bool auto_sync_enabled
    }

    class Currency {
        +bigint id
        +string code
        +string name
        +string name_en
        +string symbol
        +int decimal_places
        +bool is_default
    }

    class ExchangeRate {
        +bigint id
        +bigint from_currency_id
        +bigint to_currency_id
        +decimal rate
        +datetime effective_date
        +bool is_active
    }

    class Wallet {
        +bigint id
        +string uuid
        +bigint user_id
        +bigint currency_id
        +string name
        +string type
        +decimal initial_balance
        +decimal current_balance
        +int version
    }

    class Category {
        +bigint id
        +string uuid
        +bigint user_id
        +string name
        +string name_en
        +string type
        +bool is_system
        +int version
    }

    class Transaction {
        +bigint id
        +string uuid
        +bigint user_id
        +bigint wallet_id
        +bigint category_id
        +string type
        +decimal amount
        +decimal exchange_rate
        +decimal converted_amount
        +datetime transaction_date
        +int version
    }

    class WalletTransfer {
        +bigint id
        +string uuid
        +bigint user_id
        +bigint from_wallet_id
        +bigint to_wallet_id
        +decimal source_amount
        +decimal exchange_rate
        +decimal destination_amount
        +decimal transfer_fee
    }

    class Budget {
        +bigint id
        +string uuid
        +bigint user_id
        +int month
        +int year
        +decimal total_limit
        +decimal spent_amount
        +decimal warning_threshold
    }

    class SavingsGoal {
        +bigint id
        +string uuid
        +bigint user_id
        +string name
        +decimal target_amount
        +decimal current_amount
        +date deadline_date
        +string status
    }

    class SyncLog {
        +bigint id
        +bigint user_id
        +string idempotency_key
        +string entity_type
        +string entity_uuid
        +string operation
        +string status
    }

    class AdminLog {
        +bigint id
        +bigint admin_id
        +bigint target_user_id
        +string action
        +string target_table
        +string description
    }

    class TransactionService {
        +createTransaction(User user, array data, array files) Transaction
        +updateTransaction(User user, Transaction tx, array data) Transaction
        +deleteTransaction(User user, Transaction tx) void
    }

    class TransferService {
        +createTransfer(User user, array data) WalletTransfer
        +deleteTransfer(WalletTransfer transfer) void
    }

    class SyncService {
        +pushBatch(User user, string deviceUuid, array items) array
        +pullChanges(User user, string since) array
        +resolveConflict(User user, SyncLog log, string resolution) array
    }

    User "1" --> "1" UserSetting : sở hữu
    User "1" --> "*" Wallet : quản lý
    User "1" --> "*" Transaction : thực hiện
    User "1" --> "*" WalletTransfer : chuyển tiền
    User "1" --> "*" Budget : thiết lập
    User "1" --> "*" SavingsGoal : tiết kiệm
    User "1" --> "*" SyncLog : đồng bộ
    User "1" --> "*" AdminLog : kiểm toán
    Currency "1" --> "*" Wallet : đơn vị tiền
    Currency "1" --> "*" ExchangeRate : tỷ giá
    Wallet "1" --> "*" Transaction : phát sinh
    Category "1" --> "*" Transaction : phân loại
    TransactionService ..> Transaction : xử lý
    TransactionService ..> Wallet : cập nhật số dư
    TransferService ..> WalletTransfer : xử lý
    SyncService ..> SyncLog : ghi nhật ký
```