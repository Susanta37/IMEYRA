<?php

namespace App\Http\Requests\Inventory;

use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Shop;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStockTransferRequest extends FormRequest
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
        return [
            'to_shop_id' => ['required', 'integer', Rule::exists(Shop::class, 'id')],
            'notes' => ['nullable', 'string', 'max:500'],
            'imei_unit_ids' => ['nullable', 'array'],
            'imei_unit_ids.*' => ['integer', Rule::exists(ProductImeiUnit::class, 'id')],
            'sku_items' => ['nullable', 'array'],
            'sku_items.*.product_id' => ['required', 'integer', Rule::exists(Product::class, 'id')],
            'sku_items.*.quantity' => ['required', 'integer', 'min:1'],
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
            'to_shop_id.required' => 'Please choose a destination branch.',
            'to_shop_id.exists' => 'Selected destination branch does not exist.',
        ];
    }
}
