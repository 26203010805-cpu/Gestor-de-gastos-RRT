import { i } from '@instantdb/react';

/**
 * Esquema centralizado y escalable de InstantDB para GPA.
 * Para agregar un nuevo módulo (ej. "metas", "recordatorios"), añade su entidad aquí
 * manteniendo `ownerId: i.string().indexed()` y ejecuta:
 *   npx instant-cli@latest push
 */
const _schema = i.schema({
  entities: {
    $users: i.entity({
      email: i.string().unique().indexed(),
    }),

    // Configuración mensual (ingreso base y presupuesto tope)
    budgets: i.entity({
      ownerId: i.string().indexed(),
      monthlyBaseIncome: i.number(),
      budgetLimit: i.number(),
      monthKey: i.string().indexed(),
      updatedAt: i.number(),
    }),

    // Ingresos adicionales (sueldo extra, propinas, etc.)
    incomes: i.entity({
      ownerId: i.string().indexed(),
      source: i.string(),
      amount: i.number(),
      date: i.string().indexed(),
      createdAt: i.number().indexed(),
    }),

    // Gastos por categoría (comida, transporte, ocio, otros)
    expenses: i.entity({
      ownerId: i.string().indexed(),
      category: i.string().indexed(),
      amount: i.number(),
      description: i.string(),
      date: i.string().indexed(),
      createdAt: i.number().indexed(),
    }),

    // Retroalimentación de usabilidad
    feedbacks: i.entity({
      ownerId: i.string().indexed(),
      rating: i.number(),
      easeOfUse: i.string(),
      comment: i.string(),
      submittedAt: i.string(),
    }),
  },
  links: {
    budgetOwner: {
      forward: { on: 'budgets', has: 'one', label: 'owner' },
      reverse: { on: '$users', has: 'many', label: 'budgets' },
    },
    incomeOwner: {
      forward: { on: 'incomes', has: 'one', label: 'owner' },
      reverse: { on: '$users', has: 'many', label: 'incomes' },
    },
    expenseOwner: {
      forward: { on: 'expenses', has: 'one', label: 'owner' },
      reverse: { on: '$users', has: 'many', label: 'expenses' },
    },
    feedbackOwner: {
      forward: { on: 'feedbacks', has: 'one', label: 'owner' },
      reverse: { on: '$users', has: 'many', label: 'feedbacks' },
    },
  },
});

export type AppSchema = typeof _schema;
const schema: AppSchema = _schema;
export default schema;
