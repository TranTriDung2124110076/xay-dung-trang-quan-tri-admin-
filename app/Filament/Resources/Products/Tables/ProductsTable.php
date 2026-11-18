<?php

namespace App\Filament\Resources\Products\Tables;

use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class ProductsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('image')
                    ->label('Ảnh')
                    ->disk('public')
                    ->square()
                    ->defaultImageUrl(fn ($record) => 'https://ui-avatars.com/api/?size=96&background=f59e0b&color=fff&name='.urlencode($record->name)),

                TextColumn::make('name')
                    ->label('Tên sản phẩm')
                    ->searchable()
                    ->sortable()
                    ->description(fn ($record) => $record->sku ? 'SKU: '.$record->sku : null)
                    ->wrap(),

                TextColumn::make('category.name')
                    ->label('Danh mục')
                    ->badge()
                    ->placeholder('Chưa phân loại')
                    ->sortable(),

                TextColumn::make('price')
                    ->label('Giá bán')
                    ->money('VND', locale: 'vi')
                    ->sortable(),

                TextColumn::make('stock')
                    ->label('Tồn kho')
                    ->badge()
                    ->sortable()
                    ->color(fn (int $state): string => match (true) {
                        $state <= 0 => 'danger',
                        $state <= 10 => 'warning',
                        default => 'success',
                    })
                    ->formatStateUsing(fn (int $state): string => $state <= 0 ? 'Hết hàng' : (string) $state),

                ToggleColumn::make('is_active')
                    ->label('Đang bán'),

                TextColumn::make('created_at')
                    ->label('Ngày tạo')
                    ->dateTime('d/m/Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('created_at', 'desc')
            ->striped()
            ->filters([
                SelectFilter::make('category_id')
                    ->label('Danh mục')
                    ->relationship('category', 'name')
                    ->searchable()
                    ->preload(),

                TernaryFilter::make('is_active')
                    ->label('Trạng thái')
                    ->placeholder('Tất cả')
                    ->trueLabel('Đang bán')
                    ->falseLabel('Ngừng bán'),

                Filter::make('low_stock')
                    ->label('Sắp hết hàng (≤ 10)')
                    ->query(fn (Builder $query): Builder => $query->where('stock', '<=', 10))
                    ->toggle(),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    BulkAction::make('activate')
                        ->label('Mở bán')
                        ->icon(Heroicon::OutlinedCheckCircle)
                        ->color('success')
                        ->action(fn (Collection $records) => $records->each->update(['is_active' => true]))
                        ->deselectRecordsAfterCompletion(),

                    BulkAction::make('deactivate')
                        ->label('Ngừng bán')
                        ->icon(Heroicon::OutlinedXCircle)
                        ->color('gray')
                        ->action(fn (Collection $records) => $records->each->update(['is_active' => false]))
                        ->deselectRecordsAfterCompletion(),

                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateHeading('Chưa có sản phẩm nào')
            ->emptyStateDescription('Bấm "Tạo sản phẩm" để thêm sản phẩm đầu tiên.');
    }
}
