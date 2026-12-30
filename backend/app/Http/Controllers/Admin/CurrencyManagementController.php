<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Currency;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class CurrencyManagementController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #8: Quản lý tiền tệ
     */
    public function index(): View
    {
        $currencies = Currency::withCount('wallets')->orderByDesc('is_default')->orderBy('code')->get();

        return view('admin.currencies.index', compact('currencies'));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:10', 'unique:currencies,code'],
            'name' => ['required', 'string', 'max:100'],
            'name_en' => ['nullable', 'string', 'max:100'],
            'symbol' => ['required', 'string', 'max:10'],
            'symbol_position' => ['required', Rule::in(['before', 'after'])],
            'decimal_places' => ['required', 'integer', 'min:0', 'max:4'],
        ]);

        $currency = Currency::create([
            'code' => strtoupper(trim($data['code'])),
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?: $data['name'],
            'symbol' => $data['symbol'],
            'symbol_position' => $data['symbol_position'],
            'decimal_places' => $data['decimal_places'],
            'is_default' => false,
            'is_active' => true,
        ]);

        $this->auditService->log(
            'CREATE_CURRENCY',
            "Admin thêm loại tiền tệ mới: {$currency->code} ({$currency->name}).",
            'currencies',
            $currency->id,
            null,
            null,
            $currency->toArray()
        );

        return back()->with('success', "Đã thêm loại tiền tệ {$currency->code} thành công.");
    }

    public function update(Request $request, Currency $currency): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'name_en' => ['nullable', 'string', 'max:100'],
            'symbol' => ['required', 'string', 'max:10'],
            'symbol_position' => ['required', Rule::in(['before', 'after'])],
            'decimal_places' => ['required', 'integer', 'min:0', 'max:4'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $old = $currency->only(['name', 'symbol', 'decimal_places', 'is_active']);
        $currency->update([
            'name' => $data['name'],
            'name_en' => $data['name_en'] ?: $data['name'],
            'symbol' => $data['symbol'],
            'symbol_position' => $data['symbol_position'],
            'decimal_places' => $data['decimal_places'],
            'is_active' => $request->boolean('is_active', true),
        ]);

        $this->auditService->log(
            'UPDATE_CURRENCY',
            "Admin cập nhật cấu hình tiền tệ {$currency->code}.",
            'currencies',
            $currency->id,
            null,
            $old,
            $currency->only(['name', 'symbol', 'decimal_places', 'is_active'])
        );

        return back()->with('success', "Đã cập nhật tiền tệ {$currency->code} thành công.");
    }
}