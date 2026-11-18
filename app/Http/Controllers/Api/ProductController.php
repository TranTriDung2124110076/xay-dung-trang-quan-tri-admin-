<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // Lấy danh sách sản phẩm kèm danh mục
    public function getProducts()
    {
        $products = Product::with('category')->latest()->get();
        return response()->json([
            'success' => true,
            'data' => $products
        ], 200);
    }

    // Lấy danh sách danh mục
    public function getCategories()
    {
        $categories = Category::all();
        return response()->json([
            'success' => true,
            'data' => $categories
        ], 200);
    }
}