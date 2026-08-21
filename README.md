# UMG Labs — Frontend de reserva de laboratorios (Angular)

Frontend Angular 18 (standalone components + signals) que consume la API ya
construida en `https://umg-api-django.onrender.com/api`. Toda la lógica de
negocio (validaciones de traslape, horario hábil, permisos) vive en el
backend; este front solo la consume y la presenta.

Es una reimplementación funcionalmente equivalente del frontend de
referencia (React + Vite), construida en un stack y una identidad visual
distintos: **Angular + TypeScript** con una estética **glassmorphism**
(paneles de vidrio translúcido sobre una malla de gradientes), pensada
como una alusión visual al propio material de un laboratorio.

## Stack

- Angular 18 (standalone components, sin NgModules) + TypeScript estricto
- Signals para estado (`AuthService`, `ToastService`)
- Reactive forms simples vía `ngModel` (formularios cortos, sin necesidad de `ReactiveFormsModule`)
- Tailwind CSS + utilidades `.glass` propias (backdrop-blur, degradados)
- `lucide-angular` para iconografía
- `date-fns`-free: utilidades de fecha propias en `core/utils/horario.ts`

## Requisitos

- Node.js 18 o superior

## Desarrollo local

```bash
npm install
npm start
```

Por defecto apunta al backend de Render (`src/environments/environment.ts`).
Para desarrollo contra otro backend, edita `apiUrl` en ese archivo.

## Build de producción

```bash
npm run build
```

Esto corre automáticamente `scripts/set-env.js` (ver más abajo) y genera
`dist/umg-labs-frontend/browser`.

## Variable de entorno en Vercel (importante — distinto a Vite)

A diferencia de Vite (que resuelve `import.meta.env.VITE_API_URL` de forma
dinámica), Angular compila sus `environment.ts` de forma **estática en
tiempo de build**. Para poder cambiar la URL del backend sin tocar código,
este proyecto incluye `scripts/set-env.js`, que corre como `prebuild` y
escribe `src/environments/environment.prod.ts` leyendo la variable de
entorno `API_URL`.

- Si en Vercel (Project Settings → Environment Variables) defines `API_URL`,
  el build la usará.
- Si no la defines, se conserva `https://umg-api-django.onrender.com/api`
  por defecto.

## Despliegue en Vercel

1. Sube este contenido a tu repositorio `front-umg-labs-reservas` (o al que
   prefieras) y haz push a `main`.
2. En Vercel, importa el repo. El `vercel.json` incluido ya define:
   - `buildCommand`: `npm run build`
   - `outputDirectory`: `dist/umg-labs-frontend/browser`
   - Un rewrite catch-all a `index.html` para que el ruteo de Angular
     funcione como SPA (equivalente al que ya usa tu repo actual).
3. (Opcional) Agrega la variable `API_URL` si quieres apuntar a un backend
   distinto al de Render.
4. Cada push a `main` dispara un nuevo despliegue automáticamente.

## Roles y credenciales

El primer login siempre debe ser un usuario `Admin` ya existente en la base
de datos. El backend no expone `GET /api/roles/`, así que los IDs de rol se
fijaron en `src/app/core/constants/constants.ts` como 1 = Admin, 2 = Docente
— confirmado manualmente, no derivado de ningún endpoint.

## Estructura

```
src/app/
  core/
    models/       Interfaces TypeScript que reflejan el schema del backend
    constants/    Roles, horario hábil, duración máxima, estados de reserva
    services/     Un servicio por dominio (auth, reservas, labs, usuarios,
                   condiciones, logs) + ToastService
    guards/       authGuard, adminGuard (guards funcionales)
    utils/        Manejo de errores HTTP, utilidades de fecha/horario
  shared/
    components/   glass-card, modal-base, confirm-dialog, toast-host,
                   horario-grid (grilla de 48 franjas), badge-estado,
                   empty-state, background-mesh
  layout/
    dashboard-layout/  Sidebar + topbar, cambia de enlaces según el rol
  features/
    auth/          login, cambiar-contrasena-modal (obligatorio 1er ingreso)
    docente/        nueva-reserva, mis-reservas
    admin/          reservas (+ modal editar), usuarios (+ modales crear/
                     resetear), laboratorios (+ modal), bloqueos (+ modal),
                     bitacora
```

## Decisiones que vale la pena recordar

- El botón "Editar" de una reserva solo lo ve el rol Admin, aunque el
  backend técnicamente también lo permite al docente dueño de la reserva.
- El identificador del "solicitante" (para cancelar/modificar reservas y
  consultar la bitácora) siempre es el usuario logueado — nunca se pide ni
  se elige manualmente, para no romper la trazabilidad de la bitácora. Y
  **nunca viaja como header custom**: el backend no tiene `X-User-ID` (ni
  ningún otro header propio) habilitado en `CORS_ALLOW_HEADERS`, así que
  cualquier header no estándar convierte hasta un `GET` simple en una
  "non-simple request" que dispara preflight y el navegador la bloquea. El
  identificador va siempre como campo del body o query param.
- El horario hábil (07:00–22:00) y la duración máxima (4h) están
  hardcodeados en el front porque también lo están en el backend; no hay
  endpoint que los exponga.
- No hay autenticación real (ni token ni sesión): el login solo valida
  credenciales y devuelve los datos del usuario, que se guardan en
  `sessionStorage`. Es la misma "pseudo-autenticación por convención" que ya
  usa el backend.
