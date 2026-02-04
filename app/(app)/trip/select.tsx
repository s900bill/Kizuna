import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { useTrips } from '@/hooks/useTrips'
import { TripCard } from '@/components/TripCard'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'

export default function SelectTripScreen() {
    const router = useRouter()
    const params = useLocalSearchParams()
    const { trips, loading } = useTrips()

    // Params from share intent
    // title, address, link, type

    const handleSelectTrip = (tripId: string) => {
        router.replace({
            pathname: '/trip/[id]/wishlist/add',
            params: {
                id: tripId,
                prefillTitle: params.title as string,
                prefillLocation: params.address as string,
                prefillLink: params.link as string,
                prefillType: params.type as string,
                // autoSave? maybe not, let user confirm
            }
        })
    }

    if (loading) {
        return (
            <BackgroundGradient style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </BackgroundGradient>
        )
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHeader title="選擇要加入的行程" />

            <View style={styles.content}>
                <Text style={styles.subtitle}>
                    將「{params.title || '地點'}」加入到...
                </Text>

                <FlatList
                    data={trips}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <TripCard
                            id={item.id}
                            name={item.name}
                            startDate={item.start_date}
                            endDate={item.end_date}
                            onPress={() => handleSelectTrip(item.id)}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>沒有可用的行程</Text>
                    }
                />
            </View>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
    },
    subtitle: {
        fontSize: 16,
        color: '#4B5563',
        paddingHorizontal: 20,
        paddingVertical: 12,
        fontWeight: '600'
    },
    listContent: {
        padding: 20,
    },
    emptyText: {
        textAlign: 'center',
        color: '#6B7280',
        marginTop: 40,
        fontSize: 16
    }
})
