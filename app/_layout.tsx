import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { AuthProvider } from '@/contexts/AuthContext'
import { SeniorModeProvider } from '@/contexts/SeniorModeContext'

export default function RootLayout() {
    return (
        <AuthProvider>
            <SeniorModeProvider>
                <StatusBar style="auto" />
                <Stack
                    screenOptions={{
                        headerShown: false,
                    }}
                />
            </SeniorModeProvider>
        </AuthProvider>
    )
}
