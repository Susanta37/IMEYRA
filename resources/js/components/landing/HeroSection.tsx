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
import { OnboardingTrigger } from '@/components/onboarding/OnboardingTrigger';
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
    Diagnosing:
        'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    'Waiting for Parts':
        'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300',
    'Ready for Pickup':
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
};

/**
 * Above-the-fold Hero section with enterprise copy, onboarding CTAs,
 * and an atmospheric browser dashboard mockup tuned for both light & dark mode.
 */
export function HeroSection({ user }: HeroSectionProps) {
    return (
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-white pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 dark:border-slate-800/80 dark:from-slate-950 dark:via-slate-950 dark:to-slate-950">
            {/* Subtle enterprise grid backdrop */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_65%,transparent_100%)] bg-[size:48px_48px] opacity-35 dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] dark:opacity-55"
            />
            {/* Ambient dark-mode Indigo top spotlight */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/2 hidden h-96 w-[56rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px] dark:block"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-3xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-6 inline-flex items-center gap-2 rounded-full border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs dark:border-indigo-500/30 dark:bg-slate-900/90 dark:text-slate-200 dark:shadow-[0_0_24px_-6px_rgba(99,102,241,0.4)]"
                    >
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                        </span>
                        Built Exclusively for Mobile Retailers &amp; Repair Labs
                    </Badge>

                    <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:bg-gradient-to-b dark:from-white dark:via-white dark:to-slate-300 dark:bg-clip-text dark:text-transparent">
                        Run Your Entire Mobile Shop—IMEI Stock, GST Billing
                        &amp; Repairs—in One System.
                    </h1>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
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
                                    className="h-12 rounded-lg bg-indigo-600 px-7 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 dark:shadow-[0_0_28px_-4px_rgba(99,102,241,0.65)] dark:hover:bg-indigo-500"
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
                                    className="h-12 rounded-lg bg-indigo-600 px-7 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 dark:shadow-[0_0_28px_-4px_rgba(99,102,241,0.65)] dark:hover:bg-indigo-500"
                                >
                                    <OnboardingTrigger>
                                        Start Shop Onboarding
                                        <ArrowRight className="size-4" />
                                    </OnboardingTrigger>
                                </Button>
                            )}
                            <span className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                Setup in 2 minutes • No credit card required
                            </span>
                        </div>

                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="h-12 rounded-lg border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            <a href="#workflow">
                                <Play className="size-3.5 fill-indigo-600 text-indigo-600 dark:fill-indigo-400 dark:text-indigo-400" />
                                See Live Workflow
                            </a>
                        </Button>
                    </div>
                </div>

                {/* Browser-frame Dashboard Mockup */}
                <div className="relative mx-auto mt-14 max-w-6xl lg:mt-16">
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_24px_70px_-15px_rgba(15,23,42,0.14)] ring-1 ring-slate-950/5 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_28px_90px_-20px_rgba(79,70,229,0.28)] dark:ring-white/10">
                        {/* Browser Chrome */}
                        <div className="flex items-center justify-between rounded-t-2xl border-b border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/80">
                            <div className="flex items-center gap-2">
                                <span className="size-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                                <span className="size-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                                <span className="size-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                            </div>
                            <div className="hidden items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500 sm:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                <ShieldCheck className="size-3.5 text-emerald-500" />
                                <span>
                                    app.imeyra.in/counter/koramangala-flagship
                                </span>
                            </div>
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Synced • Offline Ready
                            </div>
                        </div>

                        {/* App Workspace */}
                        <div className="grid grid-cols-1 lg:grid-cols-12">
                            {/* Mini App Sidebar */}
                            <aside className="hidden border-r border-slate-200 bg-slate-50/50 p-4 lg:col-span-3 lg:block dark:border-slate-800 dark:bg-slate-950/45">
                                <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            Sri Balaji Mobiles
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            GSTIN: 29AABCS1429B1Z
                                        </p>
                                    </div>
                                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                        PRO
                                    </span>
                                </div>

                                <div className="space-y-1 text-xs font-medium">
                                    <div className="flex items-center justify-between rounded-md bg-indigo-50 px-2.5 py-2 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                        <span className="flex items-center gap-2">
                                            <Receipt className="size-3.5" />
                                            Counter Overview
                                        </span>
                                        <span className="size-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                                    </div>
                                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-slate-600 dark:text-slate-400">
                                        <Barcode className="size-3.5 text-slate-400 dark:text-slate-500" />
                                        IMEI Stock Ledger
                                    </div>
                                    <div className="flex items-center justify-between rounded-md px-2.5 py-2 text-slate-600 dark:text-slate-400">
                                        <span className="flex items-center gap-2">
                                            <Wrench className="size-3.5 text-slate-400 dark:text-slate-500" />
                                            Repair Job Cards
                                        </span>
                                        <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                                            14
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-slate-600 dark:text-slate-400">
                                        <Smartphone className="size-3.5 text-slate-400 dark:text-slate-500" />
                                        Used &amp; Exchange KYC
                                    </div>
                                    <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-slate-600 dark:text-slate-400">
                                        <MessageSquare className="size-3.5 text-slate-400 dark:text-slate-500" />
                                        WhatsApp Engine
                                    </div>
                                </div>
                            </aside>

                            {/* Main Dashboard Panel */}
                            <div className="p-4 sm:p-6 lg:col-span-9">
                                {/* KPI Row */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                                Today&apos;s Sales
                                            </span>
                                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                +18.4%
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                            ₹1,42,500
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            UPI ₹84k • Cash ₹22.5k • Bajaj EMI
                                            ₹36k
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                                Pending Repairs
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                                                4 Ready
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                            14
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            3 Technicians active • Avg TAT 3.2h
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                                Active IMEI Stock
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                                0 Mismatch
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                            318
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                            264 Sealed Box • 54 Pre-owned KYC
                                        </p>
                                    </div>
                                </div>

                                {/* Recent Repair Job Cards Table */}
                                <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/70">
                                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/90">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                Recent Repair Job Cards
                                            </span>
                                            <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-400">
                                                Live Queue
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                                            Scan IMEI / QR →
                                        </span>
                                    </div>

                                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                        {REPAIR_JOBS.map((job) => (
                                            <div
                                                key={job.id}
                                                className="grid grid-cols-12 items-center gap-2 px-4 py-3 text-xs"
                                            >
                                                <div className="col-span-5 sm:col-span-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-[11px] font-semibold text-slate-900 dark:text-slate-200">
                                                            {job.id}
                                                        </span>
                                                        <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                                                            {job.device}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                        IMEI ••••{job.imeiLast4}{' '}
                                                        • {job.issue}
                                                    </p>
                                                </div>

                                                <div className="col-span-2 hidden items-center gap-1.5 sm:flex">
                                                    <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                        {job.tech}
                                                    </span>
                                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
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

                                                <div className="col-span-2 text-right font-semibold text-slate-900 tabular-nums dark:text-slate-100">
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
                    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-lg ring-1 ring-slate-950/5 lg:absolute lg:-right-4 lg:-bottom-6 lg:mt-0 lg:w-80 dark:border-slate-700/80 dark:bg-slate-900 dark:shadow-[0_20px_50px_-10px_rgba(0,0,0,0.7)] dark:ring-white/10">
                        <div className="flex items-start gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-xs">
                                <MessageSquare className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-slate-950 dark:text-white">
                                        WhatsApp Auto-Alert Sent
                                    </span>
                                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                        Just now
                                    </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    &ldquo;Hi Arjun, your iPhone 15 Pro
                                    (#JC-4092) is{' '}
                                    <span className="font-medium text-slate-900 dark:text-white">
                                        Ready for Pickup
                                    </span>
                                    . GST Bill: ₹14,900. Pay via UPI at
                                    counter.&rdquo;
                                </p>
                                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                                    <span>+91 98450 ••812</span>
                                    <span className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-sky-400">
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
