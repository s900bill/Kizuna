import { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native'
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps'
import { Ionicons } from '@expo/vector-icons'
import { GlassCard } from '@/components/ui/GlassCard'
import type { MemberLocation } from '@/hooks/useLocationSharing'
import * as Location from 'expo-location'

interface LocationSharingState {
    myLocation: Location.LocationObject | null
    memberLocations: MemberLocation[]
    isSharing: boolean
    permissionStatus: Location.PermissionStatus | null
    error: string | null
    startSharing: () => Promise<void>
    stopSharing: () => void
}

interface TripMapProps {
    tripId: string
    locationSharing: LocationSharingState
}

interface Region {
    latitude: number
    longitude: number
    latitudeDelta: number
    longitudeDelta: number
}

// Default to Tokyo area
const DEFAULT_REGION: Region = {
    latitude: 35.6762,
    longitude: 139.6503,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
}

export function TripMap({ tripId, locationSharing }: TripMapProps) {
    const mapRef = useRef<any>(null)
    const {
        myLocation,
        memberLocations,
        isSharing,
        error,
        startSharing,
        stopSharing,
    } = locationSharing

    const [region, setRegion] = useState<Region>(DEFAULT_REGION)

    // Center on my location when it updates
    useEffect(() => {
        if (myLocation) {
            const newRegion: Region = {
                latitude: myLocation.coords.latitude,
                longitude: myLocation.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            }
            setRegion(newRegion)
            mapRef.current?.animateToRegion(newRegion, 500)
        }
    }, [myLocation?.coords.latitude, myLocation?.coords.longitude])

    // Fit all markers
    const fitAllMarkers = () => {
        if (!mapRef.current) return

        const coordinates = []

        if (myLocation) {
            coordinates.push({
                latitude: myLocation.coords.latitude,
                longitude: myLocation.coords.longitude,
            })
        }

        memberLocations.forEach(loc => {
            coordinates.push({
                latitude: loc.latitude,
                longitude: loc.longitude,
            })
        })

        if (coordinates.length > 0) {
            mapRef.current.fitToCoordinates(coordinates, {
                edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
                animated: true,
            })
        }
    }

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                initialRegion={DEFAULT_REGION}
                showsUserLocation={false}
                showsMyLocationButton={false}
            >
                {/* My Location Marker */}
                {myLocation && (
                    <Marker
                        coordinate={{
                            latitude: myLocation.coords.latitude,
                            longitude: myLocation.coords.longitude,
                        }}
                        title="我的位置"
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.myMarker}>
                            <Ionicons name="person" size={16} color="#fff" />
                        </View>
                    </Marker>
                )}

                {/* Other Members Markers */}
                {memberLocations.map((loc) => (
                    <Marker
                        key={loc.userId}
                        coordinate={{
                            latitude: loc.latitude,
                            longitude: loc.longitude,
                        }}
                        title={loc.displayName}
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.memberMarker}>
                            <Ionicons name="person" size={14} color="#fff" />
                        </View>
                    </Marker>
                ))}
            </MapView>

            {/* Status Bar */}
            <GlassCard style={styles.statusCard}>
                <View style={styles.statusRow}>
                    <View style={styles.statusInfo}>
                        <View style={[styles.statusDot, isSharing && styles.statusDotActive]} />
                        <Text style={styles.statusText}>
                            {isSharing ? '分享中' : '未分享'}
                        </Text>
                        {memberLocations.length > 0 && (
                            <Text style={styles.memberCount}>
                                · {memberLocations.length} 位成員在線
                            </Text>
                        )}
                    </View>

                    <TouchableOpacity
                        style={[styles.shareButton, isSharing && styles.shareButtonActive]}
                        onPress={isSharing ? stopSharing : startSharing}
                    >
                        <Ionicons
                            name={isSharing ? 'location' : 'location-outline'}
                            size={18}
                            color={isSharing ? '#fff' : '#1E3A8A'}
                        />
                        <Text style={[styles.shareButtonText, isSharing && styles.shareButtonTextActive]}>
                            {isSharing ? '停止' : '開始分享'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {error && (
                    <Text style={styles.errorText}>{error}</Text>
                )}
            </GlassCard>

            {/* Map Controls */}
            <View style={styles.controls}>
                {myLocation && (
                    <TouchableOpacity
                        style={styles.controlButton}
                        onPress={() => {
                            if (myLocation) {
                                mapRef.current?.animateToRegion({
                                    latitude: myLocation.coords.latitude,
                                    longitude: myLocation.coords.longitude,
                                    latitudeDelta: 0.01,
                                    longitudeDelta: 0.01,
                                }, 500)
                            }
                        }}
                    >
                        <Ionicons name="locate" size={22} color="#1E3A8A" />
                    </TouchableOpacity>
                )}

                {memberLocations.length > 0 && (
                    <TouchableOpacity style={styles.controlButton} onPress={fitAllMarkers}>
                        <Ionicons name="people" size={22} color="#1E3A8A" />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    statusCard: {
        position: 'absolute',
        bottom: 20,
        left: 16,
        right: 16,
        padding: 12,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#9CA3AF',
        marginRight: 8,
    },
    statusDotActive: {
        backgroundColor: '#10B981',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
    },
    memberCount: {
        fontSize: 14,
        color: '#6B7280',
        marginLeft: 4,
    },
    shareButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderWidth: 1,
        borderColor: '#1E3A8A',
        gap: 4,
    },
    shareButtonActive: {
        backgroundColor: '#1E3A8A',
        borderColor: '#1E3A8A',
    },
    shareButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1E3A8A',
    },
    shareButtonTextActive: {
        color: '#fff',
    },
    errorText: {
        fontSize: 12,
        color: '#EF4444',
        marginTop: 8,
    },
    controls: {
        position: 'absolute',
        right: 16,
        top: 16,
        gap: 8,
    },
    controlButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    myMarker: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    memberMarker: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    webFallback: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    webFallbackTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#374151',
        marginTop: 16,
    },
    webFallbackText: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 8,
        textAlign: 'center',
    },
})

