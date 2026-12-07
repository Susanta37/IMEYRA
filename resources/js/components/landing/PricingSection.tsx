import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { OnboardingTrigger } from '@/components/onboarding/OnboardingTrigger';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface PricingTier {
    id: string;
    slug: string;
    name: string;
    description: string;
    monthlyPrice: number;
    yearlyPrice: number;
    popular?: boolean;
    features: string[];
}

const PRICING_TIERS: PricingTier[] = [
    {
        id: 'starter',
        slug: 'counter-starter',
        name: 'Counter Starter',
        description:
            'For single-counter mobile stores moving off paper bills and Excel.',
        monthlyPrice: 1249,
        yearlyPrice: 999,
        features: [
            '1 Retail Store / Counter',
            'GST POS & 58mm/80mm Thermal Print',
            'IMEI & Serial Number Stock Ledger',
            'Basic Digital Repair Job Cards',
            'Cash, UPI & Card Split Billing',
            'Email & Chat Support',
        ],
    },
    {
        id: 'pro',
        slug: 'pro-shop',
        name: 'Pro Shop & Repair',
        description:
            'Complete automation for high-volume mobile retailers & service labs.',
        monthlyPrice: 2499,
        yearlyPrice: 1999,
        popular: true,
        features: [
            'Everything in Counter Starter',
            'Automated WhatsApp Bills & Job Alerts',
            'Spare Parts Auto-Deduction Sync',
            'Second-Hand & Exchange Aadhaar KYC',
            'Technician Payouts & Staff Commissions',
            'Bajaj / TVS Finance EMI Split Tracking',
        ],
    },
    {
        id: 'enterprise',
        slug: 'multi-branch-enterprise',
        name: 'Multi-Branch Enterprise',
        description:
            'Built for multi-city mobile chains and high-throughput repair hubs.',
        monthlyPrice: 5599,
        yearlyPrice: 4499,
        features: [
            'Unlimited Branches & Godowns',
            'Inter-Branch IMEI Stock Transfers',
            'Owner Live Analytics Mobile App',
            'Centralized Spare Parts Warehouse',
            'Role-Based Permissions & Audit Logs',
            'Dedicated Onboarding & Priority SLA',
        ],
    },
];

function formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN').format(amount);
}

/**
 * Transparent INR pricing grid with Monthly / Yearly (Save 20%) billing toggle.
 */
export function PricingSection() {
    const [isYearly, setIsYearly] = useState(true);

    return (
        <section
            id="pricing"
            className="scroll-mt-20 border-y border-slate-200 bg-slate-50/70 py-20 sm:py-24 lg:py-28 dark:border-slate-800/80 dark:bg-slate-900/45"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-indigo-200 bg-white text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                    >
                        Transparent Pricing
                    </Badge>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                        Simple plans that pay for themselves on day one.
                    </h2>
                    <p className="mt-4 text-base text-slate-600 dark:text-slate-400">
                        One prevented IMEI mismatch or recovered spare part
                        covers an entire year of Imeyra. Prices in INR (₹),
                        excl. GST.
                    </p>

                    {/* Monthly / Yearly Toggle */}
                    <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white p-1.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setIsYearly(false)}
                            className={cn(
                                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                                !isYearly
                                    ? 'bg-slate-950 text-white shadow-2xs dark:bg-slate-100 dark:text-slate-950'
                                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                            )}
                        >
                            Monthly
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsYearly(true)}
                            className={cn(
                                'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                                isYearly
                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                            )}
                        >
                            <span>Yearly</span>
                            <span
                                className={cn(
                                    'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                                    isYearly
                                        ? 'bg-white/20 text-white'
                                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
                                )}
                            >
                                Save 20%
                            </span>
                        </button>
                    </div>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
                    {PRICING_TIERS.map((tier) => {
                        const displayPrice = isYearly
                            ? tier.yearlyPrice
                            : tier.monthlyPrice;

                        return (
                            <Card
                                key={tier.id}
                                className={cn(
                                    'relative flex flex-col justify-between bg-white text-slate-950 transition-shadow dark:bg-slate-900/95 dark:text-slate-50',
                                    tier.popular
                                        ? 'border-indigo-600 shadow-[0_18px_45px_-15px_rgba(79,70,229,0.22)] ring-1 ring-indigo-600 dark:border-indigo-500 dark:shadow-[0_18px_50px_-15px_rgba(99,102,241,0.32)] dark:ring-indigo-500/80'
                                        : 'border-slate-200 shadow-2xs hover:shadow-sm dark:border-slate-800 dark:hover:border-slate-700',
                                )}
                            >
                                {tier.popular && (
                                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                                        <Badge className="rounded-full bg-indigo-600 px-3.5 py-1 text-xs font-semibold text-white shadow-xs hover:bg-indigo-600">
                                            Most Popular
                                        </Badge>
                                    </div>
                                )}

                                <div>
                                    <CardHeader className="pb-4">
                                        <CardTitle className="text-xl tracking-tight text-slate-950 dark:text-white">
                                            {tier.name}
                                        </CardTitle>
                                        <CardDescription className="min-h-[40px] text-slate-600 dark:text-slate-400">
                                            {tier.description}
                                        </CardDescription>
                                    </CardHeader>

                                    <CardContent>
                                        <div className="flex items-baseline gap-1.5 border-b border-slate-100 pb-6 dark:border-slate-800">
                                            <span className="text-4xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                                ₹{formatInr(displayPrice)}
                                            </span>
                                            <span className="text-sm text-slate-500 dark:text-slate-400">
                                                / month
                                            </span>
                                        </div>
                                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                            {isYearly
                                                ? `Billed ₹${formatInr(displayPrice * 12)} annually`
                                                : 'Billed monthly • Switch to yearly to save 20%'}
                                        </p>

                                        <ul className="mt-6 space-y-3">
                                            {tier.features.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                                                >
                                                    <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                                        <Check className="size-3" />
                                                    </span>
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </div>

                                <CardFooter className="pt-4">
                                    <Button
                                        asChild
                                        size="lg"
                                        className={cn(
                                            'h-11 w-full font-semibold',
                                            tier.popular
                                                ? 'bg-indigo-600 text-white hover:bg-indigo-700 dark:hover:bg-indigo-500'
                                                : 'bg-slate-950 text-white hover:bg-slate-800 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700',
                                        )}
                                    >
                                        <OnboardingTrigger
                                            planSlug={tier.slug}
                                            billingCycle={
                                                isYearly ? 'yearly' : 'monthly'
                                            }
                                        >
                                            Onboard Your Shop
                                            <ArrowRight className="size-4" />
                                        </OnboardingTrigger>
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
