<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;

class ProductController extends Controller
{
    // Lấy danh sách sản phẩm đang bán kèm danh mục
    public function getProducts()
    {
        $products = Product::with('category')
            ->where('is_active', true)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $products,
        ], 200);
    }

    // Lấy danh sách danh mục
    public function getCategories()
    {
        return response()->json([
            'success' => true,
            'data' => Category::orderBy('name')->get(),
        ], 200);
    }
}
