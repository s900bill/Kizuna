
export type Currency = 'JPY' | 'TWD' | 'USD' | 'EUR'

export type SplitMethod = 'equal' | 'shares' | 'exact'

export interface SplitDetail {
    userId: string
    amount?: number    // For 'exact' method
    shares?: number    // For 'shares' method (e.g., 2 shares = 2x)
}

export interface Expense {
    id: string
    trip_id: string
    payer_id: string
    amount: number
    currency: Currency
    title: string
    split_method: SplitMethod
    split_details: SplitDetail[] | null
    created_at: string
}

export interface ExpenseWithPayer extends Expense {
    payer: {
        id: string
        display_name: string | null
        email: string
    }
}

// Currency display helpers
export const CURRENCY_SYMBOLS: Record<Currency, string> = {
    JPY: '¥',
    TWD: 'NT$',
    USD: '$',
    EUR: '€',
}

export const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
    { value: 'JPY', label: '¥ 日圓' },
    { value: 'TWD', label: 'NT$ 台幣' },
    { value: 'USD', label: '$ 美元' },
    { value: 'EUR', label: '€ 歐元' },
]
