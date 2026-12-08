import { FileText, MessageCircle, Plus, Printer, Receipt } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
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
import { cn } from '@/lib/utils';
import type { InvoicePayload } from '@/types/pos';

interface ReceiptModalProps {
    invoice: InvoicePayload | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onNewSale?: () => void;
}

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;
}

function buildWhatsAppUrl(invoice: InvoicePayload): string {
    const phoneDigits = (invoice.customer?.phone ?? '').replace(/\D/g, '');
    const normalizedPhone =
        phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;

    const itemSummary = invoice.items
        .map(
            (item) =>
                `• ${item.product_name}${item.imei_snapshot ? ` (IMEI: ${item.imei_snapshot})` : ''} x${item.quantity} — ${formatInr(item.line_total)}`,
        )
        .join('\n');

    const text = [
        `*${invoice.shop.name}*`,
        `Invoice: *${invoice.invoice_number}*`,
        `Date: ${invoice.created_at ?? invoice.created_date ?? ''}`,
        '',
        itemSummary,
        '',
        `Grand Total: *${formatInr(invoice.grand_total)}*`,
        `Status: *${invoice.payment_status_label}*${invoice.due_amount > 0 ? ` (Due: ${formatInr(invoice.due_amount)})` : ''}`,
        '',
        'Thank you for shopping with us!',
    ].join('\n');

    const base = normalizedPhone
        ? `https://wa.me/${normalizedPhone}`
        : 'https://wa.me/';
    return `${base}?text=${encodeURIComponent(text)}`;
}

function ThermalReceiptView({ invoice }: { invoice: InvoicePayload }) {
    const is58mm = invoice.shop.thermal_printer_size === '58mm';

    return (
        <div
            className={cn(
                'mx-auto rounded-lg border border-dashed border-slate-300 bg-white p-4 font-mono text-[11px] leading-relaxed text-slate-900',
                is58mm ? 'max-w-[260px]' : 'max-w-[340px]',
            )}
        >
            <div className="border-b border-dashed border-slate-300 pb-2 text-center">
                <p className="text-sm font-bold uppercase">
                    {invoice.shop.name}
                </p>
                <p>
                    {invoice.shop.address}, {invoice.shop.city}
                </p>
                <p>Ph: {invoice.shop.phone}</p>
                {invoice.shop.gst_number && (
                    <p className="font-semibold">
                        GSTIN: {invoice.shop.gst_number}
                    </p>
                )}
            </div>

            <div className="space-y-0.5 border-b border-dashed border-slate-300 py-2">
                <div className="flex justify-between">
                    <span>Bill No:</span>
                    <span className="font-bold">{invoice.invoice_number}</span>
                </div>
                <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{invoice.created_at ?? invoice.created_date}</span>
                </div>
                <div className="flex justify-between">
                    <span>Customer:</span>
                    <span>{invoice.customer?.name ?? 'Walk-in'}</span>
                </div>
                {invoice.customer?.phone && (
                    <div className="flex justify-between">
                        <span>Mobile:</span>
                        <span>{invoice.customer.phone}</span>
                    </div>
                )}
            </div>

            <div className="space-y-2 border-b border-dashed border-slate-300 py-2">
                {invoice.items.map((item) => (
                    <div key={item.id}>
                        <div className="flex justify-between font-semibold">
                            <span className="pr-2">{item.product_name}</span>
                            <span className="shrink-0 tabular-nums">
                                {formatInr(item.line_total)}
                            </span>
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-600">
                            <span>
                                {item.quantity} x {formatInr(item.unit_price)}{' '}
                                (GST {item.gst_rate}%)
                            </span>
                            {item.discount > 0 && (
                                <span>-{formatInr(item.discount)}</span>
                            )}
                        </div>
                        {item.imei_snapshot && (
                            <p className="text-[10px] font-semibold">
                                IMEI: {item.imei_snapshot}
                            </p>
                        )}
                    </div>
                ))}
            </div>

            <div className="space-y-0.5 border-b border-dashed border-slate-300 py-2 tabular-nums">
                <div className="flex justify-between">
                    <span>Taxable Value</span>
                    <span>{formatInr(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                    <span>CGST</span>
                    <span>{formatInr(invoice.cgst_amount)}</span>
                </div>
                <div className="flex justify-between">
                    <span>SGST</span>
                    <span>{formatInr(invoice.sgst_amount)}</span>
                </div>
                {invoice.round_off !== 0 && (
                    <div className="flex justify-between">
                        <span>Round Off</span>
                        <span>{formatInr(invoice.round_off)}</span>
                    </div>
                )}
                <div className="flex justify-between pt-1 text-sm font-bold">
                    <span>GRAND TOTAL</span>
                    <span>{formatInr(invoice.grand_total)}</span>
                </div>
            </div>

            <div className="space-y-0.5 border-b border-dashed border-slate-300 py-2 text-[10px] tabular-nums">
                {invoice.payments.map((payment) => (
                    <div key={payment.id} className="flex justify-between">
                        <span>
                            {payment.payment_method_label}
                            {payment.finance_provider
                                ? ` (${payment.finance_provider})`
                                : ''}
                        </span>
                        <span>{formatInr(payment.amount)}</span>
                    </div>
                ))}
                {invoice.due_amount > 0 && (
                    <div className="flex justify-between font-bold">
                        <span>Balance / Udhaar Due</span>
                        <span>{formatInr(invoice.due_amount)}</span>
                    </div>
                )}
            </div>

            <div className="pt-2 text-center text-[10px]">
                <p className="font-semibold">Thank you for your business!</p>
                <p>No warranty on physical or liquid damage.</p>
            </div>
        </div>
    );
}

function A4TaxInvoiceView({ invoice }: { invoice: InvoicePayload }) {
    return (
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-300 bg-white p-6 text-xs text-slate-900">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-300 pb-4 sm:flex-row">
                <div>
                    <p className="text-[11px] font-bold tracking-wider text-indigo-700 uppercase">
                        Tax Invoice ({invoice.tax_mode_label})
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold">
                        {invoice.shop.name}
                    </h2>
                    <p className="text-slate-600">
                        {invoice.shop.address}, {invoice.shop.city}
                    </p>
                    <p className="text-slate-600">Ph: {invoice.shop.phone}</p>
                    {invoice.shop.gst_number && (
                        <p className="mt-1 font-mono font-semibold">
                            GSTIN: {invoice.shop.gst_number}
                        </p>
                    )}
                </div>
                <div className="text-left sm:text-right">
                    <p className="font-mono text-base font-bold">
                        {invoice.invoice_number}
                    </p>
                    <p className="text-slate-600">
                        Date: {invoice.created_at ?? invoice.created_date}
                    </p>
                    <p className="text-slate-600">
                        Cashier: {invoice.cashier_name}
                    </p>
                    <Badge
                        variant="outline"
                        className="mt-2 border-slate-300 text-slate-800"
                    >
                        {invoice.payment_status_label}
                    </Badge>
                </div>
            </div>

            {/* Bill To */}
            <div className="border-b border-slate-200 py-3">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">
                    Billed To
                </p>
                <p className="font-semibold">
                    {invoice.customer?.name ?? 'Walk-in Customer'}
                </p>
                {invoice.customer?.phone && (
                    <p className="text-slate-600">
                        Mobile: {invoice.customer.phone}
                    </p>
                )}
                {invoice.customer?.gst_number && (
                    <p className="font-mono text-slate-700">
                        Customer GSTIN: {invoice.customer.gst_number}
                    </p>
                )}
                {invoice.customer?.address && (
                    <p className="text-slate-600">{invoice.customer.address}</p>
                )}
            </div>

            {/* Line Items Table */}
            <table className="mt-4 w-full border-collapse text-left text-xs">
                <thead>
                    <tr className="border-y border-slate-300 bg-slate-50 text-[10px] font-semibold uppercase">
                        <th className="px-2 py-2">#</th>
                        <th className="px-2 py-2">Description &amp; IMEI</th>
                        <th className="px-2 py-2">HSN</th>
                        <th className="px-2 py-2 text-right">Qty</th>
                        <th className="px-2 py-2 text-right">Rate</th>
                        <th className="px-2 py-2 text-right">Disc</th>
                        <th className="px-2 py-2 text-right">GST</th>
                        <th className="px-2 py-2 text-right">Amount</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {invoice.items.map((item, index) => (
                        <tr key={item.id}>
                            <td className="px-2 py-2 tabular-nums">
                                {index + 1}
                            </td>
                            <td className="px-2 py-2">
                                <p className="font-semibold">
                                    {item.product_name}
                                </p>
                                {item.imei_snapshot && (
                                    <p className="font-mono text-[10px] text-slate-600">
                                        IMEI: {item.imei_snapshot}
                                    </p>
                                )}
                            </td>
                            <td className="px-2 py-2 font-mono">
                                {item.hsn_code ?? '—'}
                            </td>
                            <td className="px-2 py-2 text-right tabular-nums">
                                {item.quantity}
                            </td>
                            <td className="px-2 py-2 text-right tabular-nums">
                                {formatInr(item.unit_price)}
                            </td>
                            <td className="px-2 py-2 text-right tabular-nums">
                                {formatInr(item.discount)}
                            </td>
                            <td className="px-2 py-2 text-right tabular-nums">
                                {item.gst_rate}% ({formatInr(item.tax_amount)})
                            </td>
                            <td className="px-2 py-2 text-right font-semibold tabular-nums">
                                {formatInr(item.line_total)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Totals & Payment Breakdown */}
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-300 pt-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                        Payment Breakdown
                    </p>
                    {invoice.payments.length === 0 ? (
                        <p className="text-slate-600">
                            No upfront payment recorded (Udhaar).
                        </p>
                    ) : (
                        invoice.payments.map((payment) => (
                            <div
                                key={payment.id}
                                className="flex justify-between text-xs"
                            >
                                <span>
                                    {payment.payment_method_label}
                                    {payment.finance_provider
                                        ? ` — ${payment.finance_provider}`
                                        : ''}
                                    {payment.emi_tenure_months
                                        ? ` (${payment.emi_tenure_months}m)`
                                        : ''}
                                    {payment.reference_no
                                        ? ` [${payment.reference_no}]`
                                        : ''}
                                </span>
                                <span className="font-medium tabular-nums">
                                    {formatInr(payment.amount)}
                                </span>
                            </div>
                        ))
                    )}
                </div>

                <div className="space-y-1 tabular-nums">
                    <div className="flex justify-between">
                        <span>Taxable Subtotal</span>
                        <span>{formatInr(invoice.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>CGST</span>
                        <span>{formatInr(invoice.cgst_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>SGST</span>
                        <span>{formatInr(invoice.sgst_amount)}</span>
                    </div>
                    {invoice.round_off !== 0 && (
                        <div className="flex justify-between">
                            <span>Round Off</span>
                            <span>{formatInr(invoice.round_off)}</span>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-slate-300 pt-1.5 text-sm font-bold">
                        <span>Grand Total</span>
                        <span>{formatInr(invoice.grand_total)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-700">
                        <span>Paid</span>
                        <span>{formatInr(invoice.paid_amount)}</span>
                    </div>
                    {invoice.due_amount > 0 && (
                        <div className="flex justify-between font-semibold text-rose-700">
                            <span>Balance Due</span>
                            <span>{formatInr(invoice.due_amount)}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer & Signature */}
            <div className="mt-8 flex items-end justify-between border-t border-slate-200 pt-4 text-[10px] text-slate-600">
                <div>
                    <p className="font-semibold text-slate-800">
                        Warranty &amp; Terms
                    </p>
                    <p>
                        Brand warranty applies as per manufacturer policy. Goods
                        once sold are subject to branch verification.
                    </p>
                </div>
                <div className="text-right">
                    <div className="mb-1 h-8 w-36 border-b border-slate-400" />
                    <p className="font-semibold text-slate-800">
                        Authorized Signatory
                    </p>
                </div>
            </div>
        </div>
    );
}

/**
 * Instant Print (58mm/80mm Thermal & A4 GST Tax Invoice) + WhatsApp Share Modal.
 */
export function ReceiptModal({
    invoice,
    open,
    onOpenChange,
    onNewSale,
}: ReceiptModalProps) {
    const [format, setFormat] = useState<'thermal' | 'a4'>('thermal');

    if (!invoice) {
        return null;
    }

    const triggerPrint = (targetFormat: 'thermal' | 'a4') => {
        setFormat(targetFormat);
        window.setTimeout(() => {
            window.print();
        }, 60);
    };

    const printPortal =
        typeof document !== 'undefined' && open
            ? createPortal(
                  <div className="print-receipt-portal hidden print:block">
                      {format === 'thermal' ? (
                          <ThermalReceiptView invoice={invoice} />
                      ) : (
                          <A4TaxInvoiceView invoice={invoice} />
                      )}
                  </div>,
                  document.body,
              )
            : null;

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-3xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <div className="flex flex-col justify-between gap-3 pr-6 sm:flex-row sm:items-center">
                            <div>
                                <DialogTitle className="flex items-center gap-2">
                                    <Receipt className="size-4 text-emerald-600" />
                                    Invoice Ready — {invoice.invoice_number}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                                    Preview Thermal (
                                    {invoice.shop.thermal_printer_size}) or A4
                                    Tax Invoice and share directly on WhatsApp.
                                </DialogDescription>
                            </div>

                            {/* Preview Mode Toggle */}
                            <div className="flex w-fit items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                                <button
                                    type="button"
                                    onClick={() => setFormat('thermal')}
                                    className={cn(
                                        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                                        format === 'thermal'
                                            ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-800 dark:text-white'
                                            : 'text-slate-500',
                                    )}
                                >
                                    Thermal ({invoice.shop.thermal_printer_size}
                                    )
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormat('a4')}
                                    className={cn(
                                        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                                        format === 'a4'
                                            ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-800 dark:text-white'
                                            : 'text-slate-500',
                                    )}
                                >
                                    A4 GST Invoice
                                </button>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="max-h-[60vh] overflow-y-auto rounded-xl border border-slate-200 bg-slate-100/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                        {format === 'thermal' ? (
                            <ThermalReceiptView invoice={invoice} />
                        ) : (
                            <A4TaxInvoiceView invoice={invoice} />
                        )}
                    </div>

                    <DialogFooter className="flex-wrap gap-2 sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => triggerPrint('thermal')}
                            >
                                <Printer className="mr-1.5 size-3.5" />
                                Print Thermal
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => triggerPrint('a4')}
                            >
                                <FileText className="mr-1.5 size-3.5" />
                                Print A4 Invoice
                            </Button>
                            <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                            >
                                <a
                                    href={buildWhatsAppUrl(invoice)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <MessageCircle className="mr-1.5 size-3.5" />
                                    Send on WhatsApp
                                </a>
                            </Button>
                        </div>

                        {onNewSale ? (
                            <Button
                                type="button"
                                size="sm"
                                onClick={onNewSale}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                <Plus className="mr-1.5 size-3.5" />
                                New Sale
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Close
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {printPortal}
        </>
    );
}
