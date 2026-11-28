import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MONTHS } from '../data/manualData';
import { Expense, IncomeEntry } from '../types/finance';
import { formatSoles } from '../utils/format';

interface AnnualHistoryViewProps {
  incomes: IncomeEntry[];
  expenses: Expense[];
  selectedMonth: number;
  onInspectMonth: (month: number) => void;
}

export const AnnualHistoryView: React.FC<AnnualHistoryViewProps> = ({
  incomes,
  expenses,
  selectedMonth,
  onInspectMonth,
}) => {
  const rows = MONTHS.map((monthName, monthIndex) => {
    const monthIncomes = incomes
      .filter((i) => i.month === monthIndex)
      .reduce((acc, i) => acc + i.amount, 0);
    const monthExpenses = expenses
      .filter((e) => e.month === monthIndex)
      .reduce((acc, e) => acc + e.amount, 0);
    const balance = monthIncomes - monthExpenses;
    return {
      monthIndex,
      monthName,
      monthIncomes,
      monthExpenses,
      balance,
    };
  });

  const totalIncomes = rows.reduce((acc, r) => acc + r.monthIncomes, 0);
  const totalExpenses = rows.reduce((acc, r) => acc + r.monthExpenses, 0);
  const totalBalance = totalIncomes - totalExpenses;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">
            Ingresos acumulados del año
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {formatSoles(totalIncomes)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">
            Gastos acumulados del año
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {formatSoles(totalExpenses)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">Saldo anual neto</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
              totalBalance < 0 ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {formatSoles(totalBalance)}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="border-b border-zinc-800 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-white">
            Historial anual (Enero – Diciembre)
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Haz clic en cualquier mes para ver su resumen financiero detallado
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                <th className="px-6 py-3">Mes</th>
                <th className="px-6 py-3 text-right">Ingresos</th>
                <th className="px-6 py-3 text-right">Gastos</th>
                <th className="px-6 py-3 text-right">Saldo</th>
                <th className="px-6 py-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {rows.map((row) => {
                const isSelected = row.monthIndex === selectedMonth;
                const hasActivity =
                  row.monthIncomes > 0 || row.monthExpenses > 0;
                return (
                  <tr
                    key={row.monthName}
                    className={`transition-colors hover:bg-zinc-900/60 ${
                      isSelected ? 'bg-zinc-900/40' : ''
                    }`}
                  >
                    <td className="px-6 py-3 font-medium text-zinc-100">
                      {row.monthIndex + 1}. {row.monthName}
                    </td>
                    <td
                      className={`px-6 py-3 text-right font-mono tabular-nums ${
                        row.monthIncomes > 0 ? 'text-zinc-100' : 'text-zinc-600'
                      }`}
                    >
                      {formatSoles(row.monthIncomes)}
                    </td>
                    <td
                      className={`px-6 py-3 text-right font-mono tabular-nums ${
                        row.monthExpenses > 0 ? 'text-zinc-100' : 'text-zinc-600'
                      }`}
                    >
                      {formatSoles(row.monthExpenses)}
                    </td>
                    <td
                      className={`px-6 py-3 text-right font-mono font-medium tabular-nums ${
                        !hasActivity
                          ? 'text-zinc-600'
                          : row.balance < 0
                            ? 'text-red-400'
                            : 'text-emerald-400'
                      }`}
                    >
                      {formatSoles(row.balance)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onInspectMonth(row.monthIndex)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:underline whitespace-nowrap"
                      >
                        <span>Ver mes</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-zinc-700 bg-zinc-900/70 font-semibold">
                <td className="px-6 py-3.5 text-white">TOTAL ANUAL</td>
                <td className="px-6 py-3.5 text-right font-mono text-white tabular-nums">
                  {formatSoles(totalIncomes)}
                </td>
                <td className="px-6 py-3.5 text-right font-mono text-white tabular-nums">
                  {formatSoles(totalExpenses)}
                </td>
                <td
                  className={`px-6 py-3.5 text-right font-mono tabular-nums ${
                    totalBalance < 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {formatSoles(totalBalance)}
                </td>
                <td className="px-6 py-3.5" />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
