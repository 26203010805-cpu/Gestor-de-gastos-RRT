import React, { useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  GLOSSARY_ITEMS,
  HIERARCHICAL_CPP_CODE,
  INITIAL_CATEGORIES,
  MONTHS,
  ORIGINAL_CPP_CODE,
  TEAM_MEMBERS,
  getCategoryName,
} from '../data/manualData';
import { FinanceState, UsabilityFeedback } from '../types/finance';

interface ManualSupportViewProps {
  state: FinanceState;
  onImportState: (imported: FinanceState) => void;
  onResetSample: () => void;
  onResetEmpty: () => void;
  onSaveFeedback: (feedback: UsabilityFeedback) => void;
}

export const ManualSupportView: React.FC<ManualSupportViewProps> = ({
  state,
  onImportState,
  onResetSample,
  onResetEmpty,
  onSaveFeedback,
}) => {
  const [codeTab, setCodeTab] = useState<'jerarquico' | 'original'>(
    'jerarquico'
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  const [rating, setRating] = useState<number>(state.feedback?.rating ?? 5);
  const [easeOfUse, setEaseOfUse] = useState<string>(
    state.feedback?.easeOfUse ?? 'Muy fácil e intuitiva'
  );
  const [comment, setComment] = useState<string>(state.feedback?.comment ?? '');
  const [feedbackSaved, setFeedbackSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gpa_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const header = [
      'Tipo',
      'Mes',
      'Categoria',
      'Detalle',
      'Fecha',
      'Monto (S/)',
    ];
    const rows = [
      ...state.extraIncomes.map((i) => [
        'Ingreso',
        MONTHS[i.month] ?? MONTHS[0],
        'Ingreso',
        `"${i.source.replace(/"/g, '""')}"`,
        i.date,
        i.amount.toFixed(2),
      ]),
      ...state.expenses.map((e) => [
        'Gasto',
        MONTHS[e.month] ?? MONTHS[0],
        `"${getCategoryName(state.categories, e.categoryId).replace(/"/g, '""')}"`,
        `"${e.description.replace(/"/g, '""')}"`,
        e.date,
        e.amount.toFixed(2),
      ]),
    ];

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gpa_movimientos_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (
          !Array.isArray(parsed.categories) ||
          !Array.isArray(parsed.expenses)
        ) {
          setImportError(
            'El archivo JSON no tiene el formato válido del árbol de categorías de GPA.'
          );
          return;
        }
        onImportState({
          categories:
            parsed.categories.length > 0
              ? parsed.categories
              : INITIAL_CATEGORIES,
          monthlyBudgets:
            parsed.monthlyBudgets && typeof parsed.monthlyBudgets === 'object'
              ? parsed.monthlyBudgets
              : {},
          selectedMonth:
            typeof parsed.selectedMonth === 'number' &&
            parsed.selectedMonth >= 0 &&
            parsed.selectedMonth <= 11
              ? parsed.selectedMonth
              : 10,
          extraIncomes: Array.isArray(parsed.extraIncomes)
            ? parsed.extraIncomes
            : [],
          expenses: parsed.expenses,
          feedback: parsed.feedback ?? null,
        });
        setImportSuccess('Datos cargados correctamente desde el archivo.');
      } catch {
        setImportError('No se pudo leer el archivo JSON seleccionado.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyCode = async () => {
    const code =
      codeTab === 'jerarquico' ? HIERARCHICAL_CPP_CODE : ORIGINAL_CPP_CODE;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveFeedback({
      rating,
      easeOfUse,
      comment: comment.trim(),
      submittedAt: new Date().toLocaleDateString('es-PE'),
    });
    setFeedbackSaved(true);
    setTimeout(() => setFeedbackSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Respaldo en archivo */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="border-b border-zinc-800 pb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Respaldo y guardado en archivo
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Tus categorías, presupuestos y movimientos de los 12 meses se
            guardan automáticamente en este navegador y puedes exportarlos
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            Guardar respaldo (.json)
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Exportar Excel / CSV
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
          >
            <Upload className="h-4 w-4" />
            Cargar archivo (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />

          <button
            type="button"
            onClick={onResetSample}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            Restaurar datos de ejemplo
          </button>

          <button
            type="button"
            onClick={onResetEmpty}
            className="inline-flex items-center gap-2 rounded-lg border border-red-900/70 bg-zinc-900 px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-950/50 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            Iniciar en cero
          </button>
        </div>

        {importError && (
          <p className="mt-3 text-xs font-medium text-red-400" role="alert">
            {importError}
          </p>
        )}
        {importSuccess && (
          <p className="mt-3 text-xs font-medium text-emerald-400" role="status">
            {importSuccess}
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-800 pt-4 text-xs text-zinc-400 sm:grid-cols-3">
          <div>
            Categorías en el árbol:{' '}
            <span className="font-mono font-semibold text-white tabular-nums">
              {state.categories.filter((c) => c.id !== 0).length}
            </span>
          </div>
          <div>
            Ingresos registrados:{' '}
            <span className="font-mono font-semibold text-white tabular-nums">
              {state.extraIncomes.length}
            </span>
          </div>
          <div>
            Gastos almacenados:{' '}
            <span className="font-mono font-semibold text-white tabular-nums">
              {state.expenses.length}
            </span>
          </div>
        </div>
      </section>

      {/* Retroalimentación de usabilidad */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="border-b border-zinc-800 pb-4">
          <h2 className="font-display text-base font-semibold text-white">
            Retroalimentación de usabilidad
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Evalúa qué tan intuitiva te resulta la aplicación GPA para medir
            la satisfacción del usuario
          </p>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-zinc-300">
                Satisfacción general (1 a 5 estrellas)
              </span>
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    aria-label={`${num} estrellas`}
                    className={`rounded-lg border p-2 transition-colors ${
                      num <= rating
                        ? 'border-amber-700 bg-amber-950/60 text-amber-400'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-600 hover:text-zinc-400'
                    }`}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={num <= rating ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono text-xs font-medium text-zinc-400 tabular-nums">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="feedback-facilidad"
                className="block text-xs font-medium text-zinc-300"
              >
                Percepción de facilidad de uso
              </label>
              <select
                id="feedback-facilidad"
                value={easeOfUse}
                onChange={(e) => setEaseOfUse(e.target.value)}
                className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Muy fácil e intuitiva">
                  Muy fácil e intuitiva
                </option>
                <option value="Fácil, cumple lo necesario">
                  Fácil, cumple lo necesario
                </option>
                <option value="Regular, puede mejorar">
                  Regular, puede mejorar
                </option>
                <option value="Difícil de entender">Difícil de entender</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="feedback-comentario"
              className="block text-xs font-medium text-zinc-300"
            >
              Sugerencias o comentarios
            </label>
            <textarea
              id="feedback-comentario"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Escribe qué te pareció el árbol jerárquico, el historial anual o las alertas..."
              className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="text-xs text-zinc-400">
              {state.feedback
                ? `Última evaluación guardada el ${state.feedback.submittedAt} (${state.feedback.rating}/5)`
                : 'Aún no has enviado una evaluación.'}
            </div>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              Guardar evaluación
            </button>
          </div>

          {feedbackSaved && (
            <p className="text-xs font-medium text-emerald-400" role="status">
              Gracias por tu retroalimentación. Tu valoración quedó registrada.
            </p>
          )}
        </form>
      </section>

      {/* Código fuente C++ */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-2.5">
            <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Código fuente en C++ (Dev-C++)
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Compara la nueva arquitectura con árbol jerárquico y 12 meses
                frente a la versión inicial del manual
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 p-1">
              <button
                type="button"
                onClick={() => setCodeTab('jerarquico')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  codeTab === 'jerarquico'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Árbol jerárquico (Actual)
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('original')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  codeTab === 'original'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Versión inicial
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Código copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copiar C++</span>
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="mt-4 max-h-96 overflow-auto rounded-lg border border-zinc-800 bg-black p-4 font-mono text-xs leading-6 text-zinc-100">
          <code>
            {codeTab === 'jerarquico'
              ? HIERARCHICAL_CPP_CODE
              : ORIGINAL_CPP_CODE}
          </code>
        </pre>
      </section>

      {/* Glosario y Equipo */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-zinc-800 bg-zinc-950 lg:col-span-8">
          <div className="border-b border-zinc-800 px-6 py-4">
            <h2 className="font-display text-base font-semibold text-white">
              Glosario de términos
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs font-medium text-zinc-400">
                  <th className="px-6 py-2.5">Término</th>
                  <th className="px-6 py-2.5">Significado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {GLOSSARY_ITEMS.map((g) => (
                  <tr key={g.term}>
                    <td className="px-6 py-2.5 font-mono text-xs font-semibold text-emerald-300">
                      {g.term}
                    </td>
                    <td className="px-6 py-2.5 text-zinc-300">{g.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-4">
          <h2 className="font-display text-base font-semibold text-white">
            Integrantes del proyecto
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            RRT-Incorporation · Universidad Nacional Tecnológica de Lima Sur
            (UNTELS)
          </p>
          <ul className="mt-4 divide-y divide-zinc-800/80 text-sm text-zinc-300">
            {TEAM_MEMBERS.map((member) => (
              <li key={member} className="py-2.5">
                {member}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
