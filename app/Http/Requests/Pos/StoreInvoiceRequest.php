<?php

namespace App\Http\Requests\Pos;

use App\Enums\PaymentMethod;
use App\Enums\TaxMode;
use App\Models\Customer;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInvoiceRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->current_shop_id !== null;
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
            'customer_id' => [
                'nullable',
                'integer',
                Rule::exists(Customer::class, 'id')->where('shop_id', $shopId),
            ],
            'tax_mode' => ['required', Rule::enum(TaxMode::class)],
            'notes' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => [
                'required',
                'integer',
                Rule::exists(Product::class, 'id')->where('shop_id', $shopId),
            ],
            'items.*.product_imei_unit_id' => [
                'nullable',
                'integer',
                'distinct',
                Rule::exists(ProductImeiUnit::class, 'id')->where('shop_id', $shopId),
            ],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            'items.*.discount' => ['nullable', 'numeric', 'min:0'],
            'payments' => ['nullable', 'array'],
            'payments.*.payment_method' => ['required', Rule::enum(PaymentMethod::class)],
            'payments.*.amount' => ['required', 'numeric', 'min:0.01'],
            'payments.*.reference_no' => ['nullable', 'string', 'max:100'],
            'payments.*.finance_provider' => ['nullable', 'string', 'max:80'],
            'payments.*.emi_tenure_months' => ['nullable', 'integer', 'min:1', 'max:60'],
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
            'items.required' => 'Add at least one item to the bill before checking out.',
            'items.min' => 'Add at least one item to the bill before checking out.',
            'items.*.product_imei_unit_id.distinct' => 'The same IMEI unit cannot appear twice on one bill.',
        ];
    }
}
