import { HttpErrorResponse } from '@angular/common/http';

/**
 * El backend de Django responde errores como { mensaje: '...' } casi
 * siempre, pero algunos 400 de DRF devuelven { campo: ['error'] }. Esta
 * función cubre ambos casos y cae a un mensaje genérico si no reconoce la
 * forma de la respuesta.
 */
export function extraerMensajeError(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    const cuerpo = err.error;
    if (typeof cuerpo === 'string') return cuerpo;
    if (cuerpo?.mensaje) return cuerpo.mensaje;
    if (cuerpo && typeof cuerpo === 'object') {
      const primeraClave = Object.keys(cuerpo)[0];
      const valor = cuerpo[primeraClave];
      if (Array.isArray(valor) && typeof valor[0] === 'string') return valor[0];
      if (typeof valor === 'string') return valor;
    }
  }
  return fallback;
}
