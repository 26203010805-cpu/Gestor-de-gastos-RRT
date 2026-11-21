/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { ConsoleSimulatorView } from './components/ConsoleSimulatorView';
import { DashboardView } from './components/DashboardView';
import { ExpenseModal } from './components/ExpenseModal';
import { ManualSupportView } from './components/ManualSupportView';
import { MovementsView } from './components/MovementsView';
import { Sidebar } from './components/Sidebar';
import { TextGraphView } from './components/TextGraphView';
import { EMPTY_STATE, INITIAL_SAMPLE_STATE } from './data/manualData';
import {
  CategoryId,
  Expense,
  FinanceState,
  IncomeEntry,
  NavSection,
  UsabilityFeedback,
} from './types/finance';

const STORAGE_KEY = 'gpa_state_v1';
const LEGACY_STORAGE_KEY = 'vilagastos_state_v1';

const SECTION_TITLES: Record<NavSection, string> = {
  resumen: 'Resumen Mensual',
  movimientos: 'Ingresos y Gastos',
  graficos: 'Gráfico de Texto',
  consola: 'Consola C++',
  manual: 'Manual y Respaldo',
};

function loadInitialState(): FinanceState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return INITIAL_SAMPLE_STATE;
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    if (
      typeof parsed.monthlyBaseIncome === 'number' &&
      typeof parsed.budget === 'number' &&
      Array.isArray(parsed.expenses)
    ) {
      return {
        monthlyBaseIncome: parsed.monthlyBaseIncome,
        extraIncomes: Array.isArray(parsed.extraIncomes)
          ? parsed.extraIncomes
          : [],
        budget: parsed.budget,
        expenses: parsed.expenses,
        feedback: parsed.feedback ?? null,
      };
    }
    return INITIAL_SAMPLE_STATE;
  } catch {
    return INITIAL_SAMPLE_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<FinanceState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<NavSection>('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
  }, [state]);

  const handleToggleMenu = () => {
    if (window.innerWidth >= 1024) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setMobileMenuOpen((prev) => !prev);
    }
  };

  const handleUpdateConfig = (nextIncome: number, nextBudget: number) => {
    setState((prev) => ({
      ...prev,
      monthlyBaseIncome: nextIncome,
      budget: nextBudget,
    }));
  };

  const handleAddExpense = (data: {
    category: CategoryId;
    amount: number;
    description: string;
    date: string;
  }) => {
    const entry: Expense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category: data.category,
      amount: data.amount,
      description: data.description,
      date: data.date,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      expenses: [entry, ...prev.expenses],
    }));
  };

  const handleDeleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((item) => item.id !== id),
    }));
  };

  const handleAddExtraIncome = (data: {
    source: string;
    amount: number;
    date: string;
  }) => {
    const entry: IncomeEntry = {
      id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      source: data.source,
      amount: data.amount,
      date: data.date,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      extraIncomes: [entry, ...prev.extraIncomes],
    }));
  };

  const handleDeleteExtraIncome = (id: string) => {
    setState((prev) => ({
      ...prev,
      extraIncomes: prev.extraIncomes.filter((item) => item.id !== id),
    }));
  };

  const handleApplyConsoleSession = (data: {
    income: number;
    budget: number;
    expenses: Expense[];
  }) => {
    setState((prev) => ({
      ...prev,
      monthlyBaseIncome: data.income,
      extraIncomes: [],
      budget: data.budget,
      expenses: data.expenses,
    }));
    setActiveSection('resumen');
  };

  const handleSaveFeedback = (feedback: UsabilityFeedback) => {
    setState((prev) => ({
      ...prev,
      feedback,
    }));
  };

  return (
    <div className="flex min-h-screen bg-black text-zinc-100">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        desktopOpen={desktopSidebarOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleToggleMenu}
              className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              aria-label="Alternar menú de navegación"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Ruta actual" className="flex items-center gap-2.5 text-sm min-w-0">
              <span className="flex h-7 w-9 shrink-0 items-center justify-center rounded-md bg-white p-0.5">
                <img
                  src="/assets/aistudio/image_87a5e2d9.png"
                  alt="Logo GPA"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="font-display font-bold text-white whitespace-nowrap shrink-0">
                GPA
              </span>
              <span className="text-xs sm:text-sm text-zinc-400 truncate">
                RRT-Incorporation
              </span>
              <span className="hidden text-zinc-700 md:inline" aria-hidden="true">
                /
              </span>
              <h1 className="hidden font-display font-medium text-zinc-300 truncate md:block">
                {SECTION_TITLES[activeSection]}
              </h1>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => setExpenseModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <Plus className="h-4 w-4" />
            <span>Registrar gasto</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeSection === 'resumen' && (
            <DashboardView
              monthlyBaseIncome={state.monthlyBaseIncome}
              extraIncomes={state.extraIncomes}
              budget={state.budget}
              expenses={state.expenses}
              onUpdateConfig={handleUpdateConfig}
              onNavigate={setActiveSection}
              onOpenExpenseModal={() => setExpenseModalOpen(true)}
            />
          )}

          {activeSection === 'movimientos' && (
            <MovementsView
              monthlyBaseIncome={state.monthlyBaseIncome}
              extraIncomes={state.extraIncomes}
              expenses={state.expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              onAddExtraIncome={handleAddExtraIncome}
              onDeleteExtraIncome={handleDeleteExtraIncome}
              onUpdateBaseIncome={(amount) =>
                setState((prev) => ({ ...prev, monthlyBaseIncome: amount }))
              }
            />
          )}

          {activeSection === 'graficos' && (
            <TextGraphView
              monthlyBaseIncome={state.monthlyBaseIncome}
              extraIncomes={state.extraIncomes}
              budget={state.budget}
              expenses={state.expenses}
            />
          )}

          {activeSection === 'consola' && (
            <ConsoleSimulatorView
              onApplySessionToApp={handleApplyConsoleSession}
            />
          )}

          {activeSection === 'manual' && (
            <ManualSupportView
              state={state}
              onImportState={(imported) => setState(imported)}
              onResetSample={() => setState(INITIAL_SAMPLE_STATE)}
              onResetEmpty={() => setState(EMPTY_STATE)}
              onSaveFeedback={handleSaveFeedback}
            />
          )}
        </main>
      </div>

      <ExpenseModal
        isOpen={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onAddExpense={handleAddExpense}
      />
    </div>
  );
}
