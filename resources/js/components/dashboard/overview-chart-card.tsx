import { TrendingUp } from 'lucide-react';
import { useId, useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface ChartDataPoint {
    label: string;
    primary: number;
    secondary: number;
}

interface OverviewChartCardProps {
    title: string;
    subtitle: string;
    primaryLabel: string;
    secondaryLabel: string;
    sevenDayData: ChartDataPoint[];
    thirtyDayData: ChartDataPoint[];
    formatPrimary?: (value: number) => string;
    formatSecondary?: (value: number) => string;
}

function buildSmoothArea(
    points: { x: number; y: number }[],
    height: number,
): { line: string; area: string } {
    if (points.length === 0) {
        return { line: '', area: '' };
    }

    const line = points
        .map((pt, idx) => {
            if (idx === 0) {
                return `M ${pt.x} ${pt.y}`;
            }
            const prev = points[idx - 1];
            const midX = Number(((prev.x + pt.x) / 2).toFixed(1));
            return `C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
        })
        .join(' ');

    const first = points[0];
    const last = points[points.length - 1];
    const area = `${line} L ${last.x} ${height} L ${first.x} ${height} Z`;

    return { line, area };
}

/**
 * Interactive SVG trend graph with 7D/30D timeframe toggle and hover tooltip.
 */
export function OverviewChartCard({
    title,
    subtitle,
    primaryLabel,
    secondaryLabel,
    sevenDayData,
    thirtyDayData,
    formatPrimary = (value) => String(value),
    formatSecondary = (value) => String(value),
}: OverviewChartCardProps) {
    const primaryGradientId = useId();
    const [range, setRange] = useState<'7d' | '30d'>('7d');
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);

    const dataset = range === '7d' ? sevenDayData : thirtyDayData;

    const svgWidth = 640;
    const svgHeight = 220;
    const padX = 16;
    const padTop = 18;
    const padBottom = 10;
    const chartBottom = svgHeight - padBottom;
    const usableHeight = chartBottom - padTop;

    const maxPrimary = Math.max(...dataset.map((d) => d.primary), 1);
    const maxSecondary = Math.max(...dataset.map((d) => d.secondary), 1);

    const primaryPoints = dataset.map((item, idx) => {
        const x =
            dataset.length === 1
                ? svgWidth / 2
                : padX + (idx / (dataset.length - 1)) * (svgWidth - padX * 2);
        const y = chartBottom - (item.primary / maxPrimary) * usableHeight;
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const secondaryPoints = dataset.map((item, idx) => {
        const x =
            dataset.length === 1
                ? svgWidth / 2
                : padX + (idx / (dataset.length - 1)) * (svgWidth - padX * 2);
        const y = chartBottom - (item.secondary / maxSecondary) * usableHeight;
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const primaryPaths = buildSmoothArea(primaryPoints, chartBottom);
    const secondaryPaths = buildSmoothArea(secondaryPoints, chartBottom);

    const activeIdx =
        hoverIndex !== null && hoverIndex < dataset.length
            ? hoverIndex
            : dataset.length - 1;
    const activePoint = dataset[activeIdx];
    const activePrimaryCoord = primaryPoints[activeIdx];
    const activeSecondaryCoord = secondaryPoints[activeIdx];

    return (
        <Card className="border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
            <CardHeader className="gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <TrendingUp className="size-4 text-indigo-600 dark:text-indigo-400" />
                            <CardTitle className="text-base">{title}</CardTitle>
                        </div>
                        <CardDescription className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {subtitle}
                        </CardDescription>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                        {(['7d', '30d'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                onClick={() => {
                                    setRange(option);
                                    setHoverIndex(null);
                                }}
                                className={cn(
                                    'rounded-md px-2.5 py-1 text-xs font-medium uppercase transition-colors',
                                    range === option
                                        ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-800 dark:text-white'
                                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                                )}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Live Summary Strip */}
                {activePoint && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50/90 px-3 py-2 text-xs dark:bg-slate-950/70">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                            {activePoint.label}
                        </span>
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <span className="size-2 rounded-full bg-indigo-500" />
                                <span className="text-slate-500 dark:text-slate-400">
                                    {primaryLabel}:
                                </span>
                                <span className="font-semibold text-slate-950 dark:text-white">
                                    {formatPrimary(activePoint.primary)}
                                </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <span className="size-2 rounded-full bg-emerald-500" />
                                <span className="text-slate-500 dark:text-slate-400">
                                    {secondaryLabel}:
                                </span>
                                <span className="font-semibold text-slate-950 dark:text-white">
                                    {formatSecondary(activePoint.secondary)}
                                </span>
                            </span>
                        </div>
                    </div>
                )}
            </CardHeader>

            <CardContent className="pt-5">
                <div className="relative w-full">
                    <svg
                        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                        className="h-52 w-full overflow-visible sm:h-56"
                        role="img"
                        aria-label={title}
                    >
                        <defs>
                            <linearGradient
                                id={primaryGradientId}
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="#6366f1"
                                    stopOpacity="0.28"
                                />
                                <stop
                                    offset="100%"
                                    stopColor="#6366f1"
                                    stopOpacity="0.01"
                                />
                            </linearGradient>
                        </defs>

                        {/* Horizontal Grid Lines */}
                        {[0.25, 0.5, 0.75, 1].map((ratio) => {
                            const y = chartBottom - ratio * usableHeight;
                            return (
                                <line
                                    key={ratio}
                                    x1={padX}
                                    x2={svgWidth - padX}
                                    y1={y}
                                    y2={y}
                                    className="stroke-slate-200/80 dark:stroke-slate-800"
                                    strokeDasharray="3 4"
                                    strokeWidth="1"
                                />
                            );
                        })}

                        {/* Primary Area & Line */}
                        <path
                            d={primaryPaths.area}
                            fill={`url(#${primaryGradientId})`}
                        />
                        <path
                            d={primaryPaths.line}
                            fill="none"
                            stroke="#6366f1"
                            strokeWidth="2.25"
                            strokeLinecap="round"
                        />

                        {/* Secondary Dashed Line */}
                        <path
                            d={secondaryPaths.line}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="2"
                            strokeDasharray="4 4"
                            strokeLinecap="round"
                        />

                        {/* Active Hover Crosshair & Dots */}
                        {activePrimaryCoord && activeSecondaryCoord && (
                            <>
                                <line
                                    x1={activePrimaryCoord.x}
                                    x2={activePrimaryCoord.x}
                                    y1={padTop}
                                    y2={chartBottom}
                                    className="stroke-indigo-300 dark:stroke-indigo-500/40"
                                    strokeWidth="1"
                                />
                                <circle
                                    cx={activePrimaryCoord.x}
                                    cy={activePrimaryCoord.y}
                                    r="4.5"
                                    className="fill-indigo-600 stroke-white dark:stroke-slate-900"
                                    strokeWidth="2"
                                />
                                <circle
                                    cx={activeSecondaryCoord.x}
                                    cy={activeSecondaryCoord.y}
                                    r="4"
                                    className="fill-emerald-500 stroke-white dark:stroke-slate-900"
                                    strokeWidth="2"
                                />
                            </>
                        )}

                        {/* Interactive Hit Strips */}
                        {primaryPoints.map((pt, idx) => {
                            const stripWidth =
                                (svgWidth - padX * 2) /
                                Math.max(primaryPoints.length, 1);
                            return (
                                <rect
                                    key={dataset[idx].label}
                                    x={pt.x - stripWidth / 2}
                                    y={0}
                                    width={stripWidth}
                                    height={svgHeight}
                                    fill="transparent"
                                    className="cursor-pointer"
                                    onMouseEnter={() => setHoverIndex(idx)}
                                    onFocus={() => setHoverIndex(idx)}
                                    onClick={() => setHoverIndex(idx)}
                                />
                            );
                        })}
                    </svg>

                    {/* X-Axis Labels */}
                    <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-slate-400 dark:text-slate-500">
                        {dataset.map((item, idx) => (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => setHoverIndex(idx)}
                                className={cn(
                                    'transition-colors',
                                    idx === activeIdx
                                        ? 'font-semibold text-indigo-600 dark:text-indigo-400'
                                        : 'hover:text-slate-700 dark:hover:text-slate-300',
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
