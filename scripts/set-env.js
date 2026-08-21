// Angular compila sus `environment.ts` de forma estática en tiempo de
// build (a diferencia de Vite, que resuelve `import.meta.env` on the fly).
// Este script corre como "prebuild" (ver package.json) y escribe
// environment.prod.ts con el valor de la variable de entorno API_URL que
// Vercel inyecta durante el build. Así, para apuntar el front a otro
// backend basta con cambiar esa variable en el dashboard de Vercel y
// redesplegar — sin tocar código.
const fs = require('fs');
const path = require('path');

const DEFAULT_API_URL = 'https://umg-api-django.onrender.com/api';
const apiUrl = process.env.API_URL || DEFAULT_API_URL;

const target = path.join(__dirname, '..', 'src', 'environments', 'environment.prod.ts');

const content = `// Generado automáticamente por scripts/set-env.js en build time.
// No editar a mano: los cambios se pierden en el siguiente build.
export const environment = {
  production: true,
  apiUrl: '${apiUrl}',
};
`;

fs.writeFileSync(target, content, 'utf8');
console.log(`[set-env] environment.prod.ts generado con apiUrl = ${apiUrl}`);
