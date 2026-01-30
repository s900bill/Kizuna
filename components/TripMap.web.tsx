import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface TripMapProps {
    tripId: string
    locationSharing: any // Web doesn't use this, just for prop compatibility
}

// Web version - MapView not supported
export function TripMap({ tripId, locationSharing }: TripMapProps) {
    return (
        <View style={styles.container}>
            <View style={styles.fallback}>
                <Ionicons name="map-outline" size={64} color="#9CA3AF" />
                <Text style={styles.title}>地圖功能</Text>
                <Text style={styles.text}>
                    請使用手機 App 開啟地圖功能
                </Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    fallback: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#374151',
        marginTop: 16,
    },
    text: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 8,
        textAlign: 'center',
    },
})
