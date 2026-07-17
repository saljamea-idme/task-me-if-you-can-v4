// netlify/functions/leaderboard.mjs
// Shared, company-wide leaderboard backed by Netlify Blobs (no external DB).
//
//   GET  /api/leaderboard        -> returns the top-10 array [{name, score}]
//   POST /api/leaderboard        -> body {name, score}; inserts, returns top 10
//
// Netlify injects the Blobs credentials automatically at runtime, so there is
// nothing to configure — just deploy.

import { getStore } from '@netlify/blobs';

const MAX_ENTRIES = 10;
const MAX_SCORE = 100000;   // sanity cap (simple anti-cheat)
const MAX_NAME = 12;
const KEY = 'top10';

function sanitizeName(n) {
  // letters, spaces and periods only (matches the in-game "SOHAIL A." format)
  const cleaned = String(n || '')
    .toUpperCase()
    .replace(/[^A-Z. ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME);
  return cleaned || 'AAA';
}

async function readBoard(store) {
  try {
    const list = await store.get(KEY, { type: 'json' });
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export default async (req) => {
  const store = getStore('leaderboard');

  // CORS (harmless for same-origin; helps if you ever embed cross-origin)
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (req.method === 'OPTIONS') {
    return new Response('', { status: 204, headers: cors });
  }

  if (req.method === 'GET') {
    const list = await readBoard(store);
    return Response.json(list.slice(0, MAX_ENTRIES), { headers: cors });
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response('Bad JSON', { status: 400, headers: cors });
    }

    const score = Math.floor(Number(body.score));
    const name = sanitizeName(body.name);
    if (!Number.isFinite(score) || score < 0 || score > MAX_SCORE) {
      return new Response('Bad score', { status: 400, headers: cors });
    }

    const list = await readBoard(store);
    list.push({ name, score });
    list.sort((a, b) => b.score - a.score);
    const top = list.slice(0, MAX_ENTRIES).map(({ name, score }) => ({ name, score }));

    await store.set(KEY, JSON.stringify(top));
    return Response.json(top, { headers: cors });
  }

  return new Response('Method not allowed', { status: 405, headers: cors });
};

// Expose the function at a clean URL: https://YOURSITE/api/leaderboard
export const config = { path: '/api/leaderboard' };
