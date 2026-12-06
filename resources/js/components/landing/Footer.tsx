import { Link } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/landing/BrandLogo';
import { login } from '@/routes';

/**
 * Clean 4-column enterprise SaaS footer with product, solutions, legal, and support info.
 */
export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t border-slate-200 bg-slate-50/80 text-slate-600">
            <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Column 1: Brand & Status */}
                    <div className="space-y-4">
                        <BrandLogo />
                        <p className="text-sm leading-relaxed text-slate-600">
                            The operating system for Indian mobile retailers,
                            pre-owned smartphone desks, and chip-level repair
                            labs.
                        </p>
                        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                            <span className="size-2 rounded-full bg-emerald-500" />
                            All POS &amp; WhatsApp Systems Operational
                        </div>
                    </div>

                    {/* Column 2: Product */}
                    <div>
                        <h3 className="text-xs font-semibold tracking-wider text-slate-950 uppercase">
                            Product
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            <li>
                                <a
                                    href="#features"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    IMEI &amp; GST POS
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#workflow"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Repair Job Cards
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#comparison"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Why Switch
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#pricing"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Pricing (INR)
                                </a>
                            </li>
                            <li>
                                <Link
                                    href="/onboarding"
                                    className="font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                                >
                                    Onboard Your Shop
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Legal & Access */}
                    <div>
                        <h3 className="text-xs font-semibold tracking-wider text-slate-950 uppercase">
                            Legal &amp; Access
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            <li>
                                <Link
                                    href={login()}
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Shop Login
                                </Link>
                            </li>
                            <li>
                                <a
                                    href="#faq"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Data Security &amp; Encryption
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#faq"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Privacy Policy
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#faq"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    Terms of Service
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#faq"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    GST &amp; KYC Compliance
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Support Contact */}
                    <div>
                        <h3 className="text-xs font-semibold tracking-wider text-slate-950 uppercase">
                            Support &amp; Sales
                        </h3>
                        <ul className="mt-4 space-y-3 text-sm">
                            <li className="flex items-start gap-2.5">
                                <Mail className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                <a
                                    href="mailto:support@imeyra.in"
                                    className="transition-colors hover:text-slate-950"
                                >
                                    support@imeyra.in
                                </a>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Phone className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                <span className="tabular-nums">
                                    +91 80 4568 2910 (Mon–Sat, 9am–8pm)
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                <span>
                                    HSR Layout Sector 2, Bengaluru 560102
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-xs text-slate-500 sm:flex-row">
                    <p>
                        &copy; {currentYear} Imeyra Technologies Pvt. Ltd. All
                        rights reserved.
                    </p>
                    <p>
                        Crafted for Indian Mobile Retailers &amp; Repair Labs.
                    </p>
                </div>
            </div>
        </footer>
    );
}
