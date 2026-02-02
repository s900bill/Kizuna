import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import { Link } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'

export default function SignUpScreen() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [displayName, setDisplayName] = useState('')
    const [loading, setLoading] = useState(false)
    const { signUp } = useAuth()

    const handleSignUp = async () => {
        if (!email || !password || !confirmPassword || !displayName) {
            Alert.alert('錯誤', '請填寫所有欄位')
            return
        }

        if (password.length < 6) {
            Alert.alert('錯誤', '密碼至少需要 6 個字元')
            return
        }

        if (password !== confirmPassword) {
            Alert.alert('錯誤', '兩次輸入的密碼不一致')
            return
        }

        setLoading(true)
        const { error } = await signUp(email, password, displayName)
        setLoading(false)

        if (error) {
            console.log('Signup error:', error)
            if (error.message.includes('User already registered') || (error as any).status === 422) {
                Alert.alert('註冊失敗', '此 Email 已經被註冊過了')
            } else {
                Alert.alert('註冊失敗', error.message)
            }
        } else {
            Alert.alert('註冊成功', '請檢查您的 Email 進行驗證')
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>建立帳號</Text>
            <Text style={styles.subtitle}>開始管理您的旅遊行程</Text>

            <View style={styles.form}>
                <TextInput
                    style={styles.input}
                    placeholder="顯示名稱"
                    placeholderTextColor="#9CA3AF"
                    value={displayName}
                    onChangeText={setDisplayName}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#9CA3AF"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                <TextInput
                    style={styles.input}
                    placeholder="密碼 (至少 6 個字元)"
                    placeholderTextColor="#9CA3AF"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />
                <TextInput
                    style={styles.input}
                    placeholder="確認密碼"
                    placeholderTextColor="#9CA3AF"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleSignUp}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? '註冊中...' : '註冊'}
                    </Text>
                </TouchableOpacity>

                <Link href="/(auth)/login" asChild>
                    <TouchableOpacity style={styles.linkButton}>
                        <Text style={styles.linkText}>已有帳號？登入</Text>
                    </TouchableOpacity>
                </Link>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#3B82F6',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 18,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 48,
    },
    form: {
        gap: 16,
    },
    input: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 16,
        fontSize: 16,
    },
    button: {
        backgroundColor: '#3B82F6',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    linkButton: {
        padding: 8,
        alignItems: 'center',
    },
    linkText: {
        color: '#3B82F6',
        fontSize: 14,
    },
})
