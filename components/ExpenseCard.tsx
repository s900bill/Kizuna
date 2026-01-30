import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ExpenseWithPayer, CURRENCY_SYMBOLS } from '@/types/expense'
import { GlassCard } from '@/components/ui/GlassCard'

interface ExpenseCardProps {
    expense: ExpenseWithPayer
    onPress?: () => void
}

export function ExpenseCard({ expense, onPress }: ExpenseCardProps) {
    const symbol = CURRENCY_SYMBOLS[expense.currency]
    const payerName = expense.payer?.display_name || expense.payer?.email?.split('@')[0] || '未知'

    const formatAmount = (amount: number, currency: string) => {
        if (currency === 'JPY') {
            return Math.round(amount).toLocaleString()
        }
        return amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
            <GlassCard style={styles.card}>
                <View style={styles.leftSection}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="receipt-outline" size={24} color="#3B82F6" />
                    </View>
                    <View style={styles.info}>
                        <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
                        <Text style={styles.payer}>
                            <Ionicons name="person-outline" size={12} color="#6B7280" /> {payerName} 付款
                        </Text>
                    </View>
                </View>
                <View style={styles.rightSection}>
                    <Text style={styles.amount}>
                        {symbol}{formatAmount(expense.amount, expense.currency)}
                    </Text>
                    <Text style={styles.splitBadge}>
                        {expense.split_method === 'equal' ? '平分' :
                            expense.split_method === 'shares' ? '比例' : '自訂'}
                    </Text>
                </View>
            </GlassCard>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        marginBottom: 12,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    payer: {
        fontSize: 13,
        color: '#6B7280',
    },
    rightSection: {
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E3A8A',
        marginBottom: 4,
    },
    splitBadge: {
        fontSize: 11,
        color: '#6B7280',
        backgroundColor: 'rgba(107, 114, 128, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        overflow: 'hidden',
    },
})
