import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';
import { useOnboardingModal } from '@/components/onboarding/OnboardingModalContext';

interface OnboardingTriggerProps extends Omit<
    ComponentProps<typeof Link>,
    'href'
> {
    planSlug?: string;
    billingCycle?: 'monthly' | 'yearly';
    onBeforeOpen?: () => void;
}

/**
 * Semantic /onboarding link that opens the widget-style Onboarding Modal on left-click
 * while preserving standard link behavior for middle-clicks and direct navigation.
 */
export function OnboardingTrigger({
    planSlug,
    billingCycle,
    onBeforeOpen,
    onClick,
    children,
    ...props
}: OnboardingTriggerProps) {
    const onboardingModal = useOnboardingModal();

    return (
        <Link
            href="/onboarding"
            onClick={(event) => {
                onClick?.(event);

                if (
                    onboardingModal &&
                    !event.defaultPrevented &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey &&
                    event.button === 0
                ) {
                    event.preventDefault();
                    onBeforeOpen?.();
                    onboardingModal.openOnboarding({ planSlug, billingCycle });
                }
            }}
            {...props}
        >
            {children}
        </Link>
    );
}
