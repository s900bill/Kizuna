import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { WishlistItem } from '@/types/wishlist'
import { useWishlist } from '@/hooks/useWishlist'
import { GlassCard } from '@/components/ui/GlassCard'

interface WishlistSelectorProps {
    tripId: string
    visible: boolean
    onClose: () => void
    onSelect: (item: WishlistItem) => void
}

export function WishlistSelector({ tripId, visible, onClose, onSelect }: WishlistSelectorProps) {
    const { items, loading, error } = useWishlist(tripId)

    const getAddedInfo = (item: WishlistItem) => {
        // Check new relationship first
        if (item.itinerary_items && item.itinerary_items.length > 0) {
            const firstLink = item.itinerary_items[0]
            // Access trip_days safely (could be array or object depending on Supabase response)
            const tripDaysData = firstLink.trip_days as any
            const dayIndex = Array.isArray(tripDaysData)
                ? tripDaysData[0]?.day_index
                : tripDaysData?.day_index

            return {
                isAdded: true,
                label: dayIndex ? `Day ${dayIndex}` : '已加入'
            }
        }
        // Fallback to legacy boolean
        if (item.added_to_itinerary) {
            return { isAdded: true, label: '已加入' }
        }
        return { isAdded: false, label: '' }
    }

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>從口袋名單選擇</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color="#6B7280" />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        {loading && (
                            <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 20 }} />
                        )}

                        {error && (
                            <Text style={styles.errorText}>{error}</Text>
                        )}

                        {!loading && !error && items.length === 0 && (
                            <Text style={styles.emptyText}>口袋名單是空的</Text>
                        )}

                        {!loading && !error && items.length > 0 && (
                            <ScrollView contentContainerStyle={styles.listContent}>
                                {items.map((item) => {
                                    const addedInfo = getAddedInfo(item)
                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            onPress={() => onSelect(item)}
                                            style={[
                                                styles.itemButton,
                                                addedInfo.isAdded && styles.itemAdded
                                            ]}
                                        >
                                            <View style={styles.itemIcon}>
                                                <Ionicons
                                                    name={getTypeIcon(item.type)}
                                                    size={20}
                                                    color={addedInfo.isAdded ? '#9CA3AF' : '#3B82F6'}
                                                />
                                            </View>
                                            <View style={styles.itemInfo}>
                                                <Text
                                                    style={[
                                                        styles.itemTitle,
                                                        // addedInfo.isAdded && styles.textAdded // No strikethrough
                                                    ]}
                                                    numberOfLines={1}
                                                >
                                                    {item.title}
                                                </Text>
                                                {item.location_name && (
                                                    <Text
                                                        style={[
                                                            styles.itemSubtitle,
                                                            // addedInfo.isAdded && styles.textAdded
                                                        ]}
                                                        numberOfLines={1}
                                                    >
                                                        {item.location_name}
                                                    </Text>
                                                )}
                                            </View>
                                            {addedInfo.isAdded && (
                                                <View style={styles.addedBadge}>
                                                    <Text style={styles.addedText}>{addedInfo.label}</Text>
                                                </View>
                                            )}
                                            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
                                        </TouchableOpacity>
                                    )
                                })}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    )
}

const getTypeIcon = (type?: string) => {
    switch (type) {
        case 'food': return 'restaurant'
        case 'transport': return 'train'
        case 'spot': return 'location'
        case 'shopping': return 'cart'
        case 'stay': return 'bed'
        default: return 'bookmark'
    }
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '70%',
        paddingBottom: 40, // for bottom safe area approximation
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    closeButton: {
        padding: 4,
    },
    content: {
        flex: 1,
    },
    listContent: {
        padding: 20,
    },
    errorText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#EF4444',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#6B7280',
    },
    itemButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    itemAdded: {
        backgroundColor: '#F3F4F6',
        opacity: 0.8,
    },
    itemIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#EBF5FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    itemInfo: {
        flex: 1,
        marginRight: 12,
    },
    itemTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 2,
    },
    itemSubtitle: {
        fontSize: 13,
        color: '#6B7280',
    },
    textAdded: {
        color: '#9CA3AF',
        textDecorationLine: 'line-through',
    },
    addedBadge: {
        backgroundColor: '#E5E7EB',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginRight: 8,
    },
    addedText: {
        fontSize: 11,
        color: '#6B7280',
        fontWeight: '500',
    },
})
