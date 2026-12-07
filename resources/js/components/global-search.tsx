import { router, usePage } from '@inertiajs/react';
import {
    Barcode,
    Building2,
    CheckCircle2,
    Clock,
    CornerDownLeft,
    CreditCard,
    Globe,
    LayoutGrid,
    Loader2,
    Lock,
    MessageSquare,
    Palette,
    Search,
    Settings,
    Smartphone,
    Store,
    Wrench,
    X,
    XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { dashboard, home } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { edit as appearanceSettings } from '@/routes/appearance';
import { edit as profileSettings } from '@/routes/profile';
import { edit as securitySettings } from '@/routes/security';
import { switchMethod as switchShopRoute } from '@/routes/shops';

type ResultGroup = 'Results' | 'Pages' | 'Settings';

interface SearchItem {
    id: string;
    group: ResultGroup;
    title: string;
    subtitle?: string;
    badge?: string;
    href: string;
    shopId?: number;
    icon: React.ComponentType<{ className?: string }>;
}

interface RemoteSearchResult {
    id: string;
    type: 'tenant' | 'plan' | 'shop';
    title: string;
    subtitle: string;
    badge?: string;
    href: string;
    shop_id?: number;
}

/**
 * Top-bar global search trigger and keyboard-driven command palette (Ctrl+K / Cmd+K).
 */
export function GlobalSearch() {
    const { auth } = usePage().props;
    const isSuperAdmin = auth.roles?.includes('super_admin') ?? false;
    const currentShop = auth.currentShop;
    const shops = auth.shops ?? [];

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [remoteResults, setRemoteResults] = useState<RemoteSearchResult[]>(
        [],
    );
    const [loading, setLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleOpenChange = (nextOpen: boolean) => {
        setOpen(nextOpen);
        if (!nextOpen) {
            setQuery('');
            setRemoteResults([]);
            setSelectedIndex(0);
        }
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setOpen((prev) => !prev);
                return;
            }

            if (event.key === '/' && !open) {
                const target = event.target as HTMLElement | null;
                const isTyping =
                    target?.tagName === 'INPUT' ||
                    target?.tagName === 'TEXTAREA' ||
                    target?.tagName === 'SELECT' ||
                    target?.isContentEditable;

                if (!isTyping) {
                    event.preventDefault();
                    setOpen(true);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const timer = window.setTimeout(() => {
            inputRef.current?.focus();
        }, 30);

        return () => window.clearTimeout(timer);
    }, [open]);

    const trimmedQuery = query.trim();

    useEffect(() => {
        if (!open || trimmedQuery.length < 2) {
            return;
        }

        const controller = new AbortController();

        const timer = window.setTimeout(async () => {
            setLoading(true);
            try {
                const response = await fetch(
                    `/search?q=${encodeURIComponent(trimmedQuery)}`,
                    {
                        headers: { Accept: 'application/json' },
                        credentials: 'same-origin',
                        signal: controller.signal,
                    },
                );

                if (response.ok) {
                    const data = (await response.json()) as {
                        results?: RemoteSearchResult[];
                    };
                    setRemoteResults(data.results ?? []);
                }
            } catch (error) {
                if ((error as Error).name !== 'AbortError') {
                    setRemoteResults([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 180);

        return () => {
            controller.abort();
            window.clearTimeout(timer);
            setLoading(false);
        };
    }, [open, trimmedQuery]);

    const staticNavItems: SearchItem[] = isSuperAdmin
        ? [
              {
                  id: 'nav-admin-overview',
                  group: 'Pages',
                  title: 'Overview',
                  subtitle: 'Approvals & tenant summary',
                  href: adminDashboard.url(),
                  icon: LayoutGrid,
              },
              {
                  id: 'nav-admin-pending',
                  group: 'Pages',
                  title: 'Pending',
                  subtitle: 'Shops awaiting approval',
                  href: adminDashboard.url({
                      query: { status: 'pending_approval' },
                  }),
                  icon: Clock,
              },
              {
                  id: 'nav-admin-active',
                  group: 'Pages',
                  title: 'Active Shops',
                  subtitle: 'Approved mobile tenants',
                  href: adminDashboard.url({ query: { status: 'active' } }),
                  icon: CheckCircle2,
              },
              {
                  id: 'nav-admin-rejected',
                  group: 'Pages',
                  title: 'Rejected',
                  subtitle: 'Returned applications',
                  href: adminDashboard.url({ query: { status: 'rejected' } }),
                  icon: XCircle,
              },
              {
                  id: 'nav-admin-tenants',
                  group: 'Pages',
                  title: 'All Shops',
                  subtitle: 'Complete tenant directory',
                  href: `${adminDashboard.url()}#tenants`,
                  icon: Store,
              },
              {
                  id: 'nav-admin-plans',
                  group: 'Pages',
                  title: 'Plans',
                  subtitle: 'SaaS subscription tiers',
                  href: `${adminDashboard.url()}#plans`,
                  icon: CreditCard,
              },
          ]
        : [
              {
                  id: 'nav-shop-overview',
                  group: 'Pages',
                  title: 'Overview',
                  subtitle: currentShop?.name ?? 'Counter summary',
                  href: dashboard.url(),
                  icon: LayoutGrid,
              },
              {
                  id: 'nav-shop-repairs',
                  group: 'Pages',
                  title: 'Repair Jobs',
                  subtitle: 'Service bench queue',
                  href: `${dashboard.url()}#repairs`,
                  icon: Wrench,
              },
              {
                  id: 'nav-shop-imei',
                  group: 'Pages',
                  title: 'IMEI Stock',
                  subtitle: 'Device serial inventory',
                  href: `${dashboard.url()}#inventory`,
                  icon: Barcode,
              },
              {
                  id: 'nav-shop-pos',
                  group: 'Pages',
                  title: 'POS & Billing',
                  subtitle: 'Split counter payments',
                  href: `${dashboard.url()}#payments`,
                  icon: CreditCard,
              },
              {
                  id: 'nav-shop-kyc',
                  group: 'Pages',
                  title: 'Exchange KYC',
                  subtitle: 'Pre-owned handset intake',
                  href: `${dashboard.url()}#inventory`,
                  icon: Smartphone,
              },
              {
                  id: 'nav-shop-whatsapp',
                  group: 'Pages',
                  title: 'WhatsApp',
                  subtitle: 'Customer pickup alerts',
                  href: `${dashboard.url()}#repairs`,
                  icon: MessageSquare,
              },
          ];

    const settingsItems: SearchItem[] = [
        {
            id: 'set-profile',
            group: 'Settings',
            title: 'Profile',
            subtitle: 'Account details',
            href: profileSettings.url(),
            icon: Settings,
        },
        {
            id: 'set-security',
            group: 'Settings',
            title: 'Security',
            subtitle: 'Password & 2FA',
            href: securitySettings.url(),
            icon: Lock,
        },
        {
            id: 'set-appearance',
            group: 'Settings',
            title: 'Appearance',
            subtitle: 'Light or dark theme',
            href: appearanceSettings.url(),
            icon: Palette,
        },
        {
            id: 'set-home',
            group: 'Settings',
            title: 'Public Website',
            subtitle: 'Open landing page',
            href: home.url(),
            icon: Globe,
        },
    ];

    const normalized = trimmedQuery.toLowerCase();

    const visibleRemoteResults = trimmedQuery.length >= 2 ? remoteResults : [];

    const mappedRemote: SearchItem[] = visibleRemoteResults.map((result) => ({
        id: result.id,
        group: 'Results',
        title: result.title,
        subtitle: result.subtitle,
        badge: result.badge,
        href: result.href,
        shopId: result.shop_id,
        icon: result.type === 'plan' ? CreditCard : Building2,
    }));

    const localShopMatches: SearchItem[] =
        !isSuperAdmin && trimmedQuery.length < 2 && shops.length > 1
            ? shops.map((shop) => ({
                  id: `quick-shop-${shop.id}`,
                  group: 'Results',
                  title: shop.name,
                  subtitle: shop.city,
                  badge: currentShop?.id === shop.id ? 'Current' : 'Switch',
                  href: dashboard.url(),
                  shopId: shop.id,
                  icon: Building2,
              }))
            : [];

    const matchingPages = [...staticNavItems, ...settingsItems].filter(
        (item) => {
            if (normalized === '') {
                return true;
            }

            return (
                item.title.toLowerCase().includes(normalized) ||
                (item.subtitle?.toLowerCase().includes(normalized) ?? false)
            );
        },
    );

    const filterActionItem: SearchItem[] =
        trimmedQuery !== ''
            ? [
                  {
                      id: 'filter-dashboard-query',
                      group: 'Results',
                      title: `Search "${trimmedQuery}"`,
                      subtitle: isSuperAdmin
                          ? 'Filter shops directory'
                          : 'Filter repair jobs',
                      href: isSuperAdmin
                          ? adminDashboard.url({ query: { q: trimmedQuery } })
                          : dashboard.url({ query: { q: trimmedQuery } }),
                      icon: Search,
                  },
              ]
            : [];

    const combinedItems: SearchItem[] = [
        ...mappedRemote,
        ...localShopMatches,
        ...filterActionItem,
        ...matchingPages,
    ];

    const activeIndex =
        combinedItems.length > 0
            ? Math.min(selectedIndex, combinedItems.length - 1)
            : 0;

    const executeItem = (item: SearchItem) => {
        handleOpenChange(false);

        if (item.shopId !== undefined) {
            router.post(
                switchShopRoute.url(),
                { shop_id: item.shopId },
                { preserveScroll: true },
            );
            return;
        }

        router.visit(item.href);
    };

    const handleInputKeyDown = (
        event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (combinedItems.length === 0) {
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setSelectedIndex((prev) => (prev + 1) % combinedItems.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setSelectedIndex(
                (prev) =>
                    (prev - 1 + combinedItems.length) % combinedItems.length,
            );
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const selected = combinedItems[activeIndex];
            if (selected) {
                executeItem(selected);
            }
        }
    };

    const groupedSections: ResultGroup[] = ['Results', 'Pages', 'Settings'];

    return (
        <>
            {/* Desktop / Tablet Search Bar */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open global search"
                className="hidden h-8.5 w-full max-w-xs items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/90 px-3 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-700 sm:flex md:max-w-sm dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-900 dark:hover:text-slate-200"
            >
                <span className="flex min-w-0 items-center gap-2">
                    <Search className="size-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                    <span className="truncate">Search...</span>
                </span>
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500 md:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    Ctrl K
                </kbd>
            </button>

            {/* Mobile Search Icon Button */}
            <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setOpen(true)}
                aria-label="Open global search"
                className="size-8 shrink-0 rounded-lg border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 sm:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
                <Search className="size-4" />
            </Button>

            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogContent className="gap-0 overflow-hidden border-slate-200 bg-white p-0 shadow-2xl sm:max-w-lg dark:border-slate-800 dark:bg-slate-950">
                    <DialogTitle className="sr-only">Global Search</DialogTitle>
                    <DialogDescription className="sr-only">
                        Search pages, shops, plans, and settings.
                    </DialogDescription>

                    {/* Input Row */}
                    <div className="flex items-center gap-2 border-b border-slate-200 px-3.5 py-2.5 pr-11 dark:border-slate-800">
                        {loading ? (
                            <Loader2 className="size-4 shrink-0 animate-spin text-indigo-600 dark:text-indigo-400" />
                        ) : (
                            <Search className="size-4 shrink-0 text-slate-400 dark:text-slate-500" />
                        )}
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => {
                                const nextValue = e.target.value;
                                setQuery(nextValue);
                                setSelectedIndex(0);
                                if (nextValue.trim().length < 2) {
                                    setRemoteResults([]);
                                }
                            }}
                            onKeyDown={handleInputKeyDown}
                            placeholder="Search shops, pages, settings..."
                            className="h-7 w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-slate-50 dark:placeholder:text-slate-500"
                        />
                        {query !== '' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery('');
                                    setSelectedIndex(0);
                                    inputRef.current?.focus();
                                }}
                                aria-label="Clear search"
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Results List */}
                    <div className="max-h-[340px] overflow-y-auto p-2">
                        {combinedItems.length === 0 ? (
                            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                                No matching results found.
                            </div>
                        ) : (
                            groupedSections.map((section) => {
                                const sectionItems = combinedItems.filter(
                                    (item) => item.group === section,
                                );

                                if (sectionItems.length === 0) {
                                    return null;
                                }

                                return (
                                    <div
                                        key={section}
                                        className="mb-2 last:mb-0"
                                    >
                                        <div className="px-2.5 py-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                            {section}
                                        </div>
                                        <div className="space-y-0.5">
                                            {sectionItems.map((item) => {
                                                const flatIndex =
                                                    combinedItems.findIndex(
                                                        (entry) =>
                                                            entry.id ===
                                                            item.id,
                                                    );
                                                const isActive =
                                                    flatIndex === activeIndex;

                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onMouseEnter={() =>
                                                            setSelectedIndex(
                                                                flatIndex,
                                                            )
                                                        }
                                                        onClick={() =>
                                                            executeItem(item)
                                                        }
                                                        className={cn(
                                                            'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                                                            isActive
                                                                ? 'bg-indigo-50 text-indigo-950 dark:bg-indigo-500/15 dark:text-indigo-100'
                                                                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900',
                                                        )}
                                                    >
                                                        <span className="flex min-w-0 items-center gap-2.5">
                                                            <item.icon
                                                                className={cn(
                                                                    'size-4 shrink-0',
                                                                    isActive
                                                                        ? 'text-indigo-600 dark:text-indigo-400'
                                                                        : 'text-slate-400 dark:text-slate-500',
                                                                )}
                                                            />
                                                            <span className="min-w-0">
                                                                <span className="block truncate font-medium">
                                                                    {item.title}
                                                                </span>
                                                                {item.subtitle && (
                                                                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                                                                        {
                                                                            item.subtitle
                                                                        }
                                                                    </span>
                                                                )}
                                                            </span>
                                                        </span>

                                                        <span className="flex shrink-0 items-center gap-2">
                                                            {item.badge && (
                                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                                    {item.badge}
                                                                </span>
                                                            )}
                                                            {isActive && (
                                                                <CornerDownLeft className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                                                            )}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer Shortcuts */}
                    <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-3.5 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                        <div className="flex items-center gap-3">
                            <span>↑↓ Navigate</span>
                            <span>↵ Open</span>
                        </div>
                        <span>Esc Close</span>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
