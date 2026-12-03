# CLAUDE.md

Expense tracker: React + TypeScript + Vite, дані в `localStorage`. Увесь текст UI, повідомлення валідації та назви категорій — українською.

## Перевірка
Перед завершенням: `npm run typecheck && npm test && npm run lint`. Vitest не перевіряє типи. Ручна перевірка в браузері: `npm run dev`.

## Тести
- Запускаються лише `src/**/*.test.ts` у node, jsdom немає — компоненти не юніт-тестуються.
- Не імпортуй `App` у тестах: він звертається до `window.localStorage` при завантаженні модуля. Тестуй `src/lib/*` і `createExpenseStorage` з in-memory сховищем.

## Пастки
- Дати — рядки `YYYY-MM-DD` усюди. Не використовуй `new Date('YYYY-MM-DD')` (парситься як UTC і зсуває день); «сьогодні» — `todayIso()`.
- Суми з форми можуть містити кому — парси лише через `parseAmount`.
- Збережені дані крихкі: `load()` мовчки відкидає записи, що не проходять `isExpense`. Перейменування категорій, зміна `STORAGE_KEY` або форми `Expense` без оновлення `isExpense` непомітно стирає дані користувача.
- Кожна мутація списку — як у `App.handleAdd`: спершу `storage.save(next)` у try/catch, `setExpenses` лише після успіху, функція повертає `boolean` (від нього залежить поведінка форми).
