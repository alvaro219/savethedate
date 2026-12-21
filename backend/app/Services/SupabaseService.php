<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Cliente mínimo para la API REST (PostgREST) de Supabase.
 * Usa la service key si existe (solo en servidor); si no, la anon key,
 * que basta porque la tabla permite INSERT anónimo por RLS.
 */
class SupabaseService
{
    public function __construct(
        private readonly ?string $url,
        private readonly ?string $key,
    ) {}

    public static function fromConfig(): self
    {
        $cfg = config('services.supabase');

        return new self($cfg['url'] ?? null, ($cfg['service_key'] ?? null) ?: ($cfg['anon_key'] ?? null));
    }

    public function isConfigured(): bool
    {
        return filled($this->url) && filled($this->key);
    }

    /** Inserta una fila sin pedirla de vuelta (la tabla no permite SELECT anónimo). */
    public function insert(string $table, array $row): void
    {
        $response = $this->client()
            ->withHeaders(['Prefer' => 'return=minimal'])
            ->post("/rest/v1/{$table}", $row);

        if ($response->failed()) {
            throw new RuntimeException("Supabase error ({$response->status()}): {$response->body()}");
        }
    }

    private function client(): PendingRequest
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Supabase no está configurado (SUPABASE_URL / SUPABASE_*_KEY).');
        }

        return Http::baseUrl(rtrim($this->url, '/'))
            ->withHeaders(['apikey' => $this->key])
            ->withToken($this->key)
            ->acceptJson()
            ->timeout(10);
    }
}
