import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

type AccordionContextValue = {
    openItems: string[];
    toggleItem: (value: string) => void;
};

const AccordionContext = React.createContext<AccordionContextValue | null>(
    null,
);

type AccordionItemContextValue = {
    value: string;
    isOpen: boolean;
};

const AccordionItemContext =
    React.createContext<AccordionItemContextValue | null>(null);

interface AccordionProps extends React.ComponentProps<'div'> {
    type?: 'single' | 'multiple';
    collapsible?: boolean;
    defaultValue?: string | string[];
    value?: string | string[];
    onValueChange?: (value: string | string[]) => void;
}

function Accordion({
    type = 'single',
    collapsible = false,
    defaultValue,
    value,
    onValueChange,
    className,
    children,
    ...props
}: AccordionProps) {
    const [internalValue, setInternalValue] = React.useState<string[]>(() => {
        if (defaultValue === undefined) {
            return [];
        }
        return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
    });

    const openItems = React.useMemo(() => {
        if (value !== undefined) {
            return Array.isArray(value) ? value : value ? [value] : [];
        }
        return internalValue;
    }, [value, internalValue]);

    const toggleItem = React.useCallback(
        (itemValue: string) => {
            const isCurrentlyOpen = openItems.includes(itemValue);
            let next: string[];

            if (type === 'single') {
                if (isCurrentlyOpen) {
                    next = collapsible ? [] : openItems;
                } else {
                    next = [itemValue];
                }
            } else {
                next = isCurrentlyOpen
                    ? openItems.filter((v) => v !== itemValue)
                    : [...openItems, itemValue];
            }

            if (value === undefined) {
                setInternalValue(next);
            }

            if (onValueChange) {
                onValueChange(type === 'single' ? (next[0] ?? '') : next);
            }
        },
        [openItems, type, collapsible, value, onValueChange],
    );

    return (
        <AccordionContext.Provider value={{ openItems, toggleItem }}>
            <div data-slot="accordion" className={cn('w-full', className)} {...props}>
                {children}
            </div>
        </AccordionContext.Provider>
    );
}

interface AccordionItemProps extends React.ComponentProps<'div'> {
    value: string;
}

function AccordionItem({
    value,
    className,
    children,
    ...props
}: AccordionItemProps) {
    const context = React.useContext(AccordionContext);
    if (!context) {
        throw new Error('AccordionItem must be used within Accordion');
    }

    const isOpen = context.openItems.includes(value);

    return (
        <AccordionItemContext.Provider value={{ value, isOpen }}>
            <CollapsiblePrimitive.Root
                open={isOpen}
                onOpenChange={() => context.toggleItem(value)}
                asChild
            >
                <div
                    data-slot="accordion-item"
                    data-state={isOpen ? 'open' : 'closed'}
                    className={cn('border-b last:border-b-0', className)}
                    {...props}
                >
                    {children}
                </div>
            </CollapsiblePrimitive.Root>
        </AccordionItemContext.Provider>
    );
}

function AccordionTrigger({
    className,
    children,
    ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
    const itemContext = React.useContext(AccordionItemContext);
    const isOpen = itemContext?.isOpen ?? false;

    return (
        <h3 className="flex">
            <CollapsiblePrimitive.Trigger
                data-slot="accordion-trigger"
                data-state={isOpen ? 'open' : 'closed'}
                className={cn(
                    'flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180',
                    className,
                )}
                {...props}
            >
                {children}
                <ChevronDown className="text-slate-500 pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200" />
            </CollapsiblePrimitive.Trigger>
        </h3>
    );
}

function AccordionContent({
    className,
    children,
    ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
    return (
        <CollapsiblePrimitive.Content
            data-slot="accordion-content"
            className="data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 overflow-hidden text-sm"
            {...props}
        >
            <div className={cn('pt-0 pb-4', className)}>{children}</div>
        </CollapsiblePrimitive.Content>
    );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
