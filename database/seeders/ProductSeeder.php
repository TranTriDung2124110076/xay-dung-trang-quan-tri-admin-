<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::pluck('id', 'slug');

        $products = [
            ['ao-thun', 'ATH-001', 'Áo thun Oversize Cotton', 150000, 50, 'Áo thun nam nữ form rộng, vải cotton 100% thoáng mát.', true],
            ['ao-thun', 'ATH-002', 'Áo thun Polo Basic', 220000, 35, 'Áo polo cổ bẻ, vải cá sấu co giãn, đi làm đi chơi đều hợp.', true],
            ['ao-thun', 'ATH-003', 'Áo thun In Graphic', 180000, 8, 'Áo thun in hình phong cách streetwear, số lượng giới hạn.', true],
            ['quan-jean', 'QJ-001', 'Quần Jean ống rộng', 320000, 30, 'Quần jean phong cách streetwear, ống rộng, lưng cao.', true],
            ['quan-jean', 'QJ-002', 'Quần Jean Slim Fit', 350000, 25, 'Quần jean ôm vừa, co giãn nhẹ, màu xanh đậm.', true],
            ['quan-jean', 'QJ-003', 'Quần Jean Rách Gối', 380000, 3, 'Quần jean rách gối cá tính, wash nhẹ.', true],
            ['giay-sneaker', 'GS-001', 'Giày Sneaker trắng Basic', 450000, 20, 'Giày sneaker dễ phối đồ hàng ngày, đế cao su êm chân.', true],
            ['giay-sneaker', 'GS-002', 'Giày Sneaker Chunky', 590000, 12, 'Giày đế dày tôn dáng, phối được với nhiều phong cách.', true],
            ['giay-sneaker', 'GS-003', 'Giày Sneaker Cao Cổ', 520000, 0, 'Giày cao cổ phong cách retro. Tạm hết hàng.', true],
            ['ao-khoac', 'AK-001', 'Áo khoác Bomber', 480000, 18, 'Áo khoác bomber lớp lót mỏng, chống gió nhẹ.', true],
            ['ao-khoac', 'AK-002', 'Áo khoác Hoodie Nỉ', 390000, 40, 'Hoodie nỉ bông dày dặn, mũ hai lớp.', true],
            ['phu-kien', 'PK-001', 'Nón lưỡi trai Basic', 99000, 60, 'Nón lưỡi trai thêu logo, khoá điều chỉnh phía sau.', true],
            ['phu-kien', 'PK-002', 'Balo Canvas Mini', 275000, 22, 'Balo canvas chống nước nhẹ, ngăn laptop 13 inch.', false],
        ];

        foreach ($products as [$cat, $sku, $name, $price, $stock, $desc, $active]) {
            Product::updateOrCreate(
                ['sku' => $sku],
                [
                    'category_id' => $categories[$cat] ?? null,
                    'name'        => $name,
                    'slug'        => Str::slug($name),
                    'price'       => $price,
                    'stock'       => $stock,
                    'description' => $desc,
                    'is_active'   => $active,
                ]
            );
        }
    }
}
