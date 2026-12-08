import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as inventoryIndex } from '@/routes/inventory';

/**
 * Clean module placeholder for upcoming Operations & Staff workflows.
 */
export default function OperationsPlaceholder({
    module,
    description,
}: {
    module: string;
    description: string;
}) {
    return (
        <>
            <Head title={module} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
                    <CardHeader>
                        <Badge
                            variant="outline"
                            className="w-fit border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
                        >
                            <Sparkles className="mr-1 size-3" />
                            Next Phase Module
                        </Badge>
                        <CardTitle className="pt-2 text-xl">{module}</CardTitle>
                        <CardDescription className="text-slate-600 dark:text-slate-400">
                            {description}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-3">
                        <Button
                            asChild
                            className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            <Link href={inventoryIndex.url()}>
                                Manage IMEI &amp; SKU Stock
                                <ArrowRight className="ml-1.5 size-4" />
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={dashboard.url()}>Back to Overview</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
