<?php

namespace App\Policies;

/**
 * Phân quyền cho: Thiết bị đăng nhập (App\Models\UserDevice).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class UserDevicePolicy extends OwnedModelPolicy
{
}
