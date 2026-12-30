<?php

namespace App\Services;

use App\Models\Currency;
use App\Models\ExchangeRate;
use Carbon\CarbonInterface;

/**
 * Dịch vụ xử lý Đa tiền tệ, Tỷ giá lịch sử và Làm tròn chính xác theo từng loại tiền tệ.
 */
class CurrencyService
{
    /**
     * Quy đổi số tiền giữa hai loại tiền tệ theo ID.
     *
     * @return array{exchange_rate:string, converted_amount:string, target_currency:Currency|null}
     */
    public function convert(
        string|float $amount,
        int $fromCurrencyId,
        int $toCurrencyId,
        ?CarbonInterface $atDate = null
    ): array {
        $targetCurrency = Currency::find($toCurrencyId);
        $exchangeRate = $this->getRateAt($fromCurrencyId, $toCurrencyId, $atDate);
        $convertedAmount = $this->convertAmount($amount, $exchangeRate, $targetCurrency);

        return [
            'exchange_rate' => $exchangeRate,
            'converted_amount' => $convertedAmount,
            'target_currency' => $targetCurrency,
        ];
    }

    /**
     * Lấy tỷ giá quy đổi từ $fromCurrencyId sang $toCurrencyId tại thời điểm $atDate.
     * Nếu 2 loại tiền giống nhau thì tỷ giá luôn là 1.00000000.
     */
    public function getRateAt(int $fromCurrencyId, int $toCurrencyId, ?CarbonInterface $atDate = null): string
    {
        if ($fromCurrencyId === $toCurrencyId) {
            return '1.00000000';
        }

        $query = ExchangeRate::where('from_currency_id', $fromCurrencyId)
            ->where('to_currency_id', $toCurrencyId);

        if ($atDate) {
            $historical = (clone $query)
                ->where('effective_date', '<=', $atDate)
                ->orderByDesc('effective_date')
                ->orderByDesc('id')
                ->first();

            if ($historical) {
                return number_format((float) $historical->rate, 8, '.', '');
            }
        }

        $activeRate = $query->where('is_active', true)
            ->orderByDesc('effective_date')
            ->orderByDesc('id')
            ->first();

        if ($activeRate) {
            return number_format((float) $activeRate->rate, 8, '.', '');
        }

        // Trường hợp dự phòng: tìm tỷ giá nghịch đảo
        $reverseRate = ExchangeRate::where('from_currency_id', $toCurrencyId)
            ->where('to_currency_id', $fromCurrencyId)
            ->where('is_active', true)
            ->orderByDesc('effective_date')
            ->first();

        if ($reverseRate && (float) $reverseRate->rate > 0) {
            return number_format(1 / (float) $reverseRate->rate, 8, '.', '');
        }

        return '1.00000000';
    }

    /**
     * Quy đổi số tiền theo tỷ giá và làm tròn đúng số chữ số thập phân (decimal_places) của tiền tệ đích.
     */
    public function convertAmount(string|float $amount, string|float $exchangeRate, ?Currency $targetCurrency = null): string
    {
        $decimals = $targetCurrency ? (int) $targetCurrency->decimal_places : 4;
        $raw = (float) $amount * (float) $exchangeRate;
        $rounded = round($raw, $decimals, PHP_ROUND_HALF_UP);

        return number_format($rounded, 4, '.', '');
    }

    /**
     * Làm tròn số tiền theo cấu hình decimal_places của một loại tiền tệ.
     */
    public function roundByCurrency(string|float $amount, Currency $currency): string
    {
        $rounded = round((float) $amount, (int) $currency->decimal_places, PHP_ROUND_HALF_UP);

        return number_format($rounded, 4, '.', '');
    }
}