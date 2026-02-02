import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Trip } from '@/types/trip'
import { router } from 'expo-router'

import { DeleteTripButton } from './DeleteTripButton'

interface TripHeaderProps {
    trip: Trip
    isOwner: boolean
}

export function TripHeader({ trip, isOwner }: TripHeaderProps) {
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
        <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
            {/* Custom Header Bar with Back Button */}
            <View style={styles.headerBar}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="chevron-back" size={24} color="#1E3A8A" />
                </TouchableOpacity>

                {isOwner && (
                    <DeleteTripButton tripId={trip.id} tripName={trip.name} isOwner={isOwner} />
                )}
            </View>

            {trip.cover_image && (
                <View style={styles.coverPlaceholder} />
            )}

            <Text style={styles.title}>{trip.name}</Text>

            <View style={styles.row}>
                <Ionicons name="calendar-outline" size={16} color="#4B5563" />
                <Text style={styles.dateText}>
                    {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                </Text>
            </View>

            {/* Subtle Invite Code */}
            <TouchableOpacity style={styles.inviteContainer} onPress={handleCopyCode}>
                <Text style={styles.codeLabelText}>邀請碼:</Text>
                <Text style={styles.codeText}>{trip.invite_code}</Text>
                <Ionicons name="copy-outline" size={14} color="#6B7280" />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        // backgroundColor: '#fff', // Removed
        paddingHorizontal: 20,
        paddingBottom: 24,
        // borderBottomWidth: 1, // Removed
        // shadow... Removed
    },
    headerBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between', // Changed to space-between for back button and delete button
        marginBottom: 16,
    },
    // ... existing backButton/cover ...
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#fff',
    },
    coverPlaceholder: {
        height: 160,
        backgroundColor: 'rgba(255,255,255,0.5)', // Semi-transparent placeholder
        borderRadius: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.6)',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#1E3A8A', // Deep Blue
        marginBottom: 8,
        letterSpacing: -0.5,
        textShadowColor: 'rgba(255,255,255,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 20,
    },
    dateText: {
        fontSize: 15,
        color: '#4B5563',
        fontWeight: '600',
    },
    inviteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        // Removed glassy bg
        // backgroundColor: 'rgba(255,255,255,0.6)', 
        // paddingVertical: 8,
        // paddingHorizontal: 12,
        // borderRadius: 16,
        alignSelf: 'flex-start',
        gap: 6,
        opacity: 0.7,
        // borderWidth: 1,
        // borderColor: 'rgba(255,255,255,0.8)',
    },
    codeLabel: {
        // Removed
    },
    codeLabelText: {
        color: '#6B7280',
        fontSize: 13,
        fontWeight: '500',
    },
    codeText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4B5563',
        letterSpacing: 0.5,
        fontFamily: 'monospace', // Ensure mono if possible
    },
})
