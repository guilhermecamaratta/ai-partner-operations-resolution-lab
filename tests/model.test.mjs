import test from "node:test";
import assert from "node:assert/strict";
import { createDataset } from "../src/data/dataset.js";
import {
  HEALTH_WEIGHTS,
  MIN_CASES,
  PLAN_SPRINTS,
  capacityPlan,
  cases,
  healthScore,
  journeyTable,
  pilotGate,
  plan,
  profiles,
  programEconomics,
  programScenarios,
  rankFeatures,
  routeCase,
  topicTable,
} from "../src/lib/model.js";
import { groups, slides, sources } from "../src/deck/slides.js";

const near = (a, b, margin = 1e-6) => assert.ok(Math.abs(a - b) <= margin);
const profile = (id) => profiles.find((item) => item.id === id);

test("the synthetic cases are the same on every run", () => {
  assert.deepEqual(createDataset(), createDataset());
});

test("topics add up to all cases and all hours", () => {
  const table = topicTable();
  assert.equal(
    table.reduce((sum, row) => sum + row.cases, 0),
    cases.length,
  );
  near(
    table.reduce((sum, row) => sum + row.hourShare, 0),
    1,
  );
});

test("the partner journey only goes down", () => {
  const steps = journeyTable();
  for (let index = 1; index < steps.length; index += 1) {
    assert.ok(steps[index].reached <= steps[index - 1].reached);
    assert.equal(
      steps[index].lost,
      steps[index - 1].reached - steps[index].reached,
    );
  }
});

test("the health signal is withheld without enough recent evidence", () => {
  const good = { openShare: 0, repeatShare: 0, lateShare: 0 };
  near(HEALTH_WEIGHTS.open + HEALTH_WEIGHTS.repeat + HEALTH_WEIGHTS.late, 1);
  assert.equal(healthScore({ ...good, completeCases: MIN_CASES }).score, 100);
  assert.equal(
    healthScore({ ...good, completeCases: MIN_CASES - 1 }).score,
    null,
  );
  assert.equal(
    healthScore({ ...good, completeCases: 50, fresh: false }).score,
    null,
  );
  assert.throws(() =>
    healthScore({ ...good, completeCases: 20, openShare: 2 }),
  );
});

test("access and money are checked before the health signal", () => {
  const partner = profile("mismatch");
  assert.ok(routeCase(partner).health.score > 80);
  assert.equal(routeCase(partner).id, "specialist");
  assert.equal(
    routeCase({ ...partner, authorized: false }).title,
    "Check who is asking",
  );
  assert.equal(routeCase(profile("stale")).id, "verify");
});

test("asking for a person always works, except to skip a safety check", () => {
  for (const id of ["routine", "recurring", "new"])
    assert.equal(routeCase(profile(id), { askedForPerson: true }).id, "person");
  assert.equal(
    routeCase(profile("mismatch"), { askedForPerson: true }).id,
    "specialist",
  );
});

test("yearly results add up to the total, and the scenarios keep their order", () => {
  const [cautious, base, strong] = ["cautious", "base", "strong"].map((id) =>
    programEconomics(programScenarios[id].inputs),
  );
  near(
    base.years.reduce((sum, year) => sum + year.net, 0),
    base.net,
    0.01,
  );
  near(base.timeValue + base.keptValue, base.benefit, 0.01);
  assert.ok(cautious.roi < 0 && base.roi > cautious.roi);
  assert.ok(strong.roi > base.roi && strong.payback < base.payback);
  assert.equal(cautious.payback, null);
  assert.equal(programEconomics({ build: 0, run: 0 }).roi, null);
});

test("the pilot gate stops for safety and waits when the result is unclear", () => {
  assert.equal(pilotGate().verdict, "Expand");
  assert.equal(pilotGate({ partners: 60 }).verdict, "Keep testing");
  assert.equal(pilotGate({ wrongPayments: 1 }).verdict, "Stop");
  assert.equal(pilotGate({ personWait: 12 }).verdict, "Stop");
  assert.equal(pilotGate({ control: 20, treated: 40 }).verdict, "Stop");
});

test("fewer cases need fewer hours", () => {
  assert.ok(capacityPlan({ reach: 80 }).needed < capacityPlan().needed);
  assert.throws(() => capacityPlan({ people: 0 }), RangeError);
});

test("the plan has no gaps and the ranking is sorted", () => {
  plan.forEach((item, index) =>
    assert.equal(item.from, index ? plan[index - 1].to + 1 : 1),
  );
  assert.equal(plan.at(-1).to, PLAN_SPRINTS);
  const list = rankFeatures();
  for (let index = 1; index < list.length; index += 1)
    assert.ok(list[index - 1].rice >= list[index].rice);
});

test("every slide has text, notes and a known source", () => {
  assert.equal(new Set(slides.map((slide) => slide.slug)).size, slides.length);
  for (const slide of slides) {
    assert.ok(groups.includes(slide.group), slide.slug);
    assert.ok(slide.points.length > 0 && slide.notes, slide.slug);
    for (const id of slide.sources)
      assert.ok(sources[id], `${slide.slug} ${id}`);
  }
});
