<?php

namespace App\Policies;

/**
 * Phân quyền cho: Mục tiêu tiết kiệm (App\Models\SavingsGoal).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class SavingsGoalPolicy extends OwnedModelPolicy
{
}
