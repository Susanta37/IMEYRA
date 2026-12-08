import { Head, Link, router } from '@inertiajs/react';
import {
    CreditCard,
    Eye,
    FileText,
    IndianRupee,
    Plus,
    Printer,
    Search,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { OverviewKpiCard } from '@/components/dashboard/overview-kpi-card';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { index as posIndex } from '@/routes/pos';
import {
    index as posInvoicesIndex,
    show as showInvoiceRoute,
} from '@/routes/pos/invoices';
import type { InvoicePayload } from '@/types/pos';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface InvoicesPageProps {
    invoices: {
        data: InvoicePayload[];
        links: PaginationLink[];
        total: number;
    };
    stats: {
        total_invoices: number;
        today_sales: number;
        total_receivable: number;
    };
    filters: {
        search: string;
        payment_status: string;
        from_date: string;
        to_date: string;
    };
}

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount)}`;
}

const STATUS_BADGE_MAP: Record<InvoicePayload['payment_status'], string> = {
    paid: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    partial:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    unpaid: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
};

/**
 * Paginated GST Invoice & Sales History with instant Thermal/A4 reprint modal.
 */
export default function PosInvoices({
    invoices,
    stats,
    filters,
}: InvoicesPageProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [fromDate, setFromDate] = useState(filters.from_date);
    const [toDate, setToDate] = useState(filters.to_date);
    const [activeReceipt, setActiveReceipt] = useState<InvoicePayload | null>(
        null,
    );

    const applyFilters = (overrides: Partial<typeof filters>) => {
        const next = {
            search: searchText,
            payment_status: filters.payment_status,
            from_date: fromDate,
            to_date: toDate,
            ...overrides,
        };
        const query: Record<string, string> = {};
        if (next.search.trim() !== '') {
            query.search = next.search.trim();
        }
        if (next.payment_status !== 'all') {
            query.payment_status = next.payment_status;
        }
        if (next.from_date !== '') {
            query.from_date = next.from_date;
        }
        if (next.to_date !== '') {
            query.to_date = next.to_date;
        }

        router.get(
            posInvoicesIndex.url({ query }),
            {},
            { preserveScroll: true },
        );
    };

    const handleSearchSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        applyFilters({ search: searchText });
    };

    return (
        <>
            <Head title="Sales Invoices" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            GST Sales &amp; Invoices
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            Search bills by Invoice #, Customer phone, or sold
                            IMEI and reprint Thermal / A4 copies.
                        </p>
                    </div>

                    <Button
                        asChild
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        <Link href={posIndex.url()}>
                            <Plus className="mr-1.5 size-4" />
                            New POS Bill
                        </Link>
                    </Button>
                </div>

                {/* Summary KPIs */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <OverviewKpiCard
                        title="Today's Sales"
                        value={formatInr(stats.today_sales)}
                        subtitle="Gross counter billing today"
                        icon={IndianRupee}
                        accentColor="emerald"
                    />
                    <OverviewKpiCard
                        title="Total Invoices"
                        value={stats.total_invoices}
                        subtitle="Issued from this branch"
                        icon={FileText}
                        accentColor="indigo"
                    />
                    <OverviewKpiCard
                        title="Udhaar / Receivables"
                        value={formatInr(stats.total_receivable)}
                        subtitle="Outstanding partial & unpaid dues"
                        icon={Wallet}
                        accentColor="amber"
                    />
                </div>

                {/* Filters & Table */}
                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader className="gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex w-full items-center gap-2 lg:max-w-md"
                            >
                                <div className="relative flex-1">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        type="search"
                                        value={searchText}
                                        onChange={(e) =>
                                            setSearchText(e.target.value)
                                        }
                                        placeholder="Invoice #, customer phone, or IMEI..."
                                        className="border-slate-200 bg-white pl-9 dark:border-slate-800 dark:bg-slate-950"
                                    />
                                </div>
                                <Button type="submit" variant="outline">
                                    Search
                                </Button>
                            </form>

                            <div className="flex flex-wrap items-center gap-2">
                                <Input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) => {
                                        setFromDate(e.target.value);
                                        applyFilters({
                                            from_date: e.target.value,
                                        });
                                    }}
                                    className="h-9 w-36 text-xs"
                                />
                                <Input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => {
                                        setToDate(e.target.value);
                                        applyFilters({
                                            to_date: e.target.value,
                                        });
                                    }}
                                    className="h-9 w-36 text-xs"
                                />
                                <Select
                                    value={filters.payment_status}
                                    onValueChange={(value) =>
                                        applyFilters({ payment_status: value })
                                    }
                                >
                                    <SelectTrigger className="h-9 w-36 text-xs">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Statuses
                                        </SelectItem>
                                        <SelectItem value="paid">
                                            Paid
                                        </SelectItem>
                                        <SelectItem value="partial">
                                            Partial
                                        </SelectItem>
                                        <SelectItem value="unpaid">
                                            Unpaid
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        {invoices.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center text-sm text-slate-500">
                                <CreditCard className="size-8 text-slate-400" />
                                <p>No invoices match your filters.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950/60">
                                        <tr>
                                            <th className="px-5 py-3">
                                                Invoice #
                                            </th>
                                            <th className="px-4 py-3">
                                                Customer
                                            </th>
                                            <th className="px-4 py-3">
                                                Items &amp; IMEIs
                                            </th>
                                            <th className="px-4 py-3">
                                                Grand Total
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-5 py-3 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                        {invoices.data.map((invoice) => (
                                            <tr
                                                key={invoice.id}
                                                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                                                        {invoice.invoice_number}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {invoice.created_at}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="font-semibold">
                                                        {invoice.customer
                                                            ?.name ??
                                                            'Walk-in Customer'}
                                                    </div>
                                                    {invoice.customer
                                                        ?.phone && (
                                                        <div className="font-mono text-[11px] text-slate-500">
                                                            {
                                                                invoice.customer
                                                                    .phone
                                                            }
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="space-y-0.5">
                                                        {invoice.items
                                                            .slice(0, 2)
                                                            .map((item) => (
                                                                <p
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    className="truncate"
                                                                >
                                                                    {
                                                                        item.product_name
                                                                    }
                                                                    {item.imei_snapshot
                                                                        ? ` (${item.imei_snapshot})`
                                                                        : ` ×${item.quantity}`}
                                                                </p>
                                                            ))}
                                                        {invoice.items.length >
                                                            2 && (
                                                            <p className="text-[11px] text-slate-500">
                                                                +
                                                                {invoice.items
                                                                    .length -
                                                                    2}{' '}
                                                                more item(s)
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 tabular-nums">
                                                    <div className="font-bold">
                                                        {formatInr(
                                                            invoice.grand_total,
                                                        )}
                                                    </div>
                                                    {invoice.due_amount > 0 && (
                                                        <div className="text-[11px] font-medium text-amber-600">
                                                            Due:{' '}
                                                            {formatInr(
                                                                invoice.due_amount,
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            STATUS_BADGE_MAP[
                                                                invoice
                                                                    .payment_status
                                                            ]
                                                        }
                                                    >
                                                        {
                                                            invoice.payment_status_label
                                                        }
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setActiveReceipt(
                                                                    invoice,
                                                                )
                                                            }
                                                            className="h-7 px-2.5 text-xs"
                                                        >
                                                            <Printer className="mr-1 size-3" />
                                                            Reprint
                                                        </Button>
                                                        <Button
                                                            asChild
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-7 px-2.5 text-xs"
                                                        >
                                                            <Link
                                                                href={showInvoiceRoute.url(
                                                                    invoice.id,
                                                                )}
                                                            >
                                                                <Eye className="mr-1 size-3" />
                                                                View
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {invoices.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">
                            Showing {invoices.data.length} of {invoices.total}{' '}
                            invoices
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {invoices.links.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveScroll
                                        className={cn(
                                            'rounded-lg border px-2.5 py-1 text-xs font-medium',
                                            link.active
                                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
                                        )}
                                    >
                                        {link.label
                                            .replace('&laquo;', '«')
                                            .replace('&raquo;', '»')}
                                    </Link>
                                ) : null,
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ReceiptModal
                invoice={activeReceipt}
                open={activeReceipt !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setActiveReceipt(null);
                    }
                }}
            />
        </>
    );
}

PosInvoices.layout = {
    breadcrumbs: [
        {
            title: 'Sales Invoices',
            href: posInvoicesIndex(),
        },
    ],
};
