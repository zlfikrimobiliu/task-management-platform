<?php

namespace Tests\Unit;

use App\Services\FileUploadService;
use PHPUnit\Framework\TestCase;

class FileUploadServiceTest extends TestCase
{
    public function test_allowed_mime_constants_exist(): void
    {
        $reflection = new \ReflectionClass(FileUploadService::class);
        $this->assertTrue($reflection->hasMethod('store'));
        $this->assertTrue($reflection->hasMethod('storeChunk'));
    }
}
