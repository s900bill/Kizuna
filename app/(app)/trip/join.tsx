import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native'
import { useRouter, Stack, Href } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'

export default function JoinTripScreen() {
    const router = useRouter()
    const [inviteCode, setInviteCode] = useState('')
    const [loading, setLoading] = useState(false)

    const handleJoin = async () => {
        const code = inviteCode.trim().toUpperCase()
        if (!code) {
            Alert.alert('請輸入邀請碼')
            return
        }

        if (code.length !== 8) {
            Alert.alert('邀請碼格式錯誤', '邀請碼應為 8 位英數字')
            return
        }

        try {
            setLoading(true)

            const { data, error } = await supabase.rpc('join_trip', {
                _invite_code: code
            })

            if (error) throw error

            Alert.alert('加入成功', `歡迎加入 "${data.name}"！`, [
                {
                    text: 'OK',
                    onPress: () => {
                        router.replace('/' as Href)
                    }
                }
            ])

        } catch (err) {
            console.error(err)
            // 處理特定錯誤訊息，例如 "無效的邀請碼"
            Alert.alert('加入失敗', err instanceof Error ? err.message : '請檢查邀請碼是否正確')
        } finally {
            setLoading(false)
        }
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHeader title="加入行程" />

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="ticket-outline" size={48} color="#1E3A8A" />
                    </View>
                    <Text style={styles.title}>輸入邀請碼</Text>
                    <Text style={styles.subtitle}>請輸入親友分享給您的 8 位數邀請碼</Text>
                </View>

                <GlassCard style={styles.card}>
                    <View style={styles.formGroup}>
                        <TextInput
                            style={styles.input}
                            placeholder="例如: AB12XY89"
                            placeholderTextColor="#9CA3AF"
                            value={inviteCode}
                            onChangeText={(text) => setInviteCode(text.toUpperCase())}
                            autoCapitalize="characters"
                            maxLength={8}
                            autoFocus
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.joinButton, (!inviteCode || loading) && styles.disabledButton]}
                        onPress={handleJoin}
                        disabled={!inviteCode || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.joinButtonText}>加入行程</Text>
                        )}
                    </TouchableOpacity>
                </GlassCard>
            </ScrollView>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginVertical: 32,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1E3A8A',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#4B5563',
        textAlign: 'center',
        maxWidth: 240,
    },
    card: {
        padding: 32,
    },
    formGroup: {
        marginBottom: 32,
    },
    input: {
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 16,
        padding: 16,
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1F2937',
        textAlign: 'center',
        letterSpacing: 4,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    joinButton: {
        backgroundColor: '#1E3A8A',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    disabledButton: {
        backgroundColor: '#9CA3AF',
        shadowOpacity: 0,
        opacity: 0.7,
    },
    joinButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
})
