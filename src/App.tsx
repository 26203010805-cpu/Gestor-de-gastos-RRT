/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { id } from '@instantdb/react';
import { Menu, Plus } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ConsoleSimulatorView } from './components/ConsoleSimulatorView';
import { DashboardView } from './components/DashboardView';
import { ExpenseModal } from './components/ExpenseModal';
import { ManualSupportView } from './components/ManualSupportView';
import { MovementsView } from './components/MovementsView';
import { Sidebar } from './components/Sidebar';
import { TextGraphView } from './components/TextGraphView';
import { EMPTY_STATE, INITIAL_SAMPLE_STATE } from './data/manualData';
import { db } from './lib/db';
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
const AUTH_EMAIL_KEY = 'gpa_auth_email_v1';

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

function loadSavedEmail(): string | null {
  try {
    const saved = localStorage.getItem(AUTH_EMAIL_KEY);
    return saved && saved.trim() ? saved.trim() : null;
  } catch {
    return null;
  }
}

interface WorkspaceShellProps {
  state: FinanceState;
  userEmail: string | null;
  onSignOut: () => void;
  onUpdateConfig: (nextIncome: number, nextBudget: number) => void;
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
  onApplyConsoleSession: (data: {
    income: number;
    budget: number;
    expenses: Expense[];
  }) => void;
  onImportState: (imported: FinanceState) => void;
  onResetSample: () => void;
  onResetEmpty: () => void;
  onSaveFeedback: (feedback: UsabilityFeedback) => void;
}

const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  state,
  userEmail,
  onSignOut,
  onUpdateConfig,
  onAddExpense,
  onDeleteExpense,
  onAddExtraIncome,
  onDeleteExtraIncome,
  onApplyConsoleSession,
  onImportState,
  onResetSample,
  onResetEmpty,
  onSaveFeedback,
}) => {
  const [activeSection, setActiveSection] = useState<NavSection>('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  const handleToggleMenu = () => {
    if (window.innerWidth >= 1024) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setMobileMenuOpen((prev) => !prev);
    }
  };

  return (
    <div className="flex min-h-screen bg-black text-zinc-100">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        desktopOpen={desktopSidebarOpen}
        userEmail={userEmail}
        onSignOut={onSignOut}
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
              onUpdateConfig={onUpdateConfig}
              onNavigate={setActiveSection}
              onOpenExpenseModal={() => setExpenseModalOpen(true)}
            />
          )}

          {activeSection === 'movimientos' && (
            <MovementsView
              monthlyBaseIncome={state.monthlyBaseIncome}
              extraIncomes={state.extraIncomes}
              expenses={state.expenses}
              onAddExpense={onAddExpense}
              onDeleteExpense={onDeleteExpense}
              onAddExtraIncome={onAddExtraIncome}
              onDeleteExtraIncome={onDeleteExtraIncome}
              onUpdateBaseIncome={(amount) =>
                onUpdateConfig(amount, state.budget)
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
              onApplySessionToApp={(session) => {
                onApplyConsoleSession(session);
                setActiveSection('resumen');
              }}
            />
          )}

          {activeSection === 'manual' && (
            <ManualSupportView
              state={state}
              onImportState={onImportState}
              onResetSample={onResetSample}
              onResetEmpty={onResetEmpty}
              onSaveFeedback={onSaveFeedback}
            />
          )}
        </main>
      </div>

      <ExpenseModal
        isOpen={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onAddExpense={onAddExpense}
      />
    </div>
  );
};

const LocalAppShell: React.FC = () => {
  const [userEmail, setUserEmail] = useState<string | null>(loadSavedEmail);
  const [state, setState] = useState<FinanceState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
  }, [state]);

  const handleSignIn = (email: string) => {
    setUserEmail(email);
    try {
      localStorage.setItem(AUTH_EMAIL_KEY, email);
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
  };

  const handleSignOut = () => {
    setUserEmail(null);
    try {
      localStorage.removeItem(AUTH_EMAIL_KEY);
    } catch {
      // Ignorar
    }
  };

  if (!userEmail) {
    return <AuthScreen mode="local" onLocalSignIn={handleSignIn} />;
  }

  return (
    <WorkspaceShell
      state={state}
      userEmail={userEmail}
      onSignOut={handleSignOut}
      onUpdateConfig={(nextIncome, nextBudget) =>
        setState((prev) => ({
          ...prev,
          monthlyBaseIncome: nextIncome,
          budget: nextBudget,
        }))
      }
      onAddExpense={(data) =>
        setState((prev) => ({
          ...prev,
          expenses: [
            {
              id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              category: data.category,
              amount: data.amount,
              description: data.description,
              date: data.date,
              createdAt: Date.now(),
            },
            ...prev.expenses,
          ],
        }))
      }
      onDeleteExpense={(expenseId) =>
        setState((prev) => ({
          ...prev,
          expenses: prev.expenses.filter((item) => item.id !== expenseId),
        }))
      }
      onAddExtraIncome={(data) =>
        setState((prev) => ({
          ...prev,
          extraIncomes: [
            {
              id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              source: data.source,
              amount: data.amount,
              date: data.date,
              createdAt: Date.now(),
            },
            ...prev.extraIncomes,
          ],
        }))
      }
      onDeleteExtraIncome={(incomeId) =>
        setState((prev) => ({
          ...prev,
          extraIncomes: prev.extraIncomes.filter((item) => item.id !== incomeId),
        }))
      }
      onApplyConsoleSession={(session) =>
        setState((prev) => ({
          ...prev,
          monthlyBaseIncome: session.income,
          extraIncomes: [],
          budget: session.budget,
          expenses: session.expenses,
        }))
      }
      onImportState={(imported) => setState(imported)}
      onResetSample={() => setState(INITIAL_SAMPLE_STATE)}
      onResetEmpty={() => setState(EMPTY_STATE)}
      onSaveFeedback={(feedback) => setState((prev) => ({ ...prev, feedback }))}
    />
  );
};

type InstantClient = NonNullable<typeof db>;

const InstantWorkspace: React.FC<{
  client: InstantClient;
  userId: string;
  userEmail: string;
}> = ({ client, userId, userEmail }) => {
  const { data, isLoading } = client.useQuery({
    budgets: { $: { where: { ownerId: userId } } },
    incomes: { $: { where: { ownerId: userId } } },
    expenses: { $: { where: { ownerId: userId } } },
    feedbacks: { $: { where: { ownerId: userId } } },
  });

  const activeBudgetRecord = data?.budgets?.[0];

  const financeState: FinanceState = useMemo(() => {
    const expenses: Expense[] = (data?.expenses ?? []).map((item) => ({
      id: item.id,
      category: (item.category as CategoryId) || 'otros',
      amount: item.amount,
      description: item.description,
      date: item.date,
      createdAt: item.createdAt,
    }));

    const extraIncomes: IncomeEntry[] = (data?.incomes ?? []).map((item) => ({
      id: item.id,
      source: item.source,
      amount: item.amount,
      date: item.date,
      createdAt: item.createdAt,
    }));

    const lastFeedback = data?.feedbacks?.[0];

    return {
      monthlyBaseIncome: activeBudgetRecord?.monthlyBaseIncome ?? 0,
      budget: activeBudgetRecord?.budgetLimit ?? 0,
      extraIncomes,
      expenses,
      feedback: lastFeedback
        ? {
            rating: lastFeedback.rating,
            easeOfUse: lastFeedback.easeOfUse,
            comment: lastFeedback.comment,
            submittedAt: lastFeedback.submittedAt,
          }
        : null,
    };
  }, [data, activeBudgetRecord]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-sm text-zinc-400">
        Cargando tu espacio financiero...
      </div>
    );
  }

  const updateConfig = (nextIncome: number, nextBudget: number) => {
    const recordId = activeBudgetRecord?.id ?? id();
    client.transact(
      client.tx.budgets[recordId].update({
        ownerId: userId,
        monthlyBaseIncome: nextIncome,
        budgetLimit: nextBudget,
        monthKey: new Date().toISOString().slice(0, 7),
        updatedAt: Date.now(),
      })
    );
  };

  const replaceAllWith = (target: FinanceState) => {
    const deletes = [
      ...(data?.expenses ?? []).map((item) =>
        client.tx.expenses[item.id].delete()
      ),
      ...(data?.incomes ?? []).map((item) =>
        client.tx.incomes[item.id].delete()
      ),
    ];

    const budgetId = activeBudgetRecord?.id ?? id();
    const budgetTx = client.tx.budgets[budgetId].update({
      ownerId: userId,
      monthlyBaseIncome: target.monthlyBaseIncome,
      budgetLimit: target.budget,
      monthKey: new Date().toISOString().slice(0, 7),
      updatedAt: Date.now(),
    });

    const creates = [
      ...target.expenses.map((item) =>
        client.tx.expenses[id()].update({
          ownerId: userId,
          category: item.category,
          amount: item.amount,
          description: item.description,
          date: item.date,
          createdAt: item.createdAt,
        })
      ),
      ...target.extraIncomes.map((item) =>
        client.tx.incomes[id()].update({
          ownerId: userId,
          source: item.source,
          amount: item.amount,
          date: item.date,
          createdAt: item.createdAt,
        })
      ),
    ];

    client.transact([...deletes, budgetTx, ...creates]);
  };

  return (
    <WorkspaceShell
      state={financeState}
      userEmail={userEmail}
      onSignOut={() => client.auth.signOut()}
      onUpdateConfig={updateConfig}
      onAddExpense={(item) => {
        client.transact(
          client.tx.expenses[id()].update({
            ownerId: userId,
            category: item.category,
            amount: item.amount,
            description: item.description,
            date: item.date,
            createdAt: Date.now(),
          })
        );
      }}
      onDeleteExpense={(expenseId) => {
        client.transact(client.tx.expenses[expenseId].delete());
      }}
      onAddExtraIncome={(item) => {
        client.transact(
          client.tx.incomes[id()].update({
            ownerId: userId,
            source: item.source,
            amount: item.amount,
            date: item.date,
            createdAt: Date.now(),
          })
        );
      }}
      onDeleteExtraIncome={(incomeId) => {
        client.transact(client.tx.incomes[incomeId].delete());
      }}
      onApplyConsoleSession={(session) => {
        replaceAllWith({
          monthlyBaseIncome: session.income,
          budget: session.budget,
          extraIncomes: [],
          expenses: session.expenses,
          feedback: financeState.feedback,
        });
      }}
      onImportState={replaceAllWith}
      onResetSample={() => replaceAllWith(INITIAL_SAMPLE_STATE)}
      onResetEmpty={() => replaceAllWith(EMPTY_STATE)}
      onSaveFeedback={(feedback) => {
        const fbId = data?.feedbacks?.[0]?.id ?? id();
        client.transact(
          client.tx.feedbacks[fbId].update({
            ownerId: userId,
            rating: feedback.rating,
            easeOfUse: feedback.easeOfUse,
            comment: feedback.comment,
            submittedAt: feedback.submittedAt,
          })
        );
      }}
    />
  );
};

const InstantAppShell: React.FC<{ client: InstantClient }> = ({ client }) => {
  const { isLoading, user } = client.useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-sm text-zinc-400">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        mode="instant"
        onSendMagicCode={(email) => client.auth.sendMagicCode({ email })}
        onVerifyMagicCode={(email, code) =>
          client.auth.signInWithMagicCode({ email, code })
        }
      />
    );
  }

  return (
    <InstantWorkspace
      client={client}
      userId={user.id}
      userEmail={user.email ?? 'Usuario'}
    />
  );
};

export default function App() {
  if (db) {
    return <InstantAppShell client={db} />;
  }
  return <LocalAppShell />;
}
