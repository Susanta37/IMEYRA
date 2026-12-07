import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

interface FaqItem {
    id: string;
    question: string;
    answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
    {
        id: 'printers',
        question:
            'Does Imeyra work with our existing 58mm/80mm thermal printers and barcode scanners?',
        answer: 'Yes. Imeyra works out of the box with all standard USB and Bluetooth 58mm/80mm thermal receipt printers (Epson, TVS, Rugtek, Posiflex) as well as A4 laser printers for GST tax invoices. Any standard 1D/2D USB or wireless barcode scanner plugs straight in to scan 15-digit IMEI boxes without extra drivers.',
    },
    {
        id: 'offline',
        question:
            'What happens if our shop Wi-Fi or internet goes down during peak counter hours?',
        answer: 'Your billing and job card desk never stops. Imeyra includes an Offline-Ready POS mode that caches your active IMEI stock and lets you generate GST bills and repair intake slips locally. The moment connectivity returns, every invoice, stock movement, and WhatsApp queue syncs automatically.',
    },
    {
        id: 'migration',
        question:
            'How do we migrate our existing IMEI inventory and customer Udhaar balances?',
        answer: 'During your 2-minute shop onboarding, you can upload an Excel or CSV export from Tally, Vyapar, Marg, or your current spreadsheet—complete with IMEI numbers, HSN codes, purchase costs, and opening Udhaar balances. Our onboarding team also assists Pro and Enterprise shops with bulk catalog cleanup.',
    },
    {
        id: 'whatsapp',
        question:
            'Are automated WhatsApp invoices and repair alerts charged separately?',
        answer: 'Pro Shop & Repair and Multi-Branch Enterprise plans include official WhatsApp Business API integration with a generous monthly bundle of transactional utility alerts (invoices, job card status updates, and pickup OTPs) at zero markup—and you can connect your own verified shop WhatsApp number.',
    },
    {
        id: 'security',
        question:
            'How secure are our GST records, profit margins, and seller Aadhaar KYC photos?',
        answer: 'All data is encrypted in transit (TLS 1.3) and at rest (AES-256) with isolated tenant databases and automated daily backups. Sensitive Aadhaar/ID KYC images and purchase cost margins are protected by strict role-based access controls so counter staff cannot view owner margins or export customer lists.',
    },
    {
        id: 'refurb',
        question:
            'Can we track second-hand phone buybacks, refurb costs, and GST margin schemes?',
        answer: 'Yes. Every pre-owned or exchange device gets a dedicated KYC intake record with seller ID proof, purchase price, and linked spare parts or technician refurb costs—giving you exact net margin per IMEI and supporting second-hand margin GST reporting.',
    },
];

/**
 * Practical FAQ Accordion addressing real operational questions from mobile shop owners.
 */
export function FaqSection() {
    return (
        <section
            id="faq"
            className="scroll-mt-20 bg-white py-20 sm:py-24 lg:py-28 dark:bg-slate-950"
        >
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <Badge
                        variant="outline"
                        className="mb-4 border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    >
                        FAQ
                    </Badge>
                    <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                        Answers for mobile shop owners &amp; service leads
                    </h2>
                    <p className="mt-4 text-base text-slate-600 dark:text-slate-400">
                        Everything you need to know about hardware, offline
                        billing, IMEI migration, and WhatsApp automation.
                    </p>
                </div>

                <div className="mt-12 rounded-2xl border border-slate-200 bg-white px-6 shadow-2xs sm:px-8 dark:border-slate-800 dark:bg-slate-900/75">
                    <Accordion
                        type="single"
                        collapsible
                        defaultValue="printers"
                    >
                        {FAQ_ITEMS.map((item) => (
                            <AccordionItem
                                key={item.id}
                                value={item.id}
                                className="border-slate-200 dark:border-slate-800"
                            >
                                <AccordionTrigger className="py-5 text-base font-medium text-slate-950 hover:text-indigo-600 hover:no-underline dark:text-slate-100 dark:hover:text-indigo-400">
                                    {item.question}
                                </AccordionTrigger>
                                <AccordionContent className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    {item.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </section>
    );
}
