export const example = {
  tool: "get_support_overview",
  args: { topic: "statement" },
  limited: "simulate_program",
  limitedArgs: { reach: 60, completion: 40, retention_lift: 1.6 },
  limitedKey: "reach",
  questions: [
    "What if reach is 60% and completion is 40%?",
    "What if reach is 90% and completion is 40%?",
  ],
  parsed: { reach: 60, completion: 40, retention_lift: 1.6 },
  action: "Change the terms for Mateo",
};
