import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    CheckCircle2,
    Clock,
    PackageCheck,
    Plus,
    Truck,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
    index as transfersIndex,
    receive as receiveTransferRoute,
    store as storeTransferRoute,
} from '@/routes/inventory/transfers';
import { index as branchesIndex } from '@/routes/shops';

interface TransferRow {
    id: number;
    status: string;
    status_label: string;
    notes: string | null;
    created_at: string | null;
    from_shop: { id: number; name: string; city: string };
    to_shop: { id: number; name: string; city: string };
    initiated_by: string;
    received_by: string | null;
    can_receive: boolean;
    items: {
        id: number;
        product_name: string;
        sku_code: string;
        imei_1: string | null;
        variant: string | null;
        quantity: number;
    }[];
}

interface TransfersPageProps {
    transfers: TransferRow[];
    otherBranches: { id: number; name: string; city: string }[];
    availableImeis: {
        id: number;
        imei_1: string;
        product_name: string;
        color: string | null;
        ram_storage: string | null;
    }[];
    availableSkus: {
        id: number;
        name: string;
        sku_code: string;
        stock_quantity: number;
    }[];
}

/**
 * Inter-branch stock transfer dispatcher and incoming delivery confirmation console.
 */
export default function TransfersIndex({
    transfers,
    otherBranches,
    availableImeis,
}: TransfersPageProps) {
    const { flash } = usePage().props;
    const [dialogOpen, setDialogOpen] = useState(false);
    const [toBranchId, setToBranchId] = useState<string>(
        otherBranches[0] ? String(otherBranches[0].id) : '',
    );
    const [selectedImeiIds, setSelectedImeiIds] = useState<number[]>([]);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const toggleImei = (id: number) => {
        setSelectedImeiIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id],
        );
    };

    const handleCreateTransfer = (event: React.FormEvent) => {
        event.preventDefault();
        if (!toBranchId || selectedImeiIds.length === 0) {
            return;
        }

        setSubmitting(true);
        router.post(
            storeTransferRoute.url(),
            {
                to_shop_id: Number(toBranchId),
                imei_unit_ids: selectedImeiIds,
                notes: notes.trim() || undefined,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDialogOpen(false);
                    setSelectedImeiIds([]);
                    setNotes('');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleReceive = (transferId: number) => {
        router.post(
            receiveTransferRoute.url(transferId),
            {},
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Stock Transfers" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            Inter-Branch Stock Transfers
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            Move serialized handsets and accessories between
                            your active branches with full audit trail.
                        </p>
                    </div>

                    {otherBranches.length > 0 ? (
                        <Button
                            type="button"
                            onClick={() => setDialogOpen(true)}
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            <Plus className="mr-1.5 size-4" />
                            New Transfer
                        </Button>
                    ) : (
                        <Button asChild variant="outline">
                            <Link href={branchesIndex.url()}>
                                Add Second Branch First
                            </Link>
                        </Button>
                    )}
                </div>

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader className="border-b border-slate-200 pb-4 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <ArrowLeftRight className="size-4 text-indigo-600 dark:text-indigo-400" />
                            <CardTitle className="text-base">
                                Transfer Ledger
                            </CardTitle>
                        </div>
                        <CardDescription className="text-slate-500 dark:text-slate-400">
                            Incoming shipments awaiting confirmation and
                            dispatched stock movements.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-0">
                        {transfers.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center text-sm text-slate-500">
                                <Truck className="size-8 text-slate-400" />
                                <p>No stock transfers recorded yet.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-200 dark:divide-slate-800">
                                {transfers.map((transfer) => (
                                    <div
                                        key={transfer.id}
                                        className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                                    #TR-{transfer.id}
                                                </span>
                                                <span className="text-sm font-semibold">
                                                    {transfer.from_shop.name} →{' '}
                                                    {transfer.to_shop.name}
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        transfer.status ===
                                                        'received'
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                            : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                                                    }
                                                >
                                                    {transfer.status ===
                                                    'received' ? (
                                                        <CheckCircle2 className="mr-1 size-3" />
                                                    ) : (
                                                        <Clock className="mr-1 size-3" />
                                                    )}
                                                    {transfer.status_label}
                                                </Badge>
                                            </div>

                                            <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
                                                {transfer.items.map((item) => (
                                                    <span
                                                        key={item.id}
                                                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-800"
                                                    >
                                                        {item.product_name}
                                                        {item.imei_1
                                                            ? ` (${item.imei_1})`
                                                            : ` ×${item.quantity}`}
                                                    </span>
                                                ))}
                                            </div>

                                            <p className="text-xs text-slate-500">
                                                Sent by {transfer.initiated_by}
                                                {transfer.created_at
                                                    ? ` on ${transfer.created_at}`
                                                    : ''}
                                                {transfer.received_by
                                                    ? ` • Received by ${transfer.received_by}`
                                                    : ''}
                                            </p>
                                        </div>

                                        {transfer.can_receive && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    handleReceive(transfer.id)
                                                }
                                                className="shrink-0 bg-emerald-600 text-white hover:bg-emerald-700"
                                            >
                                                <PackageCheck className="mr-1.5 size-4" />
                                                Confirm Delivery
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>Dispatch Stock Transfer</DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Select in-stock IMEIs from this branch to transfer.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateTransfer} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Destination Branch</Label>
                            <Select
                                value={toBranchId}
                                onValueChange={setToBranchId}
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
                            <Label>
                                Select IMEIs ({selectedImeiIds.length})
                            </Label>
                            <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-slate-800">
                                {availableImeis.length === 0 ? (
                                    <p className="py-4 text-center text-xs text-slate-500">
                                        No in-stock IMEIs available in this
                                        branch.
                                    </p>
                                ) : (
                                    availableImeis.map((unit) => {
                                        const checked =
                                            selectedImeiIds.includes(unit.id);
                                        return (
                                            <button
                                                key={unit.id}
                                                type="button"
                                                onClick={() =>
                                                    toggleImei(unit.id)
                                                }
                                                className={`flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left text-xs ${
                                                    checked
                                                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15'
                                                        : 'border-slate-200 dark:border-slate-800'
                                                }`}
                                            >
                                                <div>
                                                    <p className="font-semibold">
                                                        {unit.product_name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-slate-500">
                                                        {unit.imei_1} •{' '}
                                                        {unit.ram_storage ?? ''}
                                                    </p>
                                                </div>
                                                {checked && (
                                                    <CheckCircle2 className="size-4 text-indigo-600" />
                                                )}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="tr_notes">Notes</Label>
                            <Input
                                id="tr_notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Courier / hand-carry reference"
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    submitting ||
                                    !toBranchId ||
                                    selectedImeiIds.length === 0
                                }
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Dispatch Stock
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

TransfersIndex.layout = {
    breadcrumbs: [
        {
            title: 'Stock Transfers',
            href: transfersIndex(),
        },
    ],
};
