// backend/src/routes/export.js
// CSV export for spend items: streams filtered results as CSV
/* eslint-disable no-console */
const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'spend.json');

// helpers
function loadSpendData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error('export: failed to load data', err && err.message);
    return [];
  }
}

function normalizeMonth(monthStr) {
  if (!monthStr) return null;
  const m = monthStr.trim();
  const parts = m.split('-');
  if (parts.length >= 2) return `${parts[0]}-${parts[1].padStart(2, '0')}`;
  return null;
}

function escapeCell(value) {
  if (value === null || value === undefined) return '';
  const s = String(value);
  // If contains comma, quote, newline -> wrap in quotes and escape quotes
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// apply same filtering + sorting as main spend route
function filterAndSort(items, q) {
  const { cloud, team, env, month, sortBy = 'date', order = 'desc' } = q;
  const monthNorm = normalizeMonth(month);
  let result = items.filter((it) => {
    if (!it || typeof it !== 'object') return false;
    let ok = true;
    if (cloud) ok = ok && String(it.cloud_provider || '').toLowerCase() === String(cloud).toLowerCase();
    if (team) ok = ok && String(it.team || '').toLowerCase() === String(team).toLowerCase();
    if (env) ok = ok && String(it.env || '').toLowerCase() === String(env).toLowerCase();
    if (monthNorm) {
      const datePrefix = (it.date || '').slice(0, 7);
      ok = ok && datePrefix === monthNorm;
    }
    return ok;
  });

  const sortKey = String(sortBy).toLowerCase();
  const sortOrder = String(order).toLowerCase() === 'asc' ? 1 : -1;

  result.sort((a, b) => {
    if (sortKey === 'cost') {
      const da = Number(a.cost_usd || 0);
      const db = Number(b.cost_usd || 0);
      if (da < db) return -1 * sortOrder;
      if (da > db) return 1 * sortOrder;
      return 0;
    }
    const da = a.date || '';
    const db = b.date || '';
    if (da < db) return -1 * sortOrder;
    if (da > db) return 1 * sortOrder;
    return 0;
  });

  return result;
}

// GET /api/spend/export
// Streams CSV: columns id,date,cloud_provider,service,team,env,cost_usd
router.get('/', (req, res) => {
  const raw = loadSpendData();
  const filtered = filterAndSort(raw, req.query);

  // Filename
  const now = new Date();
  const stamp = now.toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const filename = `spend_export_${stamp}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  // optional: prevent buffering in some proxies
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // CSV header
  const header = ['id', 'date', 'cloud_provider', 'service', 'team', 'env', 'cost_usd'];
  res.write(header.map(escapeCell).join(',') + '\n');

  // Stream rows
  for (const it of filtered) {
    // ensure consistent column order
    const row = [
      it.id,
      it.date,
      it.cloud_provider,
      it.service,
      it.team,
      it.env,
      (Number(it.cost_usd || 0)).toFixed(2),
    ];
    res.write(row.map(escapeCell).join(',') + '\n');
  }

  res.end();
});

module.exports = router;
