import { createContext, useCallback, useContext, useState } from 'react';
import {
    OnboardingWidget,
    type PlanOption,
} from '@/components/onboarding/OnboardingWidget';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

interface OpenOnboardingOptions {
    planSlug?: string;
    billingCycle?: 'monthly' | 'yearly';
}

interface OnboardingModalContextValue {
    openOnboarding: (options?: OpenOnboardingOptions) => void;
    closeOnboarding: () => void;
}

const OnboardingModalContext =
    createContext<OnboardingModalContextValue | null>(null);

interface OnboardingModalProviderProps {
    plans: PlanOption[];
    children: React.ReactNode;
}

/**
 * Provides global access to the widget-style Shop Onboarding modal across the page.
 */
export function OnboardingModalProvider({
    plans,
    children,
}: OnboardingModalProviderProps) {
    const [open, setOpen] = useState(false);
    const [selectedPlanSlug, setSelectedPlanSlug] = useState<
        string | undefined
    >(undefined);
    const [selectedBillingCycle, setSelectedBillingCycle] = useState<
        'monthly' | 'yearly'
    >('yearly');

    const openOnboarding = useCallback((options?: OpenOnboardingOptions) => {
        setSelectedPlanSlug(options?.planSlug);
        setSelectedBillingCycle(options?.billingCycle ?? 'yearly');
        setOpen(true);
    }, []);

    const closeOnboarding = useCallback(() => {
        setOpen(false);
    }, []);

    return (
        <OnboardingModalContext.Provider
            value={{ openOnboarding, closeOnboarding }}
        >
            {children}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white p-0 text-slate-950 shadow-2xl sm:max-w-[780px] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50 dark:shadow-[0_25px_80px_-15px_rgba(0,0,0,0.85)]">
                    <DialogTitle className="sr-only">
                        Shop Onboarding Wizard
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Complete the 3-step shop onboarding to launch your
                        mobile store and repair lab.
                    </DialogDescription>

                    <OnboardingWidget
                        plans={plans}
                        mode="modal"
                        initialPlanSlug={selectedPlanSlug}
                        initialBillingCycle={selectedBillingCycle}
                        onClose={closeOnboarding}
                    />
                </DialogContent>
            </Dialog>
        </OnboardingModalContext.Provider>
    );
}

/**
 * Hook for opening the Onboarding Widget from any CTA button.
 * Returns null safely if rendered outside OnboardingModalProvider.
 */
export function useOnboardingModal(): OnboardingModalContextValue | null {
    return useContext(OnboardingModalContext);
}
