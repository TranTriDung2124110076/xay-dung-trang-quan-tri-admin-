<?php

namespace App\Policies;

/**
 * Phân quyền cho: Ngân sách (App\Models\Budget).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class BudgetPolicy extends OwnedModelPolicy
{
}
