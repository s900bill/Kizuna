import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { Stack } from 'expo-router'
import { useState, useMemo } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BackgroundGradient } from '@/components/ui/BackgroundGradient'
import { ScreenHeader } from '@/components/ui/ScreenHeader'
import { PHRASES, CATEGORIES, Phrase } from '@/data/phrases'
import { PhraseCard } from '@/components/PhraseCard'
import { useTTS } from '@/hooks/useTTS'

export default function PhrasesScreen() {
    const insets = useSafeAreaInsets()
    const { speak, stop, isSpeaking, currentPhraseId } = useTTS()
    const [selectedCategory, setSelectedCategory] = useState<Phrase['category']>('greeting')

    const filteredPhrases = useMemo(() => {
        return PHRASES.filter(p => p.category === selectedCategory)
    }, [selectedCategory])

    return (
        <BackgroundGradient style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <ScreenHeader title="日語會話" />

            <View style={styles.content}>
                {/* Category Tabs */}
                <View style={styles.categoryContainer}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoryScroll}
                    >
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[
                                    styles.categoryTab,
                                    selectedCategory === cat.id && styles.activeTab
                                ]}
                                onPress={() => setSelectedCategory(cat.id)}
                            >
                                <Ionicons
                                    name={cat.icon as any}
                                    size={18}
                                    color={selectedCategory === cat.id ? '#fff' : '#6B7280'}
                                />
                                <Text style={[
                                    styles.categoryText,
                                    selectedCategory === cat.id && styles.activeCategoryText
                                ]}>
                                    {cat.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Phrases List */}
                <ScrollView
                    contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 20 }]}
                    showsVerticalScrollIndicator={false}
                >
                    {filteredPhrases.map((phrase) => (
                        <PhraseCard
                            key={phrase.id}
                            phrase={phrase}
                            onPlay={speak}
                            isPlaying={currentPhraseId === phrase.id && isSpeaking}
                        />
                    ))}

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            💡 點擊卡片可放大顯示，方便出示給對方看
                        </Text>
                    </View>
                </ScrollView>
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
    },
    categoryContainer: {
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    categoryScroll: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        gap: 8,
    },
    categoryTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        gap: 6,
    },
    activeTab: {
        backgroundColor: '#3B82F6',
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4B5563',
    },
    activeCategoryText: {
        color: '#fff',
        fontWeight: '600',
    },
    listContent: {
        padding: 20,
    },
    footer: {
        marginTop: 20,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 13,
        color: '#6B7280',
        textAlign: 'center',
    }
})
