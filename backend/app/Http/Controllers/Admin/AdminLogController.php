<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminLog;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminLogController extends Controller
{
    /**
     * Trang #11: Nhật ký hoạt động Admin (admin_logs)
     */
    public function index(Request $request): View
    {
        $query = AdminLog::with(['admin', 'targetUser']);

        if ($request->filled('action')) {
            $query->where('action', $request->string('action'));
        }
        if ($request->filled('search')) {
            $kw = '%' . trim((string) $request->string('search')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('description', 'like', $kw)
                    ->orWhere('action', 'like', $kw)
                    ->orWhere('target_table', 'like', $kw);
            });
        }

        $logs = $query->orderByDesc('created_at')->orderByDesc('id')->paginate(20)->withQueryString();
        $actions = AdminLog::select('action')->distinct()->orderBy('action')->pluck('action');

        return view('admin.logs.index', compact('logs', 'actions'));
    }
}