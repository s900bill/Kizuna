import React from 'react'
import { StyleSheet, ViewProps } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

interface GlassCardProps extends ViewProps {
    variant?: 'light' | 'heavy'
}

export function GlassCard({ children, style, variant = 'light', ...props }: GlassCardProps) {
    // Increased transparency for "Ethereal" feel
    // Light: 60% -> 30% fade (was 75% -> 45%)
    const opacityTop = variant === 'heavy' ? 0.8 : 0.6
    const opacityBot = variant === 'heavy' ? 0.6 : 0.25

    return (
        <LinearGradient
            colors={[`rgba(255, 255, 255, ${opacityTop})`, `rgba(255, 255, 255, ${opacityBot})`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.card, style]}
            {...props}
        >
            {children}
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 20,
        borderWidth: 1.5, // Slightly thicker
        borderColor: 'rgba(255, 255, 255, 0.65)', // More visible frost border
        shadowColor: '#4C1D95', // Deep Violet shadow for better depth on colorful bg
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15, // Slightly stronger
        shadowRadius: 20,
        elevation: 4,
        overflow: 'hidden',
    },
})
