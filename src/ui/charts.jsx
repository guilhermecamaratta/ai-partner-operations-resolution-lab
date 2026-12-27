import React, { useState } from "react";
import { mark, useHint } from "./hint.jsx";
import { monthHint, orbitHints, sprintHint } from "../deck/hints.js";
import {
  DISCOUNT,
  HEALTH_WEIGHTS,
  PLAN_SPRINTS,
  money,
  plan,
  programEconomics,
  programScenarios,
} from "../lib/model.js";

export const Mark = ({ className = "mark-logo" }) => (
  <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
    <path d="M8 20h9M17 20c6 0 6-11 14-11M17 20h14M17 20c6 0 6 11 14 11" />
    <circle cx="8" cy="20" r="4" />
    <circle cx="32" cy="9" r="4" />
    <circle cx="32" cy="20" r="4" />
    <circle cx="32" cy="31" r="4" />
  </svg>
);

const point = (cx, cy, radius, degrees) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
};
const arc = (cx, cy, radius, from, to) => {
  const [x1, y1] = point(cx, cy, radius, from);
  const [x2, y2] = point(cx, cy, radius, to);
  return `M${x1},${y1} A${radius},${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${x2},${y2}`;
};

export function Orbit() {
  const bind = useHint();
  const nodes = [
    ["Gyms and studios", 0],
    ["Employees", 62],
    ["Companies and HR", 118],
    ["Account managers", 180],
    ["Payments team", 242],
    ["Partner support", 298],
  ];
  const inner = [
    ["Rules", 36],
    ["Records", 156],
    ["Person", 276],
  ];
  return (
    <svg
      className="orbit"
      viewBox="0 0 640 640"
      role="group"
      aria-label="Rules, records and people sit around one routing core. Gyms and studios, employees, companies and three teams connect to it."
    >
      <circle cx="320" cy="320" r="236" className="ring" />
      <circle cx="320" cy="320" r="136" className="ring ring--inner" />
      <g className="orbit-spin">
        <circle cx="320" cy="320" r="236" className="spin-box" />
        <path d={arc(320, 320, 236, 8, 62)} className="ring-live" />
        <path d={arc(320, 320, 236, 188, 242)} className="ring-live" />
      </g>
      <circle cx="320" cy="320" r="74" className="core-pulse" />
      <circle cx="320" cy="320" r="74" className="core" />
      <g transform="translate(276 276) scale(2.2)" className="core-mark">
        <path d="M8 20h9M17 20c6 0 6-11 14-11M17 20h14M17 20c6 0 6 11 14 11" />
        <circle cx="8" cy="20" r="4" />
        <circle cx="32" cy="9" r="4" />
        <circle cx="32" cy="20" r="4" />
        <circle cx="32" cy="31" r="4" />
      </g>
      {inner.map(([name, at]) => {
        const [x, y] = point(320, 320, 136, at);
        return (
          <g
            key={name}
            transform={`translate(${x} ${y})`}
            className="orbit-inner"
            {...mark(bind, orbitHints[name])}
          >
            <rect x="-52" y="-20" width="104" height="40" rx="20" />
            <text textAnchor="middle" y="6">
              {name}
            </text>
          </g>
        );
      })}
      {nodes.map(([name, at]) => {
        const [x, y] = point(320, 320, 236, at);
        const w = name.length * 9.4 + 38;
        return (
          <g
            key={name}
            transform={`translate(${x} ${y})`}
            className={`orbit-node ${at < 180 ? "is-side" : ""}`}
            {...mark(bind, orbitHints[name])}
          >
            <rect x={-w / 2} y="-23" width={w} height="46" rx="23" />
            <text textAnchor="middle" y="6">
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function HealthGauge({ score, label, hint }) {
  const bind = useHint();
  const at = score === null ? -110 : -110 + (score / 100) * 220;
  return (
    <svg
      className={`gauge ${score === null ? "is-withheld" : ""}`}
      {...bind(hint)}
      viewBox="0 0 300 220"
      role="group"
      aria-label={
        score === null
          ? "Health signal withheld"
          : `Health signal ${score} of 100, ${label}`
      }
    >
      <path d={arc(150, 150, 118, -110, 21)} className="gauge-low" />
      <path d={arc(150, 150, 118, 23, 65)} className="gauge-mid" />
      <path d={arc(150, 150, 118, 67, 110)} className="gauge-high" />
      <g
        className="needle-turn"
        style={{
          transform: `rotate(${at}deg)`,
          transformOrigin: "150px 150px",
        }}
      >
        <line x1="150" y1="150" x2="150" y2="58" className="needle" />
      </g>
      <circle cx="150" cy="150" r="8" className="needle-base" />
      <text x="150" y="196" textAnchor="middle" className="gauge-score">
        {score ?? "Withheld"}
      </text>
    </svg>
  );
}
export const healthParts = [
  ["open", "Still open"],
  ["repeat", "Repeat contact"],
  ["late", "Closed late"],
].map(([id, name]) => ({ id, name, weight: HEALTH_WEIGHTS[id] }));

export function CumulativeChart({
  inputs = {},
  single = false,
  height = 330,
  shown = null,
  onShow,
  compact = false,
}) {
  const bind = useHint();
  const [month, setMonth] = useState(null);
  const runs = Object.entries(programScenarios)
    .filter(([id]) => !single || id === "base")
    .map(([id, scenario]) => ({
      id,
      name: single ? "This scenario" : scenario.name,
      result: programEconomics(
        single ? inputs : { ...scenario.inputs, ...inputs },
      ),
    }));
  const values = runs.flatMap((run) =>
    run.result.months.map((month) => month.cumulative),
  );
  const step =
    [50000, 100000, 200000, 500000, 1000000].find(
      (size) => (Math.max(...values, 0) - Math.min(...values, 0)) / size <= 5,
    ) ?? 2500000;
  const low = Math.floor(Math.min(...values, 0) / step) * step;
  const high = Math.max(step, Math.ceil(Math.max(...values, 0) / step) * step);
  const end = compact ? 268 : 546;
  const x = (month) => 66 + ((month - 1) / 35) * (end - 66);
  const y = (value) =>
    height - 36 - ((value - low) / (high - low)) * (height - 56);
  const ticks = [];
  for (let tick = low; tick <= high; tick += step) ticks.push(tick);
  return (
    <svg
      className="cumulative"
      viewBox={`0 0 ${end + 154} ${height}`}
      role="group"
      aria-label={runs
        .map((run) => `${run.name}: ${money(run.result.net)} after 36 months`)
        .join(". ")}
      onPointerLeave={() => setMonth(null)}
    >
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1="66"
            x2={end}
            y1={y(tick)}
            y2={y(tick)}
            className={tick === 0 ? "zero" : "grid"}
          />
          <text x="56" y={y(tick) + 5} textAnchor="end" className="tick">
            {tick === 0 ? "$0" : money(tick)}
          </text>
        </g>
      ))}
      {(compact ? [1, 12, 24, 36] : [1, 6, 12, 18, 24, 30, 36]).map((month) => (
        <text
          key={month}
          x={x(month)}
          y={height - 12}
          textAnchor="middle"
          className="tick"
        >
          {month === 1 ? "Month 1" : month}
        </text>
      ))}
      {runs.map((run) => (
        <g
          key={run.id}
          className={`run run--${run.id} ${shown && shown !== run.id ? "is-muted" : ""}`}
        >
          <polyline
            pathLength="1"
            className="draw"
            points={run.result.months
              .map((month) => `${x(month.month)},${y(month.cumulative)}`)
              .join(" ")}
          />
          <circle cx={x(36)} cy={y(run.result.net)} r="6" />
          <text x={x(36) + 14} y={y(run.result.net) - 1} className="run-name">
            {run.name}
          </text>
          <text x={x(36) + 14} y={y(run.result.net) + 17} className="tick">
            {money(run.result.net)}
          </text>
        </g>
      ))}
      {runs
        .filter((run) => run.id === "base" && run.result.payback)
        .map((run) => (
          <g key="back">
            <circle
              cx={x(run.result.payback)}
              cy={y(run.result.months[run.result.payback - 1].cumulative)}
              r="7"
              className="payback"
            />
            <text
              x={x(run.result.payback) - 6}
              y={y(0) + 26}
              className="payback-label"
              textAnchor="middle"
            >
              Month {run.result.payback}
            </text>
          </g>
        ))}
      {month && (
        <g className="month-cursor">
          <line x1={x(month)} x2={x(month)} y1="14" y2={height - 36} />
          {runs.map((run) => (
            <circle
              key={run.id}
              cx={x(month)}
              cy={y(run.result.months[month - 1].cumulative)}
              r="6"
              className={`at--${run.id}`}
            />
          ))}
        </g>
      )}
      {runs[0].result.months.map(({ month: item }) => (
        <rect
          key={item}
          x={x(item) - (end - 66) / 70}
          y="10"
          width={(end - 66) / 35}
          height={height - 46}
          className="hit"
          {...bind(monthHint(item, runs), () => setMonth(item))}
          tabIndex={undefined}
        />
      ))}
      {onShow &&
        runs.map((run) => (
          <rect
            key={run.id}
            x={x(36) + 8}
            y={y(run.result.net) - 18}
            width="128"
            height="42"
            className="hit"
            onPointerEnter={() => onShow(run.id)}
            onPointerLeave={() => onShow(null)}
          />
        ))}
    </svg>
  );
}
export const discountText = `${Math.round(DISCOUNT * 100)}%`;

export function PlanBars() {
  const bind = useHint();
  return (
    <div
      className="plan-bars"
      role="group"
      aria-label={plan
        .map((item) => `${item.name}, sprints ${item.from} to ${item.to}`)
        .join(". ")}
    >
      {plan.map((item) => (
        <div
          key={item.id}
          className={`plan-bar plan-bar--${item.tone} ${item.from === item.to ? "is-narrow" : ""}`}
          style={{ gridColumn: `${item.from} / ${item.to + 1}` }}
          {...bind(sprintHint(item))}
        >
          <small>
            {item.from === item.to ? item.from : `${item.from} to ${item.to}`}
          </small>
          <b>{item.name}</b>
          {item.to - item.from > 1 && <span>{item.detail}</span>}
        </div>
      ))}
      {Array.from({ length: PLAN_SPRINTS }, (_, index) => (
        <i key={index} style={{ gridColumn: index + 1 }}>
          {index + 1}
        </i>
      ))}
    </div>
  );
}
