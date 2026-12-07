import { Check, Minus, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ComparisonRow {
    capability: string;
    generic: string;
    imeyra: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
    {
        capability: 'Inventory Granularity',
        generic: 'Quantity-only SKUs (misses stolen or swapped units)',
        imeyra: '15-digit IMEI 1 & IMEI 2 tracking per handset',
    },
    {
        capability: 'Repair Intake & Tracking',
        generic: 'Handwritten paper slips & lost device histories',
        imeyra: 'Digital QR Job Cards, lock pattern & intake photos',
    },
    {
        capability: 'Customer Status Updates',
        generic: 'Manual phone calls all day ("Is my phone ready?")',
        imeyra: 'Automated WhatsApp status alerts & GST PDF bills',
    },
    {
        capability: 'Used & Exchange Phones',
        generic: 'No ID verification or refurbishment cost tracking',
        imeyra: 'Seller Aadhaar KYC, refurb log & exact net margin',
    },
    {
        capability: 'Spare Parts & Technicians',
        generic: 'Manual Excel sheets; zero accountability for parts',
        imeyra: 'Auto-deduct parts per job card + tech commissions',
    },
    {
        capability: 'Counter Checkout & EMI',
        generic: 'Basic Cash/Card only; manual EMI reconciliation',
        imeyra: '10s split bill: Cash + UPI + Bajaj/TVS Finance EMI',
    },
];

/**
 * Side-by-side comparison showing why mobile shops outgrow generic retail/grocery billing apps.
 */
export function ComparisonTable() {
    return (
        <section
            id="comparison"
            className="scroll-mt-20 bg-white py-20 sm:py-24 lg:py-28 dark:bg-slate-950"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    >
                        Why Switch
                    </Badge>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                        Generic Billing Software vs. Imeyra
                    </h2>
                    <p className="mt-4 text-base text-slate-600 dark:text-slate-400">
                        Grocery and kirana billing apps weren&apos;t engineered
                        for serialized IMEIs, repair benches, or Bajaj Finance
                        split checkouts.
                    </p>
                </div>

                <div className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/75">
                    <div className="grid grid-cols-1 border-b border-slate-200 bg-slate-50/90 md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
                        <div className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 uppercase md:col-span-4 dark:text-slate-400">
                            Workflow Area
                        </div>
                        <div className="hidden border-l border-slate-200 px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 uppercase md:col-span-4 md:block dark:border-slate-800 dark:text-slate-400">
                            Generic Billing Software
                        </div>
                        <div className="hidden border-l border-indigo-200/80 bg-indigo-50/70 px-6 py-4 text-xs font-semibold tracking-wider text-indigo-700 uppercase md:col-span-4 md:block dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                            Imeyra Mobile OS
                        </div>
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                        {COMPARISON_ROWS.map((row) => (
                            <div
                                key={row.capability}
                                className="grid grid-cols-1 md:grid-cols-12"
                            >
                                <div className="flex items-center px-6 py-4 text-sm font-semibold text-slate-950 md:col-span-4 dark:text-white">
                                    {row.capability}
                                </div>

                                <div className="flex items-start gap-2.5 border-t border-slate-100 px-6 py-4 text-sm text-slate-500 md:col-span-4 md:border-t-0 md:border-l md:border-slate-200 dark:border-slate-800 dark:text-slate-400 dark:md:border-slate-800">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                        <X className="size-3" />
                                    </span>
                                    <span>{row.generic}</span>
                                </div>

                                <div className="flex items-start gap-2.5 border-t border-indigo-100 bg-indigo-50/35 px-6 py-4 text-sm font-medium text-slate-900 md:col-span-4 md:border-t-0 md:border-l md:border-indigo-200/80 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-slate-100 dark:md:border-indigo-500/25">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                        <Check className="size-3" />
                                    </span>
                                    <span>{row.imeyra}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/80 px-6 py-3.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        <span className="flex items-center gap-1.5">
                            <Minus className="size-3.5 text-slate-400 dark:text-slate-500" />
                            Import your existing stock via Excel / CSV in under
                            5 minutes.
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                            Built for Indian GST &amp; IMEI compliance
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
