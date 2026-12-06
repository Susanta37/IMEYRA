import { Link, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    CreditCard,
    LayoutGrid,
    ShieldCheck,
    Store,
    XCircle,
} from 'lucide-react';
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
} from '@/components/ui/sidebar';
import { dashboard as adminDashboard } from '@/routes/admin';

/**
 * Dedicated Super Admin navigation sidebar matching the starter-kit shell.
 */
export function AdminSidebar() {
    const { name } = usePage().props;
    const appName = name || 'Imeyra';
    const currentUrl =
        typeof window !== 'undefined'
            ? `${window.location.pathname}${window.location.search}`
            : '';

    const navItems = [
        {
            title: 'Admin Overview',
            href: adminDashboard.url(),
            icon: LayoutGrid,
            isActive: currentUrl === '/admin/dashboard',
        },
        {
            title: 'Pending Approvals',
            href: adminDashboard.url({ query: { status: 'pending_approval' } }),
            icon: Clock,
            isActive: currentUrl.includes('status=pending_approval'),
        },
        {
            title: 'Active Shops',
            href: adminDashboard.url({ query: { status: 'active' } }),
            icon: CheckCircle2,
            isActive: currentUrl.includes('status=active'),
        },
        {
            title: 'Rejected Shops',
            href: adminDashboard.url({ query: { status: 'rejected' } }),
            icon: XCircle,
            isActive: currentUrl.includes('status=rejected'),
        },
        {
            title: 'All Tenants',
            href: `${adminDashboard.url()}#tenants`,
            icon: Store,
            isActive: false,
        },
        {
            title: 'SaaS Plans',
            href: `${adminDashboard.url()}#plans`,
            icon: CreditCard,
            isActive: false,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={adminDashboard()} prefetch>
                                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-indigo-600 text-white">
                                    <ShieldCheck className="size-4.5" />
                                </div>
                                <div className="ml-1 grid flex-1 text-left text-sm">
                                    <span className="truncate leading-tight font-semibold">
                                        {appName}
                                    </span>
                                    <span className="truncate text-[11px] text-muted-foreground">
                                        Platform Admin
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Platform Governance</SidebarGroupLabel>
                    <SidebarMenu>
                        {navItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={item.isActive}
                                    tooltip={{ children: item.title }}
                                >
                                    <Link href={item.href} prefetch>
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
