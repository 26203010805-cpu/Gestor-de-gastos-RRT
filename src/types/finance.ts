export type NavSection =
  | 'resumen'
  | 'movimientos'
  | 'arbol'
  | 'anual'
  | 'graficos'
  | 'consola'
  | 'manual';

export interface CategoryNode {
  id: number;
  name: string;
  parentId: number | null;
}

export interface Expense {
  id: string;
  categoryId: number;
  amount: number;
  description: string;
  month: number; // 0 = Enero .. 11 = Diciembre
  date: string;
  createdAt: number;
}

export interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
  month: number; // 0 = Enero .. 11 = Diciembre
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
  categories: CategoryNode[];
  monthlyBudgets: Record<number, number>;
  extraIncomes: IncomeEntry[];
  expenses: Expense[];
  selectedMonth: number;
  feedback: UsabilityFeedback | null;
}
