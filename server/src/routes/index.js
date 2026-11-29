// Loads every "*.routes.js" file in this folder.
// Each member adds her own routes file, so nobody has to edit a shared list (no merge conflicts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export async function loadRoutes() {
  const files = fs.readdirSync(here).filter((f) => f.endsWith('.routes.js')).sort();
  const routes = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(here, file)).href);
    if (!mod.default?.basePath || !mod.default?.router) {
      throw new Error(`${file} must export default { basePath, router }`);
    }
    routes.push(mod.default);
  }
  return routes;
}
