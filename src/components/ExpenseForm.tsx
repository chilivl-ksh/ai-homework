import { useState, type FormEvent } from 'react'
import { CATEGORIES, type ExpenseFormErrors, type ExpenseFormValues } from '../types/expense'
import { hasErrors, MAX_DESCRIPTION_LENGTH, validateExpenseForm } from '../lib/validation'
import { todayIso } from '../lib/expenses'

interface ExpenseFormProps {
  /** Повертає true, якщо витрату збережено, — тоді форма очищується. */
  onSubmit: (values: ExpenseFormValues) => boolean
}

const emptyValues = (): ExpenseFormValues => ({
  amount: '',
  category: '',
  date: todayIso(),
  description: '',
})

export function ExpenseForm({ onSubmit }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormValues>(emptyValues)
  const [errors, setErrors] = useState<ExpenseFormErrors>({})

  const update = (field: keyof ExpenseFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateExpenseForm(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    if (onSubmit(values)) setValues(emptyValues())
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="amount">Сума, ₴</label>
        <input
          id="amount"
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          value={values.amount}
          onChange={(e) => update('amount', e.target.value)}
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? 'amount-error' : undefined}
        />
        {errors.amount && <p id="amount-error" className="error">{errors.amount}</p>}
      </div>

      <div className="field">
        <label htmlFor="category">Категорія</label>
        <select
          id="category"
          value={values.category}
          onChange={(e) => update('category', e.target.value)}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? 'category-error' : undefined}
        >
          <option value="" disabled>
            Оберіть категорію
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.category && <p id="category-error" className="error">{errors.category}</p>}
      </div>

      <div className="field">
        <label htmlFor="date">Дата</label>
        <input
          id="date"
          type="date"
          value={values.date}
          onChange={(e) => update('date', e.target.value)}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? 'date-error' : undefined}
        />
        {errors.date && <p id="date-error" className="error">{errors.date}</p>}
      </div>

      <div className="field field-wide">
        <label htmlFor="description">
          Опис <span className="optional">(необов'язково)</span>
        </label>
        <input
          id="description"
          type="text"
          maxLength={MAX_DESCRIPTION_LENGTH}
          placeholder="Наприклад, обід у кафе"
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && <p id="description-error" className="error">{errors.description}</p>}
      </div>

      <button type="submit" className="submit">
        Додати витрату
      </button>
    </form>
  )
}
