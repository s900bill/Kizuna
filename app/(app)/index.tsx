import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { useAuth } from '@/contexts/AuthContext'

export default function HomeScreen() {
    const { user, signOut } = useAuth()

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Kizuna</Text>
            <Text style={styles.subtitle}>旅遊 App</Text>
            <Text style={styles.status}>✅ 登入成功！</Text>
            <Text style={styles.user}>歡迎，{user?.user_metadata?.display_name || user?.email}</Text>

            <TouchableOpacity style={styles.button} onPress={signOut}>
                <Text style={styles.buttonText}>登出</Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        padding: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#3B82F6',
    },
    subtitle: {
        fontSize: 18,
        color: '#6B7280',
        marginTop: 8,
    },
    status: {
        fontSize: 14,
        color: '#10B981',
        marginTop: 16,
    },
    user: {
        fontSize: 16,
        color: '#374151',
        marginTop: 8,
    },
    button: {
        backgroundColor: '#EF4444',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        marginTop: 32,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
})
