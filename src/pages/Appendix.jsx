import React, { useState } from "react";
import config from "../config.json";
import { Drawer } from "../ui/stage.jsx";
import { AnalystMap } from "../deck/Slides.jsx";
import {
  HEALTH_WEIGHTS,
  HOURLY_COST,
  MIN_CASES,
  WEEKS,
  count,
  journeyTable,
  money,
  percent,
  programDefaults,
  programEconomics,
  programScenarios,
  rankFeatures,
  segments,
  select,
  summarize,
  topicTable,
} from "../lib/model.js";

const Table = ({ head, rows }) => (
  <div className="table-scroll" data-scroll>
    <table className="plain-table">
      <thead>
        <tr>
          {head.map((name) => (
            <th key={name}>{name}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, at) => (
              <td key={at}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
const topics = topicTable();
const sensitivity = [
  ["Everything as in the base case", {}],
  ["Half the partners use it", { reach: 39 }],
  ["No effect on partners who stay", { retention: 0 }],
  ["Only 30% of questions solved", { completion: 30 }],
  ["Build costs 50% more", { build: programDefaults.build * 1.5 }],
];
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(0)}%`;

const entries = [
  [
    "Data",
    "Cases by topic",
    "Volume, repeats, results and hours",
    () => (
      <Table
        head={[
          "Topic",
          "Cases",
          "Repeat contacts",
          "Verified",
          "Minutes each",
          "Team hours",
        ]}
        rows={topics.map((t) => [
          t.name,
          count(t.cases),
          percent(t.repeatRate),
          percent(t.verifiedRate),
          t.minutesPerCase.toFixed(0),
          count(t.hours),
        ])}
      />
    ),
  ],
  [
    "Data",
    "Cases by partner type",
    "Single location, local group, network",
    () => (
      <Table
        head={[
          "Partner type",
          "Partners with cases",
          "Cases",
          "Repeat contacts",
          "Team cost",
        ]}
        rows={segments.map((s) => {
          const r = summarize(select({ segment: s.id }));
          return [
            s.name,
            count(r.partners),
            count(r.cases),
            percent(r.repeatRate),
            money(r.cost),
          ];
        })}
      />
    ),
  ],
  [
    "Data",
    "New partner cohort",
    "Each step and who stops there",
    () => (
      <Table
        head={["Step", "Partners", "Of all", "Of the step before", "Stop here"]}
        rows={journeyTable().map((s) => [
          s.name,
          count(s.reached),
          percent(s.ofStart),
          percent(s.fromPrevious),
          count(s.lost),
        ])}
      />
    ),
  ],
  [
    "Data",
    "How the data was made",
    "Generator, seed and limits",
    () => (
      <ul className="plain">
        <li>
          Cases come from a fixed seed over {WEEKS} weeks. The same code always
          gives the same numbers.
        </li>
        <li>
          Each topic has its own chance of a repeat contact and its own handling
          time.
        </li>
        <li>The five partners in the prototype are written by hand.</li>
        <li>Nothing was imported, sampled or adapted from a real company.</li>
      </ul>
    ),
  ],
  [
    "Decisions",
    "Feature ranking inputs",
    "Reach, impact, confidence, effort",
    () => (
      <Table
        head={["Feature", "Reach", "Impact", "Confidence", "Sprints", "Score"]}
        rows={rankFeatures().map((f) => [
          f.name,
          count(f.reach),
          f.impact,
          percent(f.confidence),
          f.effort,
          f.rice.toFixed(0),
        ])}
      />
    ),
  ],
  [
    "Decisions",
    "What changes the return",
    "One assumption at a time",
    () => (
      <Table
        head={["Change", "Return", "Net value", "Money back"]}
        rows={sensitivity.map(([name, inputs]) => {
          const r = programEconomics(inputs);
          return [
            name,
            signed(r.roi),
            money(r.net),
            r.payback ? `Month ${r.payback}` : "Not in 36",
          ];
        })}
      />
    ),
  ],
  [
    "Decisions",
    "Cost and value assumptions",
    "Every input of the model",
    () => (
      <Table
        head={["Input", "Value"]}
        rows={[
          ["Partners", count(programDefaults.partners)],
          ["Partners who use it", `${programDefaults.reach}%`],
          ["Eligible questions solved", `${programDefaults.completion}%`],
          ["More partners who stay", `${programDefaults.retention} pp`],
          ["Value of a partner who stays", `$${programDefaults.value} a year`],
          ["Team hour", `$${HOURLY_COST}`],
          ["Build, year 1", money(programDefaults.build)],
          [
            "Running cost",
            `$${programDefaults.run.toLocaleString("en-US")} a month`,
          ],
          [
            "Cautious case",
            `${programScenarios.cautious.inputs.completion}% solved, ${programScenarios.cautious.inputs.retention} pp`,
          ],
          [
            "Strong case",
            `${programScenarios.strong.inputs.completion}% solved, ${programScenarios.strong.inputs.retention} pp`,
          ],
        ]}
      />
    ),
  ],
  [
    "Rules",
    "Health signal",
    "Formula and limits",
    () => (
      <>
        <p>
          Start at 100. Take away {HEALTH_WEIGHTS.open * 100} points for the
          share of cases still open, {HEALTH_WEIGHTS.repeat * 100} for repeat
          contacts and {HEALTH_WEIGHTS.late * 100} for cases closed late.
        </p>
        <ul className="plain">
          <li>Below {MIN_CASES} complete cases there is no score.</li>
          <li>Records older than 30 days hide the score.</li>
          <li>The score can bring a person sooner. It never blocks help.</li>
          <li>The weights are a judgment and would need testing.</li>
        </ul>
      </>
    ),
  ],
  [
    "Rules",
    "Routing order",
    "What is checked first",
    () => (
      <ol className="plain plain--numbers">
        <li>Access: is this person allowed to ask?</li>
        <li>Money: do the payment records agree?</li>
        <li>Records: are they less than 30 days old?</li>
        <li>The partner: did they ask for a person?</li>
        <li>
          History: is this a new partner, or a problem that keeps coming back?
        </li>
        <li>Only then, a guided answer.</li>
      </ol>
    ),
  ],
  [
    "Rules",
    "Who decides what",
    "Named owners for each limit",
    () => (
      <Table
        head={["Decision", "Owner"]}
        rows={[
          ["Which questions are simple", "Partner support"],
          ["Payment differences", "Payments team"],
          ["Which terms can change", "Commercial and legal"],
          ["Use of partner data", "Legal and privacy"],
          ["Next release", "Product and finance"],
        ]}
      />
    ),
  ],
  [
    "Build",
    "Analyst architecture",
    "Guided and live paths",
    () => <AnalystMap />,
  ],
  [
    "Build",
    "What was built",
    "Author and scope",
    () => (
      <>
        <p>
          Guilherme Camaratta defined the product strategy and built the
          interface, the data generator, the routing rules, the financial model,
          the analyst tools and the local backend. It is an independent
          educational study with fictional data and no link to any company.
        </p>
        <p className="links">
          <a
            className="text-link"
            href={config.repo}
            target="_blank"
            rel="noreferrer"
          >
            Source code
          </a>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/METHODOLOGY.md`}
            target="_blank"
            rel="noreferrer"
          >
            Methodology
          </a>
          <a
            className="text-link"
            href={`${config.repo}/blob/main/docs/ARCHITECTURE.md`}
            target="_blank"
            rel="noreferrer"
          >
            Architecture
          </a>
        </p>
      </>
    ),
  ],
];

export default function Appendix() {
  const [open, setOpen] = useState(null);
  const entry = open === null ? null : entries[open];
  return (
    <main className="page">
      <header className="page-head">
        <h1>Evidence and working notes</h1>
        <p>Open a card to see the numbers and rules behind the slides.</p>
      </header>
      {["Data", "Decisions", "Rules", "Build"].map((group) => (
        <section key={group} className="appendix-group">
          <h2>{group}</h2>
          <div>
            {entries.map(
              (item, index) =>
                item[0] === group && (
                  <button
                    type="button"
                    key={item[1]}
                    className={`card tile tile--${group.toLowerCase()}`}
                    onClick={() => setOpen(index)}
                  >
                    <b>{item[1]}</b>
                    <span>{item[2]}</span>
                  </button>
                ),
            )}
          </div>
        </section>
      ))}
      {entry && (
        <Drawer
          title={entry[1]}
          kicker={entry[0]}
          onClose={() => setOpen(null)}
        >
          <div className="appendix-body">{entry[3]()}</div>
        </Drawer>
      )}
    </main>
  );
}
