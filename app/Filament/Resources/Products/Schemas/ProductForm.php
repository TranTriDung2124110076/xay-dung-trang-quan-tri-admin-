<?php

namespace App\Filament\Resources\Products\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class ProductForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->columns(3)
            ->components([
                Section::make('Thông tin sản phẩm')
                    ->columnSpan(2)
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Tên sản phẩm')
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),

                        Select::make('category_id')
                            ->label('Danh mục')
                            ->relationship('category', 'name')
                            ->searchable()
                            ->preload()
                            ->required()
                            ->createOptionForm([
                                TextInput::make('name')
                                    ->label('Tên danh mục')
                                    ->required()
                                    ->maxLength(255),
                            ]),

                        TextInput::make('sku')
                            ->label('Mã SKU')
                            ->maxLength(50)
                            ->unique(ignoreRecord: true),

                        TextInput::make('price')
                            ->label('Giá bán')
                            ->required()
                            ->integer()
                            ->minValue(0)
                            ->suffix('₫'),

                        TextInput::make('stock')
                            ->label('Tồn kho')
                            ->required()
                            ->integer()
                            ->minValue(0)
                            ->default(0),

                        TextInput::make('slug')
                            ->label('Đường dẫn (slug)')
                            ->maxLength(255)
                            ->unique(ignoreRecord: true)
                            ->helperText('Để trống sẽ tự tạo từ tên sản phẩm.')
                            ->columnSpanFull(),

                        Textarea::make('description')
                            ->label('Mô tả')
                            ->rows(5)
                            ->columnSpanFull(),
                    ]),

                Section::make('Hình ảnh & trạng thái')
                    ->columnSpan(1)
                    ->schema([
                        FileUpload::make('image')
                            ->label('Ảnh sản phẩm')
                            ->image()
                            ->imageEditor()
                            ->disk('public')
                            ->directory('products')
                            ->visibility('public')
                            ->maxSize(2048),

                        Toggle::make('is_active')
                            ->label('Đang bán')
                            ->default(true),
                    ]),
            ]);
    }
}
