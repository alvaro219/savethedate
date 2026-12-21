<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRsvpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['nullable', 'email', 'max:160'],
            'attending' => ['required', 'in:yes,no,maybe'],
            'guests' => ['required', 'integer', 'min:1', 'max:10'],
            'message' => ['nullable', 'string', 'max:1000'],
            // Campo trampa: los humanos no lo ven, los bots lo rellenan.
            'website' => ['nullable', 'max:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Dinos tu nombre.',
            'name.min' => 'El nombre es demasiado corto.',
            'email.email' => 'El email no parece válido.',
            'attending.required' => 'Elige una opción.',
            'attending.in' => 'Elige una opción.',
            'guests.required' => 'Indica cuántas personas.',
            'guests.integer' => 'Indica cuántas personas.',
            'guests.min' => 'Al menos 1 persona.',
            'guests.max' => 'Máximo 10 personas por respuesta.',
            'website.max' => 'Solicitud no válida.',
        ];
    }
}
