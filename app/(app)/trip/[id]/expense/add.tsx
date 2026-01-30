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
import { Currency, CURRENCY_OPTIONS } from '@/types/expense'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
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

export default function AddExpenseScreen() {
    const router = useRouter()
    const { id: tripId } = useLocalSearchParams<{ id: string }>()
    const insets = useSafeAreaInsets()
    const { user } = useAuth()
    const { addExpense, loading } = useExpenseMutations()

    // Form state
    const [title, setTitle] = useState('')
    const [amount, setAmount] = useState('')
    const [currency, setCurrency] = useState<Currency>('JPY')
    const [payerId, setPayerId] = useState<string>('')
    const [members, setMembers] = useState<TripMember[]>([])
    const [loadingMembers, setLoadingMembers] = useState(true)

    // Fetch trip members
    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const { data, error } = await supabase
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

                if (error) throw error

                setMembers((data as unknown as TripMember[]) || [])
                // Default payer to current user
                if (user?.id) {
                    setPayerId(user.id)
                }
            } catch (err) {
                console.error('Error fetching members:', err)
            } finally {
                setLoadingMembers(false)
            }
        }

        if (tripId) {
            fetchMembers()
        }
    }, [tripId, user?.id])

    const handleSubmit = async () => {
        // Validation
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

        const { data, error } = await addExpense({
            trip_id: tripId,
            payer_id: payerId,
            amount: numericAmount,
            currency,
            title: title.trim(),
            split_method: 'equal', // MVP: default to equal split
        })

        if (!error) {
            router.back()
        }
    }

    const getMemberName = (member: TripMember) => {
        return member.users?.display_name || member.users?.email?.split('@')[0] || '未知'
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHeader title="新增費用" />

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
                            <Text style={styles.label}>項目名稱 *</Text>
                            <GlassInput
                                placeholder="例如：午餐、門票、交通費"
                                value={title}
                                onChangeText={setTitle}
                                autoFocus
                            />
                        </View>

                        {/* Amount */}
                        <View style={styles.formGroup}>
                            <Text style={styles.label}>金額 *</Text>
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
                            {loadingMembers ? (
                                <ActivityIndicator size="small" color="#3B82F6" />
                            ) : (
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
                            )}
                        </View>

                        {/* Split Method Info */}
                        <View style={styles.splitInfo}>
                            <Ionicons name="information-circle-outline" size={16} color="#6B7280" />
                            <Text style={styles.splitInfoText}>
                                此費用將由所有成員平均分攤
                            </Text>
                        </View>
                    </GlassCard>
                </ScrollView>

                {/* Submit Button */}
                <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
                    <TouchableOpacity
                        style={[styles.submitButton, loading && styles.disabledButton]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="checkmark" size={20} color="#fff" />
                                <Text style={styles.submitButtonText}>確認新增</Text>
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
    splitInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        padding: 12,
        borderRadius: 12,
    },
    splitInfoText: {
        fontSize: 13,
        color: '#4B5563',
        flex: 1,
    },
    footer: {
        padding: 16,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    submitButton: {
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
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
})
