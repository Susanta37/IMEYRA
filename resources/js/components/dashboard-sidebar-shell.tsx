import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Globe, Settings } from 'lucide-react';
import { NavUser } from '@/components/nav-user';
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
    SidebarSeparator,
    useSidebar,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { home } from '@/routes';
import { edit as profileSettings } from '@/routes/profile';

export interface SidebarNavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    isActive: boolean;
    badge?: string | number;
}

interface DashboardSidebarShellProps {
    brandTitle: string;
    brandSubtitle: string;
    brandHref: string;
    brandIcon: LucideIcon;
    groupLabel: string;
    navItems: SidebarNavItem[];
}

const NAV_BUTTON_CLASS =
    'transition-colors data-[active=true]:bg-indigo-50 data-[active=true]:font-semibold data-[active=true]:text-indigo-700 dark:data-[active=true]:bg-indigo-500/15 dark:data-[active=true]:text-indigo-300';

/**
 * Shared responsive sidebar shell used by both Shop Counter and Platform Admin dashboards.
 */
export function DashboardSidebarShell({
    brandTitle,
    brandSubtitle,
    brandHref,
    brandIcon: BrandIcon,
    groupLabel,
    navItems,
}: DashboardSidebarShellProps) {
    const { isMobile, setOpenMobile } = useSidebar();
    const { isCurrentUrl } = useCurrentUrl();

    const handleNavClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link
                                href={brandHref}
                                prefetch
                                onClick={handleNavClick}
                            >
                                <div className="relative flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                                    <BrandIcon className="size-4.5" />
                                    <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-emerald-500 dark:border-slate-900" />
                                </div>
                                <div className="ml-1 grid flex-1 text-left text-sm">
                                    <span className="truncate leading-tight font-semibold">
                                        {brandTitle}
                                    </span>
                                    <span className="truncate text-[11px] text-muted-foreground">
                                        {brandSubtitle}
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
                    <SidebarMenu>
                        {navItems.map((item) => (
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
                                        onClick={handleNavClick}
                                    >
                                        <item.icon />
                                        <span className="flex-1 truncate">
                                            {item.title}
                                        </span>
                                        {item.badge !== undefined && (
                                            <span className="ml-auto rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 tabular-nums group-data-[collapsible=icon]:hidden dark:bg-indigo-500/20 dark:text-indigo-300">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                <SidebarGroup className="mt-auto px-2 py-0">
                    <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(profileSettings())}
                                tooltip={{ children: 'Settings' }}
                                className={NAV_BUTTON_CLASS}
                            >
                                <Link
                                    href={profileSettings()}
                                    prefetch
                                    onClick={handleNavClick}
                                >
                                    <Settings />
                                    <span>Settings</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                tooltip={{ children: 'Marketing Site' }}
                                className={NAV_BUTTON_CLASS}
                            >
                                <Link
                                    href={home()}
                                    prefetch
                                    onClick={handleNavClick}
                                >
                                    <Globe />
                                    <span>Public Website</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarSeparator />

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
