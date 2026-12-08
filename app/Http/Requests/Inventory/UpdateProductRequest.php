<?php

namespace App\Http\Requests\Inventory;

use App\Enums\ProductCategory;
use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->current_shop_id !== null;
    }

    /**
     * Normalize SKU code before validation.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->sku_code) && trim($this->sku_code) !== '') {
            $this->merge([
                'sku_code' => strtoupper(trim($this->sku_code)),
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
        $shopId = (int) $this->user()?->current_shop_id;
        /** @var Product|null $product */
        $product = $this->route('product');

        return [
            'name' => ['required', 'string', 'max:160'],
            'brand' => ['required', 'string', 'max:80'],
            'model_number' => ['nullable', 'string', 'max:80'],
            'category' => ['required', Rule::enum(ProductCategory::class)],
            'sku_code' => [
                'required',
                'string',
                'max:64',
                Rule::unique(Product::class, 'sku_code')
                    ->where('shop_id', $shopId)
                    ->ignore($product?->id),
            ],
            'hsn_code' => ['nullable', 'string', 'max:20'],
            'gst_rate' => ['required', 'numeric', 'min:0', 'max:28'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'min_stock_alert' => ['required', 'integer', 'min:0', 'max:10000'],
            'stock_quantity' => ['nullable', 'integer', 'min:0', 'max:100000'],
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
            'sku_code.unique' => 'Another product in this branch already uses this SKU code.',
        ];
    }
}
