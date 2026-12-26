import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTFOLIO_PATH = path.resolve(__dirname, '..', 'data', 'portfolio.json');

const CATEGORY_LABELS = {
  reels: 'Reels',
  promos: 'Promos',
  events: 'Events',
};

export async function readPortfolioData() {
  const raw = await fs.readFile(PORTFOLIO_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writePortfolioData(data) {
  await fs.writeFile(PORTFOLIO_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function slugifyId(title) {
  const base = String(title || 'project')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return `${base || 'project'}-${Date.now().toString(36).slice(-4)}`;
}

export async function addPortfolioItem(payload) {
  const data = await readPortfolioData();
  const category = CATEGORY_LABELS[payload.category] ? payload.category : 'reels';
  const item = {
    id: slugifyId(payload.title),
    title: payload.title.trim(),
    subtitle: payload.subtitle.trim(),
    category,
    categoryLabel: CATEGORY_LABELS[category],
    format: payload.format?.trim() || '9:16 Vertical (1080x1920)',
    aspectClass: 'vertical',
    videoUrl: payload.videoUrl.trim(),
    tags: Array.isArray(payload.tags) && payload.tags.length > 0
      ? payload.tags
      : ['CapCut PC', CATEGORY_LABELS[category]],
    specs: {
      software: payload.software?.trim() || 'CapCut Desktop (PC)',
      resolution: payload.resolution?.trim() || '1080x1920 @ 60 FPS',
      aspect: payload.aspect?.trim() || '9:16 Vertical',
      turnaround: payload.turnaround?.trim() || '24–48 Hours',
    },
    description: payload.description.trim(),
    techniques: Array.isArray(payload.techniques) ? payload.techniques : [],
  };

  data.items = [item, ...(data.items || [])];
  await writePortfolioData(data);
  return item;
}

export async function updatePortfolioItem(id, payload) {
  const data = await readPortfolioData();
  const idx = (data.items || []).findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const existing = data.items[idx];
  const category =
    payload.category && CATEGORY_LABELS[payload.category]
      ? payload.category
      : existing.category;

  const updated = {
    ...existing,
    ...(payload.title !== undefined ? { title: payload.title.trim() } : {}),
    ...(payload.subtitle !== undefined ? { subtitle: payload.subtitle.trim() } : {}),
    category,
    categoryLabel: CATEGORY_LABELS[category] || existing.categoryLabel,
    ...(payload.format !== undefined ? { format: payload.format.trim() } : {}),
    ...(payload.videoUrl !== undefined ? { videoUrl: payload.videoUrl.trim() } : {}),
    ...(Array.isArray(payload.tags) ? { tags: payload.tags } : {}),
    ...(payload.description !== undefined
      ? { description: payload.description.trim() }
      : {}),
    ...(Array.isArray(payload.techniques)
      ? { techniques: payload.techniques }
      : {}),
    specs: {
      ...existing.specs,
      ...(payload.software !== undefined ? { software: payload.software.trim() } : {}),
      ...(payload.resolution !== undefined ? { resolution: payload.resolution.trim() } : {}),
      ...(payload.aspect !== undefined ? { aspect: payload.aspect.trim() } : {}),
      ...(payload.turnaround !== undefined ? { turnaround: payload.turnaround.trim() } : {}),
    },
  };

  data.items[idx] = updated;
  await writePortfolioData(data);
  return updated;
}

export async function deletePortfolioItem(id) {
  const data = await readPortfolioData();
  const prevLen = (data.items || []).length;
  data.items = (data.items || []).filter((item) => item.id !== id);
  if (data.items.length === prevLen) return false;
  await writePortfolioData(data);
  return true;
}

export async function updatePortfolioSettings({ driveUrl, comparisonTitle, comparisonSubtitle, comparisonSpecs }) {
  const data = await readPortfolioData();
  if (typeof driveUrl === 'string' && driveUrl.trim()) {
    data.driveUrl = driveUrl.trim();
  }
  if (data.comparison) {
    if (typeof comparisonTitle === 'string' && comparisonTitle.trim()) {
      data.comparison.title = comparisonTitle.trim();
    }
    if (typeof comparisonSubtitle === 'string' && comparisonSubtitle.trim()) {
      data.comparison.subtitle = comparisonSubtitle.trim();
    }
    if (typeof comparisonSpecs === 'string' && comparisonSpecs.trim()) {
      data.comparison.specs = comparisonSpecs.trim();
    }
  }
  await writePortfolioData(data);
  return { driveUrl: data.driveUrl, comparison: data.comparison };
}
