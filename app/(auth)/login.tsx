import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { Link } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { GlassCard } from '@/components/ui/GlassCard'
import { GlassInput } from '@/components/ui/GlassInput'
import { Ionicons } from '@expo/vector-icons'

export default function LoginScreen() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const { signIn } = useAuth()

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('錯誤', '請輸入 Email 和密碼')
            return
        }

        setLoading(true)
        const { error } = await signIn(email, password)
        setLoading(false)

        if (error) {
            Alert.alert('登入失敗', error.message)
        }
    }

    return (
        <BackgroundGradient style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <View style={styles.iconContainer}>
                            <Ionicons name="airplane" size={48} color="#1E3A8A" />
                        </View>
                        <Text style={styles.title}>Kizuna</Text>
                        <Text style={styles.subtitle}>您的專屬旅遊管家</Text>
                    </View>

                    <GlassCard style={styles.card}>
                        <View style={styles.form}>
                            <Text style={styles.formTitle}>歡迎回來</Text>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Email</Text>
                                <GlassInput
                                    placeholder="name@example.com"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>密碼</Text>
                                <GlassInput
                                    placeholder="您的密碼"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.button, loading && styles.buttonDisabled]}
                                onPress={handleLogin}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.buttonText}>登入</Text>
                                )}
                            </TouchableOpacity>

                            <Link href="/(auth)/signup" asChild>
                                <TouchableOpacity style={styles.linkButton}>
                                    <Text style={styles.linkText}>還沒有帳號？ <Text style={styles.linkHighlight}>立即註冊</Text></Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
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
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    title: {
        fontSize: 42,
        fontWeight: '800',
        color: '#1E3A8A',
        textAlign: 'center',
        letterSpacing: -1,
        textShadowColor: 'rgba(255,255,255,0.5)',
        textShadowRadius: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#4B5563', // Deep gray
        marginTop: 8,
        letterSpacing: 1,
        fontWeight: '500',
    },
    card: {
        padding: 24,
    },
    form: {
        gap: 20,
    },
    formTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1F2937',
        alignSelf: 'center',
        marginBottom: 4,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4B5563',
        marginLeft: 4,
    },
    button: {
        backgroundColor: '#1E3A8A', // Deep Blue
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    linkButton: {
        padding: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    linkText: {
        color: '#6B7280',
        fontSize: 14,
    },
    linkHighlight: {
        color: '#2563EB',
        fontWeight: '700',
    }
})
