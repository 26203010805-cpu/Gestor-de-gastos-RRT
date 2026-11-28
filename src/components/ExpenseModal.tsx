import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import {
  MONTHS,
  getCategoryName,
  getOrderedCategoryOptions,
} from '../data/manualData';
import { CategoryNode, Expense, IncomeEntry } from '../types/finance';
import { formatSoles, getTodayIso, parsePositiveAmount } from '../utils/format';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryNode[];
  defaultMonth: number;
  incomes: IncomeEntry[];
  expenses: Expense[];
  onAddExpense: (data: {
    categoryId: number;
    amount: number;
    description: string;
    month: number;
    date: string;
  }) => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  categories,
  defaultMonth,
  incomes,
  expenses,
  onAddExpense,
}) => {
  const orderedCategories = useMemo(
    () => getOrderedCategoryOptions(categories),
    [categories]
  );

  const [month, setMonth] = useState<number>(defaultMonth);
  const [categoryId, setCategoryId] = useState<number>(5);
  const [amountInput, setAmountInput] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [error, setError] = useState<string | null>(null);
  const [pendingConfirmAmount, setPendingConfirmAmount] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setAmountInput('');
      setDescription('');
      setMonth(defaultMonth);
      setDate(getTodayIso());
      setPendingConfirmAmount(null);
      const defaultCat =
        orderedCategories.find((o) => o.node.id === 5)?.node.id ??
        orderedCategories[0]?.node.id ??
        1;
      setCategoryId(defaultCat);
    }
  }, [isOpen, defaultMonth, orderedCategories]);

  const monthIncomeTotal = useMemo(
    () =>
      incomes
        .filter((i) => i.month === month)
        .reduce((acc, i) => acc + i.amount, 0),
    [incomes, month]
  );

  const monthExpenseTotal = useMemo(
    () =>
      expenses
        .filter((e) => e.month === month)
        .reduce((acc, e) => acc + e.amount, 0),
    [expenses, month]
  );

  const availableBalance = monthIncomeTotal - monthExpenseTotal;

  if (!isOpen) return null;

  const commitExpense = (amountValue: number) => {
    const catLabel = getCategoryName(categories, categoryId);
    onAddExpense({
      categoryId,
      amount: amountValue,
      description: description.trim() || `Gasto en ${catLabel}`,
      month,
      date: date || getTodayIso(),
    });
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = parsePositiveAmount(amountInput);
    if (!validation.valid || validation.value === undefined) {
      setError(validation.error ?? 'Monto inválido.');
      return;
    }

    if (validation.value > availableBalance) {
      setPendingConfirmAmount(validation.value);
      return;
    }

    commitExpense(validation.value);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-registrar-gasto"
    >
      <div className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <h2
            id="modal-registrar-gasto"
            className="font-display text-lg font-semibold text-white"
          >
            Registrar nuevo gasto
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Disponibilidad mensual */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-zinc-800 bg-black p-3 text-xs">
          <div>
            <p className="text-zinc-500">Ingresos ({MONTHS[month]})</p>
            <p className="mt-0.5 font-mono font-semibold text-zinc-100 tabular-nums">
              {formatSoles(monthIncomeTotal)}
            </p>
          </div>
          <div>
            <p className="text-zinc-500">Gastos realizados</p>
            <p className="mt-0.5 font-mono font-semibold text-zinc-100 tabular-nums">
              {formatSoles(monthExpenseTotal)}
            </p>
          </div>
          <div>
            <p className="text-zinc-500">Saldo disponible</p>
            <p
              className={`mt-0.5 font-mono font-semibold tabular-nums ${
                availableBalance < 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {formatSoles(availableBalance)}
            </p>
          </div>
        </div>

        {pendingConfirmAmount !== null ? (
          <div className="mt-5 space-y-4 rounded-xl border border-amber-900/70 bg-amber-950/35 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="text-sm font-semibold text-amber-200">
                  Alerta: Dinero insuficiente en {MONTHS[month]}
                </p>
                <p className="mt-1 text-xs text-amber-300/90">
                  No tienes saldo suficiente para cubrir este gasto sin quedar en
                  negativo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-y border-amber-900/50 py-3 font-mono text-xs">
              <div>
                <p className="text-amber-400/80">Disponible</p>
                <p className="mt-0.5 font-semibold text-white tabular-nums">
                  {formatSoles(availableBalance)}
                </p>
              </div>
              <div>
                <p className="text-amber-400/80">Solicitado</p>
                <p className="mt-0.5 font-semibold text-white tabular-nums">
                  {formatSoles(pendingConfirmAmount)}
                </p>
              </div>
              <div>
                <p className="text-amber-400/80">Faltante</p>
                <p className="mt-0.5 font-semibold text-red-300 tabular-nums">
                  {formatSoles(pendingConfirmAmount - availableBalance)}
                </p>
              </div>
            </div>

            <p className="text-xs font-medium text-zinc-200">
              ¿Deseas registrar el gasto de todas formas?
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingConfirmAmount(null)}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap"
              >
                No, cancelar el gasto
              </button>
              <button
                type="button"
                onClick={() => commitExpense(pendingConfirmAmount)}
                className="rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-500 whitespace-nowrap"
              >
                Sí, registrar el gasto
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-mes-gasto"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Mes del movimiento
                </label>
                <select
                  id="modal-mes-gasto"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {idx + 1}. {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-categoria-gasto"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Categoría del árbol
                </label>
                <select
                  id="modal-categoria-gasto"
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {orderedCategories.map(({ node, depth }) => (
                    <option key={node.id} value={node.id}>
                      {'\u00A0\u00A0'.repeat(Math.max(0, depth - 1))}
                      {depth > 1 ? '↳ ' : ''}
                      {node.id}. {node.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-monto-gasto"
                className="block text-xs font-medium text-zinc-300"
              >
                Monto del gasto (S/)
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm text-zinc-400">
                  S/
                </span>
                <input
                  id="modal-monto-gasto"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  autoFocus
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 font-mono text-sm text-white placeholder:text-zinc-500 tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              {error && (
                <p className="mt-1.5 text-xs font-medium text-red-400" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-descripcion-gasto"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Descripción del gasto
                </label>
                <input
                  id="modal-descripcion-gasto"
                  type="text"
                  maxLength={80}
                  placeholder="Ej. Almuerzo menú"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-fecha-gasto"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Fecha
                </label>
                <input
                  id="modal-fecha-gasto"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 whitespace-nowrap shrink-0"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
              >
                Guardar gasto
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
