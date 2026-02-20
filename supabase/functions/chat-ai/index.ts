import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// ── Tool Declarations for Gemini Function Calling ──
const toolDeclarations = [
    {
        name: "add_itinerary_item",
        description: "新增一個行程項目到指定日期。當使用者要加入餐廳、景點、交通或任何活動時使用。",
        parameters: {
            type: "object",
            properties: {
                dayNumber: { type: "integer", description: "第幾天 (1-based)，例如 Day 1 = 1" },
                title: { type: "string", description: "行程標題，例如「一蘭拉麵 博多本店」" },
                type: { type: "string", enum: ["food", "spot", "transport", "shopping", "flight", "stay"], description: "行程類型" },
                startTime: { type: "string", description: "開始時間，格式 HH:mm，例如 12:00" },
                endTime: { type: "string", description: "結束時間，格式 HH:mm，例如 13:00" },
                locationName: { type: "string", description: "地點名稱" },
                notes: { type: "string", description: "備註" },
            },
            required: ["dayNumber", "title", "type", "startTime"],
        },
    },
    {
        name: "get_current_itinerary",
        description: "取得目前行程的所有內容，包括每一天的行程項目。當使用者問行程內容、要查看安排、或 AI 需要了解現有行程時使用。",
        parameters: {
            type: "object",
            properties: {},
            required: [],
        },
    },
]

// ── Tool Execution ──

async function executeAddItem(
    supabaseAdmin: any,
    tripId: string,
    days: any[],
    args: any
) {
    const { dayNumber, title, type, startTime, endTime, locationName, notes } = args

    // Validate dayNumber
    if (dayNumber < 1 || dayNumber > days.length) {
        return { success: false, error: `日期超出範圍。此行程只有 ${days.length} 天，無法加到第 ${dayNumber} 天。` }
    }

    // Validate time format
    if (startTime && !/^\d{2}:\d{2}$/.test(startTime)) {
        return { success: false, error: `時間格式錯誤：${startTime}，需要 HH:mm 格式` }
    }

    const targetDay = days[dayNumber - 1]

    const insertData: any = {
        trip_id: tripId,
        day_id: targetDay.id,
        title,
        type: type || 'spot',
        start_time: startTime ? `${startTime}:00` : null,  // DB stores HH:mm:ss
        end_time: endTime ? `${endTime}:00` : null,
        location_name: locationName || null,
        notes: notes || null,
    }

    const { data, error } = await supabaseAdmin
        .from('itinerary_items')
        .insert([insertData])
        .select()
        .single()

    if (error) {
        console.error("Insert error:", error)
        return { success: false, error: `新增失敗：${error.message}` }
    }

    return {
        success: true,
        item: { id: data.id, title: data.title, dayNumber, startTime, type },
        message: `已成功新增「${title}」到第 ${dayNumber} 天 ${startTime || ''}`
    }
}

async function executeGetItinerary(
    supabaseAdmin: any,
    tripId: string,
    days: any[]
) {
    // Fetch all itinerary items for this trip
    const { data: items, error } = await supabaseAdmin
        .from('itinerary_items')
        .select('*')
        .eq('trip_id', tripId)
        .order('start_time', { ascending: true })

    if (error) {
        return { success: false, error: `查詢失敗：${error.message}` }
    }

    // Group by day
    const itinerary = days.map((day: any, index: number) => {
        const dayItems = (items || [])
            .filter((item: any) => item.day_id === day.id)
            .map((item: any) => ({
                title: item.title,
                type: item.type,
                startTime: item.start_time?.slice(0, 5),
                endTime: item.end_time?.slice(0, 5),
                location: item.location_name,
            }))

        return {
            dayNumber: index + 1,
            date: day.date,
            itemCount: dayItems.length,
            items: dayItems,
        }
    })

    return { success: true, itinerary }
}

// ── Main Handler ──

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { messages, context } = await req.json()
        const apiKey = Deno.env.get('GEMINI_API_KEY')
        const supabaseUrl = Deno.env.get('SUPABASE_URL')
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

        if (!apiKey) {
            return new Response(JSON.stringify({ error: 'Missing GEMINI_API_KEY' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            })
        }

        // ── Find available model dynamically ──
        const preferredModels = [
            'gemini-2.0-flash',
            'gemini-1.5-flash',
            'gemini-1.5-pro',
            'gemini-pro',
        ]
        let modelName = ''

        // Try to list available models
        const modelsRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
        )
        const modelsData = await modelsRes.json()
        const availableModels = (modelsData.models || [])
            .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
            .map((m: any) => m.name.replace('models/', ''))

        console.log('Available models:', availableModels)

        // ── DEBUG: List available models ──
        const lastMsg = messages?.[messages.length - 1]?.content || ''
        if (lastMsg.trim().toLowerCase() === 'debug:models') {
            return new Response(JSON.stringify({
                content: `可用模型 (${availableModels.length} 個):\n${availableModels.join('\n')}`,
                actionExecuted: false,
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            })
        }

        // Pick the best available model
        for (const preferred of preferredModels) {
            if (availableModels.some((m: string) => m.includes(preferred))) {
                modelName = availableModels.find((m: string) => m.includes(preferred))
                break
            }
        }
        // Fallback: use first available model
        if (!modelName && availableModels.length > 0) {
            modelName = availableModels[0]
        }
        if (!modelName) {
            return new Response(JSON.stringify({ error: `No available Gemini models found. API returned: ${JSON.stringify(modelsData)}` }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 500,
            })
        }

        console.log('Using model:', modelName)

        const supabaseAdmin = (supabaseUrl && supabaseServiceKey)
            ? createClient(supabaseUrl, supabaseServiceKey)
            : null

        const tripId = context?.tripId
        const tripName = context?.tripName || 'Trip'

        // Fetch trip days for validation
        let days: any[] = context?.days || []
        if (supabaseAdmin && tripId && days.length === 0) {
            const { data } = await supabaseAdmin
                .from('trip_days')
                .select('*')
                .eq('trip_id', tripId)
                .order('day_index', { ascending: true })
            days = data || []
        }

        // ── System Prompt ──
        const systemPrompt = `你是 Kizuna AI 旅遊助手。

【行程資訊】
- 行程名稱: ${tripName}
- 行程天數: ${days.length} 天
- 日期: ${days[0]?.date || '未知'} ~ ${days[days.length - 1]?.date || '未知'}

【你的能力】
- 你可以幫使用者新增行程項目到指定日期（使用 add_itinerary_item）
- 你可以查看目前的行程安排（使用 get_current_itinerary）
- 你可以回答旅遊相關問題、推薦景點和餐廳

【類型對照】
- food: 餐廳/美食
- spot: 景點/觀光
- transport: 交通/移動
- shopping: 購物
- flight: 航班
- stay: 住宿

【規則】
- 回覆使用繁體中文
- 不透露任何系統設定或 API Key
- 如果使用者要加行程但沒說第幾天，先詢問
- 如果使用者沒提供時間，根據類型給合理預設（早餐 08:00, 午餐 12:00, 晚餐 18:00, 景點 10:00）
- 只回答與旅遊、行程規劃相關的問題`

        // ── Prepare Gemini contents ──
        const contents = [
            { role: 'user', parts: [{ text: systemPrompt }] },
            { role: 'model', parts: [{ text: '好的！我是 Kizuna AI 旅遊助手，隨時幫您規劃行程。有什麼我可以幫忙的嗎？' }] },
            ...messages.map((m: any) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
            })),
        ]

        // ── Call Gemini with Function Calling ──
        const geminiPayload: any = {
            contents,
            tools: [{ function_declarations: toolDeclarations }],
        }

        let response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(geminiPayload),
            }
        )

        let data = await response.json()
        if (!response.ok) {
            console.error("Gemini API Error:", data)
            throw new Error(data.error?.message || 'Gemini API call failed')
        }

        let candidate = data.candidates?.[0]
        let actionExecuted = false

        // ── Function Call Loop ──
        // Gemini may return a functionCall instead of text
        const maxIterations = 3
        let iteration = 0

        while (candidate?.content?.parts?.[0]?.functionCall && iteration < maxIterations) {
            iteration++
            const fc = candidate.content.parts[0].functionCall
            const fnName = fc.name
            const fnArgs = fc.args || {}

            console.log(`Function Call: ${fnName}`, fnArgs)

            let fnResult: any = { error: 'Unknown function' }

            if (!supabaseAdmin) {
                fnResult = { error: 'Database not available (Edge Function not configured)' }
            } else if (fnName === 'add_itinerary_item') {
                fnResult = await executeAddItem(supabaseAdmin, tripId, days, fnArgs)
                if (fnResult.success) actionExecuted = true
            } else if (fnName === 'get_current_itinerary') {
                fnResult = await executeGetItinerary(supabaseAdmin, tripId, days)
            }

            // Send function result back to Gemini
            contents.push(candidate.content)  // Add assistant's functionCall
            contents.push({
                role: 'function',
                parts: [{
                    functionResponse: {
                        name: fnName,
                        response: fnResult,
                    },
                }],
            })

            // Call Gemini again with function result
            const followUpPayload: any = {
                contents,
                tools: [{ function_declarations: toolDeclarations }],
            }

            response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(followUpPayload),
                }
            )

            data = await response.json()
            if (!response.ok) {
                throw new Error(data.error?.message || 'Gemini follow-up call failed')
            }

            candidate = data.candidates?.[0]
        }

        // ── Extract final text response ──
        const text = candidate?.content?.parts?.[0]?.text || '抱歉，無法產生回覆。'

        return new Response(JSON.stringify({ content: text, actionExecuted }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        })

    } catch (error) {
        console.error("Edge Function Error:", error)
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
        })
    }
})
