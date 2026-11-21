import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Upload } from 'lucide-react';
import { getCategoryByCode } from '../data/manualData';
import { CategoryId, Expense } from '../types/finance';
import {
  formatSolesCompact,
  generateTextBars,
  getTodayIso,
  parseNonNegativeAmount,
  parsePositiveAmount,
} from '../utils/format';

interface ConsoleSimulatorViewProps {
  onApplySessionToApp: (data: {
    income: number;
    budget: number;
    expenses: Expense[];
  }) => void;
}

type ConsoleStep =
  | 'ASK_INCOME'
  | 'ASK_BUDGET'
  | 'ASK_CATEGORY'
  | 'ASK_AMOUNT'
  | 'ASK_ANOTHER'
  | 'FINISHED';

interface ConsoleLine {
  id: number;
  text: string;
  tone: 'system' | 'input' | 'error' | 'alert' | 'success';
}

const INITIAL_LINES: ConsoleLine[] = [
  { id: 1, text: '=== GESTOR DE GASTOS PERSONALES ===', tone: 'system' },
  { id: 2, text: '', tone: 'system' },
  { id: 3, text: 'Ingrese su ingreso mensual: S/ ', tone: 'system' },
];

export const ConsoleSimulatorView: React.FC<ConsoleSimulatorViewProps> = ({
  onApplySessionToApp,
}) => {
  const [lines, setLines] = useState<ConsoleLine[]>(INITIAL_LINES);
  const [step, setStep] = useState<ConsoleStep>('ASK_INCOME');
  const [inputValue, setInputValue] = useState('');

  const [income, setIncome] = useState(0);
  const [budget, setBudget] = useState(0);
  const [pendingCategory, setPendingCategory] = useState<CategoryId>('comida');
  const [sessionExpenses, setSessionExpenses] = useState<Expense[]>([]);
  const [appliedNotice, setAppliedNotice] = useState(false);

  const lineCounterRef = useRef(4);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const appendLines = (
    entries: { text: string; tone?: ConsoleLine['tone'] }[]
  ) => {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({
        id: lineCounterRef.current++,
        text: entry.text,
        tone: entry.tone ?? 'system',
      })),
    ]);
  };

  const resetConsole = () => {
    lineCounterRef.current = 4;
    setLines(INITIAL_LINES);
    setStep('ASK_INCOME');
    setInputValue('');
    setIncome(0);
    setBudget(0);
    setSessionExpenses([]);
    setAppliedNotice(false);
    inputRef.current?.focus();
  };

  const loadManualDemo = () => {
    const demoExpenses: Expense[] = [
      {
        id: 'demo-1',
        category: 'comida',
        amount: 5,
        description: 'Gasto en Comida (Consola)',
        date: getTodayIso(),
        createdAt: Date.now(),
      },
      {
        id: 'demo-2',
        category: 'transporte',
        amount: 25,
        description: 'Gasto en Transporte (Consola)',
        date: getTodayIso(),
        createdAt: Date.now() + 1,
      },
      {
        id: 'demo-3',
        category: 'ocio',
        amount: 10,
        description: 'Gasto en Ocio (Consola)',
        date: getTodayIso(),
        createdAt: Date.now() + 2,
      },
      {
        id: 'demo-4',
        category: 'otros',
        amount: 2.5,
        description: 'Gasto en Otros (Consola)',
        date: getTodayIso(),
        createdAt: Date.now() + 3,
      },
    ];
    const total = 42.5;
    const saldo = 67 - total;
    const ingBars = generateTextBars(67, 20, 80);
    const gasBars = generateTextBars(total, 20, 80);

    setIncome(67);
    setBudget(67);
    setSessionExpenses(demoExpenses);
    setStep('FINISHED');
    setAppliedNotice(false);

    lineCounterRef.current = 100;
    setLines([
      { id: 1, text: '=== GESTOR DE GASTOS PERSONALES ===', tone: 'system' },
      { id: 2, text: 'Ingrese su ingreso mensual: S/ 67', tone: 'input' },
      { id: 3, text: 'Ingrese su presupuesto mensual: S/ 67', tone: 'input' },
      { id: 4, text: '--- Registrar Gasto ---', tone: 'system' },
      { id: 5, text: '1. Comida -> S/ 5', tone: 'input' },
      { id: 6, text: '2. Transporte -> S/ 25', tone: 'input' },
      { id: 7, text: '3. Ocio -> S/ 10', tone: 'input' },
      { id: 8, text: '4. Otros -> S/ 2.5', tone: 'input' },
      { id: 9, text: 'Desea ingresar otro gasto? (s/n): n', tone: 'input' },
      { id: 10, text: '', tone: 'system' },
      { id: 11, text: '========== RESUMEN ==========', tone: 'system' },
      { id: 12, text: 'Ingreso mensual: S/ 67', tone: 'system' },
      { id: 13, text: 'Total gastos:    S/ 42.5', tone: 'system' },
      { id: 14, text: `Saldo:           ${formatSolesCompact(saldo)}`, tone: 'system' },
      { id: 15, text: 'Estas dentro de tu presupuesto.', tone: 'success' },
      { id: 16, text: '--- GRAFICO DE TEXTO (cada | = S/ 20) ---', tone: 'system' },
      { id: 17, text: `Ingresos: ${ingBars.renderedBars} S/ 67`, tone: 'system' },
      { id: 18, text: `Gastos:   ${gasBars.renderedBars} S/ 42.5`, tone: 'system' },
      {
        id: 19,
        text: 'Gracias por usar el Gestor de Gastos Personales.',
        tone: 'success',
      },
    ]);
  };

  const printCategoryPrompt = () => [
    { text: '--- Registrar Gasto ---', tone: 'system' as const },
    { text: 'Categorias:', tone: 'system' as const },
    { text: '1. Comida', tone: 'system' as const },
    { text: '2. Transporte', tone: 'system' as const },
    { text: '3. Ocio', tone: 'system' as const },
    { text: '4. Otros', tone: 'system' as const },
    { text: 'Elija categoria: ', tone: 'system' as const },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'FINISHED') return;

    const raw = inputValue.trim();
    setInputValue('');

    if (step === 'ASK_INCOME') {
      const res = parseNonNegativeAmount(raw);
      if (!res.valid || res.value === undefined) {
        appendLines([
          { text: `> ${raw || '(vacío)'}`, tone: 'input' },
          {
            text: `Error: ${res.error ?? 'Ingrese un monto numérico válido.'}`,
            tone: 'error',
          },
          { text: 'Ingrese su ingreso mensual: S/ ', tone: 'system' },
        ]);
        return;
      }
      setIncome(res.value);
      appendLines([
        { text: `> S/ ${res.value}`, tone: 'input' },
        { text: 'Ingrese su presupuesto mensual: S/ ', tone: 'system' },
      ]);
      setStep('ASK_BUDGET');
      return;
    }

    if (step === 'ASK_BUDGET') {
      const res = parseNonNegativeAmount(raw);
      if (!res.valid || res.value === undefined) {
        appendLines([
          { text: `> ${raw || '(vacío)'}`, tone: 'input' },
          {
            text: `Error: ${res.error ?? 'Ingrese un monto numérico válido.'}`,
            tone: 'error',
          },
          { text: 'Ingrese su presupuesto mensual: S/ ', tone: 'system' },
        ]);
        return;
      }
      setBudget(res.value);
      appendLines([
        { text: `> S/ ${res.value}`, tone: 'input' },
        { text: '', tone: 'system' },
        ...printCategoryPrompt(),
      ]);
      setStep('ASK_CATEGORY');
      return;
    }

    if (step === 'ASK_CATEGORY') {
      const code = Number(raw);
      const cat = Number.isInteger(code) ? getCategoryByCode(code) : null;
      if (!cat) {
        appendLines([
          { text: `> ${raw || '(vacío)'}`, tone: 'input' },
          {
            text: 'Error: Elija una categoría existente del 1 al 4.',
            tone: 'error',
          },
          { text: 'Elija categoria (1-4): ', tone: 'system' },
        ]);
        return;
      }
      setPendingCategory(cat.id);
      appendLines([
        { text: `> ${cat.code} (${cat.label})`, tone: 'input' },
        { text: 'Ingrese el monto del gasto: S/ ', tone: 'system' },
      ]);
      setStep('ASK_AMOUNT');
      return;
    }

    if (step === 'ASK_AMOUNT') {
      const res = parsePositiveAmount(raw);
      if (!res.valid || res.value === undefined) {
        appendLines([
          { text: `> ${raw || '(vacío)'}`, tone: 'input' },
          {
            text: `Error: ${res.error ?? 'Monto inválido.'}`,
            tone: 'error',
          },
          { text: 'Ingrese el monto del gasto: S/ ', tone: 'system' },
        ]);
        return;
      }

      const meta = getCategoryByCode(
        pendingCategory === 'comida'
          ? 1
          : pendingCategory === 'transporte'
          ? 2
          : pendingCategory === 'ocio'
          ? 3
          : 4
      );
      const newExpense: Expense = {
        id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: pendingCategory,
        amount: res.value,
        description: `Gasto en ${meta?.label ?? 'Otros'} (Consola)`,
        date: getTodayIso(),
        createdAt: Date.now(),
      };
      setSessionExpenses((prev) => [...prev, newExpense]);

      appendLines([
        { text: `> S/ ${res.value}`, tone: 'input' },
        { text: 'Gasto registrado correctamente.', tone: 'success' },
        { text: '', tone: 'system' },
        { text: 'Desea ingresar otro gasto? (s/n): ', tone: 'system' },
      ]);
      setStep('ASK_ANOTHER');
      return;
    }

    if (step === 'ASK_ANOTHER') {
      const lower = raw.toLowerCase();
      if (lower === 's') {
        appendLines([
          { text: '> s', tone: 'input' },
          { text: '', tone: 'system' },
          ...printCategoryPrompt(),
        ]);
        setStep('ASK_CATEGORY');
        return;
      }
      if (lower === 'n') {
        const totalGastos = sessionExpenses.reduce((acc, item) => acc + item.amount, 0);
        const saldo = income - totalGastos;
        const ingBars = generateTextBars(income, 20, 100);
        const gasBars = generateTextBars(totalGastos, 20, 100);

        const catTotals = [1, 2, 3, 4].map((code) => {
          const meta = getCategoryByCode(code)!;
          const sum = sessionExpenses
            .filter((item) => item.category === meta.id)
            .reduce((acc, item) => acc + item.amount, 0);
          return `${code}. ${meta.label}: ${formatSolesCompact(sum)}`;
        });

        const alertLines =
          totalGastos > budget
            ? [
                {
                  text: '*** ALERTA: Has superado tu presupuesto! ***',
                  tone: 'alert' as const,
                },
                {
                  text: `Te pasaste por: ${formatSolesCompact(totalGastos - budget)}`,
                  tone: 'alert' as const,
                },
              ]
            : [
                {
                  text: 'Estas dentro de tu presupuesto.',
                  tone: 'success' as const,
                },
              ];

        appendLines([
          { text: '> n', tone: 'input' },
          { text: '', tone: 'system' },
          { text: '========== RESUMEN ==========', tone: 'system' },
          { text: `Ingreso mensual: ${formatSolesCompact(income)}`, tone: 'system' },
          { text: `Total gastos:    ${formatSolesCompact(totalGastos)}`, tone: 'system' },
          { text: `Saldo:           ${formatSolesCompact(saldo)}`, tone: 'system' },
          { text: '--- Desglose por categoria ---', tone: 'system' },
          ...catTotals.map((t) => ({ text: t, tone: 'system' as const })),
          { text: '', tone: 'system' },
          ...alertLines,
          { text: '', tone: 'system' },
          { text: '--- GRAFICO DE TEXTO (cada | = S/ 20) ---', tone: 'system' },
          {
            text: `Ingresos: ${ingBars.renderedBars} ${formatSolesCompact(income)}`,
            tone: 'system',
          },
          {
            text: `Gastos:   ${gasBars.renderedBars} ${formatSolesCompact(
              totalGastos
            )}`,
            tone: 'system',
          },
          { text: '', tone: 'system' },
          {
            text: 'Gracias por usar el Gestor de Gastos Personales.',
            tone: 'success',
          },
        ]);
        setStep('FINISHED');
        return;
      }

      appendLines([
        { text: `> ${raw || '(vacío)'}`, tone: 'input' },
        { text: "Responde únicamente con 's' (sí) o 'n' (no).", tone: 'error' },
        { text: 'Desea ingresar otro gasto? (s/n): ', tone: 'system' },
      ]);
    }
  };

  const handleApplyToApp = () => {
    onApplySessionToApp({
      income,
      budget,
      expenses: sessionExpenses,
    });
    setAppliedNotice(true);
  };

  const getPlaceholder = () => {
    switch (step) {
      case 'ASK_INCOME':
        return 'Ej. 2000';
      case 'ASK_BUDGET':
        return 'Ej. 1000';
      case 'ASK_CATEGORY':
        return 'Elige 1, 2, 3 o 4';
      case 'ASK_AMOUNT':
        return 'Ej. 123.50';
      case 'ASK_ANOTHER':
        return 'Escribe s o n';
      case 'FINISHED':
        return 'Ejecución finalizada. Usa Reiniciar para empezar de nuevo.';
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Simulador interactivo de consola C++
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Ejecuta paso a paso el flujo secuencial del programa original con
              validación anti-errores y desglose por categoría
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadManualDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              Cargar demo del manual (S/ 67)
            </button>

            <button
              type="button"
              onClick={resetConsole}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar consola
            </button>

            {step === 'FINISHED' && (
              <button
                type="button"
                onClick={handleApplyToApp}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5" />
                Aplicar al panel principal
              </button>
            )}
          </div>
        </div>

        {appliedNotice && (
          <div className="mt-4 rounded-lg border border-emerald-800 bg-emerald-950/60 px-4 py-2.5 text-xs font-medium text-emerald-200">
            Sesión transferida correctamente al Resumen Mensual e Historial de Gastos.
          </div>
        )}

        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="mt-4 h-[420px] overflow-y-auto rounded-t-xl border border-b-0 border-zinc-800 bg-black p-5 font-mono text-xs leading-6 text-zinc-100 sm:text-sm"
        >
          {lines.map((line) => {
            const toneClass =
              line.tone === 'input'
                ? 'text-sky-300'
                : line.tone === 'error'
                ? 'text-rose-400'
                : line.tone === 'alert'
                ? 'font-semibold text-red-400'
                : line.tone === 'success'
                ? 'text-emerald-400'
                : 'text-zinc-100';
            return (
              <div key={line.id} className={`whitespace-pre-wrap break-words ${toneClass}`}>
                {line.text || '\u00A0'}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 rounded-b-xl border border-zinc-800 bg-zinc-900 px-4 py-3"
        >
          <span className="font-mono text-sm font-semibold text-emerald-400">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            disabled={step === 'FINISHED'}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={getPlaceholder()}
            aria-label="Entrada de consola C++"
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-white placeholder:text-zinc-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={step === 'FINISHED'}
            className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            Enviar
          </button>
        </form>
      </section>
    </div>
  );
};
