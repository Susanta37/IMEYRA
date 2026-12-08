export type ShopSummary = {
    id: number;
    name: string;
    slug: string;
    city: string;
    address?: string;
    phone?: string;
    gst_number?: string | null;
    thermal_printer_size?: '58mm' | '80mm';
    invoice_prefix?: string;
    status?: 'pending_approval' | 'active' | 'suspended' | 'rejected';
    plan_name?: string | null;
    max_shops?: number;
};

export type User = {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    current_shop_id?: number | null;
    is_active?: boolean;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
    roles?: string[];
    permissions?: string[];
    ownedShopsCount?: number;
    maxShops?: number;
    currentShop?: ShopSummary | null;
    shops?: ShopSummary[];
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
