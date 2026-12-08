import { Check, ChevronsUpDown, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { store as storeSupplierRoute } from '@/routes/suppliers';

export interface QuickSupplierOption {
    id: number;
    name: string;
    company_name: string | null;
    phone: string;
    supplier_type: string;
    supplier_type_label: string;
}

interface QuickAddSupplierModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (supplier: QuickSupplierOption) => void;
}

function readXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }

    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));

    return match ? decodeURIComponent(match.split('=')[1] ?? '') : '';
}

/**
 * Compact modal to create a supplier via JSON without closing parent inventory drawers.
 */
export function QuickAddSupplierModal({
    open,
    onOpenChange,
    onCreated,
}: QuickAddSupplierModalProps) {
    const [name, setName] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [phone, setPhone] = useState('');
    const [supplierType, setSupplierType] = useState('wholesaler');
    const [gstNumber, setGstNumber] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const resetFields = () => {
        setName('');
        setCompanyName('');
        setPhone('');
        setSupplierType('wholesaler');
        setGstNumber('');
        setErrors({});
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        event.stopPropagation();
        setSubmitting(true);
        setErrors({});

        try {
            const response = await fetch(storeSupplierRoute.url(), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': readXsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    name: name.trim(),
                    company_name: companyName.trim() || null,
                    phone: phone.trim(),
                    supplier_type: supplierType,
                    gst_number: gstNumber.trim().toUpperCase() || null,
                }),
            });

            const payload = (await response.json()) as {
                supplier?: QuickSupplierOption;
                errors?: Record<string, string[]>;
                message?: string;
            };

            if (!response.ok || !payload.supplier) {
                const flatErrors: Record<string, string> = {};
                if (payload.errors) {
                    for (const [key, messages] of Object.entries(
                        payload.errors,
                    )) {
                        flatErrors[key] = messages[0] ?? 'Invalid value.';
                    }
                } else {
                    flatErrors.general =
                        payload.message ?? 'Could not create supplier.';
                }
                setErrors(flatErrors);
                return;
            }

            onCreated(payload.supplier);
            toast.success(`Supplier "${payload.supplier.name}" added.`);
            resetFields();
            onOpenChange(false);
        } catch {
            setErrors({ general: 'Network error while saving supplier.' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    resetFields();
                }
                onOpenChange(nextOpen);
            }}
        >
            <DialogContent className="border-slate-200 bg-white text-slate-950 sm:max-w-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <Plus className="size-4 text-indigo-600" />
                        Quick Add Supplier
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                        Create a supplier and auto-select them on your current
                        stock entry.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    {errors.general && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                            {errors.general}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="qa_sup_name">Contact Name *</Label>
                            <Input
                                id="qa_sup_name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Suresh Mehta"
                                required
                            />
                            {errors.name && (
                                <p className="text-xs text-rose-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="qa_sup_company">Company Name</Label>
                            <Input
                                id="qa_sup_company"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="e.g., Metro Telecom"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="qa_sup_phone">
                                Mobile Number *
                            </Label>
                            <div className="flex">
                                <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950">
                                    +91
                                </span>
                                <Input
                                    id="qa_sup_phone"
                                    value={phone}
                                    onChange={(e) =>
                                        setPhone(
                                            e.target.value
                                                .replace(/\D/g, '')
                                                .slice(0, 10),
                                        )
                                    }
                                    placeholder="9845012345"
                                    className="rounded-l-none font-mono"
                                    required
                                />
                            </div>
                            {errors.phone && (
                                <p className="text-xs text-rose-600">
                                    {errors.phone}
                                </p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label>Supplier Type</Label>
                            <Select
                                value={supplierType}
                                onValueChange={setSupplierType}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="distributor">
                                        Distributor
                                    </SelectItem>
                                    <SelectItem value="wholesaler">
                                        Wholesaler
                                    </SelectItem>
                                    <SelectItem value="spare_parts">
                                        Spare Parts
                                    </SelectItem>
                                    <SelectItem value="used_phone_dealer">
                                        Used Phone Dealer
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="qa_sup_gst">
                            15-Digit GSTIN (Optional)
                        </Label>
                        <Input
                            id="qa_sup_gst"
                            value={gstNumber}
                            onChange={(e) =>
                                setGstNumber(e.target.value.toUpperCase())
                            }
                            maxLength={15}
                            placeholder="29ABCDE1234F1Z5"
                            className="font-mono uppercase"
                        />
                        {errors.gst_number && (
                            <p className="text-xs text-rose-600">
                                {errors.gst_number}
                            </p>
                        )}
                    </div>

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
                            disabled={submitting}
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            {submitting ? 'Saving...' : 'Create & Select'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface OptionalSupplierFieldsProps {
    suppliers: QuickSupplierOption[];
    supplierId: string;
    invoiceNo: string;
    onSupplierChange: (supplierId: string) => void;
    onInvoiceChange: (invoiceNo: string) => void;
    onQuickAddClick: () => void;
    idPrefix: string;
}

/**
 * Reusable searchable Optional Supplier selector (+ Quick Add button) and Invoice No. input.
 */
export function OptionalSupplierFields({
    suppliers,
    supplierId,
    invoiceNo,
    onSupplierChange,
    onInvoiceChange,
    onQuickAddClick,
    idPrefix,
}: OptionalSupplierFieldsProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [query, setQuery] = useState('');

    const selected = suppliers.find((sup) => String(sup.id) === supplierId);
    const formatOptionLabel = (sup: QuickSupplierOption) => {
        const companyPart = sup.company_name ? `${sup.company_name} — ` : '';
        return `${companyPart}${sup.name} (${sup.supplier_type_label})`;
    };

    const normalized = query.trim().toLowerCase();
    const filteredSuppliers = suppliers.filter((sup) => {
        if (normalized === '') {
            return true;
        }
        return (
            sup.name.toLowerCase().includes(normalized) ||
            (sup.company_name?.toLowerCase().includes(normalized) ?? false) ||
            sup.supplier_type_label.toLowerCase().includes(normalized) ||
            sup.phone.includes(normalized)
        );
    });

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={`${idPrefix}_supplier_btn`}>
                        Supplier (Optional)
                    </Label>
                    <button
                        type="button"
                        onClick={onQuickAddClick}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                        <Plus className="size-3" />
                        Quick Add
                    </button>
                </div>

                <DropdownMenu
                    open={menuOpen}
                    onOpenChange={(nextOpen) => {
                        setMenuOpen(nextOpen);
                        if (!nextOpen) {
                            setQuery('');
                        }
                    }}
                >
                    <DropdownMenuTrigger asChild>
                        <Button
                            id={`${idPrefix}_supplier_btn`}
                            type="button"
                            variant="outline"
                            className="h-9 w-full justify-between border-slate-200 bg-white px-3 text-xs font-normal text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                        >
                            <span className="truncate">
                                {selected
                                    ? formatOptionLabel(selected)
                                    : 'None / Direct Purchase'}
                            </span>
                            <ChevronsUpDown className="ml-2 size-3.5 shrink-0 opacity-50" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="start"
                        className="w-72 border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div className="relative mb-1.5">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.stopPropagation()}
                                placeholder="Search supplier..."
                                className="h-8 pl-8 text-xs"
                            />
                        </div>
                        <DropdownMenuItem
                            onClick={() => {
                                onSupplierChange('');
                                setMenuOpen(false);
                            }}
                            className="flex items-center justify-between text-xs"
                        >
                            <span>None / Direct Purchase</span>
                            {supplierId === '' && (
                                <Check className="size-3.5 text-indigo-600" />
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <div className="max-h-48 overflow-y-auto">
                            {filteredSuppliers.length === 0 ? (
                                <p className="px-2 py-3 text-center text-xs text-slate-500">
                                    No matching suppliers.
                                </p>
                            ) : (
                                filteredSuppliers.map((sup) => (
                                    <DropdownMenuItem
                                        key={sup.id}
                                        onClick={() => {
                                            onSupplierChange(String(sup.id));
                                            setMenuOpen(false);
                                        }}
                                        className="flex items-center justify-between gap-2 text-xs"
                                    >
                                        <span className="truncate">
                                            {formatOptionLabel(sup)}
                                        </span>
                                        {String(sup.id) === supplierId && (
                                            <Check className="size-3.5 shrink-0 text-indigo-600" />
                                        )}
                                    </DropdownMenuItem>
                                ))
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="space-y-1.5">
                <Label htmlFor={`${idPrefix}_invoice_no`}>
                    Supplier Invoice / Bill No.
                </Label>
                <Input
                    id={`${idPrefix}_invoice_no`}
                    value={invoiceNo}
                    onChange={(e) => onInvoiceChange(e.target.value)}
                    placeholder="e.g., INV-2026-441"
                    className="h-9 text-xs"
                />
            </div>
        </div>
    );
}
