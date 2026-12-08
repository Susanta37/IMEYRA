<?php

namespace App\Http\Requests\Inventory;

use App\Enums\ImeiCondition;
use App\Enums\ImeiStatus;
use App\Models\ProductImeiUnit;
use App\Models\Supplier;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateImeiUnitRequest extends FormRequest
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
        /** @var ProductImeiUnit|null $imeiUnit */
        $imeiUnit = $this->route('imeiUnit');

        return [
            'imei_1' => [
                'required',
                'digits:15',
                Rule::unique(ProductImeiUnit::class, 'imei_1')->ignore($imeiUnit?->id),
            ],
            'imei_2' => ['nullable', 'digits:15'],
            'serial_number' => ['nullable', 'string', 'max:64'],
            'color' => ['nullable', 'string', 'max:64'],
            'ram_storage' => ['nullable', 'string', 'max:64'],
            'condition' => ['required', Rule::enum(ImeiCondition::class)],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'warranty_months' => ['required', 'integer', 'min:0', 'max:60'],
            'purchased_at' => ['required', 'date'],
            'supplier_id' => [
                'nullable',
                'integer',
                Rule::exists(Supplier::class, 'id')->where('shop_id', $shopId),
            ],
            'purchase_invoice_no' => ['nullable', 'string', 'max:100'],
            'status' => [
                'required',
                Rule::in([
                    ImeiStatus::InStock->value,
                    ImeiStatus::Reserved->value,
                    ImeiStatus::RmaDefective->value,
                ]),
            ],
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
            'imei_1.digits' => 'IMEI 1 must be exactly 15 digits.',
            'imei_1.unique' => 'Another handset already has this IMEI 1 number.',
            'imei_2.digits' => 'IMEI 2 must be exactly 15 digits.',
            'status.in' => 'Status can be updated to In Stock, Reserved, or RMA / Defective.',
        ];
    }
}
