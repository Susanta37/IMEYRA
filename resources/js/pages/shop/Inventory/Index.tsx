import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Barcode,
    CheckCircle2,
    Clock,
    Package,
    Plus,
    ScanLine,
    Search,
    Smartphone,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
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
import { cn } from '@/lib/utils';
import { index as inventoryIndex } from '@/routes/inventory';
import {
    addStock as addStockRoute,
    store as storeProductRoute,
} from '@/routes/inventory/products';
import { store as storeTransferRoute } from '@/routes/inventory/transfers';

interface ImeiUnitRow {
    id: number;
    imei_1: string;
    imei_2: string | null;
    serial_number: string | null;
    color: string | null;
    ram_storage: string | null;
    condition: string;
    condition_label: string;
    purchase_price: number;
    selling_price: number;
    warranty_months: number;
    status: string;
    status_label: string;
    purchased_at: string;
    age_days: number;
    is_dead_stock: boolean;
    supplier_name: string | null;
}

interface ProductRow {
    id: number;
    name: string;
    brand: string;
    model_number: string | null;
    category: 'new_phone' | 'used_phone' | 'accessory' | 'spare_part';
    category_label: string;
    tracking_type: 'imei' | 'sku';
    sku_code: string;
    hsn_code: string | null;
    gst_rate: number;
    purchase_price: number;
    selling_price: number;
    min_stock_alert: number;
    stock_quantity: number;
    is_low_stock: boolean;
    dead_units_count: number;
    is_active: boolean;
    imei_units: ImeiUnitRow[];
}

interface SupplierOption {
    id: number;
    name: string;
    company_name: string | null;
    phone: string;
}

interface BranchOption {
    id: number;
    name: string;
    city: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface InventoryPageProps {
    products: {
        data: ProductRow[];
        links: PaginationLink[];
        total: number;
    };
    brands: string[];
    suppliers: SupplierOption[];
    otherBranches: BranchOption[];
    categoryCounts: {
        all: number;
        new_phone: number;
        used_phone: number;
        accessory: number;
        spare_part: number;
    };
    filters: {
        search: string;
        category: string;
        brand: string;
        tracking: string;
        stock_status: string;
    };
}

interface DraftImeiUnit {
    imei_1: string;
    imei_2: string;
    color: string;
    ram_storage: string;
    condition: string;
    warranty_months: number;
}

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
}

const CATEGORY_TABS = [
    { key: 'all', label: 'All Items' },
    { key: 'new_phone', label: 'New Phones (IMEI)' },
    { key: 'used_phone', label: 'Used Phones (IMEI)' },
    { key: 'accessory', label: 'Accessories (SKU)' },
    { key: 'spare_part', label: 'Spare Parts (SKU)' },
] as const;

/**
 * Complete Mobile Shop Inventory Screen with bulk IMEI scanner entry and transfer modal.
 */
export default function InventoryIndex({
    products,
    brands,
    suppliers,
    otherBranches,
    categoryCounts,
    filters,
}: InventoryPageProps) {
    const { props, url } = usePage();
    const { flash } = props;
    const [searchText, setSearchText] = useState(filters.search);
    const [addDrawerOpen, setAddDrawerOpen] = useState(
        url.includes('action=add'),
    );
    const [selectedProductForImeis, setSelectedProductForImeis] =
        useState<ProductRow | null>(null);
    const [addStockProduct, setAddStockProduct] = useState<ProductRow | null>(
        null,
    );
    const [transferringUnit, setTransferringUnit] = useState<{
        unit: ImeiUnitRow;
        productName: string;
    } | null>(null);
    const [transferBranchId, setTransferBranchId] = useState<string>(
        otherBranches[0] ? String(otherBranches[0].id) : '',
    );
    const [transferNotes, setTransferNotes] = useState('');
    const [transferSubmitting, setTransferSubmitting] = useState(false);

    // Draft scanner state inside Add Product drawer
    const [scanInput, setScanInput] = useState('');
    const [scanColor, setScanColor] = useState('Natural Titanium');
    const [scanRamStorage, setScanRamStorage] = useState('8GB / 256GB');
    const [scanCondition, setScanCondition] = useState('brand_new');
    const [scanError, setScanError] = useState<string | null>(null);

    const productForm = useForm<{
        name: string;
        brand: string;
        model_number: string;
        category: string;
        tracking_type: 'imei' | 'sku';
        sku_code: string;
        hsn_code: string;
        gst_rate: string;
        purchase_price: string;
        selling_price: string;
        min_stock_alert: string;
        stock_quantity: string;
        supplier_id: string;
        imei_units: DraftImeiUnit[];
    }>({
        name: '',
        brand: '',
        model_number: '',
        category: 'new_phone',
        tracking_type: 'imei',
        sku_code: '',
        hsn_code: '85171300',
        gst_rate: '18',
        purchase_price: '',
        selling_price: '',
        min_stock_alert: '3',
        stock_quantity: '10',
        supplier_id: '',
        imei_units: [],
    });

    // Add stock to existing product form
    const [restockScanInput, setRestockScanInput] = useState('');
    const [restockColor, setRestockColor] = useState('Obsidian Black');
    const [restockRamStorage, setRestockRamStorage] = useState('8GB / 128GB');
    const [restockCondition, setRestockCondition] = useState('brand_new');
    const [restockScanError, setRestockScanError] = useState<string | null>(
        null,
    );

    const restockForm = useForm<{
        quantity: string;
        supplier_id: string;
        imei_units: DraftImeiUnit[];
    }>({
        quantity: '5',
        supplier_id: '',
        imei_units: [],
    });

    const applyFilter = (overrides: Partial<typeof filters>) => {
        const next = { ...filters, ...overrides };
        const query: Record<string, string> = {};
        if (next.search.trim() !== '') {
            query.search = next.search.trim();
        }
        if (next.category !== 'all') {
            query.category = next.category;
        }
        if (next.brand !== 'all') {
            query.brand = next.brand;
        }
        if (next.tracking !== 'all') {
            query.tracking = next.tracking;
        }
        if (next.stock_status !== 'all') {
            query.stock_status = next.stock_status;
        }

        router.get(inventoryIndex.url({ query }), {}, { preserveScroll: true });
    };

    const handleSearchSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        applyFilter({ search: searchText });
    };

    const handleAppendImei = (rawValue: string, mode: 'create' | 'restock') => {
        const digits = rawValue.replace(/\D/g, '');
        const setError = mode === 'create' ? setScanError : setRestockScanError;

        if (digits.length !== 15) {
            setError('IMEI must be exactly 15 digits.');
            return;
        }

        const existingList =
            mode === 'create'
                ? productForm.data.imei_units
                : restockForm.data.imei_units;

        if (existingList.some((item) => item.imei_1 === digits)) {
            setError('This IMEI is already in the current batch.');
            return;
        }

        setError(null);
        if (mode === 'create') {
            productForm.setData('imei_units', [
                ...productForm.data.imei_units,
                {
                    imei_1: digits,
                    imei_2: '',
                    color: scanColor.trim() || 'Default',
                    ram_storage: scanRamStorage.trim() || 'Standard',
                    condition: scanCondition,
                    warranty_months: 12,
                },
            ]);
            setScanInput('');
        } else {
            restockForm.setData('imei_units', [
                ...restockForm.data.imei_units,
                {
                    imei_1: digits,
                    imei_2: '',
                    color: restockColor.trim() || 'Default',
                    ram_storage: restockRamStorage.trim() || 'Standard',
                    condition: restockCondition,
                    warranty_months: 12,
                },
            ]);
            setRestockScanInput('');
        }
    };

    const handleProductSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        productForm.post(storeProductRoute.url(), {
            preserveScroll: true,
            onSuccess: () => {
                setAddDrawerOpen(false);
                productForm.reset();
                setScanInput('');
                setScanError(null);
            },
        });
    };

    const handleRestockSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!addStockProduct) {
            return;
        }

        restockForm.post(addStockRoute.url(addStockProduct.id), {
            preserveScroll: true,
            onSuccess: () => {
                setAddStockProduct(null);
                restockForm.reset();
                setRestockScanInput('');
                setRestockScanError(null);
            },
        });
    };

    const handleQuickTransfer = (event: React.FormEvent) => {
        event.preventDefault();
        if (!transferringUnit || !transferBranchId) {
            return;
        }

        setTransferSubmitting(true);
        router.post(
            storeTransferRoute.url(),
            {
                to_shop_id: Number(transferBranchId),
                imei_unit_ids: [transferringUnit.unit.id],
                notes: transferNotes.trim() || undefined,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setTransferringUnit(null);
                    setSelectedProductForImeis(null);
                    setTransferNotes('');
                },
                onFinish: () => setTransferSubmitting(false),
            },
        );
    };

    return (
        <>
            <Head title="Inventory & IMEI Stock" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            Inventory &amp; IMEI Ledger
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            Manage serialized handsets, accessories, spare
                            parts, GST rates, and dead-stock age.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            onClick={() => setAddDrawerOpen(true)}
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            <Plus className="mr-1.5 size-4" />
                            Add Product / IMEI Batch
                        </Button>
                    </div>
                </div>

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                {/* Segmented Category Tabs */}
                <div className="flex flex-wrap gap-2">
                    {CATEGORY_TABS.map((tab) => {
                        const count = categoryCounts[tab.key];
                        const isActive = filters.category === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() =>
                                    applyFilter({ category: tab.key })
                                }
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                                    isActive
                                        ? 'border-indigo-600 bg-indigo-600 text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
                                )}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={cn(
                                        'rounded-full px-1.5 py-0.5 text-[10px] tabular-nums',
                                        isActive
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                                    )}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Smart Filter Bar & Data Table */}
                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader className="gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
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
                                        placeholder="Search Name, Model, SKU, or 15-digit IMEI..."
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

                            <div className="flex flex-wrap items-center gap-2.5">
                                <Select
                                    value={filters.brand}
                                    onValueChange={(value) =>
                                        applyFilter({ brand: value })
                                    }
                                >
                                    <SelectTrigger className="w-40 border-slate-200 bg-white text-xs dark:border-slate-800 dark:bg-slate-950">
                                        <SelectValue placeholder="All Brands" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Brands
                                        </SelectItem>
                                        {brands.map((brand) => (
                                            <SelectItem
                                                key={brand}
                                                value={brand}
                                            >
                                                {brand}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={filters.stock_status}
                                    onValueChange={(value) =>
                                        applyFilter({ stock_status: value })
                                    }
                                >
                                    <SelectTrigger className="w-44 border-slate-200 bg-white text-xs dark:border-slate-800 dark:bg-slate-950">
                                        <SelectValue placeholder="Stock Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All Stock States
                                        </SelectItem>
                                        <SelectItem value="in_stock">
                                            In Stock Only
                                        </SelectItem>
                                        <SelectItem value="low_stock">
                                            Low Stock Alerts
                                        </SelectItem>
                                        <SelectItem value="dead_stock">
                                            Dead Stock (&gt; 45 Days)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        {products.data.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                                <Package className="size-8 text-slate-400" />
                                <div>
                                    <p className="text-sm font-semibold">
                                        No matching inventory found
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Adjust filters or add a new mobile phone
                                        / accessory SKU.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                                        <tr>
                                            <th className="px-5 py-3">
                                                Product / Brand
                                            </th>
                                            <th className="px-4 py-3">
                                                Category
                                            </th>
                                            <th className="px-4 py-3">
                                                Tracking
                                            </th>
                                            <th className="px-4 py-3">Stock</th>
                                            <th className="px-4 py-3">
                                                Buy / Sell
                                            </th>
                                            <th className="px-4 py-3">GST %</th>
                                            <th className="px-5 py-3 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                        {products.data.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="font-semibold text-slate-950 dark:text-white">
                                                        {product.name}
                                                    </div>
                                                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                        {product.brand} •{' '}
                                                        <span className="font-mono">
                                                            {product.sku_code}
                                                        </span>
                                                        {product.hsn_code
                                                            ? ` • HSN ${product.hsn_code}`
                                                            : ''}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge
                                                        variant="outline"
                                                        className="border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                                    >
                                                        {product.category_label}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            product.tracking_type ===
                                                            'imei'
                                                                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300'
                                                                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                                        }
                                                    >
                                                        {product.tracking_type ===
                                                        'imei'
                                                            ? 'IMEI'
                                                            : 'Bulk SKU'}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        {product.is_low_stock && (
                                                            <span
                                                                className="relative flex size-2"
                                                                title="Low Stock Alert"
                                                            >
                                                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                                                                <span className="relative inline-flex size-2 rounded-full bg-rose-500" />
                                                            </span>
                                                        )}
                                                        <span
                                                            className={cn(
                                                                'font-semibold tabular-nums',
                                                                product.is_low_stock
                                                                    ? 'text-rose-600 dark:text-rose-400'
                                                                    : 'text-emerald-700 dark:text-emerald-400',
                                                            )}
                                                        >
                                                            {
                                                                product.stock_quantity
                                                            }{' '}
                                                            in stock
                                                        </span>
                                                    </div>
                                                    {product.dead_units_count >
                                                        0 && (
                                                        <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                            <Clock className="size-3" />
                                                            {
                                                                product.dead_units_count
                                                            }{' '}
                                                            aged &gt; 45d
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 tabular-nums">
                                                    <div className="font-semibold text-slate-950 dark:text-white">
                                                        {formatInr(
                                                            product.selling_price,
                                                        )}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500">
                                                        Buy:{' '}
                                                        {formatInr(
                                                            product.purchase_price,
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 tabular-nums">
                                                    {product.gst_rate}%
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        {product.tracking_type ===
                                                            'imei' && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    setSelectedProductForImeis(
                                                                        product,
                                                                    )
                                                                }
                                                                className="h-7 px-2.5 text-xs"
                                                            >
                                                                <Barcode className="mr-1 size-3.5" />
                                                                View IMEIs
                                                            </Button>
                                                        )}
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setAddStockProduct(
                                                                    product,
                                                                );
                                                                restockForm.reset();
                                                            }}
                                                            className="h-7 px-2.5 text-xs"
                                                        >
                                                            <Plus className="mr-1 size-3.5" />
                                                            Add Stock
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

                {/* Pagination Links */}
                {products.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Showing {products.data.length} of {products.total}{' '}
                            catalog items
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {products.links.map((link, idx) =>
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

            {/* Slide-Over Drawer: Add Product / Bulk IMEI Batch Entry */}
            <Sheet open={addDrawerOpen} onOpenChange={setAddDrawerOpen}>
                <SheetContent
                    side="right"
                    className="w-full overflow-y-auto border-slate-200 bg-white p-0 text-slate-950 sm:max-w-xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50"
                >
                    <SheetHeader className="border-b border-slate-200 p-5 dark:border-slate-800">
                        <SheetTitle>Add Product &amp; Stock Batch</SheetTitle>
                        <SheetDescription className="text-slate-500 dark:text-slate-400">
                            Create a handset with batch IMEI scanning or a bulk
                            accessory/spare-part SKU.
                        </SheetDescription>
                    </SheetHeader>

                    <form
                        onSubmit={handleProductSubmit}
                        className="space-y-5 p-5"
                    >
                        {/* Tracking Mode Toggle */}
                        <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900">
                            <button
                                type="button"
                                onClick={() => {
                                    productForm.setData({
                                        ...productForm.data,
                                        tracking_type: 'imei',
                                        category: 'new_phone',
                                    });
                                }}
                                className={cn(
                                    'flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all',
                                    productForm.data.tracking_type === 'imei'
                                        ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                                        : 'text-slate-600 dark:text-slate-400',
                                )}
                            >
                                <Smartphone className="size-3.5" />
                                Serialized Phone (IMEI)
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    productForm.setData({
                                        ...productForm.data,
                                        tracking_type: 'sku',
                                        category: 'accessory',
                                    });
                                }}
                                className={cn(
                                    'flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all',
                                    productForm.data.tracking_type === 'sku'
                                        ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                                        : 'text-slate-600 dark:text-slate-400',
                                )}
                            >
                                <Package className="size-3.5" />
                                Bulk Item (Accessory / Part)
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_name">Product Name</Label>
                                <Input
                                    id="prod_name"
                                    value={productForm.data.name}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g., iPhone 15 Pro"
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_brand">Brand</Label>
                                <Input
                                    id="prod_brand"
                                    value={productForm.data.brand}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'brand',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g., Apple"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label>Category</Label>
                                <Select
                                    value={productForm.data.category}
                                    onValueChange={(value) =>
                                        productForm.setData('category', value)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {productForm.data.tracking_type ===
                                        'imei' ? (
                                            <>
                                                <SelectItem value="new_phone">
                                                    New Phone
                                                </SelectItem>
                                                <SelectItem value="used_phone">
                                                    Used Phone
                                                </SelectItem>
                                            </>
                                        ) : (
                                            <>
                                                <SelectItem value="accessory">
                                                    Accessory
                                                </SelectItem>
                                                <SelectItem value="spare_part">
                                                    Spare Part
                                                </SelectItem>
                                            </>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_sku">SKU Code</Label>
                                <Input
                                    id="prod_sku"
                                    value={productForm.data.sku_code}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'sku_code',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    placeholder="APL-IP15P-256"
                                    className="font-mono uppercase"
                                    required
                                />
                                {productForm.errors.sku_code && (
                                    <p className="text-xs text-rose-600">
                                        {productForm.errors.sku_code}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_hsn">HSN Code</Label>
                                <Input
                                    id="prod_hsn"
                                    value={productForm.data.hsn_code}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'hsn_code',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="85171300"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_buy">Purchase (₹)</Label>
                                <Input
                                    id="prod_buy"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={productForm.data.purchase_price}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'purchase_price',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_sell">Selling (₹)</Label>
                                <Input
                                    id="prod_sell"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={productForm.data.selling_price}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'selling_price',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_gst">GST %</Label>
                                <Input
                                    id="prod_gst"
                                    type="number"
                                    min="0"
                                    max="28"
                                    value={productForm.data.gst_rate}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'gst_rate',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_alert">Min Alert</Label>
                                <Input
                                    id="prod_alert"
                                    type="number"
                                    min="0"
                                    value={productForm.data.min_stock_alert}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'min_stock_alert',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        {suppliers.length > 0 && (
                            <div className="space-y-1.5">
                                <Label>Supplier (Optional)</Label>
                                <Select
                                    value={productForm.data.supplier_id}
                                    onValueChange={(value) =>
                                        productForm.setData(
                                            'supplier_id',
                                            value,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select supplier..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map((sup) => (
                                            <SelectItem
                                                key={sup.id}
                                                value={String(sup.id)}
                                            >
                                                {sup.name}
                                                {sup.company_name
                                                    ? ` (${sup.company_name})`
                                                    : ''}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {productForm.data.tracking_type === 'sku' ? (
                            <div className="space-y-1.5">
                                <Label htmlFor="prod_qty">
                                    Opening Stock Quantity
                                </Label>
                                <Input
                                    id="prod_qty"
                                    type="number"
                                    min="0"
                                    value={productForm.data.stock_quantity}
                                    onChange={(e) =>
                                        productForm.setData(
                                            'stock_quantity',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        ) : (
                            /* Fast Scan or Type IMEI + Press Enter List Builder */
                            <div className="space-y-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <ScanLine className="size-4 text-indigo-600 dark:text-indigo-400" />
                                        <span className="text-xs font-semibold">
                                            Bulk IMEI Box Scanner
                                        </span>
                                    </div>
                                    <Badge variant="secondary">
                                        {productForm.data.imei_units.length}{' '}
                                        scanned
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <Input
                                        value={scanColor}
                                        onChange={(e) =>
                                            setScanColor(e.target.value)
                                        }
                                        placeholder="Color"
                                        className="h-8 bg-white text-xs dark:bg-slate-900"
                                    />
                                    <Input
                                        value={scanRamStorage}
                                        onChange={(e) =>
                                            setScanRamStorage(e.target.value)
                                        }
                                        placeholder="8GB / 256GB"
                                        className="h-8 bg-white text-xs dark:bg-slate-900"
                                    />
                                    <Select
                                        value={scanCondition}
                                        onValueChange={setScanCondition}
                                    >
                                        <SelectTrigger className="h-8 bg-white text-xs dark:bg-slate-900">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="brand_new">
                                                Brand New
                                            </SelectItem>
                                            <SelectItem value="open_box">
                                                Open Box
                                            </SelectItem>
                                            <SelectItem value="used_grade_a">
                                                Grade A
                                            </SelectItem>
                                            <SelectItem value="used_grade_b">
                                                Grade B
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Input
                                        value={scanInput}
                                        onChange={(e) =>
                                            setScanInput(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAppendImei(
                                                    scanInput,
                                                    'create',
                                                );
                                            }
                                        }}
                                        maxLength={15}
                                        placeholder="Scan or type 15-digit IMEI + Press Enter"
                                        className="bg-white font-mono text-xs dark:bg-slate-900"
                                    />
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            handleAppendImei(
                                                scanInput,
                                                'create',
                                            )
                                        }
                                    >
                                        Add
                                    </Button>
                                </div>

                                {scanError && (
                                    <p className="text-xs text-rose-600">
                                        {scanError}
                                    </p>
                                )}

                                {productForm.data.imei_units.length > 0 && (
                                    <div className="max-h-40 space-y-1.5 overflow-y-auto pt-1">
                                        {productForm.data.imei_units.map(
                                            (unit, idx) => (
                                                <div
                                                    key={unit.imei_1}
                                                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                                                >
                                                    <div>
                                                        <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                                                            {unit.imei_1}
                                                        </span>
                                                        <span className="ml-2 text-slate-500">
                                                            {unit.ram_storage} •{' '}
                                                            {unit.color}
                                                        </span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            productForm.setData(
                                                                'imei_units',
                                                                productForm.data.imei_units.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        idx,
                                                                ),
                                                            )
                                                        }
                                                        className="text-slate-400 hover:text-rose-600"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <SheetFooter className="border-t border-slate-200 pt-4 dark:border-slate-800">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAddDrawerOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={productForm.processing}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Save Product
                            </Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            {/* Add Stock to Existing Product Dialog */}
            <Dialog
                open={addStockProduct !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setAddStockProduct(null);
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>
                            Add Stock — {addStockProduct?.name}
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            {addStockProduct?.tracking_type === 'imei'
                                ? 'Scan or type 15-digit IMEI boxes and press Enter to add to stock.'
                                : 'Increase bulk SKU quantity in this branch.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRestockSubmit} className="space-y-4">
                        {addStockProduct?.tracking_type === 'sku' ? (
                            <div className="space-y-1.5">
                                <Label htmlFor="restock_qty">
                                    Quantity to Add
                                </Label>
                                <Input
                                    id="restock_qty"
                                    type="number"
                                    min="1"
                                    value={restockForm.data.quantity}
                                    onChange={(e) =>
                                        restockForm.setData(
                                            'quantity',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="grid grid-cols-3 gap-2">
                                    <Input
                                        value={restockColor}
                                        onChange={(e) =>
                                            setRestockColor(e.target.value)
                                        }
                                        placeholder="Color"
                                        className="h-8 text-xs"
                                    />
                                    <Input
                                        value={restockRamStorage}
                                        onChange={(e) =>
                                            setRestockRamStorage(e.target.value)
                                        }
                                        placeholder="Storage"
                                        className="h-8 text-xs"
                                    />
                                    <Select
                                        value={restockCondition}
                                        onValueChange={setRestockCondition}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="brand_new">
                                                Brand New
                                            </SelectItem>
                                            <SelectItem value="open_box">
                                                Open Box
                                            </SelectItem>
                                            <SelectItem value="used_grade_a">
                                                Grade A
                                            </SelectItem>
                                            <SelectItem value="used_grade_b">
                                                Grade B
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Input
                                        value={restockScanInput}
                                        onChange={(e) =>
                                            setRestockScanInput(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAppendImei(
                                                    restockScanInput,
                                                    'restock',
                                                );
                                            }
                                        }}
                                        maxLength={15}
                                        placeholder="Scan 15-digit IMEI + Press Enter"
                                        className="font-mono text-xs"
                                    />
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            handleAppendImei(
                                                restockScanInput,
                                                'restock',
                                            )
                                        }
                                    >
                                        Add
                                    </Button>
                                </div>
                                {restockScanError && (
                                    <p className="text-xs text-rose-600">
                                        {restockScanError}
                                    </p>
                                )}
                                {restockForm.data.imei_units.length > 0 && (
                                    <div className="max-h-40 space-y-1.5 overflow-y-auto">
                                        {restockForm.data.imei_units.map(
                                            (unit, idx) => (
                                                <div
                                                    key={unit.imei_1}
                                                    className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-800"
                                                >
                                                    <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                                                        {unit.imei_1}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            restockForm.setData(
                                                                'imei_units',
                                                                restockForm.data.imei_units.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        idx,
                                                                ),
                                                            )
                                                        }
                                                        className="text-slate-400 hover:text-rose-600"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAddStockProduct(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={restockForm.processing}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Save Stock
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* IMEI Details Modal */}
            <Dialog
                open={selectedProductForImeis !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedProductForImeis(null);
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-3xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>
                            Serialized IMEI Units —{' '}
                            {selectedProductForImeis?.name}
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Individual handsets in stock, stock age, and 1-click
                            branch transfer.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedProductForImeis &&
                    selectedProductForImeis.imei_units.length === 0 ? (
                        <div className="py-10 text-center text-sm text-slate-500">
                            No in-stock IMEI units for this model right now.
                        </div>
                    ) : (
                        <div className="max-h-96 overflow-x-auto overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950">
                                    <tr>
                                        <th className="px-3.5 py-2.5">
                                            IMEI 1 / 2
                                        </th>
                                        <th className="px-3.5 py-2.5">
                                            Variant
                                        </th>
                                        <th className="px-3.5 py-2.5">Age</th>
                                        <th className="px-3.5 py-2.5">
                                            Status
                                        </th>
                                        <th className="px-3.5 py-2.5 text-right">
                                            Transfer
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                    {selectedProductForImeis?.imei_units.map(
                                        (unit) => (
                                            <tr key={unit.id}>
                                                <td className="px-3.5 py-2.5 font-mono">
                                                    <div className="font-semibold text-slate-950 dark:text-white">
                                                        {unit.imei_1}
                                                    </div>
                                                    {unit.imei_2 && (
                                                        <div className="text-[11px] text-slate-500">
                                                            {unit.imei_2}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-3.5 py-2.5">
                                                    <div>
                                                        {unit.ram_storage ??
                                                            'Standard'}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {unit.color ?? '—'} •{' '}
                                                        {unit.condition_label}
                                                    </div>
                                                </td>
                                                <td className="px-3.5 py-2.5 tabular-nums">
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            unit.is_dead_stock
                                                                ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                                                                : 'border-slate-200 dark:border-slate-700'
                                                        }
                                                    >
                                                        {unit.age_days} days
                                                    </Badge>
                                                </td>
                                                <td className="px-3.5 py-2.5">
                                                    <Badge
                                                        variant="outline"
                                                        className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                                    >
                                                        <CheckCircle2 className="mr-1 size-3" />
                                                        {unit.status_label}
                                                    </Badge>
                                                </td>
                                                <td className="px-3.5 py-2.5 text-right">
                                                    {otherBranches.length >
                                                    0 ? (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setTransferringUnit(
                                                                    {
                                                                        unit,
                                                                        productName:
                                                                            selectedProductForImeis.name,
                                                                    },
                                                                )
                                                            }
                                                            className="h-7 px-2 text-xs"
                                                        >
                                                            <ArrowLeftRight className="mr-1 size-3" />
                                                            Transfer to Branch
                                                        </Button>
                                                    ) : (
                                                        <span className="text-[11px] text-slate-400">
                                                            Single branch
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* 1-Click IMEI Transfer Dialog */}
            <Dialog
                open={transferringUnit !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setTransferringUnit(null);
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>Transfer Handset to Branch</DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            {transferringUnit?.productName} • IMEI{' '}
                            {transferringUnit?.unit.imei_1}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleQuickTransfer} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Destination Branch</Label>
                            <Select
                                value={transferBranchId}
                                onValueChange={setTransferBranchId}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose branch" />
                                </SelectTrigger>
                                <SelectContent>
                                    {otherBranches.map((branch) => (
                                        <SelectItem
                                            key={branch.id}
                                            value={String(branch.id)}
                                        >
                                            {branch.name} ({branch.city})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="transfer_note">
                                Dispatch Note (Optional)
                            </Label>
                            <Input
                                id="transfer_note"
                                value={transferNotes}
                                onChange={(e) =>
                                    setTransferNotes(e.target.value)
                                }
                                placeholder="e.g., Customer walk-in request at Branch 2"
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setTransferringUnit(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    transferSubmitting || !transferBranchId
                                }
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Dispatch Transfer
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

InventoryIndex.layout = {
    breadcrumbs: [
        {
            title: 'Inventory',
            href: inventoryIndex(),
        },
    ],
};
