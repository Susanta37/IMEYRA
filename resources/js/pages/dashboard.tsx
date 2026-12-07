import { Head, router, usePage } from '@inertiajs/react';
import {
    Barcode,
    CheckCheck,
    CheckCircle2,
    CreditCard,
    IndianRupee,
    MessageSquare,
    Search,
    Smartphone,
    Store,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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

const REPAIR_QUEUE: RepairJobItem[] = [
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

/**
 * Shop Counter Dashboard aligned visually and structurally with AdminDashboard,
 * featuring full light & dark mode support.
 */
export default function Dashboard() {
    const { auth, flash } = usePage().props;
    const currentShop = auth.currentShop;
    const shops = auth.shops ?? [];

    const [activeFilter, setActiveFilter] = useState<'all' | RepairStatus>(
        'all',
    );
    const [searchQuery, setSearchQuery] = useState('');

    const handleSwitchShop = (shopId: string) => {
        router.post(
            '/shops/switch',
            { shop_id: Number(shopId) },
            { preserveScroll: true },
        );
    };

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredJobs = REPAIR_QUEUE.filter((job) => {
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
        { key: 'all', label: 'All Jobs', count: REPAIR_QUEUE.length },
        {
            key: 'Diagnosing',
            label: 'Diagnosing',
            count: REPAIR_QUEUE.filter((j) => j.status === 'Diagnosing').length,
        },
        {
            key: 'Waiting for Parts',
            label: 'Waiting for Parts',
            count: REPAIR_QUEUE.filter((j) => j.status === 'Waiting for Parts')
                .length,
        },
        {
            key: 'Ready for Pickup',
            label: 'Ready for Pickup',
            count: REPAIR_QUEUE.filter((j) => j.status === 'Ready for Pickup')
                .length,
        },
    ];

    return (
        <>
            <Head title="Shop Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Page Header + Active Shop Controls */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                                {currentShop?.name ?? 'Shop Counter'} Overview
                            </h1>
                            {currentShop && (
                                <Badge
                                    variant="outline"
                                    className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                >
                                    <CheckCircle2 className="size-3" />
                                    Active Shop
                                </Badge>
                            )}
                        </div>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            {currentShop
                                ? `${currentShop.city} • Track IMEI stock, repair job cards, and GST counter collections.`
                                : 'Track IMEI stock, repair job cards, and GST counter collections.'}
                        </p>
                    </div>

                    {shops.length > 1 ? (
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
                    ) : (
                        <Badge
                            variant="outline"
                            className="w-fit border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                        >
                            GST &amp; IMEI Ledger Active
                        </Badge>
                    )}
                </div>

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                {/* 4 KPI Cards (Same Grid & Hierarchy as AdminDashboard) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Card className={CARD_SURFACE}>
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span>Today&apos;s Sales</span>
                                <IndianRupee className="size-4 text-emerald-500" />
                            </CardDescription>
                            <CardTitle className="text-3xl font-semibold tabular-nums">
                                ₹1,42,500
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                +18.4%
                            </span>{' '}
                            vs yesterday • 11 GST bills
                        </CardContent>
                    </Card>

                    <Card className={CARD_SURFACE}>
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span>Pending Repairs</span>
                                <Wrench className="size-4 text-amber-500" />
                            </CardDescription>
                            <CardTitle className="text-3xl font-semibold tabular-nums">
                                14
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-slate-500 dark:text-slate-400">
                            4 Ready for Pickup • Avg TAT 3.2h
                        </CardContent>
                    </Card>

                    <Card className={CARD_SURFACE}>
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span>Active IMEI Stock</span>
                                <Barcode className="size-4 text-indigo-500" />
                            </CardDescription>
                            <CardTitle className="text-3xl font-semibold tabular-nums">
                                318
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-slate-500 dark:text-slate-400">
                            264 Sealed Box • 54 Pre-owned KYC
                        </CardContent>
                    </Card>

                    <Card className={CARD_SURFACE}>
                        <CardHeader className="pb-2">
                            <CardDescription className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span>WhatsApp Alerts</span>
                                <MessageSquare className="size-4 text-sky-500" />
                            </CardDescription>
                            <CardTitle className="text-3xl font-semibold tabular-nums">
                                28
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-slate-500 dark:text-slate-400">
                            Invoices &amp; pickup OTPs delivered
                        </CardContent>
                    </Card>
                </div>

                {/* Main Repair Job Cards Queue (Same Structure as Registered Mobile Shops Card) */}
                <Card id="repairs" className={CARD_SURFACE}>
                    <CardHeader className="gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div>
                                <CardTitle className="text-base">
                                    Recent Repair Job Cards
                                </CardTitle>
                                <CardDescription className="text-slate-500 dark:text-slate-400">
                                    Track live service bench assignments, spare
                                    part deductions, and customer WhatsApp
                                    dispatches.
                                </CardDescription>
                            </div>

                            <div className="relative w-full lg:w-72">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                <Input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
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

                {/* Bottom 3-Column Operational Distribution (Matches SaaS Plans Card in AdminDashboard) */}
                <Card id="inventory" className={CARD_SURFACE}>
                    <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <Store className="size-4 text-indigo-500" />
                            <CardTitle className="text-base">
                                Stock &amp; Counter Settlement Breakdown
                            </CardTitle>
                        </div>
                        <CardDescription className="text-slate-500 dark:text-slate-400">
                            Real-time IMEI inventory health and split payment
                            collections for today.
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
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Shop Dashboard',
            href: dashboard(),
        },
    ],
};
