import {
    Barcode,
    CheckCircle2,
    Cpu,
    MessageSquare,
    Printer,
    QrCode,
    Receipt,
    Send,
    UserCog,
    Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * Interactive 3-Step Repair Workflow built with shadcn/ui Tabs, supporting light & dark modes.
 */
export function RepairWorkflow() {
    return (
        <section
            id="workflow"
            className="scroll-mt-20 border-y border-slate-200 bg-slate-50/70 py-20 sm:py-24 lg:py-28 dark:border-slate-800/80 dark:bg-slate-900/45"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-indigo-200 bg-white text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                    >
                        Interactive Repair Workflow
                    </Badge>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                        From counter drop-off to WhatsApp pickup in 3 structured
                        steps.
                    </h2>
                    <p className="mt-4 text-base text-slate-600 dark:text-slate-400">
                        Click through each stage to see how Imeyra keeps your
                        front desk, spare parts room, and technicians in sync.
                    </p>
                </div>

                <Tabs defaultValue="intake" className="mx-auto mt-12 max-w-5xl">
                    <TabsList className="grid h-auto w-full grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
                        <TabsTrigger
                            value="intake"
                            className="flex items-center justify-start gap-3 rounded-lg px-4 py-3 text-left text-slate-700 hover:text-slate-950 data-[state=active]:bg-indigo-600 data-[state=active]:text-white dark:text-slate-300 dark:hover:text-white dark:data-[state=active]:bg-indigo-600 dark:data-[state=active]:text-white"
                        >
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-800 in-data-[state=active]:bg-white/20 in-data-[state=active]:text-white dark:bg-slate-800 dark:text-slate-200">
                                01
                            </span>
                            <div>
                                <div className="text-sm font-semibold">
                                    30-Second Intake
                                </div>
                                <div className="text-[11px] opacity-80">
                                    IMEI scan &amp; QR receipt
                                </div>
                            </div>
                        </TabsTrigger>

                        <TabsTrigger
                            value="sync"
                            className="flex items-center justify-start gap-3 rounded-lg px-4 py-3 text-left text-slate-700 hover:text-slate-950 data-[state=active]:bg-indigo-600 data-[state=active]:text-white dark:text-slate-300 dark:hover:text-white dark:data-[state=active]:bg-indigo-600 dark:data-[state=active]:text-white"
                        >
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-800 in-data-[state=active]:bg-white/20 in-data-[state=active]:text-white dark:bg-slate-800 dark:text-slate-200">
                                02
                            </span>
                            <div>
                                <div className="text-sm font-semibold">
                                    Technician &amp; Parts Sync
                                </div>
                                <div className="text-[11px] opacity-80">
                                    Auto-deduct inventory
                                </div>
                            </div>
                        </TabsTrigger>

                        <TabsTrigger
                            value="pickup"
                            className="flex items-center justify-start gap-3 rounded-lg px-4 py-3 text-left text-slate-700 hover:text-slate-950 data-[state=active]:bg-indigo-600 data-[state=active]:text-white dark:text-slate-300 dark:hover:text-white dark:data-[state=active]:bg-indigo-600 dark:data-[state=active]:text-white"
                        >
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-800 in-data-[state=active]:bg-white/20 in-data-[state=active]:text-white dark:bg-slate-800 dark:text-slate-200">
                                03
                            </span>
                            <div>
                                <div className="text-sm font-semibold">
                                    WhatsApp Pickup &amp; Billing
                                </div>
                                <div className="text-[11px] opacity-80">
                                    1-click alert &amp; GST bill
                                </div>
                            </div>
                        </TabsTrigger>
                    </TabsList>

                    {/* Step 1: 30-Second Intake */}
                    <TabsContent value="intake" className="mt-6">
                        <div className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/95">
                            <div className="lg:col-span-5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                                    Step 1 • Front Desk
                                </span>
                                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                                    30-Second Intake with zero disputes later
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    Scan the device IMEI, draw the
                                    customer&apos;s unlock pattern or PIN, mark
                                    existing frame scratches, and hand over a
                                    58mm thermal QR receipt in seconds.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Auto-fetches model &amp; warranty status
                                        via IMEI
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        12-point pre-repair checklist (Mic,
                                        Speaker, Touch, SIM Tray)
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Instant WhatsApp confirmation sent to
                                        customer
                                    </li>
                                </ul>
                            </div>

                            <div className="lg:col-span-7">
                                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/75">
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                                        <div className="flex items-center gap-2">
                                            <Barcode className="size-4 text-indigo-600 dark:text-indigo-400" />
                                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                New Repair Job Card • #JC-4093
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                            <Printer className="size-3" />
                                            58mm QR Ready
                                        </span>
                                    </div>
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/80">
                                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                Device &amp; IMEI
                                            </span>
                                            <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                OnePlus 11 5G (16GB/256GB)
                                            </p>
                                            <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                                864920051183920
                                            </p>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/80">
                                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                Reported Issue &amp; Estimate
                                            </span>
                                            <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                Green Line Display + Battery
                                            </p>
                                            <p className="mt-0.5 text-[11px] font-medium text-indigo-600 tabular-nums dark:text-indigo-400">
                                                Est. ₹8,400 • Advance ₹2,000
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-900/80">
                                        <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                            <QrCode className="size-4 text-slate-500 dark:text-slate-400" />
                                            Customer live status link printed on
                                            slip
                                        </span>
                                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                            26s intake time
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Step 2: Technician & Parts Sync */}
                    <TabsContent value="sync" className="mt-6">
                        <div className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/95">
                            <div className="lg:col-span-5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                                    Step 2 • Service Bench
                                </span>
                                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                                    Assign technicians &amp; deduct spare parts
                                    automatically
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    No more missing OLED screens or forgotten
                                    battery deductions. Whenever a technician
                                    consumes a spare part on a job card, stock
                                    and job profitability update in real time.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Real-time bench queue per technician
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Part SKU barcode scan binds cost to job
                                        card
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Auto-calculates net repair margin &amp;
                                        commission
                                    </li>
                                </ul>
                            </div>

                            <div className="lg:col-span-7">
                                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/75">
                                    <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                                        <div className="flex items-center gap-2">
                                            <Wrench className="size-4 text-indigo-600 dark:text-indigo-400" />
                                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                Service Bench • #JC-4093
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                                            <UserCog className="size-3" />
                                            Assigned: Rahul K. (L3 Chip Tech)
                                        </span>
                                    </div>
                                    <div className="mt-4 space-y-2.5">
                                        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/80">
                                            <div className="flex items-center gap-2.5">
                                                <Cpu className="size-4 text-indigo-600 dark:text-indigo-400" />
                                                <div>
                                                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                        OP11 Original AMOLED
                                                        Service Pack
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                        SKU: SP-OP11-DISP • Bin
                                                        D4
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="rounded bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-700 tabular-nums dark:bg-rose-500/15 dark:text-rose-300">
                                                -1 Qty (Rem: 6)
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/80">
                                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                                Job Profit Breakdown
                                            </span>
                                            <span className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                                                Bill ₹8,400 − Parts ₹4,900 = Net
                                                ₹3,500
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Step 3: WhatsApp Pickup & Billing */}
                    <TabsContent value="pickup" className="mt-6">
                        <div className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/95">
                            <div className="lg:col-span-5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    Step 3 • Delivery &amp; GST Checkout
                                </span>
                                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                                    1-click &ldquo;Ready&rdquo; triggers
                                    WhatsApp alert &amp; GST invoice
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    The moment QC passes, Imeyra notifies your
                                    customer on WhatsApp with their pending
                                    balance, pickup code, and GST
                                    invoice—cutting inbound status calls by 80%.
                                </p>
                                <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Auto-deducts advance paid at intake
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Prints GST repair invoice with warranty
                                        terms
                                    </li>
                                    <li className="flex items-center gap-2.5">
                                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                                        Automated 90-day warranty &amp; review
                                        follow-up
                                    </li>
                                </ul>
                            </div>

                            <div className="lg:col-span-7">
                                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/75">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="size-4 text-emerald-600 dark:text-emerald-400" />
                                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                Pickup Trigger • #JC-4093
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                                            <Send className="size-3" />
                                            Marked Ready &amp; Notified
                                        </span>
                                    </div>
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
                                            <p className="font-semibold text-emerald-950 dark:text-emerald-300">
                                                WhatsApp Message Dispatched
                                            </p>
                                            <p className="mt-1.5 leading-relaxed text-emerald-900/90 dark:text-emerald-200/85">
                                                &ldquo;Hi Vikram, your OnePlus
                                                11 5G is ready! Balance due:
                                                ₹6,400 (after ₹2,000 advance).
                                                Show OTP 4821 at counter.&rdquo;
                                            </p>
                                        </div>
                                        <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/80">
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                                                    <Receipt className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                                                    GST Repair Bill
                                                </span>
                                                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                                    SAC 998716
                                                </span>
                                            </div>
                                            <div className="mt-2.5 space-y-1 text-[11px] tabular-nums">
                                                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                                                    <span>
                                                        Total (incl. 18% GST)
                                                    </span>
                                                    <span>₹8,400</span>
                                                </div>
                                                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                                                    <span>Advance Paid</span>
                                                    <span>-₹2,000</span>
                                                </div>
                                                <div className="flex justify-between border-t border-slate-100 pt-1 font-semibold text-slate-950 dark:border-slate-800 dark:text-white">
                                                    <span>
                                                        Balance Collected (UPI)
                                                    </span>
                                                    <span>₹6,400</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </section>
    );
}
