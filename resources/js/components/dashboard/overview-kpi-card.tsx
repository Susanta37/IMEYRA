import type { LucideIcon } from 'lucide-react';
import { useId } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type KpiAccentColor = 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose';

interface OverviewKpiCardProps {
    title: string;
    value: string | number;
    subtitle: string;
    icon: LucideIcon;
    accentColor?: KpiAccentColor;
    trend?: {
        label: string;
        positive?: boolean;
    };
    sparkline?: number[];
}

const ACCENT_MAP: Record<
    KpiAccentColor,
    {
        iconWrap: string;
        stroke: string;
        stopColor: string;
    }
> = {
    indigo: {
        iconWrap:
            'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
        stroke: '#6366f1',
        stopColor: '#6366f1',
    },
    emerald: {
        iconWrap:
            'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
        stroke: '#10b981',
        stopColor: '#10b981',
    },
    amber: {
        iconWrap:
            'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
        stroke: '#f59e0b',
        stopColor: '#f59e0b',
    },
    sky: {
        iconWrap: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
        stroke: '#0ea5e9',
        stopColor: '#0ea5e9',
    },
    rose: {
        iconWrap:
            'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
        stroke: '#f43f5e',
        stopColor: '#f43f5e',
    },
};

function buildSparklinePath(values: number[]): {
    linePath: string;
    areaPath: string;
} {
    const width = 96;
    const height = 28;
    const pad = 2;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;

    const points = values.map((val, index) => {
        const x =
            values.length === 1
                ? width / 2
                : (index / (values.length - 1)) * width;
        const y = height - pad - ((val - min) / range) * (height - pad * 2);
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const linePath = points
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
        .join(' ');
    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    return { linePath, areaPath };
}

/**
 * Enterprise KPI card with tinted icon container, trend pill, and subtle sparkline.
 */
export function OverviewKpiCard({
    title,
    value,
    subtitle,
    icon: Icon,
    accentColor = 'indigo',
    trend,
    sparkline,
}: OverviewKpiCardProps) {
    const gradientId = useId();
    const theme = ACCENT_MAP[accentColor];
    const spark =
        sparkline && sparkline.length > 1
            ? buildSparklinePath(sparkline)
            : null;

    return (
        <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs transition-colors hover:border-slate-300/90 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50 dark:hover:border-slate-700">
            <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                    <CardDescription className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {title}
                    </CardDescription>
                    <div
                        className={cn(
                            'flex size-8 shrink-0 items-center justify-center rounded-lg',
                            theme.iconWrap,
                        )}
                    >
                        <Icon className="size-4" />
                    </div>
                </div>

                <div className="flex items-end justify-between gap-3 pt-1">
                    <CardTitle className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
                        {value}
                    </CardTitle>

                    {spark && (
                        <svg
                            viewBox="0 0 96 28"
                            className="h-7 w-20 shrink-0 overflow-visible"
                            aria-hidden="true"
                        >
                            <defs>
                                <linearGradient
                                    id={gradientId}
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor={theme.stopColor}
                                        stopOpacity="0.28"
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor={theme.stopColor}
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                            </defs>
                            <path
                                d={spark.areaPath}
                                fill={`url(#${gradientId})`}
                            />
                            <path
                                d={spark.linePath}
                                fill="none"
                                stroke={theme.stroke}
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    )}
                </div>
            </CardHeader>

            <CardContent className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">{subtitle}</span>
                {trend && (
                    <span
                        className={cn(
                            'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums',
                            trend.positive !== false
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
                        )}
                    >
                        {trend.label}
                    </span>
                )}
            </CardContent>
        </Card>
    );
}
