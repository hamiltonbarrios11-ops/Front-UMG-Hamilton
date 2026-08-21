export interface Usuario {
  UMG_ID: number;
  UMG_Usuario: string;
  UMG_Nombre: string;
  UMG_Apellido: string;
  UMG_Rol_ID: number;
  UMG_Rol_Nombre: string;
  UMG_Estado: number;
  UMG_Ingreso: number;
  UMG_Fecha_Creacion: string;
  UMG_Ultimo_Acceso: string;
}

/** Respuesta de POST /api/auth/login/ */
export interface SesionUsuario {
  UMG_ID: number;
  UMG_Usuario: string;
  UMG_Nombre: string;
  UMG_Apellido: string;
  UMG_Rol_ID: number;
  UMG_Rol_Nombre: string;
  RequiereCambioContrasena: boolean;
}

export interface NuevoUsuarioPayload {
  UMG_Usuario: string;
  UMG_Contrasena: string;
  UMG_Nombre: string;
  UMG_Apellido: string;
  UMG_Rol_ID: number;
}
