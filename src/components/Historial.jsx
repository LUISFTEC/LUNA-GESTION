import { useState } from 'react';
import {
  Download,
  Calendar,
  X,
  Eye,
  ChevronDown,
  ChevronUp,
  Droplet,
  Zap,
  Brush,
  Users,
  Receipt,
  ImageDown
} from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { TablaResultados } from './TablaResultados';
import { generarPDF, previsualizarPDF } from '../utils/generarPDF';
import { generarImagen } from '../utils/generarImagen';

const f = (num) => {
  const n = Number(num);
  return Number.isFinite(n) ? n.toFixed(2) : '0.00';
};

export const Historial = ({ historial, onClose }) => {
  const [mesExpandido, setMesExpandido] = useState(null);

  const toggleMes = (id) => {
    setMesExpandido((prev) => (prev === id ? null : id));
  };

  return (
    <Card className="mb-4 border-blue-200 bg-white shadow-lg animate-fadeIn">
      {/* Encabezado con botón para cerrar */}
      <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100">
        <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          Historial de Recibos
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-red-500 transition-colors"
          title="Cerrar historial"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid gap-2.5">
        {historial.length === 0 ? (
          <p className="text-center py-4 text-xs text-gray-500">No hay registros guardados.</p>
        ) : (
          historial.map((mes) => {
            const fechaLegible = new Date(mes.id + '-02').toLocaleDateString('es-PE', {
              month: 'long',
              year: 'numeric'
            });

            const totalAgua = Number(mes.totalAgua || 0);
            const totalLuz = Number(mes.totalLuz || 0);
            const totalLimpieza = Number(mes.totalLimpieza || 0);
            const totalServicios = Number(
              mes.totalServicios ?? (totalAgua + totalLuz + totalLimpieza)
            );
            const departamentos = Array.isArray(mes.departamentos) ? mes.departamentos : [];
            const totalHabitantes = Number(
              mes.totalHabitantes ??
                departamentos.reduce((sum, d) => sum + Number(d.habitantes || 0), 0)
            );
            const totalDptos = Number(mes.totalDptos ?? departamentos.length);
            const dptosActivos = departamentos.filter((d) => Number(d.habitantes) > 0).length;
            const costoPorPersona = Number(mes.costoPorPersona || 0);
            const costoFijoLimpieza = Number(mes.costoFijoLimpieza || 0);

            const datosMes = {
              totalAgua,
              totalLuz,
              totalLimpieza,
              resultados: mes
            };

            const abierto = mesExpandido === mes.id;
            const tablaId = `tabla-historial-${mes.id}`;

            return (
              <div
                key={mes.id}
                className={`border rounded-xl overflow-hidden transition-all ${
                  abierto ? 'border-blue-300 shadow-sm' : 'border-gray-200 hover:border-blue-200'
                }`}
              >
                {/* Fila principal del mes */}
                <div
                  onClick={() => toggleMes(mes.id)}
                  className={`flex flex-wrap items-center justify-between gap-2 p-2.5 cursor-pointer transition-colors ${
                    abierto ? 'bg-blue-50/70' : 'bg-white hover:bg-blue-50/40'
                  }`}
                >
                  <div className="flex-1 min-w-[140px]">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-gray-800 text-xs uppercase">
                        {fechaLegible}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Total: <strong className="text-gray-700">S/ {f(totalServicios)}</strong> ·{' '}
                      <strong className="text-gray-700">{totalHabitantes}</strong> personas
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      onClick={() => toggleMes(mes.id)}
                      variant="secondary"
                      className="h-8 px-2.5 text-[11px] flex items-center gap-1"
                      title={abierto ? 'Ocultar detalles' : 'Ver detalles del mes'}
                    >
                      {abierto ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Ocultar</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>Detalles</span>
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={() => previsualizarPDF(datosMes, mes.id)}
                      variant="info"
                      className="h-8 px-2.5 text-[11px] flex items-center gap-1"
                      title="Ver PDF en vivo"
                      aria-label={`Ver PDF de ${fechaLegible}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Ver</span>
                    </Button>

                    <Button
                      onClick={() => generarPDF(datosMes, mes.id)}
                      className="h-8 px-3 text-[11px] bg-blue-600 hover:bg-blue-700 flex items-center gap-1.5 shadow-sm"
                      title="Descargar PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </Button>
                  </div>
                </div>

                {/* Panel expandible con el detalle completo del mes */}
                {abierto && (
                  <div className="border-t border-blue-100 bg-slate-50/70 p-3 space-y-3 animate-fadeIn">
                    {/* Tarjetas de servicios */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5">
                        <div className="flex items-center gap-1.5 text-blue-700 text-[11px] font-semibold">
                          <Droplet className="w-3.5 h-3.5" />
                          <span>Agua</span>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-blue-900 mt-1">
                          S/ {f(totalAgua)}
                        </p>
                      </div>

                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                        <div className="flex items-center gap-1.5 text-amber-700 text-[11px] font-semibold">
                          <Zap className="w-3.5 h-3.5" />
                          <span>Luz</span>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-amber-900 mt-1">
                          S/ {f(totalLuz)}
                        </p>
                      </div>

                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-2.5">
                        <div className="flex items-center gap-1.5 text-purple-700 text-[11px] font-semibold">
                          <Brush className="w-3.5 h-3.5" />
                          <span>Limpieza</span>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-purple-900 mt-1">
                          S/ {f(totalLimpieza)}
                        </p>
                      </div>
                    </div>

                    {/* Resumen del cálculo */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-white border border-gray-200 rounded-lg p-2">
                        <span className="text-gray-500 flex items-center gap-1 text-[11px]">
                          <Receipt className="w-3 h-3 text-gray-400" />
                          Gasto total
                        </span>
                        <p className="font-bold text-gray-800 mt-0.5">S/ {f(totalServicios)}</p>
                      </div>

                      <div className="bg-white border border-gray-200 rounded-lg p-2">
                        <span className="text-gray-500 flex items-center gap-1 text-[11px]">
                          <Users className="w-3 h-3 text-gray-400" />
                          Personas
                        </span>
                        <p className="font-bold text-gray-800 mt-0.5">
                          {totalHabitantes}{' '}
                          <span className="font-normal text-[11px] text-gray-500">
                            ({dptosActivos}/{totalDptos} dptos)
                          </span>
                        </p>
                      </div>

                      <div className="bg-white border border-gray-200 rounded-lg p-2">
                        <span className="text-gray-500 text-[11px] block">Costo / persona</span>
                        <p className="font-bold text-gray-800 mt-0.5">S/ {f(costoPorPersona)}</p>
                      </div>

                      <div className="bg-white border border-gray-200 rounded-lg p-2">
                        <span className="text-gray-500 text-[11px] block">Fijo limpieza</span>
                        <p className="font-bold text-gray-800 mt-0.5">S/ {f(costoFijoLimpieza)}</p>
                      </div>
                    </div>

                    {/* Tabla completa por departamento */}
                    <TablaResultados resultados={mes} mesId={mes.id} id={tablaId} />

                    {/* Botones de acción dentro del detalle */}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => previsualizarPDF(datosMes, mes.id)}
                        variant="info"
                        className="flex-1 min-w-[110px] text-xs flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        Ver PDF
                      </Button>
                      <Button
                        onClick={() => generarPDF(datosMes, mes.id)}
                        variant="primary"
                        className="flex-1 min-w-[120px] text-xs flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-4 h-4" />
                        Descargar PDF
                      </Button>
                      <Button
                        onClick={() => generarImagen(mes.id, tablaId)}
                        variant="secondary"
                        className="flex-1 min-w-[120px] text-xs flex items-center justify-center gap-1.5"
                      >
                        <ImageDown className="w-4 h-4" />
                        Descargar IMG
                      </Button>
                    </div>

                    {mes.ultimaActualizacion && (
                      <p className="text-[10px] text-gray-400 text-right">
                        Última actualización:{' '}
                        {new Date(mes.ultimaActualizacion).toLocaleString('es-PE')}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};
