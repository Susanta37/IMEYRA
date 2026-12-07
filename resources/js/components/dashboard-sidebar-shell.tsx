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
    'rounded-lg text-slate-700 transition-colors hover:bg-slate-100/80 hover:text-slate-950 data-[active=true]:bg-indigo-50 data-[active=true]:font-semibold data-[active=true]:text-indigo-700 data-[active=true]:ring-1 data-[active=true]:ring-indigo-200/80 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white dark:data-[active=true]:bg-indigo-500/15 dark:data-[active=true]:text-indigo-300 dark:data-[active=true]:ring-indigo-500/30';

/**
 * Shared responsive sidebar shell matching AppSidebarHeader's glassmorphic slate & indigo UI.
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
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90 [&_[data-sidebar=sidebar]]:bg-white/90 [&_[data-sidebar=sidebar]]:backdrop-blur-md dark:[&_[data-sidebar=sidebar]]:bg-slate-950/90"
        >
            <SidebarHeader className="h-14 justify-center border-b border-slate-200/80 px-2 py-0 transition-[height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:h-16 dark:border-slate-800/80">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="rounded-lg hover:bg-slate-100/80 dark:hover:bg-slate-900"
                        >
                            <Link
                                href={brandHref}
                                prefetch
                                onClick={handleNavClick}
                            >
                                <div className="relative flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-2xs">
                                    <BrandIcon className="size-4.5" />
                                    <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full border border-white bg-emerald-500 dark:border-slate-950" />
                                </div>
                                <div className="ml-1 grid flex-1 text-left text-sm">
                                    <span className="truncate leading-tight font-semibold text-slate-950 dark:text-white">
                                        {brandTitle}
                                    </span>
                                    <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                        {brandSubtitle}
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="py-3">
                <SidebarGroup className="px-2.5 py-0">
                    <SidebarGroupLabel className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {groupLabel}
                    </SidebarGroupLabel>
                    <SidebarMenu className="gap-1">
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

                <SidebarGroup className="mt-auto px-2.5 py-0">
                    <SidebarGroupLabel className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Workspace
                    </SidebarGroupLabel>
                    <SidebarMenu className="gap-1">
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
                                tooltip={{ children: 'Public Website' }}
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

            <SidebarFooter className="border-t border-slate-200/80 p-2 dark:border-slate-800/80">
                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
