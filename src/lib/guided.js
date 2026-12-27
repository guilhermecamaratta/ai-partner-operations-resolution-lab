import { createGuide, readPercents } from "./guided-core.js";
import { count, money, percent, topics } from "./model.js";
import { programDefaultArgs, toolkit } from "./tools.js";

const names = {
  statement: /statement|payout|payment line|settle/i,
  terms: /\bterms?\b|contract|price change/i,
  mismatch: /mismatch|wrong amount|difference/i,
  start: /getting started|onboard|new partner/i,
  account: /account/i,
};
const findTopic = (question) =>
  Object.keys(names).find((id) => names[id].test(question)) ?? "all";
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(0)}%`;

const intents = [
  {
    topic: "Program scenario",
    match: [
      /scenario|simulat|calculate|what if|payback|pay back|return|roi|invest/i,
      /reach|completion|solved|retention|lift/i,
      /\d\s*(?:%|percent)/i,
    ],
    plan(question) {
      const given = readPercents(question, {
        reach: ["reach", "use"],
        completion: ["completion", "solve"],
      });
      const lift = Number(
        question.match(/(\d+(?:\.\d+)?)\s*(?:pp|points?)/i)?.[1],
      );
      return [
        {
          name: "simulate_program",
          args: {
            ...programDefaultArgs,
            ...given,
            ...(lift >= 0 && lift <= 10 ? { retention_lift: lift } : {}),
          },
        },
      ];
    },
    explain: (r, a) =>
      `With ${a.reach}% reach, ${a.completion}% of eligible questions solved and ${a.retention_lift} points more partners staying, the first feature returns ${signed(r.returnOnCost)} over 36 months. Benefit is ${money(r.benefit)} against a cost of ${money(r.cost)}. ${typeof r.paybackMonth === "number" ? `The money comes back in month ${r.paybackMonth}.` : "The money does not come back in 36 months."} These inputs are assumptions. A pilot would have to confirm them.`,
  },
  {
    topic: "Partner journey",
    match: [
      /journey|funnel|step|lose|lost|leave|churn/i,
      /new partner|join|first visit|check-in|first payment|week/i,
      /where|why|when/i,
    ],
    plan: () => [{ name: "get_partner_journey" }],
    explain(r) {
      const drops = r.steps.slice(1).sort((a, b) => b.lost - a.lost);
      const last = r.steps.at(-1);
      return `Of ${count(r.steps[0].partners)} new partners, ${count(last.partners)} reach steady visits (${percent(last.shareOfAll)}). The largest losses are at "${drops[0].step}" (${drops[0].lost} partners) and "${drops[1].step}" (${drops[1].lost} partners). The data shows where partners stop. It does not show why, so interviews come before any build.`;
    },
  },
  {
    topic: "Partner health",
    match: [
      /health|score|signal/i,
      /open|repeat|late|unresolved/i,
      /withh[eo]ld|gauge|watch/i,
    ],
    plan(question) {
      const given = readPercents(question, {
        open_share: ["open", "unresolved"],
        repeat_share: ["repeat"],
        late_share: ["late"],
      });
      const cases = Number(
        question.match(/(\d+)\s*(?:complete |past |closed )?cases/i)?.[1],
      );
      return [
        {
          name: "score_partner_health",
          args: {
            complete_cases: cases >= 0 && cases <= 1000 ? cases : 20,
            open_share: 20,
            repeat_share: 30,
            late_share: 15,
            ...given,
          },
        },
      ];
    },
    explain: (r, a) =>
      `${typeof r.score === "number" ? `The signal is ${r.score} out of 100, which reads as "${r.label}".` : `The signal is withheld. ${r.reason}.`} It used ${a.complete_cases} complete cases, ${a.open_share}% still open, ${a.repeat_share}% with a repeat contact and ${a.late_share}% closed late. It is an operational signal. It can bring help sooner and never blocks access to a person.`,
  },
  {
    topic: "Feature ranking",
    match: [
      /feature|priorit|rank|rice|roadmap/i,
      /first|next|start|should we|build|recommend/i,
      /effort|sprint|reach/i,
    ],
    plan: () => [{ name: "rank_features" }],
    explain(r) {
      const [a, b, c] = r.features;
      const last = r.features.at(-1);
      return `"${a.feature}" comes first with a score of ${a.score}: it reaches ${count(a.reach)} partners a quarter and takes ${a.sprints} sprints. "${b.feature}" (${b.score}) and "${c.feature}" (${c.score}) are almost tied, so evidence should decide their order. "${last.feature}" comes last because its confidence is only ${percent(last.confidence)}.`;
    },
  },
  {
    topic: "Support overview",
    match: [
      /support|case|contact|topic|question/i,
      /overview|summary|data show|how many|most|time|hours|repeat/i,
      /statement|terms?\b|mismatch|getting started|account/i,
    ],
    plan: (question) => [
      { name: "get_support_overview", args: { topic: findTopic(question) } },
    ],
    explain(r) {
      const lead = `${r.scope}: ${count(r.cases)} synthetic cases in 26 weeks took ${count(r.teamHours)} team hours. ${percent(r.repeatContactRate)} needed a second contact and ${percent(r.verifiedRate)} ended with a verified result.`;
      if (!r.topics)
        return `${lead} Each case takes ${r.minutesPerCase} minutes on average, repeats included.`;
      const top = r.topics[0];
      return `${lead} ${top.topic} questions lead the work, with ${percent(top.shareOfCases)} of cases and ${percent(top.shareOfHours)} of team hours.`;
    },
  },
];

export const suggestions = [
  "What do the support cases show?",
  "Where do we lose new partners?",
  "What if reach is 60% and completion is 40%?",
  "What is the health score with 14 cases, 30% open and 45% repeat?",
  "Which feature should we build first?",
];
export const topicCount = topics.length;
export const guide = createGuide({
  intents,
  toolkit,
  boundary:
    "The analyst is read-only: it cannot change terms, move money, contact partners or close cases.",
  topics: [
    "support cases by topic",
    "the partner journey",
    "partner health",
    "program scenarios",
    "feature ranking",
  ],
});
