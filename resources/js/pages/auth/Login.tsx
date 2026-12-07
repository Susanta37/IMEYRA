import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Barcode,
    Building2,
    Eye,
    EyeOff,
    Lock,
    MessageSquare,
    Moon,
    ShieldCheck,
    Sun,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { BrandLogo } from '@/components/landing/BrandLogo';
import { OnboardingModalProvider } from '@/components/onboarding/OnboardingModalContext';
import { OnboardingTrigger } from '@/components/onboarding/OnboardingTrigger';
import type { PlanOption } from '@/components/onboarding/OnboardingWidget';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useAppearance } from '@/hooks/use-appearance';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type LoginProps = {
    status?: string;
    canResetPassword: boolean;
    plans?: PlanOption[];
};

/**
 * 2-Column Enterprise Split Login supporting Email or Phone authentication
 * with responsive light/dark mode support (without passkeys).
 */
export default function Login({
    status,
    canResetPassword,
    plans = [],
}: LoginProps) {
    const { name } = usePage().props;
    const appName = name || 'Imeyra';
    const [showPassword, setShowPassword] = useState(false);
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <>
            <Head title={`Sign In to Shop — ${appName}`} />

            <OnboardingModalProvider plans={plans}>
                <div className="grid min-h-screen bg-white text-slate-950 antialiased transition-colors lg:grid-cols-12 dark:bg-slate-950 dark:text-slate-50">
                    {/* Left Column: Responsive Light/Dark Login Form */}
                    <div className="flex flex-col justify-between px-5 py-7 sm:px-10 sm:py-9 lg:col-span-6 lg:px-16 lg:py-12">
                        <div className="flex items-center justify-between gap-4">
                            <Link
                                href="/"
                                className="inline-flex rounded-md focus-visible:ring-2 focus-visible:ring-indigo-600/30 focus-visible:outline-none"
                            >
                                <BrandLogo adaptive />
                            </Link>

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
                                className="size-9 rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                                {resolvedAppearance === 'dark' ? (
                                    <Sun className="size-4" />
                                ) : (
                                    <Moon className="size-4" />
                                )}
                            </Button>
                        </div>

                        <div className="mx-auto my-10 w-full max-w-md">
                            <Badge
                                variant="outline"
                                className="mb-4 border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                            >
                                {appName} Shop Portal
                            </Badge>
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                                Sign in to your mobile shop
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Enter your registered email or mobile number to
                                access your counter POS and repair queue.
                            </p>

                            {status && (
                                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300">
                                    {status}
                                </div>
                            )}

                            <Form
                                {...store.form()}
                                resetOnSuccess={['password']}
                                className="mt-7 space-y-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="email"
                                                className="text-slate-900 dark:text-slate-200"
                                            >
                                                Email or Mobile Number
                                            </Label>
                                            <Input
                                                id="email"
                                                type="text"
                                                name="email"
                                                required
                                                autoFocus
                                                tabIndex={1}
                                                autoComplete="username"
                                                placeholder="owner@shop.in or 9845012345"
                                                className="h-10 border-slate-200 bg-white text-slate-950 transition-all placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/20 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus-visible:border-indigo-500 dark:focus-visible:ring-indigo-500/25"
                                            />
                                            <InputError
                                                message={errors.email}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <Label
                                                    htmlFor="password"
                                                    className="text-slate-900 dark:text-slate-200"
                                                >
                                                    Password
                                                </Label>
                                                {canResetPassword && (
                                                    <Link
                                                        href={request()}
                                                        tabIndex={5}
                                                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                    >
                                                        Forgot password?
                                                    </Link>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <Input
                                                    id="password"
                                                    type={
                                                        showPassword
                                                            ? 'text'
                                                            : 'password'
                                                    }
                                                    name="password"
                                                    required
                                                    tabIndex={2}
                                                    autoComplete="current-password"
                                                    placeholder="Enter your password"
                                                    className="h-10 border-slate-200 bg-white pr-10 text-slate-950 transition-all placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/20 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus-visible:border-indigo-500 dark:focus-visible:ring-indigo-500/25"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            (prev) => !prev,
                                                        )
                                                    }
                                                    aria-label={
                                                        showPassword
                                                            ? 'Hide password'
                                                            : 'Show password'
                                                    }
                                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </button>
                                            </div>
                                            <InputError
                                                message={errors.password}
                                            />
                                        </div>

                                        <div className="flex items-center gap-2.5">
                                            <Checkbox
                                                id="remember"
                                                name="remember"
                                                tabIndex={3}
                                                className="border-slate-300 dark:border-slate-700"
                                            />
                                            <Label
                                                htmlFor="remember"
                                                className="text-sm font-normal text-slate-600 dark:text-slate-400"
                                            >
                                                Keep this counter signed in for
                                                30 days
                                            </Label>
                                        </div>

                                        <Button
                                            type="submit"
                                            size="lg"
                                            tabIndex={4}
                                            disabled={processing}
                                            data-test="login-button"
                                            className="h-11 w-full bg-indigo-600 font-semibold text-white shadow-sm hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                                        >
                                            {processing && <Spinner />}
                                            Sign In to Shop
                                            <ArrowRight className="size-4" />
                                        </Button>
                                    </>
                                )}
                            </Form>

                            <div className="mt-7 border-t border-slate-200 pt-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
                                New mobile shop owner?{' '}
                                <OnboardingTrigger className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                                    Start Shop Onboarding →
                                </OnboardingTrigger>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-500">
                            <span>Protected by TLS 1.3 &amp; RBAC</span>
                            <span>{appName} Mobile OS</span>
                        </div>
                    </div>

                    {/* Right Column: Dark Slate-950 Enterprise Showcase Panel */}
                    <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:col-span-6 lg:flex dark:border-l dark:border-slate-800/80 dark:bg-slate-900/50">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-indigo-600/25 blur-3xl"
                        />

                        <div className="relative flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-xs font-medium text-slate-300">
                                <span className="size-2 rounded-full bg-emerald-500" />
                                99.98% POS Uptime • Multi-Branch Sync
                            </span>
                            <Lock className="size-4 text-slate-500" />
                        </div>

                        <div className="relative my-auto max-w-lg space-y-8">
                            <div>
                                <h2 className="text-3xl font-semibold tracking-tight text-white">
                                    Built for high-trust mobile counters &amp;
                                    service labs.
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                                    Switch branches seamlessly, protect purchase
                                    margins with role-based permissions, and
                                    keep every IMEI accounted for from purchase
                                    to GST checkout.
                                </p>
                            </div>

                            <div className="space-y-3.5">
                                <div className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                                        <Barcode className="size-4.5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            15-Digit IMEI Leak Protection
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-400">
                                            Every handset sale, return, and
                                            repair job card is locked to a
                                            verified serial number.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                                        <Building2 className="size-4.5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            Multi-Shop Role Isolation
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-400">
                                            Cashiers, technicians, branch
                                            managers, and owners see only what
                                            their role allows.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400">
                                        <MessageSquare className="size-4.5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            Automated WhatsApp Pickup Alerts
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-400">
                                            Dispatch GST invoices and
                                            repair-ready notifications without
                                            picking up the counter phone.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative flex items-center gap-2 text-xs text-slate-400">
                            <ShieldCheck className="size-4 text-emerald-400" />
                            <span>
                                Encrypted tenant ledger • Aadhaar KYC access
                                audit enabled
                            </span>
                        </div>
                    </div>
                </div>
            </OnboardingModalProvider>
        </>
    );
}
