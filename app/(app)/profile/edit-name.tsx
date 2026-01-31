import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { Stack, useRouter } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'

export default function EditNameScreen() {
    const { user } = useAuth()
    const router = useRouter()
    const currentName = user?.user_metadata?.display_name || ''
    const [displayName, setDisplayName] = useState(currentName)
    const [loading, setLoading] = useState(false)

    const handleSave = async () => {
        if (!displayName.trim()) {
            Alert.alert('錯誤', '請輸入顯示名稱')
            return
        }

        if (displayName.trim() === currentName) {
            router.back()
            return
        }

        setLoading(true)
        try {
            // Update Supabase Auth metadata
            const { error: authError } = await supabase.auth.updateUser({
                data: { display_name: displayName.trim() }
            })

            if (authError) throw authError

            // Update public.users table
            const { error: dbError } = await supabase
                .from('users')
                .update({ display_name: displayName.trim() })
                .eq('id', user?.id)

            if (dbError) throw dbError

            Alert.alert('成功', '顯示名稱已更新', [
                { text: '確定', onPress: () => router.back() }
            ])
        } catch (error) {
            console.error('Update name error:', error)
            Alert.alert('錯誤', '更新失敗，請稍後再試')
        } finally {
            setLoading(false)
        }
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScreenHeader title="修改顯示名稱" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <GlassCard style={styles.formCard}>
                        <Text style={styles.label}>顯示名稱</Text>
                        <TextInput
                            style={styles.input}
                            value={displayName}
                            onChangeText={setDisplayName}
                            placeholder="輸入您的顯示名稱"
                            placeholderTextColor="#9CA3AF"
                            autoFocus
                            maxLength={30}
                        />
                        <Text style={styles.hint}>
                            此名稱會顯示給其他行程成員
                        </Text>

                        <TouchableOpacity
                            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                            onPress={handleSave}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.saveButtonText}>儲存</Text>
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
