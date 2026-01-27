import { View, Text } from 'react-native'

export default function HomeScreen() {
    return (
        <View className="flex-1 items-center justify-center bg-white">
            <Text className="text-3xl font-bold text-primary-600">Kizuna</Text>
            <Text className="text-lg text-gray-600 mt-2">旅遊 App</Text>
            <Text className="text-sm text-gray-500 mt-4">Phase 1: 基礎建設完成 ✅</Text>
        </View>
    )
}
