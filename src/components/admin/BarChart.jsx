// Simple dependency-free SVG bar chart (server-rendered).
export default function BarChart({ data, value, label, format = (v) => v, height = 180, secondary }) {
  const w = 720, pad = { l: 8, r: 8, t: 12, b: 22 };
  const max = Math.max(1, ...data.map(value), ...(secondary ? data.map(secondary) : []));
  const bw = (w - pad.l - pad.r) / Math.max(1, data.length);
  const h = height - pad.t - pad.b;
  const step = Math.ceil(data.length / 10);
  return (
    <svg className="ad-chart" viewBox={`0 0 ${w} ${height}`} role="img">
      {data.map((d, i) => {
        const v = value(d); const bh = (v / max) * h;
        const v2 = secondary ? secondary(d) : 0; const bh2 = (v2 / max) * h;
        const x = pad.l + i * bw;
        return (
          <g key={i}>
            <title>{`${label(d)}: ${format(v)}${secondary ? ` · ${secondary(d)}` : ''}`}</title>
            {secondary && <rect className="ad-bar--2" x={x + bw * 0.15} y={pad.t + h - bh2} width={bw * 0.7} height={bh2} opacity="0.12" rx="2" />}
            <rect className="ad-bar" x={x + bw * 0.22} y={pad.t + h - bh} width={bw * 0.56} height={Math.max(bh, v ? 1 : 0)} rx="2" />
            {i % step === 0 && <text x={x + bw / 2} y={height - 6} textAnchor="middle">{label(d)}</text>}
          </g>
        );
      })}
      <line x1={pad.l} x2={w - pad.r} y1={pad.t + h} y2={pad.t + h} stroke="#e3e3df" />
    </svg>
  );
}
