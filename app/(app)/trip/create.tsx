import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView, ActivityIndicator, Modal } from 'react-native'
import { useRouter, Stack, Href } from 'expo-router'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'

export default function CreateTripScreen() {
    const router = useRouter()
    const [name, setName] = useState('')
    const [startDate, setStartDate] = useState(new Date())
    const [endDate, setEndDate] = useState(new Date(Date.now() + 86400000 * 4)) // Default +4 days
    const [showStartPicker, setShowStartPicker] = useState(false)
    const [showEndPicker, setShowEndPicker] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleCreate = async () => {
        if (!name.trim()) {
            Alert.alert('請輸入行程名稱')
            return
        }

        if (endDate < startDate) {
            Alert.alert('結束日期不能早於開始日期')
            return
        }

        try {
            setLoading(true)

            const { data, error } = await supabase.rpc('create_trip', {
                _name: name,
                _start_date: startDate.toISOString().split('T')[0],
                _end_date: endDate.toISOString().split('T')[0],
                _currency: 'JPY'
            })

            if (error) throw error

            Alert.alert('成功', '行程建立成功！', [
                {
                    text: 'OK',
                    onPress: () => {
                        router.replace('/' as Href)
                    }
                }
            ])

        } catch (err) {
            console.error(err)
            Alert.alert('錯誤', err instanceof Error ? err.message : '建立失敗')
        } finally {
            setLoading(false)
        }
    }

    const onChangeStart = (event: any, selectedDate?: Date) => {
        // Only close on Android - iOS uses Modal with explicit Done button
        if (Platform.OS === 'android') {
            setShowStartPicker(false)
        }
        if (selectedDate) {
            setStartDate(selectedDate)
        }
    }

    const onChangeEnd = (event: any, selectedDate?: Date) => {
        // Only close on Android - iOS uses Modal with explicit Done button
        if (Platform.OS === 'android') {
            setShowEndPicker(false)
        }
        if (selectedDate) {
            setEndDate(selectedDate)
        }
    }

    const formatDate = (date: Date) => {
        return date.toISOString().split('T')[0]
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHeader title="建立新行程" />

            <ScrollView contentContainerStyle={styles.content}>
                <GlassCard style={styles.card}>
                    <View style={styles.formGroup}>
                        <Text style={styles.label}>行程名稱</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. 東京五日遊"
                            placeholderTextColor="#9CA3AF"
                            value={name}
                            onChangeText={setName}
                            autoFocus
                        />
                    </View>

                    <View style={styles.row}>
                        <View style={styles.dateGroup}>
                            <Text style={styles.label}>開始日期</Text>
                            <TouchableOpacity
                                style={styles.dateButton}
                                onPress={() => setShowStartPicker(true)}
                            >
                                <Ionicons name="calendar-outline" size={20} color="#4B5563" />
                                <Text style={styles.dateText}>{formatDate(startDate)}</Text>
                            </TouchableOpacity>
                            {(showStartPicker || Platform.OS === 'ios') && (
                                <View style={Platform.OS === 'ios' ? {} : { display: 'none' }}>
                                    {/* iOS placeholder */}
                                </View>
                            )}
                        </View>

                        <View style={styles.dateGroup}>
                            <Text style={styles.label}>結束日期</Text>
                            <TouchableOpacity
                                style={styles.dateButton}
                                onPress={() => setShowEndPicker(true)}
                            >
                                <Ionicons name="calendar-outline" size={20} color="#4B5563" />
                                <Text style={styles.dateText}>{formatDate(endDate)}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* iOS Modal Date Picker - Start */}
                    {Platform.OS === 'ios' && (
                        <Modal
                            visible={showStartPicker}
                            transparent={true}
                            animationType="fade"
                            onRequestClose={() => setShowStartPicker(false)}
                        >
                            <View style={styles.modalOverlay}>
                                <View style={styles.modalContent}>
                                    <View style={styles.modalHeader}>
                                        <TouchableOpacity onPress={() => setShowStartPicker(false)}>
                                            <Text style={styles.cancelText}>取消</Text>
                                        </TouchableOpacity>
                                        <Text style={styles.modalTitle}>選擇開始日期</Text>
                                        <TouchableOpacity onPress={() => setShowStartPicker(false)}>
                                            <Text style={styles.doneText}>完成</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <DateTimePicker
                                        value={startDate}
                                        mode="date"
                                        display="spinner"
                                        onChange={onChangeStart}
                                        style={styles.iosPicker}
                                        themeVariant="light"
                                        textColor="#000000"
                                    />
                                </View>
                            </View>
                        </Modal>
                    )}

                    {/* iOS Modal Date Picker - End */}
                    {Platform.OS === 'ios' && (
                        <Modal
                            visible={showEndPicker}
                            transparent={true}
                            animationType="fade"
                            onRequestClose={() => setShowEndPicker(false)}
                        >
                            <View style={styles.modalOverlay}>
                                <View style={styles.modalContent}>
                                    <View style={styles.modalHeader}>
                                        <TouchableOpacity onPress={() => setShowEndPicker(false)}>
                                            <Text style={styles.cancelText}>取消</Text>
                                        </TouchableOpacity>
                                        <Text style={styles.modalTitle}>選擇結束日期</Text>
                                        <TouchableOpacity onPress={() => setShowEndPicker(false)}>
                                            <Text style={styles.doneText}>完成</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <DateTimePicker
                                        value={endDate}
                                        mode="date"
                                        display="spinner"
                                        onChange={onChangeEnd}
                                        minimumDate={startDate}
                                        style={styles.iosPicker}
                                        themeVariant="light"
                                        textColor="#000000"
                                    />
                                </View>
                            </View>
                        </Modal>
                    )}

                    {/* Android Date Picker - Start */}
                    {Platform.OS === 'android' && showStartPicker && (
                        <DateTimePicker
                            value={startDate}
                            mode="date"
                            display="default"
                            onChange={onChangeStart}
                        />
                    )}

                    {/* Android Date Picker - End */}
                    {Platform.OS === 'android' && showEndPicker && (
                        <DateTimePicker
                            value={endDate}
                            mode="date"
                            display="default"
                            onChange={onChangeEnd}
                            minimumDate={startDate}
                        />
                    )}

                    <View style={styles.summary}>
                        <Text style={styles.summaryText}>
                            共 <Text style={styles.summaryHighlight}>
                                {Math.ceil((endDate.getTime() - startDate.getTime()) / (86400000)) + 1}
                            </Text> 天
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.createButton, loading && styles.disabledButton]}
                        onPress={handleCreate}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.createButtonText}>建立行程</Text>
                        )}
                    </TouchableOpacity>
                </GlassCard>
            </ScrollView>
        </BackgroundGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 24,
    },
    card: {
        padding: 24,
    },
    formGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#1F2937',
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    row: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 24,
    },
    dateGroup: {
        flex: 1,
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 16,
        gap: 8,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    dateText: {
        fontSize: 16,
        color: '#1F2937',
    },
    summary: {
        alignItems: 'center',
        marginBottom: 32,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        padding: 12,
        borderRadius: 12,
    },
    summaryText: {
        fontSize: 16,
        color: '#3B82F6',
        fontWeight: '500',
    },
    summaryHighlight: {
        fontWeight: '800',
    },
    createButton: {
        backgroundColor: '#1E3A8A',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    disabledButton: {
        opacity: 0.7,
    },
    createButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    // iOS Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
    },
    cancelText: {
        fontSize: 16,
        color: '#6B7280',
    },
    doneText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#3B82F6',
    },
    iosPicker: {
        width: '100%',
        height: 200,
        backgroundColor: '#fff',
    },
})
