<?php

return [
    'validation_failed' => 'Dữ liệu đầu vào không hợp lệ.',
    'forbidden' => 'Bạn không có quyền truy cập hoặc chỉnh sửa dữ liệu này.',
    'not_found' => 'Không tìm thấy dữ liệu yêu cầu.',
    'too_many_requests' => 'Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.',

    'validation' => [
        'username_format' => 'Tên đăng nhập chỉ được chứa chữ cái, chữ số, dấu chấm (.) và dấu gạch dưới (_).',
    ],

    'auth' => [
        'register_success' => 'Đăng ký tài khoản thành công.',
        'login_success' => 'Đăng nhập thành công.',
        'logout_success' => 'Đăng xuất thành công.',
        'invalid_credentials' => 'Tên đăng nhập hoặc mật khẩu không chính xác.',
        'account_locked' => 'Tài khoản của bạn đã bị khóa bởi Quản trị viên.',
        'unauthenticated' => 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.',
        'admin_only' => 'Chức năng này chỉ dành cho Quản trị viên hệ thống.',
    ],

    'password' => [
        'current_incorrect' => 'Mật khẩu hiện tại không chính xác.',
        'changed' => 'Đổi mật khẩu thành công. Các thiết bị khác đã được đăng xuất.',
        'reset_code_sent' => 'Nếu email tồn tại trong hệ thống, mã khôi phục mật khẩu 6 chữ số đã được gửi.',
        'reset_code_invalid' => 'Mã khôi phục mật khẩu không hợp lệ hoặc đã hết hạn.',
        'reset_success' => 'Khôi phục mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.',
        'reset_email_subject' => '[SmartExpense] Mã khôi phục mật khẩu của bạn',
        'reset_email_greeting' => 'Xin chào :name,',
        'reset_email_body' => 'Mã OTP để khôi phục mật khẩu của bạn có hiệu lực trong :minutes phút:',
        'reset_email_ignore' => 'Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.',
    ],

    'profile' => [
        'updated' => 'Cập nhật thông tin cá nhân thành công.',
        'avatar_updated' => 'Cập nhật ảnh đại diện thành công.',
        'avatar_deleted' => 'Đã xóa ảnh đại diện.',
    ],

    'settings' => [
        'updated' => 'Đã lưu cài đặt ứng dụng thành công.',
    ],

    'device' => [
        'unknown' => 'Thiết bị di động',
        'not_found' => 'Không tìm thấy thông tin thiết bị hiện tại.',
        'updated' => 'Cập nhật thông tin thiết bị thành công.',
        'revoked' => 'Đã thu hồi quyền đăng nhập của thiết bị.',
    ],

    'wallet' => [
        'created' => 'Tạo ví tiền mới thành công.',
        'updated' => 'Cập nhật thông tin ví thành công.',
        'deleted' => 'Đã xóa ví tiền thành công.',
        'not_owned' => 'Ví tiền không tồn tại hoặc không thuộc quyền sở hữu của bạn.',
    ],

    'category' => [
        'created' => 'Tạo danh mục mới thành công.',
        'updated' => 'Cập nhật danh mục thành công.',
        'deleted' => 'Đã xóa danh mục thành công.',
        'not_found' => 'Danh mục không tồn tại hoặc không hợp lệ.',
        'type_mismatch' => 'Loại danh mục không khớp với loại giao dịch (Thu nhập / Chi tiêu).',
    ],

    'transaction' => [
        'created' => 'Ghi nhận giao dịch thành công.',
        'updated' => 'Cập nhật giao dịch thành công.',
        'deleted' => 'Đã xóa giao dịch và hoàn lại số dư ví.',
        'image_uploaded' => 'Tải lên ảnh hóa đơn thành công.',
        'image_deleted' => 'Đã xóa ảnh hóa đơn.',
    ],

    'transfer' => [
        'created' => 'Chuyển tiền giữa các ví thành công.',
        'deleted' => 'Đã hủy giao dịch chuyển tiền và hoàn lại số dư cho hai ví.',
        'same_wallet' => 'Ví nguồn và ví nhận không được trùng nhau.',
        'insufficient_balance' => 'Số dư ví nguồn không đủ để thực hiện chuyển tiền và trả phí.',
    ],

    'currency' => [
        'rate_updated' => 'Cập nhật tỷ giá thành công. Giá trị các giao dịch lịch sử được giữ nguyên.',
    ],

    'budget' => [
        'created' => 'Tạo ngân sách chi tiêu thành công.',
        'updated' => 'Cập nhật ngân sách thành công.',
        'deleted' => 'Đã xóa ngân sách.',
    ],

    'savings' => [
        'goal_created' => 'Tạo mục tiêu tiết kiệm thành công.',
        'goal_updated' => 'Cập nhật mục tiêu tiết kiệm thành công.',
        'goal_deleted' => 'Đã xóa mục tiêu tiết kiệm.',
        'contribution_added' => 'Ghi nhận đóng góp tiết kiệm thành công.',
        'contribution_deleted' => 'Đã xóa khoản đóng góp và hoàn lại số dư.',
    ],

    'recurring' => [
        'created' => 'Tạo giao dịch định kỳ thành công.',
        'updated' => 'Cập nhật giao dịch định kỳ thành công.',
        'deleted' => 'Đã xóa giao dịch định kỳ.',
        'processed' => 'Đã ghi nhận giao dịch định kỳ thành công.',
        'inactive' => 'Giao dịch định kỳ này đã ngừng hoạt động.',
        'already_processed' => 'Kỳ giao dịch này đã được ghi nhận trước đó (chống tạo giao dịch trùng lặp).',
    ],

    'notification' => [
        'marked_read' => 'Đã đánh dấu đã đọc thông báo.',
        'all_marked_read' => 'Đã đánh dấu đã đọc toàn bộ thông báo.',
        'deleted' => 'Đã xóa thông báo.',
    ],

    'sync' => [
        'completed' => 'Đồng bộ dữ liệu thành công.',
        'completed_with_conflicts' => 'Đồng bộ hoàn tất nhưng có bản ghi xung đột cần bạn xác nhận.',
        'conflict_resolved' => 'Đã giải quyết xung đột dữ liệu thành công.',
    ],
];