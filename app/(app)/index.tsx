import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native'
import { useAuth } from '@/contexts/AuthContext'
import { useTrips } from '@/hooks/useTrips'
import { TripCard } from '@/components/TripCard'

export default function HomeScreen() {
    const { user, signOut } = useAuth()
    const { trips, loading, error, refetch } = useTrips()

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.loadingText}>載入行程中...</Text>
            </View>
        )
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>❌ {error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                    <Text style={styles.retryButtonText}>重試</Text>
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>你好，{user?.user_metadata?.display_name || '旅行者'}!</Text>
                    <Text style={styles.subtitle}>你的旅遊行程</Text>
                </View>
                <TouchableOpacity onPress={signOut}>
                    <Text style={styles.logoutText}>登出</Text>
                </TouchableOpacity>
            </View>

            {trips.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>📅 還沒有行程</Text>
                    <Text style={styles.emptySubtext}>開始規劃你的第一趟旅程吧！</Text>
                </View>
            ) : (
                <FlatList
                    data={trips}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TripCard
                            id={item.id}
                            title={item.title}
                            destination={item.destination}
                            startDate={item.start_date}
                            endDate={item.end_date}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    greeting: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },
    logoutText: {
        color: '#EF4444',
        fontSize: 14,
        fontWeight: '600',
    },
    listContent: {
        padding: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
        textAlign: 'center',
        marginBottom: 16,
    },
    retryButton: {
        backgroundColor: '#3B82F6',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    emptyText: {
        fontSize: 24,
        color: '#9CA3AF',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 16,
        color: '#D1D5DB',
        textAlign: 'center',
    },
})
