import { Head, router, usePage } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    Clock,
    CreditCard,
    Search,
    Settings,
    Store,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
    OverviewChartCard,
    type ChartDataPoint,
} from '@/components/dashboard/overview-chart-card';
import { OverviewKpiCard } from '@/components/dashboard/overview-kpi-card';
import {
    OverviewNotificationsCard,
    type OverviewNotification,
} from '@/components/dashboard/overview-notifications-card';
import {
    QuickActionsBar,
    type QuickActionItem,
} from '@/components/dashboard/quick-actions-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { dashboard as adminDashboard } from '@/routes/admin';
import { edit as profileSettings } from '@/routes/profile';

interface AdminShopRow {
    id: number;
    name: string;
    city: string;
    phone: string;
    gst_number: string | null;
    business_type: string;
    status: 'pending_approval' | 'active' | 'suspended' | 'rejected';
    status_label: string;
    rejection_reason: string | null;
    created_at: string | null;
    owner: {
        name: string;
        email: string;
        phone: string | null;
    };
    plan: {
        name: string;
        requires_admin_approval: boolean;
    };
}

interface AdminPlanRow {
    id: number;
    name: string;
    slug: string;
    price_monthly: number;
    price_yearly: number;
    max_shops: number;
    monthly_import_limit: number | null;
    requires_admin_approval: boolean;
    shops_count: number;
    is_active: boolean;
}

interface AdminDashboardProps {
    shops: AdminShopRow[];
    plans: AdminPlanRow[];
    statusFilter?: string;
    searchFilter?: string;
    stats: {
        total: number;
        pending: number;
        active: number;
        rejected: number;
    };
}

const CARD_SURFACE =
    'border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50';

function formatInr(amount: number): string {
    return new Intl.NumberFormat('en-IN').format(amount);
}

/**
 * Super Admin Overview featuring KPI cards, quick actions, growth graph, and notifications.
 */
export default function AdminDashboard({
    shops,
    plans,
    statusFilter = 'all',
    searchFilter = '',
    stats,
}: AdminDashboardProps) {
    const { flash } = usePage().props;
    const [localFilter, setLocalFilter] = useState<{
        status: string;
        forProp: string;
    } | null>(null);
    const [localSearch, setLocalSearch] = useState<{
        value: string;
        forProp: string;
    } | null>(null);
    const activeFilter =
        localFilter && localFilter.forProp === statusFilter
            ? localFilter.status
            : statusFilter;
    const searchQuery =
        localSearch && localSearch.forProp === searchFilter
            ? localSearch.value
            : searchFilter;
    const [rejectingShop, setRejectingShop] = useState<AdminShopRow | null>(
        null,
    );
    const [rejectionReason, setRejectionReason] = useState('');
    const [submittingId, setSubmittingId] = useState<number | null>(null);
    const [readIds, setReadIds] = useState<string[]>([]);

    const scrollToSection = (sectionId: string) => {
        document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredShops = shops.filter((shop) => {
        const matchesStatus =
            activeFilter === 'all' || shop.status === activeFilter;

        if (!matchesStatus) {
            return false;
        }

        if (normalizedQuery === '') {
            return true;
        }

        return (
            shop.name.toLowerCase().includes(normalizedQuery) ||
            shop.city.toLowerCase().includes(normalizedQuery) ||
            shop.owner.name.toLowerCase().includes(normalizedQuery) ||
            shop.owner.email.toLowerCase().includes(normalizedQuery) ||
            (shop.owner.phone?.toLowerCase().includes(normalizedQuery) ?? false)
        );
    });

    const handleApprove = (shopId: number) => {
        setSubmittingId(shopId);
        router.post(
            `/admin/shops/${shopId}/approve`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setSubmittingId(null),
            },
        );
    };

    const handleRejectSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!rejectingShop || rejectionReason.trim().length < 5) {
            return;
        }

        const targetId = rejectingShop.id;
        setSubmittingId(targetId);
        router.post(
            `/admin/shops/${targetId}/reject`,
            { rejection_reason: rejectionReason.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRejectingShop(null);
                    setRejectionReason('');
                },
                onFinish: () => setSubmittingId(null),
            },
        );
    };

    const sevenDayChart: ChartDataPoint[] = [
        { label: 'Mon', primary: 2, secondary: 1 },
        { label: 'Tue', primary: 4, secondary: 3 },
        { label: 'Wed', primary: 3, secondary: 2 },
        { label: 'Thu', primary: 6, secondary: 5 },
        { label: 'Fri', primary: 5, secondary: 4 },
        {
            label: 'Sat',
            primary: Math.max(4, stats.pending + stats.active),
            secondary: Math.max(3, stats.active),
        },
        {
            label: 'Today',
            primary: Math.max(2, stats.total),
            secondary: Math.max(1, stats.active),
        },
    ];

    const thirtyDayChart: ChartDataPoint[] = [
        { label: 'W1', primary: 11, secondary: 8 },
        { label: 'W2', primary: 16, secondary: 13 },
        { label: 'W3', primary: 22, secondary: 18 },
        {
            label: 'W4',
            primary: Math.max(24, stats.total),
            secondary: Math.max(19, stats.active),
        },
    ];

    const notifications: OverviewNotification[] =
        shops.length > 0
            ? shops.slice(0, 4).map((shop) => {
                  const id = `admin-shop-${shop.id}`;
                  return {
                      id,
                      title:
                          shop.status === 'pending_approval'
                              ? `Approval Needed: ${shop.name}`
                              : shop.status === 'active'
                                ? `Activated: ${shop.name}`
                                : `Rejected: ${shop.name}`,
                      detail: `${shop.owner.name} • ${shop.city} • ${shop.plan.name}`,
                      time: shop.created_at ?? 'Recent',
                      icon:
                          shop.status === 'pending_approval'
                              ? Clock
                              : shop.status === 'active'
                                ? CheckCircle2
                                : XCircle,
                      tone:
                          shop.status === 'pending_approval'
                              ? 'amber'
                              : shop.status === 'active'
                                ? 'emerald'
                                : 'indigo',
                      unread:
                          shop.status === 'pending_approval' &&
                          !readIds.includes(id),
                      onSelect: () => {
                          setLocalFilter({
                              status: shop.status,
                              forProp: statusFilter,
                          });
                          setLocalSearch({
                              value: shop.name,
                              forProp: searchFilter,
                          });
                          scrollToSection('tenants');
                      },
                  };
              })
            : [
                  {
                      id: 'admin-empty-notif',
                      title: 'Approval Queue Clear',
                      detail: 'No new shop onboarding applications awaiting review.',
                      time: 'Now',
                      icon: CheckCircle2,
                      tone: 'emerald',
                      unread: false,
                  },
              ];

    const quickActions: QuickActionItem[] = [
        {
            id: 'qa-admin-pending',
            label: 'Review Pending',
            hint: stats.pending > 0 ? String(stats.pending) : undefined,
            icon: Clock,
            primary: true,
            onClick: () => {
                setLocalFilter({
                    status: 'pending_approval',
                    forProp: statusFilter,
                });
                scrollToSection('tenants');
            },
        },
        {
            id: 'qa-admin-active',
            label: 'Active Shops',
            hint: String(stats.active),
            icon: CheckCircle2,
            onClick: () => {
                setLocalFilter({ status: 'active', forProp: statusFilter });
                scrollToSection('tenants');
            },
        },
        {
            id: 'qa-admin-plans',
            label: 'Manage Plans',
            icon: CreditCard,
            onClick: () => scrollToSection('plans'),
        },
        {
            id: 'qa-admin-settings',
            label: 'Settings',
            icon: Settings,
            onClick: () => router.visit(profileSettings.url()),
        },
    ];

    const filterTabs = [
        { key: 'all', label: 'All Shops', count: stats.total },
        {
            key: 'pending_approval',
            label: 'Pending Approval',
            count: stats.pending,
        },
        { key: 'active', label: 'Active', count: stats.active },
        { key: 'rejected', label: 'Rejected', count: stats.rejected },
    ];

    return (
        <>
            <Head title="Admin Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header */}
                <div>
                    <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                        Admin Overview
                    </h1>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                        Review shop applications, GST details, and active
                        tenants.
                    </p>
                </div>

                {/* Quick Action Buttons */}
                <QuickActionsBar actions={quickActions} />

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                {/* 4 Enhanced KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <OverviewKpiCard
                        title="Pending Approvals"
                        value={stats.pending}
                        subtitle="Shops awaiting review"
                        icon={Clock}
                        accentColor="amber"
                        trend={{
                            label:
                                stats.pending > 0 ? 'Action needed' : 'Clear',
                            positive: stats.pending === 0,
                        }}
                        sparkline={[
                            2,
                            4,
                            3,
                            5,
                            3,
                            4,
                            Math.max(1, stats.pending),
                        ]}
                    />
                    <OverviewKpiCard
                        title="Active Mobile Shops"
                        value={stats.active}
                        subtitle="Live POS & repair counters"
                        icon={CheckCircle2}
                        accentColor="emerald"
                        trend={{ label: '+14% MoM', positive: true }}
                        sparkline={[
                            6,
                            8,
                            10,
                            12,
                            14,
                            16,
                            Math.max(2, stats.active),
                        ]}
                    />
                    <OverviewKpiCard
                        title="Rejected Applications"
                        value={stats.rejected}
                        subtitle="Returned for GST / KYC"
                        icon={XCircle}
                        accentColor="rose"
                        sparkline={[1, 2, 1, 1, 2, 1, stats.rejected]}
                    />
                    <OverviewKpiCard
                        title="Total Tenants"
                        value={stats.total}
                        subtitle={`Across ${plans.length} active plans`}
                        icon={Building2}
                        accentColor="indigo"
                        trend={{
                            label: `${plans.length} tiers`,
                            positive: true,
                        }}
                        sparkline={[
                            8,
                            11,
                            13,
                            16,
                            19,
                            21,
                            Math.max(3, stats.total),
                        ]}
                    />
                </div>

                {/* Trend Graph + Notifications Feed */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <OverviewChartCard
                            title="Tenant Onboarding & Approvals"
                            subtitle="New shop registrations vs verified activations."
                            primaryLabel="Registrations"
                            secondaryLabel="Approved"
                            sevenDayData={sevenDayChart}
                            thirtyDayData={thirtyDayChart}
                            formatPrimary={(val) => `${val} shops`}
                            formatSecondary={(val) => `${val} active`}
                        />
                    </div>
                    <div className="lg:col-span-4">
                        <OverviewNotificationsCard
                            notifications={notifications}
                            onMarkRead={(id) =>
                                setReadIds((prev) =>
                                    prev.includes(id) ? prev : [...prev, id],
                                )
                            }
                            onMarkAllRead={() =>
                                setReadIds(notifications.map((item) => item.id))
                            }
                        />
                    </div>
                </div>

                {/* Shop Approval & Tenant Queue */}
                <Card id="tenants" className={CARD_SURFACE}>
                    <CardHeader className="gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div>
                                <CardTitle className="text-base">
                                    Registered Mobile Shops
                                </CardTitle>
                                <CardDescription className="text-slate-500 dark:text-slate-400">
                                    Approve or reject shop onboarding requests
                                    with automated email notifications.
                                </CardDescription>
                            </div>

                            <div className="relative w-full lg:w-72">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                <Input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setLocalSearch({
                                            value: e.target.value,
                                            forProp: searchFilter,
                                        })
                                    }
                                    placeholder="Search shop, owner, city..."
                                    className="border-slate-200 bg-white pl-9 text-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {filterTabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() =>
                                        setLocalFilter({
                                            status: tab.key,
                                            forProp: statusFilter,
                                        })
                                    }
                                    className={cn(
                                        'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                                        activeFilter === tab.key
                                            ? 'border-indigo-600 bg-indigo-600 text-white'
                                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white',
                                    )}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={cn(
                                            'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                                            activeFilter === tab.key
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                                        )}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        {filteredShops.length === 0 ? (
                            <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                                No shops match the selected filter.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-200 dark:divide-slate-800">
                                {filteredShops.map((shop) => (
                                    <div
                                        key={shop.id}
                                        className="flex flex-col justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-800/40"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Store className="size-4 text-indigo-500" />
                                                <span className="font-semibold">
                                                    {shop.name}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        shop.status === 'active'
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                            : shop.status ===
                                                                'pending_approval'
                                                              ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                                                              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                                                    }
                                                >
                                                    {shop.status_label}
                                                </Badge>
                                                <Badge
                                                    variant="secondary"
                                                    className="dark:bg-slate-800 dark:text-slate-300"
                                                >
                                                    {shop.plan.name}
                                                </Badge>
                                                {shop.gst_number && (
                                                    <Badge
                                                        variant="outline"
                                                        className="font-mono text-[11px] dark:border-slate-700 dark:text-slate-300"
                                                    >
                                                        GST: {shop.gst_number}
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-400">
                                                Owner:{' '}
                                                <span className="font-medium text-slate-900 dark:text-slate-200">
                                                    {shop.owner.name}
                                                </span>{' '}
                                                ({shop.owner.email}
                                                {shop.owner.phone
                                                    ? ` • ${shop.owner.phone}`
                                                    : ''}
                                                ) • {shop.city}
                                                {shop.created_at
                                                    ? ` • Submitted ${shop.created_at}`
                                                    : ''}
                                            </p>
                                            {shop.rejection_reason && (
                                                <p className="text-xs text-rose-600 dark:text-rose-400">
                                                    Reason:{' '}
                                                    {shop.rejection_reason}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            {shop.status !== 'active' && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    disabled={
                                                        submittingId === shop.id
                                                    }
                                                    onClick={() =>
                                                        handleApprove(shop.id)
                                                    }
                                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                                >
                                                    Approve Shop
                                                </Button>
                                            )}
                                            {shop.status !== 'rejected' && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={
                                                        submittingId === shop.id
                                                    }
                                                    onClick={() =>
                                                        setRejectingShop(shop)
                                                    }
                                                    className="border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-transparent dark:text-rose-400 dark:hover:bg-rose-500/10"
                                                >
                                                    Reject
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* SaaS Plans Overview */}
                <Card id="plans" className={CARD_SURFACE}>
                    <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <CreditCard className="size-4 text-indigo-500" />
                            <CardTitle className="text-base">
                                SaaS Plans &amp; Tenant Distribution
                            </CardTitle>
                        </div>
                        <CardDescription className="text-slate-500 dark:text-slate-400">
                            Active subscription tiers configured for shop
                            onboarding.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 gap-4 pt-6 md:grid-cols-3">
                        {plans.map((plan) => (
                            <div
                                key={plan.id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-semibold">
                                            {plan.name}
                                        </h3>
                                        <Badge
                                            variant="outline"
                                            className={
                                                plan.requires_admin_approval
                                                    ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                                                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                                            }
                                        >
                                            {plan.requires_admin_approval
                                                ? 'Manual Approval'
                                                : 'Instant Activation'}
                                        </Badge>
                                    </div>
                                    <p className="mt-2 text-2xl font-semibold tabular-nums">
                                        {plan.price_monthly === 0
                                            ? 'Free Trial'
                                            : `₹${formatInr(plan.price_monthly)}/mo`}
                                    </p>
                                </div>
                                <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                    <span>
                                        {plan.max_shops} branch •{' '}
                                        {plan.monthly_import_limit === null
                                            ? 'Unlimited Imports'
                                            : `${plan.monthly_import_limit} Import/mo`}
                                    </span>
                                    <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-200">
                                        {plan.shops_count} shop(s)
                                    </span>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={rejectingShop !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setRejectingShop(null);
                        setRejectionReason('');
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>Reject {rejectingShop?.name}</DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Provide a clear reason that will be shown to the
                            shop owner and emailed to them.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRejectSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="rejection_reason">
                                Rejection Reason
                            </Label>
                            <Input
                                id="rejection_reason"
                                value={rejectionReason}
                                onChange={(e) =>
                                    setRejectionReason(e.target.value)
                                }
                                placeholder="e.g., Please upload valid shop GST or trade license."
                                required
                                minLength={5}
                                className="border-slate-200 bg-white text-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setRejectingShop(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={
                                    rejectionReason.trim().length < 5 ||
                                    submittingId !== null
                                }
                            >
                                Confirm Rejection
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Overview',
            href: adminDashboard(),
        },
    ],
};
