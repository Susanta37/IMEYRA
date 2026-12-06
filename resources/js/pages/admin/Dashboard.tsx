import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    LogOut,
    ShieldCheck,
    Store,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '@/components/landing/BrandLogo';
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
import { logout } from '@/routes';

interface AdminShopRow {
    id: number;
    name: string;
    city: string;
    phone: string;
    gst_number: string | null;
    business_type: string;
    status: 'pending_approval' | 'active' | 'suspended' | 'rejected';
    status_label: string;
    rejection_reason: string | null;
    created_at: string | null;
    owner: {
        name: string;
        email: string;
        phone: string | null;
    };
    plan: {
        name: string;
        requires_admin_approval: boolean;
    };
}

interface AdminDashboardProps {
    shops: AdminShopRow[];
    stats: {
        pending: number;
        active: number;
        rejected: number;
    };
}

/**
 * Super Admin tenant queue for approving or rejecting shop onboarding requests.
 */
export default function AdminDashboard({ shops, stats }: AdminDashboardProps) {
    const { flash } = usePage().props;
    const [rejectingShop, setRejectingShop] = useState<AdminShopRow | null>(
        null,
    );
    const [rejectionReason, setRejectionReason] = useState('');
    const [submittingId, setSubmittingId] = useState<number | null>(null);

    const handleApprove = (shopId: number) => {
        setSubmittingId(shopId);
        router.post(
            `/admin/shops/${shopId}/approve`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setSubmittingId(null),
            },
        );
    };

    const handleRejectSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!rejectingShop || rejectionReason.trim().length < 5) {
            return;
        }

        const targetId = rejectingShop.id;
        setSubmittingId(targetId);
        router.post(
            `/admin/shops/${targetId}/reject`,
            { rejection_reason: rejectionReason.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRejectingShop(null);
                    setRejectionReason('');
                },
                onFinish: () => setSubmittingId(null),
            },
        );
    };

    return (
        <>
            <Head title="Super Admin — Shop Approvals" />

            <div className="min-h-screen bg-slate-50/70 text-slate-950 antialiased">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <Link href="/">
                                <BrandLogo />
                            </Link>
                            <Badge className="border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-50">
                                <ShieldCheck className="size-3" />
                                Super Admin
                            </Badge>
                        </div>

                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        >
                            <Link href={logout()} method="post" as="button">
                                <LogOut className="size-3.5" />
                                Logout
                            </Link>
                        </Button>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                            Shop Onboarding &amp; Tenant Approvals
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Review trial shops awaiting activation and monitor
                            live retail &amp; repair tenants.
                        </p>
                    </div>

                    {flash?.status && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            {flash.status}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs">
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-1.5 text-slate-500">
                                    <Clock className="size-4 text-amber-600" />
                                    Pending Approval
                                </CardDescription>
                                <CardTitle className="text-3xl tabular-nums">
                                    {stats.pending}
                                </CardTitle>
                            </CardHeader>
                        </Card>

                        <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs">
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-1.5 text-slate-500">
                                    <CheckCircle2 className="size-4 text-emerald-600" />
                                    Active Shops
                                </CardDescription>
                                <CardTitle className="text-3xl tabular-nums">
                                    {stats.active}
                                </CardTitle>
                            </CardHeader>
                        </Card>

                        <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs">
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-1.5 text-slate-500">
                                    <XCircle className="size-4 text-rose-600" />
                                    Rejected
                                </CardDescription>
                                <CardTitle className="text-3xl tabular-nums">
                                    {stats.rejected}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    </div>

                    <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs">
                        <CardHeader className="border-b border-slate-100">
                            <CardTitle className="text-base">
                                Registered Mobile Shops
                            </CardTitle>
                            <CardDescription>
                                Approve pending trial shops to unlock POS
                                dashboard access.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            {shops.length === 0 ? (
                                <div className="px-6 py-12 text-center text-sm text-slate-500">
                                    No shops have completed onboarding yet.
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-200">
                                    {shops.map((shop) => (
                                        <div
                                            key={shop.id}
                                            className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center"
                                        >
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Store className="size-4 text-indigo-600" />
                                                    <span className="font-semibold text-slate-950">
                                                        {shop.name}
                                                    </span>
                                                    <Badge
                                                        variant="outline"
                                                        className={
                                                            shop.status ===
                                                            'active'
                                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                                : shop.status ===
                                                                    'pending_approval'
                                                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                                                  : 'border-rose-200 bg-rose-50 text-rose-700'
                                                        }
                                                    >
                                                        {shop.status_label}
                                                    </Badge>
                                                    <Badge
                                                        variant="outline"
                                                        className="border-slate-200 bg-slate-50 text-slate-700"
                                                    >
                                                        {shop.plan.name}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-slate-600">
                                                    Owner:{' '}
                                                    <span className="font-medium text-slate-900">
                                                        {shop.owner.name}
                                                    </span>{' '}
                                                    ({shop.owner.email}
                                                    {shop.owner.phone
                                                        ? ` • ${shop.owner.phone}`
                                                        : ''}
                                                    ) • {shop.city}
                                                </p>
                                                {shop.rejection_reason && (
                                                    <p className="text-xs text-rose-700">
                                                        Reason:{' '}
                                                        {shop.rejection_reason}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {shop.status !== 'active' && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        disabled={
                                                            submittingId ===
                                                            shop.id
                                                        }
                                                        onClick={() =>
                                                            handleApprove(
                                                                shop.id,
                                                            )
                                                        }
                                                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                                                    >
                                                        Approve Shop
                                                    </Button>
                                                )}
                                                {shop.status !== 'rejected' && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={
                                                            submittingId ===
                                                            shop.id
                                                        }
                                                        onClick={() =>
                                                            setRejectingShop(
                                                                shop,
                                                            )
                                                        }
                                                        className="border-rose-200 text-rose-700 hover:bg-rose-50"
                                                    >
                                                        Reject
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </main>
            </div>

            <Dialog
                open={rejectingShop !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setRejectingShop(null);
                        setRejectionReason('');
                    }
                }}
            >
                <DialogContent className="border-slate-200 bg-white text-slate-950">
                    <DialogHeader>
                        <DialogTitle>Reject {rejectingShop?.name}</DialogTitle>
                        <DialogDescription className="text-slate-600">
                            Provide a clear reason that will be shown to the
                            shop owner on their status page.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRejectSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="rejection_reason">
                                Rejection Reason
                            </Label>
                            <Input
                                id="rejection_reason"
                                value={rejectionReason}
                                onChange={(e) =>
                                    setRejectionReason(e.target.value)
                                }
                                placeholder="e.g., Please upload valid shop GST or trade license."
                                required
                                minLength={5}
                                className="border-slate-200 bg-white text-slate-950"
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setRejectingShop(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    rejectionReason.trim().length < 5 ||
                                    submittingId !== null
                                }
                                className="bg-rose-600 text-white hover:bg-rose-700"
                            >
                                Confirm Rejection
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
