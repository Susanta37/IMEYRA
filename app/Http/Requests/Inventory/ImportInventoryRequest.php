<?php

namespace App\Http\Requests\Inventory;

use App\Models\Supplier;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportInventoryRequest extends FormRequest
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
            'file' => ['required', 'file', 'extensions:xlsx,csv', 'max:5120'],
            'supplier_id' => [
                'nullable',
                'integer',
                Rule::exists(Supplier::class, 'id')->where('shop_id', $shopId),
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
            'file.required' => 'Please choose an Excel (.xlsx) or CSV (.csv) file to import.',
            'file.extensions' => 'Only Excel (.xlsx) and CSV (.csv) files are supported.',
            'file.max' => 'The import spreadsheet cannot exceed 5 MB.',
        ];
    }
}
