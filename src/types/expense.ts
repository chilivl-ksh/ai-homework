export const CATEGORIES = [
  'Продукти',
  'Транспорт',
  'Житло',
  'Комунальні послуги',
  "Здоров'я",
  'Розваги',
  'Одяг',
  'Інше',
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Expense {
  id: string
  /** Сума в гривнях, не більше двох знаків після коми */
  amount: number
  category: Category
  /** Дата у форматі YYYY-MM-DD */
  date: string
  description: string
}

/** Сирі значення полів форми (усі як рядки, як їх повертають input-и). */
export interface ExpenseFormValues {
  amount: string
  category: string
  date: string
  description: string
}

export type ExpenseFormErrors = Partial<Record<keyof ExpenseFormValues, string>>
