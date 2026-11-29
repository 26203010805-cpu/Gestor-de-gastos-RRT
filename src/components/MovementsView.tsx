import React, { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search, Trash2 } from 'lucide-react';
import {
  MONTHS,
  getCategoryName,
  getOrderedCategoryOptions,
  isCategoryDescendantOrSelf,
} from '../data/manualData';
import { CategoryNode, Expense, IncomeEntry } from '../types/finance';
import {
  formatShortDate,
  formatSoles,
  getTodayIso,
  parsePositiveAmount,
} from '../utils/format';

interface MovementsViewProps {
  categories: CategoryNode[];
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
  incomes: IncomeEntry[];
  expenses: Expense[];
  onAddExpense: (data: {
    categoryId: number;
    amount: number;
    description: string;
    month: number;
    date: string;
  }) => void;
  onDeleteExpense: (id: string) => void;
  onAddExtraIncome: (data: {
    source: string;
    amount: number;
    month: number;
    date: string;
  }) => void;
  onDeleteExtraIncome: (id: string) => void;
}

export const MovementsView: React.FC<MovementsViewProps> = ({
  categories,
  selectedMonth,
  onSelectMonth,
  incomes,
  expenses,
  onAddExpense,
  onDeleteExpense,
  onAddExtraIncome,
  onDeleteExtraIncome,
}) => {
  const [formTab, setFormTab] = useState<'gasto' | 'ingreso'>('gasto');

  const orderedCategories = useMemo(
    () => getOrderedCategoryOptions(categories),
    [categories]
  );

  // Expense form state
  const [categoryId, setCategoryId] = useState<number>(5);
  const effectiveCategoryId = orderedCategories.some(
    (o) => o.node.id === categoryId
  )
    ? categoryId
    : (orderedCategories[0]?.node.id ?? 0);
  const [expenseMonth, setExpenseMonth] = useState<number>(selectedMonth);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseDate, setExpenseDate] = useState(getTodayIso());
  const [expenseError, setExpenseError] = useState<string | null>(null);
  const [confirmInsufficient, setConfirmInsufficient] = useState<number | null>(
    null
  );

  // Income form state
  const [incomeMonth, setIncomeMonth] = useState<number>(selectedMonth);
  const [incomeSource, setIncomeSource] = useState('');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeDate, setIncomeDate] = useState(getTodayIso());
  const [incomeError, setIncomeError] = useState<string | null>(null);

  // Ledger filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState<'todos' | number>(selectedMonth);
  const [branchFilter, setBranchFilter] = useState<'todas' | number>('todas');

  const levelOneBranches = useMemo(
    () =>
      categories
        .filter((c) => c.parentId === 0)
        .sort((a, b) => a.id - b.id),
    [categories]
  );

  const monthBalanceForExpense = useMemo(() => {
    const inc = incomes
      .filter((i) => i.month === expenseMonth)
      .reduce((acc, i) => acc + i.amount, 0);
    const exp = expenses
      .filter((e) => e.month === expenseMonth)
      .reduce((acc, e) => acc + e.amount, 0);
    return inc - exp;
  }, [incomes, expenses, expenseMonth]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...expenses]
      .filter((item) => {
        const matchesMonth =
          monthFilter === 'todos' || item.month === monthFilter;
        const matchesBranch =
          branchFilter === 'todas' ||
          isCategoryDescendantOrSelf(categories, item.categoryId, branchFilter);
        const catName = getCategoryName(categories, item.categoryId).toLowerCase();
        const matchesQuery =
          !q || item.description.toLowerCase().includes(q) || catName.includes(q);
        return matchesMonth && matchesBranch && matchesQuery;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [expenses, searchQuery, monthFilter, branchFilter, categories]);

  const filteredIncomes = useMemo(() => {
    return [...incomes]
      .filter((item) => monthFilter === 'todos' || item.month === monthFilter)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [incomes, monthFilter]);

  const filteredExpensesTotal = useMemo(
    () => filteredExpenses.reduce((acc, item) => acc + item.amount, 0),
    [filteredExpenses]
  );

  const filteredIncomesTotal = useMemo(
    () => filteredIncomes.reduce((acc, item) => acc + item.amount, 0),
    [filteredIncomes]
  );

  const commitExpense = (amountValue: number) => {
    onAddExpense({
      categoryId: effectiveCategoryId,
      amount: amountValue,
      description:
        expenseDesc.trim() ||
        `Gasto en ${getCategoryName(categories, effectiveCategoryId)}`,
      month: expenseMonth,
      date: expenseDate || getTodayIso(),
    });
    setExpenseAmount('');
    setExpenseDesc('');
    setExpenseError(null);
    setConfirmInsufficient(null);
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parsePositiveAmount(expenseAmount);
    if (!res.valid || res.value === undefined) {
      setExpenseError(res.error ?? 'Monto inválido.');
      return;
    }

    if (res.value > monthBalanceForExpense) {
      setConfirmInsufficient(res.value);
      return;
    }

    commitExpense(res.value);
  };

  const handleIncomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parsePositiveAmount(incomeAmount);
    if (!res.valid || res.value === undefined) {
      setIncomeError(res.error ?? 'Monto inválido.');
      return;
    }
    onAddExtraIncome({
      source: incomeSource.trim() || 'Ingreso mensual',
      amount: res.value,
      month: incomeMonth,
      date: incomeDate || getTodayIso(),
    });
    setIncomeSource('');
    setIncomeAmount('');
    setIncomeError(null);
  };

  return (
    <div className="space-y-6">
      {/* Formularios de registro */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Registrar movimiento por mes y categoría
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Verifica disponibilidad del mes antes de confirmar gastos en el árbol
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
              onClick={() => {
                setFormTab('gasto');
                setConfirmInsufficient(null);
              }}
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
              Registrar ingreso
            </button>
          </div>
        </div>

        {formTab === 'gasto' ? (
          confirmInsufficient !== null ? (
            <div className="mt-5 space-y-4 rounded-xl border border-amber-900/70 bg-amber-950/35 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-semibold text-amber-200">
                    Alerta: Dinero insuficiente en {MONTHS[expenseMonth]}
                  </p>
                  <p className="mt-1 text-xs text-amber-300/90">
                    Disponible:{' '}
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {formatSoles(monthBalanceForExpense)}
                    </span>{' '}
                    · Solicitado:{' '}
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {formatSoles(confirmInsufficient)}
                    </span>{' '}
                    · Faltante:{' '}
                    <span className="font-mono font-semibold text-red-300 tabular-nums">
                      {formatSoles(confirmInsufficient - monthBalanceForExpense)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmInsufficient(null)}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  No, cancelar el gasto
                </button>
                <button
                  type="button"
                  onClick={() => commitExpense(confirmInsufficient)}
                  className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-medium text-white hover:bg-amber-500"
                >
                  Sí, registrar el gasto
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleExpenseSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-2">
                  <label
                    htmlFor="mov-mes"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Mes
                  </label>
                  <select
                    id="mov-mes"
                    value={expenseMonth}
                    onChange={(e) => {
                      const m = Number(e.target.value);
                      setExpenseMonth(m);
                      onSelectMonth(m);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx}>
                        {idx + 1}. {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label
                    htmlFor="mov-categoria"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Categoría
                  </label>
                  <select
                    id="mov-categoria"
                    value={effectiveCategoryId}
                    onChange={(e) => setCategoryId(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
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

                <div className="md:col-span-2">
                  <label
                    htmlFor="mov-monto"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Monto (S/)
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
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2 pl-9 pr-3 font-mono text-sm text-white placeholder:text-zinc-500 tabular-nums focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-3">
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
                    placeholder="Ej. Menú universitario"
                    value={expenseDesc}
                    onChange={(e) => setExpenseDesc(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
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
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {expenseError && (
                <p className="text-xs font-medium text-red-400" role="alert">
                  {expenseError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-zinc-400">
                  Saldo actual en {MONTHS[expenseMonth]}:{' '}
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      monthBalanceForExpense < 0
                        ? 'text-red-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {formatSoles(monthBalanceForExpense)}
                  </span>
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Registrar gasto
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleIncomeSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-3">
                <label
                  htmlFor="inc-mes"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Mes del ingreso
                </label>
                <select
                  id="inc-mes"
                  value={incomeMonth}
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    setIncomeMonth(m);
                    onSelectMonth(m);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  {MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {idx + 1}. {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="inc-fuente"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Descripción del ingreso
                </label>
                <input
                  id="inc-fuente"
                  type="text"
                  maxLength={80}
                  placeholder="Ej. Sueldo, propina o bono"
                  value={incomeSource}
                  onChange={(e) => setIncomeSource(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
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
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2 pl-9 pr-3 font-mono text-sm text-white placeholder:text-zinc-500 tabular-nums focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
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
                  className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none"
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

      {/* Tabla de gastos con filtro por mes, rama principal y búsqueda */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="flex flex-col gap-4 border-b border-zinc-800 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Gastos registrados
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Mostrando{' '}
              <span className="font-mono font-medium text-zinc-200 tabular-nums">
                {filteredExpenses.length}
              </span>{' '}
              {filteredExpenses.length === 1 ? 'registro' : 'registros'} · Total:{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatSoles(filteredExpensesTotal)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filtrar por mes"
              value={monthFilter}
              onChange={(e) =>
                setMonthFilter(
                  e.target.value === 'todos' ? 'todos' : Number(e.target.value)
                )
              }
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="todos">Todos los meses</option>
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx}>
                  {m}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar gasto..."
                aria-label="Buscar gasto"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-1.5 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:w-44"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-900 p-1">
              <button
                type="button"
                onClick={() => setBranchFilter('todas')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  branchFilter === 'todas'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Todas
              </button>
              {levelOneBranches.map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setBranchFilter(branch.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    branchFilter === branch.id
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {branch.name.replace('Gastos ', '')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-200">
              No hay gastos registrados para este filtro
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Registra un gasto o selecciona otro mes para consultar el historial.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-3">Concepto</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3">Mes</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3 text-right">Monto</th>
                  <th className="px-6 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-zinc-900/50">
                    <td className="px-6 py-3 font-medium text-zinc-100">
                      {exp.description}
                    </td>
                    <td className="px-6 py-3 text-zinc-400">
                      {getCategoryName(categories, exp.categoryId)}
                    </td>
                    <td className="px-6 py-3 text-xs text-zinc-400">
                      {MONTHS[exp.month] ?? '-'}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ingresos registrados */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="border-b border-zinc-800 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-white">
            Ingresos registrados
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Total en vista:{' '}
            <span className="font-mono font-semibold text-emerald-400 tabular-nums">
              {formatSoles(filteredIncomesTotal)}
            </span>
          </p>
        </div>

        {filteredIncomes.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-zinc-400">
            No hay ingresos registrados para el mes seleccionado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-3">Concepto</th>
                  <th className="px-6 py-3">Mes</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3 text-right">Monto</th>
                  <th className="px-6 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {filteredIncomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-zinc-900/50">
                    <td className="px-6 py-3 font-medium text-zinc-100">
                      {inc.source}
                    </td>
                    <td className="px-6 py-3 text-xs text-zinc-400">
                      {MONTHS[inc.month] ?? '-'}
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
