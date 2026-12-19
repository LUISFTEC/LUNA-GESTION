import { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Droplet,
  Zap,
  Brush,
  Users,
  Award,
  Sparkles,
  BarChart3,
  PieChart,
  RefreshCw,
  Wallet,
  Calendar,
  ArrowUpRight
} from 'lucide-react';
import { Card } from './ui/Card';

const f = (num) => {
  const n = Number(num);
  return Number.isFinite(n) ? n.toFixed(2) : '0.00';
};

const fCorto = (num) => {
  const n = Number(num);
  if (!Number.isFinite(n)) return '0';
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return Math.round(n).toString();
};

const etiquetaMesCorta = (mesId) => {
  if (!mesId) return '';
  const d = new Date(mesId + '-02');
  const mes = d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '');
  const anio = String(d.getFullYear()).slice(-2);
  return `${mes.charAt(0).toUpperCase() + mes.slice(1)} ${anio}`;
};

const etiquetaMesLarga = (mesId) => {
  if (!mesId) return '';
  const d = new Date(mesId + '-02');
  const txt = d.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
};

const calcularVariacion = (actual, anterior) => {
  if (anterior === undefined || anterior === null || anterior === 0) return null;
  return ((actual - anterior) / anterior) * 100;
};

const normalizarMes = (mes) => {
  const totalAgua = Number(mes.totalAgua || 0);
  const totalLuz = Number(mes.totalLuz || 0);
  const totalLimpieza = Number(mes.totalLimpieza || 0);
  const totalServicios = Number(
    mes.totalServicios ?? (totalAgua + totalLuz + totalLimpieza)
  );
  const departamentos = Array.isArray(mes.departamentos) ? mes.departamentos : [];
  const totalHabitantes = Number(
    mes.totalHabitantes ??
      departamentos.reduce((s, d) => s + Number(d.habitantes || 0), 0)
  );
  const totalDptos = Number(mes.totalDptos ?? (departamentos.length || 13));
  const dptosActivos = departamentos.filter((d) => Number(d.habitantes) > 0).length;
  const costoPorPersona = Number(
    mes.costoPorPersona ??
      (totalHabitantes > 0 ? (totalAgua + totalLuz) / totalHabitantes : 0)
  );
  const costoFijoLimpieza = Number(
    mes.costoFijoLimpieza ?? (totalDptos > 0 ? totalLimpieza / totalDptos : 0)
  );
  const totalRedondeado = Number(mes.totalRedondeado || 0);
  const cajaChica = Number(mes.cajaChica || 0);

  return {
    id: mes.id,
    totalAgua,
    totalLuz,
    totalLimpieza,
    totalServicios,
    totalHabitantes,
    totalDptos,
    dptosActivos,
    costoPorPersona,
    costoFijoLimpieza,
    totalRedondeado,
    cajaChica,
    departamentos
  };
};

const BadgeVariacion = ({ porcentaje, invertirColor = false, sufijo = 'vs mes ant.' }) => {
  if (porcentaje === null || !Number.isFinite(porcentaje)) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
        <Minus className="w-3 h-3" /> Sin mes previo
      </span>
    );
  }

  const subio = porcentaje > 0.05;
  const bajo = porcentaje < -0.05;
  const esPositivoVisual = invertirColor ? subio : bajo;
  const esNegativoVisual = invertirColor ? bajo : subio;

  const colorClase = esNegativoVisual
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : esPositivoVisual
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-semibold ${colorClase}`}
    >
      {subio && <TrendingUp className="w-3 h-3" />}
      {bajo && <TrendingDown className="w-3 h-3" />}
      {!subio && !bajo && <Minus className="w-3 h-3" />}
      {subio ? '+' : ''}
      {porcentaje.toFixed(1)}% {sufijo}
    </span>
  );
};

export const EstadisticasDashboard = ({
  historial = [],
  mesActualId,
  resultadosActuales,
  onRecargar,
  cargando = false
}) => {
  const [rango, setRango] = useState('6'); // '6' | '12' | 'all'
  const [serieActiva, setSerieActiva] = useState('todos'); // 'todos' | 'agua' | 'luz' | 'limpieza'
  const [mesSeleccionadoId, setMesSeleccionadoId] = useState(null);
  const [modoRanking, setModoRanking] = useState('mes'); // 'mes' | 'acumulado'

  // Combinar historial de Firestore con el cálculo en vivo del mes actual
  const mesesOrdenados = useMemo(() => {
    const mapa = new Map();
    (historial || []).forEach((m) => {
      if (m && m.id) mapa.set(m.id, normalizarMes(m));
    });
    if (mesActualId && resultadosActuales && Object.keys(resultadosActuales).length > 0) {
      mapa.set(mesActualId, normalizarMes({ id: mesActualId, ...resultadosActuales }));
    }
    return Array.from(mapa.values()).sort((a, b) => a.id.localeCompare(b.id));
  }, [historial, mesActualId, resultadosActuales]);

  // Aplicar filtro de rango temporal
  const mesesVisibles = useMemo(() => {
    if (rango === 'all') return mesesOrdenados;
    const limite = parseInt(rango, 10);
    return mesesOrdenados.slice(-limite);
  }, [mesesOrdenados, rango]);

  // Mes activo para inspección detallada
  const mesActivo = useMemo(() => {
    if (mesesVisibles.length === 0) return null;
    if (mesSeleccionadoId) {
      const encontrado = mesesVisibles.find((m) => m.id === mesSeleccionadoId);
      if (encontrado) return encontrado;
    }
    return mesesVisibles[mesesVisibles.length - 1];
  }, [mesesVisibles, mesSeleccionadoId]);

  const idxMesActivo = useMemo(() => {
    if (!mesActivo) return -1;
    return mesesVisibles.findIndex((m) => m.id === mesActivo.id);
  }, [mesesVisibles, mesActivo]);

  const mesAnterior = idxMesActivo > 0 ? mesesVisibles[idxMesActivo - 1] : null;

  // Estadísticas globales e insights inteligentes
  const resumen = useMemo(() => {
    if (mesesVisibles.length === 0) return null;

    const totalPeriodoAgua = mesesVisibles.reduce((s, m) => s + m.totalAgua, 0);
    const totalPeriodoLuz = mesesVisibles.reduce((s, m) => s + m.totalLuz, 0);
    const totalPeriodoLimpieza = mesesVisibles.reduce((s, m) => s + m.totalLimpieza, 0);
    const totalPeriodoServicios = mesesVisibles.reduce((s, m) => s + m.totalServicios, 0);
    const cajaChicaAcumulada = mesesVisibles.reduce((s, m) => s + m.cajaChica, 0);
    const promedioAgua = totalPeriodoAgua / mesesVisibles.length;
    const promedioServicios = totalPeriodoServicios / mesesVisibles.length;
    const promedioHabitantes =
      mesesVisibles.reduce((s, m) => s + m.totalHabitantes, 0) / mesesVisibles.length;

    const mesPicoGasto = mesesVisibles.reduce(
      (max, m) => (m.totalServicios > max.totalServicios ? m : max),
      mesesVisibles[0]
    );
    const mesMenorGasto = mesesVisibles.reduce(
      (min, m) => (m.totalServicios < min.totalServicios ? m : min),
      mesesVisibles[0]
    );
    const mesPicoAgua = mesesVisibles.reduce(
      (max, m) => (m.totalAgua > max.totalAgua ? m : max),
      mesesVisibles[0]
    );
    const mesMasPersonas = mesesVisibles.reduce(
      (max, m) => (m.totalHabitantes > max.totalHabitantes ? m : max),
      mesesVisibles[0]
    );

    // Mayor salto de subida entre meses consecutivos
    let mayorSubida = null;
    for (let i = 1; i < mesesVisibles.length; i++) {
      const prev = mesesVisibles[i - 1];
      const curr = mesesVisibles[i];
      const diff = curr.totalServicios - prev.totalServicios;
      const pct = calcularVariacion(curr.totalServicios, prev.totalServicios);
      if (diff > 0 && (!mayorSubida || diff > mayorSubida.diff)) {
        mayorSubida = {
          mes: curr,
          prev,
          diff,
          pct,
          diffAgua: curr.totalAgua - prev.totalAgua,
          diffPersonas: curr.totalHabitantes - prev.totalHabitantes
        };
      }
    }

    return {
      totalPeriodoAgua,
      totalPeriodoLuz,
      totalPeriodoLimpieza,
      totalPeriodoServicios,
      cajaChicaAcumulada,
      promedioAgua,
      promedioServicios,
      promedioHabitantes,
      mesPicoGasto,
      mesMenorGasto,
      mesPicoAgua,
      mesMasPersonas,
      mayorSubida
    };
  }, [mesesVisibles]);

  // Ranking de departamentos (mes seleccionado o acumulado del periodo)
  const rankingDepartamentos = useMemo(() => {
    if (!mesActivo) return [];

    if (modoRanking === 'mes') {
      const lista = (mesActivo.departamentos || []).map((d) => ({
        numero: d.numero,
        habitantes: Number(d.habitantes || 0),
        costoAguaLuz: Number(d.costoAguaLuz || 0),
        costoLimpieza: Number(d.costoLimpieza || 0),
        total: Number(d.montoRedondeado || 0),
        mesesContados: 1
      }));
      const sumaTotal = lista.reduce((s, d) => s + d.total, 0);
      return lista
        .map((d) => ({
          ...d,
          porcentaje: sumaTotal > 0 ? (d.total / sumaTotal) * 100 : 0
        }))
        .sort((a, b) => b.total - a.total || b.habitantes - a.habitantes);
    }

    // Modo acumulado histórico en los meses visibles
    const mapaDptos = new Map();
    mesesVisibles.forEach((m) => {
      (m.departamentos || []).forEach((d) => {
        const prev = mapaDptos.get(d.numero) || {
          numero: d.numero,
          habitantesSuma: 0,
          costoAguaLuz: 0,
          costoLimpieza: 0,
          total: 0,
          mesesContados: 0
        };
        prev.habitantesSuma += Number(d.habitantes || 0);
        prev.costoAguaLuz += Number(d.costoAguaLuz || 0);
        prev.costoLimpieza += Number(d.costoLimpieza || 0);
        prev.total += Number(d.montoRedondeado || 0);
        prev.mesesContados += 1;
        mapaDptos.set(d.numero, prev);
      });
    });

    const lista = Array.from(mapaDptos.values()).map((d) => ({
      numero: d.numero,
      habitantes: d.mesesContados > 0 ? d.habitantesSuma / d.mesesContados : 0,
      costoAguaLuz: d.costoAguaLuz,
      costoLimpieza: d.costoLimpieza,
      total: d.total,
      mesesContados: d.mesesContados
    }));

    const sumaTotal = lista.reduce((s, d) => s + d.total, 0);
    return lista
      .map((d) => ({
        ...d,
        porcentaje: sumaTotal > 0 ? (d.total / sumaTotal) * 100 : 0
      }))
      .sort((a, b) => b.total - a.total || b.habitantes - a.habitantes);
  }, [mesActivo, mesesVisibles, modoRanking]);

  if (mesesVisibles.length === 0 || !mesActivo || !resumen) {
    return (
      <Card className="p-8 text-center">
        <BarChart3 className="w-10 h-10 text-blue-400 mx-auto mb-2" />
        <h3 className="font-bold text-gray-800">Sin datos suficientes todavía</h3>
        <p className="text-sm text-gray-500 mt-1">
          Registra recibos y habitantes para ver las estadísticas y tendencias del edificio.
        </p>
      </Card>
    );
  }

  // Variaciones del mes activo vs mes anterior
  const varAgua = calcularVariacion(mesActivo.totalAgua, mesAnterior?.totalAgua);
  const varTotal = calcularVariacion(mesActivo.totalServicios, mesAnterior?.totalServicios);
  const varCostoPersona = calcularVariacion(
    mesActivo.costoPorPersona,
    mesAnterior?.costoPorPersona
  );
  const diffPersonas = mesAnterior
    ? mesActivo.totalHabitantes - mesAnterior.totalHabitantes
    : null;

  // Datos para Gráfico 1: Evolución mensual de consumo (SVG)
  const valorSerieMes = (m) => {
    if (serieActiva === 'agua') return m.totalAgua;
    if (serieActiva === 'luz') return m.totalLuz;
    if (serieActiva === 'limpieza') return m.totalLimpieza;
    return m.totalServicios;
  };
  const maxValorGrafico1 = Math.max(
    10,
    ...mesesVisibles.map((m) => valorSerieMes(m))
  ) * 1.15;

  // Datos para Gráfico 2: Personas vs Costo por persona (SVG)
  const maxHabitantes = Math.max(5, ...mesesVisibles.map((m) => m.totalHabitantes)) * 1.2;
  const maxCostoPersona = Math.max(5, ...mesesVisibles.map((m) => m.costoPorPersona)) * 1.25;

  // Datos para Donut de distribución (mes activo o acumulado)
  const donutAgua = modoRanking === 'mes' ? mesActivo.totalAgua : resumen.totalPeriodoAgua;
  const donutLuz = modoRanking === 'mes' ? mesActivo.totalLuz : resumen.totalPeriodoLuz;
  const donutLimpieza =
    modoRanking === 'mes' ? mesActivo.totalLimpieza : resumen.totalPeriodoLimpieza;
  const donutTotal = donutAgua + donutLuz + donutLimpieza;
  const pctAgua = donutTotal > 0 ? (donutAgua / donutTotal) * 100 : 0;
  const pctLuz = donutTotal > 0 ? (donutLuz / donutTotal) * 100 : 0;
  const pctLimpieza = donutTotal > 0 ? (donutLimpieza / donutTotal) * 100 : 0;

  const radioDonut = 42;
  const circDonut = 2 * Math.PI * radioDonut;
  const segAgua = (pctAgua / 100) * circDonut;
  const segLuz = (pctLuz / 100) * circDonut;
  const segLimpieza = (pctLimpieza / 100) * circDonut;

  const topDpto = rankingDepartamentos[0];
  const maxTotalDpto = Math.max(1, ...(rankingDepartamentos.map((d) => d.total)));

  // Dimensiones SVG responsivas
  const svgW = 560;
  const svgH = 210;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const slotW = plotW / Math.max(1, mesesVisibles.length);
  const barW = Math.min(40, Math.max(14, slotW * 0.52));

  // Coordenadas para línea de costo/persona en Gráfico 2
  const puntosLineaCosto = mesesVisibles.map((m, i) => {
    const cx = padL + slotW * i + slotW / 2;
    const cy = padT + plotH - (m.costoPorPersona / maxCostoPersona) * plotH;
    return { x: cx, y: cy, m };
  });
  const pathLineaCosto = puntosLineaCosto
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* ========== HEADER EJECUTIVO + CONTROLES ========== */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-2xl p-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-400" />
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                Panel Analítico de Consumo
              </h2>
            </div>
            <p className="text-xs text-blue-200/80 mt-0.5">
              Analizando <strong className="text-white">{mesesVisibles.length}</strong>{' '}
              {mesesVisibles.length === 1 ? 'mes registrado' : 'meses registrados'} · Mes enfocado:{' '}
              <strong className="text-sky-300">{etiquetaMesLarga(mesActivo.id)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de rango */}
            <div className="flex bg-white/10 p-0.5 rounded-lg border border-white/10 text-[11px]">
              {[
                { id: '6', label: '6M' },
                { id: '12', label: '12M' },
                { id: 'all', label: 'Todo' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setRango(opt.id)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                    rango === opt.id
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'text-blue-200 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Selector de mes específico */}
            <div className="relative flex items-center">
              <Calendar className="w-3.5 h-3.5 text-sky-300 absolute left-2 pointer-events-none" />
              <select
                value={mesActivo.id}
                onChange={(e) => setMesSeleccionadoId(e.target.value)}
                className="pl-7 pr-2 py-1 rounded-lg bg-white/10 border border-white/15 text-xs text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                {[...mesesVisibles].reverse().map((m) => (
                  <option key={m.id} value={m.id} className="text-gray-900">
                    {etiquetaMesLarga(m.id)}
                  </option>
                ))}
              </select>
            </div>

            {onRecargar && (
              <button
                onClick={onRecargar}
                disabled={cargando}
                title="Actualizar estadísticas"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-sky-300 ${cargando ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========== 4 TARJETAS KPI PRINCIPALES ========== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1: Gasto Total */}
        <Card className="p-3.5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Gasto del Mes
            </span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5">
            S/ {f(mesActivo.totalServicios)}
          </p>
          <div className="mt-2 flex flex-col gap-1">
            <BadgeVariacion porcentaje={varTotal} />
            <span className="text-[11px] text-slate-500">
              Prom. periodo: <strong>S/ {f(resumen.promedioServicios)}</strong>
            </span>
          </div>
        </Card>

        {/* KPI 2: Recibo de Agua */}
        <Card className="p-3.5 border border-blue-200/80 bg-gradient-to-br from-white to-blue-50/40 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
              Consumo Agua
            </span>
            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
              <Droplet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-blue-950 mt-1.5">
            S/ {f(mesActivo.totalAgua)}
          </p>
          <div className="mt-2 flex flex-col gap-1">
            <BadgeVariacion porcentaje={varAgua} />
            <span className="text-[11px] text-slate-500">
              Prom. agua: <strong>S/ {f(resumen.promedioAgua)}</strong>
            </span>
          </div>
        </Card>

        {/* KPI 3: Personas / Ocupación */}
        <Card className="p-3.5 border border-indigo-200/80 bg-gradient-to-br from-white to-indigo-50/40 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              Habitantes
            </span>
            <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-indigo-950 mt-1.5">
            {mesActivo.totalHabitantes}{' '}
            <span className="text-xs font-semibold text-indigo-500">pers.</span>
          </p>
          <div className="mt-2 flex flex-col gap-1">
            {diffPersonas === null ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Minus className="w-3 h-3" /> Sin mes previo
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-semibold w-fit ${
                  diffPersonas > 0
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : diffPersonas < 0
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {diffPersonas > 0 ? `+${diffPersonas}` : diffPersonas} pers. vs mes ant.
              </span>
            )}
            <span className="text-[11px] text-slate-500">
              Ocupación: <strong>{mesActivo.dptosActivos}/{mesActivo.totalDptos} dptos</strong>
            </span>
          </div>
        </Card>

        {/* KPI 4: Costo por Persona */}
        <Card className="p-3.5 border border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/40 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              Costo / Persona
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-950 mt-1.5">
            S/ {f(mesActivo.costoPorPersona)}
          </p>
          <div className="mt-2 flex flex-col gap-1">
            <BadgeVariacion porcentaje={varCostoPersona} />
            <span className="text-[11px] text-slate-500">
              Caja acum.: <strong>S/ {f(resumen.cajaChicaAcumulada)}</strong>
            </span>
          </div>
        </Card>
      </div>

      {/* ========== INSIGHTS INTELIGENTES (CUÁNDO SUBIÓ, PICOS, TOP DPTO) ========== */}
      <Card className="p-3.5 border border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/70 shadow-sm">
        <div className="flex items-center gap-2 mb-2.5">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-wide text-indigo-900">
            Hallazgos clave del periodo
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          {/* Pico máximo */}
          <div className="bg-white/90 border border-rose-100 rounded-xl p-2.5">
            <span className="text-[10px] font-bold uppercase text-rose-600 block">
              Pico de consumo
            </span>
            <p className="font-bold text-slate-800 mt-0.5">
              {etiquetaMesLarga(resumen.mesPicoGasto.id)} — S/ {f(resumen.mesPicoGasto.totalServicios)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {resumen.mayorSubida ? (
                <>
                  Mayor alza en <strong>{etiquetaMesCorta(resumen.mayorSubida.mes.id)}</strong> (+S/{' '}
                  {f(resumen.mayorSubida.diff)}
                  {resumen.mayorSubida.pct !== null ? ` · +${resumen.mayorSubida.pct.toFixed(1)}%` : ''})
                </>
              ) : (
                <>Agua pico: S/ {f(resumen.mesPicoAgua.totalAgua)}</>
              )}
            </p>
          </div>

          {/* Mayor población */}
          <div className="bg-white/90 border border-indigo-100 rounded-xl p-2.5">
            <span className="text-[10px] font-bold uppercase text-indigo-600 block">
              Mes con más personas
            </span>
            <p className="font-bold text-slate-800 mt-0.5">
              {etiquetaMesLarga(resumen.mesMasPersonas.id)} — {resumen.mesMasPersonas.totalHabitantes}{' '}
              pers.
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Promedio del edificio: <strong>{resumen.promedioHabitantes.toFixed(1)} personas</strong>/mes
            </p>
          </div>

          {/* Departamento con mayor consumo */}
          <div className="bg-white/90 border border-amber-100 rounded-xl p-2.5">
            <span className="text-[10px] font-bold uppercase text-amber-600 block">
              Dpto. de mayor consumo ({modoRanking === 'mes' ? etiquetaMesCorta(mesActivo.id) : 'Acumulado'})
            </span>
            {topDpto ? (
              <>
                <p className="font-bold text-slate-800 mt-0.5">
                  Dpto. {topDpto.numero} — S/ {f(topDpto.total)}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Representa el <strong>{topDpto.porcentaje.toFixed(1)}%</strong> del total (
                  {modoRanking === 'mes'
                    ? `${topDpto.habitantes} hab.`
                    : `${topDpto.habitantes.toFixed(1)} hab. prom.`}
                  )
                </p>
              </>
            ) : (
              <p className="text-slate-500 mt-0.5">Sin datos de departamentos</p>
            )}
          </div>
        </div>
      </Card>

      {/* ========== GRÁFICO 1: EVOLUCIÓN MENSUAL DEL CONSUMO ========== */}
      <Card className="p-4 border border-slate-200/80 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Consumo Mensual (clic en un mes para inspeccionar)
            </h3>
            <p className="text-[11px] text-slate-500">
              Compara la evolución de Agua, Luz y Limpieza mes a mes
            </p>
          </div>

          {/* Filtros de serie */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg text-[11px]">
            {[
              { id: 'todos', label: 'Todo', color: 'bg-slate-800 text-white' },
              { id: 'agua', label: 'Agua', color: 'bg-blue-600 text-white' },
              { id: 'luz', label: 'Luz', color: 'bg-amber-500 text-white' },
              { id: 'limpieza', label: 'Limpieza', color: 'bg-purple-600 text-white' }
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSerieActiva(s.id)}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  serieActiva === s.id ? `${s.color} shadow-sm` : 'text-slate-600 hover:bg-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full min-w-[340px] h-auto select-none"
            role="img"
            aria-label="Gráfico de evolución mensual de consumo"
          >
            {/* Líneas horizontales de guía */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padT + plotH * (1 - t);
              const val = maxValorGrafico1 * t;
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={y}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={t === 0 ? undefined : '3 3'}
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#64748b"
                  >
                    {fCorto(val)}
                  </text>
                </g>
              );
            })}

            {/* Barras por mes */}
            {mesesVisibles.map((m, i) => {
              const cx = padL + slotW * i + slotW / 2;
              const x = cx - barW / 2;
              const esSeleccionado = m.id === mesActivo.id;
              const valorTotal = valorSerieMes(m);
              const hTotal = Math.max(2, (valorTotal / maxValorGrafico1) * plotH);
              const yTop = padT + plotH - hTotal;

              // Alturas para barras apiladas cuando serieActiva === 'todos'
              const hLimpieza = (m.totalLimpieza / maxValorGrafico1) * plotH;
              const hLuz = (m.totalLuz / maxValorGrafico1) * plotH;
              const hAgua = (m.totalAgua / maxValorGrafico1) * plotH;

              const yLimpieza = padT + plotH - hLimpieza;
              const yLuz = yLimpieza - hLuz;
              const yAgua = yLuz - hAgua;

              const colorUnico =
                serieActiva === 'agua'
                  ? '#2563eb'
                  : serieActiva === 'luz'
                  ? '#f59e0b'
                  : '#9333ea';

              return (
                <g
                  key={m.id}
                  onClick={() => setMesSeleccionadoId(m.id)}
                  className="cursor-pointer group"
                >
                  {/* Fondo resaltado del mes seleccionado */}
                  {esSeleccionado && (
                    <rect
                      x={cx - slotW * 0.44}
                      y={padT - 4}
                      width={slotW * 0.88}
                      height={plotH + 26}
                      rx="8"
                      fill="#eff6ff"
                      stroke="#93c5fd"
                      strokeWidth="1"
                    />
                  )}

                  {serieActiva === 'todos' ? (
                    <>
                      {hLimpieza > 0 && (
                        <rect
                          x={x}
                          y={yLimpieza}
                          width={barW}
                          height={hLimpieza}
                          fill="#a855f7"
                          opacity={esSeleccionado ? 1 : 0.85}
                        />
                      )}
                      {hLuz > 0 && (
                        <rect
                          x={x}
                          y={yLuz}
                          width={barW}
                          height={hLuz}
                          fill="#f59e0b"
                          opacity={esSeleccionado ? 1 : 0.85}
                        />
                      )}
                      {hAgua > 0 && (
                        <rect
                          x={x}
                          y={yAgua}
                          width={barW}
                          height={hAgua}
                          rx="3"
                          fill="#2563eb"
                          opacity={esSeleccionado ? 1 : 0.88}
                        />
                      )}
                    </>
                  ) : (
                    <rect
                      x={x}
                      y={yTop}
                      width={barW}
                      height={hTotal}
                      rx="4"
                      fill={colorUnico}
                      opacity={esSeleccionado ? 1 : 0.82}
                    />
                  )}

                  {/* Etiqueta del valor encima */}
                  <text
                    x={cx}
                    y={Math.max(12, yTop - 5)}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={esSeleccionado ? '700' : '600'}
                    fill={esSeleccionado ? '#1e3a8a' : '#475569'}
                  >
                    {fCorto(valorTotal)}
                  </text>

                  {/* Etiqueta del mes en eje X */}
                  <text
                    x={cx}
                    y={svgH - 12}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={esSeleccionado ? '700' : '500'}
                    fill={esSeleccionado ? '#1d4ed8' : '#64748b'}
                  >
                    {etiquetaMesCorta(m.id)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Leyenda y detalle rápido del mes seleccionado */}
        <div className="mt-2 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3 text-[11px] text-slate-600">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" /> Agua: S/{' '}
              <strong>{f(mesActivo.totalAgua)}</strong>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /> Luz: S/{' '}
              <strong>{f(mesActivo.totalLuz)}</strong>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-purple-500 inline-block" /> Limpieza: S/{' '}
              <strong>{f(mesActivo.totalLimpieza)}</strong>
            </span>
          </div>
          <span className="text-[11px] font-semibold text-blue-700">
            {etiquetaMesLarga(mesActivo.id)}: S/ {f(mesActivo.totalServicios)}
          </span>
        </div>
      </Card>

      {/* ========== FILA DE 2 GRÁFICOS: PERSONAS VS COSTO + DONUT DISTRIBUCIÓN ========== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Gráfico 2: Personas y Costo por persona */}
        <Card className="p-4 border border-slate-200/80 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-600" />
                Personas vs. Costo por Persona
              </h3>
              <p className="text-[11px] text-slate-500">
                Barras = cantidad de habitantes · Línea verde = costo por persona (S/)
              </p>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-w-[320px] h-auto select-none"
              role="img"
              aria-label="Evolución de habitantes y costo por persona"
            >
              {[0, 0.5, 1].map((t) => {
                const y = padT + plotH * (1 - t);
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      x2={svgW - padR}
                      y1={y}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={t === 0 ? undefined : '3 3'}
                      strokeWidth="1"
                    />
                    <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fill="#6366f1">
                      {Math.round(maxHabitantes * t)}
                    </text>
                  </g>
                );
              })}

              {/* Barras de habitantes */}
              {mesesVisibles.map((m, i) => {
                const cx = padL + slotW * i + slotW / 2;
                const x = cx - barW / 2;
                const h = Math.max(2, (m.totalHabitantes / maxHabitantes) * plotH);
                const y = padT + plotH - h;
                const esSeleccionado = m.id === mesActivo.id;

                return (
                  <g
                    key={m.id}
                    onClick={() => setMesSeleccionadoId(m.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="4"
                      fill={esSeleccionado ? '#6366f1' : '#c7d2fe'}
                    />
                    <text
                      x={cx}
                      y={padT + plotH - 5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill={esSeleccionado ? '#ffffff' : '#3730a3'}
                    >
                      {m.totalHabitantes}
                    </text>
                    <text
                      x={cx}
                      y={svgH - 12}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={esSeleccionado ? '700' : '500'}
                      fill={esSeleccionado ? '#4338ca' : '#64748b'}
                    >
                      {etiquetaMesCorta(m.id)}
                    </text>
                  </g>
                );
              })}

              {/* Línea de costo por persona */}
              {puntosLineaCosto.length > 1 && (
                <path
                  d={pathLineaCosto}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Puntos + etiquetas de costo por persona */}
              {puntosLineaCosto.map(({ x, y, m }) => {
                const esSeleccionado = m.id === mesActivo.id;
                return (
                  <g
                    key={m.id}
                    onClick={() => setMesSeleccionadoId(m.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={esSeleccionado ? 5.5 : 4}
                      fill="#ffffff"
                      stroke="#059669"
                      strokeWidth="2.5"
                    />
                    <text
                      x={x}
                      y={Math.max(12, y - 9)}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#047857"
                    >
                      S/{m.costoPorPersona.toFixed(1)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Gráfico 3: Donut distribución de servicios */}
        <Card className="p-4 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-purple-600" />
              Distribución del Gasto
            </h3>
            <p className="text-[11px] text-slate-500">
              {modoRanking === 'mes' ? etiquetaMesLarga(mesActivo.id) : 'Acumulado del periodo'}
            </p>
          </div>

          <div className="flex items-center justify-center my-3">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                <circle
                  cx="55"
                  cy="55"
                  r={radioDonut}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="14"
                />
                {donutTotal > 0 && (
                  <>
                    <circle
                      cx="55"
                      cy="55"
                      r={radioDonut}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="14"
                      strokeDasharray={`${segAgua} ${circDonut}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="55"
                      cy="55"
                      r={radioDonut}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="14"
                      strokeDasharray={`${segLuz} ${circDonut}`}
                      strokeDashoffset={-segAgua}
                    />
                    <circle
                      cx="55"
                      cy="55"
                      r={radioDonut}
                      fill="none"
                      stroke="#9333ea"
                      strokeWidth="14"
                      strokeDasharray={`${segLimpieza} ${circDonut}`}
                      strokeDashoffset={-(segAgua + segLuz)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-slate-500 uppercase font-semibold">Total</span>
                <span className="text-sm font-extrabold text-slate-800">
                  S/ {f(donutTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-700">
                <Droplet className="w-3.5 h-3.5 text-blue-600" /> Agua
              </span>
              <span className="font-bold text-slate-800">
                {pctAgua.toFixed(1)}%{' '}
                <span className="font-normal text-slate-500">(S/ {f(donutAgua)})</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-700">
                <Zap className="w-3.5 h-3.5 text-amber-500" /> Luz
              </span>
              <span className="font-bold text-slate-800">
                {pctLuz.toFixed(1)}%{' '}
                <span className="font-normal text-slate-500">(S/ {f(donutLuz)})</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-700">
                <Brush className="w-3.5 h-3.5 text-purple-600" /> Limpieza
              </span>
              <span className="font-bold text-slate-800">
                {pctLimpieza.toFixed(1)}%{' '}
                <span className="font-normal text-slate-500">(S/ {f(donutLimpieza)})</span>
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* ========== RANKING DE DEPARTAMENTOS QUE MÁS CONSUMEN ========== */}
      <Card className="p-4 border border-slate-200/80 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              Ranking de Consumo por Departamento
            </h3>
            <p className="text-[11px] text-slate-500">
              Ordenado de mayor a menor aporte en{' '}
              {modoRanking === 'mes'
                ? etiquetaMesLarga(mesActivo.id)
                : `los ${mesesVisibles.length} meses mostrados`}
            </p>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-lg text-[11px]">
            <button
              onClick={() => setModoRanking('mes')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                modoRanking === 'mes'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              Mes seleccionado
            </button>
            <button
              onClick={() => setModoRanking('acumulado')}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                modoRanking === 'acumulado'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              Acumulado
            </button>
          </div>
        </div>

        {/* Podio Top 3 */}
        {rankingDepartamentos.length >= 3 && (
          <div className="grid grid-cols-3 gap-2 mb-4">
            {rankingDepartamentos.slice(0, 3).map((d, idx) => {
              const estilos = [
                'bg-gradient-to-br from-amber-50 to-yellow-100/70 border-amber-300 text-amber-900',
                'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-300 text-slate-800',
                'bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200 text-orange-900'
              ];
              const medallas = ['🥇 #1', '🥈 #2', '🥉 #3'];
              return (
                <div key={d.numero} className={`border rounded-xl p-2.5 ${estilos[idx]}`}>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span>{medallas[idx]}</span>
                    <span className="text-[10px] opacity-80">{d.porcentaje.toFixed(1)}%</span>
                  </div>
                  <p className="text-sm sm:text-base font-extrabold mt-1">Dpto. {d.numero}</p>
                  <p className="text-xs font-bold mt-0.5">S/ {f(d.total)}</p>
                  <p className="text-[10px] opacity-80">
                    {modoRanking === 'mes'
                      ? `${d.habitantes} habitantes`
                      : `${d.habitantes.toFixed(1)} hab. prom.`}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Lista completa con barras proporcionales */}
        <div className="space-y-2">
          {rankingDepartamentos.map((d, idx) => {
            const ancho = Math.max(4, (d.total / maxTotalDpto) * 100);
            const esVacio = d.habitantes === 0;
            const colorBarra =
              idx === 0
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600'
                : idx === 1
                ? 'bg-gradient-to-r from-sky-500 to-blue-500'
                : idx === 2
                ? 'bg-gradient-to-r from-cyan-500 to-sky-500'
                : esVacio
                ? 'bg-slate-300'
                : 'bg-blue-400';

            return (
              <div
                key={d.numero}
                className="p-2 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-[11px] font-bold text-slate-400">#{idx + 1}</span>
                    <span className="font-bold text-slate-800">Dpto. {d.numero}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        esVacio
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {esVacio
                        ? 'Vacío (solo limpieza)'
                        : modoRanking === 'mes'
                        ? `${d.habitantes} ${d.habitantes === 1 ? 'persona' : 'personas'}`
                        : `${d.habitantes.toFixed(1)} pers./mes`}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-slate-900">S/ {f(d.total)}</span>
                    <span className="text-[10px] text-slate-500 ml-1.5">
                      ({d.porcentaje.toFixed(1)}%)
                    </span>
                  </div>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${colorBarra}`}
                    style={{ width: `${ancho}%` }}
                  />
                </div>

                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>Agua &amp; Luz: S/ {f(d.costoAguaLuz)}</span>
                  <span>Limpieza: S/ {f(d.costoLimpieza)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
