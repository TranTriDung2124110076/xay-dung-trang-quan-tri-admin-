<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Email chứa mã OTP khôi phục mật khẩu (nội dung theo ngôn ngữ của người dùng).
 */
class PasswordResetCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $fullName,
        public readonly string $code,
        public readonly int $ttlMinutes,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: __('messages.password.reset_email_subject'),
        );
    }

    public function content(): Content
    {
        $name = e($this->fullName);
        $code = e($this->code);
        $greeting = e(__('messages.password.reset_email_greeting', ['name' => $this->fullName]));
        $body = e(__('messages.password.reset_email_body', ['minutes' => $this->ttlMinutes]));
        $ignore = e(__('messages.password.reset_email_ignore'));

        $html = <<<HTML
<div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; color: #212121;">
    <h2 style="color: #1565C0;">SmartExpense</h2>
    <p>{$greeting}</p>
    <p>{$body}</p>
    <p style="font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #1565C0;">{$code}</p>
    <p style="color: #757575; font-size: 13px;">{$ignore}</p>
</div>
HTML;

        return new Content(htmlString: $html);
    }
}
