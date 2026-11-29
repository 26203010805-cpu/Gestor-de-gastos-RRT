import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import {
  MONTHS,
  calculateCategoryMonthTotal,
  getLeafCategories,
  getOrderedCategoryOptions,
  getTreeStats,
  isCategoryDescendantOrSelf,
} from '../data/manualData';
import { CategoryNode, Expense } from '../types/finance';
import { formatSoles } from '../utils/format';

interface CategoryTreeViewProps {
  categories: CategoryNode[];
  expenses: Expense[];
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
  onAddCategory: (parentId: number, name: string) => void;
  onUpdateCategory: (
    id: number,
    name: string,
    parentId: number | null
  ) => void;
  onDeleteCategory: (id: number) => void;
}

export const CategoryTreeView: React.FC<CategoryTreeViewProps> = ({
  categories,
  expenses,
  selectedMonth,
  onSelectMonth,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [parentId, setParentId] = useState<number>(1);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [catError, setCatError] = useState<string | null>(null);
  const [catSuccess, setCatSuccess] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<number>>(new Set());

  // Inline edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editParentId, setEditParentId] = useState<number>(0);
  const [editError, setEditError] = useState<string | null>(null);

  // Inline delete confirmation state
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [treeActionNotice, setTreeActionNotice] = useState<string | null>(null);

  const stats = useMemo(() => getTreeStats(categories), [categories]);
  const leafCategories = useMemo(
    () => getLeafCategories(categories),
    [categories]
  );
  const parentOptions = useMemo(
    () => getOrderedCategoryOptions(categories, 0),
    [categories]
  );

  const safeCreateParentId = useMemo(() => {
    if (categories.some((c) => c.id === parentId)) return parentId;
    return 0;
  }, [categories, parentId]);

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

    onAddCategory(safeCreateParentId, cleaned);
    setNewCategoryName('');
    setCatError(null);
    setCatSuccess(`Categoría "${cleaned}" agregada correctamente.`);
    setTimeout(() => setCatSuccess(null), 3000);
  };

  const startEditingNode = (node: CategoryNode) => {
    setDeletingId(null);
    setEditingId(node.id);
    setEditName(node.name);
    setEditParentId(node.parentId ?? 0);
    setEditError(null);
  };

  const cancelEditingNode = () => {
    setEditingId(null);
    setEditError(null);
  };

  const handleSaveEdit = (e: React.FormEvent, node: CategoryNode) => {
    e.preventDefault();
    const cleaned = editName.trim();
    if (!cleaned) {
      setEditError('El nombre de la categoría no puede estar vacío.');
      return;
    }
    const duplicate = categories.some(
      (c) =>
        c.id !== node.id && c.name.toLowerCase() === cleaned.toLowerCase()
    );
    if (duplicate) {
      setEditError('Ya existe otra categoría con ese nombre.');
      return;
    }

    if (
      node.id !== 0 &&
      isCategoryDescendantOrSelf(categories, editParentId, node.id)
    ) {
      setEditError('No puedes mover una categoría dentro de sí misma.');
      return;
    }

    onUpdateCategory(
      node.id,
      cleaned,
      node.id === 0 ? null : editParentId
    );
    setEditingId(null);
    setEditError(null);
    setTreeActionNotice(`Categoría "${cleaned}" actualizada correctamente.`);
    setTimeout(() => setTreeActionNotice(null), 3000);
  };

  const handleConfirmDelete = (node: CategoryNode) => {
    onDeleteCategory(node.id);
    setDeletingId(null);
    if (editingId === node.id) setEditingId(null);
    setTreeActionNotice(
      `Categoría "${node.name}" eliminada. Sus subcategorías y gastos fueron reasignados.`
    );
    setTimeout(() => setTreeActionNotice(null), 4000);
  };

  const renderTreeNode = (node: CategoryNode, depth: number): React.ReactNode => {
    const children = categories
      .filter((c) => c.parentId === node.id)
      .sort((a, b) => a.id - b.id);
    const hasChildren = children.length > 0;
    const isCollapsed = collapsedIds.has(node.id);
    const isEditing = editingId === node.id;
    const isDeleting = deletingId === node.id;
    const amount = calculateCategoryMonthTotal(
      categories,
      expenses,
      node.id,
      selectedMonth
    );
    const share =
      totalMonthExpenses > 0 ? (amount / totalMonthExpenses) * 100 : 0;

    const validEditParents = parentOptions.filter(
      ({ node: opt }) =>
        opt.id !== node.id &&
        !isCategoryDescendantOrSelf(categories, opt.id, node.id)
    );

    const directExpensesCount = expenses.filter(
      (exp) => exp.categoryId === node.id
    ).length;

    return (
      <div key={node.id}>
        <div
          className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-zinc-900/70 ${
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

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden font-mono text-xs text-zinc-500 tabular-nums sm:inline">
              {Math.round(share)}%
            </span>
            <span
              className={`font-mono text-sm font-medium tabular-nums ${
                amount > 0 ? 'text-white' : 'text-zinc-600'
              }`}
            >
              {formatSoles(amount)}
            </span>

            <div className="flex items-center gap-0.5 border-l border-zinc-800 pl-2">
              <button
                type="button"
                onClick={() => startEditingNode(node)}
                className="rounded p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                aria-label={`Editar ${node.name}`}
                title="Modificar categoría"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              {node.id !== 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setDeletingId(isDeleting ? null : node.id);
                  }}
                  className="rounded p-1.5 text-zinc-400 transition-colors hover:bg-red-950/60 hover:text-red-400"
                  aria-label={`Eliminar ${node.name}`}
                  title="Eliminar categoría"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Editor en línea de categoría */}
        {isEditing && (
          <form
            onSubmit={(e) => handleSaveEdit(e, node)}
            className="my-1.5 rounded-lg border border-zinc-700 bg-zinc-900 p-3"
            style={{ marginLeft: `${depth * 20 + 12}px` }}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className={node.id === 0 ? 'sm:col-span-8' : 'sm:col-span-5'}>
                <label
                  htmlFor={`edit-name-${node.id}`}
                  className="block text-xs font-medium text-zinc-400"
                >
                  Nombre de la categoría
                </label>
                <input
                  id={`edit-name-${node.id}`}
                  type="text"
                  maxLength={50}
                  value={editName}
                  onChange={(e) => {
                    setEditName(e.target.value);
                    if (editError) setEditError(null);
                  }}
                  className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {node.id !== 0 && (
                <div className="sm:col-span-4">
                  <label
                    htmlFor={`edit-parent-${node.id}`}
                    className="block text-xs font-medium text-zinc-400"
                  >
                    Categoría padre
                  </label>
                  <select
                    id={`edit-parent-${node.id}`}
                    value={editParentId}
                    onChange={(e) => setEditParentId(Number(e.target.value))}
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value={0}>0. Gastos totales (Principal)</option>
                    {validEditParents.map(({ node: opt, depth: optDepth }) => (
                      <option key={opt.id} value={opt.id}>
                        {'\u00A0\u00A0'.repeat(optDepth)}
                        {opt.id}. {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-end gap-2 sm:col-span-3">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Guardar</span>
                </button>
                <button
                  type="button"
                  onClick={cancelEditingNode}
                  className="inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-950 p-1.5 text-zinc-300 hover:bg-zinc-800"
                  aria-label="Cancelar edición"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {editError && (
              <p className="mt-2 text-xs font-medium text-red-400" role="alert">
                {editError}
              </p>
            )}
          </form>
        )}

        {/* Confirmación en línea para eliminar categoría */}
        {isDeleting && (
          <div
            className="my-1.5 flex flex-col justify-between gap-3 rounded-lg border border-red-900/70 bg-red-950/35 p-3 sm:flex-row sm:items-center"
            style={{ marginLeft: `${depth * 20 + 12}px` }}
          >
            <div className="text-xs text-red-200">
              <span className="font-semibold">
                ¿Eliminar &ldquo;{node.name}&rdquo;?
              </span>{' '}
              {(hasChildren || directExpensesCount > 0) && (
                <span className="text-red-300/90">
                  {hasChildren
                    ? `Sus ${children.length} subcategoría(s) subirán al nivel superior. `
                    : ''}
                  {directExpensesCount > 0
                    ? `Sus ${directExpensesCount} gasto(s) serán reasignados.`
                    : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDelete(node)}
                className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-500 whitespace-nowrap"
              >
                Eliminar
              </button>
            </div>
          </div>
        )}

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
            Nodos registrados bajo {rootNode?.name ?? 'Gastos totales'}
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
                value={safeCreateParentId}
                onChange={(e) => setParentId(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value={0}>
                  0. {rootNode?.name ?? 'Gastos totales'} (Nivel principal)
                </option>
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
                Usa los íconos de editar o eliminar en cualquier categoría para
                renombrarla, moverla o quitarla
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

          {treeActionNotice && (
            <div
              className="mt-3 rounded-lg border border-emerald-800/80 bg-emerald-950/50 px-3.5 py-2 text-xs font-medium text-emerald-300"
              role="status"
            >
              {treeActionNotice}
            </div>
          )}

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
