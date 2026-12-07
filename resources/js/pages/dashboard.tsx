import { Head, router, usePage } from '@inertiajs/react';
import {
    Barcode,
    CheckCheck,
    CreditCard,
    IndianRupee,
    MessageSquare,
    Plus,
    Receipt,
    Search,
    Send,
    ShieldAlert,
    Smartphone,
    Store,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

type RepairStatus = 'Diagnosing' | 'Waiting for Parts' | 'Ready for Pickup';

interface RepairJobItem {
    id: string;
    device: string;
    imeiLast4: string;
    customer: string;
    phone: string;
    issue: string;
    technician: string;
    status: RepairStatus;
    estimate: string;
    whatsappSent: boolean;
}

const INITIAL_REPAIR_QUEUE: RepairJobItem[] = [
    {
        id: '#JC-4092',
        device: 'iPhone 15 Pro (256GB)',
        imeiLast4: '8492',
        customer: 'Arjun Nair',
        phone: '+91 98450 ••812',
        issue: 'OLED Display Swap & TrueTone Sync',
        technician: 'Rahul K.',
        status: 'Ready for Pickup',
        estimate: '₹14,900',
        whatsappSent: true,
    },
    {
        id: '#JC-4091',
        device: 'Samsung Galaxy S24 Ultra',
        imeiLast4: '3107',
        customer: 'Sneha Kulkarni',
        phone: '+91 99001 ••421',
        issue: 'Charging IC & Sub-board Flex',
        technician: 'Amit M.',
        status: 'Waiting for Parts',
        estimate: '₹4,200',
        whatsappSent: true,
    },
    {
        id: '#JC-4090',
        device: 'OnePlus 12R 5G',
        imeiLast4: '6621',
        customer: 'Rohan Deshmukh',
        phone: '+91 97312 ••904',
        issue: 'Liquid Damage Ultrasonic Diag',
        technician: 'Vikram S.',
        status: 'Diagnosing',
        estimate: '₹1,500',
        whatsappSent: false,
    },
    {
        id: '#JC-4089',
        device: 'Google Pixel 8',
        imeiLast4: '1194',
        customer: 'Meera Iyer',
        phone: '+91 98862 ••115',
        issue: 'Original Battery Replacement',
        technician: 'Rahul K.',
        status: 'Ready for Pickup',
        estimate: '₹3,800',
        whatsappSent: true,
    },
];

const SHOP_CHART_7D: ChartDataPoint[] = [
    { label: 'Mon', primary: 88400, secondary: 11 },
    { label: 'Tue', primary: 102500, secondary: 14 },
    { label: 'Wed', primary: 95200, secondary: 12 },
    { label: 'Thu', primary: 118900, secondary: 16 },
    { label: 'Fri', primary: 126400, secondary: 18 },
    { label: 'Sat', primary: 154800, secondary: 21 },
    { label: 'Sun', primary: 142500, secondary: 19 },
];

const SHOP_CHART_30D: ChartDataPoint[] = [
    { label: 'W1', primary: 612000, secondary: 74 },
    { label: 'W2', primary: 685000, secondary: 82 },
    { label: 'W3', primary: 749000, secondary: 91 },
    { label: 'W4', primary: 828700, secondary: 111 },
];

const STATUS_BADGE_STYLES: Record<RepairStatus, string> = {
    Diagnosing:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    'Waiting for Parts':
        'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300',
    'Ready for Pickup':
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
};

const CARD_SURFACE =
    'border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50';

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
}

/**
 * Shop Counter Overview featuring KPI cards, quick actions, trend graph, and notifications.
 */
export default function Dashboard() {
    const { props, url } = usePage();
    const { auth, flash } = props;
    const currentShop = auth.currentShop;
    const shops = auth.shops ?? [];

    const [jobs, setJobs] = useState<RepairJobItem[]>(INITIAL_REPAIR_QUEUE);
    const [activeFilter, setActiveFilter] = useState<'all' | RepairStatus>(
        'all',
    );
    const queryString = url.includes('?') ? url.split('?')[1] : '';
    const urlQuery = new URLSearchParams(queryString).get('q') ?? '';
    const [localSearch, setLocalSearch] = useState<{
        value: string;
        forUrl: string;
    } | null>(null);
    const searchQuery =
        localSearch && localSearch.forUrl === urlQuery
            ? localSearch.value
            : urlQuery;

    const [jobDialogOpen, setJobDialogOpen] = useState(false);
    const [newDevice, setNewDevice] = useState('');
    const [newCustomer, setNewCustomer] = useState('');
    const [newIssue, setNewIssue] = useState('');
    const [newEstimate, setNewEstimate] = useState('');

    const [readIds, setReadIds] = useState<string[]>([]);

    const scrollToSection = (sectionId: string) => {
        document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const notifications: OverviewNotification[] = [
        {
            id: 'notif-pickup-4092',
            title: 'Job #JC-4092 Ready for Pickup',
            detail: 'iPhone 15 Pro for Arjun Nair passed QC & TrueTone calibration.',
            time: '6m ago',
            icon: Wrench,
            tone: 'emerald',
            unread: !readIds.includes('notif-pickup-4092'),
            onSelect: () => {
                setActiveFilter('Ready for Pickup');
                scrollToSection('repairs');
            },
        },
        {
            id: 'notif-imei-low',
            title: 'Low Spare Stock Alert',
            detail: 'iPhone 14 Pro OLED assemblies down to 2 units in bin B3.',
            time: '28m ago',
            icon: ShieldAlert,
            tone: 'amber',
            unread: !readIds.includes('notif-imei-low'),
            onSelect: () => scrollToSection('inventory'),
        },
        {
            id: 'notif-upi-settle',
            title: 'UPI Counter Batch Cleared',
            detail: '₹84,000 across 7 invoices reconciled to merchant settlement.',
            time: '1h ago',
            icon: IndianRupee,
            tone: 'indigo',
            unread: !readIds.includes('notif-upi-settle'),
            onSelect: () => scrollToSection('payments'),
        },
        {
            id: 'notif-wa-otp',
            title: 'WhatsApp Alerts Delivered',
            detail: '28 repair status updates and pickup OTPs acknowledged today.',
            time: '2h ago',
            icon: MessageSquare,
            tone: 'sky',
            unread: !readIds.includes('notif-wa-otp'),
        },
    ];

    const handleSwitchShop = (shopId: string) => {
        router.post(
            '/shops/switch',
            { shop_id: Number(shopId) },
            { preserveScroll: true },
        );
    };

    const handleCreateJob = (event: React.FormEvent) => {
        event.preventDefault();
        if (!newDevice.trim() || !newCustomer.trim()) {
            return;
        }

        const nextNumber = 4093 + (jobs.length - INITIAL_REPAIR_QUEUE.length);
        const formattedEstimate = newEstimate.trim()
            ? `₹${newEstimate.replace(/[^\d]/g, '') || '1,500'}`
            : '₹1,500';

        const created: RepairJobItem = {
            id: `#JC-${nextNumber}`,
            device: newDevice.trim(),
            imeiLast4: String(Math.floor(1000 + Math.random() * 9000)),
            customer: newCustomer.trim(),
            phone: '+91 98450 ••000',
            issue: newIssue.trim() || 'Diagnostic Inspection',
            technician: 'Rahul K.',
            status: 'Diagnosing',
            estimate: formattedEstimate,
            whatsappSent: false,
        };

        setJobs((prev) => [created, ...prev]);
        setJobDialogOpen(false);
        setNewDevice('');
        setNewCustomer('');
        setNewIssue('');
        setNewEstimate('');
        setActiveFilter('all');
        toast.success(`Repair job ${created.id} created.`);
        scrollToSection('repairs');
    };

    const quickActions: QuickActionItem[] = [
        {
            id: 'qa-new-job',
            label: 'New Repair Job',
            hint: '+ Job',
            icon: Plus,
            primary: true,
            onClick: () => setJobDialogOpen(true),
        },
        {
            id: 'qa-pos-bill',
            label: 'POS Checkout',
            icon: Receipt,
            onClick: () => {
                scrollToSection('payments');
                toast.info('Split UPI, EMI & Cash checkout ready.');
            },
        },
        {
            id: 'qa-imei-stock',
            label: 'IMEI Stock',
            icon: Barcode,
            onClick: () => scrollToSection('inventory'),
        },
        {
            id: 'qa-whatsapp-send',
            label: 'Send Pickup Alerts',
            icon: Send,
            onClick: () => {
                const readyCount = jobs.filter(
                    (j) => j.status === 'Ready for Pickup',
                ).length;
                toast.success(
                    `WhatsApp pickup alerts dispatched for ${readyCount} ready device(s).`,
                );
            },
        },
    ];

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredJobs = jobs.filter((job) => {
        const matchesStatus =
            activeFilter === 'all' || job.status === activeFilter;

        if (!matchesStatus) {
            return false;
        }

        if (normalizedQuery === '') {
            return true;
        }

        return (
            job.id.toLowerCase().includes(normalizedQuery) ||
            job.device.toLowerCase().includes(normalizedQuery) ||
            job.customer.toLowerCase().includes(normalizedQuery) ||
            job.imeiLast4.includes(normalizedQuery) ||
            job.issue.toLowerCase().includes(normalizedQuery)
        );
    });

    const filterTabs: {
        key: 'all' | RepairStatus;
        label: string;
        count: number;
    }[] = [
        { key: 'all', label: 'All Jobs', count: jobs.length },
        {
            key: 'Diagnosing',
            label: 'Diagnosing',
            count: jobs.filter((j) => j.status === 'Diagnosing').length,
        },
        {
            key: 'Waiting for Parts',
            label: 'Waiting for Parts',
            count: jobs.filter((j) => j.status === 'Waiting for Parts').length,
        },
        {
            key: 'Ready for Pickup',
            label: 'Ready for Pickup',
            count: jobs.filter((j) => j.status === 'Ready for Pickup').length,
        },
    ];

    return (
        <>
            <Head title="Shop Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header + Branch Selector */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            {currentShop?.name ?? 'Counter'} Overview
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            {currentShop
                                ? `${currentShop.city} • Repair queue, IMEI stock, and GST billing.`
                                : 'Repair queue, IMEI stock, and GST billing.'}
                        </p>
                    </div>

                    {shops.length > 1 && (
                        <div className="w-full sm:w-64">
                            <Select
                                value={
                                    currentShop ? String(currentShop.id) : ''
                                }
                                onValueChange={handleSwitchShop}
                            >
                                <SelectTrigger className="border-slate-200 bg-white text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                                    <SelectValue placeholder="Switch Shop Branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    {shops.map((shop) => (
                                        <SelectItem
                                            key={shop.id}
                                            value={String(shop.id)}
                                        >
                                            {shop.name} ({shop.city})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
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
                        title="Today's Sales"
                        value="₹1,42,500"
                        subtitle="11 GST counter bills"
                        icon={IndianRupee}
                        accentColor="emerald"
                        trend={{ label: '+18.4%', positive: true }}
                        sparkline={[88, 102, 95, 118, 126, 154, 142]}
                    />
                    <OverviewKpiCard
                        title="Active Repair Jobs"
                        value={jobs.length}
                        subtitle={`${jobs.filter((j) => j.status === 'Ready for Pickup').length} ready for pickup`}
                        icon={Wrench}
                        accentColor="amber"
                        trend={{ label: 'Avg 3.2h', positive: true }}
                        sparkline={[11, 14, 12, 16, 18, 15, jobs.length]}
                    />
                    <OverviewKpiCard
                        title="Active IMEI Stock"
                        value={318}
                        subtitle="264 Sealed • 54 Exchange"
                        icon={Barcode}
                        accentColor="indigo"
                        trend={{ label: '+12 units', positive: true }}
                        sparkline={[285, 294, 301, 298, 306, 312, 318]}
                    />
                    <OverviewKpiCard
                        title="WhatsApp Alerts"
                        value={28}
                        subtitle="Invoices & pickup OTPs"
                        icon={MessageSquare}
                        accentColor="sky"
                        trend={{ label: '99% sent', positive: true }}
                        sparkline={[18, 22, 19, 25, 24, 27, 28]}
                    />
                </div>

                {/* Trend Graph + Notifications Feed */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <OverviewChartCard
                            title="Revenue & Repair Volume"
                            subtitle="Daily counter collections vs completed service jobs."
                            primaryLabel="Revenue"
                            secondaryLabel="Jobs"
                            sevenDayData={SHOP_CHART_7D}
                            thirtyDayData={SHOP_CHART_30D}
                            formatPrimary={formatInr}
                            formatSecondary={(val) => `${val} jobs`}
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

                {/* Main Repair Job Cards Queue */}
                <Card id="repairs" className={CARD_SURFACE}>
                    <CardHeader className="gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div>
                                <CardTitle className="text-base">
                                    Recent Repair Job Cards
                                </CardTitle>
                                <CardDescription className="text-slate-500 dark:text-slate-400">
                                    Track service bench assignments, spare part
                                    deductions, and WhatsApp alerts.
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
                                            forUrl: urlQuery,
                                        })
                                    }
                                    placeholder="Search job ID, IMEI, customer..."
                                    className="border-slate-200 bg-white pl-9 text-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {filterTabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveFilter(tab.key)}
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
                        {filteredJobs.length === 0 ? (
                            <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                                No repair job cards match the selected filter.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-200 dark:divide-slate-800">
                                {filteredJobs.map((job) => (
                                    <div
                                        key={job.id}
                                        className="flex flex-col justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-800/40"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                                    {job.id}
                                                </span>
                                                <span className="font-semibold">
                                                    {job.device}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        STATUS_BADGE_STYLES[
                                                            job.status
                                                        ]
                                                    }
                                                >
                                                    {job.status}
                                                </Badge>
                                                <Badge
                                                    variant="secondary"
                                                    className="font-mono text-[11px] dark:bg-slate-800 dark:text-slate-300"
                                                >
                                                    IMEI ••••{job.imeiLast4}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-400">
                                                Customer:{' '}
                                                <span className="font-medium text-slate-900 dark:text-slate-200">
                                                    {job.customer}
                                                </span>{' '}
                                                ({job.phone}) • Tech:{' '}
                                                <span className="font-medium text-slate-900 dark:text-slate-200">
                                                    {job.technician}
                                                </span>{' '}
                                                • {job.issue}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-4">
                                            {job.whatsappSent && (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                    <CheckCheck className="size-3.5" />
                                                    WhatsApp Sent
                                                </span>
                                            )}
                                            <span className="text-sm font-semibold tabular-nums">
                                                {job.estimate}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Stock & Counter Settlement Breakdown */}
                <Card id="inventory" className={CARD_SURFACE}>
                    <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <Store className="size-4 text-indigo-500" />
                            <CardTitle className="text-base">
                                Stock &amp; Counter Settlement Breakdown
                            </CardTitle>
                        </div>
                        <CardDescription className="text-slate-500 dark:text-slate-400">
                            IMEI inventory health and split payment collections
                            for today.
                        </CardDescription>
                    </CardHeader>

                    <CardContent
                        id="payments"
                        className="grid grid-cols-1 gap-4 pt-6 md:grid-cols-3"
                    >
                        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="flex items-center gap-2 font-semibold">
                                        <Barcode className="size-4 text-indigo-500" />
                                        Sealed Box Stock
                                    </h3>
                                    <Badge
                                        variant="outline"
                                        className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                    >
                                        0 Mismatch
                                    </Badge>
                                </div>
                                <p className="mt-2 text-2xl font-semibold tabular-nums">
                                    264 Units
                                </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                <span>Apple • Samsung • OnePlus</span>
                                <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-200">
                                    ₹68.4L Value
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="flex items-center gap-2 font-semibold">
                                        <Smartphone className="size-4 text-amber-500" />
                                        Used &amp; Exchange KYC
                                    </h3>
                                    <Badge
                                        variant="outline"
                                        className="border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                                    >
                                        Aadhaar Verified
                                    </Badge>
                                </div>
                                <p className="mt-2 text-2xl font-semibold tabular-nums">
                                    54 Units
                                </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                <span>Avg Resale Margin</span>
                                <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                                    +16.8% Net
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="flex items-center gap-2 font-semibold">
                                        <CreditCard className="size-4 text-emerald-500" />
                                        Split Payment Mix
                                    </h3>
                                    <Badge
                                        variant="outline"
                                        className="border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                    >
                                        Today
                                    </Badge>
                                </div>
                                <p className="mt-2 text-2xl font-semibold tabular-nums">
                                    ₹1,42,500
                                </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                <span>UPI ₹84k • EMI ₹36k</span>
                                <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-200">
                                    Cash ₹22.5k
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Create Repair Job Dialog */}
            <Dialog open={jobDialogOpen} onOpenChange={setJobDialogOpen}>
                <DialogContent className="border-slate-200 bg-white text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>New Repair Job Card</DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Log a customer device intake directly onto the
                            service bench queue.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateJob} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="job_device">Device Model</Label>
                            <Input
                                id="job_device"
                                value={newDevice}
                                onChange={(e) => setNewDevice(e.target.value)}
                                placeholder="e.g., iPhone 14 Pro (128GB)"
                                required
                                className="border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="job_customer">
                                    Customer Name
                                </Label>
                                <Input
                                    id="job_customer"
                                    value={newCustomer}
                                    onChange={(e) =>
                                        setNewCustomer(e.target.value)
                                    }
                                    placeholder="e.g., Vikram Rao"
                                    required
                                    className="border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="job_estimate">
                                    Estimate (₹)
                                </Label>
                                <Input
                                    id="job_estimate"
                                    value={newEstimate}
                                    onChange={(e) =>
                                        setNewEstimate(e.target.value)
                                    }
                                    placeholder="e.g., 2500"
                                    className="border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="job_issue">
                                Issue / Service Notes
                            </Label>
                            <Input
                                id="job_issue"
                                value={newIssue}
                                onChange={(e) => setNewIssue(e.target.value)}
                                placeholder="e.g., Cracked display glass replacement"
                                className="border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setJobDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Create Job Card
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Overview',
            href: dashboard(),
        },
    ],
};
