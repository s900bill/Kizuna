
import { useState, useEffect, useCallback } from 'react'
import { Alert } from 'react-native'
import { supabase } from '@/lib/supabase'
import { Expense, ExpenseWithPayer, Currency, SplitMethod, SplitDetail } from '@/types/expense'

export function useExpenses(tripId: string) {
    const [expenses, setExpenses] = useState<ExpenseWithPayer[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchExpenses = useCallback(async () => {
        if (!tripId) return

        try {
            setLoading(true)
            setError(null)

            const { data, error: fetchError } = await supabase
                .from('expenses')
                .select(`
                    *,
                    payer:users!payer_id (
                        id,
                        display_name,
                        email
                    )
                `)
                .eq('trip_id', tripId)
                .order('created_at', { ascending: false })

            if (fetchError) throw fetchError

            setExpenses(data || [])
        } catch (err) {
            console.error('Error fetching expenses:', err)
            setError(err instanceof Error ? err.message : '無法載入費用')
        } finally {
            setLoading(false)
        }
    }, [tripId])

    useEffect(() => {
        fetchExpenses()
    }, [fetchExpenses])

    return {
        expenses,
        loading,
        error,
        refetch: fetchExpenses,
    }
}

export function useExpenseMutations() {
    const [loading, setLoading] = useState(false)

    const addExpense = async (expense: {
        trip_id: string
        payer_id: string
        amount: number
        currency: Currency
        title: string
        split_method?: SplitMethod
        split_details?: SplitDetail[]
    }) => {
        try {
            setLoading(true)

            const { data, error } = await supabase
                .from('expenses')
                .insert({
                    trip_id: expense.trip_id,
                    payer_id: expense.payer_id,
                    amount: expense.amount,
                    currency: expense.currency,
                    title: expense.title,
                    split_method: expense.split_method || 'equal',
                    split_details: expense.split_details || null,
                })
                .select()
                .single()

            if (error) throw error

            return { data, error: null }
        } catch (err) {
            console.error('Error adding expense:', err)
            Alert.alert('錯誤', err instanceof Error ? err.message : '新增失敗')
            return { data: null, error: err }
        } finally {
            setLoading(false)
        }
    }

    const updateExpense = async (
        expenseId: string,
        updates: Partial<Omit<Expense, 'id' | 'trip_id' | 'created_at'>>
    ) => {
        try {
            setLoading(true)

            const { error } = await supabase
                .from('expenses')
                .update(updates)
                .eq('id', expenseId)

            if (error) throw error

            return true
        } catch (err) {
            console.error('Error updating expense:', err)
            Alert.alert('錯誤', err instanceof Error ? err.message : '更新失敗')
            return false
        } finally {
            setLoading(false)
        }
    }

    const deleteExpense = async (expenseId: string) => {
        try {
            setLoading(true)

            const { error } = await supabase
                .from('expenses')
                .delete()
                .eq('id', expenseId)

            if (error) throw error

            return true
        } catch (err) {
            console.error('Error deleting expense:', err)
            Alert.alert('錯誤', err instanceof Error ? err.message : '刪除失敗')
            return false
        } finally {
            setLoading(false)
        }
    }

    return {
        loading,
        addExpense,
        updateExpense,
        deleteExpense,
    }
}
