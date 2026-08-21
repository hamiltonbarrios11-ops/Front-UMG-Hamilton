// El backend no expone GET /api/roles/, así que estos IDs se fijan aquí de
// forma manual: 1 = Admin, 2 = Docente. Si el backend cambia estos IDs,
// hay que actualizarlos aquí también.
export const ROLES = [
  { id: 1, nombre: 'Admin' },
  { id: 2, nombre: 'Docente' },
] as const;

export const ROL_ADMIN_ID = 1;
export const ROL_DOCENTE_ID = 2;

// Horario hábil y duración máxima: también hardcodeados en el backend
// (reservas/views.py), sin endpoint que los exponga. Si cambian allá,
// deben cambiar aquí.
export const HORA_HABIL_INICIO = '07:00';
export const HORA_HABIL_FIN = '22:00';
export const DURACION_MAXIMA_MINUTOS = 240;
export const SLOT_MINUTOS = 30;

export const TIPOS_CONDICION = ['Asueto', 'Mantenimiento', 'Actividad'] as const;

export interface EstadoVisual {
  etiqueta: string;
  claseTexto: string;
  claseFondo: string;
}

export const ESTADOS_RESERVA: Record<string, EstadoVisual> = {
  R: {
    etiqueta: 'Reservada',
    claseTexto: 'text-cyan-100',
    claseFondo: 'bg-gradient-to-r from-cyan-500/70 to-violet-500/70',
  },
  C: {
    etiqueta: 'Cancelada',
    claseTexto: 'text-rose-100',
    claseFondo: 'bg-gradient-to-r from-rose-500/70 to-fuchsia-600/60',
  },
  F: {
    etiqueta: 'Finalizada',
    claseTexto: 'text-slate-100',
    claseFondo: 'bg-white/10',
  },
};

export const STORAGE_KEY = 'umg_usuario';
