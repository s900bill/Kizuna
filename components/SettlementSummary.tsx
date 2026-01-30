import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { useState, useMemo } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { ExpenseWithPayer, Currency, CURRENCY_SYMBOLS } from '@/types/expense'
import {
    calculateSettlement,
    getUsedCurrencies,
    formatAmount,
    SettlementResult,
    SettlementTransaction
} from '@/utils/settlement'
import { GlassCard } from '@/components/ui/GlassCard'

interface MemberInfo {
    userId: string
    displayName: string
}

interface SettlementSummaryProps {
    expenses: ExpenseWithPayer[]
    members: MemberInfo[]
}

export function SettlementSummary({ expenses, members }: SettlementSummaryProps) {
    const [expanded, setExpanded] = useState(false)
    const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null)

    // Get all currencies used
    const currencies = useMemo(() => getUsedCurrencies(expenses), [expenses])

    // Auto-select first currency
    const activeCurrency = selectedCurrency || currencies[0] || 'JPY'

    // Calculate settlement for active currency
    const settlement = useMemo(() => {
        if (members.length === 0) return null
        return calculateSettlement(expenses, members, activeCurrency)
    }, [expenses, members, activeCurrency])

    if (!settlement || currencies.length === 0) {
        return null
    }

    return (
        <GlassCard style={styles.container}>
            {/* Header */}
            <TouchableOpacity
                style={styles.header}
                onPress={() => setExpanded(!expanded)}
                activeOpacity={0.7}
            >
                <View style={styles.headerLeft}>
                    <Ionicons name="calculator-outline" size={20} color="#1E3A8A" />
                    <Text style={styles.title}>結算摘要</Text>
                </View>
                <Ionicons
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#6B7280"
                />
            </TouchableOpacity>

            {expanded && (
                <View style={styles.content}>
                    {/* Currency Tabs (if multiple currencies) */}
                    {currencies.length > 1 && (
                        <View style={styles.currencyTabs}>
                            {currencies.map(currency => (
                                <TouchableOpacity
                                    key={currency}
                                    style={[
                                        styles.currencyTab,
                                        activeCurrency === currency && styles.currencyTabActive
                                    ]}
                                    onPress={() => setSelectedCurrency(currency)}
                                >
                                    <Text style={[
                                        styles.currencyTabText,
                                        activeCurrency === currency && styles.currencyTabTextActive
                                    ]}>
                                        {CURRENCY_SYMBOLS[currency]} {currency}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Member Balances */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>每人餘額</Text>
                        {settlement.balances.map(balance => (
                            <View key={balance.userId} style={styles.balanceRow}>
                                <Text style={styles.memberName}>{balance.displayName}</Text>
                                <View style={styles.balanceInfo}>
                                    <Text style={styles.paidText}>
                                        付 {formatAmount(balance.paid, activeCurrency)}
                                    </Text>
                                    <Text style={[
                                        styles.balanceAmount,
                                        balance.balance > 0 && styles.positiveBalance,
                                        balance.balance < 0 && styles.negativeBalance,
                                    ]}>
                                        {balance.balance > 0 ? '+' : ''}
                                        {formatAmount(balance.balance, activeCurrency)}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    {/* Settlement Transactions */}
                    {settlement.transactions.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>結算方式</Text>
                            {settlement.transactions.map((tx, index) => (
                                <TransactionRow key={index} transaction={tx} />
                            ))}
                        </View>
                    )}

                    {settlement.transactions.length === 0 && (
                        <View style={styles.noTransactions}>
                            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                            <Text style={styles.noTransactionsText}>無需結算，帳目已平衡！</Text>
                        </View>
                    )}
                </View>
            )}
        </GlassCard>
    )
}

function TransactionRow({ transaction }: { transaction: SettlementTransaction }) {
    return (
        <View style={styles.transactionRow}>
            <View style={styles.transactionParty}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={14} color="#EF4444" />
                </View>
                <Text style={styles.transactionName}>{transaction.from.displayName}</Text>
            </View>

            <View style={styles.transactionArrow}>
                <View style={styles.arrowLine} />
                <Text style={styles.transactionAmount}>
                    {formatAmount(transaction.amount, transaction.currency)}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#3B82F6" />
            </View>

            <View style={styles.transactionParty}>
                <View style={[styles.avatar, styles.avatarGreen]}>
                    <Ionicons name="person" size={14} color="#10B981" />
                </View>
                <Text style={styles.transactionName}>{transaction.to.displayName}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        margin: 16,
        marginTop: 0,
        padding: 0,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1E3A8A',
    },
    content: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        padding: 16,
        paddingTop: 12,
    },
    currencyTabs: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 8,
    },
    currencyTab: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    currencyTabActive: {
        backgroundColor: '#1E3A8A',
    },
    currencyTabText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#6B7280',
    },
    currencyTabTextActive: {
        color: '#fff',
    },
    section: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 12,
    },
    balanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.03)',
    },
    memberName: {
        fontSize: 15,
        fontWeight: '500',
        color: '#374151',
    },
    balanceInfo: {
        alignItems: 'flex-end',
    },
    paidText: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 2,
    },
    balanceAmount: {
        fontSize: 16,
        fontWeight: '700',
        color: '#374151',
    },
    positiveBalance: {
        color: '#10B981',
    },
    negativeBalance: {
        color: '#EF4444',
    },
    transactionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.03)',
    },
    transactionParty: {
        alignItems: 'center',
        width: 70,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    avatarGreen: {
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
    },
    transactionName: {
        fontSize: 12,
        fontWeight: '500',
        color: '#374151',
        textAlign: 'center',
    },
    transactionArrow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    arrowLine: {
        flex: 1,
        height: 2,
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        maxWidth: 40,
    },
    transactionAmount: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
    },
    noTransactions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 16,
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderRadius: 12,
    },
    noTransactionsText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#10B981',
    },
})
