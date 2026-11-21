import type { InstantRules } from '@instantdb/react';
import type { AppSchema } from './instant.schema';

/**
 * Permisos escalables de InstantDB para GPA.
 *
 * Cómo funciona la escalabilidad:
 * 1. La regla global `$default` cubre automáticamente cualquier módulo/entidad
 *    nuevo que agregues o quites en `instant.schema.ts`, exigiendo que el usuario
 *    esté autenticado y sea dueño del registro (`ownerId == auth.id`).
 * 2. Cada entidad del esquema tiene validación de propiedad tanto en el dato
 *    existente (`data.ownerId`) como en el entrante (`newData.ownerId`),
 *    evitando que un usuario lea o modifique registros de otro.
 * 3. `attrs` bloquea cambios de esquema desde el cliente en producción
 *    (los cambios de módulos se publican de forma segura con `npx instant-cli push`).
 */
const rules = {
  // Regla global por defecto: aplica a cualquier módulo nuevo que agregues al proyecto
  $default: {
    bind: {
      isAuthenticated: 'auth.id != null',
      isOwner: 'auth.id != null && auth.id == data.ownerId',
      isNewOwner: 'auth.id != null && auth.id == newData.ownerId',
    },
    allow: {
      $default: 'false',
      view: 'isOwner',
      create: 'isNewOwner',
      update: 'isOwner && isNewOwner',
      delete: 'isOwner',
    },
  },

  // Protección del esquema: solo el CLI/dashboard puede crear o eliminar módulos/atributos
  attrs: {
    allow: {
      $default: 'false',
    },
  },

  // Los usuarios solo pueden ver y editar su propio perfil
  $users: {
    bind: {
      isSelf: 'auth.id != null && auth.id == data.id',
    },
    allow: {
      $default: 'false',
      view: 'isSelf',
      update: 'isSelf',
    },
  },

  // Validación específica para gastos (evita montos negativos o cero incluso desde API)
  expenses: {
    bind: {
      isOwner: 'auth.id != null && auth.id == data.ownerId',
      isNewOwner: 'auth.id != null && auth.id == newData.ownerId',
      isValidAmount: 'newData.amount != null && newData.amount > 0',
    },
    allow: {
      $default: 'false',
      view: 'isOwner',
      create: 'isNewOwner && isValidAmount',
      update: 'isOwner && isNewOwner && isValidAmount',
      delete: 'isOwner',
    },
  },

  // Validación específica para ingresos adicionales
  incomes: {
    bind: {
      isOwner: 'auth.id != null && auth.id == data.ownerId',
      isNewOwner: 'auth.id != null && auth.id == newData.ownerId',
      isValidAmount: 'newData.amount != null && newData.amount > 0',
    },
    allow: {
      $default: 'false',
      view: 'isOwner',
      create: 'isNewOwner && isValidAmount',
      update: 'isOwner && isNewOwner && isValidAmount',
      delete: 'isOwner',
    },
  },
} satisfies InstantRules<AppSchema>;

export default rules;
