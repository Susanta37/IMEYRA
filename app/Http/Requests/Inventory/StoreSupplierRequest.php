<?php

namespace App\Http\Requests\Inventory;

use App\Enums\SupplierType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSupplierRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->current_shop_id !== null;
    }

    /**
     * Normalize optional GST number and supplier type defaults.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->gst_number)) {
            $trimmed = strtoupper(trim($this->gst_number));
            $this->merge([
                'gst_number' => $trimmed !== '' ? $trimmed : null,
            ]);
        }

        if (is_string($this->email) && trim($this->email) === '') {
            $this->merge(['email' => null]);
        }

        if (! $this->filled('supplier_type')) {
            $this->merge(['supplier_type' => SupplierType::Wholesaler->value]);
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
            'company_name' => ['nullable', 'string', 'max:160'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:120'],
            'gst_number' => [
                'nullable',
                'string',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/',
            ],
            'supplier_type' => ['required', Rule::enum(SupplierType::class)],
            'city' => ['nullable', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:500'],
            'opening_balance' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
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
            'name.required' => 'Supplier contact name is required.',
            'phone.required' => 'Supplier phone number is required.',
            'gst_number.regex' => 'Enter a valid 15-character GSTIN (e.g., 21ABCDE1234F1Z5).',
        ];
    }
}
