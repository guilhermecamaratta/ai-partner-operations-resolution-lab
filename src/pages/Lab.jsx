import React, { useState } from "react";
import {
  CircleCheck,
  CircleX,
  Download,
  Hourglass,
  RotateCcw,
  Search,
} from "lucide-react";
import { Range, Tabs, downloadJson, useCompact } from "../ui/stage.jsx";
import { CumulativeChart, discountText } from "../ui/charts.jsx";
import {
  ELIGIBLE,
  capacityDefaults,
  capacityPlan,
  count,
  money,
  percent,
  pilotDefaults,
  pilotGate,
  programDefaults,
  programEconomics,
  programScenarios,
} from "../lib/model.js";

const tabs = [
  ["program", "Program value"],
  ["capacity", "Support capacity"],
  ["pilot", "Pilot gate"],
];
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(0)}%`;
const usd = (n) => `$${n.toLocaleString("en-US")}`;

function Program() {
  const [inputs, setInputs] = useState(programDefaults);
  const r = programEconomics(inputs);
  const set = (key) => (value) => setInputs({ ...inputs, [key]: value });
  const preset = Object.keys(programScenarios).find(
    (id) =>
      JSON.stringify({ ...programDefaults, ...programScenarios[id].inputs }) ===
      JSON.stringify(inputs),
  );
  return (
    <div className="lab">
      <div className="lab-side">
        <div className="presets" role="group" aria-label="Scenario presets">
          {Object.entries(programScenarios).map(([id, item]) => (
            <button
              type="button"
              key={id}
              aria-pressed={preset === id}
              onClick={() => setInputs({ ...programDefaults, ...item.inputs })}
            >
              {item.name}
            </button>
          ))}
        </div>
        <section className="card inputs">
          <h2>Results</h2>
          <Range
            label="Eligible questions solved"
            value={inputs.completion}
            display={`${inputs.completion}%`}
            onChange={set("completion")}
            help="Without a second contact, confirmed by the partner."
          />
          <Range
            label="Partners who use it"
            value={inputs.reach}
            display={`${inputs.reach}%`}
            onChange={set("reach")}
            help="Once fully available, after month 18."
          />
          <Range
            label="More partners who stay"
            value={inputs.retention}
            max={6}
            step={0.1}
            display={`${inputs.retention.toFixed(1)} pp`}
            onChange={set("retention")}
            help="The hardest number to prove."
          />
        </section>
        <details className="card inputs">
          <summary>Scale and cost</summary>
          <Range
            label="Partners"
            value={inputs.partners}
            min={500}
            max={20000}
            step={100}
            display={count(inputs.partners)}
            onChange={set("partners")}
          />
          <Range
            label="Value of a partner who stays"
            value={inputs.value}
            max={2000}
            step={20}
            display={`${usd(inputs.value)} a year`}
            onChange={set("value")}
          />
          <Range
            label="Build cost, year 1"
            value={inputs.build}
            max={500000}
            step={5000}
            display={usd(inputs.build)}
            onChange={set("build")}
          />
          <Range
            label="Running cost"
            value={inputs.run}
            max={20000}
            step={100}
            display={`${usd(inputs.run)} a month`}
            onChange={set("run")}
          />
        </details>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => setInputs(programDefaults)}
        >
          <RotateCcw size={16} />
          Reset to the base case
        </button>
      </div>
      <div className="lab-main">
        <section className={`hero-result ${r.net < 0 ? "is-negative" : ""}`}>
          <div>
            <p>Return on cost over 36 months</p>
            <strong>{r.roi === null ? "No cost" : signed(r.roi)}</strong>
          </div>
          <dl>
            <div>
              <dt>Net value</dt>
              <dd>{money(r.net)}</dd>
            </div>
            <div>
              <dt>Money back</dt>
              <dd>{r.payback ? `Month ${r.payback}` : "Not in 36"}</dd>
            </div>
            <div>
              <dt>Lowest point</dt>
              <dd>{money(r.lowest)}</dd>
            </div>
          </dl>
        </section>
        <section className="card">
          <h2>Cumulative result</h2>
          <CumulativeChart
            inputs={inputs}
            single
            height={290}
            compact={useCompact()}
          />
        </section>
        <div className="years">
          {r.years.map((year) => (
            <section key={year.year} className="card">
              <h3>Year {year.year}</h3>
              <dl>
                <div>
                  <dt>Benefit</dt>
                  <dd>{money(year.benefit)}</dd>
                </div>
                <div>
                  <dt>Cost</dt>
                  <dd>{money(year.cost)}</dd>
                </div>
                <div className="is-total">
                  <dt>Net</dt>
                  <dd>{money(year.net)}</dd>
                </div>
                <div>
                  <dt>Cumulative</dt>
                  <dd>{money(year.cumulative)}</dd>
                </div>
              </dl>
            </section>
          ))}
        </div>
        <p className="note">
          Team time brings {money(r.timeValue)} and partners who stay bring{" "}
          {money(r.keptValue)}. At a {discountText} yearly discount rate the net
          value is {money(r.npv)} today. All inputs are assumptions, not
          measured results.
        </p>
        <button
          type="button"
          className="button button--quiet"
          onClick={() =>
            downloadJson(
              {
                provenance: "synthetic scenario, not a forecast",
                inputs,
                result: {
                  roi: r.roi,
                  net: r.net,
                  payback: r.payback,
                  npv: r.npv,
                  years: r.years,
                },
              },
              "program-scenario.json",
            )
          }
        >
          <Download size={16} />
          Download this scenario
        </button>
      </div>
    </div>
  );
}

function Capacity() {
  const [inputs, setInputs] = useState({ ...capacityDefaults, reach: 78 });
  const now = capacityPlan({ ...inputs, reach: 0 });
  const next = capacityPlan(inputs);
  const set = (key) => (value) => setInputs({ ...inputs, [key]: value });
  const most = Math.max(now.needed, now.available, 1) * 1.1;
  return (
    <div className="lab">
      <div className="lab-side">
        <section className="card inputs">
          <h2>The team</h2>
          <Range
            label="Cases a week"
            value={inputs.weekly}
            min={50}
            max={600}
            display={count(inputs.weekly)}
            onChange={set("weekly")}
          />
          <Range
            label="Minutes per case"
            value={inputs.minutes}
            min={5}
            max={90}
            display={`${inputs.minutes} min`}
            onChange={set("minutes")}
            help="Repeats included."
          />
          <Range
            label="People"
            value={inputs.people}
            min={1}
            max={20}
            display={count(inputs.people)}
            onChange={set("people")}
          />
          <Range
            label="Focus hours per person"
            value={inputs.focus}
            min={10}
            max={40}
            display={`${inputs.focus} h a week`}
            onChange={set("focus")}
            help="Without meetings, breaks and training."
          />
        </section>
        <section className="card inputs">
          <h2>The feature</h2>
          <Range
            label="Partners who use it"
            value={inputs.reach}
            display={`${inputs.reach}%`}
            onChange={set("reach")}
          />
          <Range
            label="Eligible questions solved"
            value={inputs.completion}
            display={`${inputs.completion}%`}
            onChange={set("completion")}
          />
        </section>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => setInputs({ ...capacityDefaults, reach: 78 })}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      <div className="lab-main">
        <section className="hero-result">
          <div>
            <p>Team time in use with the feature</p>
            <strong>{percent(next.use)}</strong>
          </div>
          <dl>
            <div>
              <dt>Status</dt>
              <dd>{next.status}</dd>
            </div>
            <div>
              <dt>Cases avoided</dt>
              <dd>{count(next.removed)} a week</dd>
            </div>
            <div>
              <dt>Hours returned</dt>
              <dd>{count(now.needed - next.needed)} a week</dd>
            </div>
          </dl>
        </section>
        <section className="card">
          <h2>Hours needed against hours available</h2>
          <ul className="load">
            {[
              ["Today", now],
              ["With the feature", next],
            ].map(([name, item]) => (
              <li key={name}>
                <span>
                  <b>{name}</b>
                  {count(item.needed)} hours needed
                </span>
                <i>
                  <em
                    className={item.use > 1 ? "is-over" : ""}
                    style={{
                      width: `${Math.min(100, (item.needed / most) * 100)}%`,
                    }}
                  />
                  <u
                    style={{
                      left: `${Math.min(100, (item.available / most) * 100)}%`,
                    }}
                  />
                </i>
                <strong>{item.status}</strong>
              </li>
            ))}
          </ul>
          <p className="note">
            The dark line marks the {count(now.available)} hours the team has.
            Above 85% there is little room for a busy week.
          </p>
        </section>
        <section className="card">
          <h2>After twelve weeks</h2>
          <div className="pair">
            <p>
              <strong>{count(now.queueAfter12)}</strong>cases waiting, without
              the feature
            </p>
            <p>
              <strong>{count(next.queueAfter12)}</strong>cases waiting, with the
              feature
            </p>
          </div>
          <p className="note">
            Only {percent(ELIGIBLE)} of cases are simple statement questions, so
            the first feature frees some time. It does not replace the team.
          </p>
        </section>
      </div>
    </div>
  );
}

function Pilot() {
  const [inputs, setInputs] = useState(pilotDefaults);
  const r = pilotGate(inputs);
  const set = (key) => (value) => setInputs({ ...inputs, [key]: value });
  const Icon = {
    Expand: CircleCheck,
    Stop: CircleX,
    "Keep testing": Hourglass,
  }[r.verdict];
  const at = (value) =>
    `${Math.min(100, Math.max(0, ((value + 0.25) / 0.5) * 100))}%`;
  return (
    <div className="lab">
      <div className="lab-side">
        <section className="card inputs">
          <h2>What the pilot found</h2>
          <Range
            label="Partners in each group"
            value={inputs.partners}
            min={20}
            max={2000}
            step={10}
            display={count(inputs.partners)}
            onChange={set("partners")}
          />
          <Range
            label="Repeat contacts, comparison group"
            value={inputs.control}
            max={80}
            display={`${inputs.control}%`}
            onChange={set("control")}
          />
          <Range
            label="Repeat contacts, pilot group"
            value={inputs.treated}
            max={80}
            display={`${inputs.treated}%`}
            onChange={set("treated")}
          />
        </section>
        <section className="card inputs">
          <h2>Safety limits</h2>
          <Range
            label="Wrong payment explanations"
            value={inputs.wrongPayments}
            max={5}
            display={count(inputs.wrongPayments)}
            onChange={set("wrongPayments")}
            help="One is enough to stop."
          />
          <Range
            label="Wait for a person"
            value={inputs.personWait}
            max={24}
            display={`${inputs.personWait} hours`}
            onChange={set("personWait")}
            help="The limit is 8 hours."
          />
        </section>
        <button
          type="button"
          className="button button--quiet"
          onClick={() => setInputs(pilotDefaults)}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      <div className="lab-main">
        <section
          className={`hero-result hero-result--${r.verdict === "Expand" ? "go" : r.verdict === "Stop" ? "stop" : "wait"}`}
        >
          <div>
            <p>Decision</p>
            <strong>
              <Icon size={44} />
              {r.verdict}
            </strong>
          </div>
          <p className="hero-reason">{r.reason}.</p>
        </section>
        <section className="card">
          <h2>Change in repeat contacts</h2>
          <p className="lead">
            The pilot group has {Math.abs(r.drop * 100).toFixed(0)} points{" "}
            {r.drop >= 0 ? "fewer" : "more"} repeat contacts. With this many
            partners, the real change is probably between{" "}
            {(r.low * 100).toFixed(0)} and {(r.high * 100).toFixed(0)} points.
          </p>
          <div
            className="interval"
            role="img"
            aria-label={`Range from ${(r.low * 100).toFixed(0)} to ${(r.high * 100).toFixed(0)} points`}
          >
            <i
              style={{
                left: at(r.low),
                width: `calc(${at(r.high)} - ${at(r.low)})`,
              }}
            />
            <b style={{ left: at(r.drop) }} />
            <u style={{ left: "50%" }} />
          </div>
          <p className="interval-labels">
            <span>More repeat contacts</span>
            <span>No change</span>
            <span>Fewer repeat contacts</span>
          </p>
        </section>
        <section className="card">
          <h2>How the gate decides</h2>
          <ol className="plain">
            <li>
              Any safety limit broken stops the pilot, whatever the result.
            </li>
            <li>
              If the whole range shows fewer repeat contacts, the pilot can
              expand.
            </li>
            <li>
              If the range includes no change, it keeps testing until the
              planned end date.
            </li>
          </ol>
          <p className="note">
            The range uses a 95% interval for two equal groups. Checking it
            every day and stopping at the first good result would make it wrong.
          </p>
        </section>
      </div>
    </div>
  );
}

const glossary = [
  [
    "Repeat contact",
    "The partner asks again about the same topic within 30 days.",
  ],
  [
    "Verified result",
    "The partner confirms the answer solved the question, or the record proves it.",
  ],
  [
    "Eligible question",
    "A simple statement question with recent records and no payment difference.",
  ],
  ["Reach", "Partners who use the feature, out of all partners who could."],
  [
    "Retention lift",
    "How many more partners stay, in percentage points, compared with a similar group.",
  ],
  ["Return on cost", "Benefit minus cost, divided by cost."],
  [
    "Money back",
    "The first month when the cumulative result stays above zero.",
  ],
  [
    "Discount rate",
    "How much less money is worth when it arrives a year later.",
  ],
  ["Comparison group", "Similar partners who do not get the feature yet."],
  ["Safety limit", "A result that stops a release even when the goal is met."],
  [
    "Focus hours",
    "Time a person has for cases after meetings, breaks and training.",
  ],
  [
    "Health signal",
    "A number from 0 to 100 built from open, repeated and late cases.",
  ],
];
function Glossary() {
  const [query, setQuery] = useState("");
  const found = glossary.filter((entry) =>
    entry.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="glossary">
      <header>
        <div>
          <h2>Every term in plain words</h2>
          <p>Written for people from any area.</p>
        </div>
        <label>
          <Search size={18} />
          <span className="sr-only">Search terms</span>
          <input
            type="search"
            value={query}
            placeholder="Search terms"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </header>
      {found.length ? (
        <dl>
          {found.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="note">
          No term matches “{query}”. Try “reach” or “cost”.
        </p>
      )}
    </section>
  );
}

export default function Lab({ navigate, detail }) {
  const active = tabs.some(([id]) => id === detail) ? detail : "program";
  return (
    <main className="page">
      <header className="page-head">
        <h1>Test the first investment</h1>
        <p>
          Change the assumptions and see what the decision depends on. Nothing
          here is a forecast.
        </p>
      </header>
      <Tabs
        items={tabs}
        value={active}
        onChange={(id) => navigate(`lab/${id}`)}
        label="Lab sections"
      />
      {active === "program" && <Program />}
      {active === "capacity" && <Capacity />}
      {active === "pilot" && <Pilot />}
      <Glossary />
    </main>
  );
}
