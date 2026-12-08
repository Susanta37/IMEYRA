import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useState } from 'react';
import { ReceiptModal } from '@/components/pos/ReceiptModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { index as posInvoicesIndex } from '@/routes/pos/invoices';
import type { InvoicePayload } from '@/types/pos';

function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;
}

/**
 * Full GST Invoice Detail View with instant Thermal & A4 Reprint Modal.
 */
export default function InvoiceShow({ invoice }: { invoice: InvoicePayload }) {
    const [receiptOpen, setReceiptOpen] = useState(false);

    return (
        <>
            <Head title={`Invoice ${invoice.invoice_number}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <Button asChild variant="outline" size="icon">
                            <Link href={posInvoicesIndex.url()}>
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="font-mono text-xl font-bold text-slate-950 dark:text-white">
                                    {invoice.invoice_number}
                                </h1>
                                <Badge variant="outline">
                                    {invoice.payment_status_label}
                                </Badge>
                            </div>
                            <p className="text-xs text-slate-500">
                                {invoice.created_at} • Cashier:{' '}
                                {invoice.cashier_name} •{' '}
                                {invoice.tax_mode_label}
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        onClick={() => setReceiptOpen(true)}
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        <Printer className="mr-1.5 size-4" />
                        Print / WhatsApp Share
                    </Button>
                </div>

                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
                        <CardTitle className="text-base">
                            {invoice.customer?.name ?? 'Walk-in Customer'}
                        </CardTitle>
                        <CardDescription className="text-xs">
                            {invoice.customer
                                ? `${invoice.customer.phone}${invoice.customer.gst_number ? ` • GSTIN ${invoice.customer.gst_number}` : ''}`
                                : 'Walk-in retail invoice'}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6 pt-6">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase dark:border-slate-800">
                                    <tr>
                                        <th className="py-2 pr-4">Item</th>
                                        <th className="px-3 py-2">HSN</th>
                                        <th className="px-3 py-2 text-right">
                                            Qty
                                        </th>
                                        <th className="px-3 py-2 text-right">
                                            Unit Price
                                        </th>
                                        <th className="px-3 py-2 text-right">
                                            Disc
                                        </th>
                                        <th className="px-3 py-2 text-right">
                                            GST
                                        </th>
                                        <th className="py-2 pl-3 text-right">
                                            Line Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                    {invoice.items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3 pr-4">
                                                <p className="font-semibold">
                                                    {item.product_name}
                                                </p>
                                                {item.imei_snapshot && (
                                                    <p className="font-mono text-[11px] text-slate-500">
                                                        IMEI:{' '}
                                                        {item.imei_snapshot}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-3 py-3 font-mono">
                                                {item.hsn_code ?? '—'}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {item.quantity}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {formatInr(item.unit_price)}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {formatInr(item.discount)}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {item.gst_rate}% (
                                                {formatInr(item.tax_amount)})
                                            </td>
                                            <td className="py-3 pl-3 text-right font-semibold tabular-nums">
                                                {formatInr(item.line_total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-4 md:grid-cols-2 dark:border-slate-800">
                            <div className="space-y-2 text-xs">
                                <p className="font-semibold text-slate-700 dark:text-slate-300">
                                    Payments Recorded
                                </p>
                                {invoice.payments.length === 0 ? (
                                    <p className="text-slate-500">
                                        Unpaid Udhaar invoice.
                                    </p>
                                ) : (
                                    invoice.payments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800"
                                        >
                                            <span>
                                                {payment.payment_method_label}
                                                {payment.finance_provider
                                                    ? ` • ${payment.finance_provider}`
                                                    : ''}
                                                {payment.reference_no
                                                    ? ` (${payment.reference_no})`
                                                    : ''}
                                            </span>
                                            <span className="font-semibold tabular-nums">
                                                {formatInr(payment.amount)}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="space-y-1.5 text-xs tabular-nums">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        Taxable Subtotal
                                    </span>
                                    <span>{formatInr(invoice.subtotal)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">
                                        CGST / SGST
                                    </span>
                                    <span>
                                        {formatInr(invoice.cgst_amount)} +{' '}
                                        {formatInr(invoice.sgst_amount)}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold dark:border-slate-800">
                                    <span>Grand Total</span>
                                    <span>
                                        {formatInr(invoice.grand_total)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-emerald-600">
                                    <span>Paid</span>
                                    <span>
                                        {formatInr(invoice.paid_amount)}
                                    </span>
                                </div>
                                {invoice.due_amount > 0 && (
                                    <div className="flex justify-between font-semibold text-amber-600">
                                        <span>Due / Udhaar</span>
                                        <span>
                                            {formatInr(invoice.due_amount)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <ReceiptModal
                invoice={invoice}
                open={receiptOpen}
                onOpenChange={setReceiptOpen}
            />
        </>
    );
}

InvoiceShow.layout = {
    breadcrumbs: [
        {
            title: 'Sales Invoices',
            href: posInvoicesIndex(),
        },
    ],
};
