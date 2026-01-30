import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

const SENIOR_MODE_KEY = '@kizuna_senior_mode'

interface SeniorModeContextType {
    isSeniorMode: boolean
    toggleSeniorMode: () => void
    // Font scaling helper
    fontSize: (base: number) => number
}

const SeniorModeContext = createContext<SeniorModeContextType | undefined>(undefined)

interface SeniorModeProviderProps {
    children: ReactNode
}

export function SeniorModeProvider({ children }: SeniorModeProviderProps) {
    const [isSeniorMode, setIsSeniorMode] = useState(false)
    const [isLoaded, setIsLoaded] = useState(false)

    // Load saved preference
    useEffect(() => {
        const loadPreference = async () => {
            try {
                const saved = await AsyncStorage.getItem(SENIOR_MODE_KEY)
                if (saved !== null) {
                    setIsSeniorMode(JSON.parse(saved))
                }
            } catch (error) {
                console.error('Error loading senior mode preference:', error)
            } finally {
                setIsLoaded(true)
            }
        }
        loadPreference()
    }, [])

    // Toggle and persist
    const toggleSeniorMode = async () => {
        const newValue = !isSeniorMode
        setIsSeniorMode(newValue)
        try {
            await AsyncStorage.setItem(SENIOR_MODE_KEY, JSON.stringify(newValue))
        } catch (error) {
            console.error('Error saving senior mode preference:', error)
        }
    }

    // Font size helper - scales by 1.5x in senior mode
    const fontSize = (base: number): number => {
        return isSeniorMode ? Math.round(base * 1.5) : base
    }

    // Don't render children until preference is loaded
    if (!isLoaded) {
        return null
    }

    return (
        <SeniorModeContext.Provider value={{ isSeniorMode, toggleSeniorMode, fontSize }}>
            {children}
        </SeniorModeContext.Provider>
    )
}

export function useSeniorMode(): SeniorModeContextType {
    const context = useContext(SeniorModeContext)
    if (context === undefined) {
        throw new Error('useSeniorMode must be used within a SeniorModeProvider')
    }
    return context
}
