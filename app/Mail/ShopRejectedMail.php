<?php

namespace App\Mail;

class ShopRejectedMail extends ShopLifecycleMail
{
    protected function subjectLine(): string
    {
        $appName = (string) config('app.name');

        return "{$appName} Verification Update for {$this->shop->name}";
    }

    protected function cardData(): array
    {
        $appName = (string) config('app.name');

        return [
            'toneBg' => '#fff1f2',
            'toneBorder' => '#fecdd3',
            'toneText' => '#9f1239',
            'statusSymbol' => '!',
            'statusBadge' => "{$appName} Review Update",
            'headline' => 'Action needed on your shop application',
            'subtitle' => "Our {$appName} verification team reviewed your shop onboarding details and needs an update before activation.",
            'dateLabel' => 'Reviewed On',
            'dateValue' => now()->toFormattedDateString(),
            'calloutTitle' => "Feedback from {$appName} Verification Team",
            'calloutBody' => $this->shop->rejection_reason ?? 'Please contact support with your store registration details for quick activation.',
            'actionUrl' => route('onboarding.status'),
            'actionLabel' => 'View Application Status',
        ];
    }
}
