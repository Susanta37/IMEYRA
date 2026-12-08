<?php

namespace App\Http\Requests\Pos;

use App\Models\Customer;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCustomerRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->current_shop_id !== null;
    }

    /**
     * Normalize optional GSTIN and email values before validation.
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
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $shopId = (int) $this->user()?->current_shop_id;

        return [
            'name' => ['required', 'string', 'max:120'],
            'phone' => [
                'required',
                'string',
                'max:20',
                Rule::unique(Customer::class, 'phone')->where('shop_id', $shopId),
            ],
            'email' => ['nullable', 'email', 'max:120'],
            'gst_number' => [
                'nullable',
                'string',
                'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/',
            ],
            'address' => ['nullable', 'string', 'max:500'],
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
            'name.required' => 'Customer name is required.',
            'phone.required' => 'Customer mobile number is required.',
            'phone.unique' => 'A customer with this mobile number already exists in this branch.',
            'gst_number.regex' => 'Enter a valid 15-character GSTIN (e.g., 29ABCDE1234F1Z5).',
        ];
    }
}
