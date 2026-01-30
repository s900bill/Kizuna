import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface ScreenHeaderProps {
    title?: string
    showBack?: boolean
    rightAction?: React.ReactNode
}

export function ScreenHeader({ title, showBack = true, rightAction }: ScreenHeaderProps) {
    const insets = useSafeAreaInsets()
    const router = useRouter()

    return (
        <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
            <View style={styles.headerBar}>
                {showBack && (
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="chevron-back" size={24} color="#1E3A8A" />
                    </TouchableOpacity>
                )}

                {/* If no back button, add spacer to keep title centered if needed, 
                    but usually title is strictly left or center. 
                    Let's keep it simple: Flex row.
                */}

                {title && (
                    <Text style={[styles.title, !showBack && styles.titleNoBack]}>{title}</Text>
                )}

                {rightAction && (
                    <View style={styles.rightAction}>
                        {rightAction}
                    </View>
                )}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        marginBottom: 10,
        zIndex: 10,
    },
    headerBar: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 44,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#fff',
        marginRight: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1E3A8A',
        flex: 1,
        letterSpacing: -0.5,
    },
    titleNoBack: {
        marginLeft: 0,
    },
    rightAction: {
        marginLeft: 16,
    },
})
