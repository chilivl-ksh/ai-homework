# CLAUDE.md

Expense tracker: React 19 + TypeScript 7 + Vite 8, data in browser `localStorage`. UI text, validation messages and category names are in Ukrainian.

## Commands

```bash
npm install
npm run dev                              # Vite dev server, http://localhost:5173
npm test                                 # vitest run (single pass, no watch)
npx vitest run src/lib/validation.test.ts  # one test file
npm run typecheck                        # tsc -b
npm run lint                             # oxlint (no ESLint, no Prettier in this project)
npm run build                            # tsc -b && vite build -> dist/
```

Before finishing a change run `npm run typecheck && npm test && npm run lint`. Vitest does not type-check, so passing tests do not mean types are correct.

## Testing gotchas

- Vitest only picks up `src/**/*.test.ts` in the `node` environment. A `*.test.tsx` file will not run, and there is no jsdom or Testing Library installed, so components are not unit-tested.
- `src/App.tsx` calls `window.localStorage` at module load (`defaultStorage`), so importing `App` in a node test crashes. Test logic through `src/lib/*` and `createExpenseStorage` with an in-memory `KeyValueStorage`, as the existing tests do.
- Tests assert exact Ukrainian error strings. If you change a message in `validation.ts`, update the tests too.

## Conventions and pitfalls

- Dates are `YYYY-MM-DD` strings everywhere: stored, sorted with `localeCompare`, and formatted by splitting the string. Don't use `new Date('YYYY-MM-DD')`, which parses as UTC and can shift the day. Use `todayIso()` for "today", which uses local date parts.
- Amounts come in as form strings that may use a comma (`"12,5"`). Parse them only with `parseAmount`. `createExpense` rounds to cents, and `validateExpenseForm` is the source of the format and limit rules (`MAX_AMOUNT`, `MAX_DESCRIPTION_LENGTH`).
- Flow: `validateExpenseForm` → `createExpense`. `createExpense` throws on an unknown category, so it must not be called with unvalidated values.
- Persisted data is fragile:
  - `STORAGE_KEY` (`expense-tracker:expenses`) and the category strings in `CATEGORIES` are stored as-is.
  - `load()` silently drops records that fail `isExpense`. Renaming or removing a category, or changing the `Expense` shape, makes existing user data disappear without any error.
  - Keep `isExpense` in sync with the `Expense` type.
- Storage error contract: `load()` never throws (it returns `[]`), but `save()` does throw. `App.handleAdd` saves first and updates state only on success. It returns a boolean, and `ExpenseForm` clears itself only on `true`. Keep this order for any new mutations (edit/delete).
- `App` accepts an optional `storage` prop (an `ExpenseStorage`) for dependency injection. `createExpense` accepts an optional `generateId` for deterministic ids in tests.
- TS config has `verbatimModuleSyntax` and `erasableSyntaxOnly`:
  - Type-only imports must use `import type` or an inline `type` modifier.
  - No `enum`, `namespace` or constructor parameter properties. Use `as const` arrays plus derived union types, like `CATEGORIES`/`Category`.
- `noUnusedLocals` and `noUnusedParameters` are on. Unused code fails `typecheck` and `build`.
