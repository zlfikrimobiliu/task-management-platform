<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;

class RealtimeService
{
    private const CACHE_KEY = 'realtime_events';

    public function push(array $event): void
    {
        $events = Cache::get(self::CACHE_KEY, []);
        $events[] = array_merge($event, ['id' => uniqid('', true)]);
        $events = array_slice($events, -200);
        Cache::put(self::CACHE_KEY, $events, now()->addHours(2));
    }

    public function since(?string $lastId): array
    {
        $events = Cache::get(self::CACHE_KEY, []);

        if ($lastId === null) {
            return $events;
        }

        $index = null;
        foreach ($events as $i => $event) {
            if (($event['id'] ?? null) === $lastId) {
                $index = $i;
                break;
            }
        }

        if ($index === null) {
            return $events;
        }

        return array_slice($events, $index + 1);
    }
}
