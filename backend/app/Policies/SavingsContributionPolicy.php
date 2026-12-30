<?php

namespace App\Policies;

/**
 * Phân quyền cho: Lần đóng góp tiết kiệm (App\Models\SavingsContribution).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class SavingsContributionPolicy extends OwnedModelPolicy
{
}
