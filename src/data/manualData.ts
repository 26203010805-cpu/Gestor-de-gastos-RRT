import { CategoryNode, Expense, FinanceState } from '../types/finance';

export const MONTHS: string[] = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const INITIAL_CATEGORIES: CategoryNode[] = [
  { id: 0, name: 'Gastos totales', parentId: null },
  // Categorias principales (nivel 1)
  { id: 1, name: 'Gastos operativos', parentId: 0 },
  { id: 2, name: 'Gastos administrativos', parentId: 0 },
  { id: 3, name: 'Gastos comerciales', parentId: 0 },
  { id: 4, name: 'Otros', parentId: 0 },
  // Gastos operativos (padre = 1)
  { id: 5, name: 'Alimentacion', parentId: 1 },
  { id: 6, name: 'Transporte', parentId: 1 },
  { id: 7, name: 'Vivienda', parentId: 1 },
  { id: 8, name: 'Servicios basicos', parentId: 1 },
  { id: 9, name: 'Salud', parentId: 1 },
  // Gastos administrativos (padre = 2)
  { id: 10, name: 'Educacion', parentId: 2 },
  { id: 11, name: 'Internet y telefonia', parentId: 2 },
  { id: 12, name: 'Suscripciones', parentId: 2 },
  { id: 13, name: 'Otros gastos personales', parentId: 2 },
  // Gastos comerciales (padre = 3)
  { id: 14, name: 'Compras personales', parentId: 3 },
  { id: 15, name: 'Entretenimiento', parentId: 3 },
  { id: 16, name: 'Ropa y accesorios', parentId: 3 },
  { id: 17, name: 'Delivery', parentId: 3 },
];

export function getCategoryById(
  categories: CategoryNode[],
  id: number
): CategoryNode | undefined {
  return categories.find((c) => c.id === id);
}

export function getCategoryName(
  categories: CategoryNode[],
  id: number
): string {
  return getCategoryById(categories, id)?.name ?? 'Otros';
}

export function getCategoryDepth(
  categories: CategoryNode[],
  id: number
): number {
  let depth = 0;
  let current = getCategoryById(categories, id);
  const visited = new Set<number>();
  while (current && current.parentId !== null && !visited.has(current.id)) {
    visited.add(current.id);
    depth += 1;
    current = getCategoryById(categories, current.parentId);
  }
  return depth;
}

export function isCategoryDescendantOrSelf(
  categories: CategoryNode[],
  categoryId: number,
  ancestorId: number
): boolean {
  let currentId: number | null = categoryId;
  const visited = new Set<number>();
  while (currentId !== null && !visited.has(currentId)) {
    if (currentId === ancestorId) return true;
    visited.add(currentId);
    const node = getCategoryById(categories, currentId);
    currentId = node ? node.parentId : null;
  }
  return false;
}

export function calculateCategoryMonthTotal(
  categories: CategoryNode[],
  expenses: Expense[],
  categoryId: number,
  month: number
): number {
  return expenses
    .filter(
      (exp) =>
        exp.month === month &&
        isCategoryDescendantOrSelf(categories, exp.categoryId, categoryId)
    )
    .reduce((acc, exp) => acc + exp.amount, 0);
}

export function getLeafCategories(
  categories: CategoryNode[]
): CategoryNode[] {
  const parentIds = new Set(
    categories
      .map((c) => c.parentId)
      .filter((p): p is number => p !== null)
  );
  return categories.filter((c) => c.id !== 0 && !parentIds.has(c.id));
}

export function getTreeStats(categories: CategoryNode[]): {
  totalCategories: number;
  leafCount: number;
  maxDepth: number;
} {
  const nonRoot = categories.filter((c) => c.id !== 0);
  const leaves = getLeafCategories(categories);
  let maxDepth = 0;
  for (const node of nonRoot) {
    const d = getCategoryDepth(categories, node.id);
    if (d > maxDepth) maxDepth = d;
  }
  return {
    totalCategories: nonRoot.length,
    leafCount: leaves.length,
    maxDepth,
  };
}

export function getOrderedCategoryOptions(
  categories: CategoryNode[],
  parentId: number | null = 0,
  result: { node: CategoryNode; depth: number }[] = []
): { node: CategoryNode; depth: number }[] {
  const children = categories
    .filter((c) => c.parentId === parentId)
    .sort((a, b) => a.id - b.id);
  for (const child of children) {
    result.push({
      node: child,
      depth: getCategoryDepth(categories, child.id),
    });
    getOrderedCategoryOptions(categories, child.id, result);
  }
  return result;
}

export const INITIAL_SAMPLE_STATE: FinanceState = {
  categories: INITIAL_CATEGORIES,
  monthlyBudgets: {
    9: 1100,
    10: 1200,
  },
  selectedMonth: 10, // Noviembre
  extraIncomes: [
    {
      id: 'inc-oct-1',
      source: 'Sueldo mensual Octubre',
      amount: 1850,
      month: 9,
      date: '2026-10-05',
      createdAt: 1759622400000,
    },
    {
      id: 'inc-nov-1',
      source: 'Sueldo mensual Noviembre',
      amount: 2000,
      month: 10,
      date: '2026-11-01',
      createdAt: 1761955200000,
    },
    {
      id: 'inc-nov-2',
      source: 'Propinas y trabajos extras',
      amount: 250,
      month: 10,
      date: '2026-11-10',
      createdAt: 1762732800000,
    },
  ],
  expenses: [
    {
      id: 'exp-oct-1',
      categoryId: 5, // Alimentacion
      amount: 340,
      description: 'Compras de mercado y menú de octubre',
      month: 9,
      date: '2026-10-14',
      createdAt: 1760400000000,
    },
    {
      id: 'exp-oct-2',
      categoryId: 8, // Servicios basicos
      amount: 180,
      description: 'Recibo de luz y agua',
      month: 9,
      date: '2026-10-20',
      createdAt: 1760918400000,
    },
    {
      id: 'exp-nov-1',
      categoryId: 5, // Alimentacion
      amount: 165,
      description: 'Mercado semanal y menú universitario',
      month: 10,
      date: '2026-11-12',
      createdAt: 1762905600000,
    },
    {
      id: 'exp-nov-2',
      categoryId: 6, // Transporte
      amount: 75,
      description: 'Recarga Lima Pass y pasajes',
      month: 10,
      date: '2026-11-13',
      createdAt: 1762992000000,
    },
    {
      id: 'exp-nov-3',
      categoryId: 11, // Internet y telefonia
      amount: 89.9,
      description: 'Plan de telefonía móvil e internet',
      month: 10,
      date: '2026-11-15',
      createdAt: 1763164800000,
    },
    {
      id: 'exp-nov-4',
      categoryId: 15, // Entretenimiento
      amount: 95,
      description: 'Cine y salida de fin de semana',
      month: 10,
      date: '2026-11-17',
      createdAt: 1763337600000,
    },
    {
      id: 'exp-nov-5',
      categoryId: 17, // Delivery
      amount: 42.5,
      description: 'Pedido de cena por aplicativo',
      month: 10,
      date: '2026-11-19',
      createdAt: 1763510400000,
    },
  ],
  feedback: null,
};

export const EMPTY_STATE: FinanceState = {
  categories: INITIAL_CATEGORIES,
  monthlyBudgets: {},
  selectedMonth: 10,
  extraIncomes: [],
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

export const GLOSSARY_ITEMS = [
  { term: 'Árbol jerárquico', meaning: 'Estructura donde cada categoría puede contener subcategorías hijas' },
  { term: 'Nodo padre', meaning: 'Categoría principal que agrupa y suma los gastos de sus subcategorías' },
  { term: 'Categoría terminal', meaning: 'Categoría hoja del árbol que no tiene subcategorías hijas' },
  { term: 'pertenece()', meaning: 'Función recursiva/iterativa que verifica si una categoría desciende de otra' },
  { term: 'struct Movimiento', meaning: 'Registro que agrupa concepto, monto, mes y categoría' },
  { term: 'Ingreso', meaning: 'Dinero que recibe el usuario en un mes específico' },
  { term: 'Presupuesto', meaning: 'Tope máximo planificado de gastos mensuales' },
  { term: 'Saldo', meaning: 'Dinero disponible: ingresos del mes menos gastos del mes' },
  { term: 'Dev-C++', meaning: 'Entorno donde se compila y ejecuta el código C++' },
];

export const HIERARCHICAL_CPP_CODE = `#include <iostream>
#include <string>
#include <iomanip>
#include <limits>
using namespace std;

//=============================================
// GESTOR DE GASTOS PERSONALES - GPA
// Arbol jerarquico de categorias
//=============================================

const int N = 100;
const int MAX = 500;

string nombre[N];
int padre[N];
double total[N];
int cantidad = 18;

string meses[12] = {
    "Enero", "Febrero", "Marzo", "Abril",
    "Mayo", "Junio", "Julio", "Agosto",
    "Septiembre", "Octubre", "Noviembre", "Diciembre"
};

struct Movimiento {
    string concepto;
    double monto;
    int mes;
    int categoria;
};

Movimiento movimientos[MAX];
int cantidadMovimientos = 0;

int leerEntero(string mensaje, int minimo, int maximo);
double leerMonto();
string leerTexto(string mensaje);
void inicializar();
void mostrarMeses();
int nivel(int indice);
void mostrarCategorias();
void agregarCategoria();
double calcularIngresos(int mes);
double calcularGastos(int mes);
double calcularCategoria(int categoria, int mes);
void registrarIngreso();
void registrarGasto();
bool pertenece(int categoria, int ancestro);
void mostrarIngresos();
void mostrarGastos();
void mostrarArbol(int nodo, int mes, int espacio);
void resumenMensual();
void historialAnual();
void estadisticasArbol();
void reporteCategorias();

int main() {
    inicializar();
    int opcion;
    do {
        cout << "\\n========================================\\n";
        cout << "       GESTOR DE GASTOS PERSONALES\\n";
        cout << "========================================\\n";
        cout << "1. Registrar ingreso\\n";
        cout << "2. Registrar gasto\\n";
        cout << "3. Agregar categoria\\n";
        cout << "4. Mostrar ingresos del mes\\n";
        cout << "5. Mostrar gastos del mes\\n";
        cout << "6. Resumen financiero mensual\\n";
        cout << "7. Historial anual\\n";
        cout << "8. Mostrar arbol de categorias\\n";
        cout << "9. Reporte por categorias\\n";
        cout << "10. Estadisticas del arbol\\n";
        cout << "11. Salir\\n";
        cout << "========================================\\n";

        opcion = leerEntero("Seleccione una opcion: ", 1, 11);

        switch (opcion) {
            case 1: registrarIngreso(); break;
            case 2: registrarGasto(); break;
            case 3: agregarCategoria(); break;
            case 4: mostrarIngresos(); break;
            case 5: mostrarGastos(); break;
            case 6: resumenMensual(); break;
            case 7: historialAnual(); break;
            case 8: {
                mostrarMeses();
                int mes = leerEntero("Seleccione el mes: ", 1, 12);
                cout << "\\n========== ARBOL DE CATEGORIAS ==========\\n";
                mostrarArbol(0, mes - 1, 0);
                break;
            }
            case 9: reporteCategorias(); break;
            case 10: estadisticasArbol(); break;
            case 11:
                cout << "\\nGracias por utilizar el programa.\\nHasta pronto.\\n";
                break;
        }
    } while (opcion != 11);
    return 0;
}`;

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

    cout << "--- GRAFICO DE TEXTO ---" << endl;
    cout << "Ingresos: ";
    for (int i = 0; i < ingreso / 20; i++) cout << "|";
    cout << " S/ " << ingreso << endl;

    cout << "Gastos:   ";
    for (int i = 0; i < totalGastos / 20; i++) cout << "|";
    cout << " S/ " << totalGastos << endl;

    return 0;
}`;
