import { cn } from '@/lib/utils';

interface BrandLogoProps {
    className?: string;
    dark?: boolean;
}

/**
 * Crisp geometric SVG brand mark + wordmark for Imeyra.
 */
export function BrandLogo({ className, dark = false }: BrandLogoProps) {
    return (
        <span className={cn('inline-flex items-center gap-2.5', className)}>
            <span className="relative flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-500/20">
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-4.5"
                    aria-hidden="true"
                >
                    <rect
                        x="6.5"
                        y="2.5"
                        width="11"
                        height="19"
                        rx="2.5"
                        stroke="currentColor"
                        strokeWidth="1.9"
                    />
                    <path
                        d="M9.5 6.5h5M9.5 10h2.5M14 10h.5M9.5 13.5h5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    />
                    <circle cx="12" cy="17.5" r="0.9" fill="currentColor" />
                </svg>
                <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
            <span
                className={cn(
                    'text-lg font-semibold tracking-tight',
                    dark ? 'text-white' : 'text-slate-950',
                )}
            >
                Imeyra
            </span>
        </span>
    );
}
