import { Link, router, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowLeftRight,
    Barcode,
    Building2,
    Check,
    ChevronsUpDown,
    CreditCard,
    FileText,
    LayoutGrid,
    Moon,
    Package,
    Plus,
    Receipt,
    ShieldCheck,
    Store,
    Sun,
    Truck,
    Users,
    Wrench,
} from 'lucide-react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { GlobalSearch } from '@/components/global-search';
import { NavUser } from '@/components/nav-user';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    SidebarTrigger,
    useSidebar,
} from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { dashboard } from '@/routes';
import { index as inventoryIndex } from '@/routes/inventory';
import { index as transfersIndex } from '@/routes/inventory/transfers';
import { kyc as kycRoute, repairs as repairsRoute } from '@/routes/operations';
import { index as posIndex } from '@/routes/pos';
import { index as posInvoicesIndex } from '@/routes/pos/invoices';
import {
    index as branchesIndex,
    switchMethod as switchShopRoute,
} from '@/routes/shops';
import { index as staffIndex } from '@/routes/staff';
import { index as suppliersIndex } from '@/routes/suppliers';
import type { AppLayoutProps } from '@/types';

interface NavGroupItem {
    title: string;
    href: string;
    icon: LucideIcon;
    isActive: boolean;
}

interface NavGroupSection {
    label: string;
    items: NavGroupItem[];
}

const NAV_BUTTON_CLASS =
    'rounded-lg text-slate-700 transition-colors hover:bg-slate-100/80 hover:text-slate-950 data-[active=true]:bg-indigo-50 data-[active=true]:font-semibold data-[active=true]:text-indigo-700 data-[active=true]:ring-1 data-[active=true]:ring-indigo-200/80 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white dark:data-[active=true]:bg-indigo-500/15 dark:data-[active=true]:text-indigo-300 dark:data-[active=true]:ring-indigo-500/30';

function ShopSidebar() {
    const { props, url: currentUrl } = usePage();
    const { auth, name } = props;
    const { isMobile, setOpenMobile } = useSidebar();

    const currentShop = auth.currentShop;
    const shops = auth.shops ?? [];
    const roles = auth.roles ?? [];
    const permissions = auth.permissions ?? [];
    const ownedCount = auth.ownedShopsCount ?? shops.length;
    const maxShops = auth.maxShops ?? currentShop?.max_shops ?? 1;

    const canManageInventory =
        roles.includes('shop_owner') ||
        permissions.includes('inventory.manage') ||
        permissions.length === 0;
    const canManageBranches =
        roles.includes('shop_owner') ||
        roles.includes('branch_manager') ||
        permissions.includes('shops.manage') ||
        permissions.length === 0;

    const closeOnMobile = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    const handleSwitchShop = (shopId: number) => {
        closeOnMobile();
        router.post(
            switchShopRoute.url(),
            { shop_id: shopId },
            { preserveScroll: true },
        );
    };

    const groups: NavGroupSection[] = [
        {
            label: 'Overview',
            items: [
                {
                    title: 'Dashboard',
                    href: dashboard.url(),
                    icon: LayoutGrid,
                    isActive: currentUrl.split('?')[0] === dashboard.url(),
                },
            ],
        },
        ...(canManageInventory
            ? [
                  {
                      label: 'Inventory',
                      items: [
                          {
                              title: 'All Stock',
                              href: inventoryIndex.url(),
                              icon: Package,
                              isActive: currentUrl === inventoryIndex.url(),
                          },
                          {
                              title: 'IMEI Tracker',
                              href: inventoryIndex.url({
                                  query: { tracking: 'imei' },
                              }),
                              icon: Barcode,
                              isActive: currentUrl.includes('tracking=imei'),
                          },
                          {
                              title: 'Accessories & Parts',
                              href: inventoryIndex.url({
                                  query: { category: 'accessory' },
                              }),
                              icon: Plus,
                              isActive:
                                  currentUrl.includes('category=accessory') ||
                                  currentUrl.includes('category=spare_part'),
                          },
                          {
                              title: 'Stock Transfers',
                              href: transfersIndex.url(),
                              icon: ArrowLeftRight,
                              isActive: currentUrl.startsWith(
                                  transfersIndex.url(),
                              ),
                          },
                          {
                              title: 'Suppliers',
                              href: suppliersIndex.url(),
                              icon: Truck,
                              isActive: currentUrl.startsWith(
                                  suppliersIndex.url(),
                              ),
                          },
                      ],
                  },
              ]
            : []),
        {
            label: 'Operations',
            items: [
                {
                    title: 'POS Billing',
                    href: posIndex.url(),
                    icon: CreditCard,
                    isActive: currentUrl === posIndex.url(),
                },
                {
                    title: 'Sales Invoices',
                    href: posInvoicesIndex.url(),
                    icon: FileText,
                    isActive: currentUrl.startsWith(posInvoicesIndex.url()),
                },
                {
                    title: 'Repair Job Cards',
                    href: repairsRoute.url(),
                    icon: Wrench,
                    isActive: currentUrl.startsWith(repairsRoute.url()),
                },
                {
                    title: 'Used Phone KYC',
                    href: kycRoute.url(),
                    icon: ShieldCheck,
                    isActive: currentUrl.startsWith(kycRoute.url()),
                },
            ],
        },
        ...(canManageBranches
            ? [
                  {
                      label: 'Management',
                      items: [
                          {
                              title: 'Branches & Settings',
                              href: branchesIndex.url(),
                              icon: Building2,
                              isActive: currentUrl.startsWith(
                                  branchesIndex.url(),
                              ),
                          },
                          {
                              title: 'Staff & Roles',
                              href: staffIndex.url(),
                              icon: Users,
                              isActive: currentUrl.startsWith(staffIndex.url()),
                          },
                      ],
                  },
              ]
            : []),
    ];

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90 [&_[data-sidebar=sidebar]]:bg-white/90 [&_[data-sidebar=sidebar]]:backdrop-blur-md dark:[&_[data-sidebar=sidebar]]:bg-slate-950/90"
        >
            {/* Top Multi-Shop Switcher Dropdown */}
            <SidebarHeader className="h-14 justify-center border-b border-slate-200/80 px-2 py-0 transition-[height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:h-16 dark:border-slate-800/80">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="rounded-lg hover:bg-slate-100/80 data-[state=open]:bg-slate-100 dark:hover:bg-slate-900 dark:data-[state=open]:bg-slate-900"
                                >
                                    <div className="relative flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-2xs">
                                        <Store className="size-4.5" />
                                        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-emerald-500 dark:border-slate-950" />
                                    </div>
                                    <div className="ml-1 grid flex-1 text-left text-sm">
                                        <span className="truncate leading-tight font-semibold text-slate-950 dark:text-white">
                                            {currentShop?.name ??
                                                name ??
                                                'Imeyra'}
                                        </span>
                                        <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                            {currentShop?.city ?? 'Branch'}
                                        </span>
                                    </div>
                                    <ChevronsUpDown className="ml-auto size-4 shrink-0 text-slate-400" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="start"
                                className="w-64 rounded-xl border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                            >
                                <DropdownMenuLabel className="flex items-center justify-between px-2 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                    <span>Active Branches</span>
                                    <Badge
                                        variant="secondary"
                                        className="px-1.5 py-0 text-[10px] tabular-nums"
                                    >
                                        {ownedCount} / {maxShops} branches
                                    </Badge>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {shops.map((shop) => (
                                    <DropdownMenuItem
                                        key={shop.id}
                                        onClick={() =>
                                            handleSwitchShop(shop.id)
                                        }
                                        className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-2 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-slate-950 dark:text-white">
                                                {shop.name}
                                            </p>
                                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                {shop.city}
                                            </p>
                                        </div>
                                        {shop.id === currentShop?.id && (
                                            <Check className="size-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                        )}
                                    </DropdownMenuItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link
                                        href={branchesIndex.url({
                                            query: { action: 'new' },
                                        })}
                                        onClick={closeOnMobile}
                                        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
                                    >
                                        <Plus className="size-3.5" />
                                        <span>Add New Branch</span>
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-3 py-3">
                {groups.map((group) => (
                    <SidebarGroup key={group.label} className="px-2.5 py-0">
                        <SidebarGroupLabel className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {group.label}
                        </SidebarGroupLabel>
                        <SidebarMenu className="gap-0.5">
                            {group.items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={item.isActive}
                                        tooltip={{ children: item.title }}
                                        className={NAV_BUTTON_CLASS}
                                    >
                                        <Link
                                            href={item.href}
                                            prefetch
                                            onClick={closeOnMobile}
                                        >
                                            <item.icon />
                                            <span className="truncate">
                                                {item.title}
                                            </span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200/80 p-2 dark:border-slate-800/80">
                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}

function ShopTopbar({
    breadcrumbs = [],
}: {
    breadcrumbs?: AppLayoutProps['breadcrumbs'];
}) {
    const { auth } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const getInitials = useInitials();
    const user = auth.user;

    return (
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-3 backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:h-16 sm:px-5 dark:border-slate-800/80 dark:bg-slate-950/90">
            <div className="flex min-w-0 items-center gap-2.5">
                <SidebarTrigger className="-ml-0.5 size-8 rounded-lg border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white" />

                <div className="h-4 w-px shrink-0 bg-slate-200 dark:bg-slate-800" />

                <div className="min-w-0 truncate">
                    <Breadcrumbs breadcrumbs={breadcrumbs ?? []} />
                </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2">
                <GlobalSearch placeholder="Search IMEI, SKU, product..." />

                <Button
                    asChild
                    size="sm"
                    className="hidden h-8.5 gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-2xs hover:bg-indigo-700 md:inline-flex"
                >
                    <Link
                        href={inventoryIndex.url({ query: { action: 'add' } })}
                    >
                        <Plus className="size-3.5" />
                        <span>Add Stock</span>
                    </Link>
                </Button>

                <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="hidden h-8.5 gap-1.5 rounded-lg border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 lg:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    <Link href={posIndex.url()}>
                        <Receipt className="size-3.5" />
                        <span>New Bill</span>
                    </Link>
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() =>
                        updateAppearance(
                            resolvedAppearance === 'dark' ? 'light' : 'dark',
                        )
                    }
                    aria-label="Toggle theme"
                    className="size-8 shrink-0 rounded-lg border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                    {resolvedAppearance === 'dark' ? (
                        <Sun className="size-4" />
                    ) : (
                        <Moon className="size-4" />
                    )}
                </Button>

                {user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label="User menu"
                                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <Avatar className="size-7">
                                    <AvatarImage
                                        src={user.avatar}
                                        alt={user.name}
                                    />
                                    <AvatarFallback className="bg-indigo-50 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                        {getInitials(user.name)}
                                    </AvatarFallback>
                                </Avatar>
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-56 rounded-lg border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                        >
                            <UserMenuContent user={user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}

/**
 * Enterprise multi-branch Shop Workspace Layout with collapsible sidebar and topbar.
 */
export default function ShopLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <ShopSidebar />
            <AppContent
                variant="sidebar"
                className="min-w-0 overflow-x-clip bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50"
            >
                <ShopTopbar breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
        </AppShell>
    );
}
