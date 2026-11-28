import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Upload } from 'lucide-react';
import {
  INITIAL_CATEGORIES,
  INITIAL_SAMPLE_STATE,
  MONTHS,
  calculateCategoryMonthTotal,
  getCategoryDepth,
  getLeafCategories,
  getOrderedCategoryOptions,
  getTreeStats,
} from '../data/manualData';
import { CategoryNode, Expense, IncomeEntry } from '../types/finance';
import {
  formatSolesCompact,
  getTodayIso,
  parsePositiveAmount,
} from '../utils/format';

interface ConsoleSimulatorViewProps {
  onApplySessionToApp: (data: {
    categories: CategoryNode[];
    incomes: IncomeEntry[];
    expenses: Expense[];
  }) => void;
}

type ConsoleStep =
  | 'MENU'
  | 'INC_CONCEPT'
  | 'INC_MONTH'
  | 'INC_AMOUNT'
  | 'EXP_CONCEPT'
  | 'EXP_MONTH'
  | 'EXP_CAT'
  | 'EXP_AMOUNT'
  | 'EXP_CONFIRM_OVER'
  | 'CAT_PARENT'
  | 'CAT_NAME'
  | 'SHOW_INC_MONTH'
  | 'SHOW_EXP_MONTH'
  | 'SUMMARY_MONTH'
  | 'TREE_MONTH'
  | 'REPORT_MONTH'
  | 'EXITED';

interface ConsoleLine {
  id: number;
  text: string;
  tone: 'system' | 'input' | 'error' | 'alert' | 'success';
}

const MENU_LINES: { text: string; tone?: ConsoleLine['tone'] }[] = [
  { text: '' },
  { text: '========================================' },
  { text: '       GESTOR DE GASTOS PERSONALES' },
  { text: '========================================' },
  { text: '1. Registrar ingreso' },
  { text: '2. Registrar gasto' },
  { text: '3. Agregar categoria' },
  { text: '4. Mostrar ingresos del mes' },
  { text: '5. Mostrar gastos del mes' },
  { text: '6. Resumen financiero mensual' },
  { text: '7. Historial anual' },
  { text: '8. Mostrar arbol de categorias' },
  { text: '9. Reporte por categorias' },
  { text: '10. Estadisticas del arbol' },
  { text: '11. Salir' },
  { text: '========================================' },
  { text: 'Seleccione una opcion (1-11): ' },
];

const INITIAL_LINES: ConsoleLine[] = MENU_LINES.map((entry, idx) => ({
  id: idx + 1,
  text: entry.text,
  tone: entry.tone ?? 'system',
}));

export const ConsoleSimulatorView: React.FC<ConsoleSimulatorViewProps> = ({
  onApplySessionToApp,
}) => {
  const [lines, setLines] = useState<ConsoleLine[]>(INITIAL_LINES);
  const [step, setStep] = useState<ConsoleStep>('MENU');
  const [inputValue, setInputValue] = useState('');

  const [categories, setCategories] =
    useState<CategoryNode[]>(INITIAL_CATEGORIES);
  const [sessionIncomes, setSessionIncomes] = useState<IncomeEntry[]>([]);
  const [sessionExpenses, setSessionExpenses] = useState<Expense[]>([]);
  const [appliedNotice, setAppliedNotice] = useState(false);

  // Pending drafts during multi-step prompts
  const [draftConcept, setDraftConcept] = useState('');
  const [draftMonth, setDraftMonth] = useState(0);
  const [draftCategoryId, setDraftCategoryId] = useState(5);
  const [draftAmount, setDraftAmount] = useState(0);
  const [draftParentId, setDraftParentId] = useState(1);

  const lineCounterRef = useRef(INITIAL_LINES.length + 1);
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
    lineCounterRef.current = INITIAL_LINES.length + 1;
    setLines(INITIAL_LINES);
    setStep('MENU');
    setInputValue('');
    setCategories(INITIAL_CATEGORIES);
    setSessionIncomes([]);
    setSessionExpenses([]);
    setAppliedNotice(false);
    inputRef.current?.focus();
  };

  const loadSampleSession = () => {
    const sampleIncomes = INITIAL_SAMPLE_STATE.extraIncomes;
    const sampleExpenses = INITIAL_SAMPLE_STATE.expenses;
    setCategories(INITIAL_CATEGORIES);
    setSessionIncomes(sampleIncomes);
    setSessionExpenses(sampleExpenses);
    setStep('MENU');
    setAppliedNotice(false);

    const monthIdx = 10; // Noviembre
    const ingMes = sampleIncomes
      .filter((i) => i.month === monthIdx)
      .reduce((acc, i) => acc + i.amount, 0);
    const gasMes = sampleExpenses
      .filter((e) => e.month === monthIdx)
      .reduce((acc, e) => acc + e.amount, 0);

    const treeLines: { text: string; tone?: ConsoleLine['tone'] }[] = [];
    const buildTreeText = (nodeId: number, space: number) => {
      const node = INITIAL_CATEGORIES.find((c) => c.id === nodeId);
      if (!node) return;
      const tot = calculateCategoryMonthTotal(
        INITIAL_CATEGORIES,
        sampleExpenses,
        nodeId,
        monthIdx
      );
      treeLines.push({
        text: `${'  '.repeat(space)}- ${node.name} : ${formatSolesCompact(tot)}`,
        tone: tot > 0 ? 'success' : 'system',
      });
      INITIAL_CATEGORIES.filter((c) => c.parentId === nodeId)
        .sort((a, b) => a.id - b.id)
        .forEach((child) => buildTreeText(child.id, space + 1));
    };
    buildTreeText(0, 0);

    lineCounterRef.current = 120;
    const demoLog: { text: string; tone?: ConsoleLine['tone'] }[] = [
      { text: '=== DEMO CARGADA: DATOS JERARQUICOS (OCT - NOV) ===', tone: 'success' },
      { text: `Resumen de ${MONTHS[monthIdx]}:`, tone: 'system' },
      { text: `Ingresos: ${formatSolesCompact(ingMes)}`, tone: 'system' },
      { text: `Gastos:   ${formatSolesCompact(gasMes)}`, tone: 'system' },
      {
        text: `Saldo:    ${formatSolesCompact(ingMes - gasMes)}`,
        tone: ingMes - gasMes >= 0 ? 'success' : 'alert',
      },
      { text: '' },
      { text: `========== ARBOL DE CATEGORIAS (${MONTHS[monthIdx]}) ==========` },
      ...treeLines,
      ...MENU_LINES,
    ];

    setLines(
      demoLog.map((entry, idx) => ({
        id: idx + 1,
        text: entry.text,
        tone: entry.tone ?? 'system',
      }))
    );
  };

  const monthListLines = (): { text: string; tone?: ConsoleLine['tone'] }[] => [
    { text: '========== MESES DEL ANO ==========' },
    ...MONTHS.map((m, idx) => ({ text: `${idx + 1}. ${m}` })),
  ];

  const categoryListLines = (
    cats: CategoryNode[],
    includeRoot = false
  ): { text: string; tone?: ConsoleLine['tone'] }[] => {
    const ordered = getOrderedCategoryOptions(cats);
    const list: { text: string; tone?: ConsoleLine['tone'] }[] = [
      { text: '========== CATEGORIAS ==========' },
    ];
    if (includeRoot) {
      list.push({ text: '0. Gastos totales' });
    }
    ordered.forEach(({ node, depth }) => {
      list.push({
        text: `${'  '.repeat(Math.max(0, depth - 1))}${node.id}. ${node.name}`,
      });
    });
    return list;
  };

  const calcMonthIncome = (month: number) =>
    sessionIncomes
      .filter((i) => i.month === month)
      .reduce((acc, i) => acc + i.amount, 0);

  const calcMonthExpense = (month: number) =>
    sessionExpenses
      .filter((e) => e.month === month)
      .reduce((acc, e) => acc + e.amount, 0);

  const buildArbolLines = (month: number) => {
    const out: { text: string; tone?: ConsoleLine['tone'] }[] = [
      { text: `========== ARBOL DE CATEGORIAS (${MONTHS[month]}) ==========` },
    ];
    const walk = (nodeId: number, space: number) => {
      const node = categories.find((c) => c.id === nodeId);
      if (!node) return;
      const tot = calculateCategoryMonthTotal(
        categories,
        sessionExpenses,
        nodeId,
        month
      );
      out.push({
        text: `${'  '.repeat(space)}- ${node.name} : ${formatSolesCompact(tot)}`,
        tone: tot > 0 ? 'success' : 'system',
      });
      categories
        .filter((c) => c.parentId === nodeId)
        .sort((a, b) => a.id - b.id)
        .forEach((child) => walk(child.id, space + 1));
    };
    walk(0, 0);
    return out;
  };

  const finalizeExpense = (
    concept: string,
    month: number,
    catId: number,
    amount: number
  ) => {
    const newExpense: Expense = {
      id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      categoryId: catId,
      amount,
      description: concept,
      month,
      date: getTodayIso(),
      createdAt: Date.now(),
    };
    setSessionExpenses((prev) => [newExpense, ...prev]);
    const catName =
      categories.find((c) => c.id === catId)?.name ?? 'Categoria';
    appendLines([
      {
        text: `Gasto registrado correctamente en ${catName} (${MONTHS[month]}): ${formatSolesCompact(amount)}.`,
        tone: 'success',
      },
      ...MENU_LINES,
    ]);
    setStep('MENU');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'EXITED') return;

    const raw = inputValue.trim();
    setInputValue('');

    if (step === 'MENU') {
      const opt = Number(raw);
      if (!Number.isInteger(opt) || opt < 1 || opt > 11) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          { text: 'Entrada invalida. Seleccione del 1 al 11.', tone: 'error' },
          { text: 'Seleccione una opcion (1-11): ' },
        ]);
        return;
      }

      const prefix: { text: string; tone?: ConsoleLine['tone'] } = {
        text: `> ${opt}`,
        tone: 'input',
      };

      switch (opt) {
        case 1:
          appendLines([
            prefix,
            { text: '--- REGISTRAR INGRESO ---' },
            { text: 'Ingrese concepto del ingreso: ' },
          ]);
          setStep('INC_CONCEPT');
          return;
        case 2:
          appendLines([
            prefix,
            { text: '--- REGISTRAR GASTO ---' },
            { text: 'Ingrese concepto del gasto: ' },
          ]);
          setStep('EXP_CONCEPT');
          return;
        case 3:
          appendLines([
            prefix,
            { text: '--- AGREGAR CATEGORIA ---' },
            ...categoryListLines(categories, true),
            { text: 'Seleccione ID de la categoria padre: ' },
          ]);
          setStep('CAT_PARENT');
          return;
        case 4:
          appendLines([
            prefix,
            ...monthListLines(),
            { text: 'Seleccione el mes (1-12): ' },
          ]);
          setStep('SHOW_INC_MONTH');
          return;
        case 5:
          appendLines([
            prefix,
            ...monthListLines(),
            { text: 'Seleccione el mes (1-12): ' },
          ]);
          setStep('SHOW_EXP_MONTH');
          return;
        case 6:
          appendLines([
            prefix,
            ...monthListLines(),
            { text: 'Seleccione el mes (1-12): ' },
          ]);
          setStep('SUMMARY_MONTH');
          return;
        case 7: {
          const histLines: { text: string; tone?: ConsoleLine['tone'] }[] = [
            prefix,
            { text: '========== HISTORIAL ANUAL ==========' },
          ];
          let totI = 0;
          let totG = 0;
          MONTHS.forEach((m, idx) => {
            const ing = calcMonthIncome(idx);
            const gas = calcMonthExpense(idx);
            const sal = ing - gas;
            totI += ing;
            totG += gas;
            histLines.push({
              text: `${m.padEnd(12, ' ')} | Ing: ${formatSolesCompact(ing).padEnd(10, ' ')} | Gas: ${formatSolesCompact(gas).padEnd(10, ' ')} | Saldo: ${formatSolesCompact(sal)}`,
              tone: sal < 0 ? 'alert' : 'system',
            });
          });
          histLines.push({
            text: `TOTAL ANUAL  | Ing: ${formatSolesCompact(totI).padEnd(10, ' ')} | Gas: ${formatSolesCompact(totG).padEnd(10, ' ')} | Saldo: ${formatSolesCompact(totI - totG)}`,
            tone: 'success',
          });
          appendLines([...histLines, ...MENU_LINES]);
          return;
        }
        case 8:
          appendLines([
            prefix,
            ...monthListLines(),
            { text: 'Seleccione el mes (1-12): ' },
          ]);
          setStep('TREE_MONTH');
          return;
        case 9:
          appendLines([
            prefix,
            ...monthListLines(),
            { text: 'Seleccione el mes (1-12): ' },
          ]);
          setStep('REPORT_MONTH');
          return;
        case 10: {
          const stats = getTreeStats(categories);
          appendLines([
            prefix,
            { text: '========== ESTADISTICAS DEL ARBOL ==========' },
            { text: `Cantidad de categorias: ${stats.totalCategories}` },
            { text: `Categorias terminales:  ${stats.leafCount}` },
            { text: `Altura del arbol:       ${stats.maxDepth}` },
            ...MENU_LINES,
          ]);
          return;
        }
        case 11:
          appendLines([
            prefix,
            { text: 'Gracias por utilizar el programa.', tone: 'success' },
            { text: 'Hasta pronto.', tone: 'success' },
          ]);
          setStep('EXITED');
          return;
      }
    }

    // --- OPCION 1: REGISTRAR INGRESO ---
    if (step === 'INC_CONCEPT') {
      if (!raw) {
        appendLines([
          { text: '> (vacio)', tone: 'input' },
          { text: 'El texto no puede estar vacio.', tone: 'error' },
          { text: 'Ingrese concepto del ingreso: ' },
        ]);
        return;
      }
      setDraftConcept(raw);
      appendLines([
        { text: `> ${raw}`, tone: 'input' },
        ...monthListLines(),
        { text: 'Seleccione el mes (1-12): ' },
      ]);
      setStep('INC_MONTH');
      return;
    }

    if (step === 'INC_MONTH') {
      const m = Number(raw);
      if (!Number.isInteger(m) || m < 1 || m > 12) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          { text: 'Entrada invalida. Elija un mes del 1 al 12.', tone: 'error' },
          { text: 'Seleccione el mes (1-12): ' },
        ]);
        return;
      }
      setDraftMonth(m - 1);
      appendLines([
        { text: `> ${m} (${MONTHS[m - 1]})`, tone: 'input' },
        { text: 'Ingrese el monto (S/): ' },
      ]);
      setStep('INC_AMOUNT');
      return;
    }

    if (step === 'INC_AMOUNT') {
      const res = parsePositiveAmount(raw);
      if (!res.valid || res.value === undefined) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          {
            text: res.error ?? 'Ingrese un monto mayor que cero.',
            tone: 'error',
          },
          { text: 'Ingrese el monto (S/): ' },
        ]);
        return;
      }
      const entry: IncomeEntry = {
        id: `cmd-inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        source: draftConcept,
        amount: res.value,
        month: draftMonth,
        date: getTodayIso(),
        createdAt: Date.now(),
      };
      setSessionIncomes((prev) => [entry, ...prev]);
      appendLines([
        { text: `> S/ ${res.value}`, tone: 'input' },
        {
          text: `Ingreso registrado correctamente en ${MONTHS[draftMonth]}.`,
          tone: 'success',
        },
        ...MENU_LINES,
      ]);
      setStep('MENU');
      return;
    }

    // --- OPCION 2: REGISTRAR GASTO ---
    if (step === 'EXP_CONCEPT') {
      if (!raw) {
        appendLines([
          { text: '> (vacio)', tone: 'input' },
          { text: 'El texto no puede estar vacio.', tone: 'error' },
          { text: 'Ingrese concepto del gasto: ' },
        ]);
        return;
      }
      setDraftConcept(raw);
      appendLines([
        { text: `> ${raw}`, tone: 'input' },
        ...monthListLines(),
        { text: 'Seleccione el mes (1-12): ' },
      ]);
      setStep('EXP_MONTH');
      return;
    }

    if (step === 'EXP_MONTH') {
      const m = Number(raw);
      if (!Number.isInteger(m) || m < 1 || m > 12) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          { text: 'Entrada invalida. Elija un mes del 1 al 12.', tone: 'error' },
          { text: 'Seleccione el mes (1-12): ' },
        ]);
        return;
      }
      setDraftMonth(m - 1);
      appendLines([
        { text: `> ${m} (${MONTHS[m - 1]})`, tone: 'input' },
        ...categoryListLines(categories, false),
        { text: 'Seleccione ID de categoria: ' },
      ]);
      setStep('EXP_CAT');
      return;
    }

    if (step === 'EXP_CAT') {
      const id = Number(raw);
      const found = categories.find((c) => c.id === id && c.id !== 0);
      if (!Number.isInteger(id) || !found) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          { text: 'Categoria no encontrada. Intente nuevamente.', tone: 'error' },
          { text: 'Seleccione ID de categoria: ' },
        ]);
        return;
      }
      setDraftCategoryId(found.id);
      const available = calcMonthIncome(draftMonth) - calcMonthExpense(draftMonth);
      appendLines([
        { text: `> ${found.id} (${found.name})`, tone: 'input' },
        {
          text: `Dinero disponible en ${MONTHS[draftMonth]}: ${formatSolesCompact(available)}`,
        },
        { text: 'Ingrese el monto (S/): ' },
      ]);
      setStep('EXP_AMOUNT');
      return;
    }

    if (step === 'EXP_AMOUNT') {
      const res = parsePositiveAmount(raw);
      if (!res.valid || res.value === undefined) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          {
            text: res.error ?? 'Ingrese un monto mayor que cero.',
            tone: 'error',
          },
          { text: 'Ingrese el monto (S/): ' },
        ]);
        return;
      }
      const available = calcMonthIncome(draftMonth) - calcMonthExpense(draftMonth);
      if (res.value > available) {
        setDraftAmount(res.value);
        appendLines([
          { text: `> S/ ${res.value}`, tone: 'input' },
          { text: '*** ALERTA: DINERO INSUFICIENTE ***', tone: 'alert' },
          {
            text: `No tiene saldo suficiente (${formatSolesCompact(available)} disponible).`,
            tone: 'alert',
          },
          { text: 'Desea continuar de todas formas?' },
          { text: '1. Si, registrar el gasto' },
          { text: '2. No, cancelar el gasto' },
          { text: 'Seleccione una opcion (1-2): ' },
        ]);
        setStep('EXP_CONFIRM_OVER');
        return;
      }
      appendLines([{ text: `> S/ ${res.value}`, tone: 'input' }]);
      finalizeExpense(draftConcept, draftMonth, draftCategoryId, res.value);
      return;
    }

    if (step === 'EXP_CONFIRM_OVER') {
      if (raw === '1') {
        appendLines([{ text: '> 1', tone: 'input' }]);
        finalizeExpense(draftConcept, draftMonth, draftCategoryId, draftAmount);
        return;
      }
      if (raw === '2') {
        appendLines([
          { text: '> 2', tone: 'input' },
          { text: 'Gasto cancelado por el usuario.', tone: 'alert' },
          ...MENU_LINES,
        ]);
        setStep('MENU');
        return;
      }
      appendLines([
        { text: `> ${raw || '(vacio)'}`, tone: 'input' },
        { text: 'Seleccione 1 o 2.', tone: 'error' },
      ]);
      return;
    }

    // --- OPCION 3: AGREGAR CATEGORIA ---
    if (step === 'CAT_PARENT') {
      const pid = Number(raw);
      const found = categories.find((c) => c.id === pid);
      if (!Number.isInteger(pid) || !found) {
        appendLines([
          { text: `> ${raw || '(vacio)'}`, tone: 'input' },
          { text: 'ID padre invalido. Intente nuevamente.', tone: 'error' },
          { text: 'Seleccione ID de la categoria padre: ' },
        ]);
        return;
      }
      setDraftParentId(found.id);
      appendLines([
        { text: `> ${found.id} (${found.name})`, tone: 'input' },
        { text: 'Ingrese nombre de la nueva categoria: ' },
      ]);
      setStep('CAT_NAME');
      return;
    }

    if (step === 'CAT_NAME') {
      if (!raw) {
        appendLines([
          { text: '> (vacio)', tone: 'input' },
          { text: 'El nombre no puede estar vacio.', tone: 'error' },
          { text: 'Ingrese nombre de la nueva categoria: ' },
        ]);
        return;
      }
      const nextId =
        categories.reduce((max, c) => Math.max(max, c.id), 0) + 1;
      const newCat: CategoryNode = {
        id: nextId,
        name: raw,
        parentId: draftParentId,
      };
      const updated = [...categories, newCat];
      const depth = getCategoryDepth(updated, nextId);
      setCategories(updated);
      appendLines([
        { text: `> ${raw}`, tone: 'input' },
        {
          text: `Categoria "${raw}" agregada (ID ${nextId}, nivel ${depth}).`,
          tone: 'success',
        },
        ...MENU_LINES,
      ]);
      setStep('MENU');
      return;
    }

    // --- OPCIONES 4, 5, 6, 8, 9 QUE PIDEN MES ---
    const monthNum = Number(raw);
    if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
      appendLines([
        { text: `> ${raw || '(vacio)'}`, tone: 'input' },
        { text: 'Entrada invalida. Elija un mes del 1 al 12.', tone: 'error' },
        { text: 'Seleccione el mes (1-12): ' },
      ]);
      return;
    }
    const monthIdx = monthNum - 1;
    const prefixMonth: { text: string; tone?: ConsoleLine['tone'] } = {
      text: `> ${monthNum} (${MONTHS[monthIdx]})`,
      tone: 'input',
    };

    if (step === 'SHOW_INC_MONTH') {
      const list = sessionIncomes.filter((i) => i.month === monthIdx);
      const out: { text: string; tone?: ConsoleLine['tone'] }[] = [
        prefixMonth,
        { text: `====== INGRESOS DE ${MONTHS[monthIdx].toUpperCase()} ======` },
      ];
      if (list.length === 0) {
        out.push({ text: 'No hay ingresos registrados en este mes.' });
      } else {
        list.forEach((item, idx) =>
          out.push({
            text: `${idx + 1}. ${item.source} : ${formatSolesCompact(item.amount)}`,
          })
        );
      }
      appendLines([...out, ...MENU_LINES]);
      setStep('MENU');
      return;
    }

    if (step === 'SHOW_EXP_MONTH') {
      const list = sessionExpenses.filter((exp) => exp.month === monthIdx);
      const out: { text: string; tone?: ConsoleLine['tone'] }[] = [
        prefixMonth,
        { text: `====== GASTOS DE ${MONTHS[monthIdx].toUpperCase()} ======` },
      ];
      if (list.length === 0) {
        out.push({ text: 'No hay gastos registrados en este mes.' });
      } else {
        list.forEach((item, idx) => {
          const catName =
            categories.find((c) => c.id === item.categoryId)?.name ?? 'Otros';
          out.push({
            text: `${idx + 1}. [${catName}] ${item.description} : ${formatSolesCompact(item.amount)}`,
          });
        });
      }
      appendLines([...out, ...MENU_LINES]);
      setStep('MENU');
      return;
    }

    if (step === 'SUMMARY_MONTH') {
      const ing = calcMonthIncome(monthIdx);
      const gas = calcMonthExpense(monthIdx);
      const sal = ing - gas;
      appendLines([
        prefixMonth,
        { text: `====== RESUMEN FINANCIERO DE ${MONTHS[monthIdx].toUpperCase()} ======` },
        { text: `Total de ingresos: ${formatSolesCompact(ing)}` },
        { text: `Total de gastos:   ${formatSolesCompact(gas)}` },
        {
          text: `Saldo del mes:     ${formatSolesCompact(sal)}`,
          tone: sal < 0 ? 'alert' : 'success',
        },
        ...MENU_LINES,
      ]);
      setStep('MENU');
      return;
    }

    if (step === 'TREE_MONTH') {
      appendLines([prefixMonth, ...buildArbolLines(monthIdx), ...MENU_LINES]);
      setStep('MENU');
      return;
    }

    if (step === 'REPORT_MONTH') {
      const leaves = getLeafCategories(categories);
      const out: { text: string; tone?: ConsoleLine['tone'] }[] = [
        prefixMonth,
        {
          text: `====== REPORTE POR CATEGORIAS (${MONTHS[monthIdx].toUpperCase()}) ======`,
        },
      ];
      leaves.forEach((leaf) => {
        const tot = calculateCategoryMonthTotal(
          categories,
          sessionExpenses,
          leaf.id,
          monthIdx
        );
        out.push({
          text: `${leaf.name.padEnd(28, ' ')} : ${formatSolesCompact(tot)}`,
          tone: tot > 0 ? 'success' : 'system',
        });
      });
      appendLines([...out, ...MENU_LINES]);
      setStep('MENU');
    }
  };

  const handleApplyToApp = () => {
    onApplySessionToApp({
      categories,
      incomes: sessionIncomes,
      expenses: sessionExpenses,
    });
    setAppliedNotice(true);
  };

  const getPlaceholder = () => {
    switch (step) {
      case 'MENU':
        return 'Escribe una opción del 1 al 11 (Ej. 8)';
      case 'INC_CONCEPT':
        return 'Ej. Sueldo mensual';
      case 'EXP_CONCEPT':
        return 'Ej. Compra de mercado';
      case 'INC_MONTH':
      case 'EXP_MONTH':
      case 'SHOW_INC_MONTH':
      case 'SHOW_EXP_MONTH':
      case 'SUMMARY_MONTH':
      case 'TREE_MONTH':
      case 'REPORT_MONTH':
        return 'Número del mes (1 = Enero .. 12 = Diciembre)';
      case 'EXP_CAT':
      case 'CAT_PARENT':
        return 'ID numérico de categoría (Ej. 5)';
      case 'INC_AMOUNT':
      case 'EXP_AMOUNT':
        return 'Monto en S/ (Ej. 150)';
      case 'EXP_CONFIRM_OVER':
        return 'Escribe 1 para confirmar o 2 para cancelar';
      case 'CAT_NAME':
        return 'Nombre de la nueva categoría';
      case 'EXITED':
        return 'Sesión finalizada. Usa Reiniciar consola para volver al menú.';
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Simulador de consola C++ (Menú de 11 opciones)
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Ejecuta el flujo completo del programa con árbol jerárquico de
              categorías, 12 meses y validación de saldo insuficiente
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadSampleSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              Cargar demo jerárquica
            </button>

            <button
              type="button"
              onClick={resetConsole}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar consola
            </button>

            {(sessionIncomes.length > 0 || sessionExpenses.length > 0) && (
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
            Datos y categorías de consola aplicados correctamente al panel principal.
          </div>
        )}

        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="mt-4 h-[440px] overflow-y-auto rounded-t-xl border border-b-0 border-zinc-800 bg-black p-5 font-mono text-xs leading-6 text-zinc-100 sm:text-sm"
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
              <div
                key={line.id}
                className={`whitespace-pre-wrap break-words ${toneClass}`}
              >
                {line.text || '\u00A0'}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 rounded-b-xl border border-zinc-800 bg-zinc-900 px-4 py-3"
        >
          <span className="font-mono text-sm font-semibold text-emerald-400">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            disabled={step === 'EXITED'}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={getPlaceholder()}
            aria-label="Entrada de consola C++"
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-white placeholder:text-zinc-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={step === 'EXITED'}
            className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            Enviar
          </button>
        </form>
      </section>
    </div>
  );
};
