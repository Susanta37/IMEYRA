import * as React from 'react';

import { cn } from '@/lib/utils';

interface SwitchProps
    extends Omit<React.ComponentProps<'button'>, 'onChange'> {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}

function Switch({
    checked,
    defaultChecked = false,
    onCheckedChange,
    className,
    onClick,
    disabled,
    ...props
}: SwitchProps) {
    const [internalChecked, setInternalChecked] =
        React.useState(defaultChecked);
    const isChecked = checked !== undefined ? checked : internalChecked;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (disabled) {
            return;
        }
        const next = !isChecked;
        if (checked === undefined) {
            setInternalChecked(next);
        }
        onCheckedChange?.(next);
        onClick?.(event);
    };

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isChecked}
            data-slot="switch"
            data-state={isChecked ? 'checked' : 'unchecked'}
            disabled={disabled}
            onClick={handleClick}
            className={cn(
                'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-2xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/30 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-indigo-600 data-[state=unchecked]:bg-slate-200 dark:data-[state=unchecked]:bg-slate-700',
                className,
            )}
            {...props}
        >
            <span
                data-slot="switch-thumb"
                data-state={isChecked ? 'checked' : 'unchecked'}
                className="pointer-events-none block size-4 rounded-full bg-white shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0"
            />
        </button>
    );
}

export { Switch };
