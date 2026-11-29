/**
 * Producción (ng build, imagen Docker): ruta relativa. Nginx del contenedor
 * reenvía /api al backend definido en BACKEND_URL, así no hay CORS ni URL fija en el build.
 */
export const environment = {
  production: true,
  apiUrl: '/api',
};
