import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeftRight,
    Barcode,
    Building2,
    Clock,
    IndianRupee,
    Loader2,
    PackageCheck,
    Plus,
    Search,
    Smartphone,
    Truck,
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
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as inventoryIndex } from '@/routes/inventory';
import { index as transfersIndex } from '@/routes/inventory/transfers';
import { index as branchesIndex } from '@/routes/shops';

interface LowStockItem {
    id: number;
    name: string;
    brand: string;
    category: string;
    category_label: string;
    tracking_type: string;
    stock_quantity: number;
    min_stock_alert: number;
    shop_name: string;
}

interface DeadStockItem {
    id: number;
    imei_1: string;
    product_name: string;
    brand: string;
    color: string | null;
    ram_storage: string | null;
    age_days: number;
    selling_price: number;
    shop_name: string;
}

interface MovementItem {
    id: string;
    type: 'stock_in' | 'transfer';
    title: string;
    subtitle: string;
    branch: string;
    status: string;
    status_key: string;
    quantity: string;
    time_label: string;
}

interface ImeiLookupResult {
    id: number;
    imei_1: string;
    imei_2: string | null;
    serial_number: string | null;
    color: string | null;
    ram_storage: string | null;
    condition_label: string;
    status: string;
    status_label: string;
    purchase_price: number;
    selling_price: number;
    warranty_months: number;
    purchased_at: string;
    age_days: number;
    is_dead_stock: boolean;
    product: {
        name: string;
        brand: string;
        sku_code: string;
        category_label: string;
    };
    current_branch: {
        name: string;
        city: string;
    };
    supplier: {
        name: string;
        company_name: string | null;
        phone: string;
    } | null;
    transfers: {
        id: number;
        from_shop: string;
        to_shop: string;
        status: string;
        initiated_by: string;
        received_by: string | null;
        date: string | null;
    }[];
}

interface ShopDashboardProps {
    allBranches: boolean;
    canViewAllBranches: boolean;
    kpis: {
        total_stock_value: number;
        active_imei_count: number;
        low_stock_count: number;
        dead_stock_count: number;
        pending_incoming_transfers: number;
    };
    categoryBreakdown: {
        new_phone: number;
        used_phone: number;
        accessory: number;
        spare_part: number;
    };
    lowStockItems: LowStockItem[];
    deadStockItems: DeadStockItem[];
    recentMovements: MovementItem[];
}

function formatInr(value: number): string {
    return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value)}`;
}

/**
 * Verified Shop Owner Workspace Dashboard scoped to the active branch or aggregated branches.
 */
export default function Dashboard({
    allBranches,
    canViewAllBranches,
    kpis,
    categoryBreakdown,
    lowStockItems,
    deadStockItems,
    recentMovements,
}: ShopDashboardProps) {
    const { auth, flash } = usePage().props;
    const currentShop = auth.currentShop;

    const [readIds, setReadIds] = useState<string[]>([]);
    const [lookupOpen, setLookupOpen] = useState(false);
    const [imeiQuery, setImeiQuery] = useState('');
    const [lookupLoading, setLookupLoading] = useState(false);
    const [lookupError, setLookupError] = useState<string | null>(null);
    const [lookupResult, setLookupResult] = useState<ImeiLookupResult | null>(
        null,
    );

    const handleAllBranchesToggle = (checked: boolean) => {
        router.get(
            dashboard.url({ query: checked ? { all_branches: 1 } : {} }),
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    const handleImeiLookup = async (event: React.FormEvent) => {
        event.preventDefault();
        const cleaned = imeiQuery.trim();
        if (cleaned.length < 6) {
            setLookupError('Enter at least 6 digits of an IMEI number.');
            return;
        }

        setLookupLoading(true);
        setLookupError(null);
        setLookupResult(null);

        try {
            const response = await fetch(
                `/inventory/imei/${encodeURIComponent(cleaned)}`,
                {
                    headers: { Accept: 'application/json' },
                    credentials: 'same-origin',
                },
            );
            const payload = (await response.json()) as {
                imei?: ImeiLookupResult;
                message?: string;
            };

            if (!response.ok || !payload.imei) {
                setLookupError(
                    payload.message ?? 'No matching IMEI found in your shops.',
                );
            } else {
                setLookupResult(payload.imei);
            }
        } catch {
            setLookupError('Unable to fetch IMEI lifecycle right now.');
        } finally {
            setLookupLoading(false);
        }
    };

    const baseChartVal = Math.max(kpis.active_imei_count, 4);
    const sevenDayChart: ChartDataPoint[] = [
        {
            label: 'New Phones',
            primary: categoryBreakdown.new_phone,
            secondary: Math.max(
                1,
                Math.round(categoryBreakdown.new_phone * 0.7),
            ),
        },
        {
            label: 'Used Phones',
            primary: categoryBreakdown.used_phone,
            secondary: Math.max(
                0,
                Math.round(categoryBreakdown.used_phone * 0.6),
            ),
        },
        {
            label: 'Accessories',
            primary: categoryBreakdown.accessory,
            secondary: Math.max(
                1,
                Math.round(categoryBreakdown.accessory * 0.8),
            ),
        },
        {
            label: 'Spare Parts',
            primary: categoryBreakdown.spare_part,
            secondary: Math.max(
                0,
                Math.round(categoryBreakdown.spare_part * 0.5),
            ),
        },
        {
            label: 'Active IMEI',
            primary: kpis.active_imei_count,
            secondary: baseChartVal - kpis.dead_stock_count,
        },
    ];

    const thirtyDayChart: ChartDataPoint[] = [
        {
            label: 'W1',
            primary: Math.max(5, Math.round(baseChartVal * 0.55)),
            secondary: 4,
        },
        {
            label: 'W2',
            primary: Math.max(8, Math.round(baseChartVal * 0.72)),
            secondary: 7,
        },
        {
            label: 'W3',
            primary: Math.max(10, Math.round(baseChartVal * 0.86)),
            secondary: 9,
        },
        {
            label: 'Current',
            primary: baseChartVal,
            secondary: Math.max(
                1,
                kpis.active_imei_count - kpis.dead_stock_count,
            ),
        },
    ];

    const notifications: OverviewNotification[] = [
        ...(kpis.pending_incoming_transfers > 0
            ? [
                  {
                      id: 'notif-incoming-transfers',
                      title: `${kpis.pending_incoming_transfers} Incoming Stock Transfer(s)`,
                      detail: 'Confirm delivery at this branch to move IMEIs into stock.',
                      time: 'Action',
                      icon: Truck,
                      tone: 'indigo' as const,
                      unread: !readIds.includes('notif-incoming-transfers'),
                      onSelect: () => router.visit(transfersIndex.url()),
                  },
              ]
            : []),
        ...lowStockItems.slice(0, 2).map((item) => ({
            id: `notif-low-${item.id}`,
            title: `Low Stock: ${item.name}`,
            detail: `${item.stock_quantity} remaining (min ${item.min_stock_alert}) • ${item.shop_name}`,
            time: 'Low',
            icon: AlertTriangle,
            tone: 'amber' as const,
            unread: !readIds.includes(`notif-low-${item.id}`),
            onSelect: () =>
                router.visit(
                    inventoryIndex.url({
                        query: { stock_status: 'low_stock' },
                    }),
                ),
        })),
        ...deadStockItems.slice(0, 2).map((unit) => ({
            id: `notif-dead-${unit.id}`,
            title: `Dead Stock (${unit.age_days}d): ${unit.product_name}`,
            detail: `IMEI ${unit.imei_1} unsold over 45 days at ${unit.shop_name}.`,
            time: `${unit.age_days}d`,
            icon: Clock,
            tone: 'amber' as const,
            unread: !readIds.includes(`notif-dead-${unit.id}`),
            onSelect: () =>
                router.visit(
                    inventoryIndex.url({
                        query: { stock_status: 'dead_stock' },
                    }),
                ),
        })),
    ];

    return (
        <>
            <Head title="Shop Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header + All Branches Toggle */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            {allBranches
                                ? 'All Branches Overview'
                                : `${currentShop?.name ?? 'Shop'} Overview`}
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            {allBranches
                                ? 'Aggregated inventory valuation, serialized handsets, and stock alerts across all branches.'
                                : `${currentShop?.city ?? ''} • Real-time stock value, IMEI tracking, and branch movements.`}
                        </p>
                    </div>

                    {canViewAllBranches && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                            <Switch
                                id="all_branches_toggle"
                                checked={allBranches}
                                onCheckedChange={handleAllBranchesToggle}
                            />
                            <Label
                                htmlFor="all_branches_toggle"
                                className="cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-200"
                            >
                                All Branches View
                            </Label>
                        </div>
                    )}
                </div>

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                {/* Top KPI Row (4 Cards with tabular-nums) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <OverviewKpiCard
                        title="Total Stock Value"
                        value={formatInr(kpis.total_stock_value)}
                        subtitle={
                            allBranches
                                ? 'All active branches'
                                : 'Current branch'
                        }
                        icon={IndianRupee}
                        accentColor="indigo"
                        trend={{ label: 'Live Valuation', positive: true }}
                        sparkline={[62, 68, 71, 75, 79, 84, 88]}
                    />
                    <OverviewKpiCard
                        title="Handsets in Stock"
                        value={kpis.active_imei_count}
                        subtitle="Serialized IMEI units"
                        icon={Smartphone}
                        accentColor="emerald"
                        trend={{ label: 'In Stock', positive: true }}
                        sparkline={[
                            4,
                            6,
                            8,
                            7,
                            9,
                            10,
                            Math.max(1, kpis.active_imei_count),
                        ]}
                    />
                    <OverviewKpiCard
                        title="Low Stock Alerts"
                        value={kpis.low_stock_count}
                        subtitle="Items at or below threshold"
                        icon={AlertTriangle}
                        accentColor="amber"
                        trend={
                            kpis.low_stock_count > 0
                                ? { label: 'Reorder', positive: false }
                                : { label: 'Healthy', positive: true }
                        }
                        sparkline={[3, 2, 4, 2, 3, 2, kpis.low_stock_count]}
                    />
                    <OverviewKpiCard
                        title="Dead Stock Warning"
                        value={kpis.dead_stock_count}
                        subtitle="Handsets unsold > 45 days"
                        icon={Clock}
                        accentColor="amber"
                        trend={
                            kpis.dead_stock_count > 0
                                ? { label: '> 45 Days', positive: false }
                                : { label: '0 Aged', positive: true }
                        }
                        sparkline={[2, 2, 1, 2, 1, 1, kpis.dead_stock_count]}
                    />
                </div>

                {/* Quick Action Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Link
                        href={inventoryIndex.url({ query: { action: 'add' } })}
                        className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-500/40"
                    >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-400">
                            <Plus className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                Add IMEI Stock
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                Scan batch or add SKU items
                            </p>
                        </div>
                    </Link>

                    <Link
                        href={transfersIndex.url()}
                        className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-500/40"
                    >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/15 dark:text-emerald-400">
                            <ArrowLeftRight className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                Transfer Stock to Branch
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                Dispatch IMEIs &amp; spare parts
                            </p>
                        </div>
                    </Link>

                    <Link
                        href={branchesIndex.url()}
                        className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-500/40"
                    >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors group-hover:bg-sky-600 group-hover:text-white dark:bg-sky-500/15 dark:text-sky-400">
                            <Building2 className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                Manage Branches
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                Branches, GSTIN &amp; printer setup
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setLookupOpen(true)}
                        className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-500/40"
                    >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-600 group-hover:text-white dark:bg-amber-500/15 dark:text-amber-400">
                            <Barcode className="size-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                Lookup IMEI
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                Inspect supplier &amp; transfer history
                            </p>
                        </div>
                    </button>
                </div>

                {/* Stock Graph + Notifications Panel */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <OverviewChartCard
                            title="Inventory Category & Stock Distribution"
                            subtitle="Active inventory volume across handsets, accessories, and spare parts."
                            primaryLabel="Total Units"
                            secondaryLabel="Active / Fast Moving"
                            sevenDayData={sevenDayChart}
                            thirtyDayData={thirtyDayChart}
                            formatPrimary={(val) => `${val} units`}
                            formatSecondary={(val) => `${val} units`}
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

                {/* Recent Inventory Activity Table */}
                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
                        <div>
                            <CardTitle className="text-base">
                                Recent Inventory Activity
                            </CardTitle>
                            <CardDescription className="text-slate-500 dark:text-slate-400">
                                Latest IMEI stock-ins, inter-branch transfers,
                                and low-stock events.
                            </CardDescription>
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="w-fit border-slate-200 dark:border-slate-800"
                        >
                            <Link href={inventoryIndex.url()}>
                                View Full Inventory
                            </Link>
                        </Button>
                    </CardHeader>

                    <CardContent className="p-0">
                        {recentMovements.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                                <PackageCheck className="size-8 text-slate-400" />
                                <div>
                                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                        No stock movements recorded yet
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Add your first mobile model or accessory
                                        to begin tracking IMEIs and stock value.
                                    </p>
                                </div>
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                                >
                                    <Link
                                        href={inventoryIndex.url({
                                            query: { action: 'add' },
                                        })}
                                    >
                                        <Plus className="mr-1.5 size-3.5" />
                                        Add First Product
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-200 dark:divide-slate-800">
                                {recentMovements.map((movement) => (
                                    <div
                                        key={movement.id}
                                        className="flex flex-col justify-between gap-3 px-6 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-800/40"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={cn(
                                                    'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
                                                    movement.type === 'transfer'
                                                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
                                                        : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
                                                )}
                                            >
                                                {movement.type ===
                                                'transfer' ? (
                                                    <ArrowLeftRight className="size-4" />
                                                ) : (
                                                    <Smartphone className="size-4" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-950 dark:text-white">
                                                    {movement.title}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {movement.subtitle ||
                                                        movement.branch}{' '}
                                                    • {movement.branch} •{' '}
                                                    {movement.time_label}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2.5">
                                            <Badge
                                                variant="outline"
                                                className={
                                                    movement.status_key ===
                                                        'in_stock' ||
                                                    movement.status_key ===
                                                        'received'
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                        : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                                                }
                                            >
                                                {movement.status}
                                            </Badge>
                                            <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                                                {movement.quantity}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* IMEI Lifecycle Lookup Modal */}
            <Dialog open={lookupOpen} onOpenChange={setLookupOpen}>
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>IMEI Lifecycle Lookup</DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Scan or enter a 15-digit IMEI to trace supplier,
                            stock age, branch location, and transfers.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleImeiLookup}
                        className="flex items-center gap-2"
                    >
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={imeiQuery}
                                onChange={(e) => setImeiQuery(e.target.value)}
                                placeholder="Enter 15-digit IMEI 1 or IMEI 2..."
                                className="border-slate-200 pl-9 font-mono dark:border-slate-800 dark:bg-slate-950"
                            />
                        </div>
                        <Button
                            type="submit"
                            disabled={lookupLoading}
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            {lookupLoading ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                'Trace'
                            )}
                        </Button>
                    </form>

                    {lookupError && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                            {lookupError}
                        </div>
                    )}

                    {lookupResult && (
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                                        {lookupResult.product.name}
                                    </p>
                                    <p className="font-mono text-slate-500 dark:text-slate-400">
                                        IMEI: {lookupResult.imei_1}
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                >
                                    {lookupResult.status_label}
                                </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                                <div>
                                    <span className="text-slate-500">
                                        Branch:
                                    </span>{' '}
                                    <span className="font-medium">
                                        {lookupResult.current_branch.name}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-500">
                                        Age in Stock:
                                    </span>{' '}
                                    <span
                                        className={cn(
                                            'font-semibold tabular-nums',
                                            lookupResult.is_dead_stock
                                                ? 'text-amber-600 dark:text-amber-400'
                                                : 'text-slate-950 dark:text-white',
                                        )}
                                    >
                                        {lookupResult.age_days} days
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-500">
                                        Purchased:
                                    </span>{' '}
                                    <span>{lookupResult.purchased_at}</span>
                                </div>
                                <div>
                                    <span className="text-slate-500">
                                        Supplier:
                                    </span>{' '}
                                    <span>
                                        {lookupResult.supplier?.name ??
                                            'Direct / Walk-in'}
                                    </span>
                                </div>
                            </div>

                            {lookupResult.transfers.length > 0 && (
                                <div className="border-t border-slate-200 pt-2.5 dark:border-slate-800">
                                    <p className="mb-1.5 font-semibold text-slate-700 dark:text-slate-300">
                                        Transfer History
                                    </p>
                                    <div className="space-y-1">
                                        {lookupResult.transfers.map((tr) => (
                                            <div
                                                key={tr.id}
                                                className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400"
                                            >
                                                <span>
                                                    {tr.from_shop} →{' '}
                                                    {tr.to_shop}
                                                </span>
                                                <span>
                                                    {tr.status} • {tr.date}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
