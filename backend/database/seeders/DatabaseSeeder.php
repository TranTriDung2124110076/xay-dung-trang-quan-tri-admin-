<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\BudgetCategory;
use App\Models\Category;
use App\Models\Currency;
use App\Models\ExchangeRate;
use App\Models\RecurringTransaction;
use App\Models\Role;
use App\Models\SavingsContribution;
use App\Models\SavingsGoal;
use App\Models\SystemSetting;
use App\Models\Transaction;
use App\Models\User;
use App\Models\UserSetting;
use App\Models\Wallet;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Tạo vai trò hệ thống (Roles)
        $adminRole = Role::updateOrCreate(
            ['slug' => 'admin'],
            [
                'name' => 'Quản trị viên',
                'name_en' => 'Administrator',
                'description' => 'Quản trị toàn bộ hệ thống, danh mục mặc định, tiền tệ, tỷ giá và người dùng',
            ]
        );

        $userRole = Role::updateOrCreate(
            ['slug' => 'user'],
            [
                'name' => 'Người dùng cá nhân',
                'name_en' => 'Personal User',
                'description' => 'Người dùng sử dụng ứng dụng quản lý chi tiêu cá nhân',
            ]
        );

        // 2. Tạo 5 loại tiền tệ (VND, USD, EUR, JPY, KRW)
        $currenciesData = [
            [
                'code' => 'VND',
                'name' => 'Đồng Việt Nam',
                'name_en' => 'Vietnamese Dong',
                'symbol' => '₫',
                'symbol_position' => 'after',
                'decimal_places' => 0,
                'thousand_separator' => '.',
                'decimal_separator' => ',',
                'is_default' => true,
                'is_active' => true,
            ],
            [
                'code' => 'USD',
                'name' => 'Đô la Mỹ',
                'name_en' => 'US Dollar',
                'symbol' => '$',
                'symbol_position' => 'before',
                'decimal_places' => 2,
                'thousand_separator' => ',',
                'decimal_separator' => '.',
                'is_default' => false,
                'is_active' => true,
            ],
            [
                'code' => 'EUR',
                'name' => 'Đồng Euro',
                'name_en' => 'Euro',
                'symbol' => '€',
                'symbol_position' => 'before',
                'decimal_places' => 2,
                'thousand_separator' => '.',
                'decimal_separator' => ',',
                'is_default' => false,
                'is_active' => true,
            ],
            [
                'code' => 'JPY',
                'name' => 'Yên Nhật',
                'name_en' => 'Japanese Yen',
                'symbol' => '¥',
                'symbol_position' => 'before',
                'decimal_places' => 0,
                'thousand_separator' => ',',
                'decimal_separator' => '.',
                'is_default' => false,
                'is_active' => true,
            ],
            [
                'code' => 'KRW',
                'name' => 'Won Hàn Quốc',
                'name_en' => 'South Korean Won',
                'symbol' => '₩',
                'symbol_position' => 'before',
                'decimal_places' => 0,
                'thousand_separator' => ',',
                'decimal_separator' => '.',
                'is_default' => false,
                'is_active' => true,
            ],
        ];

        $currencyMap = [];
        foreach ($currenciesData as $cData) {
            $currencyMap[$cData['code']] = Currency::updateOrCreate(['code' => $cData['code']], $cData);
        }

        // 3. Tạo bảng tỷ giá quy đổi chuẩn giữa tất cả các cặp tiền tệ (Quy chiếu qua VND)
        $toVndRates = [
            'VND' => 1.0,
            'USD' => 25400.0,
            'EUR' => 27500.0,
            'JPY' => 165.0,
            'KRW' => 18.5,
        ];

        foreach ($toVndRates as $fromCode => $fromToVnd) {
            foreach ($toVndRates as $toCode => $toToVnd) {
                if ($fromCode === $toCode) {
                    continue;
                }
                $rate = round($fromToVnd / $toToVnd, 8);
                ExchangeRate::updateOrCreate(
                    [
                        'from_currency_id' => $currencyMap[$fromCode]->id,
                        'to_currency_id' => $currencyMap[$toCode]->id,
                        'is_active' => true,
                    ],
                    [
                        'rate' => $rate,
                        'effective_date' => now()->subDays(30),
                        'source' => 'system_default',
                    ]
                );
            }
        }

        // 4. Tạo danh mục mặc định hệ thống (6 Thu nhập + 8 Chi tiêu, hỗ trợ song ngữ VI/EN)
        $systemCategories = [
            // Thu nhập (income)
            ['name' => 'Lương', 'name_en' => 'Salary', 'type' => 'income', 'icon' => 'cash-multiple', 'color' => '#2E7D32', 'sort_order' => 1],
            ['name' => 'Thưởng', 'name_en' => 'Bonus', 'type' => 'income', 'icon' => 'gift-outline', 'color' => '#388E3C', 'sort_order' => 2],
            ['name' => 'Kinh doanh', 'name_en' => 'Business', 'type' => 'income', 'icon' => 'storefront-outline', 'color' => '#0288D1', 'sort_order' => 3],
            ['name' => 'Đầu tư', 'name_en' => 'Investment', 'type' => 'income', 'icon' => 'chart-line', 'color' => '#7B1FA2', 'sort_order' => 4],
            ['name' => 'Thu nhập khác', 'name_en' => 'Other Income', 'type' => 'income', 'icon' => 'plus-circle-outline', 'color' => '#00796B', 'sort_order' => 5],
            ['name' => 'Lãi tiền gửi', 'name_en' => 'Savings Interest', 'type' => 'income', 'icon' => 'bank-plus', 'color' => '#00897B', 'sort_order' => 6],

            // Chi tiêu (expense)
            ['name' => 'Ăn uống', 'name_en' => 'Food & Dining', 'type' => 'expense', 'icon' => 'silverware-fork-knife', 'color' => '#E65100', 'sort_order' => 1],
            ['name' => 'Mua sắm', 'name_en' => 'Shopping', 'type' => 'expense', 'icon' => 'shopping-outline', 'color' => '#D81B60', 'sort_order' => 2],
            ['name' => 'Đi lại', 'name_en' => 'Transportation', 'type' => 'expense', 'icon' => 'car-outline', 'color' => '#1976D2', 'sort_order' => 3],
            ['name' => 'Học tập', 'name_en' => 'Education', 'type' => 'expense', 'icon' => 'school-outline', 'color' => '#3949AB', 'sort_order' => 4],
            ['name' => 'Giải trí', 'name_en' => 'Entertainment', 'type' => 'expense', 'icon' => 'gamepad-variant-outline', 'color' => '#8E24AA', 'sort_order' => 5],
            ['name' => 'Hóa đơn', 'name_en' => 'Bills & Utilities', 'type' => 'expense', 'icon' => 'file-document-outline', 'color' => '#F57C00', 'sort_order' => 6],
            ['name' => 'Sức khỏe', 'name_en' => 'Healthcare', 'type' => 'expense', 'icon' => 'medical-bag', 'color' => '#C62828', 'sort_order' => 7],
            ['name' => 'Chi phí khác', 'name_en' => 'Other Expense', 'type' => 'expense', 'icon' => 'dots-horizontal-circle-outline', 'color' => '#546E7A', 'sort_order' => 8],
        ];

        $categoryMap = [];
        foreach ($systemCategories as $cat) {
            $categoryMap[$cat['name']] = Category::updateOrCreate(
                ['name' => $cat['name'], 'is_system' => true],
                array_merge($cat, [
                    'user_id' => null,
                    'is_system' => true,
                    'is_active' => true,
                ])
            );
        }

        // 5. Tạo tài khoản Admin mẫu an toàn
        $admin = User::updateOrCreate(
            ['username' => 'admin'],
            [
                'email' => 'admin@smartexpense.vn',
                'password' => Hash::make('Admin@123456'),
                'full_name' => 'Quản Trị Viên Hệ Thống',
                'phone' => '0901234567',
                'primary_currency_id' => $currencyMap['VND']->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $admin->roles()->syncWithoutDetaching([$adminRole->id]);
        UserSetting::updateOrCreate(
            ['user_id' => $admin->id],
            [
                'theme_mode' => 'system',
                'language' => 'vi',
                'daily_reminder_enabled' => false,
                'budget_alert_enabled' => true,
                'budget_warning_threshold' => 80.00,
                'auto_sync_enabled' => true,
            ]
        );

        // 6. Tạo tài khoản Sinh viên (User) mẫu để kiểm thử đầy đủ tính năng
        $student = User::updateOrCreate(
            ['username' => 'trantridung'],
            [
                'email' => 'trantridung@student.edu.vn',
                'password' => Hash::make('User@123456'),
                'full_name' => 'Trần Trí Dũng (2124110076)',
                'phone' => '0987654321',
                'primary_currency_id' => $currencyMap['VND']->id,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $student->roles()->syncWithoutDetaching([$userRole->id]);
        UserSetting::updateOrCreate(
            ['user_id' => $student->id],
            [
                'theme_mode' => 'system',
                'language' => 'vi',
                'daily_reminder_enabled' => true,
                'daily_reminder_time' => '20:00:00',
                'budget_alert_enabled' => true,
                'budget_warning_threshold' => 80.00,
                'auto_sync_enabled' => true,
            ]
        );

        // 7. Tạo 3 Ví mẫu đa tiền tệ cho tài khoản Sinh viên (Tiền mặt VND, Ngân hàng VND, Tiết kiệm USD)
        $cashWallet = Wallet::updateOrCreate(
            ['user_id' => $student->id, 'name' => 'Ví Tiền Mặt'],
            [
                'currency_id' => $currencyMap['VND']->id,
                'type' => 'cash',
                'initial_balance' => 2000000,
                'current_balance' => 1650000,
                'color' => '#2E7D32',
                'icon' => 'cash',
                'note' => 'Tiền mặt chi tiêu sinh hoạt hàng ngày',
                'is_included_in_total' => true,
                'is_active' => true,
            ]
        );

        $bankWallet = Wallet::updateOrCreate(
            ['user_id' => $student->id, 'name' => 'Ngân hàng Vietcombank'],
            [
                'currency_id' => $currencyMap['VND']->id,
                'type' => 'bank',
                'initial_balance' => 10000000,
                'current_balance' => 14200000,
                'interest_rate' => 4,
                'color' => '#1565C0',
                'icon' => 'bank',
                'note' => 'Tài khoản nhận lương & học bổng',
                'is_included_in_total' => true,
                'is_active' => true,
            ]
        );

        $usdWallet = Wallet::updateOrCreate(
            ['user_id' => $student->id, 'name' => 'Quỹ Dự Phòng USD'],
            [
                'currency_id' => $currencyMap['USD']->id,
                'type' => 'savings',
                'initial_balance' => 200.00,
                'current_balance' => 250.00,
                'color' => '#6A1B9A',
                'icon' => 'piggy-bank',
                'note' => 'Ví ngoại tệ USD tiết kiệm',
                'is_included_in_total' => true,
                'is_active' => true,
            ]
        );

        // 8. Tạo các giao dịch mẫu (Thu nhập & Chi tiêu) thực tế trong tháng hiện tại
        if (Transaction::where('user_id', $student->id)->count() === 0) {
            Transaction::create([
                'user_id' => $student->id,
                'wallet_id' => $bankWallet->id,
                'category_id' => $categoryMap['Lương']->id,
                'currency_id' => $currencyMap['VND']->id,
                'type' => 'income',
                'amount' => 6000000,
                'primary_currency_id' => $currencyMap['VND']->id,
                'exchange_rate' => 1.00000000,
                'converted_amount' => 6000000,
                'transaction_date' => now()->startOfMonth()->addDays(4),
                'title' => 'Lương thực tập lập trình tháng này',
                'note' => 'Nhận lương chuyển khoản qua Vietcombank',
            ]);

            Transaction::create([
                'user_id' => $student->id,
                'wallet_id' => $cashWallet->id,
                'category_id' => $categoryMap['Ăn uống']->id,
                'currency_id' => $currencyMap['VND']->id,
                'type' => 'expense',
                'amount' => 350000,
                'primary_currency_id' => $currencyMap['VND']->id,
                'exchange_rate' => 1.00000000,
                'converted_amount' => 350000,
                'transaction_date' => now()->subDays(2),
                'title' => 'Ăn trưa và cà phê học nhóm',
                'note' => 'Chi tiêu ăn uống tuần này',
            ]);

            Transaction::create([
                'user_id' => $student->id,
                'wallet_id' => $bankWallet->id,
                'category_id' => $categoryMap['Học tập']->id,
                'currency_id' => $currencyMap['VND']->id,
                'type' => 'expense',
                'amount' => 530000,
                'primary_currency_id' => $currencyMap['VND']->id,
                'exchange_rate' => 1.00000000,
                'converted_amount' => 530000,
                'transaction_date' => now()->subDays(1),
                'title' => 'Mua giáo trình và khóa học React Native',
                'note' => 'Phục vụ làm đồ án môn học',
            ]);

            // Giao dịch thu ngoại tệ USD có lưu tỷ giá lịch sử
            Transaction::create([
                'user_id' => $student->id,
                'wallet_id' => $usdWallet->id,
                'category_id' => $categoryMap['Thưởng']->id,
                'currency_id' => $currencyMap['USD']->id,
                'type' => 'income',
                'amount' => 50.00,
                'primary_currency_id' => $currencyMap['VND']->id,
                'exchange_rate' => 25400.00000000,
                'converted_amount' => 1270000,
                'transaction_date' => now()->subDays(3),
                'title' => 'Thưởng dự án Freelance quốc tế',
                'note' => 'Nhận 50 USD theo tỷ giá lịch sử 25,400 VND/USD',
            ]);
        }

        // 9. Tạo mẫu Ngân sách tháng hiện tại
        $budget = Budget::updateOrCreate(
            [
                'user_id' => $student->id,
                'month' => (int) now()->format('n'),
                'year' => (int) now()->format('Y'),
            ],
            [
                'currency_id' => $currencyMap['VND']->id,
                'name' => 'Ngân sách sinh hoạt tháng '.now()->format('m/Y'),
                'start_date' => now()->startOfMonth()->toDateString(),
                'end_date' => now()->endOfMonth()->toDateString(),
                'total_limit' => 4500000,
                'spent_amount' => 880000,
                'warning_threshold' => 80.00,
                'note' => 'Kiểm soát chi tiêu sinh viên dưới 4.5 triệu/tháng',
            ]
        );

        BudgetCategory::updateOrCreate(
            ['budget_id' => $budget->id, 'category_id' => $categoryMap['Ăn uống']->id],
            [
                'limit_amount' => 2000000,
                'spent_amount' => 350000,
                'warning_threshold' => 80.00,
            ]
        );

        BudgetCategory::updateOrCreate(
            ['budget_id' => $budget->id, 'category_id' => $categoryMap['Học tập']->id],
            [
                'limit_amount' => 1000000,
                'spent_amount' => 530000,
                'warning_threshold' => 80.00,
            ]
        );

        // 10. Tạo mẫu Mục tiêu tiết kiệm & Đóng góp
        $goal = SavingsGoal::updateOrCreate(
            ['user_id' => $student->id, 'name' => 'Mua MacBook phục vụ lập trình di động'],
            [
                'currency_id' => $currencyMap['VND']->id,
                'wallet_id' => $bankWallet->id,
                'target_amount' => 25000000,
                'current_amount' => 5000000,
                'start_date' => now()->subMonths(2)->toDateString(),
                'deadline_date' => now()->addMonths(6)->toDateString(),
                'color' => '#0288D1',
                'icon' => 'laptop',
                'status' => 'in_progress',
                'note' => 'Tiết kiệm mỗi tháng 2.5 triệu đồng',
            ]
        );

        if (SavingsContribution::where('savings_goal_id', $goal->id)->count() === 0) {
            SavingsContribution::create([
                'savings_goal_id' => $goal->id,
                'user_id' => $student->id,
                'from_wallet_id' => $bankWallet->id,
                'currency_id' => $currencyMap['VND']->id,
                'amount' => 5000000,
                'exchange_rate' => 1.00000000,
                'goal_added_amount' => 5000000,
                'contribution_date' => now()->subDays(5),
                'note' => 'Đóng góp đợt 1 từ tiền tiết kiệm',
            ]);
        }

        // 11. Tạo mẫu Giao dịch định kỳ
        RecurringTransaction::updateOrCreate(
            ['user_id' => $student->id, 'title' => 'Tiền thuê phòng trọ & Điện nước'],
            [
                'wallet_id' => $bankWallet->id,
                'category_id' => $categoryMap['Hóa đơn']->id,
                'currency_id' => $currencyMap['VND']->id,
                'type' => 'expense',
                'amount' => 1800000,
                'frequency' => 'monthly',
                'interval_count' => 1,
                'start_date' => now()->startOfMonth()->toDateString(),
                'next_due_date' => now()->addMonth()->startOfMonth()->addDays(4)->toDateString(),
                'last_processed_date' => now()->startOfMonth()->addDays(4)->toDateString(),
                'auto_create_transaction' => false,
                'is_active' => true,
                'note' => 'Thanh toán vào ngày 05 hàng tháng',
            ]
        );

        // 12. Tạo Cài đặt hệ thống mẫu cho Website Admin
        $sysSettings = [
            ['setting_key' => 'app_name', 'setting_value' => 'SmartExpense - Quản Lý Chi Tiêu Thông Minh', 'setting_group' => 'general', 'description' => 'Tên hệ thống'],
            ['setting_key' => 'default_language', 'setting_value' => 'vi', 'setting_group' => 'localization', 'description' => 'Ngôn ngữ mặc định (vi/en)'],
            ['setting_key' => 'supported_languages', 'setting_value' => 'vi,en', 'setting_group' => 'localization', 'description' => 'Danh sách ngôn ngữ hỗ trợ'],
            ['setting_key' => 'default_currency', 'setting_value' => 'VND', 'setting_group' => 'finance', 'description' => 'Tiền tệ mặc định'],
            ['setting_key' => 'max_receipt_upload_kb', 'setting_value' => '5120', 'setting_group' => 'storage', 'description' => 'Dung lượng tối đa ảnh hóa đơn (KB)'],
        ];

        foreach ($sysSettings as $st) {
            SystemSetting::updateOrCreate(['setting_key' => $st['setting_key']], $st);
        }
    }
}
