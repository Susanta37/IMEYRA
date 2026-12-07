import * as React from 'react';

import { cn } from '@/lib/utils';

type TabsContextValue = {
    value: string;
    onValueChange: (value: string) => void;
    baseId: string;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

interface TabsProps extends React.ComponentProps<'div'> {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
}

function Tabs({
    defaultValue = '',
    value,
    onValueChange,
    className,
    children,
    ...props
}: TabsProps) {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const baseId = React.useId();

    const currentValue = value !== undefined ? value : internalValue;

    const handleValueChange = React.useCallback(
        (nextValue: string) => {
            if (value === undefined) {
                setInternalValue(nextValue);
            }
            onValueChange?.(nextValue);
        },
        [value, onValueChange],
    );

    return (
        <TabsContext.Provider
            value={{
                value: currentValue,
                onValueChange: handleValueChange,
                baseId,
            }}
        >
            <div
                data-slot="tabs"
                className={cn('flex flex-col gap-2', className)}
                {...props}
            >
                {children}
            </div>
        </TabsContext.Provider>
    );
}

function TabsList({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            role="tablist"
            data-slot="tabs-list"
            className={cn(
                'bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
                className,
            )}
            {...props}
        />
    );
}

interface TabsTriggerProps extends React.ComponentProps<'button'> {
    value: string;
}

function TabsTrigger({
    value,
    className,
    onClick,
    children,
    ...props
}: TabsTriggerProps) {
    const context = React.useContext(TabsContext);
    if (!context) {
        throw new Error('TabsTrigger must be used within Tabs');
    }

    const isActive = context.value === value;

    return (
        <button
            type="button"
            role="tab"
            id={`${context.baseId}-trigger-${value}`}
            aria-selected={isActive}
            aria-controls={`${context.baseId}-content-${value}`}
            data-slot="tabs-trigger"
            data-state={isActive ? 'active' : 'inactive'}
            onClick={(event) => {
                context.onValueChange(value);
                onClick?.(event);
            }}
            className={cn(
                'inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white',
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

interface TabsContentProps extends React.ComponentProps<'div'> {
    value: string;
}

function TabsContent({
    value,
    className,
    children,
    ...props
}: TabsContentProps) {
    const context = React.useContext(TabsContext);
    if (!context) {
        throw new Error('TabsContent must be used within Tabs');
    }

    const isActive = context.value === value;

    if (!isActive) {
        return null;
    }

    return (
        <div
            role="tabpanel"
            id={`${context.baseId}-content-${value}`}
            aria-labelledby={`${context.baseId}-trigger-${value}`}
            data-slot="tabs-content"
            data-state="active"
            className={cn('flex-1 outline-none', className)}
            {...props}
        >
            {children}
        </div>
    );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
