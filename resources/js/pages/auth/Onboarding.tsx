import { Head, Link, usePage } from '@inertiajs/react';
import { Lock, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { BrandLogo } from '@/components/landing/BrandLogo';
import {
    OnboardingWidget,
    type PlanOption,
} from '@/components/onboarding/OnboardingWidget';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAppearance } from '@/hooks/use-appearance';
import { login } from '@/routes';

export type { PlanOption };

interface OnboardingProps {
    plans: PlanOption[];
}

/**
 * Standalone /onboarding route wrapping the reusable 3-step OnboardingWidget.
 */
export default function Onboarding({ plans }: OnboardingProps) {
    const { name } = usePage().props;
    const appName = name || 'Imeyra';
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <>
            <Head title={`Onboard Your Shop — ${appName}`} />

            <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-950 antialiased transition-colors selection:bg-indigo-100 selection:text-indigo-900 dark:bg-slate-950 dark:text-slate-50 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-200">
                {/* Subtle top radial Indigo glow + faint dot-grid canvas */}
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
                        <div className="flex items-center gap-2.5 text-sm">
                            <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
                                Already have a shop?
                            </span>
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="border-slate-200 bg-white text-slate-800 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Link href={login()}>Shop Login</Link>
                            </Button>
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
                        </div>
                    </div>
                </header>

                <main className="relative mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
                    {/* Hero Header */}
                    <div className="mb-8 text-center">
                        <Badge
                            variant="outline"
                            className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border-indigo-200/90 bg-indigo-50/90 px-3.5 py-1 text-xs font-medium text-indigo-700 shadow-2xs dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                        >
                            <Sparkles className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                            2-Minute Shop Onboarding
                        </Badge>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                            Configure your mobile store &amp; service bench
                        </h1>
                        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                            Start with a guided trial ({appName}-reviewed) or
                            activate a paid plan immediately with full GST &amp;
                            IMEI tracking.
                        </p>
                    </div>

                    <Card className="overflow-hidden border-slate-200 bg-white p-0 text-slate-950 shadow-[0_12px_40px_-15px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50 dark:shadow-[0_20px_60px_-20px_rgba(0,0,0,0.65)]">
                        <OnboardingWidget plans={plans} mode="page" />
                    </Card>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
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
                            GST &amp; HSN Compliant
                        </span>
                        <span
                            aria-hidden="true"
                            className="text-slate-300 dark:text-slate-700"
                        >
                            •
                        </span>
                        <span>Cancel Anytime</span>
                    </div>
                </main>
            </div>
        </>
    );
}
