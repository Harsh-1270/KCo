// backend/src/routes/spend.js
/* eslint-disable no-console */
const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'spend.json');

// Utility: safely load JSON dataset
function loadSpendData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      throw new Error('Spend data must be an array');
    }
    return data;
  } catch (err) {
    console.error('Failed to load spend data:', err.message);
    return [];
  }
}

// Utility: parse month query like "2025-03" or "2025-03-01" -> "2025-03"
function normalizeMonth(monthStr) {
  if (!monthStr) return null;
  const m = monthStr.trim();
  const parts = m.split('-');
  if (parts.length >= 2) return `${parts[0]}-${parts[1].padStart(2, '0')}`;
  return null;
}

// GET /api/spend
// Supports query params:
// - cloud (e.g., AWS or GCP)
// - team (e.g., Data)
// - env (e.g., prod, staging, dev)
// - month (YYYY-MM)
// - sortBy = date | cost (default: date)
// - order = asc | desc (default: desc)
// - page (1-indexed), limit (default 25)
router.get('/', (req, res) => {
  const rawData = loadSpendData();

  // Query params
  const {
    cloud,
    team,
    env,
    month,
    sortBy = 'date',
    order = 'desc',
    page = '1',
    limit = '25',
  } = req.query;

  // Normalize and validate pagination
  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const pageLimit = Math.min(
    500,
    Math.max(1, parseInt(String(limit), 10) || 25),
  );
  const offset = (pageNum - 1) * pageLimit;

  // Preprocess month
  const monthNormalized = normalizeMonth(month);

  // Filtering
  let items = rawData.filter((it) => {
    if (!it || typeof it !== 'object') return false;
    let ok = true;
    if (cloud)
      ok =
        ok &&
        String(it.cloud_provider || '').toLowerCase() ===
          String(cloud).toLowerCase();
    if (team)
      ok =
        ok &&
        String(it.team || '').toLowerCase() === String(team).toLowerCase();
    if (env)
      ok =
        ok && String(it.env || '').toLowerCase() === String(env).toLowerCase();
    if (monthNormalized) {
      // compare YYYY-MM prefix of ISO date
      const datePrefix = (it.date || '').slice(0, 7);
      ok = ok && datePrefix === monthNormalized;
    }
    return ok;
  });

  // Summary (before pagination)
  const totalCost = items.reduce((acc, x) => acc + Number(x.cost_usd || 0), 0);
  const byProvider = items.reduce((acc, x) => {
    const p = x.cloud_provider || 'unknown';
    acc[p] = (acc[p] || 0) + Number(x.cost_usd || 0);
    return acc;
  }, {});

  // Sorting
  const sortKey = String(sortBy).toLowerCase();
  const sortOrder = String(order).toLowerCase() === 'asc' ? 1 : -1;

  items.sort((a, b) => {
    if (sortKey === 'cost') {
      const da = Number(a.cost_usd || 0);
      const db = Number(b.cost_usd || 0);
      if (da < db) return -1 * sortOrder;
      if (da > db) return 1 * sortOrder;
      return 0;
    }
    // default sort by date (ISO string)
    const da = a.date || '';
    const db = b.date || '';
    if (da < db) return -1 * sortOrder;
    if (da > db) return 1 * sortOrder;
    return 0;
  });

  // Pagination slice
  const paged = items.slice(offset, offset + pageLimit);

  // Response metadata
  const meta = {
    total_items: items.length,
    page: pageNum,
    limit: pageLimit,
    returned: paged.length,
    total_cost_usd: Number(totalCost.toFixed(2)),
    by_provider: byProvider,
  };

  return res.json({ meta, data: paged });
});

// Single item fetch: GET /api/spend/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: 'id required' });
  const data = loadSpendData();
  const found = data.find((d) => String(d.id) === String(id));
  if (!found) return res.status(404).json({ error: 'not found' });
  return res.json(found);
});

module.exports = router;
