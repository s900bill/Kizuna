import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { Stack, useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'

export default function ChangePasswordScreen() {
    const router = useRouter()
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChangePassword = async () => {
        if (!newPassword.trim()) {
            Alert.alert('錯誤', '請輸入新密碼')
            return
        }

        if (newPassword.length < 6) {
            Alert.alert('錯誤', '密碼至少需要 6 個字元')
            return
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('錯誤', '兩次輸入的密碼不一致')
            return
        }

        setLoading(true)
        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            })

            if (error) throw error

            Alert.alert('成功', '密碼已更新', [
                { text: '確定', onPress: () => router.back() }
            ])
        } catch (error: any) {
            console.error('Change password error:', error)
            Alert.alert('錯誤', error.message || '更新失敗，請稍後再試')
        } finally {
            setLoading(false)
        }
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScreenHeader title="變更密碼" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <GlassCard style={styles.formCard}>
                        <Text style={styles.label}>新密碼</Text>
                        <TextInput
                            style={styles.input}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="輸入新密碼"
                            placeholderTextColor="#9CA3AF"
                            secureTextEntry
                            autoFocus
                        />

                        <Text style={[styles.label, { marginTop: 20 }]}>確認新密碼</Text>
                        <TextInput
                            style={styles.input}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="再次輸入新密碼"
                            placeholderTextColor="#9CA3AF"
                            secureTextEntry
                        />
                        <Text style={styles.hint}>
                            密碼至少需要 6 個字元
                        </Text>

                        <TouchableOpacity
                            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                            onPress={handleChangePassword}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.saveButtonText}>變更密碼</Text>
                            )}
                        </TouchableOpacity>
                    </GlassCard>
                </ScrollView>
            </KeyboardAvoidingView>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    formCard: {
        padding: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 8,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#374151',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    hint: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 8,
    },
    saveButton: {
        backgroundColor: '#1E3A8A',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 24,
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
})
