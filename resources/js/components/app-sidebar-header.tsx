import { Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    Check,
    ChevronsUpDown,
    Moon,
    Settings,
    Sun,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { GlobalSearch } from '@/components/global-search';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { edit as profileSettings } from '@/routes/profile';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

/**
 * Responsive sticky glassmorphic top header with global search and quick controls.
 */
export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const currentShop = auth.currentShop;
    const shops = auth.shops ?? [];

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    const handleSwitchShop = (shopId: number) => {
        router.post(
            '/shops/switch',
            { shop_id: shopId },
            { preserveScroll: true },
        );
    };

    return (
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-3 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:h-16 sm:px-5 dark:border-slate-800/80 dark:bg-slate-950/90">
            {/* Left: Sidebar trigger + truncated breadcrumbs */}
            <div className="flex min-w-0 items-center gap-2.5">
                <SidebarTrigger className="-ml-0.5 size-8 rounded-lg border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white" />

                <div className="h-4 w-px shrink-0 bg-slate-200 dark:bg-slate-800" />

                <div className="min-w-0 truncate">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            {/* Right: Global Search + Multi-Shop Switcher + Settings + Theme Toggle */}
            <div className="flex flex-1 items-center justify-end gap-2">
                <GlobalSearch />

                {shops.length > 1 && currentShop && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="hidden h-8.5 max-w-[190px] gap-1.5 rounded-lg border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-2xs hover:bg-slate-50 md:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Building2 className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                <span className="truncate">
                                    {currentShop.name}
                                </span>
                                <ChevronsUpDown className="size-3 shrink-0 opacity-60" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-56 border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                        >
                            <DropdownMenuLabel className="text-xs text-muted-foreground">
                                Switch Shop
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {shops.map((shop) => (
                                <DropdownMenuItem
                                    key={shop.id}
                                    onClick={() => handleSwitchShop(shop.id)}
                                    className="flex items-center justify-between gap-2 text-xs"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {shop.name}
                                        </p>
                                        <p className="truncate text-[11px] text-muted-foreground">
                                            {shop.city}
                                        </p>
                                    </div>
                                    {shop.id === currentShop.id && (
                                        <Check className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                    )}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}

                <Button
                    asChild
                    variant="outline"
                    size="icon"
                    className="hidden size-8 shrink-0 rounded-lg border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 sm:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                    <Link
                        href={profileSettings()}
                        prefetch
                        aria-label="Settings"
                    >
                        <Settings className="size-4" />
                    </Link>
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
                    className="size-8 shrink-0 rounded-lg border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                    {resolvedAppearance === 'dark' ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </Button>
            </div>
        </header>
    );
}
