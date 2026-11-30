import { CATEGORIES, type Category, type ExpenseFormErrors, type ExpenseFormValues } from '../types/expense'

export const MAX_AMOUNT = 1_000_000
export const MAX_DESCRIPTION_LENGTH = 200

const AMOUNT_PATTERN = /^\d+([.,]\d{1,2})?$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

/** Перевіряє, що рядок YYYY-MM-DD відповідає реальній календарній даті. */
export function isValidIsoDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

/** Перетворює введену суму ("12,5" або "12.50") на число. */
export function parseAmount(value: string): number {
  return Number(value.trim().replace(',', '.'))
}

export function validateExpenseForm(values: ExpenseFormValues): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {}

  const amount = values.amount.trim()
  if (amount === '') {
    errors.amount = 'Вкажіть суму'
  } else if (!AMOUNT_PATTERN.test(amount)) {
    errors.amount = 'Сума має бути числом, не більше двох знаків після коми'
  } else {
    const parsed = parseAmount(amount)
    if (parsed <= 0) errors.amount = 'Сума має бути більшою за нуль'
    else if (parsed > MAX_AMOUNT) errors.amount = `Сума не може перевищувати ${MAX_AMOUNT.toLocaleString('uk-UA')}`
  }

  if (values.category === '') {
    errors.category = 'Оберіть категорію'
  } else if (!isCategory(values.category)) {
    errors.category = 'Невідома категорія'
  }

  if (values.date === '') {
    errors.date = 'Вкажіть дату'
  } else if (!isValidIsoDate(values.date)) {
    errors.date = 'Некоректна дата'
  }

  if (values.description.trim().length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Опис не може бути довшим за ${MAX_DESCRIPTION_LENGTH} символів`
  }

  return errors
}

export function hasErrors(errors: ExpenseFormErrors): boolean {
  return Object.keys(errors).length > 0
}
