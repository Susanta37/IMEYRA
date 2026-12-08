<?php

namespace App\Http\Requests\Shop;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreShopRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->hasRole('shop_owner');
    }

    /**
     * Normalize inputs before validation.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->gst_number) && trim($this->gst_number) !== '') {
            $this->merge([
                'gst_number' => strtoupper(trim($this->gst_number)),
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
            'business_type' => ['required', 'in:retail,repair,both'],
            'gst_number' => [
                'nullable',
                'string',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/',
            ],
            'thermal_printer_size' => ['nullable', 'in:58mm,80mm'],
            'invoice_prefix' => ['nullable', 'string', 'max:12'],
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
            'name.required' => 'Branch name is required.',
            'gst_number.regex' => 'Enter a valid 15-character GSTIN (e.g., 21ABCDE1234F1Z5).',
        ];
    }
}
