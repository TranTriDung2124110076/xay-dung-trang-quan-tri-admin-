<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'ao-thun'      => 'Áo Thun',
            'quan-jean'    => 'Quần Jean',
            'giay-sneaker' => 'Giày Sneaker',
            'ao-khoac'     => 'Áo Khoác',
            'phu-kien'     => 'Phụ Kiện',
        ];

        foreach ($categories as $slug => $name) {
            Category::updateOrCreate(['slug' => $slug], ['name' => $name]);
        }
    }
}
