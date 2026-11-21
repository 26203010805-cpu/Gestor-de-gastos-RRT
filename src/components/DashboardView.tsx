import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Pencil,
  ShieldAlert,
  Utensils,
  Bus,
  Gamepad2,
  Package,
} from 'lucide-react';
import { CATEGORIES, getCategoryMeta } from '../data/manualData';
import { CategoryId, Expense, IncomeEntry, NavSection } from '../types/finance';
import {
  formatShortDate,
  formatSoles,
  generateTextBars,
  parseNonNegativeAmount,
} from '../utils/format';

interface DashboardViewProps {
  monthlyBaseIncome: number;
  extraIncomes: IncomeEntry[];
  budget: number;
  expenses: Expense[];
  onUpdateConfig: (nextIncome: number, nextBudget: number) => void;
  onNavigate: (section: NavSection) => void;
  onOpenExpenseModal: () => void;
}

const CATEGORY_ICON: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  comida: Utensils,
  transporte: Bus,
  ocio: Gamepad2,
  otros: Package,
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  monthlyBaseIncome,
  extraIncomes,
  budget,
  expenses,
  onUpdateConfig,
  onNavigate,
  onOpenExpenseModal,
}) => {
  const [editingConfig, setEditingConfig] = useState(false);
  const [incomeDraft, setIncomeDraft] = useState(String(monthlyBaseIncome));
  const [budgetDraft, setBudgetDraft] = useState(String(budget));
  const [configError, setConfigError] = useState<string | null>(null);

  const extraIncomeTotal = extraIncomes.reduce((acc, item) => acc + item.amount, 0);
  const totalIncome = monthlyBaseIncome + extraIncomeTotal;
  const totalExpenses = expenses.reduce((acc, item) => acc + item.amount, 0);
  const balance = totalIncome - totalExpenses;

  const isOverBudget = budget > 0 && totalExpenses > budget;
  const budgetRatio = budget > 0 ? totalExpenses / budget : 0;
  const isNearBudget = budget > 0 && !isOverBudget && budgetRatio >= 0.8;
  const overAmount = Math.max(0, totalExpenses - budget);

  const categoryTotals = CATEGORIES.map((cat) => {
    const sum = expenses
      .filter((e) => e.category === cat.id)
      .reduce((acc, e) => acc + e.amount, 0);
    const count = expenses.filter((e) => e.category === cat.id).length;
    const share = totalExpenses > 0 ? (sum / totalExpenses) * 100 : 0;
    return { ...cat, sum, count, share };
  });

  const incomeBars = generateTextBars(totalIncome, 20, 65);
  const expenseBars = generateTextBars(totalExpenses, 20, 65);

  const recentExpenses = [...expenses]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  const startEditing = () => {
    setIncomeDraft(String(monthlyBaseIncome));
    setBudgetDraft(String(budget));
    setConfigError(null);
    setEditingConfig(true);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const incVal = parseNonNegativeAmount(incomeDraft);
    const budVal = parseNonNegativeAmount(budgetDraft);
    if (!incVal.valid || incVal.value === undefined) {
      setConfigError(incVal.error ?? 'Ingreso mensual inválido.');
      return;
    }
    if (!budVal.valid || budVal.value === undefined) {
      setConfigError(budVal.error ?? 'Presupuesto mensual inválido.');
      return;
    }
    onUpdateConfig(incVal.value, budVal.value);
    setEditingConfig(false);
    setConfigError(null);
  };

  return (
    <div className="space-y-6">
      {/* Alerta de presupuesto + Imagen lateral */}
      <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          {budget <= 0 ? (
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Configura tu ingreso y presupuesto mensual para activar el control
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-400">
                    Define el tope máximo de gastos del mes para recibir alertas automáticas.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={startEditing}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
              >
                Configurar parámetros
              </button>
            </div>
          ) : isOverBudget ? (
            <div
              className="flex flex-col justify-between gap-4 rounded-xl border border-red-900/70 bg-red-950/40 px-5 py-4 sm:flex-row sm:items-center"
              role="alert"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                <div>
                  <p className="text-sm font-semibold text-red-200">
                    Alerta: Has superado tu presupuesto mensual
                  </p>
                  <p className="mt-0.5 text-sm text-red-300">
                    Te pasaste por{' '}
                    <span className="font-mono font-semibold text-red-100 tabular-nums">
                      {formatSoles(overAmount)}
                    </span>{' '}
                    respecto a tu límite establecido de{' '}
                    <span className="font-mono tabular-nums">{formatSoles(budget)}</span>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={startEditing}
                className="rounded-lg border border-red-800 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-red-200 hover:bg-red-950/60 whitespace-nowrap shrink-0"
              >
                Ajustar presupuesto
              </button>
            </div>
          ) : isNearBudget ? (
            <div
              className="flex flex-col justify-between gap-4 rounded-xl border border-amber-900/70 bg-amber-950/40 px-5 py-4 sm:flex-row sm:items-center"
              role="status"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-semibold text-amber-200">
                    Aviso: Te estás acercando al límite de tu presupuesto (
                    <span className="font-mono tabular-nums">
                      {Math.round(budgetRatio * 100)}%
                    </span>{' '}
                    utilizado)
                  </p>
                  <p className="mt-0.5 text-sm text-amber-300">
                    Te quedan{' '}
                    <span className="font-mono font-semibold text-amber-100 tabular-nums">
                      {formatSoles(budget - totalExpenses)}
                    </span>{' '}
                    disponibles antes de superar tu tope mensual.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('movimientos')}
                className="rounded-lg border border-amber-800 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-950/60 whitespace-nowrap shrink-0"
              >
                Revisar gastos
              </button>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-900/70 bg-emerald-950/35 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-emerald-200">
                    Estás dentro de tu presupuesto
                  </p>
                  <p className="mt-0.5 text-sm text-emerald-300/90">
                    Has consumido{' '}
                    <span className="font-mono font-semibold text-emerald-100 tabular-nums">
                      {Math.round(budgetRatio * 100)}%
                    </span>{' '}
                    de tu tope mensual. Margen disponible:{' '}
                    <span className="font-mono font-semibold text-emerald-100 tabular-nums">
                      {formatSoles(budget - totalExpenses)}
                    </span>
                    .
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800 bg-zinc-950 px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-950/70 whitespace-nowrap shrink-0"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar ingreso / presupuesto
              </button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-center self-center overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-2 sm:self-stretch">
          <img
            src="/assets/aistudio/image_00f1e41b.png"
            alt="Estado de presupuesto GPA"
            className="h-20 w-20 scale-150 object-contain"
          />
        </div>
      </div>

      {/* Editor en línea de parámetros iniciales */}
      {editingConfig && (
        <form
          onSubmit={handleSaveConfig}
          className="rounded-xl border border-zinc-800 bg-zinc-950 p-5"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="font-display text-base font-semibold text-white">
              Parámetros iniciales del mes
            </h2>
            <span className="text-xs text-zinc-400">
              Variables base: ingreso y presupuesto
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-ingreso"
                className="block text-sm font-medium text-zinc-300"
              >
                Ingreso mensual base (S/)
              </label>
              <input
                id="edit-ingreso"
                type="text"
                inputMode="decimal"
                value={incomeDraft}
                onChange={(e) => {
                  setIncomeDraft(e.target.value);
                  if (configError) setConfigError(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="edit-presupuesto"
                className="block text-sm font-medium text-zinc-300"
              >
                Presupuesto máximo de gastos (S/)
              </label>
              <input
                id="edit-presupuesto"
                type="text"
                inputMode="decimal"
                value={budgetDraft}
                onChange={(e) => {
                  setBudgetDraft(e.target.value);
                  if (configError) setConfigError(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {configError && (
            <p className="mt-3 text-xs font-medium text-red-400" role="alert">
              {configError}
            </p>
          )}

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingConfig(false)}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      )}

      {/* Tira KPI de 4 columnas */}
      <section
        aria-label="Resumen financiero mensual"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-zinc-400">Ingreso mensual</p>
            <button
              type="button"
              onClick={startEditing}
              className="text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              Editar
            </button>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-white tabular-nums">
            {formatSoles(totalIncome)}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            Base {formatSoles(monthlyBaseIncome)}
            {extraIncomes.length > 0 && ` · +${formatSoles(extraIncomeTotal)} extras`}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-zinc-400">Presupuesto límite</p>
            <button
              type="button"
              onClick={startEditing}
              className="text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              Ajustar
            </button>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-white tabular-nums">
            {formatSoles(budget)}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            {budget > 0
              ? `${Math.round(budgetRatio * 100)}% consumido del tope`
              : 'Sin tope definido'}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">Total gastos</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              isOverBudget ? 'text-red-400' : 'text-white'
            }`}
          >
            {formatSoles(totalExpenses)}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            {expenses.length}{' '}
            {expenses.length === 1 ? 'gasto registrado' : 'gastos registrados'}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">Saldo disponible</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              balance < 0 ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {formatSoles(balance)}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            Ingreso menos gastos acumulados
          </p>
        </div>
      </section>

      {/* Fila intermedia: Desglose por Categoría + Gráfico de Texto */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Gasto por categoría
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Distribución en Comida, Transporte, Ocio y Otros
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('movimientos')}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              Ver todo
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {categoryTotals.map((cat) => {
              const Icon = CATEGORY_ICON[cat.id];
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0 text-zinc-400" />
                      <span className="font-medium text-zinc-200 truncate">
                        {cat.code}. {cat.label}
                      </span>
                      <span className="text-xs text-zinc-500">
                        · {cat.count} {cat.count === 1 ? 'mov.' : 'movs.'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                      <span className="text-xs text-zinc-400">
                        {Math.round(cat.share)}%
                      </span>
                      <span className="font-semibold text-white">
                        {formatSoles(cat.sum)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-900">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${cat.barColor}`}
                      style={{ width: `${Math.min(100, cat.share)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Vista previa del Gráfico de Texto */}
        <section className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Gráfico de texto
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400">
                  <span>Cada gema</span>
                  <img
                    src="/assets/aistudio/image_7741f172.png"
                    alt="Gema"
                    className="inline-block h-3.5 w-3.5 object-contain"
                  />
                  <span>equivale a S/ 20</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('graficos')}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap shrink-0"
              >
                Ampliar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-zinc-800 bg-black p-4 font-mono text-xs leading-relaxed text-zinc-100">
              <p className="text-zinc-500">--- GRAFICO DE TEXTO ---</p>
              <div className="mt-3 space-y-3">
                <div>
                  <span className="text-emerald-400">Ingresos: </span>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    {incomeBars.renderedBars.length > 0 ? (
                      Array.from({ length: incomeBars.renderedBars.length }).map(
                        (_, idx) => (
                          <img
                            key={`inc-gem-${idx}`}
                            src="/assets/aistudio/image_7741f172.png"
                            alt="Gema S/ 20"
                            className="h-4 w-4 object-contain"
                          />
                        )
                      )
                    ) : (
                      <span className="text-zinc-500">(0 gemas)</span>
                    )}
                    {incomeBars.truncated && (
                      <span className="text-zinc-400">
                        ... ({incomeBars.totalBars} gemas)
                      </span>
                    )}
                    <span className="ml-1.5 text-white tabular-nums">
                      {formatSoles(totalIncome)}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-amber-400">Gastos:   </span>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    {expenseBars.renderedBars.length > 0 ? (
                      Array.from({ length: expenseBars.renderedBars.length }).map(
                        (_, idx) => (
                          <img
                            key={`exp-gem-${idx}`}
                            src="/assets/aistudio/image_7741f172.png"
                            alt="Gema S/ 20"
                            className="h-4 w-4 object-contain"
                          />
                        )
                      )
                    ) : (
                      <span className="text-zinc-500">(0 gemas)</span>
                    )}
                    {expenseBars.truncated && (
                      <span className="text-zinc-400">
                        ... ({expenseBars.totalBars} gemas)
                      </span>
                    )}
                    <span className="ml-1.5 text-white tabular-nums">
                      {formatSoles(totalExpenses)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4 text-xs text-zinc-400">
            <span>
              Total: {incomeBars.totalBars} gemas de ingreso · {expenseBars.totalBars}{' '}
              de gasto
            </span>
            <button
              type="button"
              onClick={() => onNavigate('consola')}
              className="font-medium text-zinc-200 hover:text-emerald-400 whitespace-nowrap shrink-0"
            >
              Probar en Consola C++
            </button>
          </div>
        </section>
      </div>

      {/* Últimos movimientos */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Últimos gastos registrados
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Movimientos recientes ordenados del más actual al anterior
            </p>
          </div>
          {expenses.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('movimientos')}
              className="text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              Administrar movimientos
            </button>
          )}
        </div>

        {recentExpenses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-200">
              Aún no has registrado gastos este mes
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Registra tu primer gasto en Comida, Transporte, Ocio u Otros para ver el
              desglose y las alertas de presupuesto.
            </p>
            <button
              type="button"
              onClick={onOpenExpenseModal}
              className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap"
            >
              Registrar primer gasto
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-3">Descripción</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {recentExpenses.map((expense) => {
                  const meta = getCategoryMeta(expense.category);
                  return (
                    <tr key={expense.id} className="hover:bg-zinc-900/50">
                      <td className="px-6 py-3 font-medium text-zinc-100">
                        {expense.description}
                      </td>
                      <td className="px-6 py-3 text-zinc-400">
                        {meta.code}. {meta.label}
                      </td>
                      <td className="px-6 py-3 font-mono text-xs text-zinc-400 tabular-nums">
                        {formatShortDate(expense.date)}
                      </td>
                      <td className="px-6 py-3 text-right font-mono font-medium text-white tabular-nums">
                        {formatSoles(expense.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
