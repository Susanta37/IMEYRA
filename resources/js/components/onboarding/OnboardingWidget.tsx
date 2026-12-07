import { Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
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
import { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import { BrandLogo } from '@/components/landing/BrandLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

export interface OnboardingWidgetProps {
    plans: PlanOption[];
    mode?: 'modal' | 'page';
    initialPlanSlug?: string;
    initialBillingCycle?: 'monthly' | 'yearly';
    onClose?: () => void;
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
    'h-10 border-slate-200 bg-white text-slate-950 placeholder:text-slate-400 transition-all focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/20 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus-visible:border-indigo-500 dark:focus-visible:ring-indigo-500/25';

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
 * Reusable 3-step Enterprise Shop Onboarding Widget used inside both the
 * global Onboarding Modal Widget and the dedicated /onboarding page.
 */
export function OnboardingWidget({
    plans,
    mode = 'modal',
    initialPlanSlug,
    initialBillingCycle = 'yearly',
    onClose,
}: OnboardingWidgetProps) {
    const { name } = usePage().props;
    const appName = name || 'Imeyra';

    const [currentStep, setCurrentStep] = useState<StepNumber>(1);
    const [stepDirection, setStepDirection] = useState<'forward' | 'backward'>(
        'forward',
    );
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [stepError, setStepError] = useState<string | null>(null);

    const resolveDefaultPlan = (slug?: string): PlanOption | undefined => {
        if (slug) {
            const matched = plans.find((plan) => plan.slug === slug);
            if (matched) {
                return matched;
            }
        }
        return (
            plans.find((plan) => plan.slug === 'pro-shop') ??
            plans.find((plan) => !plan.requires_admin_approval) ??
            plans[0]
        );
    };

    const defaultPlan = resolveDefaultPlan(initialPlanSlug);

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
        billing_cycle: initialBillingCycle as 'monthly' | 'yearly',
        payment_confirmed: false,
    });

    useEffect(() => {
        if (initialPlanSlug) {
            const matched = plans.find((plan) => plan.slug === initialPlanSlug);
            if (matched) {
                setData((prev) => ({
                    ...prev,
                    plan_id: String(matched.id),
                    billing_cycle: initialBillingCycle,
                    payment_confirmed: matched.requires_admin_approval
                        ? false
                        : prev.payment_confirmed,
                }));
            }
        }
    }, [initialPlanSlug, initialBillingCycle, plans, setData]);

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
            onSuccess: () => {
                onClose?.();
            },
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
        1: 'text-rose-600 dark:text-rose-400',
        2: 'text-amber-600 dark:text-amber-400',
        3: 'text-indigo-600 dark:text-indigo-400',
        4: 'text-emerald-600 dark:text-emerald-400',
    };

    const progressWidth =
        currentStep === 1 ? 'w-1/3' : currentStep === 2 ? 'w-2/3' : 'w-full';

    return (
        <form onSubmit={handleSubmit} className="flex flex-col">
            {/* Widget Top Header */}
            <div
                className={cn(
                    'border-b border-slate-200/80 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 px-6 py-4 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30',
                    mode === 'modal' && 'pr-12',
                )}
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <BrandLogo adaptive />
                        <Badge
                            variant="outline"
                            className="hidden items-center gap-1 rounded-full border-indigo-200/90 bg-indigo-50/90 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 sm:inline-flex dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                        >
                            <Sparkles className="size-3 text-indigo-600 dark:text-indigo-400" />
                            2-Minute Shop Onboarding
                        </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                        {selectedPlan && (
                            <span className="hidden rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                                {selectedPlan.name}
                            </span>
                        )}
                        <span className="rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 tabular-nums dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                            Step {currentStep} of 3
                        </span>
                    </div>
                </div>

                {/* Compact Interactive 3-Step Strip */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                    {STEPS.map((item) => {
                        const isActive = currentStep === item.step;
                        const isCompleted = currentStep > item.step;
                        const isUpcoming = currentStep < item.step;

                        return (
                            <button
                                key={item.step}
                                type="button"
                                disabled={isUpcoming}
                                onClick={() => {
                                    if (isCompleted) {
                                        goToStep(item.step);
                                    }
                                }}
                                className={cn(
                                    'flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all',
                                    isActive &&
                                        'border-indigo-600 bg-white shadow-xs ring-2 ring-indigo-600/20 dark:border-indigo-500 dark:bg-slate-950 dark:ring-indigo-500/25',
                                    isCompleted &&
                                        'cursor-pointer border-emerald-200/80 bg-emerald-50/70 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/15',
                                    isUpcoming &&
                                        'cursor-default border-slate-200/80 bg-white/60 text-slate-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-500',
                                )}
                            >
                                <span
                                    className={cn(
                                        'flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-colors',
                                        isCompleted &&
                                            'bg-emerald-600 text-white',
                                        isActive && 'bg-indigo-600 text-white',
                                        isUpcoming &&
                                            'border border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500',
                                    )}
                                >
                                    {isCompleted ? (
                                        <Check className="size-3" />
                                    ) : (
                                        item.step
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p
                                        className={cn(
                                            'truncate text-xs font-semibold',
                                            isUpcoming
                                                ? 'text-slate-400 dark:text-slate-500'
                                                : 'text-slate-950 dark:text-white',
                                        )}
                                    >
                                        {item.title}
                                    </p>
                                    <p
                                        className={cn(
                                            'hidden truncate text-[10px] sm:block',
                                            isUpcoming
                                                ? 'text-slate-400 dark:text-slate-500'
                                                : 'text-slate-500 dark:text-slate-400',
                                        )}
                                    >
                                        {item.subtitle}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Animated Progress Bar */}
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    <div
                        className={cn(
                            'h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500',
                            progressWidth,
                        )}
                    />
                </div>
            </div>

            {/* Widget Scrollable Form Body */}
            <div
                className={cn(
                    'px-6 py-5',
                    mode === 'modal' && 'max-h-[64vh] overflow-y-auto',
                )}
            >
                {stepError && (
                    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <span>{stepError}</span>
                    </div>
                )}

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
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="widget-name">
                                    Owner Full Name
                                </Label>
                                <div className="relative">
                                    <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                    <Input
                                        id="widget-name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        placeholder="Rajesh Sharma"
                                        className={cn(INPUT_CLASS, 'pl-9')}
                                        autoFocus
                                    />
                                </div>
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="widget-phone">
                                    Mobile Number (Login &amp; Alerts)
                                </Label>
                                <div className="flex rounded-md shadow-xs">
                                    <span className="inline-flex items-center gap-1 rounded-l-md border border-r-0 border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 select-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                                        +91
                                    </span>
                                    <Input
                                        id="widget-phone"
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={10}
                                        value={data.phone}
                                        onChange={(e) => {
                                            const digitsOnly = e.target.value
                                                .replace(/\D/g, '')
                                                .slice(0, 10);
                                            setData('phone', digitsOnly);
                                        }}
                                        placeholder="9845012345"
                                        className={cn(
                                            INPUT_CLASS,
                                            'rounded-l-none tabular-nums',
                                        )}
                                    />
                                </div>
                                <InputError message={errors.phone} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="widget-email">
                                    Business Email
                                </Label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                    <Input
                                        id="widget-email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        placeholder="owner@balajimobiles.in"
                                        className={cn(INPUT_CLASS, 'pl-9')}
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="widget-password">
                                    Password
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="widget-password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        value={data.password}
                                        onChange={(e) =>
                                            setData('password', e.target.value)
                                        }
                                        placeholder="Minimum 8 characters"
                                        className={cn(INPUT_CLASS, 'pr-10')}
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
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

                                <div className="space-y-1.5 pt-1">
                                    <div className="flex items-center gap-1.5">
                                        {[1, 2, 3, 4].map((bar) => (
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
                                                        : 'bg-slate-200 dark:bg-slate-800',
                                                )}
                                            />
                                        ))}
                                        {passwordStrength.score > 0 && (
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
                                                {passwordStrength.label}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1',
                                                passwordStrength.hasMinLength
                                                    ? 'font-medium text-emerald-600 dark:text-emerald-400'
                                                    : 'text-slate-400 dark:text-slate-500',
                                            )}
                                        >
                                            <Check className="size-3" />
                                            8+ chars
                                        </span>
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1',
                                                passwordStrength.hasNumber
                                                    ? 'font-medium text-emerald-600 dark:text-emerald-400'
                                                    : 'text-slate-400 dark:text-slate-500',
                                            )}
                                        >
                                            <Check className="size-3" />
                                            Number
                                        </span>
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1',
                                                passwordStrength.hasSymbol
                                                    ? 'font-medium text-emerald-600 dark:text-emerald-400'
                                                    : 'text-slate-400 dark:text-slate-500',
                                            )}
                                        >
                                            <Check className="size-3" />
                                            Symbol
                                        </span>
                                    </div>
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="widget-password-confirmation">
                                    Confirm Password
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="widget-password-confirmation"
                                        type={
                                            showConfirmPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        value={data.password_confirmation}
                                        onChange={(e) =>
                                            setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Re-enter password"
                                        className={cn(INPUT_CLASS, 'pr-16')}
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
                                                    (prev) => !prev,
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Hide confirmation password'
                                                    : 'Show confirmation password'
                                            }
                                            className="flex items-center p-1 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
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
                                    <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                                        Passwords match
                                    </p>
                                )}
                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>
                        </div>
                    )}

                    {/* STEP 2: SHOP PROFILE */}
                    {currentStep === 2 && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="widget-shop-name">
                                        Shop / Showroom Name
                                    </Label>
                                    <div className="relative">
                                        <Store className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                        <Input
                                            id="widget-shop-name"
                                            type="text"
                                            value={data.shop_name}
                                            onChange={(e) =>
                                                setData(
                                                    'shop_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Sri Balaji Mobiles & Care"
                                            className={cn(INPUT_CLASS, 'pl-9')}
                                            autoFocus
                                        />
                                    </div>
                                    <InputError message={errors.shop_name} />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="widget-shop-phone">
                                        Counter / Store Phone
                                    </Label>
                                    <div className="relative">
                                        <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                        <Input
                                            id="widget-shop-phone"
                                            type="tel"
                                            value={data.shop_phone}
                                            onChange={(e) =>
                                                setData(
                                                    'shop_phone',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="08045682910"
                                            className={cn(
                                                INPUT_CLASS,
                                                'pl-9 tabular-nums',
                                            )}
                                        />
                                    </div>
                                    <InputError message={errors.shop_phone} />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="widget-city">City</Label>
                                    <div className="relative">
                                        <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                        <Input
                                            id="widget-city"
                                            type="text"
                                            value={data.city}
                                            onChange={(e) =>
                                                setData('city', e.target.value)
                                            }
                                            placeholder="Bengaluru"
                                            className={cn(INPUT_CLASS, 'pl-9')}
                                        />
                                    </div>
                                    <InputError message={errors.city} />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="widget-pin-code">
                                        PIN Code
                                    </Label>
                                    <Input
                                        id="widget-pin-code"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={data.pin_code}
                                        onChange={(e) =>
                                            setData(
                                                'pin_code',
                                                e.target.value
                                                    .replace(/\D/g, '')
                                                    .slice(0, 6),
                                            )
                                        }
                                        placeholder="560034"
                                        className={cn(
                                            INPUT_CLASS,
                                            'tabular-nums',
                                        )}
                                    />
                                    <InputError message={errors.pin_code} />
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="widget-address">
                                        Shop Street Address
                                    </Label>
                                    <Textarea
                                        id="widget-address"
                                        rows={2}
                                        value={data.address}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                        placeholder="Shop No. 14, Ground Floor, 80 Feet Road, Koramangala 4th Block"
                                        className="min-h-[68px] resize-none border-slate-200 bg-white text-slate-950 transition-all placeholder:text-slate-400 focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/20 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus-visible:border-indigo-500 dark:focus-visible:ring-indigo-500/25"
                                    />
                                    <InputError message={errors.address} />
                                </div>
                            </div>

                            {/* GST Switch */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <Label
                                            htmlFor="widget-has-gst"
                                            className="text-sm font-semibold text-slate-950 dark:text-white"
                                        >
                                            GST Registered Business?
                                        </Label>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Enable to print your 15-digit GSTIN
                                            on invoices.
                                        </p>
                                    </div>
                                    <Switch
                                        id="widget-has-gst"
                                        checked={data.has_gst}
                                        onCheckedChange={(enabled) => {
                                            setData('has_gst', enabled);
                                            if (!enabled) {
                                                setData('gst_number', '');
                                            }
                                        }}
                                    />
                                </div>

                                {data.has_gst && (
                                    <div className="mt-3.5 space-y-1.5 border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="widget-gst-number">
                                                15-Digit GSTIN
                                            </Label>
                                            <span
                                                className={cn(
                                                    'font-mono text-[11px] font-medium tabular-nums',
                                                    isGstValid
                                                        ? 'text-emerald-600 dark:text-emerald-400'
                                                        : 'text-slate-500 dark:text-slate-400',
                                                )}
                                            >
                                                {data.gst_number.length}/15
                                            </span>
                                        </div>
                                        <Input
                                            id="widget-gst-number"
                                            type="text"
                                            maxLength={15}
                                            value={data.gst_number}
                                            onChange={(e) =>
                                                setData(
                                                    'gst_number',
                                                    e.target.value
                                                        .replace(
                                                            /[^a-zA-Z0-9]/g,
                                                            '',
                                                        )
                                                        .toUpperCase()
                                                        .slice(0, 15),
                                                )
                                            }
                                            placeholder="21ABCDE1234F1Z5"
                                            className={cn(
                                                INPUT_CLASS,
                                                'font-mono tracking-wider uppercase',
                                            )}
                                        />
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Format: e.g.,{' '}
                                                <span className="font-mono text-slate-700 dark:text-slate-200">
                                                    21ABCDE1234F1Z5
                                                </span>
                                            </span>
                                            {gstTrimmed.length > 0 &&
                                                (isGstValid ? (
                                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                                        <CheckCircle2 className="size-3" />
                                                        Valid GSTIN format
                                                    </span>
                                                ) : (
                                                    <span className="font-medium text-amber-600 dark:text-amber-400">
                                                        Enter 15 valid
                                                        alphanumeric GSTIN
                                                        characters
                                                    </span>
                                                ))}
                                        </div>
                                        <InputError
                                            message={errors.gst_number}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Business Focus */}
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-950 dark:text-white">
                                    Business Focus
                                </Label>
                                <RadioGroup
                                    value={data.business_type}
                                    onValueChange={(value) =>
                                        setData('business_type', value)
                                    }
                                    className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                                >
                                    {BUSINESS_TYPES.map((type) => {
                                        const Icon = type.icon;
                                        const selected =
                                            data.business_type === type.value;
                                        return (
                                            <button
                                                key={type.value}
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'business_type',
                                                        type.value,
                                                    )
                                                }
                                                className={cn(
                                                    'relative flex cursor-pointer flex-col gap-2.5 rounded-xl border p-3.5 text-left transition-all',
                                                    selected
                                                        ? 'border-indigo-600 bg-indigo-50/25 shadow-sm ring-2 ring-indigo-600/20 dark:border-indigo-500 dark:bg-indigo-500/10 dark:ring-indigo-500/25'
                                                        : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-2xs dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700',
                                                )}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <span
                                                        className={cn(
                                                            'flex size-9 items-center justify-center rounded-lg transition-colors',
                                                            selected
                                                                ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70 dark:bg-indigo-500/20 dark:text-indigo-400 dark:ring-indigo-500/30'
                                                                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                                                        )}
                                                    >
                                                        <Icon className="size-4.5" />
                                                    </span>
                                                    {selected ? (
                                                        <span className="flex size-5 items-center justify-center rounded-full bg-indigo-600 text-white shadow-2xs">
                                                            <Check className="size-3" />
                                                        </span>
                                                    ) : (
                                                        <span className="size-5 rounded-full border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                                        {type.label}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                                        {type.description}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </RadioGroup>
                                <InputError message={errors.business_type} />
                            </div>
                        </div>
                    )}

                    {/* STEP 3: PLAN & ACTIVATION */}
                    {currentStep === 3 && (
                        <div className="space-y-5">
                            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                                <div>
                                    <Label className="text-sm font-semibold text-slate-950 dark:text-white">
                                        Select SaaS Plan
                                    </Label>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Paid plans activate immediately; trial
                                        plans enter quick {appName}{' '}
                                        verification.
                                    </p>
                                </div>

                                <div
                                    role="group"
                                    aria-label="Billing Cycle"
                                    className="inline-flex items-center rounded-full border border-slate-200/80 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('billing_cycle', 'monthly')
                                        }
                                        className={cn(
                                            'rounded-full px-3 py-1 text-xs font-semibold transition-all',
                                            data.billing_cycle === 'monthly'
                                                ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                                                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                                        )}
                                    >
                                        Monthly
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('billing_cycle', 'yearly')
                                        }
                                        className={cn(
                                            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all',
                                            data.billing_cycle === 'yearly'
                                                ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                                                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white',
                                        )}
                                    >
                                        <span>Yearly</span>
                                        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                                            Save 20%
                                        </span>
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3.5 pt-2 md:grid-cols-3">
                                {plans.map((plan) => {
                                    const isSelected =
                                        String(plan.id) === data.plan_id;
                                    const isPopular = plan.slug === 'pro-shop';
                                    const price =
                                        data.billing_cycle === 'yearly'
                                            ? plan.price_yearly
                                            : plan.price_monthly;

                                    return (
                                        <button
                                            key={plan.id}
                                            type="button"
                                            onClick={() => {
                                                setData((prev) => ({
                                                    ...prev,
                                                    plan_id: String(plan.id),
                                                    payment_confirmed:
                                                        plan.requires_admin_approval
                                                            ? false
                                                            : prev.payment_confirmed,
                                                }));
                                            }}
                                            className={cn(
                                                'relative flex flex-col justify-between rounded-xl border p-4 pt-5 text-left transition-all',
                                                isSelected
                                                    ? 'border-indigo-600 bg-indigo-50/20 shadow-md ring-2 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-500/10 dark:shadow-[0_14px_40px_-15px_rgba(99,102,241,0.35)] dark:ring-indigo-500'
                                                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700',
                                            )}
                                        >
                                            {isPopular && (
                                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase shadow-xs">
                                                    Most Popular
                                                </span>
                                            )}

                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <span className="text-sm font-semibold text-slate-950 dark:text-white">
                                                        {plan.name}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors',
                                                            isSelected
                                                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                                                : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900',
                                                        )}
                                                    >
                                                        {isSelected && (
                                                            <Check className="size-3" />
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="mt-2">
                                                    {plan.requires_admin_approval ? (
                                                        <Badge className="border-amber-200 bg-amber-50 text-[10px] font-semibold text-amber-800 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                                                            Requires {appName}{' '}
                                                            Approval
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                            Instant Shop
                                                            Activation
                                                        </Badge>
                                                    )}
                                                </div>

                                                <div className="mt-3 flex items-baseline gap-1">
                                                    <span className="text-2xl font-semibold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                                        {price === 0
                                                            ? 'Free'
                                                            : `₹${formatInr(price)}`}
                                                    </span>
                                                    {price > 0 && (
                                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                                            /mo
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                    Up to {plan.max_shops}{' '}
                                                    {plan.max_shops === 1
                                                        ? 'shop branch'
                                                        : 'shop branches'}
                                                </p>

                                                <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                                                    {plan.features
                                                        .slice(0, 3)
                                                        .map((feat) => (
                                                            <li
                                                                key={feat}
                                                                className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300"
                                                            >
                                                                <Check className="mt-0.5 size-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                                <span>
                                                                    {feat}
                                                                </span>
                                                            </li>
                                                        ))}
                                                </ul>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            <InputError message={errors.plan_id} />

                            {/* Dynamic Activation Summary Banner */}
                            {selectedPlan &&
                            selectedPlan.requires_admin_approval ? (
                                <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                                            <Clock className="size-4" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                                                14-Day Trial • Quick {appName}{' '}
                                                Verification
                                            </p>
                                            <p className="mt-0.5 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/80">
                                                Your shop will enter quick{' '}
                                                {appName} verification (usually
                                                approved within 2 hours). Need
                                                immediate billing? Select{' '}
                                                <strong>Pro Shop</strong> above.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                selectedPlan && (
                                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                                                    <Zap className="size-4" />
                                                </span>
                                                <div>
                                                    <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                                                        Instant Activation •
                                                        Total: ₹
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
                                                    <p className="mt-0.5 text-xs text-emerald-900/85 dark:text-emerald-200/80">
                                                        Start billing GST
                                                        invoices &amp; creating
                                                        repair job cards
                                                        immediately.
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-slate-900 dark:text-emerald-300">
                                                <CreditCard className="size-3.5" />
                                                Razorpay / Airpay Ready
                                            </span>
                                        </div>

                                        <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-emerald-200/90 bg-white p-3 transition-colors hover:border-emerald-300 dark:border-emerald-500/25 dark:bg-slate-950/75 dark:hover:border-emerald-500/40">
                                            <Checkbox
                                                id="widget-payment-confirmed"
                                                checked={data.payment_confirmed}
                                                onCheckedChange={(checked) =>
                                                    setData(
                                                        'payment_confirmed',
                                                        checked === true,
                                                    )
                                                }
                                            />
                                            <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                                                Confirm simulated payment
                                                authorization of{' '}
                                                <strong className="text-slate-950 tabular-nums dark:text-white">
                                                    ₹
                                                    {formatInr(
                                                        totalPayableToday,
                                                    )}
                                                </strong>{' '}
                                                to activate{' '}
                                                <strong className="text-slate-950 dark:text-white">
                                                    {data.shop_name ||
                                                        'your shop'}
                                                </strong>{' '}
                                                immediately on{' '}
                                                <strong className="text-slate-950 dark:text-white">
                                                    {selectedPlan.name}
                                                </strong>
                                                .
                                            </span>
                                        </label>
                                        <InputError
                                            message={errors.payment_confirmed}
                                        />
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Pinned Widget Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/85 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex items-center gap-3">
                    {currentStep > 1 ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                goToStep((currentStep - 1) as StepNumber)
                            }
                            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <ArrowLeft className="size-4" />
                            Back
                        </Button>
                    ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Already verified?{' '}
                            <Link
                                href={login()}
                                className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Sign in
                            </Link>
                        </span>
                    )}

                    <span className="hidden items-center gap-1 text-[11px] text-slate-400 sm:inline-flex dark:text-slate-500">
                        <Lock className="size-3" />
                        256-bit SSL
                        <ShieldCheck className="ml-1 size-3 text-emerald-600 dark:text-emerald-400" />
                    </span>
                </div>

                {currentStep < 3 ? (
                    <Button
                        type="button"
                        onClick={handleNextStep}
                        className="h-10 bg-indigo-600 px-5 font-semibold text-white shadow-xs hover:bg-indigo-700 dark:hover:bg-indigo-500"
                    >
                        Continue
                        <ArrowRight className="size-4" />
                    </Button>
                ) : (
                    <Button
                        type="submit"
                        disabled={processing}
                        className="h-10 bg-indigo-600 px-6 font-semibold text-white shadow-sm hover:bg-indigo-700 dark:hover:bg-indigo-500"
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
    );
}
