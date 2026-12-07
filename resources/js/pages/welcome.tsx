import { Head, usePage } from '@inertiajs/react';
import { BentoFeatures } from '@/components/landing/BentoFeatures';
import { ComparisonTable } from '@/components/landing/ComparisonTable';
import { CtaBanner } from '@/components/landing/CtaBanner';
import { FaqSection } from '@/components/landing/FaqSection';
import { Footer } from '@/components/landing/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { Navbar } from '@/components/landing/Navbar';
import { PricingSection } from '@/components/landing/PricingSection';
import { RepairWorkflow } from '@/components/landing/RepairWorkflow';
import { TrustStrip } from '@/components/landing/TrustStrip';
import { OnboardingModalProvider } from '@/components/onboarding/OnboardingModalContext';
import type { PlanOption } from '@/components/onboarding/OnboardingWidget';
import type { User } from '@/types';

interface WelcomeProps {
    auth: {
        user: User | null;
    };
    plans?: PlanOption[];
}

/**
 * Enterprise SaaS marketing landing page for Imeyra — Mobile Retail & Repair Lab OS.
 */
export default function Welcome({ auth, plans = [] }: WelcomeProps) {
    const page = usePage<{ auth?: { user: User | null } }>();
    const currentUser = auth?.user ?? page.props.auth?.user ?? null;

    return (
        <>
            <Head title="Imeyra — Mobile Shop POS, IMEI Stock & Repair Lab OS">
                <meta
                    name="description"
                    content="Run your entire mobile shop—15-digit IMEI stock, GST billing, digital repair job cards, second-hand KYC, and automated WhatsApp alerts—in one enterprise system."
                />
            </Head>

            <OnboardingModalProvider plans={plans}>
                <div className="min-h-screen bg-white text-slate-950 antialiased transition-colors selection:bg-indigo-100 selection:text-indigo-900 dark:bg-slate-950 dark:text-slate-50 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-200">
                    <Navbar user={currentUser} />

                    <main>
                        <HeroSection user={currentUser} />
                        <TrustStrip />
                        <BentoFeatures />
                        <RepairWorkflow />
                        <ComparisonTable />
                        <PricingSection />
                        <FaqSection />
                        <CtaBanner />
                    </main>

                    <Footer />
                </div>
            </OnboardingModalProvider>
        </>
    );
}
