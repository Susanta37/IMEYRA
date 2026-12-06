<?php

namespace App\Mail;

class ShopOnboardingPendingMail extends ShopLifecycleMail
{
    protected function subjectLine(): string
    {
        $appName = (string) config('app.name');

        return "{$appName} Verification: {$this->shop->name} onboarding received";
    }

    protected function cardData(): array
    {
        $appName = (string) config('app.name');

        return [
            'toneBg' => '#fffbeb',
            'toneBorder' => '#fde68a',
            'toneText' => '#92400e',
            'statusSymbol' => '◷',
            'statusBadge' => "Pending {$appName} Approval",
            'headline' => "Your shop is awaiting {$appName} approval",
            'subtitle' => "Our {$appName} verification team reviews trial shops before unlocking POS billing, IMEI stock ledgers, and automated WhatsApp alerts.",
            'dateLabel' => 'Submitted On',
            'dateValue' => $this->shop->created_at?->toFormattedDateString() ?? now()->toFormattedDateString(),
            'calloutTitle' => 'Expected Approval Timeline',
            'calloutBody' => 'Most shop verifications are completed within 2–4 business hours (Mon–Sat, 9:00 AM – 8:00 PM IST). You will receive another email the moment your shop goes live.',
            'actionUrl' => route('onboarding.pending'),
            'actionLabel' => 'Check Approval Status',
        ];
    }
}
