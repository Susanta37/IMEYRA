import { Link, usePage } from '@inertiajs/react';
import {
    Barcode,
    CreditCard,
    LayoutGrid,
    MessageSquare,
    Smartphone,
    Store,
    Wrench,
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

    const navItems = [
        {
            title: 'Shop Overview',
            href: dashboard.url(),
            icon: LayoutGrid,
            isActive: isCurrentUrl(dashboard()),
        },
        {
            title: 'Repair Job Cards',
            href: `${dashboard.url()}#repairs`,
            icon: Wrench,
            isActive: false,
        },
        {
            title: 'IMEI Stock Ledger',
            href: `${dashboard.url()}#inventory`,
            icon: Barcode,
            isActive: false,
        },
        {
            title: 'POS & Split Payments',
            href: `${dashboard.url()}#payments`,
            icon: CreditCard,
            isActive: false,
        },
        {
            title: 'Used & Exchange KYC',
            href: `${dashboard.url()}#inventory`,
            icon: Smartphone,
            isActive: false,
        },
        {
            title: 'WhatsApp Alerts',
            href: `${dashboard.url()}#repairs`,
            icon: MessageSquare,
            isActive: false,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-indigo-600 text-white shadow-xs">
                                    <Store className="size-4.5" />
                                </div>
                                <div className="ml-1 grid flex-1 text-left text-sm">
                                    <span className="truncate leading-tight font-semibold">
                                        {currentShop?.name ?? appName}
                                    </span>
                                    <span className="truncate text-[11px] text-muted-foreground">
                                        {currentShop?.city
                                            ? `${currentShop.city} • Shop Counter`
                                            : 'Shop Counter'}
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Counter Operations</SidebarGroupLabel>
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
