// The detail shown when someone points at, focuses or taps a part of a slide.
// Every number is calculated by the same model that draws the slide.
import {
  DISCOUNT,
  HEALTH_WEIGHTS,
  HOURLY_COST,
  MIN_CASES,
  WEEKS,
  count,
  healthScore,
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

const all = summarize();
const topics = topicTable();
const topic = (id) => topics.find((item) => item.id === id);
const steps = journeyTable();
const base = programEconomics();
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(0)}%`;
const minutes = (n) => `${n.toFixed(0)} min`;

// ---- Vision -----------------------------------------------------------------
export const promiseHints = {
  stay: {
    tone: "warm",
    kind: "Where it stands",
    title: "Past week 12",
    rows: [
      ["New partners in the group", count(steps[0].reached)],
      ["Active in weeks 5 to 12", percent(steps[3].ofStart)],
      ["Proposed goal", "57%"],
    ],
  },
  repeat: {
    tone: "coral",
    kind: "Where it stands",
    title: "Repeat contacts",
    rows: [
      ["All topics", percent(all.repeatRate)],
      ["Payment statements", percent(topic("statement").repeatRate)],
      ["Proposed goal, statements", "24%"],
    ],
  },
  payment: {
    tone: "teal",
    kind: "Where it stands",
    title: "Payment questions",
    rows: [
      ["Cases about the statement", count(topic("statement").cases)],
      ["Share of team hours", percent(topic("statement").hourShare)],
      [
        "Solved, confirmed by the partner",
        percent(topic("statement").verifiedRate),
      ],
    ],
  },
};
const side = (title, text, list) => ({
  tone: "teal",
  kind: "Side of the marketplace",
  title,
  text,
  list,
});
const team = (title, text, rows) => ({
  tone: "deep",
  kind: "Team",
  title,
  text,
  rows,
});
const part = (title, text, note) => ({
  tone: "warm",
  kind: "Part of the core",
  title,
  text,
  note,
});
export const orbitHints = {
  "Gyms and studios": side(
    "Gyms and studios",
    "The partners in this study. They receive visits and are paid for each one.",
    [
      "Climbing gyms, swim schools, dance and boxing rooms",
      "Most have one location and no office team",
    ],
  ),
  Employees: side(
    "Employees",
    "They use the benefit of their company to exercise where they want.",
    ["Find a place near work or home", "Check in at each visit"],
  ),
  "Companies and HR": side(
    "Companies and HR",
    "They pay for the benefit and want the team to use it.",
    ["Need good places in every city", "Lose value when gyms leave"],
  ),
  "Account managers": team(
    "Account managers",
    "They agree prices and terms with each gym.",
    [["Cases about terms", count(topic("terms").cases)]],
  ),
  "Payments team": team(
    "Payments team",
    "They check every amount that does not match.",
    [
      ["Cases about a difference", count(topic("mismatch").cases)],
      ["Time for each case", minutes(topic("mismatch").minutesPerCase)],
    ],
  ),
  "Partner support": team(
    "Partner support",
    "The first person a gym talks to.",
    [
      [`Cases in ${WEEKS} weeks`, count(all.cases)],
      ["Team hours", count(all.hours)],
    ],
  ),
  Rules: part(
    "Rules",
    "They say what is allowed: who may ask, what is safe to answer and when a person must decide.",
    "Written once and used by the three features.",
  ),
  Records: part(
    "Records",
    "Visits, statements, terms and earlier questions, each with a date.",
    "Records older than 30 days are confirmed before anyone uses them.",
  ),
  Person: part(
    "Person",
    "Someone with a name and the full history of the case.",
    "The partner can ask for a person at any moment.",
  ),
};

// ---- Journey ----------------------------------------------------------------
const stepText = {
  joined: "The profile, the documents and the prices are approved.",
  visit: "An employee checks in for the first time.",
  paid: "The money arrives and the gym understands the amount.",
  active: "Employees come back every week.",
  steady: "The gym is still active six months after joining.",
};
export const journeyHint = (step) => ({
  tone: { visit: "warm", paid: "coral" }[step.id] ?? "teal",
  kind: step.detail,
  title: step.name,
  text: stepText[step.id],
  stats: [
    ["Gyms and studios", count(step.reached)],
    ["Of all that joined", percent(step.ofStart)],
  ],
  rows:
    step.id === "joined"
      ? undefined
      : [
          ["From the step before", percent(step.fromPrevious)],
          ["Stop here", count(step.lost)],
        ],
});
export const momentHints = {
  A: {
    tone: "warm",
    kind: "Mateo, week 1",
    title: "Before the first visit",
    text: "He sends his documents and waits. Nobody tells him that the class times are missing, so employees cannot find his gym.",
    rows: [
      ["Partners who stop here", count(steps[1].lost)],
      ["Repeat contacts, getting started", percent(topic("start").repeatRate)],
    ],
  },
  B: {
    tone: "coral",
    kind: "Mateo, week 3",
    title: "The first payment",
    text: "He counts 84 check-ins and expects $420. He receives $228 and thinks the platform made a mistake.",
    rows: [
      ["Partners who stop here", count(steps[2].lost)],
      ["Repeat contacts, statements", percent(topic("statement").repeatRate)],
    ],
  },
  C: {
    tone: "teal",
    kind: "Mateo, month 5",
    title: "A new price",
    text: "He wants a different price for evening classes. The request waits in the same line as a payment difference.",
    rows: [
      ["Time for each case", minutes(topic("terms").minutesPerCase)],
      ["Share of team hours", percent(topic("terms").hourShare)],
    ],
  },
};

// ---- Diagnosis --------------------------------------------------------------
const topicRows = (id) => {
  const t = topic(id);
  return [
    ["Cases", count(t.cases)],
    ["Partners who asked", count(t.partners)],
    ["Repeat contacts", percent(t.repeatRate)],
    ["Time for each case", minutes(t.minutesPerCase)],
    ["Team hours", `${count(t.hours)}, ${percent(t.hourShare)} of all`],
  ];
};
export const diagnosisHints = {
  A: {
    tone: "warm",
    kind: "Cases about getting started",
    title: "Early activity",
    rows: topicRows("start"),
    note: `For example: “${topic("start").example}”`,
  },
  B: {
    tone: "coral",
    kind: "Cases about the statement",
    title: "Payment trust",
    rows: topicRows("statement"),
    note: `For example: “${topic("statement").example}”`,
  },
  C: {
    tone: "teal",
    kind: "Cases about partner terms",
    title: "Self-service",
    rows: topicRows("terms"),
    note: `For example: “${topic("terms").example}”`,
  },
};
export const noteHints = {
  cause: {
    tone: "warm",
    kind: "Hypothesis",
    title: "One route for everything",
    bars: {
      title: "Share of team hours by topic",
      items: topics.map((item) => ({
        name: item.name,
        tone: item.id === "statement" ? "teal" : "gray",
        share: item.hourShare,
        value: percent(item.hourShare),
      })),
    },
    note: "The data shows where time goes. It does not prove the cause.",
  },
  cost: {
    tone: "teal",
    kind: "How it is calculated",
    title: "Cost of answering",
    formula: `${count(all.hours)} h × $${HOURLY_COST} = ${money(all.cost)}`,
    bars: {
      title: "Cases by type of partner",
      items: segments.map((item) => {
        const cases = select({ segment: item.id }).length;
        return {
          name: item.name,
          tone: "teal",
          share: cases / all.cases,
          value: percent(cases / all.cases),
        };
      }),
    },
  },
  wrong: {
    tone: "warm",
    kind: "How to test it",
    title: "Two weeks, no new software",
    list: [
      "Sort half of the cases by risk, by hand",
      "Keep the other half in the usual line",
      "Compare repeat contacts after 30 days",
    ],
  },
  rules: {
    tone: "teal",
    kind: "Why this is good news",
    title: "Simple rules are easier to explain",
    text: "A gym owner can read a rule. A model needs data, monitoring and a person who understands it.",
  },
  records: {
    tone: "teal",
    kind: "Why it matters",
    title: "One history for each case",
    text: "The next person starts where the last one stopped, and a wrong answer can be traced to the rule that caused it.",
  },
  stop: {
    tone: "coral",
    kind: "What happens after a stop",
    title: "Back to the earlier way",
    list: [
      "Every case returns to a person",
      "The partner gets a correction with a name",
      "The release waits for the cause",
    ],
  },
};

// ---- Paths and core ---------------------------------------------------------
export const balanceHints = {
  fast: {
    tone: "coral",
    kind: "Risk",
    title: "Too fast",
    text: "A gym accepts a price change on the phone and sees the effect only on the next statement.",
  },
  middle: {
    tone: "teal",
    kind: "Order of the checks",
    title: "Safety before history",
    list: [
      "Is this person allowed to ask?",
      "Do the payment records agree?",
      "Are the records recent?",
      "What do earlier contacts say?",
    ],
  },
  slow: {
    tone: "warm",
    kind: "Risk",
    title: "Too slow",
    text: "A gym waits two days to learn when the payment leaves, and by then it has asked again.",
  },
};
export const pathHints = [
  {
    tone: "teal",
    kind: "Who does what",
    title: "Direct answer",
    rows: [
      ["Chosen by", "Rules"],
      ["Answered by", "Approved text"],
      ["Starts in", "Release 2"],
    ],
    note: "If the partner says it did not help, the case goes to a person.",
  },
  {
    tone: "warm",
    kind: "Who does what",
    title: "Guided answer",
    rows: [
      ["Chosen by", "Rules"],
      ["Drafted by", "Statement guide"],
      ["Confirmed by", "An operator"],
      ["Starts in", "Release 1"],
    ],
  },
  {
    tone: "coral",
    kind: "Who does what",
    title: "A person with the full context",
    rows: [
      ["Chosen by", "Rules, or the partner"],
      ["Answered by", "A named owner"],
      ["Goal", "Under 8 hours"],
    ],
    note: "Every payment difference comes here, even a small one.",
  },
];
export const coreHints = {
  box: {
    tone: "teal",
    kind: "What one decision contains",
    title: "Example",
    rows: [
      ["Partner", "Swim school, 3 pools"],
      ["Question", "Why does my fee change?"],
      ["Route", "A person"],
      ["Reason", "Third contact on this topic"],
      ["Owner", "Partner support"],
    ],
  },
  1: {
    tone: "deep",
    kind: "What it reuses and adds",
    title: "Statement guide",
    rows: [
      ["Cases a year", count((topic("statement").cases / WEEKS) * 52)],
      ["Changes a record", "No"],
      ["Adds", "Payment lines with a reason"],
    ],
    note: "It builds the rules that the next two use.",
  },
  2: {
    tone: "teal",
    kind: "What it reuses and adds",
    title: "Term updates",
    rows: [
      ["Cases a year", count((topic("terms").cases / WEEKS) * 52)],
      ["Changes a record", "Yes, one type"],
      ["Adds", "The effect before saving"],
    ],
    note: "A wrong change costs money, so it comes after the guide.",
  },
  3: {
    tone: "warm",
    kind: "What it reuses and adds",
    title: "First eight weeks",
    rows: [
      ["Partners who stop early", count(steps[1].lost + steps[2].lost)],
      ["Changes a record", "No"],
      ["Adds", "One next step at a time"],
    ],
    note: "It needs conversations with gyms that stopped.",
  },
};

// ---- Ranking ----------------------------------------------------------------
export const rankHint = (item) => ({
  tone: item.rank === 1 ? "warm" : item.rank > 3 ? "gray" : "teal",
  kind: `Place ${item.rank} of ${rankFeatures().length}`,
  title: item.name,
  stats: [
    ["Score", item.rice.toFixed(0)],
    ["Effort", `${item.effort} sprints`],
  ],
  rows: [
    ["Reach, partners in 13 weeks", count(item.reach)],
    ["Impact, 0.5 to 3", item.impact],
    ["Confidence", percent(item.confidence)],
  ],
  formula: `${count(item.reach)} × ${item.impact} × ${percent(item.confidence)} ÷ ${item.effort} = ${item.rice.toFixed(0)}`,
  note: item.note,
});
const [first, second, third] = rankFeatures();
export const rankTerms = {
  score: {
    tone: "teal",
    kind: "Definition",
    title: "The four parts",
    rows: [
      ["Reach", "Counted in the data"],
      ["Impact", "Judgment, 0.5 to 3"],
      ["Confidence", "Judgment, up to 100%"],
      ["Effort", "Two-week sprints"],
    ],
    note: "The score orders the work. It does not predict money.",
  },
  tie: {
    tone: "warm",
    kind: "What would change the order",
    title: "Small changes, new order",
    rows: [
      [second.name, second.rice.toFixed(0)],
      [
        `${third.name}, with 60% confidence`,
        ((third.reach * third.impact * 0.6) / third.effort).toFixed(0),
      ],
    ],
    note: `${first.name} stays first in both cases.`,
  },
  later: {
    tone: "coral",
    kind: "Why not",
    title: "Three things left out",
    list: [
      "Open chat: it can invent an answer about money",
      "Automatic payments: a mistake is hard to undo",
      "Visible ranking: a gym would read it as a punishment",
    ],
  },
};

// ---- Feature ----------------------------------------------------------------
export const healthHint = (partner) => {
  const health = healthScore(partner);
  const loss = (id, share) => (100 * HEALTH_WEIGHTS[id] * share).toFixed(1);
  if (health.score === null)
    return {
      tone: "gray",
      kind: partner.business,
      title: "No score yet",
      text: `${health.reason}. This gym has ${partner.completeCases}.`,
      note: `With fewer than ${MIN_CASES} cases, one bad week would look like a trend.`,
    };
  return {
    tone: health.score >= 80 ? "teal" : health.score >= 60 ? "warm" : "coral",
    kind: partner.business,
    title: `${health.score}, ${health.label.toLowerCase()}`,
    rows: [
      ["Start", "100"],
      [
        `Still open, ${percent(partner.openShare)}`,
        `−${loss("open", partner.openShare)}`,
      ],
      [
        `Repeat contact, ${percent(partner.repeatShare)}`,
        `−${loss("repeat", partner.repeatShare)}`,
      ],
      [
        `Closed late, ${percent(partner.lateShare)}`,
        `−${loss("late", partner.lateShare)}`,
      ],
    ],
    note: "A low score brings a person sooner. It never limits the partner.",
  };
};
const seen = (title, text, note) => ({
  tone: "teal",
  kind: "On the partner's page",
  title,
  text,
  note,
});
const tool = (title, text, note) => ({
  tone: "deep",
  kind: "On the operator's page",
  title,
  text,
  note,
});
const weight = (id, title, text) => ({
  tone: "warm",
  kind: `Weight ${HEALTH_WEIGHTS[id] * 100} of 100`,
  title,
  text,
});
export const featureHints = {
  open: weight(
    "open",
    "Still open",
    "Cases without a final answer. It weighs the most because the partner is waiting now.",
  ),
  repeat: weight(
    "repeat",
    "Repeat contact",
    "Cases with a second contact about the same topic. The first answer did not work.",
  ),
  late: weight(
    "late",
    "Closed late",
    "Cases closed after the promised date, even when the answer was right.",
  ),
  changed: seen(
    "What changed",
    "30 check-ins came after the weekly cut-off, so $150 moves to the next statement.",
    "Every amount links to its check-ins.",
  ),
  next: seen(
    "What happens next",
    "The payment leaves on Friday. If something is under review, the page shows who has it.",
  ),
  person: seen(
    "Ask for a person",
    "One button on every page. The history goes with the request.",
    "Using it never lowers the score.",
  ),
  route: tool(
    "Suggested route",
    "Goes to a person, because this is the third contact on the same topic.",
    "The operator can change the route and says why.",
  ),
  policy: tool(
    "Policy and version",
    "The rule behind the answer, with the date when it started.",
    "An old version stays available for old cases.",
  ),
  earlier: tool(
    "Earlier contacts",
    "Date, channel, answer and result of each one, in one place.",
  ),
};

// ---- Releases and plan ------------------------------------------------------
export const releaseHints = [
  {
    tone: "teal",
    kind: "Sprints 1 and 2",
    title: "Run beside the team",
    text: "Rules and experts look at the same cases without seeing each other's answer.",
    rows: [["Partners who notice", "None"]],
  },
  {
    tone: "deep",
    kind: "Sprints 3 to 6",
    title: "Draft, then confirm",
    text: "Half of the gyms get the guide and half keep the usual answer.",
    rows: [
      ["Repeat contacts today", percent(topic("statement").repeatRate)],
      ["Goal", "24%"],
    ],
  },
  {
    tone: "deep",
    kind: "Sprints 7 to 9",
    title: "Answer the simple ones",
    text: "It starts with one type of question and grows only when the result holds.",
    rows: [["Cases for a person", "Money, access or doubt"]],
  },
  {
    tone: "warm",
    kind: "After release 2",
    title: "Test a prediction",
    text: "The model says which gyms may need help. Nobody sees it until it does better than the rules.",
    rows: [["Compared on", "The same weeks and partners"]],
  },
];
export const sprintHint = (item) => ({
  tone: item.tone,
  kind:
    item.from === item.to
      ? `Sprint ${item.from}`
      : `Sprints ${item.from} to ${item.to}`,
  title: item.name,
  text: `${item.detail}.`,
  rows: [
    ["Length", `${(item.to - item.from + 1) * 2} weeks`],
    ["Starts in", `Week ${item.from * 2 - 1}`],
    ["Depends on", planNeeds[item.id]],
  ],
});
const planNeeds = {
  learn: "Access to 200 closed cases",
  one: "Experts agree on the answers",
  two: "Release 1 beats the usual answer",
  terms: "Rules hold without a check",
  start: "Conversations with new gyms",
  care: "The earlier work in use",
};
const gates = [
  [
    "At least 6 in 10 questions are simple",
    "The plan stops at better statements",
  ],
  [
    "Repeat contacts fall, with no wrong payment",
    "Correct the guide before growing",
  ],
  ["30 days without a wrong answer", "A person keeps confirming"],
  [
    "Gyms explain the effect in their own words",
    "Only the statement guide stays",
  ],
];
export const gateHint = (index) => ({
  tone: "teal",
  kind: "Decision before spending more",
  title: ["Gate 1", "Gate 2", "Gate 3", "Gate 4"][index],
  rows: [
    ["Continue when", gates[index][0]],
    ["If not", gates[index][1]],
  ],
});
export const planNotes = {
  team: {
    tone: "teal",
    kind: "Capacity",
    title: "Six people, 40 weeks",
    text: "The same team does the three features, one after the other. Nothing runs in parallel except support for what is live.",
  },
  now: {
    tone: "teal",
    kind: "Expected in the first month",
    title: "Cheap improvements",
    rows: [
      ["Help page", "Partner support, 3 days"],
      ["Sorting by risk", "Partner support, 1 week"],
      ["Payment date message", "Account managers, 2 days"],
    ],
  },
};
export const cutHint = {
  tone: "warm",
  kind: "What never leaves the plan",
  title: "The safety work stays",
  list: [
    "The button to ask for a person",
    "The check of payment differences",
    "The comparison group",
  ],
};

// ---- Measures ---------------------------------------------------------------
const goal = (tone, title, formula, now, against) => ({
  tone,
  kind: "How it is measured",
  title,
  formula,
  rows: [
    ["Today", now],
    ["Can mislead when", against],
  ],
});
const statement = topic("statement");
export const goalHints = {
  "Repeat contacts": goal(
    "coral",
    "Repeat contacts",
    "Cases with a second contact ÷ all cases",
    `${count(statement.repeats)} of ${count(statement.cases)} cases`,
    "Partners give up",
  ),
  "Verified results": goal(
    "teal",
    "Verified results",
    "Cases the partner confirms ÷ all cases",
    percent(statement.verifiedRate, 1),
    "Only happy partners reply",
  ),
  "Active at week 12": goal(
    "warm",
    "Active at week 12",
    "Partners with weekly visits ÷ partners who joined",
    `${count(steps[3].reached)} of ${count(steps[0].reached)}`,
    "A month has fewer new gyms",
  ),
  "Minutes per case": goal(
    "deep",
    "Minutes per case",
    "Team minutes, repeats included ÷ cases",
    `${statement.minutesPerCase.toFixed(1)} minutes`,
    "Hard cases move to another team",
  ),
};
const warning = (title, limit, action) => ({
  tone: "warm",
  kind: "Early warning",
  title,
  rows: [
    ["Limit", limit],
    ["First action", action],
  ],
});
const response = (tone, title, text, owner) => ({
  tone,
  kind: "Agreed before the release",
  title,
  text,
  rows: [["Decided by", owner]],
});
export const measureHints = {
  wait: warning(
    "Longer wait for a person",
    "More than 8 hours",
    "Add people to the queue",
  ),
  channel: warning(
    "Another channel",
    "Same topic in 7 days",
    "Join both cases and read them",
  ),
  dispute: warning(
    "More disputes",
    "Above the comparison group",
    "Read the last 20 explanations",
  ),
  leave: warning(
    "Open and leave",
    "Under 10 seconds",
    "Call five partners who left",
  ),
  stop: response(
    "coral",
    "Stop",
    "All cases return to a person on the same day.",
    "Anyone on the team",
  ),
  pause: response(
    "warm",
    "Pause",
    "The group stays as it is. Nobody new enters.",
    "Product and support",
  ),
  expand: response(
    "teal",
    "Expand",
    "The next group is as large as the one before, not larger.",
    "Product, support and finance",
  ),
};

// ---- Analyst ----------------------------------------------------------------
export const laneHints = {
  "is-public": {
    tone: "warm",
    kind: "On this site",
    title: "The same question, the same answer",
    text: "Everything runs in the browser. When no rule matches, it says so and calculates nothing.",
  },
  "is-live": {
    tone: "gray",
    kind: "Optional, in the repository",
    title: "A real language model",
    text: "The server checks each request, limits the rounds and keeps the key. The browser never receives it.",
  },
  shows: {
    tone: "teal",
    kind: "Why it matters",
    title: "Evidence next to the text",
    text: "Anyone can compare the sentence with the numbers that the tool returned.",
  },
  cannot: {
    tone: "coral",
    kind: "By design",
    title: "No tool can do this",
    text: "The five tools only read and calculate. There is no function that writes, pays or sends.",
  },
};
const toolHint = (title, input, output, example) => ({
  tone: "teal",
  kind: "Read-only tool",
  title,
  rows: [
    ["Input", input],
    ["Returns", output],
  ],
  note: `Try: ${example}`,
});
export const toolHints = {
  get_support_overview: toolHint(
    "Support overview",
    "One topic or all",
    "Cases, repeats, hours and cost",
    "Which topic takes the most time?",
  ),
  get_partner_journey: toolHint(
    "Partner journey",
    "None",
    "Partners at each step",
    "Where do new partners stop?",
  ),
  score_partner_health: toolHint(
    "Partner health",
    "Cases and three shares",
    "Score, label and the parts",
    "What is the health of a partner with 20 cases?",
  ),
  simulate_program: toolHint(
    "Program simulation",
    "Reach, completion and retention",
    "Benefit, cost and payback",
    "What if completion is 40%?",
  ),
  rank_features: toolHint(
    "Feature ranking",
    "None",
    "Five features with every input",
    "Which feature comes first?",
  ),
};

// ---- Decision ---------------------------------------------------------------
const runTone = { cautious: "coral", base: "teal", strong: "gray" };
export const scenarioHint = (run) => ({
  tone: runTone[run.id],
  kind: "Scenario, 36 months",
  title: run.name,
  stats: [
    ["Return", signed(run.result.roi)],
    ["Net", money(run.result.net)],
  ],
  rows: [
    ["Simple questions solved", `${run.result.inputs.completion}%`],
    ["More partners staying", `${run.result.inputs.retention} points`],
    ["Lowest point", money(run.result.lowest)],
    [
      `Value today, ${Math.round(DISCOUNT * 100)}% a year`,
      money(run.result.npv),
    ],
  ],
});
export const monthHint = (month, runs) => ({
  tone: "teal",
  kind: "Cumulative result",
  title: `Month ${month}`,
  rows: runs.map((run) => [
    run.name,
    money(run.result.months[month - 1].cumulative),
  ]),
  note:
    month <= 5
      ? "The team is building. There is no benefit yet."
      : month <= 18
        ? "More partners start to use the guide each month."
        : "The guide reached its full number of partners.",
});
export const valueHint = {
  time: {
    tone: "teal",
    kind: "Base case, 36 months",
    title: "Team time",
    text: "Questions that the guide solves without a second contact.",
    rows: [
      ["Value", money(base.timeValue)],
      ["Cost of one hour", `$${HOURLY_COST}`],
    ],
  },
  kept: {
    tone: "warm",
    kind: "Base case, 36 months",
    title: "Partners who stay",
    text: "Gyms and studios that would leave without a clear answer.",
    rows: [
      ["Value", money(base.keptValue)],
      ["Value of a partner in a year", money(programDefaults.value)],
      ["More partners staying", `${programDefaults.retention} points`],
    ],
  },
};
const cautious = programEconomics(programScenarios.cautious.inputs);
export const askHints = [
  {
    tone: "teal",
    kind: "Request 1",
    title: "Two sprints of discovery",
    text: "Read 200 closed cases and decide how many could have a direct answer.",
    rows: [["Continue when", "At least 6 in 10 are simple"]],
  },
  {
    tone: "teal",
    kind: "Request 2",
    title: "Four sprints for release 1",
    text: "Drafted answers for half of the gyms, each confirmed by a person.",
    rows: [["Build budget, all releases", money(programDefaults.build)]],
  },
  {
    tone: "coral",
    kind: "Request 3",
    title: "One decision after sprint 6",
    text: "This is where the plan can stop without a large loss.",
    rows: [["Cautious case after 36 months", money(cautious.net)]],
  },
];
