import { CategoryId, FinanceState } from '../types/finance';

export interface CategoryMeta {
  id: CategoryId;
  code: number;
  label: string;
  description: string;
  barColor: string;
  dotColor: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'comida',
    code: 1,
    label: 'Comida',
    description: 'Menú, mercado, abarrotes y cafés',
    barColor: 'bg-emerald-600',
    dotColor: 'text-emerald-700',
  },
  {
    id: 'transporte',
    code: 2,
    label: 'Transporte',
    description: 'Metropolitano, corredor, pasajes y taxi',
    barColor: 'bg-sky-600',
    dotColor: 'text-sky-700',
  },
  {
    id: 'ocio',
    code: 3,
    label: 'Ocio',
    description: 'Salidas, cine, suscripciones y recreación',
    barColor: 'bg-amber-600',
    dotColor: 'text-amber-700',
  },
  {
    id: 'otros',
    code: 4,
    label: 'Otros',
    description: 'Copias, recargas, farmacia e imprevistos',
    barColor: 'bg-slate-600',
    dotColor: 'text-slate-700',
  },
];

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[3];
}

export function getCategoryByCode(code: number): CategoryMeta | null {
  return CATEGORIES.find((c) => c.code === code) ?? null;
}

export const INITIAL_SAMPLE_STATE: FinanceState = {
  monthlyBaseIncome: 2000,
  extraIncomes: [
    {
      id: 'inc-sample-1',
      source: 'Propinas y trabajos extras',
      amount: 150,
      date: '2026-11-10',
      createdAt: 1762732800000,
    },
  ],
  budget: 1000,
  expenses: [
    {
      id: 'exp-sample-1',
      category: 'comida',
      amount: 123,
      description: 'Compras semanales de mercado y menú',
      date: '2026-11-12',
      createdAt: 1762905600000,
    },
    {
      id: 'exp-sample-2',
      category: 'transporte',
      amount: 65,
      description: 'Recarga de tarjeta Lima Pass y pasajes',
      date: '2026-11-13',
      createdAt: 1762992000000,
    },
    {
      id: 'exp-sample-3',
      category: 'ocio',
      amount: 90,
      description: 'Entrada al cine y salida de fin de semana',
      date: '2026-11-15',
      createdAt: 1763164800000,
    },
    {
      id: 'exp-sample-4',
      category: 'otros',
      amount: 42.5,
      description: 'Impresiones universitarias y recarga móvil',
      date: '2026-11-17',
      createdAt: 1763337600000,
    },
  ],
  feedback: null,
};

export const EMPTY_STATE: FinanceState = {
  monthlyBaseIncome: 0,
  extraIncomes: [],
  budget: 0,
  expenses: [],
  feedback: null,
};

export const TEAM_MEMBERS = [
  'Yahuana Rojas Bryan',
  'Vidal Valdivia Carlos Gabriel',
  'Soto Zafra Efrain Mauricio',
  'Tito Salinas Diego Fabrizio',
  'Yauricasa Rojas Carlos Andrés',
  'Vila Maldonado Graciela Jazmine',
];

export const TROUBLESHOOTING_ITEMS = [
  {
    symptom: 'La ventana de la consola se cierra instantáneamente al terminar.',
    cause: 'El flujo llega al return 0 sin detenerse en sistemas operativos actuales.',
    solution:
      'En esta versión web el resumen permanece visible de forma permanente; en C++ se usa system("pause") o ejecución desde consola CMD activa.',
  },
  {
    symptom: 'Cálculos extraños o infinitos en el saldo mensual.',
    cause: 'El usuario digitó caracteres alfabéticos (letras) o negativos en campos flotantes (float).',
    solution:
      'Se implementó validación estricta de entrada numérica positiva y limpieza de flujo ante caracteres inválidos.',
  },
  {
    symptom: 'Incoherencia visual en la escala del gráfico de texto impreso.',
    cause: 'Desfase técnico entre la escala real del bucle (/ 20) y el comentario explicativo (S/ 50).',
    solution:
      'Se unificó el código y la leyenda visual para reflejar con precisión que cada barra "|" equivale a S/ 20.',
  },
  {
    symptom: 'Las categorías elegidas no se reflejaban en el resumen.',
    cause: 'La versión inicial acumulaba todos los montos únicamente en totalGastos.',
    solution:
      'Ahora se totaliza por separado Comida, Transporte, Ocio y Otros con porcentaje y gráfico por categoría.',
  },
];

export const GLOSSARY_ITEMS = [
  { term: 'Variable', meaning: 'Espacio donde el programa guarda un dato' },
  { term: 'float', meaning: 'Tipo de dato para números con decimales' },
  { term: 'int', meaning: 'Tipo de dato para números enteros' },
  { term: 'char', meaning: "Tipo de dato para una letra, como 's' o 'n'" },
  { term: 'cin', meaning: 'Instrucción para leer lo que escribe el usuario' },
  { term: 'cout', meaning: 'Instrucción para mostrar texto en pantalla' },
  { term: 'do-while', meaning: 'Ciclo que se repite mientras se cumpla una condición' },
  { term: 'for', meaning: 'Ciclo que se repite una cantidad de veces' },
  { term: 'if-else', meaning: 'Decisión: si pasa algo hace una cosa, si no, hace otra' },
  { term: 'Ingreso', meaning: 'Dinero que recibe el usuario en el mes' },
  { term: 'Presupuesto', meaning: 'Dinero máximo que el usuario planea gastar' },
  { term: 'Saldo', meaning: 'Dinero que queda: ingreso menos gastos' },
  { term: 'Dev-C++', meaning: 'Programa donde se escribe y ejecuta el código C++' },
  { term: '.exe', meaning: 'Archivo ejecutable compilado para abrir el programa en Windows' },
];

export const ORIGINAL_CPP_CODE = `#include <iostream>
using namespace std;

int main() {
    float ingreso = 0, gasto = 0, totalGastos = 0, saldo = 0, presupuesto = 0;
    float monto;
    int categoria;
    char otro;

    cout << "=== GESTOR DE GASTOS PERSONALES ===" << endl << endl;
    cout << "Ingrese su ingreso mensual: S/ ";
    cin >> ingreso;
    cout << endl;

    cout << "Ingrese su presupuesto mensual: S/ ";
    cin >> presupuesto;
    cout << endl;

    do {
        cout << "--- Registrar Gasto ---" << endl;
        cout << "Categorias:" << endl;
        cout << "1. Comida" << endl;
        cout << "2. Transporte" << endl;
        cout << "3. Ocio" << endl;
        cout << "4. Otros" << endl;
        cout << "Elija categoria: ";
        cin >> categoria;

        cout << "Ingrese el monto del gasto: S/ ";
        cin >> monto;

        totalGastos = totalGastos + monto;
        cout << "Gasto registrado correctamente." << endl << endl;

        cout << "Desea ingresar otro gasto? (s/n): ";
        cin >> otro;
        cout << endl;

    } while (otro == 's' || otro == 'S');

    saldo = ingreso - totalGastos;

    cout << "========== RESUMEN ==========" << endl;
    cout << "Ingreso mensual: S/ " << ingreso << endl;
    cout << "Total gastos:    S/ " << totalGastos << endl;
    cout << "Saldo:           S/ " << saldo << endl << endl;

    if (totalGastos > presupuesto) {
        cout << "*** ALERTA: Has superado tu presupuesto! ***" << endl;
        cout << "Te pasaste por: S/ " << totalGastos - presupuesto << endl << endl;
    } else {
        cout << "Estas dentro de tu presupuesto." << endl << endl;
    }

    // Grafico de texto (nota original: corregir escala S/ 20 vs S/ 50)
    cout << "--- GRAFICO DE TEXTO ---" << endl;
    cout << "Ingresos: ";
    for (int i = 0; i < ingreso / 20; i++) {
        cout << "|";
    }
    cout << " S/ " << ingreso << endl;

    cout << "Gastos:   ";
    for (int i = 0; i < totalGastos / 20; i++) {
        cout << "|";
    }
    cout << " S/ " << totalGastos << endl;

    cout << endl << "Gracias por usar el Gestor de Gastos Personales." << endl;
    cout << endl << "Presione cualquier tecla para salir...";
    system("pause");
    return 0;
}`;

export const IMPROVED_CPP_CODE = `#include <iostream>
#include <fstream>
#include <limits>
#include <string>
using namespace std;

// Lee un numero decimal validado (no acepta letras ni negativos)
float leerMontoValido(const string& mensaje, bool permitirCero = false) {
    float valor;
    while (true) {
        cout << mensaje;
        if (cin >> valor && (permitirCero ? valor >= 0 : valor > 0)) {
            return valor;
        }
        cout << "Error: Ingrese un monto numerico valido mayor a cero." << endl;
        cin.clear();
        cin.ignore(numeric_limits<streamsize>::max(), '\\n');
    }
}

int leerCategoriaValida() {
    int cat;
    while (true) {
        cout << "Elija categoria (1-4): ";
        if (cin >> cat && cat >= 1 && cat <= 4) {
            return cat;
        }
        cout << "Error: Seleccione una categoria valida entre 1 y 4." << endl;
        cin.clear();
        cin.ignore(numeric_limits<streamsize>::max(), '\\n');
    }
}

void mostrarGraficoTexto(const string& etiqueta, float monto) {
    // Escala unificada: cada '|' equivale exactamente a S/ 20
    cout << etiqueta;
    int barras = static_cast<int>(monto / 20.0f);
    for (int i = 0; i < barras; i++) {
        cout << "|";
    }
    cout << " S/ " << monto << endl;
}

void guardarResumenEnArchivo(float ingreso, float presupuesto, float catTotales[], float totalGastos, float saldo) {
    ofstream archivo("gpa_resumen.txt");
    if (archivo.is_open()) {
        archivo << "=== GPA - RESUMEN MENSUAL ===" << endl;
        archivo << "Ingreso mensual: S/ " << ingreso << endl;
        archivo << "Presupuesto:     S/ " << presupuesto << endl;
        archivo << "Comida:          S/ " << catTotales[0] << endl;
        archivo << "Transporte:      S/ " << catTotales[1] << endl;
        archivo << "Ocio:            S/ " << catTotales[2] << endl;
        archivo << "Otros:           S/ " << catTotales[3] << endl;
        archivo << "Total gastos:    S/ " << totalGastos << endl;
        archivo << "Saldo restante:  S/ " << saldo << endl;
        archivo.close();
        cout << "Datos guardados en 'gpa_resumen.txt'." << endl;
    }
}

int main() {
    float ingreso = 0, presupuesto = 0, totalGastos = 0, saldo = 0;
    float gastosPorCategoria[4] = {0, 0, 0, 0};
    char otro = 's';

    cout << "=== GPA: GESTOR DE GASTOS PERSONALES ===" << endl << endl;
    ingreso = leerMontoValido("Ingrese su ingreso mensual: S/ ", true);
    presupuesto = leerMontoValido("Ingrese su presupuesto mensual: S/ ", true);
    cout << endl;

    do {
        cout << "--- Registrar Gasto ---" << endl;
        cout << "1. Comida | 2. Transporte | 3. Ocio | 4. Otros" << endl;
        int categoria = leerCategoriaValida();
        float monto = leerMontoValido("Ingrese el monto del gasto: S/ ");

        gastosPorCategoria[categoria - 1] += monto;
        totalGastos += monto;
        cout << "Gasto registrado correctamente." << endl << endl;

        cout << "Desea ingresar otro gasto? (s/n): ";
        cin >> otro;
        cout << endl;
    } while (otro == 's' || otro == 'S');

    saldo = ingreso - totalGastos;

    cout << "========== RESUMEN ==========" << endl;
    cout << "Ingreso mensual: S/ " << ingreso << endl;
    cout << "Total gastos:    S/ " << totalGastos << endl;
    cout << "Saldo:           S/ " << saldo << endl;
    cout << "--- Desglose por Categoria ---" << endl;
    cout << "1. Comida:     S/ " << gastosPorCategoria[0] << endl;
    cout << "2. Transporte: S/ " << gastosPorCategoria[1] << endl;
    cout << "3. Ocio:       S/ " << gastosPorCategoria[2] << endl;
    cout << "4. Otros:      S/ " << gastosPorCategoria[3] << endl << endl;

    if (totalGastos > presupuesto) {
        cout << "*** ALERTA: Has superado tu presupuesto! ***" << endl;
        cout << "Te pasaste por: S/ " << totalGastos - presupuesto << endl << endl;
    } else if (presupuesto > 0 && totalGastos >= presupuesto * 0.8f) {
        cout << "AVISO: Estas cerca del limite de tu presupuesto." << endl << endl;
    } else {
        cout << "Estas dentro de tu presupuesto." << endl << endl;
    }

    cout << "--- GRAFICO DE TEXTO (cada | = S/ 20) ---" << endl;
    mostrarGraficoTexto("Ingresos: ", ingreso);
    mostrarGraficoTexto("Gastos:   ", totalGastos);

    guardarResumenEnArchivo(ingreso, presupuesto, gastosPorCategoria, totalGastos, saldo);
    return 0;
}`;
