import { describe, expect, it } from 'vitest'
import type { Expense } from '../types/expense'
import { createExpenseStorage, isExpense, STORAGE_KEY, type KeyValueStorage } from './expenseStorage'

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value
    },
  }
}

const expense: Expense = {
  id: '1',
  amount: 99.9,
  category: 'Розваги',
  date: '2026-11-29',
  description: 'Кіно',
}

describe('createExpenseStorage', () => {
  it('returns an empty list when nothing is stored', () => {
    expect(createExpenseStorage(memoryStorage()).load()).toEqual([])
  })

  it('round-trips saved expenses (survives a "reload")', () => {
    const backing = memoryStorage()
    createExpenseStorage(backing).save([expense])
    // Новий екземпляр поверх того ж сховища імітує перезавантаження сторінки
    expect(createExpenseStorage(backing).load()).toEqual([expense])
  })

  it('writes under the default key', () => {
    const backing = memoryStorage()
    createExpenseStorage(backing).save([expense])
    expect(JSON.parse(backing.data[STORAGE_KEY])).toEqual([expense])
  })

  it('supports a custom key', () => {
    const backing = memoryStorage()
    createExpenseStorage(backing, 'custom').save([expense])
    expect(backing.data.custom).toBeDefined()
    expect(backing.data[STORAGE_KEY]).toBeUndefined()
  })

  it('returns an empty list for corrupted JSON', () => {
    expect(createExpenseStorage(memoryStorage({ [STORAGE_KEY]: '{oops' })).load()).toEqual([])
  })

  it('returns an empty list when stored value is not an array', () => {
    expect(createExpenseStorage(memoryStorage({ [STORAGE_KEY]: '{"a":1}' })).load()).toEqual([])
  })

  it('drops malformed records and keeps valid ones', () => {
    const stored = JSON.stringify([expense, { id: 2 }, null, { ...expense, id: '3', category: 'Unknown' }])
    expect(createExpenseStorage(memoryStorage({ [STORAGE_KEY]: stored })).load()).toEqual([expense])
  })

  it('returns an empty list when reading throws', () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {},
    }
    expect(createExpenseStorage(broken).load()).toEqual([])
  })

  it('propagates write errors so the UI can react', () => {
    const full: KeyValueStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    expect(() => createExpenseStorage(full).save([expense])).toThrow('QuotaExceededError')
  })
})

describe('isExpense', () => {
  it('accepts a valid expense', () => {
    expect(isExpense(expense)).toBe(true)
  })

  it.each([
    ['missing id', { ...expense, id: undefined }],
    ['string amount', { ...expense, amount: '10' }],
    ['negative amount', { ...expense, amount: -1 }],
    ['NaN amount', { ...expense, amount: Number.NaN }],
    ['bad date', { ...expense, date: '2026-02-31' }],
    ['non-string description', { ...expense, description: 5 }],
  ])('rejects %s', (_label, value) => {
    expect(isExpense(value)).toBe(false)
  })
})
