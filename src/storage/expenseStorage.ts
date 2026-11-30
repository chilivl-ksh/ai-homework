import type { Expense } from '../types/expense'
import { isCategory, isValidIsoDate } from '../lib/validation'

export const STORAGE_KEY = 'expense-tracker:expenses'

/** Мінімальний інтерфейс сховища — сумісний з window.localStorage. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export interface ExpenseStorage {
  load(): Expense[]
  save(expenses: readonly Expense[]): void
}

export function isExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.amount === 'number' &&
    Number.isFinite(v.amount) &&
    v.amount > 0 &&
    isCategory(v.category) &&
    typeof v.date === 'string' &&
    isValidIsoDate(v.date) &&
    typeof v.description === 'string'
  )
}

export function createExpenseStorage(
  storage: KeyValueStorage,
  key: string = STORAGE_KEY,
): ExpenseStorage {
  return {
    load() {
      let raw: string | null
      try {
        raw = storage.getItem(key)
      } catch {
        return []
      }
      if (raw === null) return []
      try {
        const parsed: unknown = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed.filter(isExpense) : []
      } catch {
        return []
      }
    },
    save(expenses) {
      storage.setItem(key, JSON.stringify(expenses))
    },
  }
}
