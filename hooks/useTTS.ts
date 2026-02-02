import * as Speech from 'expo-speech'
import { setAudioModeAsync } from 'expo-audio'
import { useState, useCallback, useEffect } from 'react'
import { Platform } from 'react-native'

export function useTTS() {
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [currentPhraseId, setCurrentPhraseId] = useState<string | null>(null)
    const [voice, setVoice] = useState<Speech.Voice | null>(null)

    // Load voices on mount
    useEffect(() => {
        const initAudio = async () => {
            // Configure audio session for iOS
            try {
                if (Platform.OS === 'ios') {
                    await setAudioModeAsync({
                        playsInSilentMode: true,
                    })
                }
            } catch (e) {
                console.error('Failed to set audio mode:', e)
            }

            try {
                const voices = await Speech.getAvailableVoicesAsync()
                // Find Japanese voice
                // First try exact match for ja-JP
                let jpVoice = voices.find(v => v.language === 'ja-JP' || v.language === 'ja_JP')

                // If no exact match, try any voice starting with ja
                if (!jpVoice) {
                    jpVoice = voices.find(v => v.language.startsWith('ja'))
                }

                if (jpVoice) {
                    setVoice(jpVoice)
                    console.log('Selected voice:', jpVoice.name)
                } else {
                    console.log('No specific Japanese voice found, using system default')
                }
            } catch (e) {
                console.error('Failed to load voices:', e)
            }
        }

        initAudio()
    }, [])

    // Monitor speaking status
    useEffect(() => {
        const checkStatus = async () => {
            const speaking = await Speech.isSpeakingAsync()
            setIsSpeaking(speaking)
            if (!speaking) {
                setCurrentPhraseId(null)
            }
        }

        // Check every 500ms (as there's no native event listener for completed speech in basic Expo Speech on all platforms reliably)
        const interval = setInterval(checkStatus, 500)
        return () => clearInterval(interval)
    }, [])

    const speak = useCallback(async (text: string, id: string) => {
        try {
            // Stop any ongoing speech
            await Speech.stop()

            setCurrentPhraseId(id)
            setIsSpeaking(true)

            const options: Speech.SpeechOptions = {
                language: 'ja-JP',
                rate: 0.9, // Slightly slower for clarity
                pitch: 1.0,
                onDone: () => {
                    setIsSpeaking(false)
                    setCurrentPhraseId(null)
                },
                onStopped: () => {
                    setIsSpeaking(false)
                    setCurrentPhraseId(null)
                },
                onError: (e) => {
                    console.error('TTS Error:', e)
                    setIsSpeaking(false)
                    setCurrentPhraseId(null)
                }
            }

            // If we found a specific voice, use it
            if (voice) {
                options.voice = voice.identifier
            }

            Speech.speak(text, options)
        } catch (error) {
            console.error('Error in speak:', error)
            setIsSpeaking(false)
            setCurrentPhraseId(null)
        }
    }, [voice])

    const stop = useCallback(async () => {
        await Speech.stop()
        setIsSpeaking(false)
        setCurrentPhraseId(null)
    }, [])

    return {
        speak,
        stop,
        isSpeaking,
        currentPhraseId
    }
}
