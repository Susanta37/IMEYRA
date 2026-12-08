import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRightLeft,
    Building2,
    CheckCircle2,
    Plus,
    Printer,
    Settings,
    Smartphone,
    Sparkles,
    Store,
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
import { cn } from '@/lib/utils';
import {
    index as branchesIndex,
    store as storeBranch,
    switchMethod as switchShopRoute,
    update as updateBranch,
} from '@/routes/shops';

interface BranchRow {
    id: number;
    name: string;
    slug: string;
    city: string;
    address: string;
    phone: string;
    business_type: string;
    gst_number: string | null;
    thermal_printer_size: '58mm' | '80mm';
    invoice_prefix: string;
    status: string;
    status_label: string;
    products_count: number;
    in_stock_imei_count: number;
    is_current: boolean;
    plan_name: string;
}

interface BranchesPageProps {
    branches: BranchRow[];
    plan: {
        name: string;
        max_shops: number;
    };
    ownedCount: number;
    canCreateBranch: boolean;
}

/**
 * Multi-Branch Manager with plan limit enforcement and branch POS/GST settings.
 */
export default function BranchesIndex({
    branches,
    plan,
    ownedCount,
    canCreateBranch,
}: BranchesPageProps) {
    const { props, url } = usePage();
    const { flash } = props;
    const initialActionNew = url.includes('action=new');
    const [addModalOpen, setAddModalOpen] = useState(initialActionNew);
    const [editingBranch, setEditingBranch] = useState<BranchRow | null>(null);

    const addForm = useForm({
        name: '',
        city: '',
        address: '',
        phone: '',
        business_type: 'both',
        gst_number: '',
        thermal_printer_size: '80mm',
        invoice_prefix: 'INV',
    });

    const editForm = useForm({
        name: '',
        city: '',
        address: '',
        phone: '',
        gst_number: '',
        thermal_printer_size: '80mm',
        invoice_prefix: 'INV',
    });

    const openEditModal = (branch: BranchRow) => {
        setEditingBranch(branch);
        editForm.setData({
            name: branch.name,
            city: branch.city,
            address: branch.address,
            phone: branch.phone,
            gst_number: branch.gst_number ?? '',
            thermal_printer_size: branch.thermal_printer_size ?? '80mm',
            invoice_prefix: branch.invoice_prefix ?? 'INV',
        });
    };

    const handleCreateSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        addForm.post(storeBranch.url(), {
            preserveScroll: true,
            onSuccess: () => {
                setAddModalOpen(false);
                addForm.reset();
            },
        });
    };

    const handleUpdateSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingBranch) {
            return;
        }

        editForm.patch(updateBranch.url(editingBranch.id), {
            preserveScroll: true,
            onSuccess: () => {
                setEditingBranch(null);
            },
        });
    };

    const handleSwitchBranch = (shopId: number) => {
        router.post(
            switchShopRoute.url(),
            { shop_id: shopId },
            { preserveScroll: true },
        );
    };

    const isMaxedOut = ownedCount >= plan.max_shops;

    return (
        <>
            <Head title="Branches & Settings" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                                Branches &amp; Store Settings
                            </h1>
                            <Badge
                                variant="outline"
                                className="border-indigo-200 bg-indigo-50 text-indigo-700 tabular-nums dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                            >
                                {ownedCount} / {plan.max_shops} Branches Used
                            </Badge>
                        </div>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            Switch active branches, configure GSTIN &amp;
                            thermal printer paper size, and expand stores under{' '}
                            <span className="font-medium text-slate-900 dark:text-slate-200">
                                {plan.name}
                            </span>
                            .
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={() => setAddModalOpen(true)}
                        className="bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        <Plus className="mr-1.5 size-4" />
                        Add New Branch
                    </Button>
                </div>

                {flash?.status && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                        {flash.status}
                    </div>
                )}

                {isMaxedOut && (
                    <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-4 sm:flex-row sm:items-center dark:border-amber-500/30 dark:bg-amber-500/10">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                            <div>
                                <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                                    Branch Limit Reached ({ownedCount} /{' '}
                                    {plan.max_shops})
                                </p>
                                <p className="text-xs text-amber-800 dark:text-amber-300">
                                    Your {plan.name} plan allows up to{' '}
                                    {plan.max_shops} branch(es). Upgrade to
                                    Multi-Branch Enterprise to manage up to 10
                                    mobile outlets &amp; godowns.
                                </p>
                            </div>
                        </div>
                        <Badge className="w-fit bg-amber-600 text-white">
                            <Sparkles className="mr-1 size-3" />
                            Upgrade Plan
                        </Badge>
                    </div>
                )}

                {/* Branch Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {branches.map((branch) => (
                        <Card
                            key={branch.id}
                            className={cn(
                                'flex flex-col justify-between border-slate-200 bg-white text-slate-950 shadow-2xs transition-all dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50',
                                branch.is_current &&
                                    'border-indigo-600 ring-2 ring-indigo-600/25 dark:border-indigo-500',
                            )}
                        >
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                            <Store className="size-4.5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-base">
                                                {branch.name}
                                            </CardTitle>
                                            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                                                {branch.city}
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                    >
                                        <CheckCircle2 className="mr-1 size-3" />
                                        {branch.status_label}
                                    </Badge>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4 text-xs">
                                <div className="space-y-1.5 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500">
                                            GSTIN
                                        </span>
                                        <span className="font-mono font-medium">
                                            {branch.gst_number ??
                                                'Unregistered'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500">
                                            Printer / Prefix
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-medium">
                                            <Printer className="size-3 text-slate-400" />
                                            {branch.thermal_printer_size} •{' '}
                                            {branch.invoice_prefix}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500">
                                            Catalog / IMEI Stock
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                                            <Smartphone className="size-3 text-indigo-500" />
                                            {branch.products_count} SKUs •{' '}
                                            {branch.in_stock_imei_count} IMEIs
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {branch.is_current ? (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="secondary"
                                            disabled
                                            className="flex-1 text-xs"
                                        >
                                            Active Branch
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() =>
                                                handleSwitchBranch(branch.id)
                                            }
                                            className="flex-1 bg-indigo-600 text-xs text-white hover:bg-indigo-700"
                                        >
                                            <ArrowRightLeft className="mr-1.5 size-3.5" />
                                            Switch to Branch
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => openEditModal(branch)}
                                        className="border-slate-200 text-xs dark:border-slate-800"
                                    >
                                        <Settings className="mr-1.5 size-3.5" />
                                        Settings
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Add Branch Modal */}
            <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Building2 className="size-4 text-indigo-600" />
                            Add New Shop Branch
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Branch usage: {ownedCount} / {plan.max_shops} under{' '}
                            {plan.name}.
                        </DialogDescription>
                    </DialogHeader>

                    {!canCreateBranch ? (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                                <p className="font-semibold">
                                    Plan Branch Limit Reached
                                </p>
                                <p className="mt-1 text-xs">
                                    Your {plan.name} plan allows{' '}
                                    {plan.max_shops} branch(es). Upgrade to
                                    Multi-Branch Enterprise to create up to 10
                                    branches with inter-branch IMEI transfers.
                                </p>
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setAddModalOpen(false)}
                                >
                                    Close
                                </Button>
                            </DialogFooter>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleCreateSubmit}
                            className="space-y-4"
                        >
                            {(
                                addForm.errors as Record<
                                    string,
                                    string | undefined
                                >
                            ).branch_limit && (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                    {
                                        (
                                            addForm.errors as Record<
                                                string,
                                                string | undefined
                                            >
                                        ).branch_limit
                                    }
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="branch_name">
                                        Branch Name
                                    </Label>
                                    <Input
                                        id="branch_name"
                                        value={addForm.data.name}
                                        onChange={(e) =>
                                            addForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g., Koramangala Store"
                                        required
                                    />
                                    {addForm.errors.name && (
                                        <p className="text-xs text-rose-600">
                                            {addForm.errors.name}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="branch_city">City</Label>
                                    <Input
                                        id="branch_city"
                                        value={addForm.data.city}
                                        onChange={(e) =>
                                            addForm.setData(
                                                'city',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Bengaluru"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="branch_address">
                                    Full Address
                                </Label>
                                <Input
                                    id="branch_address"
                                    value={addForm.data.address}
                                    onChange={(e) =>
                                        addForm.setData(
                                            'address',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="80 Feet Road, 4th Block"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="branch_phone">
                                        Branch Phone
                                    </Label>
                                    <Input
                                        id="branch_phone"
                                        value={addForm.data.phone}
                                        onChange={(e) =>
                                            addForm.setData(
                                                'phone',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="9845012345"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="branch_gst">
                                        GSTIN (Optional)
                                    </Label>
                                    <Input
                                        id="branch_gst"
                                        value={addForm.data.gst_number}
                                        onChange={(e) =>
                                            addForm.setData(
                                                'gst_number',
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        maxLength={15}
                                        placeholder="29ABCDE1234F1Z5"
                                        className="font-mono uppercase"
                                    />
                                    {addForm.errors.gst_number && (
                                        <p className="text-xs text-rose-600">
                                            {addForm.errors.gst_number}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label>Thermal Printer</Label>
                                    <Select
                                        value={
                                            addForm.data.thermal_printer_size
                                        }
                                        onValueChange={(value) =>
                                            addForm.setData(
                                                'thermal_printer_size',
                                                value,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="80mm">
                                                80mm Thermal Roll
                                            </SelectItem>
                                            <SelectItem value="58mm">
                                                58mm Compact Roll
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="branch_prefix">
                                        Invoice Prefix
                                    </Label>
                                    <Input
                                        id="branch_prefix"
                                        value={addForm.data.invoice_prefix}
                                        onChange={(e) =>
                                            addForm.setData(
                                                'invoice_prefix',
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        maxLength={12}
                                        className="font-mono uppercase"
                                    />
                                </div>
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setAddModalOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={addForm.processing}
                                    className="bg-indigo-600 text-white hover:bg-indigo-700"
                                >
                                    Create Branch
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Branch Settings Modal */}
            <Dialog
                open={editingBranch !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingBranch(null);
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>
                            Branch Settings — {editingBranch?.name}
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 dark:text-slate-400">
                            Configure store address, GSTIN, thermal printer
                            width, and invoice numbering prefix.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUpdateSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="edit_name">Branch Name</Label>
                                <Input
                                    id="edit_name"
                                    value={editForm.data.name}
                                    onChange={(e) =>
                                        editForm.setData('name', e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="edit_city">City</Label>
                                <Input
                                    id="edit_city"
                                    value={editForm.data.city}
                                    onChange={(e) =>
                                        editForm.setData('city', e.target.value)
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit_address">Address</Label>
                            <Input
                                id="edit_address"
                                value={editForm.data.address}
                                onChange={(e) =>
                                    editForm.setData('address', e.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="edit_phone">Phone</Label>
                                <Input
                                    id="edit_phone"
                                    value={editForm.data.phone}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'phone',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="edit_gst">GSTIN</Label>
                                <Input
                                    id="edit_gst"
                                    value={editForm.data.gst_number}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'gst_number',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    maxLength={15}
                                    className="font-mono uppercase"
                                />
                                {editForm.errors.gst_number && (
                                    <p className="text-xs text-rose-600">
                                        {editForm.errors.gst_number}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Thermal Printer Size</Label>
                                <Select
                                    value={editForm.data.thermal_printer_size}
                                    onValueChange={(value) =>
                                        editForm.setData(
                                            'thermal_printer_size',
                                            value,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="80mm">
                                            80mm Thermal Print
                                        </SelectItem>
                                        <SelectItem value="58mm">
                                            58mm Thermal Print
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="edit_prefix">
                                    Invoice Prefix
                                </Label>
                                <Input
                                    id="edit_prefix"
                                    value={editForm.data.invoice_prefix}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'invoice_prefix',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    maxLength={12}
                                    className="font-mono uppercase"
                                    required
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingBranch(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Save Settings
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

BranchesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Branches & Settings',
            href: branchesIndex(),
        },
    ],
};
