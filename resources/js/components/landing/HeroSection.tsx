import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Barcode,
    CheckCheck,
    LayoutDashboard,
    MessageSquare,
    Play,
    Receipt,
    ShieldCheck,
    Smartphone,
    Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import type { User } from '@/types';

interface HeroSectionProps {
    user: User | null;
}

type JobStatus = 'Diagnosing' | 'Waiting for Parts' | 'Ready for Pickup';

interface RepairJobRow {
    id: string;
    device: string;
    imeiLast4: string;
    issue: string;
    tech: string;
    status: JobStatus;
    estimate: string;
}

const REPAIR_JOBS: RepairJobRow[] = [
    {
        id: '#JC-4092',
        device: 'iPhone 15 Pro',
        imeiLast4: '8492',
        issue: 'OLED Display Swap',
        tech: 'RK',
        status: 'Ready for Pickup',
        estimate: '₹14,900',
    },
    {
        id: '#JC-4091',
        device: 'Galaxy S24 Ultra',
        imeiLast4: '3107',
        issue: 'Charging IC & Flex',
        tech: 'AM',
        status: 'Waiting for Parts',
        estimate: '₹4,200',
    },
    {
        id: '#JC-4090',
        device: 'OnePlus 12R',
        imeiLast4: '6621',
        issue: 'Liquid Damage Diag',
        tech: 'VS',
        status: 'Diagnosing',
        estimate: '₹1,500',
    },
];

const STATUS_BADGE_STYLES: Record<JobStatus, string> = {
    Diagnosing: 'border-amber-200 bg-amber-50 text-amber-700',
    'Waiting for Parts': 'border-blue-200 bg-blue-50 text-blue-700',
    'Ready for Pickup': 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

/**
 * Above-the-fold Hero section with enterprise copy, onboarding CTAs,
 * and an interactive-looking browser dashboard mockup with zero external images.
 */
export function HeroSection({ user }: HeroSectionProps) {
    return (
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-white pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
            {/* Subtle enterprise grid backdrop */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,#000_65%,transparent_100%)] bg-[size:48px_48px] opacity-35"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-3xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-6 inline-flex items-center gap-2 rounded-full border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs"
                    >
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                        </span>
                        Built Exclusively for Mobile Retailers &amp; Repair Labs
                    </Badge>

                    <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                        Run Your Entire Mobile Shop—IMEI Stock, GST Billing
                        &amp; Repairs—in One System.
                    </h1>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                        Eliminate counter IMEI leakage, messy paper job cards,
                        and endless &ldquo;is my phone ready?&rdquo; follow-up
                        calls. Purpose-built for Indian smartphone showrooms,
                        multi-brand counters, and chip-level service labs.
                    </p>

                    <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:items-start">
                        <div className="flex flex-col items-center">
                            {user ? (
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-12 rounded-lg bg-indigo-600 px-7 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                                >
                                    <Link href={dashboard()}>
                                        <LayoutDashboard className="size-4" />
                                        Go to Dashboard
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-12 rounded-lg bg-indigo-600 px-7 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                                >
                                    <Link href="/onboarding">
                                        Start Shop Onboarding
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            )}
                            <span className="mt-2 text-xs font-medium text-slate-500">
                                Setup in 2 minutes • No credit card required
                            </span>
                        </div>

                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="h-12 rounded-lg border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 hover:text-slate-950"
                        >
                            <a href="#workflow">
                                <Play className="size-3.5 fill-indigo-600 text-indigo-600" />
                                See Live Workflow
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Browser-frame Dashboard Mockup */}
                <div className="relative mx-auto mt-14 max-w-6xl lg:mt-16">
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_-15px_rgba(15,23,42,0.14)] ring-1 ring-slate-950/5">
                        {/* Browser Chrome */}
                        <div className="flex items-center justify-between rounded-t-2xl border-b border-slate-200 bg-slate-50/90 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <span className="size-2.5 rounded-full bg-slate-300" />
                                <span className="size-2.5 rounded-full bg-slate-300" />
                                <span className="size-2.5 rounded-full bg-slate-300" />
                            </div>
                            <div className="hidden items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500 sm:flex">
                                <ShieldCheck className="size-3.5 text-emerald-500" />
                                <span>
                                    app.imeyra.in/counter/koramangala-flagship
                                </span>
                            </div>
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Synced • Offline Ready
                            </div>
                        </div>

                        {/* App Workspace */}
                        <div className="grid grid-cols-1 lg:grid-cols-12">
                            {/* Mini App Sidebar */}
                            <aside className="hidden border-r border-slate-200 bg-slate-50/50 p-4 lg:col-span-3 lg:block">
                                <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-900">
                                            Sri Balaji Mobiles
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            GSTIN: 29AABCS1429B1Z
                                        </p>
                                    </div>
                                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                        PRO
                                    </span>
                                </div>

                                <div className="space-y-1 text-xs font-medium">
                                    <div className="flex items-center justify-between rounded-md bg-indigo-50 px-2.5 py-2 text-indigo-700">
                                        <span className="flex items-center gap-2">
                                            <Receipt className="size-3.5" />
                                            Counter Overview
                                        </span>
                                        <span className="size-1.5 rounded-full bg-indigo-600" />
                                    </div>
                                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-slate-600">
                                        <Barcode className="size-3.5 text-slate-400" />
                                        IMEI Stock Ledger
                                    </div>
                                    <div className="flex items-center justify-between rounded-md px-2.5 py-2 text-slate-600">
                                        <span className="flex items-center gap-2">
                                            <Wrench className="size-3.5 text-slate-400" />
                                            Repair Job Cards
                                        </span>
                                        <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] text-slate-700 tabular-nums">
                                            14
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-slate-600">
                                        <Smartphone className="size-3.5 text-slate-400" />
                                        Used &amp; Exchange KYC
                                    </div>
                                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-slate-600">
                                        <MessageSquare className="size-3.5 text-slate-400" />
                                        WhatsApp Engine
                                    </div>
                                </div>
                            </aside>

                            {/* Main Dashboard Panel */}
                            <div className="p-4 sm:p-6 lg:col-span-9">
                                {/* KPI Row */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500">
                                                Today&apos;s Sales
                                            </span>
                                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                                +18.4%
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                                            ₹1,42,500
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500">
                                            UPI ₹84k • Cash ₹22.5k • Bajaj EMI
                                            ₹36k
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500">
                                                Pending Repairs
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                                                4 Ready
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                                            14
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500">
                                            3 Technicians active • Avg TAT 3.2h
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500">
                                                Active IMEI Stock
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                                                0 Mismatch
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                                            318
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500">
                                            264 Sealed Box • 54 Pre-owned KYC
                                        </p>
                                    </div>
                                </div>

                                {/* Recent Repair Job Cards Table */}
                                <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
                                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-slate-900">
                                                Recent Repair Job Cards
                                            </span>
                                            <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 tabular-nums">
                                                Live Queue
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-medium text-indigo-600">
                                            Scan IMEI / QR →
                                        </span>
                                    </div>

                                    <div className="divide-y divide-slate-100">
                                        {REPAIR_JOBS.map((job) => (
                                            <div
                                                key={job.id}
                                                className="grid grid-cols-12 items-center gap-2 px-4 py-3 text-xs"
                                            >
                                                <div className="col-span-5 sm:col-span-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-[11px] font-semibold text-slate-900">
                                                            {job.id}
                                                        </span>
                                                        <span className="truncate font-medium text-slate-900">
                                                            {job.device}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                                        IMEI ••••{job.imeiLast4}{' '}
                                                        • {job.issue}
                                                    </p>
                                                </div>

                                                <div className="col-span-2 hidden items-center gap-1.5 sm:flex">
                                                    <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700">
                                                        {job.tech}
                                                    </span>
                                                    <span className="text-[11px] text-slate-500">
                                                        Tech
                                                    </span>
                                                </div>

                                                <div className="col-span-5 sm:col-span-4">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_STYLES[job.status]}`}
                                                    >
                                                        {job.status}
                                                    </span>
                                                </div>

                                                <div className="col-span-2 text-right font-semibold text-slate-900 tabular-nums">
                                                    {job.estimate}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating WhatsApp Notification Card */}
                    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-lg ring-1 ring-slate-950/5 lg:absolute lg:-right-4 lg:-bottom-6 lg:mt-0 lg:w-80">
                        <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-xs">
                                <MessageSquare className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-slate-950">
                                        WhatsApp Auto-Alert Sent
                                    </span>
                                    <span className="text-[10px] font-medium text-emerald-600">
                                        Just now
                                    </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    &ldquo;Hi Arjun, your iPhone 15 Pro
                                    (#JC-4092) is{' '}
                                    <span className="font-medium text-slate-900">
                                        Ready for Pickup
                                    </span>
                                    . GST Bill: ₹14,900. Pay via UPI at
                                    counter.&rdquo;
                                </p>
                                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                                    <span>+91 98450 ••812</span>
                                    <span className="inline-flex items-center gap-1 font-medium text-blue-600">
                                        <CheckCheck className="size-3.5" />
                                        Read
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
