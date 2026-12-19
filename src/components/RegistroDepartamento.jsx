import { useState } from 'react';
import { Home, Save, CheckCircle, Info, Pencil, Check, X } from 'lucide-react';
import { Card } from './ui/Card';
import { Select } from './ui/Select';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { DEPARTAMENTOS } from '../constants/departamentos';

export const RegistroDepartamento = ({
  departamentos,
  onGuardar,
  loading,
  disabled
}) => {
  const [dptoSeleccionado, setDptoSeleccionado] = useState('');
  const [habitantesInput, setHabitantesInput] = useState('');
  const [editandoDesdeForm, setEditandoDesdeForm] = useState(false);
  const [esperandoConfirmacion, setEsperandoConfirmacion] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  // Edición rápida inline desde la lista de "Departamentos Registrados"
  const [dptoEditandoLista, setDptoEditandoLista] = useState(null);
  const [valorEditLista, setValorEditLista] = useState('');
  const [confirmandoEditLista, setConfirmandoEditLista] = useState(false);

  const dptoRegistrado = departamentos.find((d) => d.numero === dptoSeleccionado);
  const yaTieneRegistro = dptoRegistrado !== undefined;
  const bloqueadoPorRegistro = yaTieneRegistro && !editandoDesdeForm;

  const valorMostrado = bloqueadoPorRegistro
    ? dptoRegistrado.habitantes.toString()
    : habitantesInput;

  const mostrarExito = (texto) => {
    setMensajeExito(texto);
    setTimeout(() => setMensajeExito(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (bloqueadoPorRegistro) return;
    if (!dptoSeleccionado || habitantesInput === '') return; // '0' es válido

    if (!esperandoConfirmacion) {
      setEsperandoConfirmacion(true);
      return;
    }

    const exito = await onGuardar(dptoSeleccionado, habitantesInput);
    if (exito) {
      mostrarExito(
        yaTieneRegistro
          ? `¡Departamento ${dptoSeleccionado} actualizado a ${habitantesInput} habitantes!`
          : `¡Registro del Departamento ${dptoSeleccionado} guardado exitosamente!`
      );
      setDptoSeleccionado('');
      setHabitantesInput('');
      setEditandoDesdeForm(false);
      setEsperandoConfirmacion(false);
    }
  };

  const iniciarEdicionLista = (dpto, habitantesActual) => {
    setDptoEditandoLista(dpto);
    setValorEditLista(String(habitantesActual));
    setConfirmandoEditLista(false);
  };

  const cancelarEdicionLista = () => {
    setDptoEditandoLista(null);
    setValorEditLista('');
    setConfirmandoEditLista(false);
  };

  const guardarEdicionLista = async (dpto, habitantesAnterior) => {
    const parsed = parseInt(valorEditLista, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return;

    // Si no cambió el número, simplemente cerrar edición
    if (parsed === habitantesAnterior) {
      cancelarEdicionLista();
      return;
    }

    // Paso 1: pedir confirmación con alerta antes de sobrescribir
    if (!confirmandoEditLista) {
      setConfirmandoEditLista(true);
      return;
    }

    // Paso 2: guardar cambio confirmado
    const exito = await onGuardar(dpto, parsed);
    if (exito) {
      cancelarEdicionLista();
      mostrarExito(`¡Departamento ${dpto} actualizado a ${parsed} habitantes!`);
    }
  };

  const opcionesDepartamentos = DEPARTAMENTOS.map((dpto) => ({
    value: dpto,
    label: `Departamento ${dpto}`
  }));

  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <Home className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-bold text-gray-800">Registro de Habitantes</h2>
      </div>

      {disabled && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            ⚠️ El mes está cerrado. No se pueden registrar o modificar habitantes.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Selecciona tu departamento"
          value={dptoSeleccionado}
          onChange={(e) => {
            setDptoSeleccionado(e.target.value);
            setHabitantesInput('');
            setEditandoDesdeForm(false);
            setEsperandoConfirmacion(false);
          }}
          options={opcionesDepartamentos}
          disabled={disabled || loading}
          required
        />

        {dptoSeleccionado && (
          <>
            <Input
              label="Número de habitantes"
              type="number"
              inputMode="numeric"
              value={valorMostrado}
              onChange={(e) => {
                if (!bloqueadoPorRegistro) {
                  setHabitantesInput(e.target.value);
                  setEsperandoConfirmacion(false);
                }
              }}
              min="0"
              step="1"
              placeholder="Ej: 3"
              disabled={disabled || loading || bloqueadoPorRegistro}
              required
            />

            {bloqueadoPorRegistro ? (
              <div className="flex items-center justify-between gap-2 text-sm bg-blue-50 border border-blue-200 p-2.5 rounded-lg">
                <span className="text-blue-800 font-medium text-xs sm:text-sm">
                  Este departamento ya tiene <strong>{dptoRegistrado.habitantes}</strong>{' '}
                  {dptoRegistrado.habitantes === 1 ? 'habitante' : 'habitantes'}.
                </span>
                <Button
                  type="button"
                  variant="info"
                  disabled={disabled || loading}
                  onClick={() => {
                    setHabitantesInput(String(dptoRegistrado.habitantes));
                    setEditandoDesdeForm(true);
                  }}
                  className="px-3 py-1.5 text-xs flex items-center gap-1 flex-shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Editar
                </Button>
              </div>
            ) : esperandoConfirmacion ? (
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-3 animate-fadeIn">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-950">
                    <p className="font-bold">
                      {yaTieneRegistro ? 'Confirmar actualización' : 'Confirmar registro'}
                    </p>
                    {yaTieneRegistro ? (
                      <p className="mt-1 text-blue-900">
                        <strong>Departamento {dptoSeleccionado}</strong> pasará de{' '}
                        <strong>{dptoRegistrado.habitantes}</strong> a{' '}
                        <strong>
                          {habitantesInput}{' '}
                          {parseInt(habitantesInput, 10) === 1 ? 'persona' : 'personas'}
                        </strong>
                        . Las cuotas del mes se actualizarán automáticamente.
                      </p>
                    ) : (
                      <p className="mt-1 text-blue-900">
                        Se registrará <strong>Departamento {dptoSeleccionado}</strong> con{' '}
                        <strong>
                          {habitantesInput}{' '}
                          {parseInt(habitantesInput, 10) === 1 ? 'persona' : 'personas'}
                        </strong>
                        .
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setEsperandoConfirmacion(false)}
                    disabled={loading}
                    className="flex-1"
                  >
                    Corregir
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={disabled || loading}
                    className="flex-1 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Sí, guardar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {editandoDesdeForm && (
                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2 text-xs text-blue-800">
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>
                      Ingresa la nueva cantidad de habitantes para el Departamento {dptoSeleccionado}.
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  {editandoDesdeForm && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditandoDesdeForm(false);
                        setHabitantesInput('');
                      }}
                      disabled={loading}
                      className="px-4"
                    >
                      Cancelar
                    </Button>
                  )}
                  <Button
                    type="submit"
                    disabled={disabled || loading || habitantesInput === ''}
                    className="flex-1 flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {yaTieneRegistro ? 'Actualizar Registro' : 'Guardar Registro'}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </form>

      {mensajeExito && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
          <p className="text-sm text-green-800 font-medium">{mensajeExito}</p>
        </div>
      )}

      {/* Resumen de departamentos registrados con botón Editar al lado */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700 mb-2.5">
          Departamentos Registrados
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DEPARTAMENTOS.map((dpto) => {
            const registrado = departamentos.find((d) => d.numero === dpto);
            const editando = dptoEditandoLista === dpto;

            if (editando && registrado) {
              return (
                <div
                  key={dpto}
                  className="p-2.5 rounded-lg bg-blue-50 border border-blue-300 space-y-2 sm:col-span-2 animate-fadeIn"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-blue-950">
                      Editando Dpto. {dpto}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        step="1"
                        value={valorEditLista}
                        onChange={(e) => {
                          setValorEditLista(e.target.value);
                          setConfirmandoEditLista(false);
                        }}
                        autoFocus
                        className="w-16 px-2 py-1 text-sm font-bold border border-blue-300 rounded-md bg-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={cancelarEdicionLista}
                        disabled={loading}
                        title="Cancelar"
                        className="p-1.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {confirmandoEditLista ? (
                    <div className="pt-2 border-t border-blue-200 space-y-2">
                      <div className="flex items-start gap-2 text-xs text-blue-900">
                        <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>
                          Confirmar cambio: <strong>Dpto. {dpto}</strong> pasará de{' '}
                          <strong>{registrado.habitantes}</strong> a{' '}
                          <strong>{valorEditLista}</strong>{' '}
                          {parseInt(valorEditLista, 10) === 1 ? 'persona' : 'personas'}. Las cuotas se actualizarán automáticamente.
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setConfirmandoEditLista(false)}
                          disabled={loading}
                          className="flex-1 py-1.5 text-xs"
                        >
                          Volver
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          onClick={() => guardarEdicionLista(dpto, registrado.habitantes)}
                          disabled={loading}
                          className="flex-1 py-1.5 text-xs flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Confirmar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <p className="text-[11px] text-blue-800 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                        Ingresa el nuevo número de personas para el Dpto. {dpto}.
                      </p>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => guardarEdicionLista(dpto, registrado.habitantes)}
                        disabled={loading || valorEditLista === ''}
                        className="px-3 py-1 text-xs flex items-center gap-1 flex-shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Guardar
                      </Button>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div
                key={dpto}
                className={`px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 ${
                  registrado
                    ? 'bg-green-100 text-green-800 font-medium'
                    : 'bg-red-100 text-red-600 font-medium'
                }`}
              >
                <span>
                  {dpto}
                  {registrado ? ` (${registrado.habitantes})` : ' ⚠️ Sin registro'}
                </span>

                {registrado && !disabled && (
                  <button
                    type="button"
                    onClick={() => iniciarEdicionLista(dpto, registrado.habitantes)}
                    disabled={loading}
                    title={`Editar habitantes del Dpto. ${dpto}`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/80 hover:bg-white text-green-800 border border-green-200 text-xs font-semibold transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    Editar
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
