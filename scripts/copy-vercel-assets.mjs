import { cp, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDirectory = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const buildDirectory = path.join(projectDirectory, 'dist');
const publicDirectory = path.join(projectDirectory, 'public');

for (const entry of await readdir(buildDirectory)) {
  await cp(path.join(buildDirectory, entry), path.join(publicDirectory, entry), { recursive: true, force: true });
}
