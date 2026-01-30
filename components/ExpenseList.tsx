import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { ExpenseWithPayer, CURRENCY_SYMBOLS } from '@/types/expense'
import { ExpenseCard } from '@/components/ExpenseCard'
import { SettlementSummary } from '@/components/SettlementSummary'
import { GlassCard } from '@/components/ui/GlassCard'

interface MemberInfo {
    userId: string
    displayName: string
}

interface ExpenseListProps {
    tripId: string
    expenses: ExpenseWithPayer[]
    members: MemberInfo[]
    loading: boolean
    error: string | null
    onRefresh: () => void
}

export function ExpenseList({ tripId, expenses, members, loading, error, onRefresh }: ExpenseListProps) {
    const router = useRouter()

    // Calculate total by currency
    const getTotalByCurrency = () => {
        const totals: Record<string, number> = {}
        expenses.forEach(exp => {
            totals[exp.currency] = (totals[exp.currency] || 0) + exp.amount
        })
        return totals
    }

    const handleAddExpense = () => {
        router.push(`/trip/${tripId}/expense/add` as any)
    }

    const handleExpensePress = (expenseId: string) => {
        router.push(`/trip/${tripId}/expense/${expenseId}` as any)
    }

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        )
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
                    <Text style={styles.retryButtonText}>重試</Text>
                </TouchableOpacity>
            </View>
        )
    }

    if (expenses.length === 0) {
        return (
            <View style={styles.centered}>
                <Ionicons name="wallet-outline" size={64} color="#9CA3AF" />
                <Text style={styles.emptyTitle}>還沒有任何費用</Text>
                <Text style={styles.emptySubtitle}>記錄第一筆開銷，開始追蹤旅程花費</Text>
                <TouchableOpacity style={styles.addButton} onPress={handleAddExpense}>
                    <Ionicons name="add" size={20} color="#fff" />
                    <Text style={styles.addButtonText}>新增費用</Text>
                </TouchableOpacity>
            </View>
        )
    }

    const totals = getTotalByCurrency()

    return (
        <View style={styles.container}>
            {/* Single ScrollView for all content */}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Summary Card */}
                <GlassCard style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>費用總計</Text>
                    <View style={styles.totalsRow}>
                        {Object.entries(totals).map(([currency, amount]) => (
                            <View key={currency} style={styles.totalItem}>
                                <Text style={styles.totalAmount}>
                                    {CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS]}
                                    {currency === 'JPY'
                                        ? Math.round(amount).toLocaleString()
                                        : amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                                    }
                                </Text>
                                <Text style={styles.totalCurrency}>{currency}</Text>
                            </View>
                        ))}
                    </View>
                </GlassCard>

                {/* Settlement Summary */}
                <SettlementSummary expenses={expenses} members={members} />

                {/* Expense List */}
                <View style={styles.listContent}>
                    {expenses.map((item) => (
                        <ExpenseCard
                            key={item.id}
                            expense={item}
                            onPress={() => handleExpensePress(item.id)}
                        />
                    ))}
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity style={styles.fab} onPress={handleAddExpense}>
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
        marginTop: 12,
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 16,
        paddingHorizontal: 24,
        paddingVertical: 10,
        backgroundColor: '#3B82F6',
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#374151',
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 8,
        textAlign: 'center',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 24,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#1E3A8A',
        borderRadius: 12,
        gap: 8,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    summaryCard: {
        margin: 16,
        padding: 16,
    },
    summaryTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 12,
    },
    totalsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    totalItem: {
        alignItems: 'center',
    },
    totalAmount: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1E3A8A',
    },
    totalCurrency: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 100,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#1E3A8A',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
})
