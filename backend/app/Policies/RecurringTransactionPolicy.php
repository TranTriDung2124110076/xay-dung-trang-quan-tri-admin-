<?php

namespace App\Policies;

/**
 * Phân quyền cho: Giao dịch định kỳ (App\Models\RecurringTransaction).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class RecurringTransactionPolicy extends OwnedModelPolicy
{
}
