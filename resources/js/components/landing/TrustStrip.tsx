import {
    Building2,
    FileCheck2,
    MessageSquareText,
    Printer,
    WifiOff,
} from 'lucide-react';

const CAPABILITIES = [
    {
        icon: FileCheck2,
        label: '100% GST & HSN Ready',
    },
    {
        icon: Printer,
        label: '58mm / 80mm Thermal Print',
    },
    {
        icon: MessageSquareText,
        label: 'Automated WhatsApp Alerts',
    },
    {
        icon: WifiOff,
        label: 'Offline-Ready POS',
    },
    {
        icon: Building2,
        label: 'Multi-Branch Sync',
    },
] as const;

/**
 * Horizontal Trust & Capability Strip directly beneath the Hero section.
 */
export function TrustStrip() {
    return (
        <section
            aria-label="Core Platform Capabilities"
            className="border-b border-slate-200 bg-slate-50/70 py-5 dark:border-slate-800/80 dark:bg-slate-900/45"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 lg:justify-between">
                    {CAPABILITIES.map(({ icon: Icon, label }) => (
                        <div
                            key={label}
                            className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:text-sm dark:text-slate-300"
                        >
                            <span className="flex size-6 items-center justify-center rounded-md border border-slate-200 bg-white text-indigo-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-indigo-400">
                                <Icon className="size-3.5" />
                            </span>
                            <span>{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
