import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../environments/environment';

export const API_URL = environment.apiUrl;

/** Extrae el mensaje de negocio de un error HTTP del backend. */
export function mensajeDeError(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'No se pudo conectar con el servidor';
  }
  return err.error?.mensaje ?? `Error ${err.status}`;
}
