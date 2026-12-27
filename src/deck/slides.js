import {
  WEEKS,
  count,
  journeyTable,
  money,
  percent,
  programEconomics,
  programScenarios,
  rankFeatures,
  summarize,
  topicTable,
} from "../lib/model.js";

const all = summarize();
const statement = topicTable().find((topic) => topic.id === "statement");
const steps = journeyTable();
const ranking = rankFeatures();
const base = programEconomics();
const cautious = programEconomics(programScenarios.cautious.inputs);
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(0)}%`;

export const groups = [
  "Vision",
  "Priorities",
  "First feature",
  "Delivery",
  "Measures",
  "Decision",
];

export const sources = {
  cases: {
    kind: "Synthetic data",
    title: "Support cases",
    text: `${count(all.cases)} generated cases over ${WEEKS} weeks, from a fixed seed. Five topics, three types of gym and studio.`,
    limit:
      "The figures describe the generated data only. They are not an industry reference.",
  },
  journey: {
    kind: "Synthetic data",
    title: "New partner cohort",
    text: "620 generated partners, each with the last step reached in the first 26 weeks.",
    limit: "It shows where partners stop. It cannot show why.",
  },
  rules: {
    kind: "Product rule",
    title: "Routing order",
    text: "Access, payment differences and record age are checked before any score. The score can bring help sooner and never takes it away.",
    limit:
      "A design for this study. A real operation would need its own policies and owners.",
  },
  ranking: {
    kind: "Calculation",
    title: "Feature ranking",
    text: "Reach comes from the synthetic cases of one quarter. Impact, confidence and effort are judgments.",
    limit:
      "Two features are almost tied, so the order can change with new evidence.",
  },
  program: {
    kind: "Assumption",
    title: "Program economics",
    text: "36 months, 6,400 partners, 2.6 simple statement questions each per year, $36 per team hour.",
    limit:
      "Reach, completion and retention lift are inputs, not measured effects.",
  },
  analyst: {
    kind: "Implementation",
    title: "AI analyst",
    text: "Five read-only tools shared by the guided browser version and the optional local backend.",
    limit:
      "The public site never calls an AI model. The live mode needs the operator's own key.",
  },
};

const list = [
  {
    slug: "vision",
    group: "Vision",
    minutes: 1,
    title: "Faster answers for gyms and studios",
    sources: ["rules"],
    points: [
      "The platform connects companies, their employees, and gyms and studios. This study is about the gyms and studios, called partners.",
      "Partners get a clear answer when the question is simple and the records agree.",
      "A person takes over when money, access or doubt is involved.",
      "Rules choose the path first. AI may help later, only if it improves results.",
    ],
    notes:
      "Open with the business. Companies pay for the benefit, employees use it, and gyms and studios receive the visits. The product is a workspace where a gym always knows what happens next and who is responsible.",
  },
  {
    slug: "journey",
    group: "Vision",
    minutes: 1.5,
    title: "New gyms and studios stop at two points, both in the first weeks",
    sources: ["journey", "cases"],
    points: [
      `Only ${percent(steps[4].ofStart)} of new partners reach steady visits.`,
      `${steps[1].lost} stop before the first visit and ${steps[2].lost} before a first payment they understand.`,
      "After week 5, most partners stay.",
    ],
    notes:
      "Mateo is a fictional partner. His story follows the steps of the synthetic cohort. Point at the two marked steps and then at the three moments below.",
  },
  {
    slug: "diagnosis",
    group: "Vision",
    minutes: 1.5,
    title: "Easy questions and serious ones wait in the same line",
    sources: ["cases"],
    points: [
      `Payment statements take ${percent(statement.hourShare)} of team hours.`,
      `${percent(all.repeatRate)} of all cases need a second contact.`,
      "The likely cause is one route for everything. That is a hypothesis with a clear test.",
    ],
    notes:
      "Separate what the data shows from what I believe. The last column says how each belief would be checked.",
  },
  {
    slug: "paths",
    group: "Vision",
    minutes: 1,
    title: "Three ways to get an answer, chosen by risk and not by cost",
    sources: ["rules"],
    points: [
      "Simple and low risk: the partner gets the answer directly.",
      "Clear but sensitive: the answer is drafted and a person confirms it.",
      "Money, access or doubt: a named person takes the case with the full history.",
    ],
    notes:
      "The person is never hidden. The button to ask for one is visible in every path.",
  },
  {
    slug: "core",
    group: "Priorities",
    minutes: 1,
    title: "Write the routing rules once, then use them in three features",
    sources: ["rules", "ranking"],
    points: [
      "The rules are built inside the first feature, not as a separate platform.",
      "Term updates and the new partner guide use the same rules.",
      "Each feature still has to prove its own value.",
    ],
    notes:
      "This avoids a long platform project with nothing for partners to use.",
  },
  {
    slug: "ranking",
    group: "Priorities",
    minutes: 1.5,
    title: "Statement guide comes first. The next two are almost tied",
    sources: ["ranking"],
    points: [
      `${ranking[0].name} scores ${ranking[0].rice.toFixed(0)}, more than twice the second place.`,
      `${ranking[1].name} (${ranking[1].rice.toFixed(0)}) and ${ranking[2].name.toLowerCase()} (${ranking[2].rice.toFixed(0)}) need better evidence before the order is final.`,
      "An open chat assistant reaches many partners, but there is little evidence that it is safe.",
    ],
    notes:
      "The score starts the conversation. It does not close it. Explain why term updates go before the new partner guide: they reuse more of the first build.",
  },
  {
    slug: "feature",
    group: "First feature",
    minutes: 1.5,
    title:
      "Statement guide explains each payment line and keeps a person close",
    sources: ["rules", "cases"],
    points: [
      "The partner sees what changed, why, and what happens next.",
      "The operator sees the evidence, the policy used and the health signal.",
      "The signal is withheld when there are fewer than 10 complete cases or the records are old.",
    ],
    notes:
      "Use the prototype to show the five situations. The health signal is explained line by line and never blocks help.",
  },
  {
    slug: "releases",
    group: "First feature",
    minutes: 1.5,
    title: "Every release has to earn the next one",
    sources: ["rules"],
    points: [
      "Release 1 drafts the answer and a person confirms every one.",
      "Release 2 lets rules answer simple questions, in limited groups.",
      "A prediction model is tested only in the background, and only stays if it beats the rules.",
    ],
    notes:
      "Name the evidence for each gate before the work starts, so nobody moves the line later.",
  },
  {
    slug: "plan",
    group: "Delivery",
    minutes: 1.5,
    title: "Twenty sprints, with a gate before each expansion",
    sources: ["ranking"],
    points: [
      "Two sprints of discovery, seven for the statement guide, five for term updates, five for new partners and one for reliability.",
      "If capacity drops, the last items wait and the safety work stays.",
      "Some improvements need no engineering and can start now.",
    ],
    notes:
      "Talk about what leaves the plan first. It shows the order is a choice, not a wish list.",
  },
  {
    slug: "measures",
    group: "Measures",
    minutes: 1.5,
    title: "Four goals, and the warnings that show up before partners leave",
    sources: ["cases", "journey"],
    points: [
      "Fewer repeat contacts, more verified results, more new partners active at week 12 and lower cost per solved case.",
      "All targets are proposals and need a comparison group.",
      "A fall in contacts is not a success if partners simply gave up.",
    ],
    notes:
      "Repeat the last point. A quiet inbox can mean a solved problem or a lost partner.",
  },
  {
    slug: "ai-analyst",
    group: "Measures",
    minutes: 1,
    title: "The analyst calculates and explains. It cannot act for a partner",
    sources: ["analyst"],
    points: [
      "The public site uses fixed rules and never calls an AI model.",
      "The optional local version uses a real model with the same five read-only tools.",
      "Every answer shows the tools used and their results.",
    ],
    notes:
      "Be explicit about the difference between the public demonstration and the optional live mode.",
  },
  {
    slug: "decision",
    group: "Decision",
    minutes: 1.5,
    title: `The base case returns ${signed(base.roi)}. The cautious one loses money`,
    sources: ["program"],
    points: [
      `Base case: ${money(base.benefit)} of benefit, ${money(base.cost)} of cost, money back in month ${base.payback}.`,
      `Cautious case: ${signed(cautious.roi)} after 36 months.`,
      "So the request is for discovery and release 1 only.",
    ],
    notes:
      "Do not hide the cautious case. It is the reason to fund one step at a time.",
  },
];
export const slides = list.map((slide, index) => ({
  ...slide,
  number: index + 1,
}));
export const totalMinutes = slides.reduce(
  (sum, slide) => sum + slide.minutes,
  0,
);
export const minutesLabel = (value) =>
  value % 1
    ? `${Math.floor(value) ? `${Math.floor(value)} min ` : ""}30 s`
    : `${value} min`;
