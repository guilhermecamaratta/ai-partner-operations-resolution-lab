// Synthetic support cases for a fictional corporate wellness marketplace, from a fixed seed.
// No partner, customer, company or support record here is real or adapted from a real one.
export const WEEKS = 26;
export const PARTNERS = 940;
export const NEW_PARTNERS = 620;

// share: part of all cases · repeat: chance of a second contact · minutes: team time per contact
export const topics = [
  {
    id: "statement",
    name: "Payment statement",
    example: "Why is this statement lower than last week?",
    share: 0.35,
    repeat: 0.33,
    minutes: 24,
    verified: 0.71,
  },
  {
    id: "terms",
    name: "Partner terms",
    example: "Can I change the price of my evening classes?",
    share: 0.21,
    repeat: 0.21,
    minutes: 34,
    verified: 0.76,
  },
  {
    id: "start",
    name: "Getting started",
    example: "What is missing before my first visit?",
    share: 0.19,
    repeat: 0.27,
    minutes: 19,
    verified: 0.69,
  },
  {
    id: "account",
    name: "Account details",
    example: "How do I update my opening hours?",
    share: 0.17,
    repeat: 0.08,
    minutes: 9,
    verified: 0.94,
  },
  {
    id: "mismatch",
    name: "Amount mismatch",
    example: "The amount received does not match my check-ins.",
    share: 0.08,
    repeat: 0.38,
    minutes: 47,
    verified: 0.63,
  },
];

export const segments = [
  { id: "solo", name: "Single location", share: 0.64 },
  { id: "team", name: "Local group", share: 0.27 },
  { id: "network", name: "Gym network", share: 0.09 },
];

// Chance that a new partner reaches each step, given the step before.
export const journeySteps = [
  { id: "joined", name: "Join", detail: "Profile approved" },
  { id: "visit", name: "First visit", detail: "Within 14 days", rate: 0.81 },
  {
    id: "paid",
    name: "First payment",
    detail: "Received and understood",
    rate: 0.74,
  },
  {
    id: "active",
    name: "Weeks 5 to 12",
    detail: "At least one visit a week",
    rate: 0.83,
  },
  {
    id: "steady",
    name: "Steady visits",
    detail: "Still active at week 26",
    rate: 0.93,
  },
];

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 16), 0x21f0aaad);
    t = Math.imul(t ^ (t >>> 15), 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
}
const pick = (random, list) => {
  let at = random();
  for (const item of list) if ((at -= item.share) < 0) return item;
  return list.at(-1);
};

export function createDataset() {
  const random = seeded(61283);
  const partners = Array.from({ length: PARTNERS }, (_, index) => ({
    id: index + 1,
    segment: pick(random, segments).id,
    weight: 0.4 + random() * 1.2,
  }));
  const cases = [];
  for (const partner of partners)
    for (let week = 1; week <= WEEKS; week += 1) {
      if (random() >= 0.215 * partner.weight) continue;
      const topic = pick(random, topics);
      let contacts = 1;
      while (contacts < 4 && random() < topic.repeat) contacts += 1;
      cases.push({
        partner: partner.id,
        segment: partner.segment,
        topic: topic.id,
        week,
        contacts,
        minutes: Math.round(contacts * topic.minutes * (0.7 + random() * 0.6)),
        verified: random() < topic.verified - (contacts - 1) * 0.06,
      });
    }
  const journey = Array.from({ length: NEW_PARTNERS }, () => {
    let reached = 0;
    while (
      reached + 1 < journeySteps.length &&
      random() < journeySteps[reached + 1].rate
    )
      reached += 1;
    return reached;
  });
  return { partners, cases, journey };
}
