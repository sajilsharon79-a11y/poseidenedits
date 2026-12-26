import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_PATH = path.resolve(__dirname, '..', '.env');

function sanitizeEnvValue(val) {
  return String(val ?? '')
    .replace(/[\r\n]/g, '')
    .trim();
}

/**
 * Updates specific keys in server/.env (and process.env) without leaking
 * or altering unrelated environment variables.
 */
export async function updateServerEnv(updates) {
  const cleanEntries = Object.entries(updates).map(([key, val]) => [
    key,
    sanitizeEnvValue(val),
  ]);

  let content = '';
  try {
    content = await fs.readFile(ENV_PATH, 'utf-8');
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  const lines = content ? content.split(/\r?\n/) : [];
  const handled = new Set();

  const nextLines = lines.map((line) => {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (!match) return line;
    const key = match[1];
    const found = cleanEntries.find(([k]) => k === key);
    if (!found) return line;
    handled.add(key);
    return `${key}=${found[1]}`;
  });

  for (const [key, val] of cleanEntries) {
    if (!handled.has(key)) {
      nextLines.push(`${key}=${val}`);
    }
    process.env[key] = val;
  }

  await fs.writeFile(ENV_PATH, `${nextLines.join('\n').replace(/\n+$/, '')}\n`, 'utf-8');
}
