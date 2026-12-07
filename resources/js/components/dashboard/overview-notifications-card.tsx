import type { LucideIcon } from 'lucide-react';
import { Bell, CheckCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type NotificationTone = 'indigo' | 'emerald' | 'amber' | 'sky';

export interface OverviewNotification {
    id: string;
    title: string;
    detail: string;
    time: string;
    icon: LucideIcon;
    tone: NotificationTone;
    unread: boolean;
    onSelect?: () => void;
}

const TONE_CLASSES: Record<NotificationTone, string> = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    emerald:
        'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
};

interface OverviewNotificationsCardProps {
    notifications: OverviewNotification[];
    onMarkRead: (id: string) => void;
    onMarkAllRead: () => void;
}

/**
 * Interactive notification & alert feed for the Overview panel.
 */
export function OverviewNotificationsCard({
    notifications,
    onMarkRead,
    onMarkAllRead,
}: OverviewNotificationsCardProps) {
    const unreadCount = notifications.filter((item) => item.unread).length;

    return (
        <Card className="flex flex-col border-slate-200 bg-white text-slate-950 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-50">
            <CardHeader className="border-b border-slate-200/80 pb-4 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Bell className="size-4 text-indigo-600 dark:text-indigo-400" />
                        <CardTitle className="text-base">
                            Notifications
                        </CardTitle>
                        {unreadCount > 0 && (
                            <Badge className="h-5 rounded-full bg-indigo-600 px-1.5 text-[10px] text-white tabular-nums">
                                {unreadCount}
                            </Badge>
                        )}
                    </div>

                    {unreadCount > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onMarkAllRead}
                            className="h-7 gap-1 px-2 text-xs text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                        >
                            <CheckCheck className="size-3.5" />
                            Mark read
                        </Button>
                    )}
                </div>
                <CardDescription className="text-slate-500 dark:text-slate-400">
                    Recent alerts and activity updates.
                </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 p-0">
                {notifications.length === 0 ? (
                    <div className="flex h-full min-h-48 items-center justify-center px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                        All caught up.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                        {notifications.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    onMarkRead(item.id);
                                    item.onSelect?.();
                                }}
                                className={cn(
                                    'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40',
                                    item.unread &&
                                        'bg-indigo-50/40 dark:bg-indigo-500/5',
                                )}
                            >
                                <div
                                    className={cn(
                                        'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
                                        TONE_CLASSES[item.tone],
                                    )}
                                >
                                    <item.icon className="size-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-xs font-semibold text-slate-950 dark:text-slate-100">
                                            {item.title}
                                        </p>
                                        <span className="shrink-0 text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
                                            {item.time}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                                        {item.detail}
                                    </p>
                                </div>
                                {item.unread && (
                                    <span
                                        className="mt-1.5 size-2 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400"
                                        aria-label="Unread"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
