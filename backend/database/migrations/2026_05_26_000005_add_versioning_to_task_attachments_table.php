<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('task_attachments', function (Blueprint $table) {
            $table->unsignedInteger('version')->default(1)->after('mime_type');
            $table->foreignId('replaces_attachment_id')
                ->nullable()
                ->after('version')
                ->constrained('task_attachments')
                ->nullOnDelete();
            $table->index(['task_id', 'file_name', 'version']);
        });
    }

    public function down(): void
    {
        Schema::table('task_attachments', function (Blueprint $table) {
            $table->dropForeign(['replaces_attachment_id']);
            $table->dropIndex(['task_id', 'file_name', 'version']);
            $table->dropColumn(['version', 'replaces_attachment_id']);
        });
    }
};
