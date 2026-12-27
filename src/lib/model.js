import {
  NEW_PARTNERS,
  PARTNERS,
  WEEKS,
  createDataset,
  journeySteps,
  segments,
  topics,
} from "../data/dataset.js";

export { NEW_PARTNERS, PARTNERS, WEEKS, segments, topics };
export const { cases, journey } = createDataset();
export const HOURLY_COST = 36;

export const count = (n) => Math.round(n).toLocaleString("en-US");
export const percent = (n, digits = 0) => `${(n * 100).toFixed(digits)}%`;
export const money = (n) => {
  const size = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (size >= 999_500) return `${sign}$${(size / 1e6).toFixed(2)}M`;
  if (size >= 9_950) return `${sign}$${Math.round(size / 1000)}k`;
  return `${sign}$${Math.round(size).toLocaleString("en-US")}`;
};
const share = (part, whole) => (whole ? part / whole : 0);
const sum = (list, key) => list.reduce((total, item) => total + item[key], 0);
function within(value, low, high, name) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < low ||
    value > high
  )
    throw new RangeError(`${name} must be between ${low} and ${high}.`);
  return value;
}

export function summarize(list = cases) {
  const repeats = list.filter((item) => item.contacts > 1).length;
  const minutes = sum(list, "minutes");
  return {
    cases: list.length,
    partners: new Set(list.map((item) => item.partner)).size,
    repeats,
    repeatRate: share(repeats, list.length),
    verifiedRate: share(
      list.filter((item) => item.verified).length,
      list.length,
    ),
    hours: minutes / 60,
    minutesPerCase: share(minutes, list.length),
    cost: (minutes / 60) * HOURLY_COST,
  };
}
export const select = ({
  topic = "all",
  segment = "all",
  from = 1,
  to = WEEKS,
} = {}) =>
  cases.filter(
    (item) =>
      (topic === "all" || item.topic === topic) &&
      (segment === "all" || item.segment === segment) &&
      item.week >= from &&
      item.week <= to,
  );

export function topicTable(filter = {}) {
  const all = summarize(select(filter));
  return topics
    .map((topic) => {
      const s = summarize(select({ ...filter, topic: topic.id }));
      return {
        ...topic,
        ...s,
        caseShare: share(s.cases, all.cases),
        hourShare: share(s.hours, all.hours),
      };
    })
    .sort((a, b) => b.hours - a.hours);
}

export function journeyTable() {
  return journeySteps.map((step, index) => {
    const reached = journey.filter((value) => value >= index).length;
    const before = index
      ? journey.filter((value) => value >= index - 1).length
      : reached;
    return {
      ...step,
      reached,
      ofStart: reached / NEW_PARTNERS,
      fromPrevious: share(reached, before),
      lost: before - reached,
    };
  });
}

// Partner health: three operational signals, always explained, never a verdict.
export const HEALTH_WEIGHTS = { open: 0.45, repeat: 0.3, late: 0.25 };
export const MIN_CASES = 10;
export function healthScore({
  completeCases,
  openShare,
  repeatShare,
  lateShare,
  fresh = true,
}) {
  within(completeCases, 0, 100000, "Complete cases");
  within(openShare, 0, 1, "Open share");
  within(repeatShare, 0, 1, "Repeat share");
  within(lateShare, 0, 1, "Late share");
  if (!fresh)
    return {
      score: null,
      label: "Withheld",
      reason: "Records are out of date",
    };
  if (completeCases < MIN_CASES)
    return {
      score: null,
      label: "Withheld",
      reason: `Fewer than ${MIN_CASES} complete cases`,
    };
  const loss =
    HEALTH_WEIGHTS.open * openShare +
    HEALTH_WEIGHTS.repeat * repeatShare +
    HEALTH_WEIGHTS.late * lateShare;
  const score = Math.round(100 * (1 - loss));
  return {
    score,
    label: score >= 80 ? "Steady" : score >= 60 ? "Watch" : "Needs care",
    reason: "Enough complete, recent cases",
  };
}

// Five fictional partners, one for each path of the prototype.
export const profiles = [
  {
    id: "routine",
    name: "Mateo",
    business: "Harbor Climbing Gym",
    segment: "Single location",
    size: "2 instructors",
    title: "Routine question",
    hint: "Clear records, simple answer",
    topic: "statement",
    question:
      "My statement is lower than last week. Can you explain what changed?",
    completeCases: 23,
    openShare: 0.04,
    repeatShare: 0.13,
    lateShare: 0.09,
    fresh: true,
    authorized: true,
    mismatch: false,
    isNew: false,
    lines: [
      ["84 check-ins confirmed", "$420"],
      ["30 check-ins moved to next week", "−$150"],
      ["Platform fee", "−$42"],
      ["Paid on Friday", "$228"],
    ],
    answer:
      "30 check-ins came after the weekly cut-off, so their $150 moves to the next statement. The fee follows the terms you accepted.",
    policy: "Weekly cut-off rule, version 4",
  },
  {
    id: "recurring",
    name: "Inês",
    business: "Bright Water Swim School",
    segment: "Local group",
    size: "3 pools",
    title: "Repeated question",
    hint: "Third contact on one topic",
    topic: "statement",
    question:
      "This is the third time I ask. Why does my fee change every week?",
    completeCases: 18,
    openShare: 0.39,
    repeatShare: 0.61,
    lateShare: 0.33,
    fresh: true,
    authorized: true,
    mismatch: false,
    isNew: false,
    lines: [
      ["248 check-ins confirmed", "$1,240"],
      ["Platform fee, two price bands", "−$136"],
      ["Paid on Friday", "$1,104"],
    ],
    answer:
      "The fee follows two price bands, and the mix of classes changes every week. A person can go through the last four statements with you.",
    policy: "Fee bands, version 2",
  },
  {
    id: "mismatch",
    name: "Tomás",
    business: "Corner Boxing Room",
    segment: "Single location",
    size: "1 instructor",
    title: "Amount mismatch",
    hint: "The records do not agree",
    topic: "mismatch",
    question:
      "My check-ins add up to $310, but I received $190. What happened?",
    completeCases: 31,
    openShare: 0.03,
    repeatShare: 0.1,
    lateShare: 0.06,
    fresh: true,
    authorized: true,
    mismatch: true,
    isNew: false,
    lines: [
      ["Check-ins in the partner's system", "$310"],
      ["Recorded as paid", "$190"],
      ["Difference not explained", "$120"],
    ],
    answer:
      "The two records do not agree. A payment specialist has to check them before anyone explains the difference.",
    policy: "Payment differences, version 3",
  },
  {
    id: "stale",
    name: "Priya",
    business: "Greenline Fitness",
    segment: "Gym network",
    size: "14 gyms, 4 cities",
    title: "Outdated records",
    hint: "Last update 71 days ago",
    topic: "terms",
    question: "Do the weekend prices for the north region still apply?",
    completeCases: 42,
    openShare: 0.12,
    repeatShare: 0.21,
    lateShare: 0.14,
    fresh: false,
    authorized: true,
    mismatch: false,
    isNew: false,
    lines: [
      ["Weekend price on file", "$9 a visit"],
      ["Last confirmed", "71 days ago"],
      ["Limit for reuse", "30 days"],
    ],
    answer:
      "The price on file is too old to rely on. An account manager confirms the current terms first.",
    policy: "Record age limit, version 1",
  },
  {
    id: "new",
    name: "Lena",
    business: "Lena Dance Loft",
    segment: "Single location",
    size: "1 instructor",
    title: "New partner",
    hint: "Only two past cases",
    topic: "start",
    question: "I had my first check-ins. When do I get paid?",
    completeCases: 2,
    openShare: 0,
    repeatShare: 0,
    lateShare: 0,
    fresh: true,
    authorized: true,
    mismatch: false,
    isNew: true,
    lines: [
      ["First 20 check-ins", "$160"],
      ["Weekly cut-off", "Sunday"],
      ["First payment", "Next Friday"],
    ],
    answer:
      "Your first week closes on Sunday, and the payment leaves next Friday. You can follow it on this page.",
    policy: "First payment guide, version 5",
  },
];

// The order protects access and money first. The score can only bring help sooner.
export function routeCase(partner, { askedForPerson = false } = {}) {
  const health = healthScore(partner);
  const answer = (id, title, owner, why) => ({ id, title, owner, why, health });
  if (!partner.authorized)
    return answer(
      "verify",
      "Check who is asking",
      "Account team",
      "Access is not confirmed",
    );
  if (partner.mismatch)
    return answer(
      "specialist",
      "Payment specialist",
      "Payments team",
      "Two payment records do not agree",
    );
  if (!partner.fresh)
    return answer(
      "verify",
      "Confirm the records first",
      "Account manager",
      "The records are older than 30 days",
    );
  if (askedForPerson)
    return answer(
      "person",
      "A person with the full context",
      "Partner support",
      "The partner asked for a person",
    );
  if (partner.isNew)
    return answer(
      "assisted",
      "Guided answer with a check-in",
      "Partner support",
      "New partners get a follow-up from a person",
    );
  if (health.score !== null && health.score < 80)
    return answer(
      "person",
      "A person with the full context",
      "Partner support",
      "The same friction keeps coming back",
    );
  return answer(
    "assisted",
    "Guided answer",
    "Partner support",
    "Approved answer, recent records, low risk",
  );
}

const features = [
  {
    id: "statement",
    name: "Statement guide",
    topic: "statement",
    goals: ["Payment trust", "Self-service"],
    impact: 2,
    confidence: 0.8,
    effort: 4,
    note: "Explains each payment line, with a person one step away",
  },
  {
    id: "terms",
    name: "Term updates",
    topic: "terms",
    goals: ["Self-service"],
    impact: 2,
    confidence: 0.6,
    effort: 5,
    note: "Simple changes, with the effect shown before saving",
  },
  {
    id: "start",
    name: "First eight weeks",
    topic: "start",
    goals: ["Early activity"],
    impact: 3,
    confidence: 0.5,
    effort: 6,
    note: "One next step at a time for new partners",
  },
  {
    id: "account",
    name: "Account self-edit",
    topic: "account",
    goals: ["Self-service"],
    impact: 0.5,
    confidence: 0.9,
    effort: 2,
    note: "Useful, but these cases are already short",
  },
  {
    id: "chat",
    name: "Open chat assistant",
    topic: "all",
    goals: ["Self-service"],
    impact: 1,
    confidence: 0.25,
    effort: 9,
    note: "Broad reach, no evidence yet that it is safe",
  },
];
export function rankFeatures() {
  return features
    .map((feature) => {
      const reach = summarize(
        select({ topic: feature.topic, from: WEEKS - 12 }),
      ).partners;
      return {
        ...feature,
        reach,
        rice: (reach * feature.impact * feature.confidence) / feature.effort,
      };
    })
    .sort((a, b) => b.rice - a.rice)
    .map((feature, index) => ({ ...feature, rank: index + 1 }));
}

export const programDefaults = {
  partners: 6400,
  reach: 78,
  completion: 52,
  retention: 1.6,
  value: 540,
  build: 130000,
  run: 3400,
};
export const programScenarios = {
  cautious: { name: "Cautious", inputs: { completion: 30, retention: 0.4 } },
  base: { name: "Base", inputs: {} },
  strong: { name: "Strong", inputs: { completion: 62, retention: 2.6 } },
};
const CASES_PER_PARTNER = 2.6;
export const DISCOUNT = 0.14;
const ramp = (month) => (month <= 5 ? 0 : month <= 18 ? (month - 5) / 13 : 1);

// 36 months. Benefits are support time avoided plus the value of partners who stay.
export function programEconomics(input = {}) {
  const s = { ...programDefaults, ...input };
  within(s.partners, 100, 100000, "Partners");
  within(s.reach, 0, 100, "Reach");
  within(s.completion, 0, 100, "Completion");
  within(s.retention, 0, 10, "Retention lift");
  within(s.value, 0, 10000, "Value per partner");
  within(s.build, 0, 5000000, "Build cost");
  within(s.run, 0, 200000, "Run cost");
  const minutes = summarize(select({ topic: "statement" })).minutesPerCase;
  let cumulative = 0;
  let discounted = 0;
  const months = Array.from({ length: 36 }, (_, index) => {
    const month = index + 1;
    const active = (s.reach / 100) * ramp(month);
    const solved =
      (s.partners * CASES_PER_PARTNER * active * (s.completion / 100)) / 12;
    const time = solved * (minutes / 60) * HOURLY_COST;
    const kept = (s.partners * active * (s.retention / 100) * s.value) / 12;
    const cost = (month <= 12 ? s.build / 12 : 0) + (month > 5 ? s.run : 0);
    const net = time + kept - cost;
    cumulative += net;
    discounted += net / (1 + DISCOUNT) ** (month / 12);
    return {
      month,
      solved,
      time,
      kept,
      benefit: time + kept,
      cost,
      net,
      cumulative,
    };
  });
  const benefit = sum(months, "benefit");
  const cost = sum(months, "cost");
  const lowest = Math.min(...months.map((item) => item.cumulative));
  const payback = months.find(
    (item, index) =>
      item.cumulative >= 0 &&
      months.slice(index).every((later) => later.cumulative >= 0),
  );
  return {
    inputs: s,
    months,
    years: [0, 1, 2].map((year) => {
      const part = months.slice(year * 12, year * 12 + 12);
      return {
        year: year + 1,
        benefit: sum(part, "benefit"),
        cost: sum(part, "cost"),
        net: sum(part, "net"),
        cumulative: part.at(-1).cumulative,
      };
    }),
    benefit,
    cost,
    net: benefit - cost,
    roi: cost ? (benefit - cost) / cost : null,
    npv: discounted,
    payback: payback?.month ?? null,
    lowest,
    timeValue: sum(months, "time"),
    keptValue: sum(months, "kept"),
  };
}

// Seven in ten statement questions are simple enough for a guided answer (assumption).
export const ELIGIBLE =
  Math.round(
    0.7 * (select({ topic: "statement" }).length / cases.length) * 100,
  ) / 100;
export const capacityDefaults = {
  weekly: Math.round(cases.length / WEEKS),
  minutes: 34,
  people: 4,
  focus: 28,
  reach: 0,
  completion: 52,
};
export function capacityPlan(input = {}) {
  const s = { ...capacityDefaults, ...input };
  within(s.weekly, 0, 5000, "Weekly cases");
  within(s.minutes, 1, 240, "Minutes");
  within(s.people, 1, 200, "People");
  within(s.focus, 5, 40, "Focus hours");
  within(s.reach, 0, 100, "Reach");
  within(s.completion, 0, 100, "Completion");
  const removed = s.weekly * ELIGIBLE * (s.reach / 100) * (s.completion / 100);
  const needed = ((s.weekly - removed) * s.minutes) / 60;
  const available = s.people * s.focus;
  const weeklyGap = ((needed - available) * 60) / s.minutes;
  return {
    removed,
    needed,
    available,
    use: needed / available,
    queueAfter12: Math.max(0, weeklyGap * 12),
    status:
      needed > available
        ? "Queue grows"
        : needed / available > 0.85
          ? "Tight"
          : "Healthy",
  };
}

export const pilotDefaults = {
  partners: 420,
  control: 33,
  treated: 24,
  wrongPayments: 0,
  personWait: 6,
};
// Compares repeat contacts in two groups of equal size. Safety limits come first.
export function pilotGate(input = {}) {
  const s = { ...pilotDefaults, ...input };
  within(s.partners, 20, 5000, "Partners");
  within(s.control, 0, 100, "Comparison repeat rate");
  within(s.treated, 0, 100, "Pilot repeat rate");
  within(s.wrongPayments, 0, 100, "Wrong explanations");
  within(s.personWait, 0, 200, "Wait for a person");
  const a = s.control / 100;
  const b = s.treated / 100;
  const drop = a - b;
  const error = Math.sqrt((a * (1 - a) + b * (1 - b)) / s.partners);
  const low = drop - 1.96 * error;
  const high = drop + 1.96 * error;
  const unsafe =
    s.wrongPayments > 0
      ? "A payment was explained wrongly"
      : s.personWait > 8
        ? "Partners wait too long for a person"
        : null;
  const verdict = unsafe
    ? "Stop"
    : low > 0
      ? "Expand"
      : high < 0
        ? "Stop"
        : "Keep testing";
  const reason =
    unsafe ??
    (low > 0
      ? "The whole range shows fewer repeat contacts"
      : high < 0
        ? "Repeat contacts went up"
        : "The range still includes no change");
  return { drop, low, high, verdict, reason, unsafe: Boolean(unsafe) };
}

export const plan = [
  {
    id: "learn",
    name: "Discovery",
    from: 1,
    to: 2,
    tone: "warm",
    detail: "Read cases, talk to partners",
  },
  {
    id: "one",
    name: "Statement guide, release 1",
    from: 3,
    to: 6,
    tone: "deep",
    detail: "Draft answers, a person confirms",
  },
  {
    id: "two",
    name: "Statement guide, release 2",
    from: 7,
    to: 9,
    tone: "teal",
    detail: "Rules answer simple questions",
  },
  {
    id: "terms",
    name: "Term updates, first slice",
    from: 10,
    to: 14,
    tone: "deep",
    detail: "One change type, effect shown first",
  },
  {
    id: "start",
    name: "First eight weeks, pilot",
    from: 15,
    to: 19,
    tone: "teal",
    detail: "One group of new partners",
  },
  {
    id: "care",
    name: "Reliability",
    from: 20,
    to: 20,
    tone: "warm",
    detail: "Alerts and clean-up",
  },
];
export const PLAN_SPRINTS = 20;
