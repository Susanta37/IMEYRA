import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Building2,
    Mail,
    MapPin,
    Pencil,
    Phone,
    Plus,
    Search,
    Trash2,
    Truck,
    Users,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { OverviewKpiCard } from '@/components/dashboard/overview-kpi-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
    destroy as destroySupplierRoute,
    index as suppliersIndex,
    store as storeSupplierRoute,
    update as updateSupplierRoute,
} from '@/routes/suppliers';

interface SupplierRow {
    id: number;
    name: string;
    company_name: string | null;
    phone: string;
    email: string | null;
    gst_number: string | null;
    supplier_type:
        | 'distributor'
        | 'wholesaler'
        | 'spare_parts'
        | 'used_phone_dealer';
    supplier_type_label: string;
    city: string | null;
    address: string | null;
    opening_balance: number;
    notes: string | null;
    is_active: boolean;
    imei_units_count: number;
    total_stock_ins: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface SuppliersPageProps {
    suppliers: {
        data: SupplierRow[];
        links: PaginationLink[];
        total: number;
    };
    stats: {
        total: number;
        distributors: number;
        spare_parts: number;
        wholesalers: number;
        used_dealers: number;
    };
    filters: {
        search: string;
        supplier_type: string;
    };
}

const SUPPLIER_TABS = [
    { key: 'all', label: 'All' },
    { key: 'distributor', label: 'Distributor' },
    { key: 'wholesaler', label: 'Wholesaler' },
    { key: 'spare_parts', label: 'Spare Parts' },
    { key: 'used_phone_dealer', label: 'Used Phone Dealer' },
] as const;

const TYPE_BADGE_MAP: Record<SupplierRow['supplier_type'], string> = {
    distributor:
        'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
    wholesaler:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    spare_parts:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
    used_phone_dealer:
        'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
};

/**
 * Dedicated Supplier Management module scoped to the active shop branch.
 */
export default function SuppliersIndex({
    suppliers,
    stats,
    filters,
}: SuppliersPageProps) {
    const { flash } = usePage().props;
    const [searchText, setSearchText] = useState(filters.search);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<SupplierRow | null>(
        null,
    );
    const [deletingSupplier, setDeletingSupplier] =
        useState<SupplierRow | null>(null);

    const form = useForm<{
        name: string;
        company_name: string;
        phone: string;
        email: string;
        gst_number: string;
        supplier_type: string;
        city: string;
        address: string;
        opening_balance: string;
        notes: string;
        is_active: boolean;
    }>({
        name: '',
        company_name: '',
        phone: '',
        email: '',
        gst_number: '',
        supplier_type: 'wholesaler',
        city: '',
        address: '',
        opening_balance: '0',
        notes: '',
        is_active: true,
    });

    const applyFilter = (overrides: Partial<typeof filters>) => {
        const next = { ...filters, ...overrides };
        const query: Record<string, string> = {};
        if (next.search.trim() !== '') {
            query.search = next.search.trim();
        }
        if (next.supplier_type !== 'all') {
            query.supplier_type = next.supplier_type;
        }
        router.get(suppliersIndex.url({ query }), {}, { preserveScroll: true });
    };

    const handleSearchSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        applyFilter({ search: searchText });
    };

    const openCreateDrawer = () => {
        setEditingSupplier(null);
        form.clearErrors();
        form.setData({
            name: '',
            company_name: '',
            phone: '',
            email: '',
            gst_number: '',
            supplier_type: 'wholesaler',
            city: '',
            address: '',
            opening_balance: '0',
            notes: '',
            is_active: true,
        });
        setDrawerOpen(true);
    };

    const openEditDrawer = (supplier: SupplierRow) => {
        setEditingSupplier(supplier);
        form.clearErrors();
        form.setData({
            name: supplier.name,
            company_name: supplier.company_name ?? '',
            phone: supplier.phone,
            email: supplier.email ?? '',
            gst_number: supplier.gst_number ?? '',
            supplier_type: supplier.supplier_type,
            city: supplier.city ?? '',
            address: supplier.address ?? '',
            opening_balance: String(supplier.opening_balance),
            notes: supplier.notes ?? '',
            is_active: supplier.is_active,
        });
        setDrawerOpen(true);
    };

    const handleFormSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (editingSupplier) {
            form.patch(updateSupplierRoute.url(editingSupplier.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setDrawerOpen(false);
                    setEditingSupplier(null);
                },
            });
            return;
        }

        form.post(storeSupplierRoute.url(), {
            preserveScroll: true,
            onSuccess: () => {
                setDrawerOpen(false);
                form.reset();
            },
        });
    };

    const handleToggleActive = (supplier: SupplierRow, checked: boolean) => {
        router.patch(
            updateSupplierRoute.url(supplier.id),
            { is_active: checked },
            { preserveScroll: true },
        );
    };

    const handleConfirmDelete = () => {
        if (!deletingSupplier) {
            return;
        }

        router.delete(destroySupplierRoute.url(deletingSupplier.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingSupplier(null),
        });
    };

    return (
        <>
            <Head title="Suppliers" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Top Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            Suppliers &amp; Distributors
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            Manage wholesale handset distributors, spare parts
                            vendors, and purchase invoices for this branch.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={openCreateDrawer}
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        <Plus className="mr-1.5 size-4" />
                        Add Supplier
                    </Button>
                </div>

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                {/* 3 KPI Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <OverviewKpiCard
                        title="Total Suppliers"
                        value={stats.total}
                        subtitle="Registered for active branch"
                        icon={Users}
                        accentColor="indigo"
                    />
                    <OverviewKpiCard
                        title="Handset Distributors"
                        value={stats.distributors}
                        subtitle={`${stats.wholesalers} wholesalers • ${stats.used_dealers} used dealers`}
                        icon={Truck}
                        accentColor="emerald"
                    />
                    <OverviewKpiCard
                        title="Spare Parts Vendors"
                        value={stats.spare_parts}
                        subtitle="OEM & aftermarket displays / batteries"
                        icon={Wrench}
                        accentColor="amber"
                    />
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap gap-2">
                    {SUPPLIER_TABS.map((tab) => {
                        const active = filters.supplier_type === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() =>
                                    applyFilter({ supplier_type: tab.key })
                                }
                                className={cn(
                                    'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                                    active
                                        ? 'border-indigo-600 bg-indigo-600 text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
                                )}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Search & Table Card */}
                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex w-full items-center gap-2 sm:max-w-md"
                        >
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type="search"
                                    value={searchText}
                                    onChange={(e) =>
                                        setSearchText(e.target.value)
                                    }
                                    placeholder="Search name, company, phone, or GSTIN..."
                                    className="border-slate-200 bg-white pl-9 dark:border-slate-800 dark:bg-slate-950"
                                />
                            </div>
                            <Button
                                type="submit"
                                variant="outline"
                                className="border-slate-200 dark:border-slate-800"
                            >
                                Search
                            </Button>
                        </form>
                    </CardHeader>

                    <CardContent className="p-0">
                        {suppliers.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                                <Truck className="size-8 text-slate-400" />
                                <div>
                                    <p className="text-sm font-semibold">
                                        No suppliers found
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Add your first distributor or vendor to
                                        attach purchase bills to stock.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={openCreateDrawer}
                                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                                >
                                    <Plus className="mr-1.5 size-3.5" />
                                    Add Supplier
                                </Button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                                        <tr>
                                            <th className="px-5 py-3">
                                                Supplier &amp; Company
                                            </th>
                                            <th className="px-4 py-3">Type</th>
                                            <th className="px-4 py-3">
                                                Contact
                                            </th>
                                            <th className="px-4 py-3">GSTIN</th>
                                            <th className="px-4 py-3">City</th>
                                            <th className="px-4 py-3">
                                                Stock-Ins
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
                                        {suppliers.data.map((supplier) => (
                                            <tr
                                                key={supplier.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="font-semibold text-slate-950 dark:text-white">
                                                        {supplier.company_name ??
                                                            supplier.name}
                                                    </div>
                                                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                                                        <Building2 className="size-3" />
                                                        {supplier.name}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            TYPE_BADGE_MAP[
                                                                supplier
                                                                    .supplier_type
                                                            ]
                                                        }
                                                    >
                                                        {
                                                            supplier.supplier_type_label
                                                        }
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-1.5 font-mono">
                                                        <Phone className="size-3 text-slate-400" />
                                                        {supplier.phone}
                                                    </div>
                                                    {supplier.email && (
                                                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                                                            <Mail className="size-3" />
                                                            {supplier.email}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 font-mono text-[11px]">
                                                    {supplier.gst_number ?? '—'}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {supplier.city ? (
                                                        <span className="inline-flex items-center gap-1">
                                                            <MapPin className="size-3 text-slate-400" />
                                                            {supplier.city}
                                                        </span>
                                                    ) : (
                                                        '—'
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold tabular-nums">
                                                    {supplier.total_stock_ins}{' '}
                                                    units
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Switch
                                                        checked={
                                                            supplier.is_active
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            handleToggleActive(
                                                                supplier,
                                                                checked,
                                                            )
                                                        }
                                                        aria-label={`Toggle ${supplier.name} active`}
                                                    />
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                openEditDrawer(
                                                                    supplier,
                                                                )
                                                            }
                                                            className="h-7 px-2.5 text-xs"
                                                        >
                                                            <Pencil className="mr-1 size-3" />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setDeletingSupplier(
                                                                    supplier,
                                                                )
                                                            }
                                                            className="h-7 border-rose-200 px-2 text-xs text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                                        >
                                                            <Trash2 className="size-3" />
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

                {/* Pagination */}
                {suppliers.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Showing {suppliers.data.length} of {suppliers.total}{' '}
                            suppliers
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {suppliers.links.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveScroll
                                        className={cn(
                                            'rounded-lg border px-2.5 py-1 text-xs font-medium',
                                            link.active
                                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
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

            {/* Add / Edit Supplier Slide-Over Drawer */}
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                <SheetContent
                    side="right"
                    className="w-full overflow-y-auto border-slate-200 bg-white p-0 text-slate-950 sm:max-w-xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
                >
                    <SheetHeader className="border-b border-slate-200 p-5 dark:border-slate-800">
                        <SheetTitle>
                            {editingSupplier
                                ? `Edit Supplier — ${editingSupplier.name}`
                                : 'Add New Supplier'}
                        </SheetTitle>
                        <SheetDescription className="text-slate-500 dark:text-slate-400">
                            Store distributor, wholesaler, or spare-parts vendor
                            details for stock tracking.
                        </SheetDescription>
                    </SheetHeader>

                    <form onSubmit={handleFormSubmit} className="space-y-4 p-5">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_name">Contact Name *</Label>
                                <Input
                                    id="sup_name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    placeholder="e.g., Suresh Mehta"
                                    required
                                />
                                {form.errors.name && (
                                    <p className="text-xs text-rose-600">
                                        {form.errors.name}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_company">
                                    Company Name
                                </Label>
                                <Input
                                    id="sup_company"
                                    value={form.data.company_name}
                                    onChange={(e) =>
                                        form.setData(
                                            'company_name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g., Metro Telecom Pvt Ltd"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_phone">
                                    Mobile Number *
                                </Label>
                                <div className="flex">
                                    <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                                        +91
                                    </span>
                                    <Input
                                        id="sup_phone"
                                        value={form.data.phone}
                                        onChange={(e) =>
                                            form.setData(
                                                'phone',
                                                e.target.value
                                                    .replace(/\D/g, '')
                                                    .slice(0, 10),
                                            )
                                        }
                                        placeholder="9845012345"
                                        className="rounded-l-none font-mono"
                                        required
                                    />
                                </div>
                                {form.errors.phone && (
                                    <p className="text-xs text-rose-600">
                                        {form.errors.phone}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_email">Email</Label>
                                <Input
                                    id="sup_email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    placeholder="orders@metrotelecom.in"
                                />
                                {form.errors.email && (
                                    <p className="text-xs text-rose-600">
                                        {form.errors.email}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Supplier Type *</Label>
                                <Select
                                    value={form.data.supplier_type}
                                    onValueChange={(value) =>
                                        form.setData('supplier_type', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="distributor">
                                            Distributor
                                        </SelectItem>
                                        <SelectItem value="wholesaler">
                                            Wholesaler
                                        </SelectItem>
                                        <SelectItem value="spare_parts">
                                            Spare Parts
                                        </SelectItem>
                                        <SelectItem value="used_phone_dealer">
                                            Used Phone Dealer
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="sup_gst">
                                        15-Digit GSTIN
                                    </Label>
                                    <span className="text-[11px] text-slate-400 tabular-nums">
                                        {form.data.gst_number.length}/15
                                    </span>
                                </div>
                                <Input
                                    id="sup_gst"
                                    value={form.data.gst_number}
                                    onChange={(e) =>
                                        form.setData(
                                            'gst_number',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    maxLength={15}
                                    placeholder="29ABCDE1234F1Z5"
                                    className="font-mono uppercase"
                                />
                                {form.errors.gst_number && (
                                    <p className="text-xs text-rose-600">
                                        {form.errors.gst_number}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_city">City</Label>
                                <Input
                                    id="sup_city"
                                    value={form.data.city}
                                    onChange={(e) =>
                                        form.setData('city', e.target.value)
                                    }
                                    placeholder="Bengaluru"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_balance">
                                    Opening Balance (₹)
                                </Label>
                                <Input
                                    id="sup_balance"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.data.opening_balance}
                                    onChange={(e) =>
                                        form.setData(
                                            'opening_balance',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="sup_address">Address</Label>
                            <Textarea
                                id="sup_address"
                                rows={2}
                                value={form.data.address}
                                onChange={(e) =>
                                    form.setData('address', e.target.value)
                                }
                                placeholder="SP Road Complex, Ground Floor"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="sup_notes">Notes</Label>
                            <Textarea
                                id="sup_notes"
                                rows={2}
                                value={form.data.notes}
                                onChange={(e) =>
                                    form.setData('notes', e.target.value)
                                }
                                placeholder="Credit days, RMA return terms..."
                            />
                        </div>

                        <SheetFooter className="border-t border-slate-200 pt-4 dark:border-slate-800">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDrawerOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                {editingSupplier
                                    ? 'Save Changes'
                                    : 'Create Supplier'}
                            </Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deletingSupplier !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeletingSupplier(null);
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>
                            Delete {deletingSupplier?.name}?
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Existing IMEI units and stock movement logs will be
                            preserved safely with no linked supplier.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingSupplier(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDelete}
                        >
                            Delete Supplier
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

SuppliersIndex.layout = {
    breadcrumbs: [
        {
            title: 'Suppliers',
            href: suppliersIndex(),
        },
    ],
};
