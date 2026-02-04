import { Stack } from 'expo-router'

// import { ShareIntentListener } from '@/components/ShareIntentListener'

export default function AppLayout() {
    return (
        <>
            {/* <ShareIntentListener /> */}
            <Stack
                screenOptions={{
                    headerShown: false,
                }}
            />
        </>
    )
}
