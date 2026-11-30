import type { Expense } from '../types/expense'
import { formatAmount, formatDate } from '../lib/expenses'

interface ExpenseTableProps {
  expenses: readonly Expense[]
}

export function ExpenseTable({ expenses }: ExpenseTableProps) {
  if (expenses.length === 0) {
    return <p className="empty">Витрат поки немає. Додайте першу за допомогою форми вище.</p>
  }

  return (
    <table className="expense-table">
      <thead>
        <tr>
          <th scope="col">Дата</th>
          <th scope="col">Категорія</th>
          <th scope="col">Опис</th>
          <th scope="col" className="num">Сума</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((e) => (
          <tr key={e.id}>
            <td data-label="Дата">{formatDate(e.date)}</td>
            <td data-label="Категорія">{e.category}</td>
            <td data-label="Опис" className="description">{e.description || '—'}</td>
            <td data-label="Сума" className="num">{formatAmount(e.amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
