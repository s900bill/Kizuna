import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native'
import { useRouter, Stack, Href } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'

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
        <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
            <Stack.Screen
                options={{
                    title: '加入行程',
                    headerBackTitle: '取消',
                    headerShown: true,
                    headerStyle: { backgroundColor: '#fff' },
                }}
            />
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Ionicons name="ticket-outline" size={64} color="#3B82F6" style={styles.icon} />
                    <Text style={styles.title}>輸入邀請碼</Text>
                    <Text style={styles.subtitle}>請輸入親友分享給您的 8 位數邀請碼</Text>
                </View>

                <View style={styles.formGroup}>
                    <TextInput
                        style={styles.input}
                        placeholder="例如: AB12XY89"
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
                        <Text style={styles.joinButtonText}>加入中...</Text>
                    ) : (
                        <Text style={styles.joinButtonText}>加入行程</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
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
    icon: {
        marginBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
    },
    formGroup: {
        marginBottom: 32,
    },
    input: {
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 16,
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1F2937',
        textAlign: 'center',
        letterSpacing: 4,
    },
    joinButton: {
        backgroundColor: '#3B82F6',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: '#93C5FD',
    },
    joinButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
})
