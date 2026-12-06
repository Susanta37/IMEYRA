<?php

namespace App\Http\Requests\Auth;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreOnboardingRequest extends FormRequest
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower(trim($this->input('email')))]);
        }

        if (is_string($this->input('phone'))) {
            $this->merge(['phone' => preg_replace('/\s+/', '', trim($this->input('phone')))]);
        }

        if (is_string($this->input('gst_number'))) {
            $gst = Str::upper(trim($this->input('gst_number')));
            $this->merge(['gst_number' => $gst === '' ? null : $gst]);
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
            'name' => $this->nameRules(),
            'phone' => [
                'required',
                'string',
                'min:8',
                'max:20',
                'regex:/^[0-9+\-]+$/',
                Rule::unique(User::class, 'phone'),
            ],
            'email' => $this->emailRules(),
            'password' => $this->passwordRules(),
            'shop_name' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'pin_code' => ['nullable', 'digits:6'],
            'address' => ['required', 'string', 'max:500'],
            'shop_phone' => ['required', 'string', 'min:8', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
            'has_gst' => ['sometimes', 'boolean'],
            'gst_number' => ['nullable', 'required_if:has_gst,true', 'string', 'size:15'],
            'business_type' => ['required', Rule::in(['retail', 'repair', 'both'])],
            'plan_id' => [
                'required',
                'integer',
                Rule::exists(Plan::class, 'id')->where('is_active', true),
            ],
            'billing_cycle' => ['required', Rule::in(['monthly', 'yearly'])],
            'payment_confirmed' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $planId = $this->integer('plan_id');
            if ($planId <= 0) {
                return;
            }

            $plan = Plan::query()->find($planId);
            if ($plan !== null && ! $plan->requires_admin_approval && ! $this->boolean('payment_confirmed')) {
                $validator->errors()->add(
                    'payment_confirmed',
                    'Please confirm the payment authorization to activate your instant plan.',
                );
            }
        });
    }

    /**
     * Get custom error messages for validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'phone.required' => 'Owner mobile number is required for shop login and alerts.',
            'phone.unique' => 'This mobile number is already registered with another shop account.',
            'phone.regex' => 'Enter a valid mobile number using digits, + or - only.',
            'shop_name.required' => 'Please enter your mobile shop or repair lab name.',
            'gst_number.required_if' => 'Please enter your 15-character GSTIN or disable the GST toggle.',
            'gst_number.size' => 'A valid Indian GSTIN must be exactly 15 characters.',
            'pin_code.digits' => 'Please enter a valid 6-digit Indian PIN code.',
            'plan_id.required' => 'Please select a subscription plan to continue.',
            'plan_id.exists' => 'The selected plan is currently unavailable.',
        ];
    }
}
