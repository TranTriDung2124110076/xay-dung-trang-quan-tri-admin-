<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Category;
class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
      Category::insert([
            ['name' => 'Áo Thun', 'slug' => 'ao-thun'],
            ['name' => 'Quần Jean', 'slug' => 'quan-jean'],
            ['name' => 'Giày Sneaker', 'slug' => 'giay-sneaker'],
        ]);
    }
}
