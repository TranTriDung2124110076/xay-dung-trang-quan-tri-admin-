<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/v1/categories - Danh sách danh mục mặc định hệ thống + danh mục cá nhân của người dùng
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Category::where(function ($q) use ($user) {
            $q->where('is_system', true)
                ->orWhere('user_id', $user->id);
        });

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        } else {
            $query->where('is_active', true);
        }

        $categories = $query
            ->orderBy('type')
            ->orderByDesc('is_system')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return $this->success(CategoryResource::collection($categories));
    }

    /**
     * POST /api/v1/categories - Tạo danh mục cá nhân mới
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $data = $request->validated();

        $category = Category::create([
            'uuid' => $data['uuid'] ?? null,
            'user_id' => $request->user()->id,
            'parent_id' => $data['parent_id'] ?? null,
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?? $data['name'],
            'type' => $data['type'],
            'icon' => $data['icon'] ?? 'tag-outline',
            'color' => $data['color'] ?? '#1976D2',
            'is_system' => false,
            'is_active' => true,
            'sort_order' => $data['sort_order'] ?? 10,
            'version' => 1,
            'synced_at' => now(),
        ]);

        return $this->success(new CategoryResource($category), __('messages.category.created'), 201);
    }

    /**
     * GET /api/v1/categories/{category}
     */
    public function show(Category $category): JsonResponse
    {
        $this->authorize('view', $category);

        return $this->success(new CategoryResource($category));
    }

    /**
     * PUT /api/v1/categories/{category} - Chỉ cho phép sửa danh mục cá nhân (CategoryPolicy chặn sửa danh mục hệ thống)
     */
    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $this->authorize('update', $category);

        $category->fill($request->validated());
        $category->version = (int) $category->version + 1;
        $category->synced_at = now();
        $category->save();

        return $this->success(new CategoryResource($category), __('messages.category.updated'));
    }

    /**
     * DELETE /api/v1/categories/{category} - Xóa mềm danh mục cá nhân
     */
    public function destroy(Category $category): JsonResponse
    {
        $this->authorize('delete', $category);

        $category->version = (int) $category->version + 1;
        $category->is_active = false;
        $category->save();
        $category->delete();

        return $this->success(null, __('messages.category.deleted'));
    }
}