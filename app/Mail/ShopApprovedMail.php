<?php

namespace App\Mail;

class ShopApprovedMail extends ShopLifecycleMail
{
    protected function subjectLine(): string
    {
        $appName = (string) config('app.name');

        return "{$appName} Approved: {$this->shop->name} is ready for billing";
    }

    protected function cardData(): array
    {
        $appName = (string) config('app.name');

        return [
            'toneBg' => '#ecfdf5',
            'toneBorder' => '#a7f3d0',
            'toneText' => '#065f46',
            'statusSymbol' => '✓',
            'statusBadge' => "{$appName} Approved",
            'headline' => "{$this->shop->name} has been approved",
            'subtitle' => "Great news! Your shop passed {$appName} verification and full POS billing & repair job card access is now unlocked.",
            'dateLabel' => 'Approved On',
            'dateValue' => $this->shop->approved_at?->toFormattedDateString() ?? now()->toFormattedDateString(),
            'calloutTitle' => 'Ready for Counter Operations',
            'calloutBody' => 'You can now scan IMEIs, accept repair intakes with QR receipts, and send automated WhatsApp updates to your customers.',
            'actionUrl' => route('dashboard'),
            'actionLabel' => 'Launch Shop Dashboard',
        ];
    }
}
