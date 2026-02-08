import { logger } from '@/lib/logger'

interface ApiRequestConfig extends RequestInit {
    params?: Record<string, string>
}

class ApiService {
    private async request<T>(endpoint: string, config: ApiRequestConfig = {}): Promise<T> {
        const { params, ...options } = config

        let url = endpoint
        if (params) {
            const query = new URLSearchParams(params).toString()
            url += `?${query}`
        }

        logger.debug(`API Request: ${options.method || 'GET'} ${url}`)

        try {
            const response = await fetch(url, options)

            if (!response.ok) {
                const errorBody = await response.text()
                throw new Error(`API Error ${response.status}: ${errorBody}`)
            }

            const data = await response.json()
            return data as T
        } catch (error) {
            logger.error(`API Request Failed: ${url}`, error)
            throw error
        }
    }

    get<T>(url: string, config?: ApiRequestConfig) {
        return this.request<T>(url, { ...config, method: 'GET' })
    }

    post<T>(url: string, data?: any, config?: ApiRequestConfig) {
        return this.request<T>(url, {
            ...config,
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                ...config?.headers,
            },
        })
    }
}

export const api = new ApiService()
