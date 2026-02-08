import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native'
import { Stack, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '@/contexts/AuthContext'
import { useSeniorMode } from '@/contexts/SeniorModeContext'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'
import { useUsage } from '@/hooks/useUsage'

export default function ProfileScreen() {
    const { user, signOut, loading } = useAuth()
    const { isSeniorMode, toggleSeniorMode, fontSize } = useSeniorMode()
    const router = useRouter()

    const handleSignOut = () => {
        Alert.alert(
            '確認登出',
            '確定要登出嗎？',
            [
                { text: '取消', style: 'cancel' },
                {
                    text: '登出',
                    style: 'destructive',
                    onPress: async () => {
                        await signOut()
                    }
                }
            ]
        )
    }

    const handleEditName = () => {
        router.push('/profile/edit-name')
    }

    const handleChangePassword = () => {
        router.push('/profile/change-password')
    }

    const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || '用戶'

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScreenHeader title="設定" />

            {/* User Info Card */}
            <View style={styles.content}>
                <GlassCard style={styles.userCard}>
                    <View style={styles.avatar}>
                        <Ionicons name="person" size={40} color="#1E3A8A" />
                    </View>
                    <Text style={[styles.displayName, { fontSize: fontSize(20) }]}>
                        {displayName}
                    </Text>
                    <Text style={[styles.email, { fontSize: fontSize(14) }]}>
                        {user?.email}
                    </Text>

                    {/* Usage Stats */}
                    <UsageStats />
                </GlassCard>

                {/* Settings List */}
                <GlassCard style={styles.settingsCard}>
                    {/* Edit Display Name */}
                    <TouchableOpacity style={styles.settingsRow} onPress={handleEditName}>
                        <View style={styles.settingsLeft}>
                            <Ionicons name="person-outline" size={22} color="#1E3A8A" />
                            <Text style={[styles.settingsLabel, { fontSize: fontSize(16) }]}>
                                修改顯示名稱
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                    </TouchableOpacity>

                    {/* Change Password */}
                    <TouchableOpacity style={styles.settingsRow} onPress={handleChangePassword}>
                        <View style={styles.settingsLeft}>
                            <Ionicons name="lock-closed-outline" size={22} color="#1E3A8A" />
                            <Text style={[styles.settingsLabel, { fontSize: fontSize(16) }]}>
                                變更密碼
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                    </TouchableOpacity>

                    {/* Senior Mode */}
                    <View style={[styles.settingsRow, styles.settingsRowLast]}>
                        <View style={styles.settingsLeft}>
                            <Ionicons name="accessibility-outline" size={22} color="#1E3A8A" />
                            <View>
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
                            trackColor={{ false: '#CBD5E1', true: '#22C55E' }}
                            thumbColor={isSeniorMode ? '#fff' : '#fff'}
                            ios_backgroundColor="#CBD5E1"
                        />
                    </View>
                </GlassCard>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                    <Text style={[styles.logoutText, { fontSize: fontSize(16) }]}>
                        登出
                    </Text>
                </TouchableOpacity>
            </View>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    userCard: {
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(30, 58, 138, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 2,
        borderColor: 'rgba(30, 58, 138, 0.2)',
    },
    displayName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E3A8A',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#6B7280',
    },
    settingsCard: {
        marginBottom: 20,
        overflow: 'hidden',
    },
    settingsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    settingsRowLast: {
        borderBottomWidth: 0,
    },
    settingsLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        flex: 1,
    },
    settingsLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
    },
    settingsDesc: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#EF4444',
    },
})

function UsageStats() {
    const { usage, loading } = useUsage()
    const { fontSize } = useSeniorMode()

    if (loading) return <ActivityIndicator size="small" color="#3B82F6" style={{ marginTop: 12 }} />
    if (!usage) return null

    const percent = Math.min(100, Math.max(0, (usage.ai_calls_count / usage.ai_quota_limit) * 100))

    return (
        <View style={usageStyles.container}>
            <View style={usageStyles.header}>
                <View style={usageStyles.labelRow}>
                    <Ionicons name="sparkles" size={14} color="#8B5CF6" />
                    <Text style={[usageStyles.label, { fontSize: fontSize(13) }]}>AI 助手額度</Text>
                </View>
                <Text style={[usageStyles.value, { fontSize: fontSize(13) }]}>
                    {usage.ai_calls_count} / {usage.ai_quota_limit}
                </Text>
            </View>
            <View style={usageStyles.track}>
                <View style={[usageStyles.fill, { width: `${percent}%` }]} />
            </View>
            <Text style={[usageStyles.helper, { fontSize: fontSize(11) }]}>
                {usage.plan_type === 'free' ? '免費方案 · 每月重置' : 'Pro 方案'}
            </Text>
        </View>
    )
}

const usageStyles = StyleSheet.create({
    container: {
        width: '100%',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    label: {
        fontWeight: '600',
        color: '#4B5563',
    },
    value: {
        fontWeight: '600',
        color: '#1E3A8A',
        fontVariant: ['tabular-nums'],
    },
    track: {
        height: 6,
        backgroundColor: '#F3F4F6',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 6,
    },
    fill: {
        height: '100%',
        backgroundColor: '#8B5CF6',
        borderRadius: 3,
    },
    helper: {
        color: '#9CA3AF',
        textAlign: 'right',
    },
})
