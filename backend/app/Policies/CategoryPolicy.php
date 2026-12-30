<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Danh mục mặc định hệ thống (is_system = true, user_id = null): mọi người dùng được xem, không ai sửa/xóa qua API.
 * Danh mục cá nhân: chỉ chủ sở hữu được xem/sửa/xóa.
 */
class CategoryPolicy extends OwnedModelPolicy
{
    public function view(User $user, Model $model): bool
    {
        /** @var Category $model */
        return $model->is_system || $this->owns($user, $model);
    }

    public function update(User $user, Model $model): bool
    {
        /** @var Category $model */
        return !$model->is_system && $this->owns($user, $model);
    }

    public function delete(User $user, Model $model): bool
    {
        /** @var Category $model */
        return !$model->is_system && $this->owns($user, $model);
    }

    public function restore(User $user, Model $model): bool
    {
        /** @var Category $model */
        return !$model->is_system && $this->owns($user, $model);
    }
}
