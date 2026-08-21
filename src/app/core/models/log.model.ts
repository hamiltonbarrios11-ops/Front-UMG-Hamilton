export interface LogEntry {
  umg_id: number;
  umg_user: number | null;
  umg_accion: string;
  umg_modulo: string;
  umg_descripcion: string;
  umg_fecha_registro: string;
}
