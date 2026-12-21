<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'Save the Date API',
    'endpoints' => ['GET /api/event', 'POST /api/rsvp'],
]));
