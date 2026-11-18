<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Product;
class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Product::insert([
            [
                'category_id' => 1,
                'name' => 'Áo thun Oversize Cotton',
                'price' => 150000,
                'stock' => 50,
                'description' => 'Áo thun nam nữ form rộng thoải mái.',
            ],
            [
                'category_id' => 2,
                'name' => 'Quần Jean ống rộng',
                'price' => 320000,
                'stock' => 30,
                'description' => 'Quần jean phong cách streetwear.',
            ],
            [
                'category_id' => 3,
                'name' => 'Giày Sneaker trắng Basic',
                'price' => 450000,
                'stock' => 20,
                'description' => 'Giày sneaker dễ phối đồ hàng ngày.',
            ],
        ]);
    }
}
