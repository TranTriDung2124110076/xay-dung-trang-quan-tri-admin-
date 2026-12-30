<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Policy gốc cho mọi dữ liệu thuộc sở hữu cá nhân (có cột user_id).
 *
 * Quy tắc bảo mật cốt lõi: người dùng CHỈ được xem / sửa / xóa bản ghi có user_id trùng với id của mình.
 * Admin KHÔNG được bỏ qua quy tắc này qua API cá nhân. Admin xem dữ liệu qua Website Admin
 * (chỉ xem, có ghi nhật ký admin_logs) - được xây dựng ở Giai đoạn 9.
 */
abstract class OwnedModelPolicy
{
    protected function owns(User $user, Model $model): bool
    {
        return (int) $model->getAttribute('user_id') === (int) $user->id;
    }

    public function viewAny(User $user): bool
    {
        return true; // Danh sách luôn được lọc theo user_id ở tầng truy vấn
    }

    public function view(User $user, Model $model): bool
    {
        return $this->owns($user, $model);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Model $model): bool
    {
        return $this->owns($user, $model);
    }

    public function delete(User $user, Model $model): bool
    {
        return $this->owns($user, $model);
    }

    public function restore(User $user, Model $model): bool
    {
        return $this->owns($user, $model);
    }

    public function forceDelete(User $user, Model $model): bool
    {
        return false; // Dữ liệu tài chính chỉ xóa mềm, không cho xóa vĩnh viễn qua API
    }
}
