<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use App\Services\AdminAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class SystemSettingController extends Controller
{
    public function __construct(private readonly AdminAuditService $auditService)
    {
    }

    /**
     * Trang #12: Cài đặt hệ thống
     */
    public function index(): View
    {
        $settings = SystemSetting::orderBy('setting_group')->orderBy('id')->get();

        return view('admin.settings.index', compact('settings'));
    }

    public function update(Request $request): RedirectResponse
    {
        $inputs = $request->input('settings', []);

        foreach ($inputs as $key => $val) {
            SystemSetting::where('setting_key', $key)->update([
                'setting_value' => $val,
            ]);
        }

        $this->auditService->log(
            'UPDATE_SYSTEM_SETTINGS',
            'Admin cập nhật cấu hình cài đặt hệ thống.',
            'system_settings',
            null,
            null,
            null,
            $inputs
        );

        return back()->with('success', 'Đã lưu cài đặt hệ thống thành công.');
    }
}