<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRsvpRequest;
use App\Services\SupabaseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Throwable;

class RsvpController extends Controller
{
    public function __construct(private readonly SupabaseService $supabase) {}

    public function store(StoreRsvpRequest $request): JsonResponse
    {
        if (! config('wedding.rsvp_open')) {
            return response()->json(['message' => 'Las respuestas están cerradas.'], 403);
        }

        $data = $request->safe()->except('website');

        try {
            $this->supabase->insert('save_the_date_rsvps', [
                'name' => trim($data['name']),
                'email' => isset($data['email']) ? mb_strtolower(trim($data['email'])) : null,
                'attending' => $data['attending'],
                'guests' => $data['attending'] === 'no' ? 1 : (int) $data['guests'],
                'message' => isset($data['message']) ? trim($data['message']) : null,
                'source' => 'api',
            ]);
        } catch (Throwable $e) {
            Log::error('RSVP no guardado', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'No hemos podido guardar tu respuesta. Inténtalo más tarde.'], 502);
        }

        return response()->json(['message' => '¡Gracias! Hemos recibido tu respuesta.'], 201);
    }
}
