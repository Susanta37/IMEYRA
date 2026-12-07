import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Check,
    Clock,
    Lock,
    LogOut,
    Mail,
    MailCheck,
    Moon,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    Store,
    Sun,
} from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '@/components/landing/BrandLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useAppearance } from '@/hooks/use-appearance';
import { logout } from '@/routes';

interface OnboardingStatusProps {
    shop: {
        id: number;
        name: string;
        city: string;
        status: 'pending_approval' | 'active' | 'suspended' | 'rejected';
        status_label: string;
        rejection_reason: string | null;
        plan_name: string;
        created_at: string | null;
    };
}

/**
 * Enterprise shop onboarding status & approval screen with light & dark mode support.
 */
export default function OnboardingStatus({ shop }: OnboardingStatusProps) {
    const { auth, name } = usePage().props;
    const appName = name || 'Imeyra';
    const userEmail = auth.user?.email;
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const [refreshing, setRefreshing] = useState(false);

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    const isPending = shop.status === 'pending_approval';
    const isRejectedOrSuspended =
        shop.status === 'rejected' || shop.status === 'suspended';

    const handleRefresh = () => {
        setRefreshing(true);
        router.reload({
            onFinish: () => setRefreshing(false),
        });
    };

    return (
        <>
            <Head title={`${shop.status_label} — ${appName}`} />

            <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-950 antialiased transition-colors selection:bg-indigo-100 selection:text-indigo-900 dark:bg-slate-950 dark:text-slate-50 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-200">
                {/* Airy radial Indigo glow + faint dot-grid canvas */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/80 via-slate-50 to-slate-50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-slate-950"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40 dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] dark:opacity-55"
                />

                {/* Sticky Glassmorphic Header */}
                <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
                    <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                        <Link
                            href="/"
                            className="rounded-md focus-visible:ring-2 focus-visible:ring-indigo-600/30 focus-visible:outline-none"
                        >
                            <BrandLogo adaptive />
                        </Link>
                        <div className="flex items-center gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={toggleTheme}
                                aria-label={
                                    resolvedAppearance === 'dark'
                                        ? 'Switch to light mode'
                                        : 'Switch to dark mode'
                                }
                                className="size-8 rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                                {resolvedAppearance === 'dark' ? (
                                    <Sun className="size-4" />
                                ) : (
                                    <Moon className="size-4" />
                                )}
                            </Button>

                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Link href={logout()} method="post" as="button">
                                    <LogOut className="size-3.5" />
                                    Logout
                                </Link>
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="relative mx-auto flex max-w-xl flex-col items-center px-4 py-12 sm:px-6 lg:py-16">
                    <Card className="w-full border-slate-200 bg-white text-slate-950 shadow-[0_14px_45px_-15px_rgba(15,23,42,0.1)] dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50 dark:shadow-[0_20px_60px_-20px_rgba(0,0,0,0.65)]">
                        <CardHeader className="pb-5 text-center">
                            <div
                                className={`mx-auto mb-3.5 flex size-13 items-center justify-center rounded-full border ${
                                    isPending
                                        ? 'border-amber-200 bg-amber-50 ring-4 ring-amber-500/10 dark:border-amber-500/30 dark:bg-amber-500/10 dark:ring-amber-500/15'
                                        : 'border-rose-200 bg-rose-50 ring-4 ring-rose-500/10 dark:border-rose-500/30 dark:bg-rose-500/10 dark:ring-rose-500/15'
                                }`}
                            >
                                {isPending ? (
                                    <Clock className="size-6 text-amber-600 dark:text-amber-400" />
                                ) : (
                                    <AlertTriangle className="size-6 text-rose-600 dark:text-rose-400" />
                                )}
                            </div>

                            <div className="mb-2.5 flex justify-center">
                                {isPending ? (
                                    <Badge className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                                        <span className="relative flex size-2">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                                            <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
                                        </span>
                                        Pending {appName} Approval
                                    </Badge>
                                ) : (
                                    <Badge className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                                        {shop.status_label}
                                    </Badge>
                                )}
                            </div>

                            <CardTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                                {isPending
                                    ? `Your shop onboarding is awaiting ${appName} approval`
                                    : 'Shop activation requires an update'}
                            </CardTitle>
                            <CardDescription className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                {isPending
                                    ? `Our ${appName} verification team reviews trial stores before unlocking GST POS billing, IMEI stock ledgers, and automated WhatsApp alerts.`
                                    : `Your shop could not be activated yet. Review the feedback from ${appName} below or reach out to our support team.`}
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            {/* Visual 3-Step Verification Progress (Pending state) */}
                            {isPending && (
                                <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center dark:border-slate-800 dark:bg-slate-950/70">
                                    <div className="flex flex-col items-center gap-1.5 rounded-lg bg-white px-2 py-2.5 shadow-2xs dark:bg-slate-900">
                                        <span className="flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                                            <Check className="size-3" />
                                        </span>
                                        <span className="text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                                            Submitted
                                        </span>
                                    </div>

                                    <div className="flex flex-col items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-2 py-2.5 dark:border-amber-500/30 dark:bg-amber-500/10">
                                        <span className="flex size-5 items-center justify-center rounded-full bg-amber-500 text-white">
                                            <Sparkles className="size-3" />
                                        </span>
                                        <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                                            {appName} Approval
                                        </span>
                                    </div>

                                    <div className="flex flex-col items-center gap-1.5 rounded-lg px-2 py-2.5 opacity-60">
                                        <span className="flex size-5 items-center justify-center rounded-full border border-slate-300 bg-white text-[10px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                                            3
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                            POS Live
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Shop Metadata Card */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/60">
                                <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex size-8 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-400">
                                            <Store className="size-4" />
                                        </span>
                                        <div>
                                            <p className="font-semibold text-slate-950 dark:text-white">
                                                {shop.name}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {shop.city}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="border-slate-200 bg-white text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                    >
                                        {shop.plan_name}
                                    </Badge>
                                </div>

                                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <dt className="text-slate-500 dark:text-slate-400">
                                            Submitted On
                                        </dt>
                                        <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                                            {shop.created_at ?? 'Today'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-slate-500 dark:text-slate-400">
                                            Email Updates
                                        </dt>
                                        <dd className="mt-0.5 flex items-center gap-1 truncate font-medium text-emerald-700 dark:text-emerald-400">
                                            <MailCheck className="size-3.5 shrink-0" />
                                            <span className="truncate">
                                                {userEmail ?? 'Sent'}
                                            </span>
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {isPending && (
                                <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200/90">
                                    <strong className="font-semibold text-amber-950 dark:text-amber-200">
                                        Expected {appName} Approval Timeline:
                                    </strong>{' '}
                                    Most verifications are completed within{' '}
                                    <strong>2–4 business hours</strong>{' '}
                                    (Mon–Sat, 9:00 AM – 8:00 PM IST). We&apos;ve
                                    sent a confirmation card to your email and
                                    will notify you as soon as your counter is
                                    live.
                                </div>
                            )}

                            {isRejectedOrSuspended && shop.rejection_reason && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs leading-relaxed text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                                    <strong className="block font-semibold text-rose-950 dark:text-rose-200">
                                        Feedback from {appName} Verification
                                        Team:
                                    </strong>
                                    <p className="mt-1">
                                        {shop.rejection_reason}
                                    </p>
                                </div>
                            )}

                            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                                <Button
                                    type="button"
                                    onClick={handleRefresh}
                                    disabled={refreshing}
                                    className="h-10 flex-1 bg-indigo-600 font-semibold text-white shadow-xs hover:bg-indigo-700 dark:hover:bg-indigo-500"
                                >
                                    <RefreshCw
                                        className={`size-4 ${refreshing ? 'animate-spin' : ''}`}
                                    />
                                    Refresh Status
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-10 flex-1 border-slate-200 bg-white font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    <a
                                        href={`mailto:support@imeyra.in?subject=${encodeURIComponent(`${appName} Shop Verification - ${shop.name}`)}`}
                                    >
                                        <Mail className="size-4" />
                                        Contact Support
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Minimal Trust Strip */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                            <Lock className="size-3.5 text-slate-400 dark:text-slate-500" />
                            256-bit SSL Encrypted
                        </span>
                        <span
                            aria-hidden="true"
                            className="text-slate-300 dark:text-slate-700"
                        >
                            •
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                            {appName} Verified Onboarding
                        </span>
                    </div>
                </main>
            </div>
        </>
    );
}
