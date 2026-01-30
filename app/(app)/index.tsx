import { useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert, Switch, Modal } from 'react-native'
import { Stack, useRouter, Href } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useSeniorMode } from '@/contexts/SeniorModeContext'
import { useTrips } from '@/hooks/useTrips'
import { TripCard } from '@/components/TripCard'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'

export default function HomeScreen() {
    const { signOut } = useAuth()
    const { isSeniorMode, toggleSeniorMode, fontSize } = useSeniorMode()
    const { trips, loading, error, refetch } = useTrips()
    const router = useRouter()
    const [showSettings, setShowSettings] = useState(false)

    const handleCreateTrip = () => {
        router.push('/trip/create' as Href)
    }

    const handleJoinTrip = () => {
        router.push('/trip/join' as Href)
    }

    // Custom Header is rendered in the JSX below

    if (loading) {
        return (
            <BackgroundGradient style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.loadingText}>載入行程中...</Text>
            </BackgroundGradient>
        )
    }

    if (error) {
        return (
            <BackgroundGradient style={styles.centerContainer}>
                <GlassCard style={styles.errorCard}>
                    <Text style={styles.errorText}>❌ {error}</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                        <Text style={styles.retryButtonText}>重試</Text>
                    </TouchableOpacity>
                </GlassCard>
            </BackgroundGradient>
        )
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <View style={styles.header}>
                <TouchableOpacity onPress={signOut} style={styles.headerButton}>
                    <Ionicons name="log-out-outline" size={24} color="#EF4444" />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { fontSize: fontSize(18) }]}>我的行程</Text>
                <View style={styles.headerRight}>
                    <TouchableOpacity onPress={() => setShowSettings(true)} style={styles.headerButton}>
                        <Ionicons name="settings-outline" size={24} color="#1E3A8A" />
                    </TouchableOpacity>
                    {!isSeniorMode && (
                        <>
                            <TouchableOpacity onPress={handleJoinTrip} style={styles.headerButton}>
                                <Ionicons name="enter-outline" size={24} color="#1E3A8A" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleCreateTrip} style={styles.headerButton}>
                                <Ionicons name="add-circle-outline" size={24} color="#1E3A8A" />
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>

            {/* Settings Modal */}
            <Modal
                visible={showSettings}
                transparent
                animationType="fade"
                onRequestClose={() => setShowSettings(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowSettings(false)}
                >
                    <GlassCard style={styles.settingsCard}>
                        <Text style={[styles.settingsTitle, { fontSize: fontSize(18) }]}>設定</Text>

                        <View style={styles.settingsRow}>
                            <View style={styles.settingsInfo}>
                                <Ionicons name="accessibility-outline" size={24} color="#1E3A8A" />
                                <View style={styles.settingsText}>
                                    <Text style={[styles.settingsLabel, { fontSize: fontSize(16) }]}>
                                        長輩模式
                                    </Text>
                                    <Text style={[styles.settingsDesc, { fontSize: fontSize(12) }]}>
                                        放大字體、簡化操作
                                    </Text>
                                </View>
                            </View>
                            <Switch
                                value={isSeniorMode}
                                onValueChange={toggleSeniorMode}
                                trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                                thumbColor={isSeniorMode ? '#1E3A8A' : '#fff'}
                            />
                        </View>

                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setShowSettings(false)}
                        >
                            <Text style={styles.closeButtonText}>關閉</Text>
                        </TouchableOpacity>
                    </GlassCard>
                </TouchableOpacity>
            </Modal>

            {trips.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <GlassCard style={styles.emptyCard}>
                        <Ionicons name="map-outline" size={64} color="#9CA3AF" style={{ alignSelf: 'center' }} />
                        <Text style={styles.emptyText}>還沒有行程</Text>
                        <Text style={styles.emptySubtext}>開始規劃你的第一趟旅程吧！</Text>

                        <View style={styles.emptyActions}>
                            <TouchableOpacity style={styles.primaryButton} onPress={handleCreateTrip}>
                                <Ionicons name="add" size={20} color="#fff" />
                                <Text style={styles.primaryButtonText}>建立新行程</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.secondaryButton} onPress={handleJoinTrip}>
                                <Ionicons name="enter" size={20} color="#1E3A8A" />
                                <Text style={styles.secondaryButtonText}>輸入邀請碼</Text>
                            </TouchableOpacity>
                        </View>
                    </GlassCard>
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
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60, // Safe Area approximation + padding
        paddingBottom: 16,
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1E3A8A',
    },
    headerRight: {
        flexDirection: 'row',
        gap: 12,
    },
    headerButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fff',
    },
    listContent: {
        padding: 20,
        paddingTop: 10,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    errorCard: {
        padding: 24,
        alignItems: 'center',
        width: '100%',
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
        padding: 24,
    },
    emptyCard: {
        padding: 32,
        width: '100%',
    },
    emptyText: {
        fontSize: 22,
        fontWeight: '700',
        color: '#374151',
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
    },
    emptyActions: {
        gap: 12,
    },
    primaryButton: {
        backgroundColor: '#1E3A8A',
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    secondaryButton: {
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: 1,
        borderColor: '#1E3A8A',
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    secondaryButtonText: {
        color: '#1E3A8A',
        fontSize: 16,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    settingsCard: {
        width: '100%',
        maxWidth: 360,
        padding: 24,
    },
    settingsTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E3A8A',
        marginBottom: 20,
        textAlign: 'center',
    },
    settingsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    settingsInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    settingsText: {
        flex: 1,
    },
    settingsLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
    },
    settingsDesc: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    closeButton: {
        marginTop: 20,
        padding: 14,
        backgroundColor: '#1E3A8A',
        borderRadius: 10,
        alignItems: 'center',
    },
    closeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
})

