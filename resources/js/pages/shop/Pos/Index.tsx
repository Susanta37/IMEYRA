import { Head, Link, router } from '@inertiajs/react';
import {
    Barcode,
    Check,
    CreditCard,
    FileText,
    Minus,
    Percent,
    Plus,
    Search,
    ShoppingBag,
    Smartphone,
    Trash2,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { PaymentModal } from '@/components/pos/PaymentModal';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { index as posIndex, scan as posScanRoute } from '@/routes/pos';
import { index as posInvoicesIndex } from '@/routes/pos/invoices';
import {
    search as customerSearchRoute,
    store as storeCustomerRoute,
} from '@/routes/customers';
import type {
    InvoicePayload,
    PosCartItem,
    PosCustomer,
    PosImeiUnit,
    PosProduct,
    ShopPosSettings,
} from '@/types/pos';

interface PosPageProps {
    initialProducts: PosProduct[];
    shopSettings: ShopPosSettings;
}

const POS_CATEGORIES = [
    { key: 'all', label: 'All' },
    { key: 'new_phone', label: 'New Phones' },
    { key: 'used_phone', label: 'Used Phones' },
    { key: 'accessory', label: 'Accessories' },
    { key: 'spare_part', label: 'Spare Parts' },
] as const;

function readXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));
    return match ? decodeURIComponent(match.split('=')[1] ?? '') : '';
}

function playScanBeep(): void {
    try {
        const AudioCtx = window.AudioContext;
        if (!AudioCtx) {
            return;
        }
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(920, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
    } catch {
        // Ignore audio restrictions when triggered outside gesture
    }
}

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount)}`;
}

function roundTwo(val: number): number {
    return Math.round(val * 100) / 100;
}

/**
 * High-speed 2-column POS terminal with F2 IMEI scanner, live GST bill, split payments & receipts.
 */
export default function PosIndex({
    initialProducts,
    shopSettings,
}: PosPageProps) {
    const [products, setProducts] = useState<PosProduct[]>(initialProducts);
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [scanQuery, setScanQuery] = useState('');
    const [scanning, setScanning] = useState(false);

    const [cart, setCart] = useState<PosCartItem[]>([]);
    const [taxMode, setTaxMode] = useState<'inclusive' | 'exclusive'>(
        'inclusive',
    );

    // Select IMEI modal for phone cards
    const [imeiModalProduct, setImeiModalProduct] = useState<PosProduct | null>(
        null,
    );
    const [imeiFilterText, setImeiFilterText] = useState('');

    // Customer state + quick add
    const [selectedCustomer, setSelectedCustomer] =
        useState<PosCustomer | null>(null);
    const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
    const [customerQuery, setCustomerQuery] = useState('');
    const [customerResults, setCustomerResults] = useState<PosCustomer[]>([]);
    const [quickCustomerOpen, setQuickCustomerOpen] = useState(false);
    const [custName, setCustName] = useState('');
    const [custPhone, setCustPhone] = useState('');
    const [custGst, setCustGst] = useState('');
    const [custAddress, setCustAddress] = useState('');
    const [custError, setCustError] = useState<string | null>(null);
    const [custSaving, setCustSaving] = useState(false);

    // Payment & Receipt modals
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [completedInvoice, setCompletedInvoice] =
        useState<InvoicePayload | null>(null);
    const [receiptOpen, setReceiptOpen] = useState(false);

    const scannerInputRef = useRef<HTMLInputElement>(null);

    // Sync local products if server reloads after sale
    const [syncedInitial, setSyncedInitial] = useState(initialProducts);
    if (syncedInitial !== initialProducts) {
        setSyncedInitial(initialProducts);
        setProducts(initialProducts);
    }

    useEffect(() => {
        scannerInputRef.current?.focus();
    }, []);

    // Customer search fetch
    useEffect(() => {
        if (!customerDropdownOpen) {
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const res = await fetch(
                    customerSearchRoute.url({ query: { q: customerQuery } }),
                    {
                        headers: { Accept: 'application/json' },
                        credentials: 'same-origin',
                        signal: controller.signal,
                    },
                );
                if (res.ok) {
                    const data = (await res.json()) as {
                        customers?: PosCustomer[];
                    };
                    setCustomerResults(data.customers ?? []);
                }
            } catch {
                // ignore abort
            }
        }, 150);

        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [customerDropdownOpen, customerQuery]);

    const addImeiUnitToCart = (product: PosProduct, unit: PosImeiUnit) => {
        const key = `imei-${unit.id}`;
        if (cart.some((item) => item.key === key)) {
            toast.info(`IMEI ${unit.imei_1} is already in the cart.`);
            return false;
        }

        const variantParts = [unit.ram_storage, unit.color].filter(Boolean);
        setCart((prev) => [
            ...prev,
            {
                key,
                product_id: product.id,
                product_imei_unit_id: unit.id,
                name: product.name,
                brand: product.brand,
                sku_code: product.sku_code,
                hsn_code: product.hsn_code,
                tracking_type: 'imei',
                imei_1: unit.imei_1,
                imei_2: unit.imei_2,
                variant_label:
                    variantParts.length > 0 ? variantParts.join(' • ') : null,
                quantity: 1,
                max_stock: 1,
                unit_price:
                    unit.selling_price > 0
                        ? unit.selling_price
                        : product.selling_price,
                discount_mode: 'amount',
                discount_value: 0,
                gst_rate: product.gst_rate,
            },
        ]);
        return true;
    };

    const addSkuProductToCart = (product: PosProduct) => {
        const key = `sku-${product.id}`;
        const existing = cart.find((item) => item.key === key);

        if (existing) {
            if (existing.quantity >= product.stock_quantity) {
                toast.error(
                    `Only ${product.stock_quantity} units available in stock.`,
                );
                return;
            }
            setCart((prev) =>
                prev.map((item) =>
                    item.key === key
                        ? { ...item, quantity: item.quantity + 1 }
                        : item,
                ),
            );
            return;
        }

        setCart((prev) => [
            ...prev,
            {
                key,
                product_id: product.id,
                product_imei_unit_id: null,
                name: product.name,
                brand: product.brand,
                sku_code: product.sku_code,
                hsn_code: product.hsn_code,
                tracking_type: 'sku',
                imei_1: null,
                imei_2: null,
                variant_label: product.brand,
                quantity: 1,
                max_stock: product.stock_quantity,
                unit_price: product.selling_price,
                discount_mode: 'amount',
                discount_value: 0,
                gst_rate: product.gst_rate,
            },
        ]);
    };

    const handleProductClick = (product: PosProduct) => {
        if (product.tracking_type === 'imei') {
            setImeiFilterText('');
            setImeiModalProduct(product);
        } else {
            addSkuProductToCart(product);
        }
    };

    const handleScannerSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const cleaned = scanQuery.trim();
        setScanning(true);

        try {
            const res = await fetch(
                posScanRoute.url({
                    query: {
                        q: cleaned,
                        category: activeCategory,
                    },
                }),
                {
                    headers: { Accept: 'application/json' },
                    credentials: 'same-origin',
                },
            );

            if (!res.ok) {
                return;
            }

            const data = (await res.json()) as {
                type: 'imei_exact' | 'product_list';
                product?: PosProduct;
                imei_unit?: PosImeiUnit;
                products?: PosProduct[];
            };

            if (data.type === 'imei_exact' && data.product && data.imei_unit) {
                const added = addImeiUnitToCart(data.product, data.imei_unit);
                if (added) {
                    playScanBeep();
                    toast.success(
                        `Added ${data.product.name} (${data.imei_unit.imei_1})`,
                    );
                }
                setScanQuery('');
                scannerInputRef.current?.focus();
                return;
            }

            if (data.products) {
                setProducts(data.products);
            }
        } finally {
            setScanning(false);
        }
    };

    // Live totals calculation matching server PosService
    const billSummary = cart.reduce(
        (acc, item) => {
            const gross = roundTwo(item.unit_price * item.quantity);
            const discountRupees =
                item.discount_mode === 'percent'
                    ? Math.min(
                          gross,
                          roundTwo((gross * item.discount_value) / 100),
                      )
                    : Math.min(
                          gross,
                          Math.max(0, roundTwo(item.discount_value)),
                      );
            const net = roundTwo(gross - discountRupees);

            let taxable = net;
            let tax = 0;
            if (taxMode === 'inclusive') {
                taxable =
                    item.gst_rate > 0
                        ? roundTwo(net / (1 + item.gst_rate / 100))
                        : net;
                tax = roundTwo(net - taxable);
            } else {
                taxable = net;
                tax = roundTwo((taxable * item.gst_rate) / 100);
            }

            return {
                subtotal: roundTwo(acc.subtotal + taxable),
                discount: roundTwo(acc.discount + discountRupees),
                tax: roundTwo(acc.tax + tax),
            };
        },
        { subtotal: 0, discount: 0, tax: 0 },
    );

    const cgst = roundTwo(billSummary.tax / 2);
    const sgst = roundTwo(billSummary.tax - cgst);
    const rawGrand = roundTwo(billSummary.subtotal + billSummary.tax);
    const grandTotal = Math.round(rawGrand);
    const roundOff = roundTwo(grandTotal - rawGrand);

    // Keyboard shortcuts: F2 (Focus Scanner), F9 (Open Payment)
    useEffect(() => {
        const handleShortcuts = (event: KeyboardEvent) => {
            if (event.key === 'F2') {
                event.preventDefault();
                scannerInputRef.current?.focus();
                scannerInputRef.current?.select();
            } else if (event.key === 'F9') {
                if (cart.length > 0 && !paymentModalOpen && !receiptOpen) {
                    event.preventDefault();
                    setPaymentModalOpen(true);
                }
            }
        };

        window.addEventListener('keydown', handleShortcuts);
        return () => window.removeEventListener('keydown', handleShortcuts);
    }, [cart.length, paymentModalOpen, receiptOpen]);

    const handleQuickCustomerSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setCustSaving(true);
        setCustError(null);

        try {
            const res = await fetch(storeCustomerRoute.url(), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': readXsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    name: custName.trim(),
                    phone: custPhone.trim(),
                    gst_number: custGst.trim().toUpperCase() || null,
                    address: custAddress.trim() || null,
                }),
            });

            const data = (await res.json()) as {
                customer?: PosCustomer;
                errors?: Record<string, string[]>;
                message?: string;
            };

            if (!res.ok || !data.customer) {
                const msg = data.errors
                    ? Object.values(data.errors)[0]?.[0]
                    : data.message;
                setCustError(msg ?? 'Failed to save customer.');
                return;
            }

            setSelectedCustomer(data.customer);
            setQuickCustomerOpen(false);
            setCustName('');
            setCustPhone('');
            setCustGst('');
            setCustAddress('');
            toast.success(`Customer ${data.customer.name} selected.`);
        } catch {
            setCustError('Network error while saving customer.');
        } finally {
            setCustSaving(false);
        }
    };

    const filteredGridProducts = products.filter((product) => {
        if (activeCategory !== 'all' && product.category !== activeCategory) {
            return false;
        }
        const q = scanQuery.trim().toLowerCase();
        if (q === '') {
            return true;
        }

        return (
            product.name.toLowerCase().includes(q) ||
            product.brand.toLowerCase().includes(q) ||
            product.sku_code.toLowerCase().includes(q) ||
            (product.model_number?.toLowerCase().includes(q) ?? false) ||
            product.imei_units.some((u) => u.imei_1.includes(q))
        );
    });

    const handleSaleComplete = (invoice: InvoicePayload) => {
        setPaymentModalOpen(false);
        setCompletedInvoice(invoice);
        setReceiptOpen(true);
        setCart([]);
        setSelectedCustomer(null);
        router.reload({ only: ['initialProducts'] });
    };

    const handleNewSale = () => {
        setReceiptOpen(false);
        setCompletedInvoice(null);
        setCart([]);
        setSelectedCustomer(null);
        setScanQuery('');
        window.setTimeout(() => {
            scannerInputRef.current?.focus();
        }, 50);
    };

    return (
        <>
            <Head title="POS Billing" />

            <div className="flex flex-col gap-4 p-3 md:p-4 lg:h-[calc(100vh-4rem)] lg:flex-row lg:overflow-hidden">
                {/* LEFT PANEL (62%): Barcode Scanner & Product Grid */}
                <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs lg:w-[62%] dark:border-slate-800 dark:bg-slate-900/90">
                    {/* Scanner Header */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <form
                            onSubmit={handleScannerSubmit}
                            className="relative flex flex-1 items-center gap-2"
                        >
                            <div className="relative flex-1">
                                <Barcode className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-indigo-600 dark:text-indigo-400" />
                                <Input
                                    ref={scannerInputRef}
                                    value={scanQuery}
                                    onChange={(e) =>
                                        setScanQuery(e.target.value)
                                    }
                                    placeholder="Scan IMEI Barcode or Search Phone / Accessory... (F2)"
                                    className="h-10 border-slate-200 bg-slate-50/70 pl-10 font-medium text-slate-950 focus-visible:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={scanning}
                                className="h-10 bg-indigo-600 px-4 text-xs text-white hover:bg-indigo-700"
                            >
                                Scan / Find
                            </Button>
                        </form>

                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="h-10 shrink-0 border-slate-200 text-xs dark:border-slate-800"
                        >
                            <Link href={posInvoicesIndex.url()}>
                                <FileText className="mr-1.5 size-3.5" />
                                Sales History
                            </Link>
                        </Button>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-1.5">
                        {POS_CATEGORIES.map((cat) => (
                            <button
                                key={cat.key}
                                type="button"
                                onClick={() => setActiveCategory(cat.key)}
                                className={cn(
                                    'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                                    activeCategory === cat.key
                                        ? 'border-indigo-600 bg-indigo-600 text-white'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300',
                                )}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    {/* Product Grid */}
                    <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                        {filteredGridProducts.length === 0 ? (
                            <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 text-center text-sm text-slate-500">
                                <ShoppingBag className="size-8 text-slate-400" />
                                <p>No in-stock products match your filter.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredGridProducts.map((product) => (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={() =>
                                            handleProductClick(product)
                                        }
                                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-left transition-all hover:border-indigo-300 hover:bg-white hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-500/40 dark:hover:bg-slate-900"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                                                    {product.brand}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="border-emerald-200 bg-emerald-50 px-1.5 py-0 text-[10px] text-emerald-700 tabular-nums dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                                >
                                                    {product.stock_quantity}{' '}
                                                    left
                                                </Badge>
                                            </div>
                                            <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-950 dark:text-white">
                                                {product.name}
                                            </p>
                                            <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                                                {product.sku_code}
                                                {product.tracking_type ===
                                                'imei'
                                                    ? ' • Select IMEI'
                                                    : ''}
                                            </p>
                                        </div>

                                        <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2 dark:border-slate-800">
                                            <span className="text-sm font-bold text-slate-950 tabular-nums dark:text-white">
                                                {formatInr(
                                                    product.selling_price,
                                                )}
                                            </span>
                                            <span className="text-[10px] text-slate-500 tabular-nums">
                                                GST {product.gst_rate}%
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT PANEL (38%): Customer + Live Cart + Totals + Checkout */}
                <div className="flex min-h-0 flex-col justify-between rounded-xl border border-slate-200 bg-white shadow-2xs lg:w-[38%] dark:border-slate-800 dark:bg-slate-900/90">
                    {/* Customer Selector Bar */}
                    <div className="border-b border-slate-200 p-3.5 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2">
                            <DropdownMenu
                                open={customerDropdownOpen}
                                onOpenChange={setCustomerDropdownOpen}
                            >
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-9 flex-1 justify-between border-slate-200 bg-slate-50/70 px-3 text-xs dark:border-slate-800 dark:bg-slate-950"
                                    >
                                        <span className="flex min-w-0 items-center gap-2">
                                            <Users className="size-3.5 shrink-0 text-indigo-600" />
                                            <span className="truncate font-medium">
                                                {selectedCustomer
                                                    ? `${selectedCustomer.name} (${selectedCustomer.phone})`
                                                    : 'Walk-in Customer'}
                                            </span>
                                        </span>
                                        {selectedCustomer &&
                                            selectedCustomer.credit_balance >
                                                0 && (
                                                <Badge
                                                    variant="outline"
                                                    className="ml-2 border-amber-300 bg-amber-50 px-1.5 py-0 text-[10px] text-amber-800 tabular-nums"
                                                >
                                                    Due{' '}
                                                    {formatInr(
                                                        selectedCustomer.credit_balance,
                                                    )}
                                                </Badge>
                                            )}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="start"
                                    className="w-80 border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <div className="relative mb-2">
                                        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            value={customerQuery}
                                            onChange={(e) =>
                                                setCustomerQuery(e.target.value)
                                            }
                                            onKeyDown={(e) =>
                                                e.stopPropagation()
                                            }
                                            placeholder="Search mobile or name..."
                                            className="h-8 pl-8 text-xs"
                                        />
                                    </div>
                                    <DropdownMenuItem
                                        onClick={() => {
                                            setSelectedCustomer(null);
                                            setCustomerDropdownOpen(false);
                                        }}
                                        className="flex items-center justify-between text-xs"
                                    >
                                        <span>Walk-in Customer</span>
                                        {selectedCustomer === null && (
                                            <Check className="size-3.5 text-indigo-600" />
                                        )}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <div className="max-h-48 overflow-y-auto">
                                        {customerResults.map((cust) => (
                                            <DropdownMenuItem
                                                key={cust.id}
                                                onClick={() => {
                                                    setSelectedCustomer(cust);
                                                    setCustomerDropdownOpen(
                                                        false,
                                                    );
                                                }}
                                                className="flex items-center justify-between gap-2 text-xs"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold">
                                                        {cust.name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-slate-500">
                                                        {cust.phone}
                                                    </p>
                                                </div>
                                                {cust.credit_balance > 0 && (
                                                    <Badge
                                                        variant="outline"
                                                        className="border-amber-200 bg-amber-50 text-[10px] text-amber-800"
                                                    >
                                                        {formatInr(
                                                            cust.credit_balance,
                                                        )}
                                                    </Badge>
                                                )}
                                            </DropdownMenuItem>
                                        ))}
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setQuickCustomerOpen(true)}
                                className="h-9 shrink-0 gap-1 border-slate-200 px-2.5 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400"
                            >
                                <UserPlus className="size-3.5" />
                                New
                            </Button>

                            {selectedCustomer && (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => setSelectedCustomer(null)}
                                    aria-label="Clear customer"
                                    className="size-8 shrink-0 text-slate-400"
                                >
                                    <X className="size-3.5" />
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Cart Items Scroll Area */}
                    <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
                        {cart.length === 0 ? (
                            <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 text-center text-xs text-slate-500">
                                <Smartphone className="size-7 text-slate-400" />
                                <p className="font-medium text-slate-700 dark:text-slate-300">
                                    Cart is empty
                                </p>
                                <p>
                                    Scan an IMEI barcode or click any product on
                                    the left to start billing.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {cart.map((item) => {
                                    const gross =
                                        item.unit_price * item.quantity;
                                    const disc =
                                        item.discount_mode === 'percent'
                                            ? Math.min(
                                                  gross,
                                                  roundTwo(
                                                      (gross *
                                                          item.discount_value) /
                                                          100,
                                                  ),
                                              )
                                            : Math.min(
                                                  gross,
                                                  Math.max(
                                                      0,
                                                      item.discount_value,
                                                  ),
                                              );
                                    const lineDisplay = roundTwo(gross - disc);

                                    return (
                                        <div
                                            key={item.key}
                                            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-slate-950 dark:text-white">
                                                        {item.name}
                                                    </p>
                                                    {item.imei_1 ? (
                                                        <Badge
                                                            variant="secondary"
                                                            className="mt-1 font-mono text-[10px]"
                                                        >
                                                            IMEI: {item.imei_1}
                                                        </Badge>
                                                    ) : (
                                                        <p className="text-[11px] text-slate-500">
                                                            {item.sku_code} •
                                                            GST {item.gst_rate}%
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setCart((prev) =>
                                                            prev.filter(
                                                                (c) =>
                                                                    c.key !==
                                                                    item.key,
                                                            ),
                                                        )
                                                    }
                                                    aria-label="Remove item"
                                                    className="text-slate-400 hover:text-rose-600"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            </div>

                                            <div className="mt-2.5 grid grid-cols-12 items-center gap-2">
                                                {/* Editable Unit Price */}
                                                <div className="col-span-4">
                                                    <Label className="text-[10px] text-slate-500">
                                                        Price (₹)
                                                    </Label>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={item.unit_price}
                                                        onChange={(e) => {
                                                            const next =
                                                                Number.parseFloat(
                                                                    e.target
                                                                        .value,
                                                                ) || 0;
                                                            setCart((prev) =>
                                                                prev.map((c) =>
                                                                    c.key ===
                                                                    item.key
                                                                        ? {
                                                                              ...c,
                                                                              unit_price:
                                                                                  next,
                                                                          }
                                                                        : c,
                                                                ),
                                                            );
                                                        }}
                                                        className="h-7 bg-white px-2 text-xs tabular-nums dark:bg-slate-900"
                                                    />
                                                </div>

                                                {/* Quantity Stepper */}
                                                <div className="col-span-4">
                                                    <Label className="text-[10px] text-slate-500">
                                                        Qty
                                                    </Label>
                                                    <div className="flex h-7 items-center rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                item.tracking_type ===
                                                                    'imei' ||
                                                                item.quantity <=
                                                                    1
                                                            }
                                                            onClick={() =>
                                                                setCart(
                                                                    (prev) =>
                                                                        prev.map(
                                                                            (
                                                                                c,
                                                                            ) =>
                                                                                c.key ===
                                                                                item.key
                                                                                    ? {
                                                                                          ...c,
                                                                                          quantity:
                                                                                              Math.max(
                                                                                                  1,
                                                                                                  c.quantity -
                                                                                                      1,
                                                                                              ),
                                                                                      }
                                                                                    : c,
                                                                        ),
                                                                )
                                                            }
                                                            className="px-2 text-slate-500 disabled:opacity-30"
                                                        >
                                                            <Minus className="size-3" />
                                                        </button>
                                                        <span className="flex-1 text-center font-semibold tabular-nums">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                item.tracking_type ===
                                                                    'imei' ||
                                                                item.quantity >=
                                                                    item.max_stock
                                                            }
                                                            onClick={() =>
                                                                setCart(
                                                                    (prev) =>
                                                                        prev.map(
                                                                            (
                                                                                c,
                                                                            ) =>
                                                                                c.key ===
                                                                                item.key
                                                                                    ? {
                                                                                          ...c,
                                                                                          quantity:
                                                                                              Math.min(
                                                                                                  c.max_stock,
                                                                                                  c.quantity +
                                                                                                      1,
                                                                                              ),
                                                                                      }
                                                                                    : c,
                                                                        ),
                                                                )
                                                            }
                                                            className="px-2 text-slate-500 disabled:opacity-30"
                                                        >
                                                            <Plus className="size-3" />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Item Discount (₹ or %) */}
                                                <div className="col-span-4">
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-[10px] text-slate-500">
                                                            Disc
                                                        </Label>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setCart(
                                                                    (prev) =>
                                                                        prev.map(
                                                                            (
                                                                                c,
                                                                            ) =>
                                                                                c.key ===
                                                                                item.key
                                                                                    ? {
                                                                                          ...c,
                                                                                          discount_mode:
                                                                                              c.discount_mode ===
                                                                                              'amount'
                                                                                                  ? 'percent'
                                                                                                  : 'amount',
                                                                                          discount_value: 0,
                                                                                      }
                                                                                    : c,
                                                                        ),
                                                                )
                                                            }
                                                            className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400"
                                                        >
                                                            {item.discount_mode ===
                                                            'percent' ? (
                                                                <span className="inline-flex items-center">
                                                                    <Percent className="size-2.5" />
                                                                </span>
                                                            ) : (
                                                                '₹'
                                                            )}
                                                        </button>
                                                    </div>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            item.discount_value
                                                        }
                                                        onChange={(e) => {
                                                            const next =
                                                                Number.parseFloat(
                                                                    e.target
                                                                        .value,
                                                                ) || 0;
                                                            setCart((prev) =>
                                                                prev.map((c) =>
                                                                    c.key ===
                                                                    item.key
                                                                        ? {
                                                                              ...c,
                                                                              discount_value:
                                                                                  next,
                                                                          }
                                                                        : c,
                                                                ),
                                                            );
                                                        }}
                                                        className="h-7 bg-white px-2 text-xs tabular-nums dark:bg-slate-900"
                                                    />
                                                </div>
                                            </div>

                                            <div className="mt-2 flex items-center justify-between text-[11px]">
                                                <span className="text-slate-500">
                                                    Line Net
                                                </span>
                                                <span className="font-semibold text-slate-950 tabular-nums dark:text-white">
                                                    {formatInr(lineDisplay)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Tax Toggle, Totals Breakdown & Checkout CTA */}
                    <div className="border-t border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                        <div className="mb-2.5 flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                GST Mode
                            </span>
                            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900">
                                {(['inclusive', 'exclusive'] as const).map(
                                    (mode) => (
                                        <button
                                            key={mode}
                                            type="button"
                                            onClick={() => setTaxMode(mode)}
                                            className={cn(
                                                'rounded-md px-2.5 py-0.5 text-[11px] font-medium capitalize transition-colors',
                                                taxMode === mode
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'text-slate-600 dark:text-slate-400',
                                            )}
                                        >
                                            {mode}
                                        </button>
                                    ),
                                )}
                            </div>
                        </div>

                        <div className="space-y-1 text-xs tabular-nums">
                            <div className="flex justify-between text-slate-600 dark:text-slate-400">
                                <span>Subtotal (Taxable)</span>
                                <span>{formatInr(billSummary.subtotal)}</span>
                            </div>
                            {billSummary.discount > 0 && (
                                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                    <span>Discount</span>
                                    <span>
                                        -{formatInr(billSummary.discount)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between text-slate-600 dark:text-slate-400">
                                <span>CGST + SGST</span>
                                <span>
                                    {formatInr(cgst)} + {formatInr(sgst)}
                                </span>
                            </div>
                            {roundOff !== 0 && (
                                <div className="flex justify-between text-slate-500">
                                    <span>Round Off</span>
                                    <span>{formatInr(roundOff)}</span>
                                </div>
                            )}
                            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-950 dark:border-slate-800 dark:text-white">
                                <span>Grand Total</span>
                                <span>{formatInr(grandTotal)}</span>
                            </div>
                        </div>

                        <Button
                            type="button"
                            disabled={cart.length === 0}
                            onClick={() => setPaymentModalOpen(true)}
                            className="mt-3 h-10 w-full bg-indigo-600 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                        >
                            <CreditCard className="mr-2 size-4" />
                            Proceed to Payment ({formatInr(grandTotal)})
                        </Button>
                    </div>
                </div>
            </div>

            {/* Select IMEI Modal when clicking a serialized phone card */}
            <Dialog
                open={imeiModalProduct !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setImeiModalProduct(null);
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>
                            Select IMEI — {imeiModalProduct?.name}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            Pick or filter an in-stock unit to add to the bill.
                        </DialogDescription>
                    </DialogHeader>

                    <Input
                        value={imeiFilterText}
                        onChange={(e) => setImeiFilterText(e.target.value)}
                        placeholder="Filter by IMEI, color, or RAM/Storage..."
                        className="h-8 text-xs"
                    />

                    <div className="max-h-64 space-y-2 overflow-y-auto">
                        {imeiModalProduct?.imei_units
                            .filter((unit) => {
                                const q = imeiFilterText.trim().toLowerCase();
                                if (q === '') {
                                    return true;
                                }
                                return (
                                    unit.imei_1.toLowerCase().includes(q) ||
                                    (unit.color?.toLowerCase().includes(q) ??
                                        false) ||
                                    (unit.ram_storage
                                        ?.toLowerCase()
                                        .includes(q) ??
                                        false)
                                );
                            })
                            .map((unit) => {
                                const alreadyInCart = cart.some(
                                    (item) => item.key === `imei-${unit.id}`,
                                );
                                return (
                                    <button
                                        key={unit.id}
                                        type="button"
                                        disabled={alreadyInCart}
                                        onClick={() => {
                                            if (imeiModalProduct) {
                                                addImeiUnitToCart(
                                                    imeiModalProduct,
                                                    unit,
                                                );
                                                setImeiModalProduct(null);
                                            }
                                        }}
                                        className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-xs transition-colors hover:border-indigo-400 hover:bg-indigo-50/40 disabled:opacity-50 dark:border-slate-800 dark:hover:bg-slate-800"
                                    >
                                        <div>
                                            <p className="font-mono font-semibold">
                                                {unit.imei_1}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {unit.ram_storage ?? 'Standard'}{' '}
                                                • {unit.color ?? '—'} •{' '}
                                                {unit.condition_label}
                                            </p>
                                        </div>
                                        <span className="font-bold tabular-nums">
                                            {formatInr(
                                                unit.selling_price > 0
                                                    ? unit.selling_price
                                                    : imeiModalProduct.selling_price,
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Quick-Add Customer Modal */}
            <Dialog
                open={quickCustomerOpen}
                onOpenChange={setQuickCustomerOpen}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>Quick Add Customer</DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            Save customer details for WhatsApp bills, B2B GSTIN,
                            and Udhaar tracking.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleQuickCustomerSubmit}
                        className="space-y-3"
                    >
                        {custError && (
                            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                                {custError}
                            </div>
                        )}
                        <div className="space-y-1.5">
                            <Label htmlFor="pos_cust_name">
                                Customer Name *
                            </Label>
                            <Input
                                id="pos_cust_name"
                                value={custName}
                                onChange={(e) => setCustName(e.target.value)}
                                placeholder="e.g., Arjun Nair"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="pos_cust_phone">
                                    Mobile Number *
                                </Label>
                                <Input
                                    id="pos_cust_phone"
                                    value={custPhone}
                                    onChange={(e) =>
                                        setCustPhone(
                                            e.target.value
                                                .replace(/\D/g, '')
                                                .slice(0, 10),
                                        )
                                    }
                                    placeholder="9845012345"
                                    className="font-mono"
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="pos_cust_gst">
                                    GSTIN (B2B Optional)
                                </Label>
                                <Input
                                    id="pos_cust_gst"
                                    value={custGst}
                                    onChange={(e) =>
                                        setCustGst(e.target.value.toUpperCase())
                                    }
                                    maxLength={15}
                                    placeholder="29ABCDE1234F1Z5"
                                    className="font-mono uppercase"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="pos_cust_addr">
                                Address (Optional)
                            </Label>
                            <Input
                                id="pos_cust_addr"
                                value={custAddress}
                                onChange={(e) => setCustAddress(e.target.value)}
                                placeholder="MG Road, Bengaluru"
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setQuickCustomerOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={custSaving}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                {custSaving ? 'Saving...' : 'Save & Select'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Split Payment & EMI Checkout Modal */}
            <PaymentModal
                open={paymentModalOpen}
                onOpenChange={setPaymentModalOpen}
                grandTotal={grandTotal}
                taxMode={taxMode}
                customer={selectedCustomer}
                cartItems={cart}
                onSuccess={handleSaleComplete}
            />

            {/* Instant Print & WhatsApp Receipt Modal */}
            <ReceiptModal
                invoice={completedInvoice}
                open={receiptOpen}
                onOpenChange={setReceiptOpen}
                onNewSale={handleNewSale}
            />

            <span className="sr-only">{shopSettings.name}</span>
        </>
    );
}

PosIndex.layout = {
    breadcrumbs: [
        {
            title: 'POS Billing',
            href: posIndex(),
        },
    ],
};
