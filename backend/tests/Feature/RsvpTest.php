<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class RsvpTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['services.supabase.url' => 'https://example.supabase.co', 'services.supabase.anon_key' => 'anon']);
        $this->app->forgetInstance(\App\Services\SupabaseService::class);
    }

    public function test_event_endpoint_returns_wedding_data(): void
    {
        $this->getJson('/api/event')
            ->assertOk()
            ->assertJsonPath('date_label', '14 de octubre de 2028')
            ->assertJsonCount(2, 'venues');
    }

    public function test_valid_rsvp_is_sent_to_supabase(): void
    {
        Http::fake(['example.supabase.co/*' => Http::response(null, 201)]);

        $this->postJson('/api/rsvp', [
            'name' => 'Lucía Pérez', 'email' => 'LUCIA@Example.com', 'attending' => 'yes', 'guests' => 2,
        ])->assertCreated();

        Http::assertSent(fn ($req) => str_ends_with($req->url(), '/rest/v1/save_the_date_rsvps')
            && $req['email'] === 'lucia@example.com'
            && $req['guests'] === 2
            && $req->hasHeader('apikey', 'anon')
            && ! $req->hasHeader('Authorization'));
    }

    public function test_invalid_rsvp_is_rejected(): void
    {
        Http::fake();

        $this->postJson('/api/rsvp', ['name' => '', 'attending' => 'nope', 'guests' => 0])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'attending', 'guests']);

        Http::assertNothingSent();
    }

    public function test_honeypot_blocks_bots(): void
    {
        Http::fake();

        $this->postJson('/api/rsvp', ['name' => 'Bot', 'attending' => 'yes', 'guests' => 1, 'website' => 'spam'])
            ->assertStatus(422);

        Http::assertNothingSent();
    }

    public function test_supabase_failure_returns_502(): void
    {
        Http::fake(['*' => Http::response('boom', 500)]);

        $this->postJson('/api/rsvp', ['name' => 'Ana', 'attending' => 'maybe', 'guests' => 1])
            ->assertStatus(502);
    }
}
