import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, FolderPlus } from 'lucide-react';
import {
  MONTHS,
  calculateCategoryMonthTotal,
  getLeafCategories,
  getOrderedCategoryOptions,
  getTreeStats,
} from '../data/manualData';
import { CategoryNode, Expense } from '../types/finance';
import { formatSoles } from '../utils/format';

interface CategoryTreeViewProps {
  categories: CategoryNode[];
  expenses: Expense[];
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
  onAddCategory: (parentId: number, name: string) => void;
}

export const CategoryTreeView: React.FC<CategoryTreeViewProps> = ({
  categories,
  expenses,
  selectedMonth,
  onSelectMonth,
  onAddCategory,
}) => {
  const [parentId, setParentId] = useState<number>(1);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [catError, setCatError] = useState<string | null>(null);
  const [catSuccess, setCatSuccess] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<number>>(new Set());

  const stats = useMemo(() => getTreeStats(categories), [categories]);
  const leafCategories = useMemo(
    () => getLeafCategories(categories),
    [categories]
  );
  const parentOptions = useMemo(
    () => getOrderedCategoryOptions(categories, 0),
    [categories]
  );

  const totalMonthExpenses = useMemo(
    () =>
      expenses
        .filter((e) => e.month === selectedMonth)
        .reduce((acc, e) => acc + e.amount, 0),
    [expenses, selectedMonth]
  );

  const toggleCollapse = (id: number) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) {
      setCatError('El nombre de la nueva categoría no puede estar vacío.');
      return;
    }
    const duplicate = categories.some(
      (c) => c.name.toLowerCase() === cleaned.toLowerCase()
    );
    if (duplicate) {
      setCatError('Ya existe una categoría con ese nombre.');
      return;
    }

    onAddCategory(parentId, cleaned);
    setNewCategoryName('');
    setCatError(null);
    setCatSuccess(`Categoría "${cleaned}" agregada correctamente.`);
    setTimeout(() => setCatSuccess(null), 3000);
  };

  const renderTreeNode = (node: CategoryNode, depth: number): React.ReactNode => {
    const children = categories
      .filter((c) => c.parentId === node.id)
      .sort((a, b) => a.id - b.id);
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedIds.has(node.id);
    const amount = calculateCategoryMonthTotal(
      categories,
      expenses,
      node.id,
      selectedMonth
    );
    const share =
      totalMonthExpenses > 0 ? (amount / totalMonthExpenses) * 100 : 0;

    return (
      <div key={node.id}>
        <div
          className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-zinc-900/70 ${
            depth === 0 ? 'bg-zinc-900/50 font-semibold text-white' : ''
          }`}
          style={{ paddingLeft: `${depth * 20 + 12}px` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleCollapse(node.id)}
                className="rounded p-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                aria-label={isCollapsed ? 'Expandir rama' : 'Contraer rama'}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            ) : (
              <span className="inline-block w-5 text-center font-mono text-xs text-zinc-600">
                └
              </span>
            )}
            <span className="font-mono text-xs text-zinc-500">
              {node.id === 0 ? 'Raíz' : `${node.id}.`}
            </span>
            <span
              className={`truncate ${
                depth <= 1 ? 'font-medium text-zinc-100' : 'text-zinc-300'
              }`}
            >
              {node.name}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
            <span className="hidden text-xs text-zinc-500 sm:inline">
              {Math.round(share)}%
            </span>
            <span
              className={`text-sm font-medium ${
                amount > 0 ? 'text-white' : 'text-zinc-600'
              }`}
            >
              {formatSoles(amount)}
            </span>
          </div>
        </div>

        {hasChildren && !isCollapsed && (
          <div className="space-y-0.5">
            {children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const rootNode = categories.find((c) => c.id === 0) ?? categories[0];

  return (
    <div className="space-y-6">
      {/* Estadísticas del árbol (estadisticasArbol) */}
      <section
        aria-label="Estadísticas del árbol de categorías"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">
            Cantidad de categorías
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {stats.totalCategories}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Nodos registrados bajo Gastos totales
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">
            Categorías terminales (hojas)
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            {stats.leafCount}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Subcategorías finales sin ramas hijas
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <p className="text-sm font-medium text-zinc-400">Altura del árbol</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {stats.maxDepth}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Profundidad máxima de niveles jerárquicos
          </p>
        </div>
      </section>

      {/* Agregar nueva categoría (agregarCategoria) */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="border-b border-zinc-800 pb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Agregar nueva categoría al árbol
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Elige una categoría padre existente para crear una nueva subcategoría
          </p>
        </div>

        <form onSubmit={handleCreateCategory} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label
                htmlFor="tree-parent-cat"
                className="block text-xs font-medium text-zinc-300"
              >
                Categoría padre
              </label>
              <select
                id="tree-parent-cat"
                value={parentId}
                onChange={(e) => setParentId(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value={0}>0. Gastos totales (Nivel principal)</option>
                {parentOptions.map(({ node, depth }) => (
                  <option key={node.id} value={node.id}>
                    {'\u00A0\u00A0'.repeat(depth)}
                    {node.id}. {node.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="tree-new-cat"
                className="block text-xs font-medium text-zinc-300"
              >
                Nombre de la nueva categoría
              </label>
              <input
                id="tree-new-cat"
                type="text"
                maxLength={50}
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (catError) setCatError(null);
                }}
                placeholder="Ej. Mascotas, Gimnasio o Libros"
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap"
              >
                <FolderPlus className="h-4 w-4" />
                <span>Agregar</span>
              </button>
            </div>
          </div>

          {catError && (
            <p className="text-xs font-medium text-red-400" role="alert">
              {catError}
            </p>
          )}
          {catSuccess && (
            <p className="text-xs font-medium text-emerald-400" role="status">
              {catSuccess}
            </p>
          )}
        </form>
      </section>

      {/* Árbol interactivo + Reporte de categorías terminales */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-800 pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Árbol jerárquico de gastos
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Cada nodo padre suma automáticamente todas sus subcategorías
              </p>
            </div>

            <select
              aria-label="Mes del árbol"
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
          </div>

          <div className="mt-4 space-y-1">
            {rootNode && renderTreeNode(rootNode, 0)}
          </div>
        </section>

        {/* Reporte por categorías terminales (reporteCategorias) */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-950 lg:col-span-5">
          <div className="border-b border-zinc-800 px-6 py-4">
            <h2 className="font-display text-base font-semibold text-white">
              Reporte por categorías terminales
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Mes seleccionado: {MONTHS[selectedMonth]}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-2.5">Categoría final</th>
                  <th className="px-6 py-2.5 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {leafCategories.map((cat) => {
                  const total = calculateCategoryMonthTotal(
                    categories,
                    expenses,
                    cat.id,
                    selectedMonth
                  );
                  return (
                    <tr key={cat.id} className="hover:bg-zinc-900/40">
                      <td className="px-6 py-2.5 text-zinc-200">{cat.name}</td>
                      <td
                        className={`px-6 py-2.5 text-right font-mono tabular-nums ${
                          total > 0 ? 'font-medium text-white' : 'text-zinc-600'
                        }`}
                      >
                        {formatSoles(total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-700 bg-zinc-900/60 font-semibold">
                  <td className="px-6 py-3 text-white">Total de gastos</td>
                  <td className="px-6 py-3 text-right font-mono text-white tabular-nums">
                    {formatSoles(totalMonthExpenses)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
