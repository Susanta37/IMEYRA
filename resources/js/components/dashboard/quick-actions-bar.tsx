import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface QuickActionItem {
    id: string;
    label: string;
    hint?: string;
    icon: LucideIcon;
    primary?: boolean;
    onClick: () => void;
}

/**
 * Responsive quick-action button strip for primary dashboard tasks.
 */
export function QuickActionsBar({ actions }: { actions: QuickActionItem[] }) {
    return (
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            {actions.map((action) => (
                <Button
                    key={action.id}
                    type="button"
                    size="sm"
                    variant={action.primary ? 'default' : 'outline'}
                    onClick={action.onClick}
                    className={cn(
                        'h-9 justify-start gap-2 rounded-lg px-3.5 text-xs font-medium shadow-2xs transition-all sm:justify-center',
                        action.primary
                            ? 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800',
                    )}
                >
                    <action.icon className="size-3.5 shrink-0" />
                    <span className="truncate">{action.label}</span>
                    {action.hint && (
                        <span
                            className={cn(
                                'hidden rounded px-1.5 py-0.5 text-[10px] tabular-nums md:inline-block',
                                action.primary
                                    ? 'bg-white/20 text-white'
                                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                            )}
                        >
                            {action.hint}
                        </span>
                    )}
                </Button>
            ))}
        </div>
    );
}
