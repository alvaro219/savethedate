<?php

use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\RsvpController;
use Illuminate\Support\Facades\Route;

Route::get('/event', [EventController::class, 'show']);

Route::post('/rsvp', [RsvpController::class, 'store'])->middleware('throttle:rsvp');
