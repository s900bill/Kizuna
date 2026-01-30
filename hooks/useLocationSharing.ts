import { useState, useEffect, useCallback, useRef } from 'react'
import { Alert, Platform } from 'react-native'
import * as Location from 'expo-location'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export interface MemberLocation {
    userId: string
    displayName: string
    latitude: number
    longitude: number
    timestamp: number
}

interface UseLocationSharingOptions {
    tripId: string
    enabled?: boolean
}

export function useLocationSharing({ tripId, enabled = true }: UseLocationSharingOptions) {
    const { user } = useAuth()
    const [myLocation, setMyLocation] = useState<Location.LocationObject | null>(null)
    const [memberLocations, setMemberLocations] = useState<Map<string, MemberLocation>>(new Map())
    const [isSharing, setIsSharing] = useState(false)
    const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null)
    const [error, setError] = useState<string | null>(null)

    const locationSubscription = useRef<Location.LocationSubscription | null>(null)
    const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

    // Request location permission
    const requestPermission = useCallback(async () => {
        try {
            const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync()
            setPermissionStatus(foregroundStatus)

            if (foregroundStatus !== 'granted') {
                setError('需要位置權限才能分享位置')
                return false
            }

            return true
        } catch (err) {
            console.error('Error requesting location permission:', err)
            setError('無法取得位置權限')
            return false
        }
    }, [])

    // Start sharing location
    const startSharing = useCallback(async () => {
        if (!user?.id || !tripId) return

        const hasPermission = await requestPermission()
        if (!hasPermission) return

        try {
            // Subscribe to location updates
            locationSubscription.current = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.Balanced,
                    timeInterval: 5000, // Update every 5 seconds
                    distanceInterval: 10, // Or when moved 10 meters
                },
                (location) => {
                    setMyLocation(location)

                    // Broadcast location to channel
                    if (channelRef.current) {
                        channelRef.current.send({
                            type: 'broadcast',
                            event: 'location',
                            payload: {
                                userId: user.id,
                                displayName: user.user_metadata?.display_name || user.email?.split('@')[0] || '未知',
                                latitude: location.coords.latitude,
                                longitude: location.coords.longitude,
                                timestamp: Date.now(),
                            },
                        })
                    }
                }
            )

            setIsSharing(true)
            setError(null)
        } catch (err) {
            console.error('Error starting location sharing:', err)
            setError('無法啟動位置分享')
        }
    }, [user, tripId, requestPermission])

    // Stop sharing location
    const stopSharing = useCallback(() => {
        if (locationSubscription.current) {
            locationSubscription.current.remove()
            locationSubscription.current = null
        }
        setIsSharing(false)
    }, [])

    // Setup Supabase Realtime channel
    useEffect(() => {
        if (!tripId || !enabled) return

        const channelName = `trip-location-${tripId}`
        const channel = supabase.channel(channelName, {
            config: {
                broadcast: { self: false }, // Don't receive own broadcasts
            },
        })

        channel
            .on('broadcast', { event: 'location' }, ({ payload }) => {
                if (payload && payload.userId) {
                    setMemberLocations(prev => {
                        const updated = new Map(prev)
                        updated.set(payload.userId, payload as MemberLocation)
                        return updated
                    })
                }
            })
            .subscribe()

        channelRef.current = channel

        return () => {
            channel.unsubscribe()
            channelRef.current = null
        }
    }, [tripId, enabled])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopSharing()
        }
    }, [stopSharing])

    // Clean up stale locations (older than 30 seconds)
    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now()
            setMemberLocations(prev => {
                const updated = new Map(prev)
                for (const [userId, loc] of updated) {
                    if (now - loc.timestamp > 30000) {
                        updated.delete(userId)
                    }
                }
                return updated
            })
        }, 10000)

        return () => clearInterval(interval)
    }, [])

    return {
        myLocation,
        memberLocations: Array.from(memberLocations.values()),
        isSharing,
        permissionStatus,
        error,
        startSharing,
        stopSharing,
        requestPermission,
    }
}
