<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class SystemCategoryController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #7: Quản lý danh mục hệ thống
     */
    public function index(Request $request): View
    {
        $query = Category::where('is_system', true);

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }
        if ($request->filled('search')) {
            $kw = '%' . trim((string) $request->string('search')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', $kw)->orWhere('name_en', 'like', $kw);
            });
        }

        $categories = $query->orderBy('type')->orderBy('sort_order')->orderBy('id')->paginate(20)->withQueryString();

        return view('admin.categories.index', compact('categories'));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'name_en' => ['nullable', 'string', 'max:100'],
            'type' => ['required', Rule::in(['income', 'expense'])],
            'icon' => ['required', 'string', 'max:50'],
            'color' => ['required', 'string', 'max:20'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $cat = Category::create([
            'user_id' => null,
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?: $data['name'],
            'type' => $data['type'],
            'icon' => $data['icon'],
            'color' => $data['color'],
            'is_system' => true,
            'is_active' => true,
            'sort_order' => $data['sort_order'] ?? 10,
        ]);

        $this->auditService->log(
            'CREATE_SYSTEM_CATEGORY',
            "Admin thêm danh mục hệ thống mới: {$cat->name} ({$cat->type}).",
            'categories',
            $cat->id,
            null,
            null,
            $cat->toArray()
        );

        return back()->with('success', "Đã tạo danh mục hệ thống '{$cat->name}' thành công.");
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'name_en' => ['nullable', 'string', 'max:100'],
            'type' => ['required', Rule::in(['income', 'expense'])],
            'icon' => ['required', 'string', 'max:50'],
            'color' => ['required', 'string', 'max:20'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $old = $category->only(['name', 'name_en', 'type', 'icon', 'color', 'is_active']);
        $category->update([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?: $data['name'],
            'type' => $data['type'],
            'icon' => $data['icon'],
            'color' => $data['color'],
            'is_active' => $request->boolean('is_active', true),
            'version' => (int) $category->version + 1,
        ]);

        $this->auditService->log(
            'UPDATE_SYSTEM_CATEGORY',
            "Admin cập nhật danh mục hệ thống: {$category->name} (#{$category->id}).",
            'categories',
            $category->id,
            null,
            $old,
            $category->only(['name', 'name_en', 'type', 'icon', 'color', 'is_active'])
        );

        return back()->with('success', "Đã cập nhật danh mục '{$category->name}' thành công.");
    }

    public function destroy(Category $category): RedirectResponse
    {
        $name = $category->name;
        $id = $category->id;
        $category->update(['is_active' => false]);
        $category->delete();

        $this->auditService->log(
            'DELETE_SYSTEM_CATEGORY',
            "Admin xóa mềm danh mục hệ thống: {$name} (#{$id}).",
            'categories',
            $id
        );

        return back()->with('success', "Đã xóa mềm danh mục '{$name}'.");
    }
}