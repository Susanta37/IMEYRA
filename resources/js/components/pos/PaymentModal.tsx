import {
    Banknote,
    CheckCircle2,
    CreditCard,
    Loader2,
    Plus,
    Smartphone,
    Trash2,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import { checkout as posCheckoutRoute } from '@/routes/pos';
import type {
    InvoicePayload,
    PaymentMethodType,
    PosCartItem,
    PosCustomer,
    PosPaymentDraft,
} from '@/types/pos';

interface PaymentModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    grandTotal: number;
    taxMode: 'inclusive' | 'exclusive';
    customer: PosCustomer | null;
    cartItems: PosCartItem[];
    onSuccess: (invoice: InvoicePayload) => void;
}

const FINANCE_PROVIDERS = [
    'Bajaj Finserv',
    'TVS Credit',
    'HDFC Bank EMI',
    'Samsung Finance+',
    'IDFC First',
    'Other',
];

function readXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));
    return match ? decodeURIComponent(match.split('=')[1] ?? '') : '';
}

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount)}`;
}

function computeLineDiscountRupees(item: PosCartItem): number {
    const gross = item.unit_price * item.quantity;
    if (item.discount_mode === 'percent') {
        return Math.min(
            gross,
            Number(((gross * item.discount_value) / 100).toFixed(2)),
        );
    }
    return Math.min(gross, Math.max(0, item.discount_value));
}

/**
 * Split payment & EMI finance checkout modal with live Udhaar calculation.
 */
export function PaymentModal({
    open,
    onOpenChange,
    grandTotal,
    taxMode,
    customer,
    cartItems,
    onSuccess,
}: PaymentModalProps) {
    const [payments, setPayments] = useState<PosPaymentDraft[]>([
        {
            id: 'pay-initial',
            payment_method: 'cash',
            amount: String(grandTotal),
            reference_no: '',
            finance_provider: 'Bajaj Finserv',
            emi_tenure_months: '6',
        },
    ]);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            setPayments([
                {
                    id: `pay-${Date.now()}`,
                    payment_method: 'cash',
                    amount: String(grandTotal),
                    reference_no: '',
                    finance_provider: 'Bajaj Finserv',
                    emi_tenure_months: '6',
                },
            ]);
            setErrorMessage(null);
            setNotes('');
        }
        onOpenChange(nextOpen);
    };

    const totalPaid = payments.reduce((sum, entry) => {
        const val = Number.parseFloat(entry.amount);
        return sum + (Number.isFinite(val) && val > 0 ? val : 0);
    }, 0);

    const remainingDue = Math.max(
        0,
        Number((grandTotal - totalPaid).toFixed(2)),
    );
    const requiresNamedCustomer = remainingDue > 0 && customer === null;

    const setQuickPreset = (preset: 'cash' | 'upi' | 'split' | 'udhaar') => {
        setErrorMessage(null);
        if (preset === 'cash') {
            setPayments([
                {
                    id: `pay-${Date.now()}`,
                    payment_method: 'cash',
                    amount: String(grandTotal),
                    reference_no: '',
                    finance_provider: 'Bajaj Finserv',
                    emi_tenure_months: '6',
                },
            ]);
        } else if (preset === 'upi') {
            setPayments([
                {
                    id: `pay-${Date.now()}`,
                    payment_method: 'upi',
                    amount: String(grandTotal),
                    reference_no: '',
                    finance_provider: 'Bajaj Finserv',
                    emi_tenure_months: '6',
                },
            ]);
        } else if (preset === 'split') {
            const firstHalf = Math.floor(grandTotal / 2);
            const secondHalf = grandTotal - firstHalf;
            setPayments([
                {
                    id: `pay-${Date.now()}-1`,
                    payment_method: 'cash',
                    amount: String(firstHalf),
                    reference_no: '',
                    finance_provider: 'Bajaj Finserv',
                    emi_tenure_months: '6',
                },
                {
                    id: `pay-${Date.now()}-2`,
                    payment_method: 'upi',
                    amount: String(secondHalf),
                    reference_no: '',
                    finance_provider: 'Bajaj Finserv',
                    emi_tenure_months: '6',
                },
            ]);
        } else {
            setPayments([]);
        }
    };

    const addPaymentRow = () => {
        setPayments((prev) => [
            ...prev,
            {
                id: `pay-${Date.now()}-${prev.length}`,
                payment_method: 'upi',
                amount: remainingDue > 0 ? String(remainingDue) : '0',
                reference_no: '',
                finance_provider: 'Bajaj Finserv',
                emi_tenure_months: '6',
            },
        ]);
    };

    const updatePayment = (id: string, patch: Partial<PosPaymentDraft>) => {
        setPayments((prev) =>
            prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
        );
    };

    const handleCompleteSale = async (event: React.FormEvent) => {
        event.preventDefault();
        if (requiresNamedCustomer) {
            setErrorMessage(
                'Select or create a named customer to bill partial/Udhaar credit.',
            );
            return;
        }

        if (totalPaid > grandTotal + 0.01) {
            setErrorMessage(
                'Total paid amount cannot exceed the invoice grand total.',
            );
            return;
        }

        setSubmitting(true);
        setErrorMessage(null);

        try {
            const payload = {
                customer_id: customer?.id ?? null,
                tax_mode: taxMode,
                notes: notes.trim() || null,
                items: cartItems.map((item) => ({
                    product_id: item.product_id,
                    product_imei_unit_id: item.product_imei_unit_id,
                    quantity: item.quantity,
                    unit_price: item.unit_price,
                    discount: computeLineDiscountRupees(item),
                })),
                payments: payments
                    .filter((entry) => Number.parseFloat(entry.amount) > 0)
                    .map((entry) => ({
                        payment_method: entry.payment_method,
                        amount: Number.parseFloat(entry.amount),
                        reference_no: entry.reference_no.trim() || null,
                        finance_provider:
                            entry.payment_method === 'emi_finance'
                                ? entry.finance_provider
                                : null,
                        emi_tenure_months:
                            entry.payment_method === 'emi_finance' &&
                            entry.emi_tenure_months
                                ? Number.parseInt(entry.emi_tenure_months, 10)
                                : null,
                    })),
            };

            const response = await fetch(posCheckoutRoute.url(), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': readXsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify(payload),
            });

            const data = (await response.json()) as {
                invoice?: InvoicePayload;
                errors?: Record<string, string[]>;
                message?: string;
            };

            if (!response.ok || !data.invoice) {
                const firstError = data.errors
                    ? Object.values(data.errors)[0]?.[0]
                    : null;
                setErrorMessage(
                    firstError ?? data.message ?? 'Checkout failed.',
                );
                return;
            }

            toast.success(`Invoice ${data.invoice.invoice_number} generated.`);
            onSuccess(data.invoice);
        } catch {
            setErrorMessage('Network error during checkout.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                <DialogHeader>
                    <div className="flex items-center justify-between gap-3 pr-6">
                        <div>
                            <DialogTitle>Collect Payment</DialogTitle>
                            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                                {customer
                                    ? `Customer: ${customer.name} (${customer.phone})`
                                    : 'Walk-in Customer'}
                            </DialogDescription>
                        </div>
                        <div className="text-right">
                            <p className="text-[11px] font-medium text-slate-500 uppercase">
                                Grand Total
                            </p>
                            <p className="text-2xl font-bold text-indigo-600 tabular-nums dark:text-indigo-400">
                                {formatInr(grandTotal)}
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleCompleteSale} className="space-y-4">
                    {/* Quick-fill Preset Buttons */}
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setQuickPreset('cash')}
                            className="h-8 gap-1.5 text-xs"
                        >
                            <Banknote className="size-3.5 text-emerald-600" />
                            Full Cash
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setQuickPreset('upi')}
                            className="h-8 gap-1.5 text-xs"
                        >
                            <Smartphone className="size-3.5 text-indigo-600" />
                            Full UPI
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setQuickPreset('split')}
                            className="h-8 gap-1.5 text-xs"
                        >
                            <CreditCard className="size-3.5 text-sky-600" />
                            Split Payment
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setQuickPreset('udhaar')}
                            className="h-8 gap-1.5 text-xs"
                        >
                            <Wallet className="size-3.5 text-amber-600" />
                            Mark Udhaar
                        </Button>
                    </div>

                    {errorMessage && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                            {errorMessage}
                        </div>
                    )}

                    {/* Payment Rows */}
                    <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                        {payments.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-4 text-center text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                                Full bill ({formatInr(grandTotal)}) will be
                                recorded as <strong>Unpaid Udhaar</strong> on{' '}
                                {customer
                                    ? customer.name
                                    : 'selected customer (required)'}
                                .
                            </div>
                        ) : (
                            payments.map((row) => (
                                <div
                                    key={row.id}
                                    className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                                >
                                    <div className="grid grid-cols-12 items-end gap-2">
                                        <div className="col-span-5 space-y-1">
                                            <Label className="text-[11px]">
                                                Method
                                            </Label>
                                            <Select
                                                value={row.payment_method}
                                                onValueChange={(value) =>
                                                    updatePayment(row.id, {
                                                        payment_method:
                                                            value as PaymentMethodType,
                                                    })
                                                }
                                            >
                                                <SelectTrigger className="h-8 bg-white text-xs dark:bg-slate-900">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="cash">
                                                        Cash
                                                    </SelectItem>
                                                    <SelectItem value="upi">
                                                        UPI
                                                    </SelectItem>
                                                    <SelectItem value="card">
                                                        Card
                                                    </SelectItem>
                                                    <SelectItem value="emi_finance">
                                                        EMI / Finance
                                                    </SelectItem>
                                                    <SelectItem value="bank_transfer">
                                                        Bank Transfer
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="col-span-3 space-y-1">
                                            <Label className="text-[11px]">
                                                Amount (₹)
                                            </Label>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={row.amount}
                                                onChange={(e) =>
                                                    updatePayment(row.id, {
                                                        amount: e.target.value,
                                                    })
                                                }
                                                className="h-8 bg-white text-xs tabular-nums dark:bg-slate-900"
                                            />
                                        </div>

                                        <div className="col-span-3 space-y-1">
                                            <Label className="text-[11px]">
                                                {row.payment_method ===
                                                'emi_finance'
                                                    ? 'Loan ID'
                                                    : 'Ref / UTR'}
                                            </Label>
                                            <Input
                                                value={row.reference_no}
                                                onChange={(e) =>
                                                    updatePayment(row.id, {
                                                        reference_no:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="Optional"
                                                className="h-8 bg-white text-xs dark:bg-slate-900"
                                            />
                                        </div>

                                        <div className="col-span-1 flex justify-end">
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="ghost"
                                                onClick={() =>
                                                    setPayments((prev) =>
                                                        prev.filter(
                                                            (p) =>
                                                                p.id !== row.id,
                                                        ),
                                                    )
                                                }
                                                className="size-8 text-slate-400 hover:text-rose-600"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    {row.payment_method === 'emi_finance' && (
                                        <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2 dark:border-slate-800">
                                            <div className="space-y-1">
                                                <Label className="text-[11px]">
                                                    Finance Provider
                                                </Label>
                                                <Select
                                                    value={row.finance_provider}
                                                    onValueChange={(value) =>
                                                        updatePayment(row.id, {
                                                            finance_provider:
                                                                value,
                                                        })
                                                    }
                                                >
                                                    <SelectTrigger className="h-8 bg-white text-xs dark:bg-slate-900">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {FINANCE_PROVIDERS.map(
                                                            (provider) => (
                                                                <SelectItem
                                                                    key={
                                                                        provider
                                                                    }
                                                                    value={
                                                                        provider
                                                                    }
                                                                >
                                                                    {provider}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px]">
                                                    Tenure (Months)
                                                </Label>
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    max="60"
                                                    value={
                                                        row.emi_tenure_months
                                                    }
                                                    onChange={(e) =>
                                                        updatePayment(row.id, {
                                                            emi_tenure_months:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="h-8 bg-white text-xs dark:bg-slate-900"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={addPaymentRow}
                            className="h-8 gap-1 text-xs"
                        >
                            <Plus className="size-3.5" />
                            Add Payment Row
                        </Button>

                        <Input
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Invoice notes (optional)"
                            className="h-8 max-w-xs text-xs"
                        />
                    </div>

                    {/* Paid vs Balance Summary */}
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                        <div>
                            <span className="text-slate-500">Total Paid:</span>{' '}
                            <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                                {formatInr(totalPaid)}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-slate-500">
                                Balance / Udhaar:
                            </span>
                            <Badge
                                variant="outline"
                                className={cn(
                                    'tabular-nums',
                                    remainingDue > 0
                                        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
                                )}
                            >
                                {formatInr(remainingDue)}
                            </Badge>
                        </div>
                    </div>

                    {requiresNamedCustomer && (
                        <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                            A named customer is required for Udhaar / partial
                            credit bills. Select a customer in the right panel.
                        </p>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={submitting || requiresNamedCustomer}
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            {submitting ? (
                                <Loader2 className="mr-1.5 size-4 animate-spin" />
                            ) : (
                                <CheckCircle2 className="mr-1.5 size-4" />
                            )}
                            Complete Sale &amp; Generate Bill
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
