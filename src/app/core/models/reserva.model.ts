export type EstadoReserva = 'R' | 'C' | 'F';

export interface Reserva {
  UMG_ID: number;
  UMG_User_ID: number;
  UMG_Docente_Nombre: string;
  UMG_Docente_Correo: string;
  UMG_Lab_ID: number;
  UMG_Lab_Nombre: string;
  UMG_Fecha_Reserva: string;
  UMG_Hora_Inicio: string;
  UMG_Hora_Fin: string;
  UMG_Motivo: string;
  UMG_Estado: EstadoReserva;
  UMG_Fecha_Registro: string;
}

export interface NuevaReservaPayload {
  UMG_User_ID: number;
  UMG_Lab_ID: number;
  UMG_Fecha_Reserva: string;
  UMG_Hora_Inicio: string;
  UMG_Hora_Fin: string;
  UMG_Motivo: string;
}

export interface ModificarReservaPayload extends NuevaReservaPayload {
  UMG_Solicitante_ID: number;
}

export interface FiltrosReservas {
  labId?: number | string;
  fecha?: string;
  userId?: number | string;
}
