import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENQUIRIES_PATH = path.resolve(__dirname, '..', 'data', 'enquiries.json');

async function readEnquiries() {
  try {
    const raw = await fs.readFile(ENQUIRIES_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeEnquiries(rows) {
  await fs.mkdir(path.dirname(ENQUIRIES_PATH), { recursive: true });
  await fs.writeFile(ENQUIRIES_PATH, JSON.stringify(rows, null, 2), 'utf-8');
}

export async function createEnquiry({
  name,
  email,
  projectType,
  message,
  emailSent = false,
}) {
  const rows = await readEnquiries();
  const entry = {
    id: crypto.randomUUID(),
    name: String(name || '').trim(),
    email: String(email || '').trim(),
    projectType: String(projectType || '').trim(),
    message: String(message || '').trim(),
    emailSent: Boolean(emailSent),
    status: 'new',
    created_at: new Date().toISOString(),
  };
  rows.unshift(entry);
  await writeEnquiries(rows);
  return entry;
}

export async function listEnquiries(status = 'all') {
  const rows = await readEnquiries();
  rows.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  const filtered =
    status && status !== 'all'
      ? rows.filter((r) => r.status === status)
      : rows;
  return {
    enquiries: filtered,
    counts: {
      all: rows.length,
      new: rows.filter((r) => r.status === 'new').length,
      replied: rows.filter((r) => r.status === 'replied').length,
      archived: rows.filter((r) => r.status === 'archived').length,
    },
  };
}

export async function updateEnquiryStatus(id, status) {
  const rows = await readEnquiries();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  rows[idx] = { ...rows[idx], status };
  await writeEnquiries(rows);
  return rows[idx];
}

export async function deleteEnquiry(id) {
  const rows = await readEnquiries();
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  await writeEnquiries(next);
  return true;
}
