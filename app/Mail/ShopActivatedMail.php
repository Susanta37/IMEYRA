<?php

namespace App\Mail;

class ShopActivatedMail extends ShopLifecycleMail
{
    protected function subjectLine(): string
    {
        $appName = (string) config('app.name');

        return "Welcome to {$appName}: {$this->shop->name} is now active";
    }

    protected function cardData(): array
    {
        $appName = (string) config('app.name');

        return [
            'toneBg' => '#ecfdf5',
            'toneBorder' => '#a7f3d0',
            'toneText' => '#065f46',
            'statusSymbol' => '✓',
            'statusBadge' => "{$appName} Instant Activation",
            'headline' => 'Your mobile shop is live & ready',
            'subtitle' => "Your {$appName} counter workspace, 15-digit IMEI stock ledger, and repair job card queue are active right away.",
            'dateLabel' => 'Activated On',
            'dateValue' => $this->shop->approved_at?->toFormattedDateString() ?? now()->toFormattedDateString(),
            'calloutTitle' => 'Quick Next Steps',
            'calloutBody' => 'Log in with your email or mobile number to import existing IMEI inventory, configure your thermal printer, and issue your first GST invoice.',
            'actionUrl' => route('dashboard'),
            'actionLabel' => 'Open Shop Dashboard',
        ];
    }
}
