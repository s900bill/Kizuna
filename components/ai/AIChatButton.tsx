import { TouchableOpacity, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useSeniorMode } from '@/contexts/SeniorModeContext'

interface AIChatButtonProps {
    onPress: () => void
    visible?: boolean
}

export function AIChatButton({ onPress, visible = true }: AIChatButtonProps) {
    if (!visible) return null

    return (
        <TouchableOpacity testID="ai-chat-fab" style={styles.container} onPress={onPress}>
            <View style={styles.gradient}>
                <Ionicons name="sparkles" size={24} color="#FFF" />
            </View>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 100, // Above normal FAB if any, or adjust layout
        right: 20,
        borderRadius: 28,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
        zIndex: 100,
    },
    gradient: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#8B5CF6', // Violet color for AI
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    }
})
