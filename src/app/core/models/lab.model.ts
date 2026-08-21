export interface Lab {
  UMG_ID: number;
  UMG_Nombre: string;
  UMG_Estado: number;
  UMG_Reserva: string;
  UMG_Fecha_Registro: string;
}

export interface NuevoLabPayload {
  UMG_Nombre: string;
}

export interface ActualizarLabPayload {
  UMG_Nombre: string;
  UMG_Estado: number;
}
