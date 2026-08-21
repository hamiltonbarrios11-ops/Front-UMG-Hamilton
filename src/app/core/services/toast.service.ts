import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  mensaje: string;
  tipo: ToastTipo;
}

let contador = 0;

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);

  success(mensaje: string): void {
    this.push(mensaje, 'success');
  }

  error(mensaje: string): void {
    this.push(mensaje, 'error');
  }

  info(mensaje: string): void {
    this.push(mensaje, 'info');
  }

  descartar(id: number): void {
    this.toasts.update((lista) => lista.filter((t) => t.id !== id));
  }

  private push(mensaje: string, tipo: ToastTipo): void {
    const id = ++contador;
    this.toasts.update((lista) => [...lista, { id, mensaje, tipo }]);
    setTimeout(() => this.descartar(id), 4500);
  }
}
