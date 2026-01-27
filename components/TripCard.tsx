import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'

type TripCardProps = {
    id: string
    title: string
    destination: string
    startDate: string
    endDate: string
}

export function TripCard({ id, title, destination, startDate, endDate }: TripCardProps) {
    const router = useRouter()

    const formatDateRange = () => {
        const start = new Date(startDate)
        const end = new Date(endDate)
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

        return `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()} (${days}天)`
    }

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/trip/${id}`)}
            activeOpacity={0.7}
        >
            <View style={styles.header}>
                <Text style={styles.destination}>{destination}</Text>
                <Text style={styles.date}>{formatDateRange()}</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    destination: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    date: {
        fontSize: 14,
        color: '#6B7280',
    },
    title: {
        fontSize: 16,
        color: '#4B5563',
    },
})
