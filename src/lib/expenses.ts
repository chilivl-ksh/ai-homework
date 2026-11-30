import type { Expense, ExpenseFormValues } from '../types/expense'
import { isCategory, parseAmount } from './validation'

/**
 * Створює витрату з уже провалідованих значень форми.
 * Кидає помилку, якщо категорія некоректна (захист від виклику без валідації).
 */
export function createExpense(
  values: ExpenseFormValues,
  generateId: () => string = () => crypto.randomUUID(),
): Expense {
  if (!isCategory(values.category)) {
    throw new Error(`Unknown category: ${values.category}`)
  }
  return {
    id: generateId(),
    amount: Math.round(parseAmount(values.amount) * 100) / 100,
    category: values.category,
    date: values.date,
    description: values.description.trim(),
  }
}

/** Повертає нову копію списку, відсортовану від найновішої дати до найстарішої. */
export function sortByDateDesc(expenses: readonly Expense[]): Expense[] {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date))
}

const amountFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
})

export function formatAmount(amount: number): string {
  return amountFormatter.format(amount)
}

/** Форматує YYYY-MM-DD як DD.MM.YYYY без впливу часового поясу. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}.${month}.${year}`
}

/** Сьогоднішня дата в локальному часовому поясі у форматі YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
