<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;

/**
 * Chuẩn hóa định dạng phản hồi JSON của toàn bộ API:
 *  - Thành công: { "success": true,  "message": "...", "data": {...} }
 *  - Thất bại:   { "success": false, "code": "...", "message": "...", "errors": {...} }
 */
trait ApiResponse
{
    protected function success(mixed $data = null, ?string $message = null, int $status = 200): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $status);
    }

    protected function error(string $message, int $status = 400, ?string $code = null, array $errors = []): JsonResponse
    {
        $payload = [
            'success' => false,
            'code' => $code,
            'message' => $message,
        ];

        if (!empty($errors)) {
            $payload['errors'] = $errors;
        }

        return response()->json($payload, $status);
    }
}
