import { useState, useEffect } from 'react'
import {
    View, Text, StyleSheet, TouchableOpacity, Alert,
    ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useExpenseMutations } from '@/hooks/useExpenses'
import { Currency, CURRENCY_OPTIONS, ExpenseWithPayer } from '@/types/expense'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { GlassCard } from '@/components/ui/GlassCard'
import { GlassInput } from '@/components/ui/GlassInput'

interface TripMember {
    user_id: string
    users: {
        id: string
        display_name: string | null
        email: string
    }
}

export default function EditExpenseScreen() {
    const router = useRouter()
    const { id: tripId, expenseId } = useLocalSearchParams<{ id: string; expenseId: string }>()
    const insets = useSafeAreaInsets()
    const { user } = useAuth()
    const { updateExpense, deleteExpense, loading } = useExpenseMutations()

    // Form state
    const [title, setTitle] = useState('')
    const [amount, setAmount] = useState('')
    const [currency, setCurrency] = useState<Currency>('JPY')
    const [payerId, setPayerId] = useState<string>('')
    const [members, setMembers] = useState<TripMember[]>([])
    const [loadingData, setLoadingData] = useState(true)
    const [isOwner, setIsOwner] = useState(false)

    // Fetch expense data and members
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch expense
                const { data: expense, error: expenseError } = await supabase
                    .from('expenses')
                    .select('*')
                    .eq('id', expenseId)
                    .single()

                if (expenseError) throw expenseError

                setTitle(expense.title)
                setAmount(expense.amount.toString())
                setCurrency(expense.currency as Currency)
                setPayerId(expense.payer_id)
                setIsOwner(expense.payer_id === user?.id)

                // Fetch members
                const { data: membersData, error: membersError } = await supabase
                    .from('trip_members')
                    .select(`
                        user_id,
                        users (
                            id,
                            display_name,
                            email
                        )
                    `)
                    .eq('trip_id', tripId)

                if (membersError) throw membersError
                setMembers((membersData as unknown as TripMember[]) || [])

            } catch (err) {
                console.error('Error fetching data:', err)
                Alert.alert('載入失敗', '無法取得費用資料')
                router.back()
            } finally {
                setLoadingData(false)
            }
        }

        if (tripId && expenseId) {
            fetchData()
        }
    }, [tripId, expenseId, user?.id])

    const handleUpdate = async () => {
        if (!title.trim()) {
            Alert.alert('請輸入項目名稱')
            return
        }

        const numericAmount = parseFloat(amount)
        if (isNaN(numericAmount) || numericAmount <= 0) {
            Alert.alert('請輸入有效金額')
            return
        }

        if (!payerId) {
            Alert.alert('請選擇付款人')
            return
        }

        const success = await updateExpense(expenseId, {
            title: title.trim(),
            amount: numericAmount,
            currency,
            payer_id: payerId,
        })

        if (success) {
            router.back()
        }
    }

    const handleDelete = () => {
        Alert.alert(
            '刪除費用',
            '確定要刪除這筆費用嗎？此操作無法復原。',
            [
                { text: '取消', style: 'cancel' },
                {
                    text: '刪除',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await deleteExpense(expenseId)
                        if (success) {
                            router.back()
                        }
                    }
                }
            ]
        )
    }

    const getMemberName = (member: TripMember) => {
        return member.users?.display_name || member.users?.email?.split('@')[0] || '未知'
    }

    if (loadingData) {
        return (
            <BackgroundGradient style={styles.container}>
                <Stack.Screen options={{ headerShown: false }} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                </View>
            </BackgroundGradient>
        )
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Custom Header with Back and Delete */}
            <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Ionicons name="chevron-back" size={24} color="#1E3A8A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>編輯費用</Text>
                {isOwner && (
                    <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                        <Ionicons name="trash-outline" size={22} color="#EF4444" />
                    </TouchableOpacity>
                )}
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardDismissMode="on-drag"
                    keyboardShouldPersistTaps="handled"
                >
                    <GlassCard style={styles.card}>
                        {/* Title */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>項目名稱</Text>
                            <GlassInput
                                placeholder="例如：午餐、門票、交通費"
                                value={title}
                                onChangeText={setTitle}
                            />
                        </View>

                        {/* Amount */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>金額</Text>
                            <GlassInput
                                placeholder="0"
                                value={amount}
                                onChangeText={setAmount}
                                keyboardType="decimal-pad"
                                style={styles.amountInput}
                            />
                        </View>

                        {/* Currency Selector */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>幣別</Text>
                            <View style={styles.currencyRow}>
                                {CURRENCY_OPTIONS.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[
                                            styles.currencyButton,
                                            currency === option.value && styles.currencyButtonActive
                                        ]}
                                        onPress={() => setCurrency(option.value)}
                                    >
                                        <Text style={[
                                            styles.currencyButtonText,
                                            currency === option.value && styles.currencyButtonTextActive
                                        ]}>
                                            {option.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Payer Selector */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>付款人</Text>
                            <View style={styles.payerRow}>
                                {members.map((member) => (
                                    <TouchableOpacity
                                        key={member.user_id}
                                        style={[
                                            styles.payerButton,
                                            payerId === member.user_id && styles.payerButtonActive
                                        ]}
                                        onPress={() => setPayerId(member.user_id)}
                                    >
                                        <Ionicons
                                            name="person"
                                            size={16}
                                            color={payerId === member.user_id ? '#fff' : '#6B7280'}
                                        />
                                        <Text style={[
                                            styles.payerButtonText,
                                            payerId === member.user_id && styles.payerButtonTextActive
                                        ]}>
                                            {getMemberName(member)}
                                            {member.user_id === user?.id && ' (我)'}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </GlassCard>
                </ScrollView>

                {/* Save Button */}
                <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
                    <TouchableOpacity
                        style={[styles.saveButton, loading && styles.disabledButton]}
                        onPress={handleUpdate}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="checkmark" size={20} color="#fff" />
                                <Text style={styles.saveButtonText}>儲存變更</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E3A8A',
    },
    deleteButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 16,
    },
    card: {
        padding: 24,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginLeft: 4,
    },
    amountInput: {
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
    },
    currencyRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    currencyButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    currencyButtonActive: {
        backgroundColor: '#1E3A8A',
        borderColor: '#1E3A8A',
    },
    currencyButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
    },
    currencyButtonTextActive: {
        color: '#fff',
    },
    payerRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    payerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        gap: 6,
    },
    payerButtonActive: {
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
    },
    payerButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
    },
    payerButtonTextActive: {
        color: '#fff',
    },
    footer: {
        padding: 16,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1E3A8A',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    disabledButton: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
})
