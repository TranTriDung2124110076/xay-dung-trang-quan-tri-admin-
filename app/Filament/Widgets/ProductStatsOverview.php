<?php

namespace App\Filament\Widgets;

use App\Models\Category;
use App\Models\Product;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class ProductStatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $total = Product::count();
        $active = Product::where('is_active', true)->count();
        $lowStock = Product::where('stock', '<=', 10)->count();
        $outOfStock = Product::where('stock', '<=', 0)->count();
        $inventoryValue = (int) Product::query()->selectRaw('COALESCE(SUM(price * stock), 0) as total')->value('total');

        return [
            Stat::make('Tổng sản phẩm', number_format($total, 0, ',', '.'))
                ->description($active.' đang bán · '.Category::count().' danh mục')
                ->color('primary'),

            Stat::make('Sắp hết hàng', number_format($lowStock, 0, ',', '.'))
                ->description($outOfStock.' sản phẩm đã hết hàng')
                ->color($lowStock > 0 ? 'warning' : 'success'),

            Stat::make('Giá trị tồn kho', number_format($inventoryValue, 0, ',', '.').' ₫')
                ->description('Giá bán × số lượng tồn')
                ->color('success'),
        ];
    }
}
