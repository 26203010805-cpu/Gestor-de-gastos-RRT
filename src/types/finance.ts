export type CategoryId = 'comida' | 'transporte' | 'ocio' | 'otros';

export type NavSection =
  | 'resumen'
  | 'movimientos'
  | 'graficos'
  | 'consola'
  | 'manual';

export interface Expense {
  id: string;
  category: CategoryId;
  amount: number;
  description: string;
  date: string;
  createdAt: number;
}

export interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
  date: string;
  createdAt: number;
}

export interface UsabilityFeedback {
  rating: number;
  easeOfUse: string;
  comment: string;
  submittedAt: string;
}

export interface FinanceState {
  monthlyBaseIncome: number;
  extraIncomes: IncomeEntry[];
  budget: number;
  expenses: Expense[];
  feedback: UsabilityFeedback | null;
}
