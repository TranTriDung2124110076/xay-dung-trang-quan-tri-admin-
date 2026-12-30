<?php

namespace App\Policies;

/**
 * Phân quyền cho: Ví tiền (App\Models\Wallet).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class WalletPolicy extends OwnedModelPolicy
{
}
