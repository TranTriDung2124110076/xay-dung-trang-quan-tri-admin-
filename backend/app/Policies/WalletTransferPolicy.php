<?php

namespace App\Policies;

/**
 * Phân quyền cho: Lịch sử chuyển tiền giữa các ví (App\Models\WalletTransfer).
 * Chỉ chủ sở hữu (user_id) được xem / sửa / xóa - xem quy tắc tại OwnedModelPolicy.
 */
class WalletTransferPolicy extends OwnedModelPolicy
{
}
