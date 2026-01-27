import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native'
import { Stack, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useTrips } from '@/hooks/useTrips'
import { TripCard } from '@/components/TripCard'

export default function HomeScreen() {
    const { signOut } = useAuth()
    const { trips, loading, error, refetch } = useTrips()
    const router = useRouter()

    const handleCreateTrip = () => {
        // TODO: M2 - Navigate to create trip screen
        Alert.alert('即將推出', '建立行程功能開發中 (M2)')
    }

    const handleJoinTrip = () => {
        // TODO: M3 - Navigate to join trip screen
        Alert.alert('即將推出', '加入行程功能開發中 (M3)')
    }

    const renderHeaderRight = () => (
        <View style={styles.headerButtons}>
            <TouchableOpacity onPress={handleJoinTrip} style={styles.iconButton}>
                <Ionicons name="enter-outline" size={24} color="#3B82F6" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleCreateTrip} style={styles.iconButton}>
                <Ionicons name="add-circle-outline" size={24} color="#3B82F6" />
            </TouchableOpacity>
        </View>
    )

    const renderHeaderLeft = () => (
        <TouchableOpacity onPress={signOut} style={styles.iconButton}>
            <Ionicons name="log-out-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
    )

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
            <Stack.Screen
                options={{
                    headerShown: true,
                    title: '我的行程',
                    headerRight: renderHeaderRight,
                    headerLeft: renderHeaderLeft,
                    headerShadowVisible: false,
                    headerStyle: { backgroundColor: '#fff' },
                    headerTitleStyle: { fontWeight: 'bold' },
                }}
            />

            {trips.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="map-outline" size={64} color="#D1D5DB" />
                    <Text style={styles.emptyText}>還沒有行程</Text>
                    <Text style={styles.emptySubtext}>開始規劃你的第一趟旅程吧！</Text>

                    <View style={styles.emptyActions}>
                        <TouchableOpacity style={styles.primaryButton} onPress={handleCreateTrip}>
                            <Ionicons name="add" size={20} color="#fff" />
                            <Text style={styles.primaryButtonText}>建立新行程</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.secondaryButton} onPress={handleJoinTrip}>
                            <Ionicons name="enter" size={20} color="#3B82F6" />
                            <Text style={styles.secondaryButtonText}>輸入邀請碼</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <FlatList
                    data={trips}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TripCard
                            id={item.id}
                            name={item.name}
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
    headerButtons: {
        flexDirection: 'row',
        gap: 16,
    },
    iconButton: {
        padding: 4,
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
        fontSize: 20,
        fontWeight: '600',
        color: '#374151',
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
    },
    emptyActions: {
        width: '100%',
        gap: 12,
    },
    primaryButton: {
        backgroundColor: '#3B82F6',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#3B82F6',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    secondaryButtonText: {
        color: '#3B82F6',
        fontSize: 16,
        fontWeight: '600',
    },
})
