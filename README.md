# Expense Tracker

Невеликий застосунок для обліку особистих витрат (React + TypeScript + Vite). Дані зберігаються в `localStorage` браузера.

## Команди

```bash
npm install        # встановити залежності
npm run dev        # dev-сервер (http://localhost:5173)
npm run typecheck  # перевірка TypeScript
npm test           # тести (Vitest)
npm run lint       # lint (oxlint)
npm run build      # продакшн-збірка
```

## Структура

- `src/types/expense.ts` — типи даних і список категорій
- `src/lib/validation.ts` — валідація форми
- `src/lib/expenses.ts` — створення, сортування та форматування витрат
- `src/storage/expenseStorage.ts` — робота з `localStorage`
- `src/components/` — форма та таблиця витрат
