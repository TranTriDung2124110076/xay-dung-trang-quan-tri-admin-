<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Currency;
use App\Models\ExchangeRate;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ExchangeRateController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #9: Quản lý tỷ giá
     */
    public function index(Request $request): View
    {
        $currencies = Currency::where('is_active', true)->orderBy('code')->get();
        $query = ExchangeRate::with(['fromCurrency', 'toCurrency', 'updatedByUser']);

        if ($request->filled('from_currency_id')) {
            $query->where('from_currency_id', $request->integer('from_currency_id'));
        }
        if ($request->filled('to_currency_id')) {
            $query->where('to_currency_id', $request->integer('to_currency_id'));
        }

        $rates = $query->orderByDesc('is_active')->orderByDesc('effective_date')->paginate(20)->withQueryString();

        return view('admin.exchange_rates.index', compact('currencies', 'rates'));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'from_currency_id' => ['required', 'integer', 'exists:currencies,id'],
            'to_currency_id' => ['required', 'integer', 'exists:currencies,id', 'different:from_currency_id'],
            'rate' => ['required', 'numeric', 'gt:0'],
        ]);

        $oldRate = ExchangeRate::where('from_currency_id', $data['from_currency_id'])
            ->where('to_currency_id', $data['to_currency_id'])
            ->where('is_active', true)
            ->first();

        ExchangeRate::where('from_currency_id', $data['from_currency_id'])
            ->where('to_currency_id', $data['to_currency_id'])
            ->where('is_active', true)
            ->update(['is_active' => false]);

        $newRate = ExchangeRate::create([
            'from_currency_id' => $data['from_currency_id'],
            'to_currency_id' => $data['to_currency_id'],
            'rate' => number_format((float) $data['rate'], 8, '.', ''),
            'effective_date' => now(),
            'source' => 'admin',
            'updated_by' => $request->user()->id,
            'is_active' => true,
        ]);

        $newRate->load(['fromCurrency', 'toCurrency']);

        $this->auditService->log(
            'UPDATE_EXCHANGE_RATE',
            "Admin cập nhật tỷ giá 1 {$newRate->fromCurrency->code} = {$newRate->rate} {$newRate->toCurrency->code}.",
            'exchange_rates',
            $newRate->id,
            null,
            $oldRate ? ['rate' => $oldRate->rate] : null,
            ['rate' => $newRate->rate]
        );

        return back()->with('success', 'Đã cập nhật tỷ giá mới thành công (Không làm thay đổi giao dịch lịch sử).');
    }
}