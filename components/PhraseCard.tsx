import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import { Phrase } from '@/data/phrases'
import { BlurView } from 'expo-blur'

interface PhraseCardProps {
    phrase: Phrase
    onPlay: (text: string, id: string) => void
    isPlaying: boolean
}

export function PhraseCard({ phrase, onPlay, isPlaying }: PhraseCardProps) {
    const [modalVisible, setModalVisible] = useState(false)

    return (
        <>
            <TouchableOpacity
                style={styles.card}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.7}
            >
                <View style={styles.content}>
                    <Text style={styles.chinese}>{phrase.chinese}</Text>
                    <Text style={styles.japanese}>{phrase.japanese}</Text>
                    <Text style={styles.romaji}>{phrase.romaji}</Text>
                </View>

                <TouchableOpacity
                    style={[styles.playButton, isPlaying && styles.playingButton]}
                    onPress={(e) => {
                        e.stopPropagation()
                        onPlay(phrase.japanese, phrase.id)
                    }}
                >
                    <Ionicons
                        name={isPlaying ? "volume-high" : "volume-medium-outline"}
                        size={24}
                        color={isPlaying ? "#fff" : "#3B82F6"}
                    />
                </TouchableOpacity>
            </TouchableOpacity>

            {/* Full Screen Modal for Big Text */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <BlurView intensity={90} tint="dark" style={styles.modalContainer}>
                    <Pressable style={styles.modalContent} onPress={() => setModalVisible(false)}>
                        <View style={styles.bigCard}>
                            <Text style={styles.bigJapanese}>{phrase.japanese}</Text>
                            <Text style={styles.bigRomaji}>{phrase.romaji}</Text>
                            <View style={styles.divider} />
                            <Text style={styles.bigChinese}>{phrase.chinese}</Text>
                        </View>
                        <Text style={styles.closeHint}>點擊任意處關閉</Text>
                    </Pressable>
                </BlurView>
            </Modal>
        </>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    content: {
        flex: 1,
        gap: 4,
    },
    chinese: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    japanese: {
        fontSize: 18,
        color: '#3B82F6',
        marginTop: 2,
    },
    romaji: {
        fontSize: 13,
        color: '#9CA3AF',
    },
    playButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
    },
    playingButton: {
        backgroundColor: '#3B82F6',
    },

    // Modal Styles
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    bigCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 32,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    bigJapanese: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 8,
    },
    bigRomaji: {
        fontSize: 18,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
    },
    divider: {
        height: 1,
        width: '80%',
        backgroundColor: '#E5E7EB',
        marginBottom: 24,
    },
    bigChinese: {
        fontSize: 24,
        fontWeight: '600',
        color: '#3B82F6',
        textAlign: 'center',
    },
    closeHint: {
        marginTop: 32,
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
    }
})
