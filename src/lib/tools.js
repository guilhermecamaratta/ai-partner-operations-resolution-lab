import { createToolkit, percentArg, schema } from "./toolkit.js";
import {
  WEEKS,
  healthScore,
  journeyTable,
  programDefaults,
  programEconomics,
  rankFeatures,
  select,
  summarize,
  topicTable,
  topics,
} from "./model.js";

const round = (n, digits = 3) =>
  n === null ? null : Number(n.toFixed(digits));

export const toolkit = createToolkit([
  {
    name: "get_support_overview",
    description:
      "Read synthetic support cases by topic: volume, repeat contacts, verified results and team hours, for all topics or for one topic.",
    parameters: schema({
      topic: {
        type: "string",
        enum: ["all", ...topics.map((topic) => topic.id)],
        description: "all, or one topic id",
      },
    }),
    run({ topic = "all" }) {
      const s = summarize(select({ topic }));
      const found = topics.find((item) => item.id === topic);
      return {
        provenance: `synthetic, ${WEEKS} weeks`,
        scope: found ? found.name : "All topics",
        cases: s.cases,
        partnersWithCases: s.partners,
        repeatContactRate: round(s.repeatRate),
        verifiedRate: round(s.verifiedRate),
        minutesPerCase: round(s.minutesPerCase, 1),
        teamHours: round(s.hours, 0),
        ...(found
          ? {}
          : {
              topics: topicTable().map((row) => ({
                topic: row.name,
                shareOfCases: round(row.caseShare),
                shareOfHours: round(row.hourShare),
                repeatContactRate: round(row.repeatRate),
              })),
            }),
      };
    },
  },
  {
    name: "get_partner_journey",
    description:
      "Read how many new synthetic partners reach each step, from joining to steady visits.",
    parameters: schema(),
    run: () => ({
      provenance: "synthetic cohort of new partners",
      steps: journeyTable().map((step) => ({
        step: step.name,
        partners: step.reached,
        shareOfAll: round(step.ofStart),
        shareOfPreviousStep: round(step.fromPrevious),
        lost: step.lost,
      })),
      cause: "not established by this data",
    }),
  },
  {
    name: "score_partner_health",
    description:
      "Calculate the partner health signal from complete cases and three percentages. Returns withheld when there is too little evidence.",
    parameters: schema(
      {
        complete_cases: {
          type: "number",
          minimum: 0,
          maximum: 1000,
          description: "Number of complete cases",
        },
        open_share: percentArg("Cases still open"),
        repeat_share: percentArg("Cases with a repeat contact"),
        late_share: percentArg("Cases closed late"),
      },
      ["complete_cases", "open_share", "repeat_share", "late_share"],
    ),
    run(args) {
      const r = healthScore({
        completeCases: args.complete_cases,
        openShare: args.open_share / 100,
        repeatShare: args.repeat_share / 100,
        lateShare: args.late_share / 100,
      });
      return {
        score: r.score ?? "withheld",
        label: r.label,
        reason: r.reason,
        weights: "open 45, repeat 30, late 25",
        use: "can bring help sooner, never remove access to a person",
      };
    },
  },
  {
    name: "simulate_program",
    description:
      "Calculate a 36-month scenario for the first feature from reach, verified completion and retention lift.",
    parameters: schema(
      {
        reach: percentArg("Partners who use the feature once fully available"),
        completion: percentArg(
          "Eligible questions solved without a second contact",
        ),
        retention_lift: {
          type: "number",
          minimum: 0,
          maximum: 10,
          description: "More partners who stay, in percentage points",
        },
      },
      ["reach", "completion", "retention_lift"],
    ),
    run(args) {
      const r = programEconomics({
        reach: args.reach,
        completion: args.completion,
        retention: args.retention_lift,
      });
      return {
        status: "illustrative scenario, not a forecast",
        benefit: round(r.benefit, 0),
        cost: round(r.cost, 0),
        net: round(r.net, 0),
        returnOnCost: round(r.roi),
        paybackMonth: r.payback ?? "not reached in 36 months",
        years: r.years.map((year) => ({
          year: year.year,
          benefit: round(year.benefit, 0),
          cost: round(year.cost, 0),
          cumulative: round(year.cumulative, 0),
        })),
      };
    },
  },
  {
    name: "rank_features",
    description:
      "Read the feature ranking: reach, impact, confidence, effort and the resulting score.",
    parameters: schema(),
    run: () => ({
      method: "reach x impact x confidence / effort",
      features: rankFeatures().map((f) => ({
        rank: f.rank,
        feature: f.name,
        reach: f.reach,
        impact: f.impact,
        confidence: f.confidence,
        sprints: f.effort,
        score: round(f.rice, 0),
      })),
    }),
  },
]);
export const programDefaultArgs = {
  reach: programDefaults.reach,
  completion: programDefaults.completion,
  retention_lift: programDefaults.retention,
};
