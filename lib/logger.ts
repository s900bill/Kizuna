/**
 * Kizuna Logger System
 * 
 * Unified logging interface to replace direct console.log/error calls.
 * Ready for integration with Sentry or other monitoring services.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
    level: LogLevel
    message: string
    data?: any
    timestamp: string
}

class Logger {
    private isDev = __DEV__

    private format(level: LogLevel, message: string, data?: any): LogEntry {
        return {
            level,
            message,
            data,
            timestamp: new Date().toISOString(),
        }
    }

    private print(entry: LogEntry) {
        if (!this.isDev && entry.level === 'debug') return

        const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`

        switch (entry.level) {
            case 'debug':
                console.debug(prefix, entry.message, entry.data || '')
                break
            case 'info':
                console.log(prefix, entry.message, entry.data || '')
                break
            case 'warn':
                console.warn(prefix, entry.message, entry.data || '')
                break
            case 'error':
                console.error(prefix, entry.message, entry.data || '')
                // TODO: Integration point for Sentry
                // if (!this.isDev) Sentry.captureException(entry.data || entry.message)
                break
        }
    }

    debug(message: string, data?: any) {
        this.print(this.format('debug', message, data))
    }

    info(message: string, data?: any) {
        this.print(this.format('info', message, data))
    }

    warn(message: string, data?: any) {
        this.print(this.format('warn', message, data))
    }

    error(message: string, error?: any) {
        this.print(this.format('error', message, error))
    }
}

export const logger = new Logger()
