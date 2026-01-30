import { ExpenseWithPayer, Currency, CURRENCY_SYMBOLS } from '@/types/expense'

export interface MemberBalance {
    userId: string
    displayName: string
    paid: number        // Total amount paid by this member
    share: number       // Total amount this member should pay
    balance: number     // paid - share (positive = owed money, negative = owes money)
}

export interface SettlementTransaction {
    from: {
        userId: string
        displayName: string
    }
    to: {
        userId: string
        displayName: string
    }
    amount: number
    currency: Currency
}

export interface SettlementResult {
    currency: Currency
    totalExpenses: number
    memberCount: number
    balances: MemberBalance[]
    transactions: SettlementTransaction[]
}

interface MemberInfo {
    userId: string
    displayName: string
}

/**
 * Calculate each member's balance based on expenses
 * Positive balance = others owe you money
 * Negative balance = you owe others money
 */
export function calculateBalances(
    expenses: ExpenseWithPayer[],
    members: MemberInfo[],
    currency: Currency
): MemberBalance[] {
    // Filter expenses by currency
    const currencyExpenses = expenses.filter(e => e.currency === currency)

    // Initialize balances
    const balanceMap = new Map<string, MemberBalance>()

    members.forEach(member => {
        balanceMap.set(member.userId, {
            userId: member.userId,
            displayName: member.displayName,
            paid: 0,
            share: 0,
            balance: 0,
        })
    })

    // Calculate for each expense
    currencyExpenses.forEach(expense => {
        const memberCount = members.length
        const sharePerPerson = expense.amount / memberCount

        // Payer gets credit for the full amount
        const payerBalance = balanceMap.get(expense.payer_id)
        if (payerBalance) {
            payerBalance.paid += expense.amount
        }

        // Everyone (including payer) owes their share
        members.forEach(member => {
            const memberBalance = balanceMap.get(member.userId)
            if (memberBalance) {
                memberBalance.share += sharePerPerson
            }
        })
    })

    // Calculate final balance (paid - share)
    balanceMap.forEach(balance => {
        balance.balance = balance.paid - balance.share
    })

    return Array.from(balanceMap.values())
}

/**
 * Simplify debts using greedy algorithm
 * Minimizes the number of transactions needed
 */
export function simplifyDebts(
    balances: MemberBalance[],
    currency: Currency
): SettlementTransaction[] {
    const transactions: SettlementTransaction[] = []

    // Separate into creditors (positive balance) and debtors (negative balance)
    const creditors = balances
        .filter(b => b.balance > 0.01) // Small threshold for floating point
        .map(b => ({ ...b }))
        .sort((a, b) => b.balance - a.balance) // Largest first

    const debtors = balances
        .filter(b => b.balance < -0.01)
        .map(b => ({ ...b, balance: Math.abs(b.balance) })) // Make positive for easier calculation
        .sort((a, b) => b.balance - a.balance) // Largest first

    // Greedy matching
    let creditorIdx = 0
    let debtorIdx = 0

    while (creditorIdx < creditors.length && debtorIdx < debtors.length) {
        const creditor = creditors[creditorIdx]
        const debtor = debtors[debtorIdx]

        // Settlement amount is the minimum of what's owed/owing
        const amount = Math.min(creditor.balance, debtor.balance)

        if (amount > 0.01) {
            transactions.push({
                from: {
                    userId: debtor.userId,
                    displayName: debtor.displayName,
                },
                to: {
                    userId: creditor.userId,
                    displayName: creditor.displayName,
                },
                amount: Math.round(amount), // Round for cleaner numbers
                currency,
            })
        }

        // Update remaining balances
        creditor.balance -= amount
        debtor.balance -= amount

        // Move to next if settled
        if (creditor.balance < 0.01) creditorIdx++
        if (debtor.balance < 0.01) debtorIdx++
    }

    return transactions
}

/**
 * Full settlement calculation
 */
export function calculateSettlement(
    expenses: ExpenseWithPayer[],
    members: MemberInfo[],
    currency: Currency
): SettlementResult {
    const currencyExpenses = expenses.filter(e => e.currency === currency)
    const totalExpenses = currencyExpenses.reduce((sum, e) => sum + e.amount, 0)

    const balances = calculateBalances(expenses, members, currency)
    const transactions = simplifyDebts(balances, currency)

    return {
        currency,
        totalExpenses,
        memberCount: members.length,
        balances,
        transactions,
    }
}

/**
 * Get all currencies used in expenses
 */
export function getUsedCurrencies(expenses: ExpenseWithPayer[]): Currency[] {
    const currencies = new Set<Currency>()
    expenses.forEach(e => currencies.add(e.currency))
    return Array.from(currencies)
}

/**
 * Format amount with currency symbol
 */
export function formatAmount(amount: number, currency: Currency): string {
    const symbol = CURRENCY_SYMBOLS[currency]
    if (currency === 'JPY') {
        return `${symbol}${Math.round(amount).toLocaleString()}`
    }
    return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}
