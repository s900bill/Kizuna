import { View, Text, StyleSheet } from 'react-native'
import { useLocalSearchParams } from 'expo-router'

export default function TripDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>()

    return (
        <View style={styles.container}>
            <Text style={styles.title}>行程詳情</Text>
            <Text style={styles.subtitle}>Trip ID: {id}</Text>
            <Text style={styles.placeholder}>📍 詳細資訊開發中...</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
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
        marginBottom: 16,
    },
    placeholder: {
        fontSize: 18,
        color: '#9CA3AF',
    },
})
