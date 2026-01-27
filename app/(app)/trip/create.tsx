import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native'
import { useRouter, Stack, Href } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'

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
        setShowStartPicker(false)
        if (selectedDate) {
            setStartDate(selectedDate)
        }
    }

    const onChangeEnd = (event: any, selectedDate?: Date) => {
        setShowEndPicker(false)
        if (selectedDate) {
            setEndDate(selectedDate)
        }
    }

    const formatDate = (date: Date) => {
        return date.toISOString().split('T')[0]
    }

    return (
        <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
            <Stack.Screen
                options={{
                    title: '建立新行程',
                    headerBackTitle: '取消',
                    headerShown: true,
                    headerStyle: { backgroundColor: '#fff' },
                }}
            />
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <View style={styles.formGroup}>
                    <Text style={styles.label}>行程名稱</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 東京五日遊"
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

                {showStartPicker && (
                    <DateTimePicker
                        value={startDate}
                        mode="date"
                        display="default"
                        onChange={onChangeStart}
                    />
                )}

                {showEndPicker && (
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
                        共 {Math.ceil((endDate.getTime() - startDate.getTime()) / (86400000)) + 1} 天
                    </Text>
                </View>

                <TouchableOpacity
                    style={[styles.createButton, loading && styles.disabledButton]}
                    onPress={handleCreate}
                    disabled={loading}
                >
                    {loading ? (
                        <Text style={styles.createButtonText}>建立中...</Text>
                    ) : (
                        <Text style={styles.createButtonText}>建立行程</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
    },
    content: {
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
    },
    input: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#1F2937',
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
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        gap: 8,
    },
    dateText: {
        fontSize: 16,
        color: '#1F2937',
    },
    summary: {
        alignItems: 'center',
        marginBottom: 32,
    },
    summaryText: {
        fontSize: 14,
        color: '#6B7280',
    },
    createButton: {
        backgroundColor: '#3B82F6',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: '#93C5FD',
    },
    createButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
})
