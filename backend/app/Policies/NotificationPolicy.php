<?php

namespace App\Policies;

/**
 * Phân quyền cho: Thông báo (App\Models\Notification).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class NotificationPolicy extends OwnedModelPolicy
{
}
