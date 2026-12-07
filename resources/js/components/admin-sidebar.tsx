import { usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    CreditCard,
    LayoutGrid,
    ShieldCheck,
    Store,
    XCircle,
} from 'lucide-react';
import {
    DashboardSidebarShell,
    type SidebarNavItem,
} from '@/components/dashboard-sidebar-shell';
import { dashboard as adminDashboard } from '@/routes/admin';

/**
 * Dedicated Super Admin navigation sidebar matching the starter-kit shell.
 */
export function AdminSidebar() {
    const { props, url: currentUrl } = usePage();
    const appName = props.name || 'Imeyra';
    const pendingCount = (props as { stats?: { pending?: number } }).stats
        ?.pending;

    const navItems: SidebarNavItem[] = [
        {
            title: 'Overview',
            href: adminDashboard.url(),
            icon: LayoutGrid,
            isActive: currentUrl === adminDashboard.url(),
        },
        {
            title: 'Pending',
            href: adminDashboard.url({ query: { status: 'pending_approval' } }),
            icon: Clock,
            isActive: currentUrl.includes('status=pending_approval'),
            badge: pendingCount && pendingCount > 0 ? pendingCount : undefined,
        },
        {
            title: 'Active Shops',
            href: adminDashboard.url({ query: { status: 'active' } }),
            icon: CheckCircle2,
            isActive: currentUrl.includes('status=active'),
        },
        {
            title: 'Rejected',
            href: adminDashboard.url({ query: { status: 'rejected' } }),
            icon: XCircle,
            isActive: currentUrl.includes('status=rejected'),
        },
        {
            title: 'All Shops',
            href: `${adminDashboard.url()}#tenants`,
            icon: Store,
            isActive: false,
        },
        {
            title: 'Plans',
            href: `${adminDashboard.url()}#plans`,
            icon: CreditCard,
            isActive: false,
        },
    ];

    return (
        <DashboardSidebarShell
            brandTitle={appName}
            brandSubtitle="Admin"
            brandHref={adminDashboard.url()}
            brandIcon={ShieldCheck}
            groupLabel="Menu"
            navItems={navItems}
        />
    );
}
