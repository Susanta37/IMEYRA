import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    Clock,
    CreditCard,
    Eye,
    EyeOff,
    Lock,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Smartphone,
    Sparkles,
    Store,
    User,
    Wrench,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup } from '@/components/ui/radio-group';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { login } from '@/routes';

export interface PlanOption {
    id: number;
    name: string;
    slug: string;
    price_monthly: number;
    price_yearly: number;
    max_shops: number;
    requires_admin_approval: boolean;
    features: string[];
}

interface OnboardingProps {
    plans: PlanOption[];
}

type StepNumber = 1 | 2 | 3;

const STEPS: { step: StepNumber; title: string; subtitle: string }[] = [
    { step: 1, title: 'Owner Account', subtitle: 'Login credentials' },
    { step: 2, title: 'Shop Profile', subtitle: 'Store & GST details' },
    { step: 3, title: 'Plan & Activation', subtitle: 'Trial or instant POS' },
];

const BUSINESS_TYPES = [
    {
        value: 'retail',
        label: 'Retail Sales',
        description: 'New & used phones, accessories, GST billing',
        icon: Store,
    },
    {
        value: 'repair',
        label: 'Repair Lab',
        description: 'Job cards, spare parts, technician payouts',
        icon: Wrench,
    },
    {
        value: 'both',
        label: 'Retail + Repair',
        description: 'Complete showroom & service bench ops',
        icon: Smartphone,
    },
] as const;

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const INPUT_CLASS =
    'h-10 border-slate-200 bg-white text-slate-950 placeholder:text-slate-400 transition-all focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/20 focus-visible:outline-none';

function formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN').format(amount);
}

interface PasswordStrength {
    score: 0 | 1 | 2 | 3 | 4;
    label: string;
    hasMinLength: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
}

function evaluatePasswordStrength(password: string): PasswordStrength {
    const hasMinLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const hasUpperOrLower = /[a-z]/.test(password) && /[A-Z]/.test(password);

    if (password.length === 0) {
        return {
            score: 0,
            label: '',
            hasMinLength,
            hasNumber,
            hasSymbol,
        };
    }

    let rawScore = 0;
    if (hasMinLength) {
        rawScore += 1;
    }
    if (hasNumber) {
        rawScore += 1;
    }
    if (hasSymbol) {
        rawScore += 1;
    }
    if (hasUpperOrLower) {
        rawScore += 1;
    }

    const score = Math.max(1, Math.min(4, rawScore)) as 1 | 2 | 3 | 4;
    const labels: Record<1 | 2 | 3 | 4, string> = {
        1: 'Weak',
        2: 'Fair',
        3: 'Good',
        4: 'Strong',
    };

    return {
        score,
        label: labels[score],
        hasMinLength,
        hasNumber,
        hasSymbol,
    };
}

/**
 * High-trust 3-step Enterprise Shop Onboarding Wizard for Imeyra.
 */
export default function Onboarding({ plans }: OnboardingProps) {
    const { name } = usePage().props;
    const appName = name || 'Imeyra';
    const [currentStep, setCurrentStep] = useState<StepNumber>(1);
    const [stepDirection, setStepDirection] = useState<'forward' | 'backward'>(
        'forward',
    );
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [stepError, setStepError] = useState<string | null>(null);

    const defaultPlan =
        plans.find((plan) => plan.slug === 'pro-shop') ??
        plans.find((plan) => !plan.requires_admin_approval) ??
        plans[0];

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        phone: '',
        email: '',
        password: '',
        password_confirmation: '',
        shop_name: '',
        city: '',
        pin_code: '',
        address: '',
        shop_phone: '',
        has_gst: false,
        gst_number: '',
        business_type: 'both',
        plan_id: defaultPlan ? String(defaultPlan.id) : '',
        billing_cycle: 'yearly' as 'monthly' | 'yearly',
        payment_confirmed: false,
    });

    const selectedPlan =
        plans.find((plan) => String(plan.id) === data.plan_id) ?? null;

    const monthlyUnitPrice = selectedPlan
        ? data.billing_cycle === 'yearly'
            ? selectedPlan.price_yearly
            : selectedPlan.price_monthly
        : 0;

    const totalPayableToday =
        data.billing_cycle === 'yearly'
            ? monthlyUnitPrice * 12
            : monthlyUnitPrice;

    const passwordStrength = evaluatePasswordStrength(data.password);
    const passwordsMatch =
        data.password.length > 0 &&
        data.password === data.password_confirmation;

    const gstTrimmed = data.gst_number.trim();
    const isGstValid = gstTrimmed.length === 15 && GSTIN_REGEX.test(gstTrimmed);

    const goToStep = (targetStep: StepNumber) => {
        setStepDirection(targetStep >= currentStep ? 'forward' : 'backward');
        setStepError(null);
        setCurrentStep(targetStep);
    };

    const handleNextStep = () => {
        setStepError(null);

        if (currentStep === 1) {
            if (
                !data.name.trim() ||
                !data.phone.trim() ||
                !data.email.trim() ||
                !data.password ||
                !data.password_confirmation
            ) {
                setStepError(
                    'Please fill in all owner account fields before continuing.',
                );
                return;
            }
            if (data.phone.length !== 10) {
                setStepError(
                    'Please enter a valid 10-digit Indian mobile number.',
                );
                return;
            }
            if (data.password.length < 8) {
                setStepError('Password must be at least 8 characters long.');
                return;
            }
            if (data.password !== data.password_confirmation) {
                setStepError(
                    'Password and confirmation password do not match.',
                );
                return;
            }
            goToStep(2);
            return;
        }

        if (currentStep === 2) {
            if (
                !data.shop_name.trim() ||
                !data.city.trim() ||
                !data.address.trim() ||
                !data.shop_phone.trim()
            ) {
                setStepError(
                    'Please complete your shop name, phone, city, and street address.',
                );
                return;
            }
            if (data.pin_code && data.pin_code.length !== 6) {
                setStepError(
                    'Please enter a valid 6-digit PIN code or leave it blank.',
                );
                return;
            }
            if (data.has_gst && !isGstValid) {
                setStepError(
                    'Enter a valid 15-character GSTIN (e.g., 21ABCDE1234F1Z5) or toggle off GST registration.',
                );
                return;
            }
            goToStep(3);
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        setStepError(null);

        post('/onboarding', {
            onError: (validationErrors) => {
                if (
                    validationErrors.name ||
                    validationErrors.phone ||
                    validationErrors.email ||
                    validationErrors.password
                ) {
                    goToStep(1);
                } else if (
                    validationErrors.shop_name ||
                    validationErrors.city ||
                    validationErrors.pin_code ||
                    validationErrors.address ||
                    validationErrors.shop_phone ||
                    validationErrors.gst_number ||
                    validationErrors.business_type
                ) {
                    goToStep(2);
                }
            },
        });
    };

    const strengthColors: Record<1 | 2 | 3 | 4, string> = {
        1: 'bg-rose-500',
        2: 'bg-amber-500',
        3: 'bg-indigo-500',
        4: 'bg-emerald-500',
    };

    const strengthTextColors: Record<1 | 2 | 3 | 4, string> = {
        1: 'text-rose-600',
        2: 'text-amber-600',
        3: 'text-indigo-600',
        4: 'text-emerald-600',
    };

    return (
        <>
            <Head title="Onboard Your Shop — Imeyra" />

            <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-950 antialiased selection:bg-indigo-100 selection:text-indigo-900">
                {/* Subtle top radial Indigo glow + faint dot-grid canvas */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/80 via-slate-50 to-slate-50"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] opacity-40"
                />

                {/* Sticky Glassmorphic Header */}
                <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                        <Link
                            href="/"
                            className="rounded-md focus-visible:ring-2 focus-visible:ring-indigo-600/30 focus-visible:outline-none"
                        >
                            <BrandLogo />
                        </Link>
                        <div className="flex items-center gap-3 text-sm">
                            <span className="hidden text-slate-500 sm:inline">
                                Already have a shop?
                            </span>
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="border-slate-200 bg-white text-slate-800 shadow-2xs hover:bg-slate-50"
                            >
                                <Link href={login()}>Shop Login</Link>
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="relative mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
                    {/* Hero Header */}
                    <div className="mb-8 text-center">
                        <Badge
                            variant="outline"
                            className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border-indigo-200/90 bg-indigo-50/90 px-3.5 py-1 text-xs font-medium text-indigo-700 shadow-2xs"
                        >
                            <Sparkles className="size-3.5 text-indigo-600" />
                            2-Minute Shop Onboarding
                        </Badge>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Configure your mobile store &amp; service bench
                        </h1>
                        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                            Start with a guided trial ({appName}-reviewed) or
                            activate a paid plan immediately with full GST &amp;
                            IMEI tracking.
                        </p>
                    </div>

                    {/* Sleek Connected 3-Step Horizontal Stepper */}
                    <nav
                        aria-label="Onboarding Progress"
                        className="mb-7 rounded-2xl border border-slate-200/80 bg-white/75 p-2 shadow-2xs backdrop-blur-sm"
                    >
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
                            {STEPS.map((item, idx) => {
                                const isActive = currentStep === item.step;
                                const isCompleted = currentStep > item.step;
                                const isUpcoming = currentStep < item.step;

                                return (
                                    <div
                                        key={item.step}
                                        className="relative flex items-center"
                                    >
                                        <button
                                            type="button"
                                            disabled={isUpcoming}
                                            onClick={() => {
                                                if (isCompleted) {
                                                    goToStep(item.step);
                                                }
                                            }}
                                            className={cn(
                                                'flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all',
                                                isActive &&
                                                    'border-indigo-600 bg-white shadow-sm ring-2 ring-indigo-600/20',
                                                isCompleted &&
                                                    'cursor-pointer border-emerald-200/80 bg-emerald-50/50 hover:bg-emerald-50',
                                                isUpcoming &&
                                                    'cursor-default border-slate-200 bg-white/60 text-slate-400',
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                                                    isCompleted &&
                                                        'bg-emerald-600 text-white shadow-2xs',
                                                    isActive &&
                                                        'bg-indigo-600 text-white shadow-2xs',
                                                    isUpcoming &&
                                                        'border border-slate-200 bg-slate-100 text-slate-400',
                                                )}
                                            >
                                                {isCompleted ? (
                                                    <Check className="size-3.5" />
                                                ) : (
                                                    item.step
                                                )}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className={cn(
                                                        'truncate text-xs font-semibold sm:text-sm',
                                                        isUpcoming
                                                            ? 'text-slate-400'
                                                            : 'text-slate-950',
                                                    )}
                                                >
                                                    {item.title}
                                                </p>
                                                <p
                                                    className={cn(
                                                        'hidden truncate text-[11px] sm:block',
                                                        isUpcoming
                                                            ? 'text-slate-400'
                                                            : 'text-slate-500',
                                                    )}
                                                >
                                                    {item.subtitle}
                                                </p>
                                            </div>
                                        </button>

                                        {idx < STEPS.length - 1 && (
                                            <div
                                                aria-hidden="true"
                                                className={cn(
                                                    'hidden h-0.5 w-3 shrink-0 sm:block',
                                                    isCompleted
                                                        ? 'bg-emerald-400'
                                                        : 'bg-slate-200',
                                                )}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </nav>

                    {/* Main Wizard Card */}
                    <Card className="border-slate-200 bg-white text-slate-950 shadow-[0_12px_40px_-15px_rgba(15,23,42,0.08)]">
                        <CardHeader className="border-b border-slate-100 pb-5">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex size-9 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                                        {currentStep === 1 ? (
                                            <User className="size-4.5" />
                                        ) : currentStep === 2 ? (
                                            <Building2 className="size-4.5" />
                                        ) : (
                                            <Sparkles className="size-4.5" />
                                        )}
                                    </span>
                                    <div>
                                        <CardTitle className="text-lg tracking-tight text-slate-950">
                                            {STEPS[currentStep - 1].title}
                                        </CardTitle>
                                        <CardDescription className="text-slate-500">
                                            {currentStep === 1 &&
                                                'Create your primary owner login (supports Email or +91 Mobile login).'}
                                            {currentStep === 2 &&
                                                'Set up your store identity printed on GST invoices & QR repair slips.'}
                                            {currentStep === 3 &&
                                                'Pick your billing cycle, plan tier, and activation mode.'}
                                        </CardDescription>
                                    </div>
                                </div>

                                <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 tabular-nums sm:inline-flex">
                                    Step {currentStep} of 3
                                </span>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-6">
                            {stepError && (
                                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                    <span>{stepError}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Animated step container */}
                                <div
                                    key={currentStep}
                                    className={cn(
                                        'animate-in duration-200 fade-in-0',
                                        stepDirection === 'forward'
                                            ? 'slide-in-from-right-3'
                                            : 'slide-in-from-left-3',
                                    )}
                                >
                                    {/* STEP 1: OWNER ACCOUNT */}
                                    {currentStep === 1 && (
                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                            <div className="space-y-2 sm:col-span-2">
                                                <Label htmlFor="name">
                                                    Owner Full Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                                    <Input
                                                        id="name"
                                                        type="text"
                                                        value={data.name}
                                                        onChange={(e) =>
                                                            setData(
                                                                'name',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Rajesh Sharma"
                                                        className={cn(
                                                            INPUT_CLASS,
                                                            'pl-9',
                                                        )}
                                                        autoFocus
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.name}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="phone">
                                                    Mobile Number (Login &amp;
                                                    Alerts)
                                                </Label>
                                                <div className="flex rounded-md shadow-xs">
                                                    <span className="inline-flex items-center gap-1 rounded-l-md border border-r-0 border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 select-none">
                                                        +91
                                                    </span>
                                                    <Input
                                                        id="phone"
                                                        type="tel"
                                                        inputMode="numeric"
                                                        maxLength={10}
                                                        value={data.phone}
                                                        onChange={(e) => {
                                                            const digitsOnly =
                                                                e.target.value
                                                                    .replace(
                                                                        /\D/g,
                                                                        '',
                                                                    )
                                                                    .slice(
                                                                        0,
                                                                        10,
                                                                    );
                                                            setData(
                                                                'phone',
                                                                digitsOnly,
                                                            );
                                                        }}
                                                        placeholder="9845012345"
                                                        className={cn(
                                                            INPUT_CLASS,
                                                            'rounded-l-none tabular-nums',
                                                        )}
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.phone}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="email">
                                                    Business Email
                                                </Label>
                                                <div className="relative">
                                                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={data.email}
                                                        onChange={(e) =>
                                                            setData(
                                                                'email',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="owner@balajimobiles.in"
                                                        className={cn(
                                                            INPUT_CLASS,
                                                            'pl-9',
                                                        )}
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="password">
                                                    Password
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="password"
                                                        type={
                                                            showPassword
                                                                ? 'text'
                                                                : 'password'
                                                        }
                                                        value={data.password}
                                                        onChange={(e) =>
                                                            setData(
                                                                'password',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Minimum 8 characters"
                                                        className={cn(
                                                            INPUT_CLASS,
                                                            'pr-10',
                                                        )}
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
                                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700"
                                                    >
                                                        {showPassword ? (
                                                            <EyeOff className="size-4" />
                                                        ) : (
                                                            <Eye className="size-4" />
                                                        )}
                                                    </button>
                                                </div>

                                                {/* Live 4-bar Password Strength Meter */}
                                                <div className="space-y-1.5 pt-1">
                                                    <div className="flex items-center gap-1.5">
                                                        {[1, 2, 3, 4].map(
                                                            (bar) => (
                                                                <span
                                                                    key={bar}
                                                                    className={cn(
                                                                        'h-1.5 flex-1 rounded-full transition-colors',
                                                                        passwordStrength.score >=
                                                                            bar
                                                                            ? strengthColors[
                                                                                  passwordStrength.score as
                                                                                      | 1
                                                                                      | 2
                                                                                      | 3
                                                                                      | 4
                                                                              ]
                                                                            : 'bg-slate-200',
                                                                    )}
                                                                />
                                                            ),
                                                        )}
                                                        {passwordStrength.score >
                                                            0 && (
                                                            <span
                                                                className={cn(
                                                                    'ml-1 text-[11px] font-semibold',
                                                                    strengthTextColors[
                                                                        passwordStrength.score as
                                                                            | 1
                                                                            | 2
                                                                            | 3
                                                                            | 4
                                                                    ],
                                                                )}
                                                            >
                                                                {
                                                                    passwordStrength.label
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1',
                                                                passwordStrength.hasMinLength
                                                                    ? 'font-medium text-emerald-600'
                                                                    : 'text-slate-400',
                                                            )}
                                                        >
                                                            <Check className="size-3" />
                                                            8+ chars
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1',
                                                                passwordStrength.hasNumber
                                                                    ? 'font-medium text-emerald-600'
                                                                    : 'text-slate-400',
                                                            )}
                                                        >
                                                            <Check className="size-3" />
                                                            Number
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1',
                                                                passwordStrength.hasSymbol
                                                                    ? 'font-medium text-emerald-600'
                                                                    : 'text-slate-400',
                                                            )}
                                                        >
                                                            <Check className="size-3" />
                                                            Symbol
                                                        </span>
                                                    </div>
                                                </div>
                                                <InputError
                                                    message={errors.password}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="password_confirmation">
                                                    Confirm Password
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="password_confirmation"
                                                        type={
                                                            showConfirmPassword
                                                                ? 'text'
                                                                : 'password'
                                                        }
                                                        value={
                                                            data.password_confirmation
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                'password_confirmation',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Re-enter password"
                                                        className={cn(
                                                            INPUT_CLASS,
                                                            'pr-16',
                                                        )}
                                                    />
                                                    <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
                                                        {passwordsMatch && (
                                                            <CheckCircle2
                                                                aria-label="Passwords match"
                                                                className="size-4 text-emerald-500"
                                                            />
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setShowConfirmPassword(
                                                                    (prev) =>
                                                                        !prev,
                                                                )
                                                            }
                                                            aria-label={
                                                                showConfirmPassword
                                                                    ? 'Hide confirmation password'
                                                                    : 'Show confirmation password'
                                                            }
                                                            className="flex items-center p-1 text-slate-400 hover:text-slate-700"
                                                        >
                                                            {showConfirmPassword ? (
                                                                <EyeOff className="size-4" />
                                                            ) : (
                                                                <Eye className="size-4" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                                {passwordsMatch && (
                                                    <p className="text-[11px] font-medium text-emerald-600">
                                                        Passwords match
                                                    </p>
                                                )}
                                                <InputError
                                                    message={
                                                        errors.password_confirmation
                                                    }
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 2: SHOP PROFILE */}
                                    {currentStep === 2 && (
                                        <div className="space-y-5">
                                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor="shop_name">
                                                        Shop / Showroom Name
                                                    </Label>
                                                    <div className="relative">
                                                        <Store className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                                        <Input
                                                            id="shop_name"
                                                            type="text"
                                                            value={
                                                                data.shop_name
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'shop_name',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Sri Balaji Mobiles & Care"
                                                            className={cn(
                                                                INPUT_CLASS,
                                                                'pl-9',
                                                            )}
                                                        />
                                                    </div>
                                                    <InputError
                                                        message={
                                                            errors.shop_name
                                                        }
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="shop_phone">
                                                        Counter / Store Phone
                                                    </Label>
                                                    <div className="relative">
                                                        <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                                        <Input
                                                            id="shop_phone"
                                                            type="tel"
                                                            value={
                                                                data.shop_phone
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'shop_phone',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="08045682910"
                                                            className={cn(
                                                                INPUT_CLASS,
                                                                'pl-9 tabular-nums',
                                                            )}
                                                        />
                                                    </div>
                                                    <InputError
                                                        message={
                                                            errors.shop_phone
                                                        }
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="city">
                                                        City
                                                    </Label>
                                                    <div className="relative">
                                                        <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                                        <Input
                                                            id="city"
                                                            type="text"
                                                            value={data.city}
                                                            onChange={(e) =>
                                                                setData(
                                                                    'city',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Bengaluru"
                                                            className={cn(
                                                                INPUT_CLASS,
                                                                'pl-9',
                                                            )}
                                                        />
                                                    </div>
                                                    <InputError
                                                        message={errors.city}
                                                    />
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="pin_code">
                                                        PIN Code
                                                    </Label>
                                                    <Input
                                                        id="pin_code"
                                                        type="text"
                                                        inputMode="numeric"
                                                        maxLength={6}
                                                        value={data.pin_code}
                                                        onChange={(e) =>
                                                            setData(
                                                                'pin_code',
                                                                e.target.value
                                                                    .replace(
                                                                        /\D/g,
                                                                        '',
                                                                    )
                                                                    .slice(
                                                                        0,
                                                                        6,
                                                                    ),
                                                            )
                                                        }
                                                        placeholder="560034"
                                                        className={cn(
                                                            INPUT_CLASS,
                                                            'tabular-nums',
                                                        )}
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.pin_code
                                                        }
                                                    />
                                                </div>

                                                <div className="space-y-2 sm:col-span-2">
                                                    <Label htmlFor="address">
                                                        Shop Street Address
                                                    </Label>
                                                    <Textarea
                                                        id="address"
                                                        rows={2}
                                                        value={data.address}
                                                        onChange={(e) =>
                                                            setData(
                                                                'address',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Shop No. 14, Ground Floor, 80 Feet Road, Koramangala 4th Block"
                                                        className="min-h-[72px] resize-none border-slate-200 bg-white text-slate-950 transition-all placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/20 focus-visible:outline-none"
                                                    />
                                                    <InputError
                                                        message={errors.address}
                                                    />
                                                </div>
                                            </div>

                                            {/* GST Switch & Validated GSTIN */}
                                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                                                <div className="flex items-center justify-between gap-4">
                                                    <div>
                                                        <Label
                                                            htmlFor="has_gst"
                                                            className="text-sm font-semibold text-slate-950"
                                                        >
                                                            GST Registered
                                                            Business?
                                                        </Label>
                                                        <p className="text-xs text-slate-500">
                                                            Enable to print your
                                                            15-digit GSTIN on
                                                            thermal &amp; A4
                                                            invoices.
                                                        </p>
                                                    </div>
                                                    <Switch
                                                        id="has_gst"
                                                        checked={data.has_gst}
                                                        onCheckedChange={(
                                                            enabled,
                                                        ) => {
                                                            setData(
                                                                'has_gst',
                                                                enabled,
                                                            );
                                                            if (!enabled) {
                                                                setData(
                                                                    'gst_number',
                                                                    '',
                                                                );
                                                            }
                                                        }}
                                                    />
                                                </div>

                                                {data.has_gst && (
                                                    <div className="mt-4 space-y-2 border-t border-slate-200/80 pt-4">
                                                        <div className="flex items-center justify-between">
                                                            <Label htmlFor="gst_number">
                                                                15-Digit GSTIN
                                                            </Label>
                                                            <span
                                                                className={cn(
                                                                    'font-mono text-[11px] font-medium tabular-nums',
                                                                    isGstValid
                                                                        ? 'text-emerald-600'
                                                                        : 'text-slate-500',
                                                                )}
                                                            >
                                                                {
                                                                    data
                                                                        .gst_number
                                                                        .length
                                                                }
                                                                /15
                                                            </span>
                                                        </div>
                                                        <Input
                                                            id="gst_number"
                                                            type="text"
                                                            maxLength={15}
                                                            value={
                                                                data.gst_number
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'gst_number',
                                                                    e.target.value
                                                                        .replace(
                                                                            /[^a-zA-Z0-9]/g,
                                                                            '',
                                                                        )
                                                                        .toUpperCase()
                                                                        .slice(
                                                                            0,
                                                                            15,
                                                                        ),
                                                                )
                                                            }
                                                            placeholder="21ABCDE1234F1Z5"
                                                            className={cn(
                                                                INPUT_CLASS,
                                                                'font-mono tracking-wider uppercase',
                                                            )}
                                                        />
                                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                            <span className="text-slate-500">
                                                                Format: e.g.,{' '}
                                                                <span className="font-mono text-slate-700">
                                                                    21ABCDE1234F1Z5
                                                                </span>
                                                            </span>
                                                            {gstTrimmed.length >
                                                                0 &&
                                                                (isGstValid ? (
                                                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                                                                        <CheckCircle2 className="size-3" />
                                                                        Valid
                                                                        GSTIN
                                                                        format
                                                                    </span>
                                                                ) : (
                                                                    <span className="font-medium text-amber-600">
                                                                        Enter 15
                                                                        valid
                                                                        alphanumeric
                                                                        GSTIN
                                                                        characters
                                                                    </span>
                                                                ))}
                                                        </div>
                                                        <InputError
                                                            message={
                                                                errors.gst_number
                                                            }
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Business Focus Radio Cards */}
                                            <div className="space-y-2.5">
                                                <Label className="text-sm font-semibold text-slate-950">
                                                    Business Focus
                                                </Label>
                                                <RadioGroup
                                                    value={data.business_type}
                                                    onValueChange={(value) =>
                                                        setData(
                                                            'business_type',
                                                            value,
                                                        )
                                                    }
                                                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                                                >
                                                    {BUSINESS_TYPES.map(
                                                        (type) => {
                                                            const Icon =
                                                                type.icon;
                                                            const selected =
                                                                data.business_type ===
                                                                type.value;
                                                            return (
                                                                <button
                                                                    key={
                                                                        type.value
                                                                    }
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setData(
                                                                            'business_type',
                                                                            type.value,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'relative flex cursor-pointer flex-col gap-3 rounded-xl border p-4 text-left transition-all',
                                                                        selected
                                                                            ? 'border-indigo-600 bg-indigo-50/25 shadow-sm ring-2 ring-indigo-600/20'
                                                                            : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-2xs',
                                                                    )}
                                                                >
                                                                    <div className="flex items-start justify-between">
                                                                        <span
                                                                            className={cn(
                                                                                'flex size-10 items-center justify-center rounded-xl transition-colors',
                                                                                selected
                                                                                    ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70'
                                                                                    : 'bg-slate-100 text-slate-500',
                                                                            )}
                                                                        >
                                                                            <Icon className="size-5" />
                                                                        </span>
                                                                        {selected ? (
                                                                            <span className="flex size-5 items-center justify-center rounded-full bg-indigo-600 text-white shadow-2xs">
                                                                                <Check className="size-3" />
                                                                            </span>
                                                                        ) : (
                                                                            <span className="size-5 rounded-full border border-slate-300 bg-white" />
                                                                        )}
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-sm font-semibold text-slate-950">
                                                                            {
                                                                                type.label
                                                                            }
                                                                        </p>
                                                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                                                            {
                                                                                type.description
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                </button>
                                                            );
                                                        },
                                                    )}
                                                </RadioGroup>
                                                <InputError
                                                    message={
                                                        errors.business_type
                                                    }
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 3: CHOOSE PLAN & ACTIVATION */}
                                    {currentStep === 3 && (
                                        <div className="space-y-6">
                                            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                                                <div>
                                                    <Label className="text-sm font-semibold text-slate-950">
                                                        Select SaaS Plan
                                                    </Label>
                                                    <p className="text-xs text-slate-500">
                                                        Paid plans activate
                                                        immediately; trial plans
                                                        enter quick {appName}{' '}
                                                        verification.
                                                    </p>
                                                </div>

                                                {/* Monthly / Yearly Segmented Pill Toggle */}
                                                <div
                                                    role="group"
                                                    aria-label="Billing Cycle"
                                                    className="inline-flex items-center rounded-full border border-slate-200/80 bg-slate-100 p-1"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setData(
                                                                'billing_cycle',
                                                                'monthly',
                                                            )
                                                        }
                                                        className={cn(
                                                            'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                                                            data.billing_cycle ===
                                                                'monthly'
                                                                ? 'bg-white text-slate-950 shadow-xs'
                                                                : 'text-slate-600 hover:text-slate-950',
                                                        )}
                                                    >
                                                        Monthly
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setData(
                                                                'billing_cycle',
                                                                'yearly',
                                                            )
                                                        }
                                                        className={cn(
                                                            'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                                                            data.billing_cycle ===
                                                                'yearly'
                                                                ? 'bg-white text-slate-950 shadow-xs'
                                                                : 'text-slate-600 hover:text-slate-950',
                                                        )}
                                                    >
                                                        <span>Yearly</span>
                                                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                            Save 20%
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3">
                                                {plans.map((plan) => {
                                                    const isSelected =
                                                        String(plan.id) ===
                                                        data.plan_id;
                                                    const isPopular =
                                                        plan.slug ===
                                                        'pro-shop';
                                                    const price =
                                                        data.billing_cycle ===
                                                        'yearly'
                                                            ? plan.price_yearly
                                                            : plan.price_monthly;

                                                    return (
                                                        <button
                                                            key={plan.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setData(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        plan_id:
                                                                            String(
                                                                                plan.id,
                                                                            ),
                                                                        payment_confirmed:
                                                                            plan.requires_admin_approval
                                                                                ? false
                                                                                : prev.payment_confirmed,
                                                                    }),
                                                                );
                                                            }}
                                                            className={cn(
                                                                'relative flex flex-col justify-between rounded-xl border p-4 pt-5 text-left transition-all',
                                                                isSelected
                                                                    ? 'border-indigo-600 bg-indigo-50/20 shadow-md ring-2 ring-indigo-600'
                                                                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs',
                                                            )}
                                                        >
                                                            {isPopular && (
                                                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase shadow-xs">
                                                                    Most Popular
                                                                </span>
                                                            )}

                                                            <div>
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <span className="text-sm font-semibold text-slate-950">
                                                                        {
                                                                            plan.name
                                                                        }
                                                                    </span>
                                                                    <span
                                                                        className={cn(
                                                                            'flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors',
                                                                            isSelected
                                                                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                                                                : 'border-slate-300 bg-white',
                                                                        )}
                                                                    >
                                                                        {isSelected && (
                                                                            <Check className="size-3" />
                                                                        )}
                                                                    </span>
                                                                </div>

                                                                <div className="mt-2">
                                                                    {plan.requires_admin_approval ? (
                                                                        <Badge className="border-amber-200 bg-amber-50 text-[10px] font-semibold text-amber-800 hover:bg-amber-50">
                                                                            Requires{' '}
                                                                            {
                                                                                appName
                                                                            }{' '}
                                                                            Approval
                                                                        </Badge>
                                                                    ) : (
                                                                        <Badge className="border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50">
                                                                            Instant
                                                                            Shop
                                                                            Activation
                                                                        </Badge>
                                                                    )}
                                                                </div>

                                                                <div className="mt-3 flex items-baseline gap-1">
                                                                    <span className="text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                                                                        {price ===
                                                                        0
                                                                            ? 'Free'
                                                                            : `₹${formatInr(price)}`}
                                                                    </span>
                                                                    {price >
                                                                        0 && (
                                                                        <span className="text-xs text-slate-500">
                                                                            /mo
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="mt-0.5 text-[11px] text-slate-500">
                                                                    Up to{' '}
                                                                    {
                                                                        plan.max_shops
                                                                    }{' '}
                                                                    {plan.max_shops ===
                                                                    1
                                                                        ? 'shop branch'
                                                                        : 'shop branches'}
                                                                </p>

                                                                <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                                                                    {plan.features
                                                                        .slice(
                                                                            0,
                                                                            4,
                                                                        )
                                                                        .map(
                                                                            (
                                                                                feat,
                                                                            ) => (
                                                                                <li
                                                                                    key={
                                                                                        feat
                                                                                    }
                                                                                    className="flex items-start gap-1.5 text-[11px] text-slate-600"
                                                                                >
                                                                                    <Check className="mt-0.5 size-3 shrink-0 text-emerald-600" />
                                                                                    <span>
                                                                                        {
                                                                                            feat
                                                                                        }
                                                                                    </span>
                                                                                </li>
                                                                            ),
                                                                        )}
                                                                </ul>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <InputError
                                                message={errors.plan_id}
                                            />

                                            {/* Dynamic Activation Summary Banner */}
                                            {selectedPlan &&
                                            selectedPlan.requires_admin_approval ? (
                                                <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4">
                                                    <div className="flex items-start gap-3">
                                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                                                            <Clock className="size-4.5" />
                                                        </span>
                                                        <div>
                                                            <p className="text-sm font-semibold text-amber-950">
                                                                14-Day Trial •
                                                                Quick {appName}{' '}
                                                                Verification
                                                            </p>
                                                            <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                                                                Your shop will
                                                                enter quick{' '}
                                                                {appName}{' '}
                                                                verification
                                                                (usually
                                                                approved within
                                                                2 hours). Need
                                                                immediate
                                                                counter billing?
                                                                Select{' '}
                                                                <strong>
                                                                    Pro Shop
                                                                </strong>{' '}
                                                                above.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                selectedPlan && (
                                                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            <div className="flex items-start gap-3">
                                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                                                                    <Zap className="size-4.5" />
                                                                </span>
                                                                <div>
                                                                    <p className="text-sm font-semibold text-emerald-950">
                                                                        Instant
                                                                        Activation
                                                                        • Total:
                                                                        ₹
                                                                        {formatInr(
                                                                            totalPayableToday,
                                                                        )}{' '}
                                                                        (
                                                                        {data.billing_cycle ===
                                                                        'yearly'
                                                                            ? 'Annual'
                                                                            : 'Monthly'}
                                                                        )
                                                                    </p>
                                                                    <p className="mt-0.5 text-xs text-emerald-900/85">
                                                                        Start
                                                                        billing
                                                                        GST
                                                                        invoices
                                                                        &amp;
                                                                        creating
                                                                        repair
                                                                        job
                                                                        cards
                                                                        immediately.
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                                                                <CreditCard className="size-3.5" />
                                                                Razorpay /
                                                                Airpay Ready
                                                            </span>
                                                        </div>

                                                        <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 rounded-lg border border-emerald-200/90 bg-white p-3 transition-colors hover:border-emerald-300">
                                                            <Checkbox
                                                                id="payment_confirmed"
                                                                checked={
                                                                    data.payment_confirmed
                                                                }
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    setData(
                                                                        'payment_confirmed',
                                                                        checked ===
                                                                            true,
                                                                    )
                                                                }
                                                            />
                                                            <span className="text-xs leading-relaxed text-slate-700">
                                                                Confirm
                                                                simulated
                                                                payment
                                                                authorization of{' '}
                                                                <strong className="text-slate-950 tabular-nums">
                                                                    ₹
                                                                    {formatInr(
                                                                        totalPayableToday,
                                                                    )}
                                                                </strong>{' '}
                                                                to activate{' '}
                                                                <strong className="text-slate-950">
                                                                    {data.shop_name ||
                                                                        'your shop'}
                                                                </strong>{' '}
                                                                immediately on{' '}
                                                                <strong className="text-slate-950">
                                                                    {
                                                                        selectedPlan.name
                                                                    }
                                                                </strong>
                                                                .
                                                            </span>
                                                        </label>
                                                        <InputError
                                                            message={
                                                                errors.payment_confirmed
                                                            }
                                                        />
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Footer Step Controls */}
                                <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                                    {currentStep > 1 ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                goToStep(
                                                    (currentStep -
                                                        1) as StepNumber,
                                                )
                                            }
                                            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                        >
                                            <ArrowLeft className="size-4" />
                                            Back
                                        </Button>
                                    ) : (
                                        <span className="text-xs text-slate-500">
                                            Already verified?{' '}
                                            <Link
                                                href={login()}
                                                className="font-medium text-indigo-600 hover:text-indigo-700"
                                            >
                                                Sign in
                                            </Link>
                                        </span>
                                    )}

                                    {currentStep < 3 ? (
                                        <Button
                                            type="button"
                                            onClick={handleNextStep}
                                            className="h-10 bg-indigo-600 px-5 font-semibold text-white shadow-xs hover:bg-indigo-700"
                                        >
                                            Continue
                                            <ArrowRight className="size-4" />
                                        </Button>
                                    ) : (
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="h-10 bg-indigo-600 px-6 font-semibold text-white shadow-sm hover:bg-indigo-700"
                                        >
                                            {processing && <Spinner />}
                                            {selectedPlan?.requires_admin_approval
                                                ? 'Submit for Trial Approval'
                                                : 'Activate Shop Instantly'}
                                            <ArrowRight className="size-4" />
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Minimal Trust Strip */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                            <Lock className="size-3.5 text-slate-400" />
                            256-bit SSL Encrypted
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                            •
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="size-3.5 text-emerald-600" />
                            GST &amp; HSN Compliant
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                            •
                        </span>
                        <span>Cancel Anytime</span>
                    </div>
                </main>
            </div>
        </>
    );
}
