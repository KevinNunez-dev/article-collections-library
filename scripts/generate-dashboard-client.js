import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';

const result = await build({
  entryPoints: ['analytics/dashboard-client.jsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  jsx: 'automatic',
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});

await writeFile(
  new URL('../analytics/dashboard-client.generated.js', import.meta.url),
  `export default ${JSON.stringify(result.outputFiles[0].text)};\n`,
);
