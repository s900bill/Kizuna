
import { View, Text, StyleSheet, TouchableOpacity, Platform, Modal } from 'react-native'
import React, { useState } from 'react'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import { GlassCard } from '@/components/ui/GlassCard'

interface DatePickerFieldProps {
    date: Date
    onChange: (date: Date) => void
    minimumDate?: Date
}

export function DatePickerField({ date, onChange, minimumDate }: DatePickerFieldProps) {
    const [show, setShow] = useState(false)

    const handleChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShow(false)
        }

        if (selectedDate) {
            onChange(selectedDate)
        }
    }

    const formatDate = (d: Date) => {
        return d.toISOString().split('T')[0]
    }

    // NATIVE Implementation
    return (
        <View>
            <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShow(true)}
            >
                <Ionicons name="calendar-outline" size={20} color="#4B5563" />
                <Text style={styles.dateText}>{formatDate(date)}</Text>
            </TouchableOpacity>

            {/* iOS Modal Picker */}
            {Platform.OS === 'ios' && (
                <Modal
                    visible={show}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={() => setShow(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <TouchableOpacity onPress={() => setShow(false)}>
                                    <Text style={styles.cancelText}>取消</Text>
                                </TouchableOpacity>
                                <Text style={styles.modalTitle}>選擇日期</Text>
                                <TouchableOpacity onPress={() => setShow(false)}>
                                    <Text style={styles.doneText}>完成</Text>
                                </TouchableOpacity>
                            </View>
                            <DateTimePicker
                                value={date}
                                mode="date"
                                display="spinner"
                                onChange={handleChange}
                                style={styles.iosPicker}
                                themeVariant="light"
                                minimumDate={minimumDate}
                                textColor="#000000"
                            />
                        </View>
                    </View>
                </Modal>
            )}

            {/* Android Picker */}
            {Platform.OS === 'android' && show && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={handleChange}
                    minimumDate={minimumDate}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        gap: 8,
    },
    dateText: {
        fontSize: 16,
        color: '#1F2937',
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
        paddingBottom: 20, // SafeArea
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
