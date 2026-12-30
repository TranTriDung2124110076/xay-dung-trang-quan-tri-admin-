<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AiInsightService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiInsightController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly AiInsightService $aiInsightService)
    {
    }

    /**
     * GET /api/v1/ai/insights - Trả về Điểm sức khỏe tài chính & Nhận định AI từ MySQL thật.
     */
    public function insights(Request $request): JsonResponse
    {
        return $this->success(
            $this->aiInsightService->buildUserInsights($request->user())
        );
    }

    /**
     * POST /api/v1/ai/ask - Trợ lý AI trả lời câu hỏi tài chính dựa trên dữ liệu thực tế của người dùng.
     */
    public function ask(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:500'],
        ]);

        return $this->success(
            $this->aiInsightService->answerUserQuestion($request->user(), $validated['question'])
        );
    }
}
