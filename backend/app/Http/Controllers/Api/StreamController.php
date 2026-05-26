<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\RealtimeService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Tymon\JWTAuth\Facades\JWTAuth;

class StreamController extends Controller
{
    public function tasks(Request $request, RealtimeService $realtime): StreamedResponse
    {
        $token = $request->query('token');
        if ($token) {
            try {
                JWTAuth::setToken($token)->authenticate();
            } catch (\Throwable) {
                abort(401, 'Invalid token');
            }
        } else {
            abort(401, 'Token required');
        }

        return response()->stream(function () use ($realtime) {
            $lastId = null;

            while (! connection_aborted()) {
                $events = $realtime->since($lastId);

                foreach ($events as $event) {
                    $lastId = $event['id'] ?? $lastId;
                    echo 'data: '.json_encode($event)."\n\n";
                }

                if (ob_get_level() > 0) {
                    ob_flush();
                }
                flush();
                sleep(2);
            }
        }, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache',
            'Connection' => 'keep-alive',
            'X-Accel-Buffering' => 'no',
        ]);
    }
}
