import { describe, expect, it } from 'vitest'
import type { Expense } from '../types/expense'
import { createExpense, formatAmount, formatDate, sortByDateDesc, todayIso } from './expenses'

describe('createExpense', () => {
  it('builds a typed expense from form values', () => {
    const expense = createExpense(
      { amount: '12,34', category: 'Транспорт', date: '2026-11-30', description: '  Метро  ' },
      () => 'id-1',
    )
    expect(expense).toEqual({
      id: 'id-1',
      amount: 12.34,
      category: 'Транспорт',
      date: '2026-11-30',
      description: 'Метро',
    })
  })

  it('rounds amount to cents', () => {
    const expense = createExpense({ amount: '0.1', category: 'Інше', date: '2026-01-01', description: '' }, () => 'x')
    expect(expense.amount).toBe(0.1)
  })

  it('generates a unique id by default', () => {
    const values = { amount: '1', category: 'Інше', date: '2026-01-01', description: '' }
    expect(createExpense(values).id).not.toBe(createExpense(values).id)
  })

  it('throws on an unknown category', () => {
    expect(() =>
      createExpense({ amount: '1', category: 'Fake', date: '2026-01-01', description: '' }),
    ).toThrow()
  })
})

describe('sortByDateDesc', () => {
  const make = (id: string, date: string): Expense => ({ id, amount: 1, category: 'Інше', date, description: '' })

  it('puts the newest dates first without mutating input', () => {
    const input = [make('a', '2026-01-05'), make('b', '2026-03-01'), make('c', '2025-12-31')]
    const snapshot = [...input]
    expect(sortByDateDesc(input).map((e) => e.id)).toEqual(['b', 'a', 'c'])
    expect(input).toEqual(snapshot)
  })

  it('keeps insertion order for equal dates', () => {
    const input = [make('a', '2026-01-01'), make('b', '2026-01-01')]
    expect(sortByDateDesc(input).map((e) => e.id)).toEqual(['a', 'b'])
  })
})

describe('formatting', () => {
  it('formatDate converts ISO date to DD.MM.YYYY', () => {
    expect(formatDate('2026-03-07')).toBe('07.03.2026')
  })

  it('formatAmount renders hryvnia with two decimals', () => {
    const text = formatAmount(1234.5)
    expect(text).toMatch(/1\s?234,50/)
    expect(text).toMatch(/₴|грн/)
  })

  it('todayIso uses local date parts', () => {
    expect(todayIso(new Date(2026, 0, 9, 23, 59))).toBe('2026-01-09')
  })
})
