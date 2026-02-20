import * as React from 'react'
import { View, StyleSheet, ViewProps, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

interface GlassCardProps extends ViewProps {
    variant?: 'light' | 'heavy'
}

export function GlassCard({ children, style, variant = 'light', ...props }: GlassCardProps) {
    const opacityTop = variant === 'heavy' ? 0.9 : 0.75
    const opacityBot = variant === 'heavy' ? 0.7 : 0.45

    return (
        <View style={styles.outerContainer}>
            <LinearGradient
                colors={[`rgba(255, 255, 255, ${opacityTop})`, `rgba(255, 255, 255, ${opacityBot})`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.innerContainer, style]}
                {...props}
            >
                {children}
            </LinearGradient>
        </View>
    )
}

const styles = StyleSheet.create({
    outerContainer: {
        borderRadius: 20,
        // iOS: subtle coloured shadow
        shadowColor: '#4C1D95',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        // Android: elevation requires a non-transparent background
        elevation: 3,
        backgroundColor: 'rgba(255, 255, 255, 0.75)',
    },
    innerContainer: {
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: Platform.OS === 'android'
            ? 'rgba(200, 200, 220, 0.6)'
            : 'rgba(255, 255, 255, 0.65)',
        overflow: 'hidden',
    },
})

