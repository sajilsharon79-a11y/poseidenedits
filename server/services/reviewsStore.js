import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_REVIEWS_PATH = path.resolve(__dirname, '..', 'data', 'reviews.json');

let supabaseClient = null;

export function resetSupabaseClient() {
  supabaseClient = null;
}

export function isSupabaseConfigured() {
  return Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_URL.includes('your-project-ref')
  );
}

function createSupabaseClient(url, serviceRoleKey) {
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    realtime: {
      transport: ws,
    },
  });
}

export async function testSupabaseConnection(url, serviceRoleKey) {
  const client = createSupabaseClient(url, serviceRoleKey);
  const { error, status, statusText } = await client
    .from('reviews')
    .select('id')
    .limit(1);

  if (error) {
    const err = new Error(error.message || statusText || 'Supabase request failed');
    err.status = status;
    err.statusText = statusText;
    err.code = error.code;
    err.details = error.details;
    err.hint = error.hint;
    err.raw = {
      status,
      statusText,
      code: error.code || null,
      message: error.message || null,
      details: error.details || null,
      hint: error.hint || null,
    };
    throw err;
  }
  return true;
}

function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClient) {
    supabaseClient = createSupabaseClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  }
  return supabaseClient;
}

async function readLocalReviews() {
  try {
    const raw = await fs.readFile(LOCAL_REVIEWS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeLocalReviews(rows) {
  await fs.mkdir(path.dirname(LOCAL_REVIEWS_PATH), { recursive: true });
  await fs.writeFile(LOCAL_REVIEWS_PATH, JSON.stringify(rows, null, 2), 'utf-8');
}

/**
 * Compute Amazon-style rating summary across ALL approved reviews.
 */
export function computeReviewsSummary(approvedRows) {
  const total = approvedRows.length;
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;

  for (const row of approvedRows) {
    const r = Number(row.rating);
    if (r >= 1 && r <= 5) {
      counts[r] += 1;
      sum += r;
    }
  }

  const average = total > 0 ? Number((sum / total).toFixed(2)) : 0;
  const breakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = counts[stars];
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return { stars, count, percentage };
  });

  return { average, total, breakdown };
}

function sortRows(rows, sort) {
  const copy = [...rows];
  if (sort === 'highest') {
    copy.sort(
      (a, b) =>
        b.rating - a.rating ||
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } else if (sort === 'lowest') {
    copy.sort(
      (a, b) =>
        a.rating - b.rating ||
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } else {
    copy.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  return copy;
}

export async function getPublicApprovedReviews({
  sort = 'newest',
  limit = 4,
  offset = 0,
}) {
  const supabase = getSupabase();

  let approvedRows = [];
  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .select(
        'id, name, service, liked_most, could_be_better, would_recommend, rating, comment, created_at'
      )
      .eq('status', 'approved');

    if (error) throw error;
    approvedRows = data || [];
  } else {
    const all = await readLocalReviews();
    approvedRows = all.filter((r) => r.status === 'approved');
  }

  const summary = computeReviewsSummary(approvedRows);
  const sorted = sortRows(approvedRows, sort);
  const paged = sorted.slice(offset, offset + limit);

  return {
    reviews: paged,
    summary,
    hasMore: offset + paged.length < sorted.length,
    totalApproved: sorted.length,
    storageMode: supabase ? 'supabase' : 'local-json-fallback',
  };
}

export async function createPendingReview(payload) {
  const supabase = getSupabase();
  const record = {
    name: payload.name,
    service: payload.service,
    liked_most: payload.likedMost,
    could_be_better: payload.couldBeBetter || '',
    would_recommend: Boolean(payload.wouldRecommend),
    rating: Number(payload.rating),
    comment: payload.comment,
    status: 'pending',
  };

  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .insert(record)
      .select('id, status, created_at')
      .single();

    if (error) throw error;
    return data;
  }

  const all = await readLocalReviews();
  const localRecord = {
    id: crypto.randomUUID(),
    ...record,
    created_at: new Date().toISOString(),
  };
  all.unshift(localRecord);
  await writeLocalReviews(all);
  return {
    id: localRecord.id,
    status: localRecord.status,
    created_at: localRecord.created_at,
  };
}

export async function getReviewById(id) {
  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data || null;
  }

  const all = await readLocalReviews();
  return all.find((r) => r.id === id) || null;
}

export async function getAdminReviews(statusFilter = 'all') {
  const supabase = getSupabase();

  if (supabase) {
    let query = supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) throw error;
    return {
      reviews: data || [],
      storageMode: 'supabase',
    };
  }

  const all = await readLocalReviews();
  const sorted = sortRows(all, 'newest');
  const filtered =
    statusFilter && statusFilter !== 'all'
      ? sorted.filter((r) => r.status === statusFilter)
      : sorted;

  return {
    reviews: filtered,
    storageMode: 'local-json-fallback',
  };
}

export async function updateReviewStatus(id, status) {
  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  const all = await readLocalReviews();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], status };
  await writeLocalReviews(all);
  return all[idx];
}

export async function deleteReviewById(id) {
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  const all = await readLocalReviews();
  const next = all.filter((r) => r.id !== id);
  if (next.length === all.length) return false;
  await writeLocalReviews(next);
  return true;
}
