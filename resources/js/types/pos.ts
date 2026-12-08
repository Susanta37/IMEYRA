export interface PosImeiUnit {
    id: number;
    imei_1: string;
    imei_2: string | null;
    serial_number: string | null;
    color: string | null;
    ram_storage: string | null;
    condition_label: string;
    selling_price: number;
}

export interface PosProduct {
    id: number;
    name: string;
    brand: string;
    model_number: string | null;
    category: 'new_phone' | 'used_phone' | 'accessory' | 'spare_part';
    category_label: string;
    tracking_type: 'imei' | 'sku';
    sku_code: string;
    hsn_code: string | null;
    gst_rate: number;
    selling_price: number;
    stock_quantity: number;
    imei_units: PosImeiUnit[];
}

export interface PosCustomer {
    id: number;
    name: string;
    phone: string;
    email?: string | null;
    gst_number: string | null;
    address: string | null;
    credit_balance: number;
}

export interface PosCartItem {
    key: string;
    product_id: number;
    product_imei_unit_id: number | null;
    name: string;
    brand: string;
    sku_code: string;
    hsn_code: string | null;
    tracking_type: 'imei' | 'sku';
    imei_1: string | null;
    imei_2: string | null;
    variant_label: string | null;
    quantity: number;
    max_stock: number;
    unit_price: number;
    discount_mode: 'amount' | 'percent';
    discount_value: number;
    gst_rate: number;
}

export type PaymentMethodType =
    | 'cash'
    | 'upi'
    | 'card'
    | 'emi_finance'
    | 'bank_transfer';

export interface PosPaymentDraft {
    id: string;
    payment_method: PaymentMethodType;
    amount: string;
    reference_no: string;
    finance_provider: string;
    emi_tenure_months: string;
}

export interface ShopPosSettings {
    id: number;
    name: string;
    city: string;
    address: string;
    phone: string;
    gst_number: string | null;
    thermal_printer_size: '58mm' | '80mm';
    invoice_prefix: string;
}

export interface InvoicePayload {
    id: number;
    invoice_number: string;
    tax_mode: 'inclusive' | 'exclusive';
    tax_mode_label: string;
    subtotal: number;
    discount_amount: number;
    cgst_amount: number;
    sgst_amount: number;
    igst_amount: number;
    round_off: number;
    grand_total: number;
    paid_amount: number;
    due_amount: number;
    payment_status: 'paid' | 'partial' | 'unpaid';
    payment_status_label: string;
    notes: string | null;
    created_at: string | null;
    created_date: string | null;
    cashier_name: string;
    shop: {
        id: number;
        name: string;
        address: string;
        city: string;
        phone: string;
        gst_number: string | null;
        thermal_printer_size: '58mm' | '80mm';
    };
    customer: {
        id: number;
        name: string;
        phone: string;
        gst_number: string | null;
        address: string | null;
        credit_balance: number;
    } | null;
    items: {
        id: number;
        product_id: number;
        product_name: string;
        imei_snapshot: string | null;
        hsn_code: string | null;
        quantity: number;
        unit_price: number;
        discount: number;
        gst_rate: number;
        tax_amount: number;
        line_total: number;
    }[];
    payments: {
        id: number;
        payment_method: PaymentMethodType;
        payment_method_label: string;
        amount: number;
        reference_no: string | null;
        finance_provider: string | null;
        emi_tenure_months: number | null;
    }[];
}
