import { Head, useForm, usePage } from '@inertiajs/react';
import { Phone, Plus, Truck } from 'lucide-react';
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
    index as suppliersIndex,
    store as storeSupplierRoute,
} from '@/routes/suppliers';

interface SupplierRow {
    id: number;
    name: string;
    company_name: string | null;
    phone: string;
    gst_number: string | null;
    address: string | null;
    opening_balance: number;
    imei_units_count: number;
}

/**
 * Branch-scoped supplier and distributor directory.
 */
export default function SuppliersIndex({
    suppliers,
}: {
    suppliers: SupplierRow[];
}) {
    const { flash } = usePage().props;
    const [open, setOpen] = useState(false);

    const form = useForm({
        name: '',
        company_name: '',
        phone: '',
        gst_number: '',
        address: '',
        opening_balance: '0',
    });

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(storeSupplierRoute.url(), {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                form.reset();
            },
        });
    };

    return (
        <>
            <Head title="Suppliers" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                            Suppliers &amp; Distributors
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                            Manage wholesale handset distributors and spare-part
                            vendors for this branch.
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={() => setOpen(true)}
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

                {suppliers.length === 0 ? (
                    <Card className="border-slate-200 bg-white py-12 text-center shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                        <CardContent className="flex flex-col items-center gap-3">
                            <Truck className="size-8 text-slate-400" />
                            <p className="text-sm font-medium">
                                No suppliers added for this branch yet
                            </p>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setOpen(true)}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Add First Supplier
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {suppliers.map((supplier) => (
                            <Card
                                key={supplier.id}
                                className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50"
                            >
                                <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <CardTitle className="text-base">
                                                {supplier.name}
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                {supplier.company_name ??
                                                    'Direct Distributor'}
                                            </CardDescription>
                                        </div>
                                        <Badge variant="secondary">
                                            {supplier.imei_units_count} IMEIs
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                                    <p className="flex items-center gap-1.5">
                                        <Phone className="size-3.5 text-slate-400" />
                                        {supplier.phone}
                                    </p>
                                    {supplier.gst_number && (
                                        <p className="font-mono">
                                            GSTIN: {supplier.gst_number}
                                        </p>
                                    )}
                                    {supplier.address && (
                                        <p className="truncate">
                                            {supplier.address}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                    <DialogHeader>
                        <DialogTitle>Add Supplier</DialogTitle>
                        <DialogDescription>
                            Link incoming IMEI batches and purchase bills to
                            this supplier.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="sup_name">Contact Name</Label>
                            <Input
                                id="sup_name"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="sup_company">Company Name</Label>
                            <Input
                                id="sup_company"
                                value={form.data.company_name}
                                onChange={(e) =>
                                    form.setData('company_name', e.target.value)
                                }
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_phone">Phone</Label>
                                <Input
                                    id="sup_phone"
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="sup_gst">GSTIN</Label>
                                <Input
                                    id="sup_gst"
                                    value={form.data.gst_number}
                                    onChange={(e) =>
                                        form.setData(
                                            'gst_number',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    className="font-mono uppercase"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="sup_address">Address</Label>
                            <Input
                                id="sup_address"
                                value={form.data.address}
                                onChange={(e) =>
                                    form.setData('address', e.target.value)
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="bg-indigo-600 text-white hover:bg-indigo-700"
                            >
                                Save Supplier
                            </Button>
                        </DialogFooter>
                    </form>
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
