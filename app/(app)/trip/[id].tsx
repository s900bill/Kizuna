import { View, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, Stack } from 'expo-router'
import { useState } from 'react'
import { useTrip } from '@/hooks/useTrip'
import { TripHeader } from '@/components/TripHeader'
import { DayTabs } from '@/components/DayTabs'
import { Timeline } from '@/components/Timeline'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'

export default function TripDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const { trip, days, loading, error } = useTrip(id)
    const [selectedDayIndex, setSelectedDayIndex] = useState(0)

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        )
    }

    if (error || !trip) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error || '找不到行程資料'}</Text>
            </View>
        )
    }

    const selectedDayId = days[selectedDayIndex]?.id



    // ... (imports)

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen
                options={{
                    headerShown: false,
                }}
            />

            <TripHeader trip={trip} />

            <DayTabs
                days={days}
                selectedDayIndex={selectedDayIndex}
                onSelectDay={setSelectedDayIndex}
            />

            <View style={styles.content}>
                <Timeline tripId={trip.id} dayId={selectedDayId} />
            </View>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // backgroundColor: '#F9FAFB', // Removed solid bg
    },
    // ...
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
    },
    content: {
        flex: 1,
    },
})
