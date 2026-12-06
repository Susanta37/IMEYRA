import {
    BadgeCheck,
    Barcode,
    Check,
    CheckCheck,
    Cpu,
    CreditCard,
    FileSpreadsheet,
    Fingerprint,
    MessageSquare,
    QrCode,
    ScanLine,
    ShieldCheck,
    Smartphone,
    Split,
    UserCheck,
    Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

/**
 * Asymmetric Bento Grid showcasing the 6 core operational pillars of Imeyra
 * with embedded Tailwind UI mockups.
 */
export function BentoFeatures() {
    return (
        <section
            id="features"
            className="scroll-mt-20 bg-white py-20 sm:py-24 lg:py-28"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-indigo-200 bg-indigo-50/70 text-indigo-700"
                    >
                        6 Core Pillars
                    </Badge>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                        Every counter, shelf, and service bench under total
                        control.
                    </h2>
                    <p className="mt-4 text-base text-slate-600">
                        Built around real mobile retail workflows—from scanning
                        15-digit IMEIs at purchase to collecting split Bajaj EMI
                        payments at billing.
                    </p>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-6">
                    {/* 1. IMEI & Serial Number Tracking (Wide 4-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-4">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs">
                                    <Barcode className="size-4.5" />
                                </span>
                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                    100% Serial Audit
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950">
                                IMEI &amp; Serial Number Tracking
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Barcode scan to buy, sell, transfer, or
                                return—zero stock mismatch or counter leakage.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex size-8 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
                                            <ScanLine className="size-4" />
                                        </span>
                                        <div>
                                            <p className="font-mono text-xs font-semibold text-slate-950">
                                                IMEI 1: 356938104829114
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                iPhone 15 Pro • 256GB • Natural
                                                Titanium
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                                        <BadgeCheck className="size-3.5" />
                                        Verified In-Stock
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                                    <div className="rounded-lg bg-slate-50 p-2.5">
                                        <span className="text-slate-500">
                                            Purchase Lot
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900">
                                            Ingram Micro • #PO-812
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2.5">
                                        <span className="text-slate-500">
                                            Age in Shelf
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                                            4 Days • Rack B2
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2.5">
                                        <span className="text-slate-500">
                                            Purchase Cost
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                                            ₹1,18,400 (GST Incl.)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 2. Digital Repair Job Cards (2-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-2">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs">
                                    <Wrench className="size-4.5" />
                                </span>
                                <QrCode className="size-4 text-slate-400" />
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950">
                                Digital Repair Job Cards
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Capture intake photos, lock pattern/PIN,
                                pre-repair checklist, and print QR tracking
                                receipts.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs font-semibold text-slate-900">
                                        #JC-4092
                                    </span>
                                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                                        QR Slip Printed
                                    </span>
                                </div>
                                <div className="mt-3 flex items-center gap-3">
                                    {/* Mini 3x3 Lock Pattern Matrix */}
                                    <div
                                        aria-label="Recorded unlock pattern preview"
                                        className="relative grid size-14 shrink-0 grid-cols-3 place-items-center rounded-lg border border-slate-200 bg-slate-50 p-1.5"
                                    >
                                        {Array.from({ length: 9 }).map(
                                            (_, index) => {
                                                const active = [
                                                    0, 1, 4, 7, 8,
                                                ].includes(index);
                                                return (
                                                    <span
                                                        key={index}
                                                        className={`size-1.5 rounded-full ${
                                                            active
                                                                ? 'bg-indigo-600'
                                                                : 'bg-slate-300'
                                                        }`}
                                                    />
                                                );
                                            },
                                        )}
                                    </div>
                                    <div className="space-y-1 text-[11px]">
                                        <p className="flex items-center gap-1.5 text-slate-700">
                                            <Check className="size-3 text-emerald-600" />
                                            FaceID &amp; Mic Tested OK
                                        </p>
                                        <p className="flex items-center gap-1.5 text-slate-700">
                                            <Check className="size-3 text-emerald-600" />
                                            4 Intake Photos Attached
                                        </p>
                                        <p className="flex items-center gap-1.5 text-amber-700">
                                            <span className="size-1.5 rounded-full bg-amber-500" />
                                            Bezel dent marked
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 3. Automated WhatsApp Engine (3-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-3">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600 shadow-2xs">
                                    <MessageSquare className="size-4.5" />
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                    Zero Manual Calls
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950">
                                Automated WhatsApp Engine
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Auto-send GST PDF invoices, live repair status
                                updates, and EMI/Udhaar payment reminders.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                                <div className="flex items-center justify-between rounded-lg bg-emerald-50/60 px-3 py-2 text-xs">
                                    <div>
                                        <p className="font-medium text-slate-900">
                                            GST Invoice #INV-9821.pdf
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            Sent automatically on bill checkout
                                        </p>
                                    </div>
                                    <CheckCheck className="size-4 text-blue-600" />
                                </div>
                                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                                    <div>
                                        <p className="font-medium text-slate-900">
                                            Repair Ready • #JC-4092
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            Includes pickup OTP &amp; UPI link
                                        </p>
                                    </div>
                                    <CheckCheck className="size-4 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 4. Second-Hand & Exchange KYC (3-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-3">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs">
                                    <UserCheck className="size-4.5" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                    <ShieldCheck className="size-3 text-emerald-600" />
                                    Police-Compliant Log
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950">
                                Second-Hand &amp; Exchange KYC
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Record seller Aadhaar/ID photo, IMEI, refurb
                                cost, and exact net resale margin per unit.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs">
                                    <span className="flex items-center gap-2 font-medium text-slate-900">
                                        <Fingerprint className="size-3.5 text-indigo-600" />
                                        Seller Aadhaar + Selfie Verified
                                    </span>
                                    <span className="font-mono text-[11px] text-slate-500">
                                        #EXC-204
                                    </span>
                                </div>
                                <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs tabular-nums">
                                    <div>
                                        <span className="text-[11px] text-slate-500">
                                            Buy Price
                                        </span>
                                        <p className="font-semibold text-slate-900">
                                            ₹38,000
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] text-slate-500">
                                            Refurb Cost
                                        </span>
                                        <p className="font-semibold text-slate-900">
                                            ₹2,200
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] text-slate-500">
                                            Net Margin
                                        </span>
                                        <p className="font-semibold text-emerald-600">
                                            +₹6,300
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 5. Spare Parts & Technician Accountability (2-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-2">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs">
                                    <Cpu className="size-4.5" />
                                </span>
                                <FileSpreadsheet className="size-4 text-slate-400" />
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950">
                                Spare Parts &amp; Tech Payouts
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Auto-deduct screens &amp; batteries per job card
                                and auto-calculate technician commissions.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-2xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-600">
                                        OLED Display (iP15P)
                                    </span>
                                    <span className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-rose-700 tabular-nums">
                                        -1 Stock
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                                    <span className="text-slate-600">
                                        Tech Share (RK • 15%)
                                    </span>
                                    <span className="font-semibold text-emerald-700 tabular-nums">
                                        +₹1,120
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 6. Smart GST POS & Split Payments (Wide 4-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-4">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs">
                                    <Split className="size-4.5" />
                                </span>
                                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
                                    10-Second GST Checkout
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950">
                                Smart GST POS &amp; Split Payments
                            </CardTitle>
                            <CardDescription className="text-slate-600">
                                Handle Cash + UPI + Card + Bajaj/TVS Finance EMI
                                + Exchange Buyback in a single GST invoice.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                    <div className="flex items-center gap-2">
                                        <Smartphone className="size-4 text-slate-400" />
                                        <span className="text-xs font-semibold text-slate-900">
                                            Samsung Galaxy S24 (HSN: 85171300)
                                        </span>
                                    </div>
                                    <span className="text-sm font-semibold text-slate-950 tabular-nums">
                                        ₹79,900
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
                                        <span className="text-slate-500">
                                            Bajaj Finserv EMI
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                                            ₹50,000
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
                                        <span className="text-slate-500">
                                            GPay / UPI QR
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                                            ₹19,900
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
                                        <span className="text-slate-500">
                                            Old Phone Exchange
                                        </span>
                                        <p className="mt-0.5 font-semibold text-emerald-700 tabular-nums">
                                            -₹7,500
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
                                        <span className="flex items-center gap-1 text-slate-500">
                                            <CreditCard className="size-3" />
                                            Cash Counter
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                                            ₹2,500
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
}
