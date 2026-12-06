<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subjectLine }}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#020617;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;padding:36px 16px;">
        <tr>
            <td align="center">
                <!-- Brand Header -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;margin-bottom:20px;">
                    <tr>
                        <td align="center">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td style="background-color:#4f46e5;border-radius:10px;width:32px;height:32px;text-align:center;vertical-align:middle;color:#ffffff;font-weight:700;font-size:15px;">
                                        {{ \Illuminate\Support\Str::upper(\Illuminate\Support\Str::substr($appName, 0, 1)) }}
                                    </td>
                                    <td style="padding-left:10px;font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#020617;">
                                        {{ $appName }}
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Main White Card -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 10px 30px -12px rgba(15,23,42,0.08);">
                    <tr>
                        <td style="padding:36px 32px;">
                            <!-- Status Icon + Badge -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center" style="padding-bottom:14px;">
                                        <span style="display:inline-block;width:48px;height:48px;line-height:48px;border-radius:9999px;background-color:{{ $toneBg }};border:1px solid {{ $toneBorder }};color:{{ $toneText }};font-size:20px;font-weight:700;text-align:center;">
                                            {{ $statusSymbol }}
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-bottom:14px;">
                                        <span style="display:inline-block;padding:5px 14px;border-radius:9999px;background-color:{{ $toneBg }};border:1px solid {{ $toneBorder }};color:{{ $toneText }};font-size:12px;font-weight:600;">
                                            {{ $statusBadge }}
                                        </span>
                                    </td>
                                </tr>
                            </table>

                            <!-- Headline & Subtitle -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center" style="padding-bottom:8px;">
                                        <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;letter-spacing:-0.02em;color:#020617;">
                                            {{ $headline }}
                                        </h1>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-bottom:24px;">
                                        <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;max-width:440px;">
                                            {{ $subtitle }}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Shop Summary Box -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:20px;">
                                <tr>
                                    <td style="padding:16px 18px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:12px;">
                                            <tr>
                                                <td style="font-size:14px;font-weight:700;color:#020617;">
                                                    {{ $shop->name }}
                                                    <span style="font-weight:500;color:#64748b;font-size:12px;"> &bull; {{ $shop->city }}</span>
                                                </td>
                                            </tr>
                                        </table>
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                <td width="50%" style="vertical-align:top;">
                                                    <div style="font-size:11px;color:#64748b;margin-bottom:3px;">Selected Plan</div>
                                                    <div style="font-size:13px;font-weight:600;color:#0f172a;">{{ $planName }}</div>
                                                </td>
                                                <td width="50%" style="vertical-align:top;">
                                                    <div style="font-size:11px;color:#64748b;margin-bottom:3px;">{{ $dateLabel }}</div>
                                                    <div style="font-size:13px;font-weight:600;color:#0f172a;">{{ $dateValue }}</div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Callout Banner -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:{{ $toneBg }};border:1px solid {{ $toneBorder }};border-radius:12px;margin-bottom:24px;">
                                <tr>
                                    <td style="padding:14px 16px;font-size:13px;line-height:1.55;color:{{ $toneText }};">
                                        <strong style="display:block;margin-bottom:4px;">{{ $calloutTitle }}</strong>
                                        <span>{{ $calloutBody }}</span>
                                    </td>
                                </tr>
                            </table>

                            <!-- Primary CTA Button -->
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center">
                                        <a href="{{ $actionUrl }}" style="display:inline-block;padding:12px 26px;background-color:#4f46e5;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:10px;">
                                            {{ $actionLabel }} &rarr;
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Footer -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;margin-top:20px;">
                    <tr>
                        <td align="center" style="font-size:12px;line-height:1.6;color:#64748b;">
                            Sent by {{ $appName }} &bull; 256-bit SSL Encrypted &bull; GST &amp; HSN Ready<br>
                            Need help? Reply to this email or contact support anytime.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
