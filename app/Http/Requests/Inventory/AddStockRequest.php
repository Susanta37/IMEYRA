<?php

namespace App\Http\Requests\Inventory;

use App\Enums\ImeiCondition;
use App\Models\ProductImeiUnit;
use App\Models\Supplier;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AddStockRequest extends FormRequest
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
            'quantity' => ['nullable', 'integer', 'min:1', 'max:100000'],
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
            'imei_units.*.imei_1.digits' => 'Each IMEI 1 number must be exactly 15 digits.',
            'imei_units.*.imei_1.distinct' => 'Duplicate IMEI numbers were scanned in this batch.',
            'imei_units.*.imei_1.unique' => 'This IMEI number already exists in the system.',
        ];
    }
}
