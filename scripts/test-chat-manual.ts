import { fetch } from 'undici' // Use node global fetch or undici if needed, but tsx should handle global fetch in Node 18+

const SUPABASE_URL = 'https://rjojkymurhzanilyyhcc.supabase.co'
const ANON_KEY = 'sb_publishable_Nib9skw3CU0u8LQVYTuwjQ_5sOkXoIc' // From .env

async function testChat() {
    console.log('Testing chat-ai function...')

    try {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/chat-ai`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ANON_KEY}` // Use Anon Key for test (assuming public access or basic anon requirement)
            },
            body: JSON.stringify({
                messages: [
                    { role: 'user', content: 'Say "Hello World" if you work.' }
                ],
                context: {
                    tripId: 'test-trip',
                    tripName: 'Test trip'
                }
            })
        })

        if (!response.ok) {
            const text = await response.text()
            console.error('Error Response:', response.status, text)
            return
        }

        const data = await response.json()
        console.log('Success! AI Response:', data)
    } catch (e) {
        console.error('Fetch error:', e)
    }
}

testChat()
