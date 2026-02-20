
import {
    View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity,
    ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard,
    TouchableWithoutFeedback, Alert
} from 'react-native'
import { Stack, router, useLocalSearchParams } from 'expo-router'
import { useState, useRef, useEffect } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useItineraryMutations } from '@/hooks/useItineraryMutations'
import { useItineraryItems } from '@/hooks/useItineraryItems'
import { useTrip } from '@/hooks/useTrip'
import { ItineraryItem } from '@/types/trip'
import { TimePickerField } from '@/components/TimePickerField'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { GlassCard } from '@/components/ui/GlassCard'
import { WishlistSelector } from '@/components/WishlistSelector'
import { useWishlist } from '@/hooks/useWishlist'

export default function AddItineraryItemScreen() {
    const params = useLocalSearchParams<{
        id: string
        dayId: string
        prefillTitle?: string
        prefillType?: string
        prefillLocation?: string
        prefillLink?: string
        prefillNotes?: string
        wishlistItemId?: string
    }>()
    const tripId = params.id
    const initialDayId = params.dayId

    const insets = useSafeAreaInsets()
    const { createItem, loading } = useItineraryMutations()
    const { days } = useTrip(tripId)
    // removed markAsAdded as we don't need it anymore

    // Wishlist Selector State
    const [wishlistModalVisible, setWishlistModalVisible] = useState(false)
    const [wishlistSourceId, setWishlistSourceId] = useState<string | null>(params.wishlistItemId || null)

    // ... existing day selection state ...

    // Selected day - default to the one passed in params
    const [selectedDayId, setSelectedDayId] = useState(initialDayId)

    // Auto-select first day if no day was passed in params
    useEffect(() => {
        if (!selectedDayId && days.length > 0) {
            setSelectedDayId(days[0].id)
        }
    }, [days, selectedDayId])

    const { items: existingItems, loading: loadingItems } = useItineraryItems(tripId, selectedDayId)

    // Refs for input navigation
    const locationRef = useRef<TextInput>(null)
    const linkRef = useRef<TextInput>(null)
    const notesRef = useRef<TextInput>(null)

    // Map wishlist type to itinerary type
    const mapType = (type?: string): ItineraryItem['type'] => {
        if (type === 'food') return 'food'
        if (type === 'shopping') return 'shopping'
        if (type === 'stay') return 'stay'
        return 'spot'
    }

    // ... existing form state ...
    const [form, setForm] = useState<{
        title: string
        type: ItineraryItem['type']
        start_time: string
        end_time: string
        location_name: string
        link: string
        notes: string
        transport_mode: string
        duration_minutes: string
    }>({
        title: params.prefillTitle || '',
        type: mapType(params.prefillType),
        start_time: '',
        end_time: '',
        location_name: params.prefillLocation || '',
        link: params.prefillLink || '',
        notes: params.prefillNotes || '',
        transport_mode: 'walking',
        duration_minutes: '',
    })

    // Auto-fill time based on last item
    useEffect(() => {
        if (!loadingItems && existingItems.length > 0 && !form.start_time) {
            const lastItem = existingItems[existingItems.length - 1]
            const baseTime = lastItem.end_time || lastItem.start_time
            if (baseTime) {
                const startTime = addMinutes(baseTime, 30) // +30 mins
                const endTime = addMinutes(startTime, 60) // +60 mins duration default
                setForm(prev => ({
                    ...prev,
                    start_time: startTime,
                    end_time: endTime
                }))
            }
        } else if (!loadingItems && existingItems.length === 0 && !form.start_time) {
            // First item default
            setForm(prev => ({
                ...prev,
                start_time: '09:00',
                end_time: '10:00'
            }))
        }
    }, [loadingItems, existingItems])

    const handleWishlistSelect = (item: any) => {
        setForm(prev => ({
            ...prev,
            title: item.title,
            type: mapType(item.type),
            location_name: item.location_name || prev.location_name,
            link: item.link || prev.link,
            notes: item.notes || prev.notes,
            // Keep time as is (auto-calculated)
        }))
        setWishlistSourceId(item.id)
        setWishlistModalVisible(false)
    }

    const handleSubmit = async () => {
        if (!selectedDayId) {
            Alert.alert('提示', '請選擇日期')
            return
        }

        if (!form.title.trim()) {
            Alert.alert('提示', '請輸入標題')
            return
        }

        if (form.start_time && form.end_time) {
            if (form.start_time >= form.end_time) {
                Alert.alert('提示', '結束時間必須晚於開始時間')
                return
            }
        }

        const success = await createItem({
            trip_id: tripId,
            day_id: selectedDayId,
            title: form.title,
            type: form.type,
            start_time: form.start_time || undefined,
            end_time: form.end_time || undefined,
            location_name: form.location_name || undefined,
            link: form.link || undefined,
            notes: form.notes || undefined,
            wishlist_item_id: wishlistSourceId || undefined,
            // P3.6 Traffic Time
            transport_mode: form.type === 'transport' ? form.transport_mode : undefined,
            duration_minutes: form.type === 'transport' ? (parseInt(form.duration_minutes) || undefined) : undefined,
        })

        if (success) {
            // Linked via wishlist_item_id, no need to manually mark as added
            router.back()
        }
    }

    const types: { value: ItineraryItem['type'], label: string, icon: any }[] = [
        { value: 'spot', label: '景點', icon: 'location' },
        { value: 'food', label: '餐廳', icon: 'restaurant' },
        { value: 'transport', label: '交通', icon: 'navigate' }, // changed icon to navigate
        { value: 'shopping', label: '購物', icon: 'cart' },
        { value: 'flight', label: '航班', icon: 'airplane' },
        { value: 'stay', label: '住宿', icon: 'bed' },
    ]

    const transportModes = [
        { value: 'walking', label: '步行', icon: 'walk' },
        { value: 'driving', label: '開車', icon: 'car' },
        { value: 'transit', label: '大眾運輸', icon: 'train' },
        { value: 'bicycle', label: '自行車', icon: 'bicycle' },
    ]

    // Format day label
    const getDayLabel = (dayIndex: number, date?: string) => {
        // day_index is 1-based from database
        const dayNum = `Day ${dayIndex}`
        if (date) {
            const d = new Date(date)
            // Adjust for timezone offset
            const localDate = new Date(d.getTime() + d.getTimezoneOffset() * 60000)
            return `${dayNum} (${localDate.getMonth() + 1}/${localDate.getDate()})`
        }
        return dayNum
    }

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHeader title="新增行程" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={0}
            >
                <ScrollView
                    contentContainerStyle={[styles.content, { paddingBottom: 100 }]}
                    keyboardDismissMode="on-drag"
                    keyboardShouldPersistTaps="handled"
                >
                    <GlassCard style={styles.card}>
                        {/* Wishlist Button */}
                        <TouchableOpacity
                            style={styles.wishlistButton}
                            onPress={() => setWishlistModalVisible(true)}
                        >
                            <Ionicons name="heart" size={20} color="#EC4899" />
                            <Text style={styles.wishlistButtonText}>從口袋名單選擇</Text>
                        </TouchableOpacity>

                        {/* Day Selector */}
                        {days.length >= 1 && (
                            <>
                                <Text style={styles.label}>選擇日期</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
                                    {days.map((day) => (
                                        <TouchableOpacity
                                            key={day.id}
                                            style={[
                                                styles.dayButton,
                                                selectedDayId === day.id && styles.dayButtonSelected
                                            ]}
                                            onPress={() => setSelectedDayId(day.id)}
                                        >
                                            <Text style={[
                                                styles.dayButtonText,
                                                selectedDayId === day.id && styles.dayButtonTextSelected
                                            ]}>
                                                {getDayLabel(day.day_index, day.date)}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </>
                        )}

                        {/* Type Selector */}
                        <Text style={styles.label}>類型</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
                            {types.map((type) => (
                                <TouchableOpacity
                                    key={type.value}
                                    style={[
                                        styles.typeButton,
                                        form.type === type.value && styles.selectedTypeButton
                                    ]}
                                    onPress={() => setForm(prev => ({ ...prev, type: type.value }))}
                                >
                                    <Ionicons
                                        name={type.icon}
                                        size={20}
                                        color={form.type === type.value ? '#fff' : '#6B7280'}
                                    />
                                    <Text style={[
                                        styles.typeText,
                                        form.type === type.value && styles.selectedTypeText
                                    ]}>{type.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Transport Mode (Only for Transport) */}
                        {form.type === 'transport' && (
                            <>
                                <Text style={styles.label}>交通方式</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
                                    {transportModes.map((mode) => (
                                        <TouchableOpacity
                                            key={mode.value}
                                            testID={mode.value === 'walking' ? 'transport-mode-selector' : undefined} // For Maestro
                                            style={[
                                                styles.typeButton,
                                                form.transport_mode === mode.value && styles.selectedTypeButton
                                            ]}
                                            onPress={() => setForm(prev => ({ ...prev, transport_mode: mode.value }))}
                                        >
                                            <Ionicons
                                                name={mode.icon as any}
                                                size={20}
                                                color={form.transport_mode === mode.value ? '#fff' : '#6B7280'}
                                            />
                                            <Text style={[
                                                styles.typeText,
                                                form.transport_mode === mode.value && styles.selectedTypeText
                                            ]}>{mode.label}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>

                                <Text style={styles.label}>預估時間 (分鐘)</Text>
                                <TextInput
                                    style={styles.input}
                                    testID="duration-input" // For Maestro
                                    placeholder="15"
                                    placeholderTextColor="#9CA3AF"
                                    value={form.duration_minutes}
                                    onChangeText={text => setForm(prev => ({ ...prev, duration_minutes: text }))}
                                    keyboardType="numeric"
                                    returnKeyType="done"
                                />
                            </>
                        )}

                        {/* Title (Show for all types) */}
                        <Text style={styles.label}>標題 *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder={form.type === 'transport' ? "例如：步行至車站" : "例如：清水寺、一蘭拉麵"}
                            placeholderTextColor="#9CA3AF"
                            value={form.title}
                            onChangeText={text => setForm(prev => ({ ...prev, title: text }))}
                            returnKeyType="next"
                            onSubmitEditing={() => locationRef.current?.focus()}
                            blurOnSubmit={false}
                        />

                        {/* Time - Hide Duration if Transport mode is active? No, keep Start/End for reference but maybe auto-calc? */}
                        {/* For simplicity, keep manual time editing even for transport */}
                        <View style={styles.row}>
                            <View style={styles.halfInput}>
                                <Text style={styles.label}>開始時間</Text>
                                <TimePickerField
                                    value={form.start_time}
                                    onChange={(t) => setForm(prev => ({ ...prev, start_time: t }))}
                                    placeholder="09:00"
                                />
                            </View>
                            <View style={styles.halfInput}>
                                <Text style={styles.label}>結束時間</Text>
                                <TimePickerField
                                    value={form.end_time}
                                    onChange={(t) => setForm(prev => ({ ...prev, end_time: t }))}
                                    placeholder="10:30"
                                />
                            </View>
                        </View>

                        {/* Location (Hide for Transport) */}
                        {form.type !== 'transport' && (
                            <>
                                <Text style={styles.label}>地點</Text>
                                <TextInput
                                    ref={locationRef}
                                    style={styles.input}
                                    placeholder="搜尋地點或是輸入地址"
                                    placeholderTextColor="#9CA3AF"
                                    value={form.location_name}
                                    onChangeText={text => setForm(prev => ({ ...prev, location_name: text }))}
                                    returnKeyType="next"
                                    onSubmitEditing={() => linkRef.current?.focus()}
                                    blurOnSubmit={false}
                                />

                                {/* Link */}
                                <Text style={styles.label}>連結</Text>
                                <TextInput
                                    ref={linkRef}
                                    style={styles.input}
                                    placeholder="貼上網址 (Google Maps, 餐廳預約...)"
                                    placeholderTextColor="#9CA3AF"
                                    value={form.link}
                                    onChangeText={text => setForm(prev => ({ ...prev, link: text }))}
                                    autoCapitalize="none"
                                    keyboardType="url"
                                    returnKeyType="next"
                                    onSubmitEditing={() => notesRef.current?.focus()}
                                    blurOnSubmit={false}
                                />
                            </>
                        )}

                        {/* Notes */}
                        <Text style={styles.label}>備註</Text>
                        <TextInput
                            ref={notesRef}
                            style={[styles.input, styles.textArea]}
                            placeholder="輸入備註事項..."
                            placeholderTextColor="#9CA3AF"
                            value={form.notes}
                            onChangeText={text => setForm(prev => ({ ...prev, notes: text }))}
                            multiline
                            textAlignVertical="top"
                        />
                    </GlassCard>
                </ScrollView>

                <View style={styles.footer}>
                    {/* Glassy Footer Background */}
                    <GlassCard style={styles.footerCard}>
                        <TouchableOpacity
                            style={[styles.submitButton, loading && styles.disabledButton]}
                            onPress={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitButtonText}>確認新增</Text>
                            )}
                        </TouchableOpacity>
                    </GlassCard>
                </View>
            </KeyboardAvoidingView>

            <WishlistSelector
                tripId={tripId}
                visible={wishlistModalVisible}
                onClose={() => setWishlistModalVisible(false)}
                onSelect={handleWishlistSelect}
            />
        </BackgroundGradient>
    )
}

const addMinutes = (timeStr: string, minutes: number) => {
    if (!timeStr) return ''
    const [h, m] = timeStr.split(':').map(Number)
    const date = new Date()
    date.setHours(h)
    date.setMinutes(m + minutes)
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 20,
    },
    card: {
        padding: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginTop: 20,
        marginLeft: 4,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.5)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        color: '#111827',
    },
    row: {
        flexDirection: 'row',
        gap: 16,
    },
    halfInput: {
        flex: 1,
    },
    textArea: {
        height: 100,
        paddingTop: 12,
        paddingBottom: 12,
        textAlignVertical: 'top',
    },
    typeScroll: {
        flexDirection: 'row',
        marginBottom: 8,
        marginHorizontal: -20,
        paddingHorizontal: 20,
    },
    dayScroll: {
        flexDirection: 'row',
        marginBottom: 8,
        marginHorizontal: -20,
        paddingHorizontal: 20,
    },
    dayButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 20,
        marginRight: 10,
    },
    dayButtonSelected: {
        backgroundColor: '#10B981',
        borderColor: '#10B981',
    },
    dayButtonText: {
        fontSize: 14,
        color: '#4B5563',
        fontWeight: '500',
    },
    dayButtonTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
    typeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 24, // Pill
        marginRight: 10,
        gap: 6,
    },
    selectedTypeButton: {
        backgroundColor: '#1E3A8A', // Deep Blue
        borderColor: '#1E3A8A',
    },
    typeText: {
        fontSize: 14,
        color: '#4B5563',
        fontWeight: '500',
    },
    selectedTypeText: {
        color: '#fff',
        fontWeight: '600',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
    },
    footerCard: {
        padding: 16,
        borderRadius: 20,
    },
    submitButton: {
        backgroundColor: '#1E3A8A',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    disabledButton: {
        opacity: 0.7,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    wishlistButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FDF2F8', // Light Pink
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 20,
        gap: 8,
        borderWidth: 1,
        borderColor: '#FBCFE8',
        borderStyle: 'dashed',
    },
    wishlistButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#DB2777',
    },
})
