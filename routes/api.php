<?php
use App\Http\Controllers\Api\ProductController;

Route::get('/products', [ProductController::class, 'getProducts']);
Route::get('/categories', [ProductController::class, 'getCategories']);