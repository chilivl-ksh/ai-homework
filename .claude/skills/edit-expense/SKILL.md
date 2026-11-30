---
name: edit-expense
description: Use when the user asks to change, correct, fix or update an expense that is already saved (its date, amount, category or description), or to implement, extend or debug expense-editing functionality such as an edit button, an edit modal/dialog, or an update function in the expense tracker. Not for adding new expenses or for unrelated UI changes.
---

# Editing saved expenses

## What exists today (verify before relying on it)

Re-check these facts with a quick grep before starting. If editing has since been implemented, extend it rather than adding a second mechanism.

- **No edit support exists.** There is no update function, no edit/delete UI, no modal, and no modal CSS.
- **There are no totals or other aggregates in the UI.** Building them is outside this skill. If such views exist or get added, they must be computed from the current `expenses` state and not kept in separate independent state, so an edit is reflected in them automatically.
- **`createExpense(values, generateId?)`** (`src/lib/expenses.ts`):
  - It is the only `ExpenseFormValues → Expense` conversion.
  - It throws on an unknown category, rounds the amount to cents, trims the description, and **always calls `generateId`**. By default that is a new UUID.
  - It builds the object from scratch with only the five known fields.
- **`ExpenseForm`** (`src/components/ExpenseForm.tsx`):
  - Its only prop is `onSubmit(values) => boolean`.
  - Its initial state is `emptyValues()`, which uses today's date.
  - It resets to empty values when `onSubmit` returns `true`.
  - It has hard-coded element ids (`amount`, `category`, `date`, `description`, `*-error`).
  - It has no prop for initial values, no submit-button label prop, and no cancel action.
- **`App`** (`src/App.tsx`):
  - Owns `expenses` state and an `ExpenseStorage`.
  - `handleAdd` builds `next`, then calls `storage.save(next)`, and only then calls `setExpenses(next)`. On a throw it sets `saveError` and returns `false`.
  - The table receives `sortByDateDesc(expenses)` through `useMemo`.
- **`ExpenseTable`** uses `key={e.id}`. Every `<td>` has a `data-label`, because the mobile CSS (`max-width: 640px`) renders `attr(data-label)` as the cell caption. There is no actions column.
- **Storage** has only `load()` and `save(expenses)`, which writes the whole array. There is no per-record update. `save` throws on failure.

## Rules for the update logic

1. **Keep the record's identity.**
   - Never call `createExpense(values)` for an edit, because it creates a new id.
   - Never append the edited record. Replace it in place: `expenses.map(e => e.id === id ? updated : e)`.
   - This keeps array order, so among equal dates the edited item does not jump (`sortByDateDesc` is a stable sort).
2. **Preserve fields that are not edited.** Build the updated record as `{ ...existing, ...normalizedEditableFields }`, so the `id` and any future fields survive.
   - `createExpense(values, () => existing.id)` does keep the id. But it drops any field beyond the current five, so don't use it as the update path.
3. **Reuse the normalisation rather than duplicating it.**
   - Put a pure helper next to `createExpense` in `src/lib/expenses.ts`, for example `updateExpense(existing, values)`.
   - It should apply the same rules: the `isCategory` guard (throw), `Math.round(parseAmount(...) * 100) / 100`, and `description.trim()`.
   - Extracting a shared private normaliser that both functions use is fine.
4. **Validate before persisting.** Use `validateExpenseForm` and `hasErrors`, just like the add flow. The update helper should still throw on an unknown category, the same as `createExpense`.
5. **Persist before changing state.**
   - Compute `next`, then `storage.save(next)` inside try/catch.
   - Call `setExpenses(next)` only on success.
   - On failure, keep the previous state, keep the modal open with the user's input, and show an error with `role="alert"`.
   - Return `boolean` the same way as `handleAdd`.
6. **Let derived views update themselves.**
   - The sorted list (`useMemo` on `expenses`) and any other dependent views (totals, if present) must derive from `expenses`. Replacing the array is what makes a new date re-sort, and a new amount, category or description show up immediately everywhere.
   - Don't mutate the existing `Expense` object.
   - Don't keep a separately sorted or cached copy in state.

## Edit modal guidance

- **Opening.**
  - Store the target as `editingId: string | null` in `App`, not as a copied `Expense`.
  - Look the record up from `expenses` when rendering.
  - If it no longer exists, render nothing.
  - Trigger it with an explicit button per row (for example "Редагувати"). The button needs `aria-label` text that includes something identifying the row.
- **Prefilling.** Convert `Expense → ExpenseFormValues`:
  - `amount: String(e.amount)`. This gives `"12.5"`, which passes `AMOUNT_PATTERN`.
  - Keep `category`, `date` and `description` as they are.
  - Mount the modal with `key={expense.id}` so its form state resets when a different expense opens.
- **Reusing `ExpenseForm`.** It needs new optional props, for example `initialValues`, a submit label, an id prefix, and `onCancel`. They must default to today's behaviour, so the add form stays unchanged.
  - **Duplicate ids:** the add form is always mounted. A second instance with the same hard-coded ids breaks `htmlFor` and `aria-describedby`. Prefix the ids, or generate them with `useId()`.
  - **Don't reset after an edit.** Resetting to `emptyValues()` must stay add-only. After a successful edit, close the modal instead.
- **Modal behaviour.** Choose the implementation to fit the project at that time. There is currently no modal library or modal component. Whatever you choose must provide:
  - **Accessibility:** modal semantics (`role="dialog"` with `aria-modal`, or an equivalent), an accessible name such as a heading linked with `aria-labelledby`, and background content that cannot be reached while the modal is open.
  - **Focus management:** focus moves into the modal when it opens, stays inside while it is open, and returns to the row's edit button when it closes.
  - **Escape:** Escape closes the modal without saving.
  - **State/DOM sync:** `editingId` is the single source of truth. Every way of closing (Esc, cancel, backdrop if supported, successful save) goes through the same handler that resets it, so the visible modal never disagrees with React state.
  - Modal styles go in `src/index.css` (there are none yet).
- **Closing.**
  - Cancel and Esc discard changes without saving.
  - Close only after a successful save.
  - A failed validation or a failed `save` leaves the modal open with errors shown.
- **Table changes.** A new actions column needs a `<th scope="col">` in the header and a `data-label` on the `<td>`. Without them the mobile card layout shows an empty caption.

## Edge cases with stored data

`isExpense` checks only `amount > 0`, a finite number, a real date, a known category, and a string description. A record loaded from `localStorage` can therefore have more than two decimals, `amount > MAX_AMOUNT`, or a description longer than `MAX_DESCRIPTION_LENGTH`.

When such a record is prefilled, validation fails until the user fixes it. That is acceptable, but it must show a field error, not crash. Note also that `maxLength` on the description input does not truncate an existing longer value.

## Tests and checks

Add these to `src/lib/expenses.test.ts`. Tests must be pure `.test.ts`, because there is no jsdom.

- The id stays the same and all edited fields are applied (including a comma amount like `'12,34'` → `12.34` and a trimmed description).
- Fields outside the form are preserved, using an object with an extra property cast to `Expense`.
- An unknown category throws, and the input object is not mutated.
- Replacing in a list keeps its length, and changing a date moves the item to the right place in `sortByDateDesc`.
- If derived views such as totals already exist, a test that they reflect the edited amount, date or category.

If storage behaviour changes, extend `src/storage/expenseStorage.test.ts`: an edited list round-trips through `save` and `load` with the same ids. Component and modal behaviour cannot be unit-tested in the current setup, so check it in the browser via the `dev` preview:

- open the modal, check the prefilled values, and submit invalid input;
- after a valid save, confirm the row count is unchanged and the row has moved by date;
- reload the page and confirm the change persisted;
- confirm Esc and cancel discard changes;
- check the narrow (< 640px) layout.

Finish with the standard checks from `CLAUDE.md`.
