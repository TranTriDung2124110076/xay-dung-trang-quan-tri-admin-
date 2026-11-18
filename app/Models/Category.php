<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Category extends Model
{
    protected $fillable = ['name', 'slug'];

    protected static function booted(): void
    {
        // Tự tạo slug duy nhất từ tên nếu để trống
        static::saving(function (Category $category) {
            if (blank($category->slug)) {
                $base = Str::slug($category->name) ?: 'danh-muc';
                $slug = $base;
                $i = 2;
                while (static::where('slug', $slug)->whereKeyNot($category->getKey())->exists()) {
                    $slug = $base.'-'.$i++;
                }
                $category->slug = $slug;
            }
        });
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
