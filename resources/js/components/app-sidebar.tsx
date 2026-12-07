import { usePage } from '@inertiajs/react';
import {
    Barcode,
    CreditCard,
    LayoutGrid,
    MessageSquare,
    Smartphone,
    Store,
    Wrench,
} from 'lucide-react';
import {
    DashboardSidebarShell,
    type SidebarNavItem,
} from '@/components/dashboard-sidebar-shell';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';

/**
 * Shop Counter Sidebar sharing identical visual language and geometry with AdminSidebar.
 */
export function AppSidebar() {
    const { auth, name } = usePage().props;
    const appName = name || 'Imeyra';
    const currentShop = auth.currentShop;
    const { isCurrentUrl } = useCurrentUrl();

    const navItems: SidebarNavItem[] = [
        {
            title: 'Overview',
            href: dashboard.url(),
            icon: LayoutGrid,
            isActive: isCurrentUrl(dashboard()),
        },
        {
            title: 'Repair Jobs',
            href: `${dashboard.url()}#repairs`,
            icon: Wrench,
            isActive: false,
        },
        {
            title: 'IMEI Stock',
            href: `${dashboard.url()}#inventory`,
            icon: Barcode,
            isActive: false,
        },
        {
            title: 'POS & Billing',
            href: `${dashboard.url()}#payments`,
            icon: CreditCard,
            isActive: false,
        },
        {
            title: 'Exchange KYC',
            href: `${dashboard.url()}#inventory`,
            icon: Smartphone,
            isActive: false,
        },
        {
            title: 'WhatsApp',
            href: `${dashboard.url()}#repairs`,
            icon: MessageSquare,
            isActive: false,
        },
    ];

    return (
        <DashboardSidebarShell
            brandTitle={currentShop?.name ?? appName}
            brandSubtitle={currentShop?.city ?? 'Counter'}
            brandHref={dashboard.url()}
            brandIcon={Store}
            groupLabel="Menu"
            navItems={navItems}
        />
    );
}
