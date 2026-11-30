import { describe, expect, it } from 'vitest'
import type { ExpenseFormValues } from '../types/expense'
import {
  hasErrors,
  isCategory,
  isValidIsoDate,
  MAX_AMOUNT,
  MAX_DESCRIPTION_LENGTH,
  parseAmount,
  validateExpenseForm,
} from './validation'

const valid: ExpenseFormValues = {
  amount: '125.50',
  category: 'Продукти',
  date: '2026-11-30',
  description: 'Супермаркет',
}

describe('validateExpenseForm', () => {
  it('returns no errors for valid values', () => {
    expect(validateExpenseForm(valid)).toEqual({})
  })

  it('allows an empty description', () => {
    expect(validateExpenseForm({ ...valid, description: '' })).toEqual({})
  })

  it.each(['10', '10.5', '10,55', ' 7 ', '0.01'])('accepts amount %j', (amount) => {
    expect(validateExpenseForm({ ...valid, amount }).amount).toBeUndefined()
  })

  it('requires amount', () => {
    expect(validateExpenseForm({ ...valid, amount: '  ' }).amount).toBe('Вкажіть суму')
  })

  it.each(['abc', '-5', '1.234', '1e3', '12.', '.5', '1 000'])('rejects malformed amount %j', (amount) => {
    expect(validateExpenseForm({ ...valid, amount }).amount).toBeDefined()
  })

  it.each(['0', '0.00'])('rejects zero amount %j', (amount) => {
    expect(validateExpenseForm({ ...valid, amount }).amount).toBe('Сума має бути більшою за нуль')
  })

  it('rejects amount above the maximum', () => {
    expect(validateExpenseForm({ ...valid, amount: String(MAX_AMOUNT + 1) }).amount).toBeDefined()
    expect(validateExpenseForm({ ...valid, amount: String(MAX_AMOUNT) }).amount).toBeUndefined()
  })

  it('requires a known category', () => {
    expect(validateExpenseForm({ ...valid, category: '' }).category).toBe('Оберіть категорію')
    expect(validateExpenseForm({ ...valid, category: 'Подорожі' }).category).toBe('Невідома категорія')
  })

  it('requires a valid date', () => {
    expect(validateExpenseForm({ ...valid, date: '' }).date).toBe('Вкажіть дату')
    expect(validateExpenseForm({ ...valid, date: '2026-02-30' }).date).toBe('Некоректна дата')
  })

  it('limits description length', () => {
    const ok = 'a'.repeat(MAX_DESCRIPTION_LENGTH)
    expect(validateExpenseForm({ ...valid, description: ok }).description).toBeUndefined()
    expect(validateExpenseForm({ ...valid, description: ok + 'a' }).description).toBeDefined()
  })

  it('reports every invalid field at once', () => {
    const errors = validateExpenseForm({ amount: '', category: '', date: '', description: '' })
    expect(Object.keys(errors).sort()).toEqual(['amount', 'category', 'date'])
    expect(hasErrors(errors)).toBe(true)
  })
})

describe('isValidIsoDate', () => {
  it.each(['2026-01-01', '2024-02-29', '1999-12-31'])('accepts %s', (d) => {
    expect(isValidIsoDate(d)).toBe(true)
  })

  it.each(['2025-02-29', '2026-13-01', '2026-00-10', '2026-1-1', '30.11.2026', 'nonsense'])('rejects %s', (d) => {
    expect(isValidIsoDate(d)).toBe(false)
  })
})

describe('helpers', () => {
  it('parseAmount accepts comma as decimal separator', () => {
    expect(parseAmount('12,5')).toBe(12.5)
    expect(parseAmount(' 3.25 ')).toBe(3.25)
  })

  it('isCategory narrows only known categories', () => {
    expect(isCategory('Транспорт')).toBe(true)
    expect(isCategory('транспорт')).toBe(false)
    expect(isCategory(42)).toBe(false)
  })

  it('hasErrors is false for an empty object', () => {
    expect(hasErrors({})).toBe(false)
  })
})
