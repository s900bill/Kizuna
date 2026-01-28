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
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    navButton: {
        padding: 12,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabledNavButton: {
        opacity: 0.5,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        minWidth: 80,
    },
    selectedTab: {
        backgroundColor: '#3B82F6',
    },
    dayText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4B5563',
    },
    selectedDayText: {
        color: '#fff',
    },
    dateText: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
    selectedDateText: {
        color: '#DBEAFE',
    },
})
