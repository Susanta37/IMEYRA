import { Circle } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

type RadioGroupContextValue = {
    value: string;
    onValueChange: (value: string) => void;
    name?: string;
};

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
    null,
);

interface RadioGroupProps extends React.ComponentProps<'div'> {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    name?: string;
}

function RadioGroup({
    value,
    defaultValue = '',
    onValueChange,
    name,
    className,
    children,
    ...props
}: RadioGroupProps) {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;

    const handleChange = React.useCallback(
        (nextValue: string) => {
            if (value === undefined) {
                setInternalValue(nextValue);
            }
            onValueChange?.(nextValue);
        },
        [value, onValueChange],
    );

    return (
        <RadioGroupContext.Provider
            value={{ value: currentValue, onValueChange: handleChange, name }}
        >
            <div
                role="radiogroup"
                data-slot="radio-group"
                className={cn('grid gap-3', className)}
                {...props}
            >
                {children}
            </div>
        </RadioGroupContext.Provider>
    );
}

interface RadioGroupItemProps
    extends Omit<React.ComponentProps<'button'>, 'value'> {
    value: string;
}

function RadioGroupItem({
    value,
    className,
    onClick,
    ...props
}: RadioGroupItemProps) {
    const context = React.useContext(RadioGroupContext);
    if (!context) {
        throw new Error('RadioGroupItem must be used within RadioGroup');
    }

    const isChecked = context.value === value;

    return (
        <button
            type="button"
            role="radio"
            aria-checked={isChecked}
            data-slot="radio-group-item"
            data-state={isChecked ? 'checked' : 'unchecked'}
            onClick={(event) => {
                context.onValueChange(value);
                onClick?.(event);
            }}
            className={cn(
                'aspect-square size-4 shrink-0 rounded-full border border-slate-300 text-indigo-600 shadow-2xs transition-[color,box-shadow] outline-none focus-visible:border-indigo-600 focus-visible:ring-3 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-indigo-600',
                className,
            )}
            {...props}
        >
            {isChecked && (
                <span className="flex items-center justify-center">
                    <Circle className="size-2.5 fill-indigo-600 text-indigo-600" />
                </span>
            )}
        </button>
    );
}

export { RadioGroup, RadioGroupItem };
