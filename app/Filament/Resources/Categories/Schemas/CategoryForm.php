<?php

namespace App\Filament\Resources\Categories\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class CategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Thông tin danh mục')
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Tên danh mục')
                            ->required()
                            ->maxLength(255),

                        TextInput::make('slug')
                            ->label('Đường dẫn (slug)')
                            ->maxLength(255)
                            ->unique(ignoreRecord: true)
                            ->helperText('Để trống sẽ tự tạo từ tên danh mục.'),
                    ]),
            ]);
    }
}
