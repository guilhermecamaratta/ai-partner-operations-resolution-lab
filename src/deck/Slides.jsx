import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Ban,
  Calculator,
  Check,
  Clock,
  Cpu,
  Eye,
  FileText,
  HeartHandshake,
  History,
  KeyRound,
  ListChecks,
  MessageCircle,
  Route,
  ShieldCheck,
  TriangleAlert,
  UserRound,
  Wallet,
} from "lucide-react";
import {
  CumulativeChart,
  HealthGauge,
  Mark,
  Orbit,
  PlanBars,
  discountText,
  healthParts,
} from "../ui/charts.jsx";
import {
  HOURLY_COST,
  WEEKS,
  count,
  healthScore,
  journeyTable,
  money,
  percent,
  profiles,
  programEconomics,
  programScenarios,
  rankFeatures,
  summarize,
  topicTable,
} from "../lib/model.js";
import { slides } from "./slides.js";
import { useHint, useLive } from "../ui/hint.jsx";
import {
  askHints,
  balanceHints,
  coreHints,
  cutHint,
  diagnosisHints,
  featureHints,
  gateHint,
  goalHints,
  healthHint,
  journeyHint,
  laneHints,
  measureHints,
  momentHints,
  noteHints,
  pathHints,
  planNotes,
  promiseHints,
  rankHint,
  rankTerms,
  releaseHints,
  scenarioHint,
  toolHints,
  valueHint,
} from "./hints.js";

const all = summarize();
const topics = topicTable();
const topic = (id) => topics.find((item) => item.id === id);
const steps = journeyTable();
const ranking = rankFeatures();
const base = programEconomics();
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(0)}%`;

function Frame({ slide, children, wide = false }) {
  return (
    <article className={`slide slide--${slide.slug}`} data-slide={slide.number}>
      <header className="slide-head">
        <div>
          <p>
            {slide.group}
            <span>Corporate wellness marketplace, gym and studio partners</span>
          </p>
          <h2 className={wide ? "is-wide" : ""}>{slide.title}</h2>
        </div>
        <Mark />
      </header>
      <div className="slide-body">{children}</div>
      <footer className="slide-foot">
        <span>
          Guilherme Camaratta, personal product study. Synthetic data.
        </span>
        <b>
          {slide.number} / {slides.length}
        </b>
      </footer>
    </article>
  );
}

function Vision({ slide }) {
  const bind = useHint();
  return (
    <article className="slide slide--vision" data-slide={slide.number}>
      <div className="vision-copy">
        <p className="vision-brand">
          <Mark />
          Partner Lab
        </p>
        <span className="chip chip--sun">Corporate wellness marketplace</span>
        <h2>{slide.title}</h2>
        <p>
          Companies offer a wellness benefit. Employees choose where to
          exercise. Gyms and studios receive the visits and are paid for them.
          This study is about the gyms and studios: how to answer their
          questions sooner, so they stay and grow.
        </p>
        <ul>
          <li {...bind(promiseHints.stay)}>
            <Check size={18} />
            More partners past week 12
          </li>
          <li {...bind(promiseHints.repeat)}>
            <Check size={18} />
            Fewer repeat contacts
          </li>
          <li {...bind(promiseHints.payment)}>
            <Check size={18} />
            Payments that are easy to follow
          </li>
        </ul>
        <footer>
          Guilherme Camaratta, personal product study. Synthetic data.
        </footer>
      </div>
      <Orbit />
      <b className="vision-page">
        {slide.number} / {slides.length}
      </b>
    </article>
  );
}

const moments = [
  [
    "A",
    "First visit",
    "warm",
    "Early activity",
    "A checklist with twelve items and no order.",
    "One next step at a time, and a call when a step stalls.",
  ],
  [
    "B",
    "First payment",
    "coral",
    "Payment trust",
    "The amount is different and nobody says why.",
    "Every line explained before the money leaves.",
  ],
  [
    "C",
    "Changing terms",
    "teal",
    "Self-service",
    "A simple request waits behind the difficult ones.",
    "Simple changes show their effect and finish the same day.",
  ],
];
function Journey({ slide }) {
  const bind = useHint();
  const flag = { visit: ["A", "warm"], paid: ["B", "coral"] };
  return (
    <Frame slide={slide} wide>
      <p className="persona">
        <i>M</i>
        <b>Mateo, owner of a climbing gym</b>
        <span>
          Fictional example. The numbers follow {count(steps[0].reached)}{" "}
          synthetic new partners.
        </span>
      </p>
      <div className="journey">
        <ol className="funnel">
          {steps.map((step) => (
            <li
              key={step.id}
              className={flag[step.id] ? `is-${flag[step.id][1]}` : ""}
              style={{ "--reach": `${Math.round(46 + step.ofStart * 54)}%` }}
              {...bind(journeyHint(step))}
            >
              <div>
                <b>{step.name}</b>
                <small>{step.detail}</small>
              </div>
              <strong>{percent(step.ofStart)}</strong>
              {flag[step.id] ? (
                <em>
                  {flag[step.id][0]}, {step.lost} stop here
                </em>
              ) : (
                <em className="is-quiet">
                  {step.id === "joined"
                    ? "Everyone starts here"
                    : `${step.lost} stop here`}
                </em>
              )}
            </li>
          ))}
        </ol>
        <aside className="dark">
          <h3>Where it breaks</h3>
          <p>
            <b>Before the first visit.</b> {percent(1 - steps[1].fromPrevious)}{" "}
            never start.
          </p>
          <p>
            <b>At the first payment.</b> {percent(1 - steps[2].fromPrevious)} of
            those who start do not get to a payment they understand.
          </p>
          <p>
            <b>All year.</b> Term questions take{" "}
            {topic("terms").minutesPerCase.toFixed(0)} minutes each, even the
            simple ones.
          </p>
        </aside>
      </div>
      <div className="moments">
        {moments.map(([letter, name, tone, goal, today, next]) => (
          <section
            key={letter}
            className={`moment moment--${tone}`}
            {...bind(momentHints[letter])}
          >
            <header>
              <i>{letter}</i>
              <h3>{name}</h3>
              <small>{goal}</small>
            </header>
            <div>
              <p>
                <b>Today</b>
                {today}
              </p>
              <ArrowRight size={20} />
              <p>
                <b>With the new path</b>
                {next}
              </p>
            </div>
          </section>
        ))}
      </div>
      <p className="strip">
        Fixing one moment alone moves the problem to the next one, so the three
        share the same rules.
      </p>
    </Frame>
  );
}

function Diagnosis({ slide }) {
  const bind = useHint();
  const rows = [
    [
      "A",
      "warm",
      "Early activity",
      `${percent(1 - steps[2].ofStart)} of new partners never reach a first payment they understand.`,
      "A new partner waits like everyone else, so nobody notices the silence.",
      "A person calls when a first step stalls for three days.",
      "Read 40 cases from partners who stopped.",
    ],
    [
      "B",
      "coral",
      "Payment trust",
      `Statement questions take ${percent(topic("statement").hourShare)} of team hours, and ${percent(topic("statement").repeatRate)} come back.`,
      "The statement shows totals. The reason for each line lives in another system.",
      "Explain each line. Send real differences to a specialist.",
      "Sort 200 cases into confusion or real error.",
    ],
    [
      "C",
      "teal",
      "Self-service",
      `A question about terms takes ${topic("terms").minutesPerCase.toFixed(0)} minutes, against ${topic("account").minutesPerCase.toFixed(0)} for account details.`,
      "Every request goes to a person, whatever the risk.",
      "Rules finish the simple changes. People take the rest.",
      "Measure how many requests are simple.",
    ],
  ];
  return (
    <Frame slide={slide}>
      <p className="strip strip--dark" {...bind(noteHints.cause)}>
        <Route size={24} />
        <b>Likely cause</b>One route for everything. This single cause would
        explain the three symptoms below.
      </p>
      <table className="grid-table">
        <thead>
          <tr>
            <th />
            <th>What the data shows</th>
            <th>Why it may happen</th>
            <th>A better route</th>
            <th>First check</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([letter, tone, goal, seen, why, route, check]) => (
            <tr
              key={letter}
              className={`row--${tone}`}
              {...bind(diagnosisHints[letter])}
            >
              <td>
                <i>{letter}</i>
              </td>
              <td>
                <b>{goal}</b>
                {seen}
              </td>
              <td>{why}</td>
              <td>{route}</td>
              <td>{check}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="duo">
        <section className="panel" {...bind(noteHints.cost)}>
          <h3>What this costs today</h3>
          <p className="figures">
            <span>
              <strong>{count(all.hours)} h</strong>of team time in {WEEKS} weeks
            </span>
            <span>
              <strong>{money(all.cost)}</strong>at ${HOURLY_COST} an hour, an
              assumption
            </span>
          </p>
        </section>
        <section className="panel panel--warm" {...bind(noteHints.wrong)}>
          <h3>What would prove this wrong</h3>
          <p>
            If repeat contacts stay the same after cases are sorted by risk, the
            route is not the problem. Then the plan stops at better statements.
          </p>
        </section>
      </div>
    </Frame>
  );
}

function Paths({ slide }) {
  const bind = useHint();
  const paths = [
    [
      MessageCircle,
      "teal",
      "Direct answer",
      "The question is simple, the records are recent and nothing about money is in doubt.",
      "Rules select an approved answer. The partner confirms it helped.",
      "“When does my payment leave?”",
    ],
    [
      UserRound,
      "warm",
      "Guided answer",
      "The answer is clear, but it depends on this partner's history.",
      "The answer is drafted with its evidence. An operator confirms it.",
      "“Why is my statement lower?”",
    ],
    [
      HeartHandshake,
      "coral",
      "A person with the full context",
      "Two records disagree, access is not clear, or the partner asks.",
      "A named owner gets the history, so the partner does not repeat it.",
      "“I expected $310 and received $190.”",
    ],
  ];
  return (
    <Frame slide={slide}>
      <div className="balance">
        <p {...bind(balanceHints.fast)}>
          <b>Too fast</b>Partners accept something they do not understand.
        </p>
        <p className="balance-mid" {...bind(balanceHints.middle)}>
          <ShieldCheck size={26} />
          <span>
            <b>Rules say what is allowed. History says what is wise.</b>Both are
            checked before any answer.
          </span>
        </p>
        <p {...bind(balanceHints.slow)}>
          <b>Too slow</b>Everyone waits for a person, even for a date.
        </p>
      </div>
      <div className="paths">
        {paths.map(([Icon, tone, name, when, what, example], index) => (
          <section
            key={name}
            className={`path path--${tone}`}
            {...bind(pathHints[index])}
          >
            <header>
              <i>{index + 1}</i>
              <Icon size={28} />
            </header>
            <h3>{name}</h3>
            <p className="path-example">{example}</p>
            <dl>
              <div>
                <dt>When</dt>
                <dd>{when}</dd>
              </div>
              <div>
                <dt>What happens</dt>
                <dd>{what}</dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
      <p className="strip">
        <UserRound size={22} />
        The button to ask for a person is visible on all three, and using it
        never lowers a partner's standing.
      </p>
    </Frame>
  );
}

function Core({ slide }) {
  const bind = useHint();
  const cards = [
    [
      "1",
      "deep",
      "First",
      "Statement guide",
      "Partners see why each amount changed.",
      "Correct answers on real statements, checked by a person.",
    ],
    [
      "2",
      "teal",
      "Second",
      "Term updates",
      "Partners change simple terms and see the effect first.",
      "One type of change, finished without a second contact.",
    ],
    [
      "3",
      "warm",
      "Third",
      "First eight weeks",
      "New partners get one next step at a time.",
      "Fewer partners stopping before the first visit.",
    ],
  ];
  return (
    <Frame slide={slide}>
      <section className="core-box" {...bind(coreHints.box)}>
        <Route size={42} />
        <div>
          <h3>Routing rules</h3>
          <p>
            Partner, records and question go in. A route, a reason and an owner
            come out.
          </p>
        </div>
        <ul>
          <li>Who may ask</li>
          <li>What the records say</li>
          <li>What could go wrong</li>
        </ul>
      </section>
      <svg className="core-lines" viewBox="0 0 1320 56" aria-hidden="true">
        <path
          className="draw"
          pathLength="1"
          d="M660 0V28H210V56M660 28H1110V56M660 28V56"
        />
      </svg>
      <div className="core-cards">
        {cards.map(([n, tone, order, name, gets, proof]) => (
          <section
            key={n}
            className={`core-card core-card--${tone}`}
            {...bind(coreHints[n])}
          >
            <p>{order}</p>
            <h3>{name}</h3>
            <dl>
              <div>
                <dt>What partners get</dt>
                <dd>{gets}</dd>
              </div>
              <div>
                <dt>What it must prove</dt>
                <dd>{proof}</dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
      <p className="strip">
        <b>Why this order</b>Statements have the most cases and no change to
        approve. They are the safest place to learn. If the rules do not hold
        there, the other two do not start.
      </p>
    </Frame>
  );
}

function Ranking({ slide }) {
  const bind = useHint();
  const top = ranking[0].rice;
  return (
    <Frame slide={slide}>
      <div className="ranking">
        <table className="rank-table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>Helps with</th>
              <th>Reach</th>
              <th>Impact</th>
              <th>Confidence</th>
              <th>Sprints</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((item) => (
              <tr
                key={item.id}
                className={
                  item.rank === 1 ? "is-first" : item.rank > 3 ? "is-later" : ""
                }
                {...bind(rankHint(item))}
              >
                <td>
                  <i>{item.rank}</i>
                  <b>{item.name}</b>
                  <small>{item.note}</small>
                </td>
                <td>
                  {item.goals.map((goal) => (
                    <span key={goal} className="chip">
                      {goal}
                    </span>
                  ))}
                </td>
                <td>{count(item.reach)}</td>
                <td>{item.impact}</td>
                <td>{percent(item.confidence)}</td>
                <td>{item.effort}</td>
                <td>
                  <strong>{item.rice.toFixed(0)}</strong>
                  <u>
                    <em style={{ width: `${(item.rice / top) * 100}%` }} />
                  </u>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <aside>
          <section className="panel" {...bind(rankTerms.score)}>
            <h3>How the score works</h3>
            <p className="formula">
              <span>reach × impact × confidence</span>
              <span>effort</span>
            </p>
            <p>
              Reach is the number of partners with a case on that topic in 13
              weeks.
            </p>
          </section>
          <section className="panel panel--warm" {...bind(rankTerms.tie)}>
            <h3>
              A near tie: {ranking[1].rice.toFixed(0)} and{" "}
              {ranking[2].rice.toFixed(0)}
            </h3>
            <p>
              Term updates go second because they reuse the routing rules as
              they are. New partner work waits for conversations with gyms.
            </p>
          </section>
          <section className="panel panel--coral" {...bind(rankTerms.later)}>
            <h3>Not this year</h3>
            <p>
              An open chat assistant, automatic payment changes and a health
              ranking visible to partners.
            </p>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

const cycle = ["recurring", "routine", "new"].map((id) =>
  profiles.find((item) => item.id === id),
);
function Feature({ slide }) {
  const bind = useHint();
  const live = useLive();
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  // The three situations follow each other until someone chooses one.
  useEffect(() => {
    if (
      !live ||
      touched ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return undefined;
    const timer = setTimeout(() => setAt((at + 1) % cycle.length), 4200);
    return () => clearTimeout(timer);
  }, [live, touched, at]);
  const partner = cycle[at];
  const health = healthScore(partner);
  const used = {
    open: partner.openShare,
    repeat: partner.repeatShare,
    late: partner.lateShare,
  };
  return (
    <Frame slide={slide}>
      <blockquote className="voice">
        <p>“{partner.question}”</p>
        <footer>
          {partner.name}, {partner.business}, a fictional partner
        </footer>
      </blockquote>
      <div className="feature">
        <section className="feature-col">
          <header>
            <i className="is-teal">
              <FileText size={20} />
            </i>
            <h3>
              What the partner sees<small>A clear next step</small>
            </h3>
          </header>
          <ul>
            <li {...bind(featureHints.changed)}>
              <b>What changed</b>Each line with its reason
            </li>
            <li {...bind(featureHints.next)}>
              <b>What happens next</b>A date and a name
            </li>
            <li {...bind(featureHints.person)}>
              <b>Ask for a person</b>Always on the page
            </li>
          </ul>
        </section>
        <section
          className="feature-mid"
          onPointerEnter={() => setTouched(true)}
        >
          <header>
            <h3>
              Partner health
              <small>
                {partner.completeCases} complete cases, records up to date
              </small>
            </h3>
            <span className="chip chip--sun">{health.label}</span>
          </header>
          <div>
            <HealthGauge
              score={health.score}
              label={health.label}
              hint={healthHint(partner)}
            />
            <dl>
              {healthParts.map((part) => (
                <div key={part.id} {...bind(featureHints[part.id])}>
                  <dt>
                    {part.name}
                    <small>weight {part.weight * 100}</small>
                  </dt>
                  <dd>
                    <u>
                      <em style={{ width: `${used[part.id] * 100}%` }} />
                    </u>
                    {percent(used[part.id])}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <footer>
            <span>
              80 or more is steady, 60 to 79 is watch, below 60 needs care.
              Below 10 complete cases there is no score.
            </span>
            <p
              className="health-tabs"
              role="group"
              aria-label="Example partner"
            >
              {cycle.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={index === at}
                  onClick={() => {
                    setTouched(true);
                    setAt(index);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </p>
          </footer>
        </section>
        <section className="feature-col">
          <header>
            <i className="is-coral">
              <Eye size={20} />
            </i>
            <h3>
              What the operator sees<small>Evidence before the answer</small>
            </h3>
          </header>
          <ul>
            <li {...bind(featureHints.route)}>
              <b>Suggested route</b>With the reason in one line
            </li>
            <li {...bind(featureHints.policy)}>
              <b>Policy and version</b>The exact text used
            </li>
            <li {...bind(featureHints.earlier)}>
              <b>Earlier contacts</b>So nobody repeats the story
            </li>
          </ul>
        </section>
      </div>
      <div className="duo">
        <p className="strip">
          <ShieldCheck size={22} />
          <span>
            <b>The score only brings help sooner.</b> It never removes access,
            changes a price or delays a payment.
          </span>
        </p>
        <p className="strip strip--coral">
          <Wallet size={22} />
          <span>
            <b>Money comes before the score.</b> A payment difference goes to a
            specialist, even when the score is high.
          </span>
        </p>
      </div>
    </Frame>
  );
}

function Releases({ slide }) {
  const bind = useHint();
  const list = [
    [
      "Before release 1",
      "teal",
      "Run beside the team",
      "The rules suggest a route in the background. Nobody acts on it.",
      [
        "Same route as experts in 9 of 10 cases",
        "Every payment difference caught",
      ],
      "The team, as today",
    ],
    [
      "Release 1",
      "deep",
      "Draft, then confirm",
      "The guide drafts the answer. A person confirms every one.",
      [
        "Fewer repeat contacts than the comparison group",
        "No wrong payment explanation",
      ],
      "A person, every time",
    ],
    [
      "Release 2",
      "deep",
      "Answer the simple ones",
      "Rules answer simple questions directly, in limited groups.",
      ["Result holds for 30 days", "A person answers in under 8 hours"],
      "Rules, or a person when in doubt",
    ],
    [
      "Only if it wins",
      "warm",
      "Test a prediction",
      "A model predicts who needs help. It runs in the background first.",
      [
        "Beats the rules in every partner type",
        "Can be explained in one sentence",
      ],
      "Still the rules",
    ],
  ];
  return (
    <Frame slide={slide}>
      <ol className="releases">
        {list.map(([when, tone, name, text, gate, who], index) => (
          <li
            key={when}
            className={`release release--${tone}`}
            {...bind(releaseHints[index])}
          >
            <section>
              <p>{when}</p>
              <h3>{name}</h3>
              <span>{text}</span>
              <small>
                Who decides<b>{who}</b>
              </small>
            </section>
            <div className="gate">
              <b>{index === 3 ? "It stays only if" : "Evidence to continue"}</b>
              {gate.map((item) => (
                <span key={item}>
                  <Check size={17} />
                  {item}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="trio">
        <section className="panel" {...bind(noteHints.rules)}>
          <h3>If the rules win</h3>
          <p>
            The rules stay and the model does not launch. Simple is a good
            result.
          </p>
        </section>
        <section className="panel" {...bind(noteHints.records)}>
          <h3>What every case records</h3>
          <p>
            Route, reason, evidence, policy version, owner and the verified
            result.
          </p>
        </section>
        <section className="panel panel--coral" {...bind(noteHints.stop)}>
          <h3>What stops a release</h3>
          <p>
            One wrong payment explanation, one access error, or a longer wait
            for a person.
          </p>
        </section>
      </div>
    </Frame>
  );
}

function Plan({ slide }) {
  const bind = useHint();
  const gates = [
    [
      "After sprint 2",
      "Are simple questions common enough?",
      "Partner support",
    ],
    [
      "After sprint 6",
      "Do confirmed answers reduce repeat contacts?",
      "Product and finance",
    ],
    [
      "After sprint 9",
      "Do the rules hold without a person checking?",
      "Product, legal and finance",
    ],
    [
      "After sprint 14",
      "Do partners understand the effect of a change?",
      "Commercial and legal",
    ],
  ];
  return (
    <Frame slide={slide}>
      <PlanBars />
      <ol className="gates">
        {gates.map(([when, question, owner], index) => (
          <li key={when} {...bind(gateHint(index))}>
            <p>{when}</p>
            <b>{question}</b>
            <small>{owner} decide</small>
          </li>
        ))}
      </ol>
      <div className="trio trio--plan">
        <section className="panel" {...bind(planNotes.team)}>
          <h3>The team</h3>
          <p>
            One product manager, one designer, three engineers and one data
            analyst. Two-week sprints. Support experts give half a day a week.
          </p>
        </section>
        <section className="panel panel--warm" {...bind(cutHint)}>
          <h3>If capacity drops, this goes first</h3>
          <ol>
            <li>The pilot covers one city, not three</li>
            <li>Release 2 answers one question type</li>
            <li>The prediction test waits</li>
          </ol>
        </section>
        <section className="panel panel--teal" {...bind(planNotes.now)}>
          <h3>Can start now, without engineers</h3>
          <ul>
            <li>Rewrite the statement help page</li>
            <li>Sort the open cases by risk</li>
            <li>Tell new partners when the first payment comes</li>
          </ul>
        </section>
      </div>
    </Frame>
  );
}

function Measures({ slide }) {
  const bind = useHint();
  const goals = [
    [
      "Repeat contacts",
      `${percent(topic("statement").repeatRate)}`,
      "24%",
      "Statement questions that come back within 30 days",
      "Monthly",
      "coral",
    ],
    [
      "Verified results",
      `${percent(topic("statement").verifiedRate)}`,
      "80%",
      "Statement cases the partner confirms as solved",
      "Monthly",
      "teal",
    ],
    [
      "Active at week 12",
      `${percent(steps[3].ofStart)}`,
      "57%",
      "New partners with visits every week",
      "By joining month",
      "warm",
    ],
    [
      "Minutes per case",
      topic("statement").minutesPerCase.toFixed(0),
      "27",
      "Team time, repeats included",
      "Every two weeks",
      "deep",
    ],
  ];
  return (
    <Frame slide={slide} wide>
      <div className="goals">
        {goals.map(([name, now, target, text, when, tone]) => (
          <section
            key={name}
            className={`goal goal--${tone}`}
            {...bind(goalHints[name])}
          >
            <h3>{name}</h3>
            <p className="goal-move">
              <span>{now}</span>
              <ArrowRight size={22} />
              <strong>{target}</strong>
            </p>
            <p>{text}</p>
            <small>Read: {when.toLowerCase()}</small>
          </section>
        ))}
      </div>
      <p className="strip strip--dark">
        <TriangleAlert size={24} />
        <b>Fewer contacts is not a goal by itself.</b>A quiet partner may have a
        solved problem, or may have given up.
      </p>
      <div className="duo duo--wide">
        <section className="panel">
          <h3>Warnings that show up early</h3>
          <ul className="two-col">
            <li {...bind(measureHints.wait)}>
              <Clock size={18} />
              Longer wait for a person
            </li>
            <li {...bind(measureHints.channel)}>
              <History size={18} />
              The same question on another channel
            </li>
            <li {...bind(measureHints.dispute)}>
              <Wallet size={18} />
              More disputes after an explanation
            </li>
            <li {...bind(measureHints.leave)}>
              <UserRound size={18} />
              Partners who open the guide and leave
            </li>
          </ul>
        </section>
        <section className="panel panel--coral">
          <h3>What happens next</h3>
          <dl className="responses">
            <div {...bind(measureHints.stop)}>
              <dt>Stop</dt>
              <dd>One wrong payment or access error</dd>
            </div>
            <div {...bind(measureHints.pause)}>
              <dt>Pause</dt>
              <dd>A warning lasts two weeks in one group</dd>
            </div>
            <div {...bind(measureHints.expand)}>
              <dt>Expand</dt>
              <dd>Goals and warnings are fine in every group</dd>
            </div>
          </dl>
        </section>
      </div>
    </Frame>
  );
}

export const analystTools = [
  ["get_support_overview", "Cases, repeats and hours by topic"],
  ["get_partner_journey", "Where new partners stop"],
  ["score_partner_health", "The health signal and its parts"],
  ["simulate_program", "Benefit, cost and payback"],
  ["rank_features", "The ranking and its inputs"],
];
export function AnalystMap() {
  const bind = useHint();
  const lanes = [
    [
      "is-public",
      ListChecks,
      "On the public site",
      "Guided analyst",
      [
        "Keyword rules read the question",
        "One calculation runs in the browser",
        "A template explains the result",
      ],
      "No AI model and no network call",
    ],
    [
      "is-live",
      Cpu,
      "Optional, on your computer",
      "Live AI analyst",
      [
        "A language model reads the question",
        "It picks tools, in up to four rounds",
        "It writes the answer from the results",
      ],
      "Needs the operator's own API key",
    ],
  ];
  return (
    <div className="lanes">
      <div className="lane-list">
        {lanes.map(([tone, Icon, where, name, items, limit]) => (
          <section
            key={name}
            className={`lane ${tone}`}
            {...bind(laneHints[tone])}
          >
            <header>
              <Icon size={26} />
              <h3>
                {name}
                <small>{where}</small>
              </h3>
            </header>
            <ol>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <footer>{limit}</footer>
          </section>
        ))}
      </div>
      <ArrowRight className="lane-arrow" size={32} />
      <section className="lane-tools">
        <header>
          <Calculator size={26} />
          <h3>
            Five read-only tools<small>The same checks for both</small>
          </h3>
        </header>
        <ul>
          {analystTools.map(([name, text]) => (
            <li key={name} {...bind(toolHints[name])}>
              <code>{name}</code>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
      <ArrowRight className="lane-arrow" size={32} />
      <div className="lane-out">
        <section className="panel panel--teal" {...bind(laneHints.shows)}>
          <h3>Every answer shows</h3>
          <ul>
            <li>
              <Check size={18} />
              The tools that ran
            </li>
            <li>
              <Check size={18} />
              Their inputs and results
            </li>
            <li>
              <Check size={18} />
              Which mode was used
            </li>
          </ul>
        </section>
        <section className="panel panel--coral" {...bind(laneHints.cannot)}>
          <h3>It cannot</h3>
          <ul>
            <li>
              <Ban size={18} />
              Change terms or prices
            </li>
            <li>
              <Ban size={18} />
              Move or promise money
            </li>
            <li>
              <Ban size={18} />
              Contact a partner
            </li>
            <li>
              <KeyRound size={18} />
              Show a key or a prompt
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
const AiAnalyst = ({ slide }) => (
  <Frame slide={slide} wide>
    <AnalystMap />
  </Frame>
);

function Decision({ slide }) {
  const bind = useHint();
  const [shown, setShown] = useState(null);
  const runs = Object.entries(programScenarios).map(([id, scenario]) => ({
    id,
    ...scenario,
    result: programEconomics(scenario.inputs),
  }));
  const rowProps = (run) => {
    const props = bind(scenarioHint(run), () => setShown(run.id));
    return {
      ...props,
      onPointerLeave: () => {
        setShown(null);
        props.onPointerLeave?.();
      },
    };
  };
  return (
    <Frame slide={slide} wide>
      <div className="decision">
        <section className="panel">
          <h3>
            Cumulative result over 36 months<small>first feature only</small>
          </h3>
          <CumulativeChart height={456} shown={shown} onShow={setShown} />
        </section>
        <section className="decision-side">
          <table className="mini">
            <thead>
              <tr>
                <th>Scenario</th>
                <th>Benefit</th>
                <th>Cost</th>
                <th>Return</th>
                <th>Money back</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr
                  key={run.id}
                  className={`${run.id === "base" ? "is-first" : ""} ${shown === run.id ? "is-shown" : ""}`}
                  {...rowProps(run)}
                >
                  <td>
                    <i className={`dot dot--${run.id}`} />
                    {run.name}
                  </td>
                  <td>{money(run.result.benefit)}</td>
                  <td>{money(run.result.cost)}</td>
                  <td>
                    <b>{signed(run.result.roi)}</b>
                  </td>
                  <td>
                    {run.result.payback
                      ? `Month ${run.result.payback}`
                      : "Not in 36"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <section className="panel panel--teal">
            <h3>Where the base value comes from</h3>
            <p className="value-bar">
              <span
                style={{ width: `${(base.timeValue / base.benefit) * 100}%` }}
                {...bind(valueHint.time)}
              />
              <span
                style={{ width: `${(base.keptValue / base.benefit) * 100}%` }}
                {...bind(valueHint.kept)}
              />
            </p>
            <p className="value-key">
              <span>
                <i />
                Team time, {percent(base.timeValue / base.benefit)}
              </span>
              <span>
                <i />
                Partners who stay, {percent(base.keptValue / base.benefit)}
              </span>
            </p>
            <p>
              At a {discountText} yearly discount rate, the base case is worth{" "}
              {money(base.npv)} today.
            </p>
            <p className="needs">
              <b>What it depends on</b>
              {base.inputs.completion}% of simple questions solved,{" "}
              {base.inputs.reach}% of partners using it and{" "}
              {base.inputs.retention} points more partners staying. None of
              these is measured yet.
            </p>
          </section>
        </section>
      </div>
      <div className="ask">
        <div>
          <h3>The request</h3>
          <p>Fund discovery and release 1, nothing else yet.</p>
        </div>
        <ol>
          <li {...bind(askHints[0])}>
            <b>Two sprints</b>to confirm how many questions are simple
          </li>
          <li {...bind(askHints[1])}>
            <b>Four sprints</b>for drafted answers that a person confirms
          </li>
          <li {...bind(askHints[2])}>
            <b>One decision</b>after sprint 6, with the comparison group in hand
          </li>
        </ol>
      </div>
    </Frame>
  );
}

const views = {
  vision: Vision,
  journey: Journey,
  diagnosis: Diagnosis,
  paths: Paths,
  core: Core,
  ranking: Ranking,
  feature: Feature,
  releases: Releases,
  plan: Plan,
  measures: Measures,
  "ai-analyst": AiAnalyst,
  decision: Decision,
};
export function Slide({ slide }) {
  const View = views[slide.slug];
  return <View slide={slide} />;
}
