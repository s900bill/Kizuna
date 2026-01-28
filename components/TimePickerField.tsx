
import { View, Text, StyleSheet, TouchableOpacity, Platform, Modal } from 'react-native'
import React, { useState } from 'react'
import DateTimePicker from '@react-native-community/datetimepicker'

interface TimePickerFieldProps {
    value: string
    onChange: (time: string) => void
    placeholder: string
}

export function TimePickerField({ value, onChange, placeholder }: TimePickerFieldProps) {
    const [show, setShow] = useState(false)

    // Helper to convert "HH:mm" string to Date object
    const getDateFromTime = (timeStr: string) => {
        const d = new Date()
        if (!timeStr) return d
        const [h, m] = timeStr.split(':').map(Number)
        d.setHours(h)
        d.setMinutes(m)
        return d
    }

    const handleChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShow(false)
        }

        if (selectedDate) {
            const timeStr = `${selectedDate.getHours().toString().padStart(2, '0')}:${selectedDate.getMinutes().toString().padStart(2, '0')}`
            onChange(timeStr)
        }
    }

    // WEB Implementation
    if (Platform.OS === 'web') {
        const inputStyle = {
            padding: 12,
            fontSize: 16,
            borderWidth: 1,
            borderColor: '#E5E7EB',
            borderRadius: 8,
            backgroundColor: '#ffffff',
            color: '#111827',
            width: '100%',
            outline: 'none',
            boxSizing: 'border-box',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        } as any

        return (
            <View style={{ width: '100%' }}>
                <input
                    type="time"
                    value={value}
                    onChange={(e: any) => onChange(e.target.value)}
                    style={inputStyle}
                    placeholder={placeholder}
                />
            </View>
        )
    }

    // NATIVE Implementation
    return (
        <View>
            <TouchableOpacity
                style={styles.timeButton}
                onPress={() => setShow(true)}
            >
                <Text style={[styles.timeButtonText, !value && styles.placeholderText]}>
                    {value || placeholder}
                </Text>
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
                                <Text style={styles.modalTitle}>選擇時間</Text>
                                <TouchableOpacity onPress={() => setShow(false)}>
                                    <Text style={styles.doneText}>完成</Text>
                                </TouchableOpacity>
                            </View>
                            <DateTimePicker
                                value={getDateFromTime(value)}
                                mode="time"
                                display="spinner"
                                onChange={handleChange}
                                style={styles.iosPicker}
                                themeVariant="light"
                                textColor="#000000"
                            />
                        </View>
                    </View>
                </Modal>
            )}

            {/* Android Picker */}
            {Platform.OS === 'android' && show && (
                <DateTimePicker
                    value={getDateFromTime(value)}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    onChange={handleChange}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    timeButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
    },
    timeButtonText: {
        fontSize: 16,
        color: '#111827',
    },
    placeholderText: {
        color: '#9CA3AF',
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
