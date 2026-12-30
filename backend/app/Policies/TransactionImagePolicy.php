<?php

namespace App\Policies;

use App\Models\TransactionImage;
use App\Models\User;

/**
 * Ảnh hóa đơn không có cột user_id => kiểm tra quyền sở hữu thông qua giao dịch cha.
 */
class TransactionImagePolicy
{
    private function owns(User $user, TransactionImage $image): bool
    {
        $transaction = $image->transaction()->withTrashed()->first();

        return $transaction !== null && (int) $transaction->user_id === (int) $user->id;
    }

    public function view(User $user, TransactionImage $image): bool
    {
        return $this->owns($user, $image);
    }

    public function delete(User $user, TransactionImage $image): bool
    {
        return $this->owns($user, $image);
    }
}
