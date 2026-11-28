import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { MONTHS, calculateCategoryMonthTotal } from '../data/manualData';
import { CategoryNode, Expense, IncomeEntry } from '../types/finance';
import { formatSoles, generateTextBars } from '../utils/format';

interface TextGraphViewProps {
  categories: CategoryNode[];
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
  monthlyBudgets: Record<number, number>;
  incomes: IncomeEntry[];
  expenses: Expense[];
}

const GemStrip: React.FC<{
  count: number;
  truncated: boolean;
  total: number;
  amount: number;
  emptyLabel?: string;
}> = ({ count, truncated, total, amount, emptyLabel = '(0 gemas)' }) => (
  <div className="flex flex-wrap items-center gap-1">
    {count > 0 ? (
      Array.from({ length: count }).map((_, idx) => (
        <img
          key={idx}
          src="/assets/aistudio/image_7741f172.png"
          alt="Gema"
          className="h-4 w-4 shrink-0 object-contain"
        />
      ))
    ) : (
      <span className="text-zinc-600">{emptyLabel}</span>
    )}
    {truncated && (
      <span className="ml-1 text-zinc-400">... ({total} gemas)</span>
    )}
    <span className="ml-2 font-semibold text-white tabular-nums">
      {formatSoles(amount)}
    </span>
  </div>
);

export const TextGraphView: React.FC<TextGraphViewProps> = ({
  categories,
  selectedMonth,
  onSelectMonth,
  monthlyBudgets,
  incomes,
  expenses,
}) => {
  const [unitStep, setUnitStep] = useState<number>(20);
  const [copied, setCopied] = useState(false);

  const budget = monthlyBudgets[selectedMonth] ?? 0;
  const totalIncome = incomes
    .filter((i) => i.month === selectedMonth)
    .reduce((acc, i) => acc + i.amount, 0);
  const totalExpenses = expenses
    .filter((e) => e.month === selectedMonth)
    .reduce((acc, e) => acc + e.amount, 0);
  const balance = totalIncome - totalExpenses;

  const incomeBars = generateTextBars(totalIncome, unitStep, 160);
  const budgetBars = generateTextBars(budget, unitStep, 160);
  const expenseBars = generateTextBars(totalExpenses, unitStep, 160);

  const branchRows = categories
    .filter((c) => c.parentId === 0)
    .sort((a, b) => a.id - b.id)
    .map((branch) => {
      const sum = calculateCategoryMonthTotal(
        categories,
        expenses,
        branch.id,
        selectedMonth
      );
      return {
        ...branch,
        sum,
        bars: generateTextBars(sum, unitStep, 120),
      };
    });

  const plainTextReport = [
    `========== RESUMEN (${MONTHS[selectedMonth]}) ==========`,
    `Ingreso mensual: ${formatSoles(totalIncome)}`,
    `Presupuesto:     ${formatSoles(budget)}`,
    `Total gastos:    ${formatSoles(totalExpenses)}`,
    `Saldo:           ${formatSoles(balance)}`,
    '',
    `--- GRAFICO DE TEXTO (cada gema = S/ ${unitStep}) ---`,
    `Ingresos:    ${'◆'.repeat(Math.min(incomeBars.totalBars, 200))} ${formatSoles(
      totalIncome
    )} (${incomeBars.totalBars} gemas)`,
    `Presupuesto: ${'◆'.repeat(Math.min(budgetBars.totalBars, 200))} ${formatSoles(
      budget
    )} (${budgetBars.totalBars} gemas)`,
    `Gastos:      ${'◆'.repeat(Math.min(expenseBars.totalBars, 200))} ${formatSoles(
      totalExpenses
    )} (${expenseBars.totalBars} gemas)`,
    '',
    '--- DESGLOSE POR RAMA PRINCIPAL ---',
    ...branchRows.map(
      (c) =>
        `${c.name}: ${'◆'.repeat(Math.min(c.bars.totalBars, 120))} ${formatSoles(
          c.sum
        )}`
    ),
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainTextReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const maxComparison = Math.max(totalIncome, budget, totalExpenses, 1);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Gráfico de texto (gemas) — {MONTHS[selectedMonth]}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
              <span>Cada gema</span>
              <img
                src="/assets/aistudio/image_7741f172.png"
                alt="Gema"
                className="inline-block h-4 w-4 object-contain"
              />
              <span>equivale por defecto a</span>
              <span className="font-mono font-semibold text-zinc-200">
                S/ 20
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Mes del gráfico"
              value={selectedMonth}
              onChange={(e) => onSelectMonth(Number(e.target.value))}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white focus:border-emerald-500 focus:outline-none"
            >
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx}>
                  {m}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 p-1">
              {[10, 20, 50].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setUnitStep(step)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    unitStep === step
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <img
                    src="/assets/aistudio/image_7741f172.png"
                    alt="Gema"
                    className="h-3.5 w-3.5 object-contain"
                  />
                  <span>= S/ {step}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar reporte</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-zinc-800 bg-black p-5 font-mono text-xs leading-6 text-zinc-100 sm:text-sm">
          <p className="text-zinc-500">
            --- GRAFICO DE TEXTO (cada gema = S/ {unitStep}) ---
          </p>

          <div className="mt-4 space-y-3.5">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
              <span className="w-40 shrink-0 text-emerald-400">Ingresos:</span>
              <div className="min-w-0 flex-1">
                <GemStrip
                  count={incomeBars.renderedBars.length}
                  truncated={incomeBars.truncated}
                  total={incomeBars.totalBars}
                  amount={totalIncome}
                  emptyLabel="(sin gemas)"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
              <span className="w-40 shrink-0 text-sky-400">Presupuesto:</span>
              <div className="min-w-0 flex-1">
                <GemStrip
                  count={budgetBars.renderedBars.length}
                  truncated={budgetBars.truncated}
                  total={budgetBars.totalBars}
                  amount={budget}
                  emptyLabel="(sin gemas)"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
              <span className="w-40 shrink-0 text-amber-400">Gastos:</span>
              <div className="min-w-0 flex-1">
                <GemStrip
                  count={expenseBars.renderedBars.length}
                  truncated={expenseBars.truncated}
                  total={expenseBars.totalBars}
                  amount={totalExpenses}
                  emptyLabel="(sin gemas)"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-zinc-800 pt-4">
            <p className="text-zinc-500">--- DESGLOSE POR RAMA DEL ARBOL ---</p>
            <div className="mt-3 space-y-3">
              {branchRows.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3"
                >
                  <span className="w-40 shrink-0 truncate text-zinc-300">
                    {branch.id}. {branch.name}:
                  </span>
                  <div className="min-w-0 flex-1">
                    <GemStrip
                      count={branch.bars.renderedBars.length}
                      truncated={branch.bars.truncated}
                      total={branch.bars.totalBars}
                      amount={branch.sum}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Comparativa gráfica proporcional */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="font-display text-base font-semibold text-white">
          Comparativa proporcional ({MONTHS[selectedMonth]})
        </h2>
        <p className="mt-0.5 text-xs text-zinc-400">
          Relación visual entre ingreso disponible, tope presupuestario y gasto real
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <div className="flex justify-between text-sm">
              <span className="font-medium text-zinc-300">Ingreso mensual total</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatSoles(totalIncome)}
              </span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-zinc-900">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${(totalIncome / maxComparison) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm">
              <span className="font-medium text-zinc-300">Presupuesto límite</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatSoles(budget)}
              </span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-zinc-900">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-200"
                style={{ width: `${(budget / maxComparison) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm">
              <span className="font-medium text-zinc-300">Total gastos acumulados</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  budget > 0 && totalExpenses > budget
                    ? 'text-red-400'
                    : 'text-white'
                }`}
              >
                {formatSoles(totalExpenses)}
              </span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-zinc-900">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  budget > 0 && totalExpenses > budget
                    ? 'bg-red-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${(totalExpenses / maxComparison) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
