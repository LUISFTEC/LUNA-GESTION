import { useState, useEffect } from 'react';
import {
  Building2,
  History,
  Shield,
  Menu,
  X,
  Users,
  Receipt,
  ClipboardCheck,
  BarChart3,
  ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'registro', label: 'Personas', desc: 'Habitantes por departamento', icon: Users },
  { id: 'recibos', label: 'Recibos', desc: 'Agua, luz y limpieza', icon: Receipt },
  { id: 'resultados', label: 'Resultados', desc: 'Cuotas, PDF e imagen', icon: ClipboardCheck },
  { id: 'estadisticas', label: 'Dashboard', desc: 'Consumo, picos y ranking', icon: BarChart3 }
];

export const Navbar = ({
  tabActiva,
  onCambiarTab,
  mostrarAdmin,
  setMostrarAdmin,
  mostrarHistorial,
  onVerHistorial,
  onVolverInicio
}) => {
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Cerrar drawer con tecla Escape y bloquear scroll de fondo en móvil
  useEffect(() => {
    if (!menuAbierto) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuAbierto(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuAbierto]);

  const seleccionarTab = (tabId) => {
    onCambiarTab(tabId);
    setMenuAbierto(false);
  };

  const seleccionarHistorial = () => {
    onVerHistorial();
    setMenuAbierto(false);
  };

  const seleccionarAdmin = () => {
    setMostrarAdmin(!mostrarAdmin);
    setMenuAbierto(false);
  };

  const vistaActualLabel = mostrarAdmin
    ? 'Administrador'
    : mostrarHistorial
    ? 'Historial'
    : NAV_ITEMS.find((item) => item.id === tabActiva)?.label || 'Inicio';

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            {/* Marca */}
            <button
              onClick={() => {
                onVolverInicio();
                setMenuAbierto(false);
              }}
              className="flex items-center gap-2.5 hover:opacity-85 transition-opacity text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                  LUNA GESTIÓN
                </h1>
                {/* Indicador discreto de la sección actual en móvil */}
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5 md:hidden">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      mostrarAdmin ? 'bg-red-500' : 'bg-blue-500'
                    }`}
                  />
                  {vistaActualLabel}
                </p>
              </div>
            </button>

            {/* Navegación Desktop */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const activo = !mostrarAdmin && !mostrarHistorial && tabActiva === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => seleccionarTab(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activo
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Acciones Desktop (Historial y Admin) */}
            <div className="hidden md:flex items-center gap-1.5">
              <button
                onClick={seleccionarHistorial}
                title="Historial de recibos"
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  mostrarHistorial
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Historial</span>
              </button>

              <button
                onClick={seleccionarAdmin}
                title={mostrarAdmin ? 'Salir de modo administrador' : 'Modo administrador'}
                className={`p-2 rounded-xl transition-colors ${
                  mostrarAdmin
                    ? 'bg-red-100 text-red-600'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                <Shield className="w-4 h-4" />
              </button>
            </div>

            {/* Botón Hamburguesa (Solo móvil) */}
            <button
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú de navegación"
              className="md:hidden relative p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition-all"
            >
              <Menu className="w-5 h-5" />
              {mostrarAdmin && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ========== DRAWER LATERAL MÓVIL ========== */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-200 ${
          menuAbierto ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!menuAbierto}
      >
        {/* Fondo oscurecido con blur */}
        <div
          onClick={() => setMenuAbierto(false)}
          className="absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
        />

        {/* Panel deslizable */}
        <aside
          className={`absolute top-0 right-0 h-full w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
            menuAbierto ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Cabecera del menú */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-900 to-blue-950 text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                <Building2 className="w-4 h-4 text-sky-300" />
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight">LUNA GESTIÓN</p>
                <p className="text-[11px] text-blue-200/80">Menú principal</p>
              </div>
            </div>
            <button
              onClick={() => setMenuAbierto(false)}
              aria-label="Cerrar menú"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Lista de navegación */}
          <div className="flex-1 overflow-y-auto p-3 space-y-5">
            <div>
              <p className="px-2.5 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Gestión del mes
              </p>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const activo = !mostrarAdmin && !mostrarHistorial && tabActiva === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => seleccionarTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                        activo
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                          : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg ${
                          activo ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold leading-tight">{item.label}</p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.desc}</p>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 flex-shrink-0 ${
                          activo ? 'text-blue-500' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="px-2.5 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Consultas y control
              </p>
              <div className="space-y-1">
                <button
                  onClick={seleccionarHistorial}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    mostrarHistorial
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg ${
                      mostrarHistorial ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <History className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold leading-tight">Historial</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      Recibos y detalles de meses previos
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                </button>

                <button
                  onClick={seleccionarAdmin}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    mostrarAdmin
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg ${
                      mostrarAdmin ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold leading-tight">Administrador</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {mostrarAdmin ? 'Activo · Toca para salir' : 'Reabrir mes y eliminar'}
                    </p>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 flex-shrink-0 ${
                      mostrarAdmin ? 'text-red-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Pie del drawer */}
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 text-center">
            <p className="text-[11px] text-slate-400 font-medium">
              Sistema de Gestión de Mantenimiento
            </p>
          </div>
        </aside>
      </div>
    </>
  );
};
