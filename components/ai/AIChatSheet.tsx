import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { useState, useRef, useEffect } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSeniorMode } from '@/contexts/SeniorModeContext'
import { Message } from '@/hooks/useAIChat'

interface AIChatSheetProps {
    visible: boolean
    onClose: () => void
    messages: Message[]
    onSend: (text: string) => void
    loading: boolean
}

export function AIChatSheet({ visible, onClose, messages, onSend, loading }: AIChatSheetProps) {
    const insets = useSafeAreaInsets()
    const { fontSize } = useSeniorMode()
    const [inputText, setInputText] = useState('')
    const listRef = useRef<FlatList>(null)

    const handleSend = () => {
        if (!inputText.trim()) return
        onSend(inputText)
        setInputText('')
    }

    useEffect(() => {
        if (visible && messages.length > 0) {
            setTimeout(() => {
                listRef.current?.scrollToEnd({ animated: true })
            }, 100)
        }
    }, [messages, visible])

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            >
                <View style={styles.overlay}>
                    {/* Backdrop -> Close on tap */}
                    <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />

                    <View style={styles.sheet}>
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.headerIndicator} />
                            <View style={styles.headerContent}>
                                <View style={styles.headerTitleRow}>
                                    <Ionicons name="sparkles" size={18} color="#8B5CF6" />
                                    <Text style={styles.headerTitle}>AI 旅遊助手</Text>
                                </View>
                                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                    <Ionicons name="close" size={24} color="#6B7280" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Chat Area */}
                        <FlatList
                            ref={listRef}
                            data={messages}
                            keyExtractor={item => item.id}
                            contentContainerStyle={styles.listContent}
                            renderItem={({ item }) => (
                                <View style={[
                                    styles.messageBubble,
                                    item.role === 'user' ? styles.userBubble : styles.aiBubble
                                ]}>
                                    {item.role === 'assistant' && (
                                        <View style={styles.aiIcon}>
                                            <Ionicons name="sparkles" size={12} color="#FFF" />
                                        </View>
                                    )}
                                    <View style={[
                                        styles.bubbleContent,
                                        item.role === 'user' ? styles.userBubbleContent : styles.aiBubbleContent
                                    ]}>
                                        {item.isThinking ? (
                                            <ActivityIndicator size="small" color="#8B5CF6" />
                                        ) : (
                                            <Text style={[
                                                styles.messageText,
                                                item.role === 'user' ? styles.userText : styles.aiText,
                                                { fontSize: fontSize(15) }
                                            ]}>
                                                {item.content}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            )}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Ionicons name="chatbubbles-outline" size={48} color="#E5E7EB" />
                                    <Text style={styles.emptyText}>有什麼我可以幫您的嗎？</Text>
                                    <Text style={styles.emptySubtext}>試著問：「幫我規劃福岡行程」或「附近有什麼好吃的」</Text>
                                </View>
                            }
                        />

                        {/* Input Area - Padding handled by outer KAV */}
                        <View style={[styles.inputContainer, { paddingBottom: 16 }]}>
                            <TextInput
                                testID="chat-input"
                                style={styles.input}
                                value={inputText}
                                onChangeText={setInputText}
                                placeholder="輸入訊息..."
                                placeholderTextColor="#9CA3AF"
                                multiline
                                maxLength={500}
                            />
                            <TouchableOpacity
                                testID="send-message-button"
                                style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                                onPress={handleSend}
                                disabled={!inputText.trim() || loading}
                            >
                                <Ionicons name="arrow-up" size={20} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    )
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    backdrop: {
        flex: 1,
    },
    sheet: {
        backgroundColor: '#F9FAFB',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
        overflow: 'hidden',
    },
    header: {
        paddingTop: 12,
        paddingBottom: 16,
        paddingHorizontal: 20,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        alignItems: 'center',
    },
    headerIndicator: {
        width: 40,
        height: 4,
        backgroundColor: '#E5E7EB',
        borderRadius: 2,
        marginBottom: 12,
    },
    headerContent: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    closeButton: {
        padding: 4,
    },
    listContent: {
        padding: 20,
        paddingBottom: 20,
        flexGrow: 1,
    },
    messageBubble: {
        marginBottom: 16,
        maxWidth: '85%',
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
    },
    userBubble: {
        alignSelf: 'flex-end',
    },
    aiBubble: {
        alignSelf: 'flex-start',
    },
    bubbleContent: {
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    userBubbleContent: {
        backgroundColor: '#8B5CF6',
        borderBottomRightRadius: 4,
    },
    aiBubbleContent: {
        backgroundColor: '#FFF',
        borderBottomLeftRadius: 4,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    aiIcon: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 22,
    },
    userText: {
        color: '#FFF',
    },
    aiText: {
        color: '#374151',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
        opacity: 0.6,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        fontWeight: '600',
        color: '#4B5563',
    },
    emptySubtext: {
        marginTop: 8,
        fontSize: 14,
        color: '#9CA3AF',
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        padding: 16,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        gap: 12,
    },
    input: {
        flex: 1,
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        maxHeight: 100,
        fontSize: 16,
        color: '#1F2937',
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: '#D1D5DB',
    },
})
