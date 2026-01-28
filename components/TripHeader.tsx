import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Trip } from '@/types/trip'
import { router } from 'expo-router'

interface TripHeaderProps {
    trip: Trip
}

export function TripHeader({ trip }: TripHeaderProps) {
    const insets = useSafeAreaInsets()

    const formatDate = (dateString: string) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        return `${date.getMonth() + 1}/${date.getDate()}`
    }

    const handleCopyCode = async () => {
        await Clipboard.setStringAsync(trip.invite_code)
        Alert.alert('已複製', `邀請碼 ${trip.invite_code} 已複製到剪貼簿`)
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color="#374151" />
                <Text style={styles.backText}>返回行程列表</Text>
            </TouchableOpacity>

            {trip.cover_image && (
                <View style={styles.coverPlaceholder} />
            )}

            <Text style={styles.title}>{trip.name}</Text>

            <View style={styles.row}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.dateText}>
                    {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                </Text>
            </View>

            <TouchableOpacity style={styles.inviteContainer} onPress={handleCopyCode}>
                <View style={styles.codeLabel}>
                    <Text style={styles.codeLabelText}>邀請碼</Text>
                </View>
                <Text style={styles.codeText}>{trip.invite_code}</Text>
                <Ionicons name="copy-outline" size={16} color="#3B82F6" />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingTop: 8, // Added top padding for better spacing from status bar
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6', // Lighter border
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
        zIndex: 10,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12, // Increased touch target
        marginBottom: 8,
        marginLeft: -8, // Negative margin to align icon visually
        paddingHorizontal: 8,
    },
    backText: {
        fontSize: 16,
        color: '#4B5563', // Gray-600
        marginLeft: 2,
        fontWeight: '500',
    },
    coverPlaceholder: {
        height: 140, // Slightly taller
        backgroundColor: '#F3F4F6',
        borderRadius: 12, // Medium radius
        marginBottom: 16,
    },
    title: {
        fontSize: 28, // H1
        fontWeight: 'bold',
        color: '#111827', // Gray-900
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    dateText: {
        fontSize: 15, // Body
        color: '#6B7280', // Gray-500
        fontWeight: '500',
    },
    inviteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF', // Blue-50
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8, // Small radius
        alignSelf: 'flex-start',
        gap: 8,
        borderWidth: 1,
        borderColor: '#DBEAFE', // Blue-100
    },
    codeLabel: {
        backgroundColor: '#3B82F6',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    codeLabelText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
    },
    codeText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1D4ED8', // Blue-700
        letterSpacing: 1,
    },
})
