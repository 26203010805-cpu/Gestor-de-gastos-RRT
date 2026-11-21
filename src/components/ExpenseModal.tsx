import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES } from '../data/manualData';
import { CategoryId } from '../types/finance';
import { getTodayIso, parsePositiveAmount } from '../utils/format';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExpense: (data: {
    category: CategoryId;
    amount: number;
    description: string;
    date: string;
  }) => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onAddExpense,
}) => {
  const [category, setCategory] = useState<CategoryId>('comida');
  const [amountInput, setAmountInput] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setAmountInput('');
      setDescription('');
      setDate(getTodayIso());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = parsePositiveAmount(amountInput);
    if (!validation.valid || validation.value === undefined) {
      setError(validation.error ?? 'Monto inválido.');
      return;
    }

    const chosenMeta = CATEGORIES.find((c) => c.id === category);
    onAddExpense({
      category,
      amount: validation.value,
      description:
        description.trim() || `Gasto en ${chosenMeta?.label ?? 'Otros'}`,
      date: date || getTodayIso(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-registrar-gasto"
    >
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <h2
            id="modal-registrar-gasto"
            className="font-display text-lg font-semibold text-white"
          >
            Registrar nuevo gasto
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <span className="block text-sm font-medium text-zinc-300">
              Categoría (1–4)
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <span>
                      {cat.code}. {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-monto-gasto"
              className="block text-sm font-medium text-zinc-300"
            >
              Monto del gasto (S/)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm text-zinc-400">
                S/
              </span>
              <input
                id="modal-monto-gasto"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                autoFocus
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 font-mono text-sm text-white placeholder:text-zinc-500 tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            {error && (
              <p className="mt-1.5 text-xs font-medium text-red-400" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="modal-descripcion-gasto"
                className="block text-sm font-medium text-zinc-300"
              >
                Detalle (opcional)
              </label>
              <input
                id="modal-descripcion-gasto"
                type="text"
                maxLength={80}
                placeholder="Ej. Almuerzo menú"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="modal-fecha-gasto"
                className="block text-sm font-medium text-zinc-300"
              >
                Fecha
              </label>
              <input
                id="modal-fecha-gasto"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              Guardar gasto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
