import React from 'react'
import { StyleSheet, ViewProps } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

export function BackgroundGradient({ children, style }: ViewProps) {
    return (
        <LinearGradient
            // Deep Atmospheric Gradient: Deep Blue -> Vibrant Purple -> Soft Pink
            // Matches Reference Image (Deep blurred background)
            // Ethereal Mist: Very light Blue -> Pale Purple -> Soft Rose
            // Extremely subtle background to allow content to breathe
            colors={['#E0F2FE', '#F3E8FF', '#FCE7F3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.container, style]}
        >
            {children}
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
})
