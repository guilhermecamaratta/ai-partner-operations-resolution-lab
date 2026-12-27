import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as hints from "../src/deck/hints.js";
import {
  journeyTable,
  plan,
  profiles,
  programEconomics,
  programScenarios,
  rankFeatures,
} from "../src/lib/model.js";

const cards = [];
const isCard = (value) =>
  value && typeof value === "object" && typeof value.title === "string";
const collect = (value) => {
  if (isCard(value)) cards.push(value);
  else if (value && typeof value === "object")
    Object.values(value).forEach(collect);
};
Object.values(hints).forEach(collect);
const runs = Object.entries(programScenarios).map(([id, scenario]) => ({
  id,
  ...scenario,
  result: programEconomics(scenario.inputs),
}));
journeyTable().forEach((step) => cards.push(hints.journeyHint(step)));
rankFeatures().forEach((item) => cards.push(hints.rankHint(item)));
profiles.forEach((partner) => cards.push(hints.healthHint(partner)));
plan.forEach((item) => cards.push(hints.sprintHint(item)));
runs.forEach((run) => cards.push(hints.scenarioHint(run)));
for (const gate of [0, 1, 2, 3]) cards.push(hints.gateHint(gate));
for (let month = 1; month <= 36; month += 1)
  cards.push(hints.monthHint(month, runs));

test("every detail card has a title, a content and a known color", () => {
  assert.ok(cards.length >= 120, `${cards.length} cards`);
  for (const card of cards) {
    assert.ok(card.title.length > 2);
    assert.match(card.tone, /^[a-z]+$/, card.title);
    assert.ok(
      ["text", "stats", "rows", "list", "bars", "formula"].some(
        (key) => card[key],
      ),
      card.title,
    );
  }
});

test("detail cards never show a broken number", () => {
  for (const card of cards)
    assert.doesNotMatch(
      JSON.stringify(card),
      /undefined|NaN|null|Infinity|\[object/,
      card.title,
    );
});

test("bars inside a card stay between zero and one", () => {
  for (const card of cards)
    for (const item of card.bars?.items ?? [])
      assert.ok(
        item.share >= 0 && item.share <= 1,
        `${card.title}, ${item.name}`,
      );
});

test("the health card explains the whole score", () => {
  for (const partner of profiles) {
    const card = hints.healthHint(partner);
    if (!card.rows) continue;
    const total = card.rows
      .slice(1)
      .reduce((sum, [, value]) => sum - Number(value.replace("−", "")), 100);
    assert.ok(
      Math.abs(total - Number.parseInt(card.title, 10)) <= 0.6,
      partner.name,
    );
  }
});

test("the study says what kind of company it is about", async () => {
  const about = JSON.parse(
    await readFile(new URL("../src/about.json", import.meta.url), "utf8"),
  );
  const readme = await readFile(
    new URL("../README.md", import.meta.url),
    "utf8",
  );
  assert.ok(about.people.length >= 3 && about.terms.length >= 3);
  assert.match(about.company, /^A fictional /);
  assert.ok(readme.slice(0, 400).includes(about.segment));
});
