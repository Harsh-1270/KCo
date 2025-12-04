// frontend/src/components/SmallChart.jsx
import React from "react";

/**
 * SmallChart - Premium Enhanced with gradient bars and modern styling
 * - Props: meta (object with by_provider mapping)
 * - Renders a beautiful SVG horizontal bar chart for each provider.
 */
export default function SmallChart({ meta }) {
  if (!meta || !meta.by_provider) return null;

  const entries = Object.entries(meta.by_provider);
  const maxVal = Math.max(...entries.map(([, v]) => Number(v || 0)), 1);
  const heightPer = 32;
  const gap = 20;
  const width = 560;
  const height = entries.length * (heightPer + gap) + 24;

  const colors = {
    AWS: { start: "#FF9900", end: "#FF6600", shadow: "rgba(255, 153, 0, 0.3)" },
    GCP: { start: "#4285F4", end: "#1a73e8", shadow: "rgba(66, 133, 244, 0.3)" },
    Azure: { start: "#0078D4", end: "#005a9e", shadow: "rgba(0, 120, 212, 0.3)" },
  };

  // sanitize id helper
  const sanitize = (k) => String(k).replace(/\s+/g, "-").toLowerCase();

  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(20px) saturate(180%)",
        borderRadius: "18px",
        padding: "32px",
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 0 20px rgba(99, 102, 241, 0.3)",
        border: "1px solid rgba(255, 255, 255, 0.6)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
        <div
          style={{
            width: "8px",
            height: "32px",
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            borderRadius: "4px",
          }}
        />
        <h3
          style={{
            margin: 0,
            fontSize: "20px",
            fontWeight: "700",
            color: "#111827",
            fontFamily: "Poppins, sans-serif",
            letterSpacing: "-0.3px",
          }}
        >
          Spend by Provider
        </h3>
      </div>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label="Spend by provider"
        viewBox={`0 0 ${width} ${height}`}
        style={{ maxWidth: "100%", height: "auto" }}
      >
        <defs>
          {entries.map(([k]) => {
            const color = colors[k] || { start: "#6366f1", end: "#8b5cf6" };
            const id = `gradient-${sanitize(k)}`;
            return (
              <linearGradient
                key={id}
                id={id}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" style={{ stopColor: color.start, stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: color.end, stopOpacity: 1 }} />
              </linearGradient>
            );
          })}
          {/* Drop shadow filters for bars */}
          {entries.map(([k]) => {
            const color = colors[k] || { shadow: "rgba(99, 102, 241, 0.3)" };
            const filterId = `shadow-${sanitize(k)}`;
            return (
              <filter key={filterId} id={filterId} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                <feOffset dx="0" dy="2" result="offsetblur" />
                <feFlood floodColor={color.shadow} />
                <feComposite in2="offsetblur" operator="in" />
                <feMerge>
                  <feMergeNode />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            );
          })}
        </defs>
        {entries.map(([k, v], i) => {
          const val = Number(v || 0);
          const barW = Math.round((val / maxVal) * (width - 240));
          const y = i * (heightPer + gap) + 12;
          const id = `gradient-${sanitize(k)}`;
          const shadowId = `shadow-${sanitize(k)}`;

          return (
            <g key={k} transform={`translate(0, ${y})`} role="group" aria-label={`${k} ${val}`}>
              {/* Provider label with icon-like background */}
              <rect
                x={0}
                y={0}
                width={32}
                height={32}
                rx={8}
                fill={`url(#${id})`}
                opacity={0.15}
              />
              <text
                x={44}
                y={21}
                style={{
                  fontSize: 15,
                  fill: "#374151",
                  fontWeight: 700,
                  fontFamily: "Inter, sans-serif",
                }}
              >
                {k}
              </text>

              {/* Bar background (subtle track) */}
              <rect
                x={160}
                y={6}
                width={width - 260}
                height={heightPer - 12}
                rx={10}
                ry={10}
                fill="#f3f4f6"
                stroke="#e5e7eb"
                strokeWidth={1}
              />

              {/* Animated gradient bar with shadow */}
              <rect
                x={160}
                y={6}
                width={barW}
                height={heightPer - 12}
                rx={10}
                ry={10}
                fill={`url(#${id})`}
                filter={`url(#${shadowId})`}
                style={{
                  transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                <animate
                  attributeName="width"
                  from="0"
                  to={barW}
                  dur="1s"
                  fill="freeze"
                />
              </rect>

              {/* Cost value with enhanced styling */}
              <text
                x={160 + (width - 260) + 20}
                y={21}
                style={{
                  fontSize: 16,
                  fill: "#111827",
                  fontWeight: 800,
                  fontFamily: "Poppins, sans-serif",
                  letterSpacing: "-0.3px",
                }}
              >
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                }).format(val)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}