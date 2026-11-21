import React from 'react';
import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  ListOrdered,
  Terminal,
  X,
} from 'lucide-react';
import { NavSection } from '../types/finance';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  desktopOpen: boolean;
  userEmail?: string | null;
  onSignOut?: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'resumen', label: 'Resumen Mensual', icon: LayoutDashboard },
  { id: 'movimientos', label: 'Ingresos y Gastos', icon: ListOrdered },
  { id: 'graficos', label: 'Gráfico de Texto', icon: BarChart3 },
  { id: 'consola', label: 'Consola C++', icon: Terminal },
  { id: 'manual', label: 'Manual y Respaldo', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
  desktopOpen,
  userEmail,
  onSignOut,
}) => {
  const handleNav = (id: NavSection) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${
          desktopOpen
            ? 'lg:static lg:translate-x-0'
            : 'lg:fixed lg:-translate-x-full'
        }`}
        aria-label="Navegación principal"
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-zinc-800 px-5">
          <a
            href="#resumen"
            onClick={(e) => {
              e.preventDefault();
              handleNav('resumen');
            }}
            className="flex items-center gap-2.5 min-w-0"
          >
            <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg bg-white p-0.5">
              <img
                src="/assets/aistudio/image_87a5e2d9.png"
                alt="Logo GPA"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="flex items-baseline gap-1.5 min-w-0 truncate">
              <span className="font-display text-base font-bold tracking-tight text-white shrink-0">
                GPA
              </span>
              <span className="text-xs font-medium text-zinc-400 truncate">
                RRT-Incorporation
              </span>
            </span>
          </a>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                  isActive
                    ? 'bg-emerald-950/70 text-emerald-300'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-emerald-400' : 'text-zinc-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 px-5 py-4 text-xs text-zinc-400">
          {userEmail && (
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-zinc-800 pb-3">
              <span className="truncate font-medium text-zinc-200" title={userEmail}>
                {userEmail}
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="text-xs font-medium text-zinc-400 hover:text-white whitespace-nowrap shrink-0"
                >
                  Salir
                </button>
              )}
            </div>
          )}
          <p className="font-medium text-zinc-200">
            GPA · RRT-Incorporation
          </p>
          <p className="mt-1">Moneda base: Soles (S/) · Perú</p>
          <p className="mt-0.5 text-zinc-500">Proyecto académico UNTELS</p>
        </div>
      </aside>
    </>
  );
};
