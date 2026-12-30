<?php

namespace App\Policies;

/**
 * Phân quyền cho: Giao dịch thu/chi (App\Models\Transaction).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class TransactionPolicy extends OwnedModelPolicy
{
}
