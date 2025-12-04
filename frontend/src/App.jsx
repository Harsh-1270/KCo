// frontend/src/App.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import SmallChart from "./components/SmallChart.jsx";
import {
  TrendingUp,
  Cloud,
  DollarSign,
  Filter,
  RefreshCw,
  X,
  Calendar,
  Users,
  Server,
  Sparkles,
} from "lucide-react";

const API_BASE = "/api/spend";
const DEBOUNCE_MS = 300;

// small utility: format currency
function fmtUSD(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n || 0);
}

// Enhanced Modal (in-file)
function Modal({ visible, onClose, children }) {
  // Close on Escape (accessibility)
  useEffect(() => {
    if (!visible) return undefined;
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, onClose]);

  if (!visible) return null;
  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Item details"
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <button
          onClick={onClose}
          className="modal-close"
          aria-label="Close details"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <div>{children}</div>
      </div>
    </div>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // UI state (filters / sort / paging)
  const [cloud, setCloud] = useState("");
  const [team, setTeam] = useState("");
  const [env, setEnv] = useState("");
  const [month, setMonth] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [limit] = useState(50);

  const [selected, setSelected] = useState(null);

  // refs for debounce + abort
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  // Derived filter query string (memoized)
  const buildQuery = useMemo(() => {
    return () => {
      const q = new URLSearchParams();
      if (cloud) q.set("cloud", cloud);
      if (team) q.set("team", team);
      if (env) q.set("env", env);
      if (month) q.set("month", month);
      if (sortBy) q.set("sortBy", sortBy);
      if (order) q.set("order", order);
      if (limit) q.set("limit", String(limit));
      return q.toString();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloud, team, env, month, sortBy, order, limit]);

  const fetchData = async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const q = buildQuery();
      const res = await fetch(`${API_BASE}${q ? "?" + q : ""}`, { signal });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const payload = await res.json();
      setItems(payload.data || []);
      setMeta(payload.meta || null);
    } catch (err) {
      if (err && err.name === "AbortError") {
        // abort is expected on fast interactions; do nothing
        return;
      }
      console.error("fetch error", err);
      setError(err && err.message ? err.message : "Failed to fetch");
      setItems([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  };

  // debounced fetch wrapper
  const doFetchDebounced = () => {
    // clear previous debounce timer
    if (debounceRef.current) clearTimeout(debounceRef.current);

    // set new debounce
    debounceRef.current = setTimeout(() => {
      // abort previous fetch if exists
      if (abortRef.current) {
        try {
          abortRef.current.abort();
        } catch (e) {
          /* ignore */
        }
      }
      const controller = new AbortController();
      abortRef.current = controller;
      fetchData(controller.signal).finally(() => {
        // clear abortRef only if it matches this controller
        if (abortRef.current === controller) abortRef.current = null;
      });
    }, DEBOUNCE_MS);
  };

  // initial fetch and when filters change (debounced)
  useEffect(() => {
    doFetchDebounced();
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloud, team, env, month, sortBy, order]);

  // derive distinct options for filters from items (client-side)
  const options = useMemo(() => {
    const clouds = new Set();
    const teams = new Set();
    const envs = new Set();
    (items || []).forEach((it) => {
      if (it.cloud_provider) clouds.add(it.cloud_provider);
      if (it.team) teams.add(it.team);
      if (it.env) envs.add(it.env);
    });
    return {
      clouds: Array.from(clouds).sort(),
      teams: Array.from(teams).sort(),
      envs: Array.from(envs).sort(),
    };
  }, [items]);

  // Lightweight table row component (keyboard accessible)
  const Row = ({ it }) => {
    const open = () => setSelected(it);
    const onKey = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    };

    return (
      <tr
        className="table-row"
        onClick={open}
        role="button"
        tabIndex={0}
        onKeyDown={onKey}
        aria-label={`Open details for ${it.service} ${it.id}`}
      >
        <td className="table-cell">
          <div className="cell-content">
            <Calendar size={16} className="cell-icon" aria-hidden="true" />
            {it.date}
          </div>
        </td>
        <td className="table-cell">
          <span
            className={`cloud-badge cloud-${it.cloud_provider?.toLowerCase()}`}
            title={it.cloud_provider}
          >
            {it.cloud_provider}
          </span>
        </td>
        <td className="table-cell">
          <div className="cell-content">
            <Server size={16} className="cell-icon" aria-hidden="true" />
            {it.service}
          </div>
        </td>
        <td className="table-cell">
          <div className="cell-content">
            <Users size={16} className="cell-icon" aria-hidden="true" />
            {it.team}
          </div>
        </td>
        <td className="table-cell">
          <span className={`env-badge env-${it.env}`} title={it.env}>
            {it.env}
          </span>
        </td>
        <td className="table-cell cost-cell">
          <span className="cost-value">{fmtUSD(it.cost_usd)}</span>
        </td>
      </tr>
    );
  };

  // manual refresh (immediate, cancels debounce and previous fetch)
  const refreshNow = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (abortRef.current) {
      try {
        abortRef.current.abort();
      } catch (e) {
        /* ignore */
      }
    }
    const controller = new AbortController();
    abortRef.current = controller;
    fetchData(controller.signal).finally(() => {
      if (abortRef.current === controller) abortRef.current = null;
    });
  };

  return (
    <div className="app-container" aria-live="polite">
      {/* Header Section */}
      <header className="header" role="banner">
        <div className="header-left">
          <div className="header-icon" aria-hidden="true">
            <Cloud size={32} color="white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="header-title">Cloud Spend Analytics</h1>
            <p className="header-subtitle">
              Real-time cost monitoring & insights powered by AI
            </p>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <section className="stats-grid" aria-label="Summary statistics">
        <div className="stat-card" role="region" aria-roledescription="card">
          <div className="stat-header">
            <div className="stat-icon primary" aria-hidden="true">
              <DollarSign size={24} color="white" aria-hidden="true" />
            </div>
            <span className="stat-label">Total Spend</span>
          </div>
          <div className="stat-value">
            {meta ? fmtUSD(meta.total_cost_usd) : "—"}
          </div>
          <div className="stat-subtitle">Across all providers</div>
        </div>

        <div className="stat-card" role="region" aria-roledescription="card">
          <div className="stat-header">
            <div className="stat-icon success" aria-hidden="true">
              <TrendingUp size={24} color="white" aria-hidden="true" />
            </div>
            <span className="stat-label">Total Records</span>
          </div>
          <div className="stat-value">{meta ? meta.total_items : "—"}</div>
          <div className="stat-subtitle">Spend transactions</div>
        </div>

        <div className="stat-card" role="region" aria-roledescription="card">
          <div className="stat-header">
            <div className="stat-icon info" aria-hidden="true">
              <Sparkles size={24} color="white" aria-hidden="true" />
            </div>
            <span className="stat-label">Providers</span>
          </div>
          <div className="stat-value">
            {meta?.by_provider ? Object.keys(meta.by_provider).length : "—"}
          </div>
          <div className="stat-subtitle">Cloud platforms</div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="filters-section" aria-label="Filters and controls">
        <div className="filters-header">
          <Filter size={22} color="#6366f1" aria-hidden="true" />
          <h2 className="filters-title">Filters & Controls</h2>
        </div>

        <div className="filters-grid">
          <div className="input-group">
            <label className="input-label" htmlFor="cloud-select">
              Cloud Provider
            </label>
            <select
              id="cloud-select"
              value={cloud}
              onChange={(e) => setCloud(e.target.value)}
              className="select"
            >
              <option value="">All Clouds</option>
              {/* prefer derived options if available */}
              {options.clouds.length > 0
                ? options.clouds.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))
                : (
                  <>
                    <option value="AWS">AWS</option>
                    <option value="GCP">GCP</option>
                  </>
                )}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="team-input">
              Team
            </label>
            <input
              id="team-input"
              placeholder="Enter team name"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="input"
              aria-label="Team filter"
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="env-select">
              Environment
            </label>
            <select
              id="env-select"
              value={env}
              onChange={(e) => setEnv(e.target.value)}
              className="select"
            >
              <option value="">All Environments</option>
              {options.envs.length > 0
                ? options.envs.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))
                : (
                  <>
                    <option value="prod">Production</option>
                    <option value="staging">Staging</option>
                    <option value="dev">Development</option>
                  </>
                )}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="month-input">
              Month
            </label>
            <input
              id="month-input"
              placeholder="YYYY-MM"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="input"
              aria-label="Month filter (YYYY-MM)"
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="sort-select">
              Sort By
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="select"
            >
              <option value="date">Date</option>
              <option value="cost">Cost</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="order-select">
              Order
            </label>
            <select
              id="order-select"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="select"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        <div className="filter-actions">
          <button
            onClick={() => {
              setCloud("");
              setTeam("");
              setEnv("");
              setMonth("");
              setSortBy("date");
              setOrder("desc");
            }}
            className="btn btn-secondary"
            aria-label="Reset filters"
          >
            <X size={18} aria-hidden="true" />
            Reset Filters
          </button>
          <button
            onClick={refreshNow}
            className="btn btn-primary"
            aria-label="Refresh data"
          >
            <RefreshCw size={18} aria-hidden="true" />
            Refresh Data
          </button>
        </div>
      </section>

      {/* Main Table */}
      <main className="table-container" aria-live="polite">
        {loading ? (
          <div className="loading-state" role="status">
            <div className="loading-spinner" aria-hidden="true"></div>
            <p style={{ fontSize: '16px', color: '#6b7280', marginTop: '8px' }}>
              Loading spend data...
            </p>

            {/* lightweight skeleton preview */}
            <table className="table" aria-hidden="true" style={{ marginTop: 20 }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Cloud Provider</th>
                  <th>Service</th>
                  <th>Team</th>
                  <th>Environment</th>
                  <th style={{ textAlign: "right" }}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3].map((i) => (
                  <tr key={i} className="table-row" style={{ opacity: 0.5 }}>
                    <td className="table-cell">—</td>
                    <td className="table-cell">—</td>
                    <td className="table-cell">—</td>
                    <td className="table-cell">—</td>
                    <td className="table-cell">—</td>
                    <td className="table-cell cost-cell">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : error ? (
          <div className="error-state" role="alert">
            <h3>Error Loading Data</h3>
            <p style={{ marginTop: '8px', fontSize: '15px' }}>{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <h3>No Records Found</h3>
            <p style={{ marginTop: '8px' }}>
              Try adjusting your filters to see more results
            </p>
          </div>
        ) : (
          <table className="table" role="table" aria-label="Spend items">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Cloud Provider</th>
                <th scope="col">Service</th>
                <th scope="col">Team</th>
                <th scope="col">Environment</th>
                <th scope="col" style={{ textAlign: "right" }}>
                  Cost
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <Row key={it.id} it={it} />
              ))}
            </tbody>
          </table>
        )}
      </main>

      {/* Footer with Chart */}
      {meta && meta.by_provider && (
        <footer className="chart-section" aria-label="Spend by provider chart">
          <SmallChart meta={meta} />
        </footer>
      )}

      {/* Modal for Details */}
      <Modal visible={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h3 className="modal-title">
              {selected.service} <span className="modal-id">#{selected.id}</span>
            </h3>
            <div className="modal-grid">
              <div className="modal-label">Date</div>
              <div className="modal-value">{selected.date}</div>

              <div className="modal-label">Cloud Provider</div>
              <div className="modal-value">
                <span
                  className={`cloud-badge cloud-${selected.cloud_provider?.toLowerCase()}`}
                >
                  {selected.cloud_provider}
                </span>
              </div>

              <div className="modal-label">Team</div>
              <div className="modal-value">{selected.team}</div>

              <div className="modal-label">Environment</div>
              <div className="modal-value">
                <span className={`env-badge env-${selected.env}`}>
                  {selected.env}
                </span>
              </div>

              <div className="modal-label">Cost</div>
              <div className="modal-value">
                <strong style={{ fontSize: "20px", color: "#111827", fontFamily: 'Poppins' }}>
                  {fmtUSD(selected.cost_usd)}
                </strong>
              </div>
            </div>
            <div style={{ marginTop: 28, textAlign: "right" }}>
              <button
                onClick={() => setSelected(null)}
                className="btn btn-primary"
                aria-label="Close details"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}