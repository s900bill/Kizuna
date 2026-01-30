import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { TripDay } from '@/types/trip'

interface DayTabsProps {
    days: TripDay[]
    selectedDayIndex: number
    onSelectDay: (index: number) => void
}

export function DayTabs({ days, selectedDayIndex, onSelectDay }: DayTabsProps) {
    if (!days || days.length === 0) return null

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const weekDays = ['日', '一', '二', '三', '四', '五', '六']
        return `${date.getMonth() + 1}/${date.getDate()} (${weekDays[date.getDay()]})`
    }

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {days.map((day, index) => {
                    const isSelected = selectedDayIndex === index
                    return (
                        <TouchableOpacity
                            key={day.id}
                            style={[
                                styles.tab,
                                isSelected && styles.selectedTab
                            ]}
                            onPress={() => onSelectDay(index)}
                        >
                            <Text style={[
                                styles.dayText,
                                isSelected && styles.selectedDayText
                            ]}>
                                Day {day.day_index}
                            </Text>
                            <Text style={[
                                styles.dateText,
                                isSelected && styles.selectedDateText
                            ]}>
                                {formatDate(day.date)}
                            </Text>
                        </TouchableOpacity>
                    )
                })}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        // backgroundColor: '#fff', // Removed
        marginBottom: 8,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        gap: 12,
    },
    tab: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.3)', // More transparent
        alignItems: 'center',
        minWidth: 88,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.4)',
    },
    selectedTab: {
        backgroundColor: '#3B82F6', // Solid Blue for active state (better contrast)
        borderColor: '#3B82F6',
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    dayText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#4B5563',
    },
    selectedDayText: {
        color: '#fff',
    },
    dateText: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
        fontWeight: '500',
    },
    selectedDateText: {
        color: '#DBEAFE',
    },
})
