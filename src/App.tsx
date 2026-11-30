import { useMemo, useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { ExpenseTable } from './components/ExpenseTable'
import { createExpense, sortByDateDesc } from './lib/expenses'
import { createExpenseStorage, type ExpenseStorage } from './storage/expenseStorage'
import type { Expense, ExpenseFormValues } from './types/expense'

const defaultStorage = createExpenseStorage(window.localStorage)

interface AppProps {
  storage?: ExpenseStorage
}

function App({ storage = defaultStorage }: AppProps) {
  const [expenses, setExpenses] = useState<Expense[]>(() => storage.load())
  const [saveError, setSaveError] = useState<string | null>(null)

  const sorted = useMemo(() => sortByDateDesc(expenses), [expenses])

  const handleAdd = (values: ExpenseFormValues): boolean => {
    const next = [...expenses, createExpense(values)]
    try {
      storage.save(next)
    } catch {
      setSaveError('Не вдалося зберегти витрату. Перевірте, чи доступне сховище браузера.')
      return false
    }
    setSaveError(null)
    setExpenses(next)
    return true
  }

  return (
    <main className="app">
      <h1>Облік витрат</h1>

      <section className="card" aria-labelledby="add-heading">
        <h2 id="add-heading">Нова витрата</h2>
        <ExpenseForm onSubmit={handleAdd} />
        {saveError && (
          <p className="error" role="alert">
            {saveError}
          </p>
        )}
      </section>

      <section className="card" aria-labelledby="list-heading">
        <h2 id="list-heading">Усі витрати</h2>
        <ExpenseTable expenses={sorted} />
      </section>
    </main>
  )
}

export default App
