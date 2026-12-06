<?php

namespace App\Mail;

use App\Models\Shop;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

abstract class ShopLifecycleMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public readonly Shop $shop) {}

    abstract protected function subjectLine(): string;

    /**
     * Build the view payload for the shared card email template.
     *
     * @return array<string, mixed>
     */
    abstract protected function cardData(): array;

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->subjectLine(),
        );
    }

    public function content(): Content
    {
        $this->shop->loadMissing('plan:id,name');

        return new Content(
            view: 'emails.shop-lifecycle',
            with: [
                'appName' => (string) config('app.name'),
                'shop' => $this->shop,
                'planName' => $this->shop->plan->name,
                'subjectLine' => $this->subjectLine(),
                ...$this->cardData(),
            ],
        );
    }
}
