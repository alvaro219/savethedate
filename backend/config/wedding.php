<?php

/*
| Datos del evento que sirve GET /api/event.
| Se pueden sobrescribir desde el .env sin tocar código.
*/
return [
    'couple' => [
        'initials' => env('WEDDING_INITIALS', 'Á & C'),
        'names' => env('WEDDING_NAMES', 'Álvaro & Carmen María'),
    ],
    'date' => env('WEDDING_DATE', '2028-10-14T12:00:00+02:00'),
    'date_label' => env('WEDDING_DATE_LABEL', '14 de octubre de 2028'),
    'rsvp_open' => (bool) env('WEDDING_RSVP_OPEN', true),
    'venues' => [
        [
            'type' => 'ceremony',
            'title' => 'Ceremonia',
            'name' => env('WEDDING_CEREMONY_NAME', 'Iglesia San Martín Obispo'),
            'time' => env('WEDDING_CEREMONY_TIME'),
            'maps_query' => env('WEDDING_CEREMONY_MAPS', 'Iglesia San Martín Obispo'),
        ],
        [
            'type' => 'celebration',
            'title' => 'Celebración',
            'name' => env('WEDDING_CELEBRATION_NAME', 'Restaurante Rosarito'),
            'time' => env('WEDDING_CELEBRATION_TIME'),
            'maps_query' => env('WEDDING_CELEBRATION_MAPS', 'Restaurante Rosarito'),
        ],
    ],
];
