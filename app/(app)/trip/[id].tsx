import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { useLocalSearchParams, Stack, useFocusEffect } from 'expo-router'
import { useState, useCallback } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useTrip } from '@/hooks/useTrip'
import { useExpenses } from '@/hooks/useExpenses'
import { useTripMembers } from '@/hooks/useTripMembers'
import { TripHeader } from '@/components/TripHeader'
import { DayTabs } from '@/components/DayTabs'
import { Timeline } from '@/components/Timeline'
import { ExpenseList } from '@/components/ExpenseList'
import { TripMap } from '@/components/TripMap'
import { WishlistTab } from '@/components/WishlistTab'
import { useLocationSharing } from '@/hooks/useLocationSharing'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { useAIChat } from '@/hooks/useAIChat'
import { AIChatButton } from '@/components/ai/AIChatButton'
import { AIChatSheet } from '@/components/ai/AIChatSheet'

type TabType = 'timeline' | 'expenses' | 'wishlist' | 'map'

export default function TripDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const { user } = useAuth()
    const { trip, days, loading, error } = useTrip(id)
    const { expenses, loading: expensesLoading, error: expensesError, refetch: refetchExpenses } = useExpenses(id)
    const { members } = useTripMembers(id)
    const [selectedDayIndex, setSelectedDayIndex] = useState(0)
    const [activeTab, setActiveTab] = useState<TabType>('timeline')

    // Location sharing - persists across tab switches
    const locationSharing = useLocationSharing({ tripId: id })

    // AI Chat
    const chat = useAIChat(id)

    // Refetch expenses when screen gains focus (after adding expense)
    useFocusEffect(
        useCallback(() => {
            if (activeTab === 'expenses') {
                refetchExpenses()
            }
        }, [activeTab, refetchExpenses])
    )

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

    const isOwner = members.find(m => m.userId === user?.id)?.role === 'owner'

    // ... checks

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen
                options={{
                    headerShown: false,
                }}
            />

            <TripHeader trip={trip} isOwner={isOwner || false} />

            {/* Main Tab Selector */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'timeline' && styles.tabActive]}
                    onPress={() => setActiveTab('timeline')}
                >
                    <Ionicons
                        name="calendar-outline"
                        size={18}
                        color={activeTab === 'timeline' ? '#1E3A8A' : '#6B7280'}
                    />
                    <Text style={[styles.tabText, activeTab === 'timeline' && styles.tabTextActive]}>
                        行程
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'expenses' && styles.tabActive]}
                    onPress={() => setActiveTab('expenses')}
                >
                    <Ionicons
                        name="wallet-outline"
                        size={18}
                        color={activeTab === 'expenses' ? '#1E3A8A' : '#6B7280'}
                    />
                    <Text style={[styles.tabText, activeTab === 'expenses' && styles.tabTextActive]}>
                        費用
                    </Text>
                    {expenses.length > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{expenses.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'wishlist' && styles.tabActive]}
                    onPress={() => setActiveTab('wishlist')}
                >
                    <Ionicons
                        name="heart-outline"
                        size={18}
                        color={activeTab === 'wishlist' ? '#1E3A8A' : '#6B7280'}
                    />
                    <Text style={[styles.tabText, activeTab === 'wishlist' && styles.tabTextActive]}>
                        想去
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'map' && styles.tabActive]}
                    onPress={() => setActiveTab('map')}
                >
                    <Ionicons
                        name="map-outline"
                        size={18}
                        color={activeTab === 'map' ? '#1E3A8A' : '#6B7280'}
                    />
                    <Text style={[styles.tabText, activeTab === 'map' && styles.tabTextActive]}>
                        地圖
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            {activeTab === 'timeline' && (
                <>
                    <DayTabs
                        days={days}
                        selectedDayIndex={selectedDayIndex}
                        onSelectDay={setSelectedDayIndex}
                    />
                    <View style={styles.content}>
                        <Timeline tripId={trip.id} dayId={selectedDayId} />
                    </View>
                </>
            )}

            {activeTab === 'expenses' && (
                <ExpenseList
                    tripId={trip.id}
                    expenses={expenses}
                    members={members}
                    loading={expensesLoading}
                    error={expensesError}
                    onRefresh={refetchExpenses}
                />
            )}

            {activeTab === 'wishlist' && (
                <WishlistTab tripId={trip.id} />
            )}

            {activeTab === 'map' && (
                <TripMap tripId={trip.id} locationSharing={locationSharing} />
            )}

            {/* AI Chat Assistant */}
            <AIChatButton onPress={chat.toggleChat} visible={!chat.visible} />
            <AIChatSheet
                visible={chat.visible}
                onClose={chat.toggleChat}
                messages={chat.messages}
                onSend={chat.sendMessage}
                loading={chat.loading}
            />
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
        padding: 24,
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
    },
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginBottom: 8,
        backgroundColor: 'rgba(255,255,255,0.5)',
        borderRadius: 12,
        padding: 4,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
        gap: 6,
    },
    tabActive: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 15,
        fontWeight: '500',
        color: '#6B7280',
    },
    tabTextActive: {
        color: '#1E3A8A',
        fontWeight: '600',
    },
    badge: {
        backgroundColor: '#3B82F6',
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 2,
        marginLeft: 4,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#fff',
    },
    content: {
        flex: 1,
    },
})

