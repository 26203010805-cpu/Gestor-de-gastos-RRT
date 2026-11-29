/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { AnnualHistoryView } from './components/AnnualHistoryView';
import { CategoryTreeView } from './components/CategoryTreeView';
import { ConsoleSimulatorView } from './components/ConsoleSimulatorView';
import { DashboardView } from './components/DashboardView';
import { ExpenseModal } from './components/ExpenseModal';
import { ManualSupportView } from './components/ManualSupportView';
import { MovementsView } from './components/MovementsView';
import { Sidebar } from './components/Sidebar';
import { TextGraphView } from './components/TextGraphView';
import {
  EMPTY_STATE,
  INITIAL_CATEGORIES,
  INITIAL_SAMPLE_STATE,
} from './data/manualData';
import {
  CategoryNode,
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
  arbol: 'Árbol de Categorías',
  anual: 'Historial Anual',
  graficos: 'Gráfico de Texto',
  consola: 'Consola C++',
  manual: 'Manual y Respaldo',
};

const LEGACY_CATEGORY_MAP: Record<string, number> = {
  comida: 5,
  transporte: 6,
  ocio: 15,
  otros: 4,
};

function loadInitialState(): FinanceState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return INITIAL_SAMPLE_STATE;

    const parsed = JSON.parse(raw) as Record<string, unknown>;

    // Formato jerárquico actual
    if (
      Array.isArray(parsed.categories) &&
      Array.isArray(parsed.expenses) &&
      typeof parsed.selectedMonth === 'number'
    ) {
      return {
        categories:
          parsed.categories.length > 0
            ? (parsed.categories as CategoryNode[])
            : INITIAL_CATEGORIES,
        monthlyBudgets:
          parsed.monthlyBudgets && typeof parsed.monthlyBudgets === 'object'
            ? (parsed.monthlyBudgets as Record<number, number>)
            : {},
        selectedMonth:
          parsed.selectedMonth >= 0 && parsed.selectedMonth <= 11
            ? parsed.selectedMonth
            : 10,
        extraIncomes: Array.isArray(parsed.extraIncomes)
          ? (parsed.extraIncomes as IncomeEntry[])
          : [],
        expenses: parsed.expenses as Expense[],
        feedback: (parsed.feedback as UsabilityFeedback | null) ?? null,
      };
    }

    // Migración automática desde el formato anterior (mensual único)
    if (
      typeof parsed.monthlyBaseIncome === 'number' &&
      Array.isArray(parsed.expenses)
    ) {
      const defaultMonth = 10; // Noviembre
      const migratedIncomes: IncomeEntry[] = [];
      if (parsed.monthlyBaseIncome > 0) {
        migratedIncomes.push({
          id: 'migrated-base-inc',
          source: 'Ingreso mensual base',
          amount: parsed.monthlyBaseIncome,
          month: defaultMonth,
          date: new Date().toISOString().slice(0, 10),
          createdAt: Date.now(),
        });
      }
      if (Array.isArray(parsed.extraIncomes)) {
        for (const inc of parsed.extraIncomes as Array<
          Partial<IncomeEntry>
        >) {
          if (typeof inc.amount === 'number' && typeof inc.source === 'string') {
            migratedIncomes.push({
              id: inc.id ?? `inc-mig-${Math.random().toString(36).slice(2, 7)}`,
              source: inc.source,
              amount: inc.amount,
              month: typeof inc.month === 'number' ? inc.month : defaultMonth,
              date: inc.date ?? new Date().toISOString().slice(0, 10),
              createdAt: inc.createdAt ?? Date.now(),
            });
          }
        }
      }

      const migratedExpenses: Expense[] = (
        parsed.expenses as Array<
          Partial<Expense> & { category?: string }
        >
      ).map((exp, idx) => ({
        id: exp.id ?? `exp-mig-${idx}`,
        categoryId:
          typeof exp.categoryId === 'number'
            ? exp.categoryId
            : (LEGACY_CATEGORY_MAP[exp.category ?? 'otros'] ?? 4),
        amount: typeof exp.amount === 'number' ? exp.amount : 0,
        description: exp.description ?? 'Gasto registrado',
        month: typeof exp.month === 'number' ? exp.month : defaultMonth,
        date: exp.date ?? new Date().toISOString().slice(0, 10),
        createdAt: exp.createdAt ?? Date.now(),
      }));

      return {
        categories: INITIAL_CATEGORIES,
        monthlyBudgets:
          typeof parsed.budget === 'number'
            ? { [defaultMonth]: parsed.budget }
            : {},
        selectedMonth: defaultMonth,
        extraIncomes: migratedIncomes,
        expenses: migratedExpenses,
        feedback: (parsed.feedback as UsabilityFeedback | null) ?? null,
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

  const handleSelectMonth = (month: number) => {
    setState((prev) => ({
      ...prev,
      selectedMonth: month,
    }));
  };

  const handleUpdateMonthBudget = (month: number, nextBudget: number) => {
    setState((prev) => ({
      ...prev,
      monthlyBudgets: {
        ...prev.monthlyBudgets,
        [month]: nextBudget,
      },
    }));
  };

  const handleAddCategory = (parentId: number, name: string) => {
    setState((prev) => {
      const nextId =
        prev.categories.reduce((max, c) => Math.max(max, c.id), 0) + 1;
      return {
        ...prev,
        categories: [
          ...prev.categories,
          { id: nextId, name, parentId },
        ],
      };
    });
  };

  const handleUpdateCategory = (
    id: number,
    name: string,
    parentId: number | null
  ) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) => {
        if (cat.id !== id) return cat;
        return {
          ...cat,
          name,
          parentId: id === 0 ? null : parentId,
        };
      }),
    }));
  };

  const handleDeleteCategory = (id: number) => {
    if (id === 0) return;
    setState((prev) => {
      const target = prev.categories.find((c) => c.id === id);
      if (!target) return prev;

      const parentForChildren = target.parentId ?? 0;
      const remainingCategories = prev.categories
        .filter((c) => c.id !== id)
        .map((c) =>
          c.parentId === id ? { ...c, parentId: parentForChildren } : c
        );

      const fallbackExpenseCategory =
        target.parentId !== null && target.parentId !== 0
          ? target.parentId
          : (remainingCategories.find((c) => c.id === 4)?.id ??
              remainingCategories.find((c) => c.id !== 0)?.id ??
              0);

      const updatedExpenses = prev.expenses.map((exp) =>
        exp.categoryId === id
          ? { ...exp, categoryId: fallbackExpenseCategory }
          : exp
      );

      return {
        ...prev,
        categories: remainingCategories,
        expenses: updatedExpenses,
      };
    });
  };

  const handleAddExpense = (data: {
    categoryId: number;
    amount: number;
    description: string;
    month: number;
    date: string;
  }) => {
    const entry: Expense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      categoryId: data.categoryId,
      amount: data.amount,
      description: data.description,
      month: data.month,
      date: data.date,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      selectedMonth: data.month,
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
    month: number;
    date: string;
  }) => {
    const entry: IncomeEntry = {
      id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      source: data.source,
      amount: data.amount,
      month: data.month,
      date: data.date,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      selectedMonth: data.month,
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
    categories: CategoryNode[];
    incomes: IncomeEntry[];
    expenses: Expense[];
  }) => {
    const latestMonth =
      data.expenses[0]?.month ?? data.incomes[0]?.month ?? state.selectedMonth;
    setState((prev) => ({
      ...prev,
      categories: data.categories,
      extraIncomes: data.incomes,
      expenses: data.expenses,
      selectedMonth: latestMonth,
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

            <nav
              aria-label="Ruta actual"
              className="flex items-center gap-2.5 text-sm min-w-0"
            >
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
              <span
                className="hidden text-zinc-700 md:inline"
                aria-hidden="true"
              >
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
              categories={state.categories}
              selectedMonth={state.selectedMonth}
              onSelectMonth={handleSelectMonth}
              monthlyBudgets={state.monthlyBudgets}
              incomes={state.extraIncomes}
              expenses={state.expenses}
              onUpdateMonthBudget={handleUpdateMonthBudget}
              onNavigate={setActiveSection}
              onOpenExpenseModal={() => setExpenseModalOpen(true)}
            />
          )}

          {activeSection === 'movimientos' && (
            <MovementsView
              categories={state.categories}
              selectedMonth={state.selectedMonth}
              onSelectMonth={handleSelectMonth}
              incomes={state.extraIncomes}
              expenses={state.expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              onAddExtraIncome={handleAddExtraIncome}
              onDeleteExtraIncome={handleDeleteExtraIncome}
            />
          )}

          {activeSection === 'arbol' && (
            <CategoryTreeView
              categories={state.categories}
              expenses={state.expenses}
              selectedMonth={state.selectedMonth}
              onSelectMonth={handleSelectMonth}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activeSection === 'anual' && (
            <AnnualHistoryView
              incomes={state.extraIncomes}
              expenses={state.expenses}
              selectedMonth={state.selectedMonth}
              onInspectMonth={(month) => {
                handleSelectMonth(month);
                setActiveSection('resumen');
              }}
            />
          )}

          {activeSection === 'graficos' && (
            <TextGraphView
              categories={state.categories}
              selectedMonth={state.selectedMonth}
              onSelectMonth={handleSelectMonth}
              monthlyBudgets={state.monthlyBudgets}
              incomes={state.extraIncomes}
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
        categories={state.categories}
        defaultMonth={state.selectedMonth}
        incomes={state.extraIncomes}
        expenses={state.expenses}
        onAddExpense={handleAddExpense}
      />
    </div>
  );
}
