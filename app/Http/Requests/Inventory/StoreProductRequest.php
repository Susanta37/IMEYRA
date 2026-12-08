<?php

namespace App\Http\Requests\Inventory;

use App\Enums\ImeiCondition;
use App\Enums\ProductCategory;
use App\Enums\TrackingType;
use App\Models\Product;
use App\Models\ProductImeiUnit;
use App\Models\Supplier;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->current_shop_id !== null;
    }

    /**
     * Normalize SKU code before uniqueness validation.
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

        return [
            'name' => ['required', 'string', 'max:160'],
            'brand' => ['required', 'string', 'max:80'],
            'model_number' => ['nullable', 'string', 'max:80'],
            'category' => ['required', Rule::enum(ProductCategory::class)],
            'tracking_type' => ['required', Rule::enum(TrackingType::class)],
            'sku_code' => [
                'required',
                'string',
                'max:64',
                Rule::unique(Product::class, 'sku_code')->where('shop_id', $shopId),
            ],
            'hsn_code' => ['nullable', 'string', 'max:20'],
            'gst_rate' => ['required', 'numeric', 'min:0', 'max:28'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'min_stock_alert' => ['nullable', 'integer', 'min:0', 'max:10000'],
            'stock_quantity' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'supplier_id' => [
                'nullable',
                'integer',
                Rule::exists(Supplier::class, 'id')->where('shop_id', $shopId),
            ],
            'purchase_invoice_no' => ['nullable', 'string', 'max:100'],
            'imei_units' => ['nullable', 'array'],
            'imei_units.*.imei_1' => [
                'required',
                'digits:15',
                'distinct',
                Rule::unique(ProductImeiUnit::class, 'imei_1'),
            ],
            'imei_units.*.imei_2' => ['nullable', 'digits:15'],
            'imei_units.*.serial_number' => ['nullable', 'string', 'max:64'],
            'imei_units.*.color' => ['nullable', 'string', 'max:64'],
            'imei_units.*.ram_storage' => ['nullable', 'string', 'max:64'],
            'imei_units.*.condition' => ['nullable', Rule::enum(ImeiCondition::class)],
            'imei_units.*.purchase_price' => ['nullable', 'numeric', 'min:0'],
            'imei_units.*.selling_price' => ['nullable', 'numeric', 'min:0'],
            'imei_units.*.warranty_months' => ['nullable', 'integer', 'min:0', 'max:60'],
            'imei_units.*.purchased_at' => ['nullable', 'date'],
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
            'sku_code.unique' => 'This SKU code already exists in your active branch.',
            'imei_units.*.imei_1.digits' => 'Each IMEI 1 number must be exactly 15 digits.',
            'imei_units.*.imei_1.distinct' => 'Duplicate IMEI numbers were entered in the batch.',
            'imei_units.*.imei_1.unique' => 'An IMEI number in this batch is already registered in stock.',
        ];
    }
}
