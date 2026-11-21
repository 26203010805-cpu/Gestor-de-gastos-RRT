import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { CATEGORIES, getCategoryMeta } from '../data/manualData';
import { CategoryId, Expense, IncomeEntry } from '../types/finance';
import {
  formatShortDate,
  formatSoles,
  getTodayIso,
  parsePositiveAmount,
} from '../utils/format';

interface MovementsViewProps {
  monthlyBaseIncome: number;
  extraIncomes: IncomeEntry[];
  expenses: Expense[];
  onAddExpense: (data: {
    category: CategoryId;
    amount: number;
    description: string;
    date: string;
  }) => void;
  onDeleteExpense: (id: string) => void;
  onAddExtraIncome: (data: {
    source: string;
    amount: number;
    date: string;
  }) => void;
  onDeleteExtraIncome: (id: string) => void;
  onUpdateBaseIncome: (amount: number) => void;
}

export const MovementsView: React.FC<MovementsViewProps> = ({
  monthlyBaseIncome,
  extraIncomes,
  expenses,
  onAddExpense,
  onDeleteExpense,
  onAddExtraIncome,
  onDeleteExtraIncome,
}) => {
  const [formTab, setFormTab] = useState<'gasto' | 'ingreso'>('gasto');

  // Expense form state
  const [category, setCategory] = useState<CategoryId>('comida');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseDate, setExpenseDate] = useState(getTodayIso());
  const [expenseError, setExpenseError] = useState<string | null>(null);

  // Extra income form state
  const [incomeSource, setIncomeSource] = useState('');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeDate, setIncomeDate] = useState(getTodayIso());
  const [incomeError, setIncomeError] = useState<string | null>(null);

  // Ledger filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'todas' | CategoryId>('todas');

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...expenses]
      .filter((item) => {
        const matchesCat =
          categoryFilter === 'todas' || item.category === categoryFilter;
        const matchesQuery =
          !q ||
          item.description.toLowerCase().includes(q) ||
          getCategoryMeta(item.category).label.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [expenses, searchQuery, categoryFilter]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((acc, item) => acc + item.amount, 0),
    [filteredExpenses]
  );

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parsePositiveAmount(expenseAmount);
    if (!res.valid || res.value === undefined) {
      setExpenseError(res.error ?? 'Monto inválido.');
      return;
    }
    const meta = getCategoryMeta(category);
    onAddExpense({
      category,
      amount: res.value,
      description: expenseDesc.trim() || `Gasto en ${meta.label}`,
      date: expenseDate || getTodayIso(),
    });
    setExpenseAmount('');
    setExpenseDesc('');
    setExpenseError(null);
  };

  const handleIncomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parsePositiveAmount(incomeAmount);
    if (!res.valid || res.value === undefined) {
      setIncomeError(res.error ?? 'Monto inválido.');
      return;
    }
    onAddExtraIncome({
      source: incomeSource.trim() || 'Ingreso adicional (propina / extra)',
      amount: res.value,
      date: incomeDate || getTodayIso(),
    });
    setIncomeSource('');
    setIncomeAmount('');
    setIncomeError(null);
  };

  return (
    <div className="space-y-6">
      {/* Formularios de registro rápido */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Registrar movimiento
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Se validan estrictamente valores numéricos positivos en soles (S/)
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 p-1"
            role="tablist"
            aria-label="Tipo de registro"
          >
            <button
              type="button"
              role="tab"
              aria-selected={formTab === 'gasto'}
              onClick={() => setFormTab('gasto')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                formTab === 'gasto'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Registrar gasto
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={formTab === 'ingreso'}
              onClick={() => setFormTab('ingreso')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                formTab === 'ingreso'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Registrar ingreso extra
            </button>
          </div>
        </div>

        {formTab === 'gasto' ? (
          <form onSubmit={handleExpenseSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-3">
                <label
                  htmlFor="mov-categoria"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Categoría
                </label>
                <select
                  id="mov-categoria"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.code}. {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="mov-monto"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Monto del gasto (S/)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-mono text-xs text-zinc-400">
                    S/
                  </span>
                  <input
                    id="mov-monto"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={expenseAmount}
                    onChange={(e) => {
                      setExpenseAmount(e.target.value);
                      if (expenseError) setExpenseError(null);
                    }}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2 pl-9 pr-3 font-mono text-sm text-white placeholder:text-zinc-500 tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="mov-desc"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Descripción
                </label>
                <input
                  id="mov-desc"
                  type="text"
                  maxLength={80}
                  placeholder="Ej. Menú universitario o pasaje"
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="mov-fecha"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Fecha
                </label>
                <input
                  id="mov-fecha"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {expenseError && (
              <p className="text-xs font-medium text-red-400" role="alert">
                {expenseError}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Registrar gasto
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleIncomeSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-5">
                <label
                  htmlFor="inc-fuente"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Concepto del ingreso (sueldo, propina, etc.)
                </label>
                <input
                  id="inc-fuente"
                  type="text"
                  maxLength={80}
                  placeholder="Ej. Propina, trabajo eventual o bono"
                  value={incomeSource}
                  onChange={(e) => setIncomeSource(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="inc-monto"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Monto recibido (S/)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 font-mono text-xs text-zinc-400">
                    S/
                  </span>
                  <input
                    id="inc-monto"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={incomeAmount}
                    onChange={(e) => {
                      setIncomeAmount(e.target.value);
                      if (incomeError) setIncomeError(null);
                    }}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2 pl-9 pr-3 font-mono text-sm text-white placeholder:text-zinc-500 tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="inc-fecha"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Fecha
                </label>
                <input
                  id="inc-fecha"
                  type="date"
                  value={incomeDate}
                  onChange={(e) => setIncomeDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {incomeError && (
              <p className="text-xs font-medium text-red-400" role="alert">
                {incomeError}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Agregar ingreso
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Tabla de gastos con filtro y búsqueda */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="flex flex-col gap-4 border-b border-zinc-800 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Historial de gastos
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Mostrando{' '}
              <span className="font-mono font-medium text-zinc-200 tabular-nums">
                {filteredExpenses.length}
              </span>{' '}
              {filteredExpenses.length === 1 ? 'registro' : 'registros'} · Total
              filtrado:{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatSoles(filteredTotal)}
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar gasto..."
                aria-label="Buscar gasto"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-1.5 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-52"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-900 p-1">
              <button
                type="button"
                onClick={() => setCategoryFilter('todas')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === 'todas'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Todas
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat.id
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-200">
              {expenses.length === 0
                ? 'No hay gastos registrados todavía'
                : 'No hay gastos que coincidan con tu filtro'}
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              {expenses.length === 0
                ? 'Usa el formulario superior para registrar tu primer gasto.'
                : 'Prueba cambiando la categoría o borrando el texto de búsqueda.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-3">Detalle</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3 text-right">Monto</th>
                  <th className="px-6 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredExpenses.map((exp) => {
                  const meta = getCategoryMeta(exp.category);
                  return (
                    <tr key={exp.id} className="hover:bg-zinc-900/50">
                      <td className="px-6 py-3 font-medium text-zinc-100">
                        {exp.description}
                      </td>
                      <td className="px-6 py-3 text-zinc-400">
                        {meta.code}. {meta.label}
                      </td>
                      <td className="px-6 py-3 font-mono text-xs text-zinc-400 tabular-nums">
                        {formatShortDate(exp.date)}
                      </td>
                      <td className="px-6 py-3 text-right font-mono font-medium text-white tabular-nums">
                        {formatSoles(exp.amount)}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(exp.id)}
                          aria-label={`Eliminar gasto ${exp.description}`}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-400 hover:bg-red-950/60 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ingresos adicionales registrados */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="border-b border-zinc-800 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-white">
            Ingresos del mes
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Ingreso mensual base:{' '}
            <span className="font-mono font-semibold text-zinc-200 tabular-nums">
              {formatSoles(monthlyBaseIncome)}
            </span>{' '}
            · Ingresos adicionales (sueldo extra, propinas):{' '}
            <span className="font-mono font-semibold text-zinc-200 tabular-nums">
              {extraIncomes.length}
            </span>
          </p>
        </div>

        {extraIncomes.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-zinc-400">
            No has agregado ingresos adicionales aparte del ingreso mensual base.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-3">Concepto</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3 text-right">Monto</th>
                  <th className="px-6 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {extraIncomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-zinc-900/50">
                    <td className="px-6 py-3 font-medium text-zinc-100">
                      {inc.source}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-zinc-400 tabular-nums">
                      {formatShortDate(inc.date)}
                    </td>
                    <td className="px-6 py-3 text-right font-mono font-medium text-emerald-400 tabular-nums">
                      +{formatSoles(inc.amount)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteExtraIncome(inc.id)}
                        aria-label={`Eliminar ingreso ${inc.source}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-400 hover:bg-red-950/60 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
