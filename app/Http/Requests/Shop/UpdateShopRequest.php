<?php

namespace App\Http\Requests\Shop;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateShopRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->hasAnyRole(['shop_owner', 'branch_manager']);
    }

    /**
     * Normalize GSTIN and invoice prefix before validation.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->gst_number)) {
            $trimmed = strtoupper(trim($this->gst_number));
            $this->merge([
                'gst_number' => $trimmed !== '' ? $trimmed : null,
            ]);
        }

        if (is_string($this->invoice_prefix) && trim($this->invoice_prefix) !== '') {
            $this->merge([
                'invoice_prefix' => strtoupper(trim($this->invoice_prefix)),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'city' => ['required', 'string', 'max:80'],
            'address' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'gst_number' => [
                'nullable',
                'string',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/',
            ],
            'thermal_printer_size' => ['required', 'in:58mm,80mm'],
            'invoice_prefix' => ['required', 'string', 'max:12'],
        ];
    }

    /**
     * Get custom error messages for validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'gst_number.regex' => 'Enter a valid 15-character GSTIN (e.g., 21ABCDE1234F1Z5).',
            'thermal_printer_size.in' => 'Thermal printer size must be either 58mm or 80mm.',
        ];
    }
}
