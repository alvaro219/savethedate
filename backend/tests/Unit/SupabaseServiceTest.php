<?php

namespace Tests\Unit;

use App\Services\SupabaseService;
use PHPUnit\Framework\TestCase;

class SupabaseServiceTest extends TestCase
{
    public function test_is_configured_requires_url_and_key(): void
    {
        $this->assertFalse((new SupabaseService(null, 'key'))->isConfigured());
        $this->assertFalse((new SupabaseService('https://x.supabase.co', ''))->isConfigured());
        $this->assertTrue((new SupabaseService('https://x.supabase.co', 'key'))->isConfigured());
    }
}
