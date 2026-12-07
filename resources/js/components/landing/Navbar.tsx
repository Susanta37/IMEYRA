import { Link } from '@inertiajs/react';
import { ArrowRight, LayoutDashboard, Menu, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '@/components/landing/BrandLogo';
import { OnboardingTrigger } from '@/components/onboarding/OnboardingTrigger';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, login } from '@/routes';
import type { User } from '@/types';

interface NavbarProps {
    user: User | null;
}

const NAV_LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'Repair Workflow', href: '#workflow' },
    { label: 'Why Switch', href: '#comparison' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
] as const;

/**
 * Sticky glassmorphic enterprise navigation bar with theme toggle & mobile drawer.
 */
export function Navbar({ user }: NavbarProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/75 dark:border-slate-800/80 dark:bg-slate-950/80 dark:supports-[backdrop-filter]:bg-slate-950/70">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <a
                    href="#"
                    className="rounded-md focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none"
                    aria-label="Imeyra Home"
                >
                    <BrandLogo adaptive />
                </a>

                <nav
                    aria-label="Primary Navigation"
                    className="hidden items-center gap-7 md:flex"
                >
                    {NAV_LINKS.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden items-center gap-2.5 md:flex">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={toggleTheme}
                        aria-label={
                            resolvedAppearance === 'dark'
                                ? 'Switch to light mode'
                                : 'Switch to dark mode'
                        }
                        className="size-9 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white"
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </Button>

                    {user ? (
                        <Button
                            asChild
                            className="bg-indigo-600 text-white shadow-xs hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                        >
                            <Link href={dashboard()}>
                                <LayoutDashboard className="size-4" />
                                Go to Dashboard
                            </Link>
                        </Button>
                    ) : (
                        <>
                            <Button
                                asChild
                                variant="ghost"
                                className="text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                            >
                                <Link href={login()}>Shop Login</Link>
                            </Button>
                            <Button
                                asChild
                                className="bg-indigo-600 text-white shadow-xs hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                            >
                                <OnboardingTrigger>
                                    Onboard Your Shop
                                    <ArrowRight className="size-4" />
                                </OnboardingTrigger>
                            </Button>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-1.5 md:hidden">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={toggleTheme}
                        aria-label={
                            resolvedAppearance === 'dark'
                                ? 'Switch to light mode'
                                : 'Switch to dark mode'
                        }
                        className="size-9 text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </Button>

                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Open navigation menu"
                                className="text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                                <Menu className="size-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="w-[300px] border-slate-200 bg-white text-slate-950 sm:w-[340px] dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
                        >
                            <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-slate-800">
                                <SheetTitle>
                                    <BrandLogo adaptive />
                                </SheetTitle>
                            </SheetHeader>
                            <div className="flex flex-1 flex-col justify-between px-4 py-6">
                                <nav
                                    aria-label="Mobile Navigation"
                                    className="flex flex-col gap-1"
                                >
                                    {NAV_LINKS.map((item) => (
                                        <a
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
                                        >
                                            {item.label}
                                        </a>
                                    ))}
                                </nav>

                                <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
                                    {user ? (
                                        <Button
                                            asChild
                                            className="w-full bg-indigo-600 text-white hover:bg-indigo-700 dark:hover:bg-indigo-500"
                                        >
                                            <Link href={dashboard()}>
                                                <LayoutDashboard className="size-4" />
                                                Go to Dashboard
                                            </Link>
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="w-full border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Link href={login()}>
                                                    Shop Login
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                className="w-full bg-indigo-600 text-white hover:bg-indigo-700 dark:hover:bg-indigo-500"
                                            >
                                                <OnboardingTrigger
                                                    onBeforeOpen={() =>
                                                        setMobileOpen(false)
                                                    }
                                                >
                                                    Onboard Your Shop
                                                    <ArrowRight className="size-4" />
                                                </OnboardingTrigger>
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
