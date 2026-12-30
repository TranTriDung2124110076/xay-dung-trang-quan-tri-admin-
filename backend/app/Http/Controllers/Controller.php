<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    // Cho phép gọi $this->authorize('ability', $model) để kiểm tra Policy trong mọi Controller
    use AuthorizesRequests;
}
