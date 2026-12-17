import {
  CanonicalDiagnosticObject,
  DiagnosticDimensionResult,
  MaturityBand,
} from "@/lib/domain/types";

export function bandStyles(band: MaturityBand): string {
  switch (band) {
    case "Critical":
      return "bg-red-50 text-red-800 border-red-200";
    case "Developing":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Established":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "Advanced":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Leading":
      return "bg-emerald-100 text-emerald-900 border-emerald-300";
  }
}

function barFillColor(score: number): string {
  if (score < 40) return "#b91c1c";
  if (score < 60) return "#b45309";
  if (score < 75) return "#0369a1";
  return "#047857";
}

export function SixDimensionRadar({
  dimensions,
}: {
  dimensions: DiagnosticDimensionResult[];
}) {
  const cx = 180;
  const cy = 165;
  const maxR = 110;
  const count = dimensions.length;

  const pointAt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const rings = [0.25, 0.5, 0.75, 1.0];
  const scorePoints = dimensions
    .map((d, i) => {
      const p = pointAt(i, Math.max(0.05, d.score / 100));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <figure className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-5 flex flex-col items-center">
      <svg
        role="img"
        viewBox="0 0 360 330"
        className="w-full max-w-[360px] h-auto"
      >
        <title>
          Six-dimension organizational maturity radar:{" "}
          {dimensions.map((d) => `${d.label} ${d.score}/100`).join(", ")}
        </title>

        {rings.map((r) => {
          const pts = dimensions
            .map((_, i) => {
              const p = pointAt(i, r);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          return (
            <polygon
              key={r}
              points={pts}
              fill="none"
              stroke="#e2dfd5"
              strokeWidth="1"
            />
          );
        })}

        {dimensions.map((d, i) => {
          const outer = pointAt(i, 1);
          const labelPos = pointAt(i, 1.22);
          return (
            <g key={d.dimensionKey}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#0f172a] text-[10px] font-mono font-semibold"
              >
                {d.label.split(" ")[0]} ({d.score})
              </text>
            </g>
          );
        })}

        <polygon
          points={scorePoints}
          fill="rgba(29, 53, 87, 0.18)"
          stroke="#1d3557"
          strokeWidth="2.2"
        />

        {dimensions.map((d, i) => {
          const p = pointAt(i, Math.max(0.05, d.score / 100));
          return (
            <circle
              key={d.dimensionKey}
              cx={p.x}
              cy={p.y}
              r="4"
              fill={barFillColor(d.score)}
            />
          );
        })}
      </svg>
      <figcaption className="text-xs font-mono text-[var(--ink-muted)] mt-2 text-center">
        Radial maturity profile (0–100 proprietary diagnostic indicator scale)
      </figcaption>
    </figure>
  );
}

export function FrictionAndBottleneckMap({
  diagnostic,
}: {
  diagnostic: CanonicalDiagnosticObject;
}) {
  const frictionItems = diagnostic.evidenceItems
    .filter((e) => e.polarity === "friction")
    .slice(0, 6);

  const sortedDims = [...diagnostic.dimensions].sort((a, b) => a.score - b.score);

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-4">
      <div className="space-y-1">
        <h3 className="font-semibold text-base text-[var(--ink-primary)]">
          Organizational Friction & Bottleneck Priority Map
        </h3>
        <p className="text-xs text-[var(--ink-muted)]">
          Dimensions ordered from highest structural friction to highest stability.
        </p>
      </div>

      <div className="space-y-2.5">
        {sortedDims.map((dim) => {
          const frictionScore = Math.round((100 - dim.score) * 10) / 10;
          return (
            <div key={dim.dimensionKey} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-primary)]">
                  {dim.label}
                </span>
                <span className="font-mono text-[var(--ink-muted)]">
                  Friction Index: {frictionScore} · Health: {dim.score}/100
                </span>
              </div>
              <div className="w-full h-2.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(4, frictionScore)}%`,
                    backgroundColor:
                      frictionScore >= 60
                        ? "#b91c1c"
                        : frictionScore >= 40
                          ? "#b45309"
                          : "#0369a1",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {frictionItems.length > 0 && (
        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
          <p className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
            Top Direct Friction Signals
          </p>
          <ul className="space-y-1 text-xs text-[var(--ink-secondary)]">
            {frictionItems.map((item) => (
              <li key={item.id} className="flex items-start gap-2">
                <span className="font-mono text-red-700 shrink-0">[FRICTION]</span>
                <span>{item.claim}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function DiagnosticDimensionsView({
  dimensions,
}: {
  dimensions: DiagnosticDimensionResult[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dimensions.map((dim) => (
          <div
            key={dim.dimensionKey}
            className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-[var(--ink-primary)] text-base leading-snug">
                {dim.label}
              </h3>
              <span
                className={`text-xs font-mono font-semibold px-2 py-0.5 rounded border ${bandStyles(
                  dim.maturityBand
                )}`}
              >
                {dim.maturityBand}
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="font-mono text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
                {dim.score}
                <span className="text-sm text-[var(--ink-muted)] font-normal">
                  /100
                </span>
              </span>
              <span className="text-xs font-mono text-[var(--ink-muted)]">
                {dim.answeredCount}/{dim.applicableCount} items
              </span>
            </div>

            <div
              className="w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.max(2, dim.score)}%`,
                  backgroundColor: barFillColor(dim.score),
                }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pt-1 border-t border-[var(--border-hairline)]">
              <span>Coverage: {dim.evidenceCoverage}%</span>
              <span>Confidence: {dim.confidenceScore}%</span>
            </div>

            {dim.contradictions.length > 0 && (
              <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                {dim.contradictions.length} structural contradiction detected
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Semantic data table alternative for full accessibility */}
      <div className="overflow-x-auto border border-[var(--border-hairline)] rounded-lg bg-[var(--bg-surface)]">
        <table className="w-full text-left border-collapse text-sm">
          <caption className="px-4 py-3 text-left text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            Six-Dimension Proprietary Diagnostic Scorecard
          </caption>
          <thead>
            <tr className="border-b border-[var(--border-hairline)] text-xs uppercase tracking-wide text-[var(--ink-muted)]">
              <th scope="col" className="px-4 py-3 font-semibold">
                Dimension
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Score
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Maturity Band
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Evidence Coverage
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Confidence
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Contradictions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {dimensions.map((dim) => (
              <tr key={dim.dimensionKey}>
                <th scope="row" className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                  {dim.label}
                </th>
                <td className="px-4 py-3 font-mono font-semibold">{dim.score}/100</td>
                <td className="px-4 py-3">{dim.maturityBand}</td>
                <td className="px-4 py-3 font-mono">{dim.evidenceCoverage}%</td>
                <td className="px-4 py-3 font-mono">{dim.confidenceScore}%</td>
                <td className="px-4 py-3 font-mono">{dim.contradictions.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
