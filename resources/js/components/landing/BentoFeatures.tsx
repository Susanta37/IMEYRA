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
 * with embedded Tailwind UI mockups tuned for light & dark modes.
 */
export function BentoFeatures() {
    return (
        <section
            id="features"
            className="scroll-mt-20 bg-white py-20 sm:py-24 lg:py-28 dark:bg-slate-950"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-indigo-200 bg-indigo-50/70 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                    >
                        6 Core Pillars
                    </Badge>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                        Every counter, shelf, and service bench under total
                        control.
                    </h2>
                    <p className="mt-4 text-base text-slate-600 dark:text-slate-400">
                        Built around real mobile retail workflows—from scanning
                        15-digit IMEIs at purchase to collecting split Bajaj EMI
                        payments at billing.
                    </p>
                </div>

                <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-6">
                    {/* 1. IMEI & Serial Number Tracking (Wide 4-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-4 dark:border-slate-800/90 dark:bg-slate-900/60 dark:hover:border-slate-700">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950 dark:text-indigo-400">
                                    <Barcode className="size-4.5" />
                                </span>
                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                                    100% Serial Audit
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950 dark:text-white">
                                IMEI &amp; Serial Number Tracking
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                                Barcode scan to buy, sell, transfer, or
                                return—zero stock mismatch or counter leakage.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-950/80">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800/80">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex size-8 items-center justify-center rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                            <ScanLine className="size-4" />
                                        </span>
                                        <div>
                                            <p className="font-mono text-xs font-semibold text-slate-950 dark:text-slate-100">
                                                IMEI 1: 356938104829114
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                iPhone 15 Pro • 256GB • Natural
                                                Titanium
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                        <BadgeCheck className="size-3.5" />
                                        Verified In-Stock
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                                    <div className="rounded-lg bg-slate-50 p-2.5 dark:border dark:border-slate-800/80 dark:bg-slate-900/70">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Purchase Lot
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                                            Ingram Micro • #PO-812
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2.5 dark:border dark:border-slate-800/80 dark:bg-slate-900/70">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Age in Shelf
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                                            4 Days • Rack B2
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-2.5 dark:border dark:border-slate-800/80 dark:bg-slate-900/70">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Purchase Cost
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                                            ₹1,18,400 (GST Incl.)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 2. Digital Repair Job Cards (2-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-2 dark:border-slate-800/90 dark:bg-slate-900/60 dark:hover:border-slate-700">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950 dark:text-indigo-400">
                                    <Wrench className="size-4.5" />
                                </span>
                                <QrCode className="size-4 text-slate-400 dark:text-slate-500" />
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950 dark:text-white">
                                Digital Repair Job Cards
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                                Capture intake photos, lock pattern/PIN,
                                pre-repair checklist, and print QR tracking
                                receipts.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950/80">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                                        #JC-4092
                                    </span>
                                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                                        QR Slip Printed
                                    </span>
                                </div>
                                <div className="mt-3 flex items-center gap-3">
                                    {/* Mini 3x3 Lock Pattern Matrix */}
                                    <div
                                        aria-label="Recorded unlock pattern preview"
                                        className="relative grid size-14 shrink-0 grid-cols-3 place-items-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900"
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
                                                                ? 'bg-indigo-600 dark:bg-indigo-400'
                                                                : 'bg-slate-300 dark:bg-slate-700'
                                                        }`}
                                                    />
                                                );
                                            },
                                        )}
                                    </div>
                                    <div className="space-y-1 text-[11px]">
                                        <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                                            <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                                            FaceID &amp; Mic Tested OK
                                        </p>
                                        <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                                            <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                                            4 Intake Photos Attached
                                        </p>
                                        <p className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                                            <span className="size-1.5 rounded-full bg-amber-500" />
                                            Bezel dent marked
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 3. Automated WhatsApp Engine (3-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-3 dark:border-slate-800/90 dark:bg-slate-900/60 dark:hover:border-slate-700">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950 dark:text-emerald-400">
                                    <MessageSquare className="size-4.5" />
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                                    Zero Manual Calls
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950 dark:text-white">
                                Automated WhatsApp Engine
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                                Auto-send GST PDF invoices, live repair status
                                updates, and EMI/Udhaar payment reminders.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950/80">
                                <div className="flex items-center justify-between rounded-lg bg-emerald-50/60 px-3 py-2 text-xs dark:border dark:border-emerald-500/20 dark:bg-emerald-500/10">
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-slate-100">
                                            GST Invoice #INV-9821.pdf
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Sent automatically on bill checkout
                                        </p>
                                    </div>
                                    <CheckCheck className="size-4 text-blue-600 dark:text-sky-400" />
                                </div>
                                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:border dark:border-slate-800 dark:bg-slate-900/70">
                                    <div>
                                        <p className="font-medium text-slate-900 dark:text-slate-100">
                                            Repair Ready • #JC-4092
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Includes pickup OTP &amp; UPI link
                                        </p>
                                    </div>
                                    <CheckCheck className="size-4 text-blue-600 dark:text-sky-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 4. Second-Hand & Exchange KYC (3-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-3 dark:border-slate-800/90 dark:bg-slate-900/60 dark:hover:border-slate-700">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950 dark:text-indigo-400">
                                    <UserCheck className="size-4.5" />
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                                    <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400" />
                                    Police-Compliant Log
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950 dark:text-white">
                                Second-Hand &amp; Exchange KYC
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                                Record seller Aadhaar/ID photo, IMEI, refurb
                                cost, and exact net resale margin per unit.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-950/80">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs dark:border-slate-800">
                                    <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
                                        <Fingerprint className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                                        Seller Aadhaar + Selfie Verified
                                    </span>
                                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                        #EXC-204
                                    </span>
                                </div>
                                <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs tabular-nums">
                                    <div>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Buy Price
                                        </span>
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            ₹38,000
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Refurb Cost
                                        </span>
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            ₹2,200
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Net Margin
                                        </span>
                                        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                                            +₹6,300
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 5. Spare Parts & Technician Accountability (2-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-2 dark:border-slate-800/90 dark:bg-slate-900/60 dark:hover:border-slate-700">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950 dark:text-indigo-400">
                                    <Cpu className="size-4.5" />
                                </span>
                                <FileSpreadsheet className="size-4 text-slate-400 dark:text-slate-500" />
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950 dark:text-white">
                                Spare Parts &amp; Tech Payouts
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                                Auto-deduct screens &amp; batteries per job card
                                and auto-calculate technician commissions.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-2xs dark:border-slate-800 dark:bg-slate-950/80">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-600 dark:text-slate-300">
                                        OLED Display (iP15P)
                                    </span>
                                    <span className="rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-rose-700 tabular-nums dark:bg-rose-500/15 dark:text-rose-300">
                                        -1 Stock
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                                    <span className="text-slate-600 dark:text-slate-300">
                                        Tech Share (RK • 15%)
                                    </span>
                                    <span className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                                        +₹1,120
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 6. Smart GST POS & Split Payments (Wide 4-col) */}
                    <Card className="border-slate-200 bg-slate-50/60 shadow-2xs transition-colors hover:border-slate-300 md:col-span-4 dark:border-slate-800/90 dark:bg-slate-900/60 dark:hover:border-slate-700">
                        <CardHeader>
                            <div className="mb-1 flex items-center justify-between">
                                <span className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950 dark:text-indigo-400">
                                    <Split className="size-4.5" />
                                </span>
                                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                                    10-Second GST Checkout
                                </span>
                            </div>
                            <CardTitle className="text-lg tracking-tight text-slate-950 dark:text-white">
                                Smart GST POS &amp; Split Payments
                            </CardTitle>
                            <CardDescription className="text-slate-600 dark:text-slate-400">
                                Handle Cash + UPI + Card + Bajaj/TVS Finance EMI
                                + Exchange Buyback in a single GST invoice.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-950/80">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                                    <div className="flex items-center gap-2">
                                        <Smartphone className="size-4 text-slate-400 dark:text-slate-500" />
                                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            Samsung Galaxy S24 (HSN: 85171300)
                                        </span>
                                    </div>
                                    <span className="text-sm font-semibold text-slate-950 tabular-nums dark:text-white">
                                        ₹79,900
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/70">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Bajaj Finserv EMI
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                                            ₹50,000
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/70">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            GPay / UPI QR
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                                            ₹19,900
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/70">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Old Phone Exchange
                                        </span>
                                        <p className="mt-0.5 font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                                            -₹7,500
                                        </p>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/70">
                                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                            <CreditCard className="size-3" />
                                            Cash Counter
                                        </span>
                                        <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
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
