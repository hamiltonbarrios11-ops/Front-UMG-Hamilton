export type TipoCondicion = 'Asueto' | 'Mantenimiento' | 'Actividad';

export interface Condicion {
  UMG_ID: number;
  UMG_Lab_ID: number;
  UMG_Lab_Nombre: string;
  UMG_Fecha: string;
  UMG_Hora_Inicio: string;
  UMG_Hora_Fin: string;
  UMG_Tipo: string;
  UMG_Motivo: string;
  UMG_Estado: number;
  UMG_Fecha_Registro: string;
}

export interface NuevaCondicionPayload {
  UMG_Lab_ID: number;
  UMG_Fecha: string;
  UMG_Hora_Inicio: string;
  UMG_Hora_Fin: string;
  UMG_Tipo: string;
  UMG_Motivo: string;
}

export interface ActualizarCondicionPayload extends NuevaCondicionPayload {
  UMG_Estado: number;
}
