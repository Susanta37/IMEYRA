import { ArrowRight, ShieldCheck } from 'lucide-react';
import { OnboardingTrigger } from '@/components/onboarding/OnboardingTrigger';
import { Button } from '@/components/ui/button';

/**
 * Final high-impact dark slate-950 conversion banner with enhanced dark-mode contrast.
 */
export function CtaBanner() {
    return (
        <section className="bg-white pb-20 sm:pb-24 dark:bg-slate-950">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-6 py-14 text-center shadow-xl sm:px-12 sm:py-20 dark:border-indigo-500/30 dark:bg-gradient-to-b dark:from-slate-900 dark:to-slate-950 dark:shadow-[0_0_70px_-20px_rgba(99,102,241,0.35)]">
                    {/* Ambient glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/25 blur-3xl dark:bg-indigo-500/30"
                    />

                    <div className="relative mx-auto max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 px-3.5 py-1 text-xs font-medium text-slate-300 dark:border-slate-700/80 dark:bg-slate-950/80">
                            <ShieldCheck className="size-3.5 text-emerald-400" />
                            Zero data loss • Guided IMEI stock import
                        </div>

                        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Ready to upgrade your mobile shop?
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
                            Launch your digital IMEI ledger, GST billing desk,
                            and automated WhatsApp repair lab in under two
                            minutes.
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="h-12 rounded-lg bg-indigo-600 px-8 text-sm font-semibold text-white shadow-[0_0_32px_rgba(79,70,229,0.55)] hover:bg-indigo-500"
                            >
                                <OnboardingTrigger>
                                    Start Shop Onboarding
                                    <ArrowRight className="size-4" />
                                </OnboardingTrigger>
                            </Button>
                            <span className="text-xs text-slate-400">
                                14-day full-feature trial • Cancel anytime
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
