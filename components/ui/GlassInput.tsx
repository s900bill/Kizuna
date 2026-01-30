import { TextInput, TextInputProps, StyleSheet } from 'react-native'

export function GlassInput({ style, ...props }: TextInputProps) {
    return (
        <TextInput
            style={[styles.input, style]}
            placeholderTextColor="#9CA3AF"
            {...props}
        />
    )
}

const styles = StyleSheet.create({
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#1F2937',
    },
})
