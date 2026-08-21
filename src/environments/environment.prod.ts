// Este archivo se sobrescribe automáticamente en cada build de producción
// por scripts/set-env.js, que lee la variable de entorno API_URL definida
// en Vercel (Project Settings → Environment Variables). Si no existe esa
// variable, se conserva la URL de Render por defecto.
export const environment = {
  production: true,
  apiUrl: 'https://umg-api-django.onrender.com/api',
};
