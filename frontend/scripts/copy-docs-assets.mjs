import { copyFile, mkdir } from 'node:fs/promises';

const source = new URL('../node_modules/swagger-ui-dist/', import.meta.url);
const target = new URL('../dist/docs-assets/', import.meta.url);

await mkdir(target, {recursive: true});
await Promise.all(['swagger-ui-bundle.js', 'swagger-ui.css', 'favicon-32x32.png'].map(file =>
  copyFile(new URL(file, source), new URL(file, target)),
));
