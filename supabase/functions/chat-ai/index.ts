import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { messages, context } = await req.json()
        const apiKey = Deno.env.get('GEMINI_API_KEY')

        if (!apiKey) {
            console.error("Missing GEMINI_API_KEY")
            return new Response(JSON.stringify({ error: 'Server configuration error: Missing API Key' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            })
        }

        // Construct System Prompt
        const systemContext = `
You are Kizuna AI, a professional travel assistant.
Context:
Trip ID: ${context?.tripId || 'Unknown'}
Trip Name: ${context?.tripName || 'Japan Trip'}
User Language: Traditional Chinese (Taiwan).

Please provide helpful, concise, and friendly travel advice.
If the user asks about specific places in the itinerary, try to be relevant.
`

        // Prepare contents for Gemini API
        // Map 'assistant' -> 'model'
        const contents = [
            {
                role: 'user',
                parts: [{ text: systemContext }]
            },
            {
                role: 'model',
                parts: [{ text: 'Understood. I am Kizuna AI, ready to help with your Japan trip.' }]
            },
            ...messages.map((m: any) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }))
        ]

        // Call Gemini REST API directly
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ contents }),
            }
        )

        const data = await response.json()

        if (!response.ok) {
            console.error("Gemini API Error:", data)
            throw new Error(data.error?.message || 'Gemini API call failed')
        }

        // Extract text from response
        // Response structure: candidates[0].content.parts[0].text
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response."

        return new Response(JSON.stringify({ content: text }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        })

    } catch (error) {
        console.error("Edge Function Error:", error)
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500, // Or 200 with error field if we want to bypass client throws? Let's stick to 500 but log server side.
        })
    }
})
