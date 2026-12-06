import { Head, router, usePage } from '@inertiajs/react';
import { Building2, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { dashboard } from '@/routes';

export default function Dashboard() {
    const { auth, flash } = usePage().props;
    const currentShop = auth.currentShop;
    const shops = auth.shops ?? [];

    const handleSwitchShop = (shopId: string) => {
        router.post(
            '/shops/switch',
            { shop_id: Number(shopId) },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                {currentShop && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                <Building2 className="size-5" />
                            </span>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-sm font-semibold text-slate-950">
                                        {currentShop.name}
                                    </h2>
                                    <Badge className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50">
                                        <CheckCircle2 className="size-3" />
                                        Active Shop
                                    </Badge>
                                </div>
                                <p className="text-xs text-slate-500">
                                    {currentShop.city} • Multi-Shop RBAC
                                    Workspace
                                </p>
                            </div>
                        </div>

                        {shops.length > 1 && (
                            <div className="w-60">
                                <Select
                                    value={String(currentShop.id)}
                                    onValueChange={handleSwitchShop}
                                >
                                    <SelectTrigger className="border-slate-200 bg-white text-slate-950">
                                        <SelectValue placeholder="Switch Shop Branch" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {shops.map((shop) => (
                                            <SelectItem
                                                key={shop.id}
                                                value={String(shop.id)}
                                            >
                                                {shop.name} ({shop.city})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                )}

                {flash?.status && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
                        {flash.status}
                    </div>
                )}

                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                        <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                    </div>
                    <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                        <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                    </div>
                    <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                        <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                    </div>
                </div>
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
                    <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
