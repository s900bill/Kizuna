import { View, Text, StyleSheet } from 'react-native'

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Kizuna</Text>
            <Text style={styles.subtitle}>旅遊 App</Text>
            <Text style={styles.status}>✅ App 成功啟動！</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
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
})
