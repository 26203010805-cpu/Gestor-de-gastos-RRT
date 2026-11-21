export function formatSoles(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(safe));

  return safe < 0 ? `-S/ ${formatted}` : `S/ ${formatted}`;
}

export function formatSolesCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.round(safe * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(safe));

  return safe < 0 ? `-S/ ${formatted}` : `S/ ${formatted}`;
}

export interface ValidationResult {
  valid: boolean;
  value?: number;
  error?: string;
}

export function parsePositiveAmount(raw: string): ValidationResult {
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) {
    return {
      valid: false,
      error: 'Ingresa un monto numérico en soles.',
    };
  }
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Solo se permiten valores numéricos reales (sin letras ni símbolos).',
    };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return {
      valid: false,
      error: 'El número ingresado no es válido.',
    };
  }
  if (num <= 0) {
    return {
      valid: false,
      error: 'No se aceptan montos negativos ni iguales a cero.',
    };
  }
  return {
    valid: true,
    value: Math.round(num * 100) / 100,
  };
}

export function parseNonNegativeAmount(raw: string): ValidationResult {
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) {
    return {
      valid: false,
      error: 'Ingresa un monto numérico válido.',
    };
  }
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Ingresa estrictamente valores numéricos (sin letras).',
    };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) {
    return {
      valid: false,
      error: 'El valor no puede ser negativo.',
    };
  }
  return {
    valid: true,
    value: Math.round(num * 100) / 100,
  };
}

export interface TextBarResult {
  totalBars: number;
  renderedBars: string;
  truncated: boolean;
  unitValue: number;
}

export function generateTextBars(
  amount: number,
  unitValue = 20,
  maxDisplayBars = 120
): TextBarResult {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const safeUnit = Math.max(1, unitValue);
  const totalBars = Math.floor(safeAmount / safeUnit);
  const truncated = totalBars > maxDisplayBars;
  const countToRender = truncated ? maxDisplayBars : totalBars;
  return {
    totalBars,
    renderedBars: '|'.repeat(countToRender),
    truncated,
    unitValue: safeUnit,
  };
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) return isoDate;
  return `${day} ${months[monthIdx]} ${parts[0]}`;
}
